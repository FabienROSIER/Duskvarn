import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {newWorld,serialize,restore,choose,step} from '../src/world.ts';
import {fixtureEtapesFours} from './fours-fixture.ts';
const key='duskvarn-v1-1';
const values=(page:Page)=>page.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),key);
const valid=(s:string|null)=>s&&restore(s);
const selected=(page:Page)=>page.locator('#carnet-list section').first();
type Pair={raw:string|null,backup:string|null};
async function setPair(page:Page,pair:Pair) {
  await page.evaluate(({key,pair})=>{
    for(const [suffix,raw] of [['',pair.raw],['-backup',pair.backup]] as const){
      if(raw===null)localStorage.removeItem(key+suffix);else localStorage.setItem(key+suffix,raw);
    }
  },{key,pair});
}
async function open(page:Page,pair:Pair){
  await page.goto('/');await setPair(page,pair);
  await page.locator('#manage-saves').click();
}
function snapshot(seed:number,advance=0){const s=newWorld(seed);s.t+=advance;return serialize(s);}
test('QA01 vraie caisse : refus lisible sans disparition ou corruption, puis secours relisible',async({page},info)=>{
  const s=newWorld(42);Object.assign(s.player,s.rack);
  s.bag={bois:1000000,pierre:1000000,fibre:1000000,baies:0};
  expect(choose(s,'treuil').ok).toBe(true);
  for(let i=0;i<60;i++)step(s,.25,{x:0,z:0});
  const raw=serialize(s);expect(restore(raw)?.cargo).toBe('livre');
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await page.goto('/');await page.locator('#continue').click();
  await expect(page.locator('#gather')).toBeEnabled();
  await expect(page.locator('#gather')).toHaveAttribute('aria-label',/place.*sac/i);
  await expect(page.locator('#gather')).not.toHaveClass(/\bprimary\b/);
  await page.locator('#gather').click();
  await page.locator('#pause').click();await page.locator('#save').click();
  const copies=await values(page);
  expect(valid(copies.raw)?.cargo).toBe('livre');
  expect(valid(copies.raw)?.bag).toEqual(s.bag);
  expect(valid(copies.backup)).toBeTruthy();
  await expect(page.locator('#pause-feedback')).toContainText('Partie enregistrée');
  await info.attach('copies',{body:JSON.stringify(copies),contentType:'application/json'});
});
for(const variant of ['autre-graine','meme-graine-avancee','secours-seul','seul-secours-modifie','suppression','import-apres-suppression'] as const){
 test('QA02 export : '+variant+' requiert une nouvelle confirmation sur les données relues',async({context},info)=>{
  const a=await context.newPage(),b=await context.newPage();
  const initial=snapshot(42),older=snapshot(42,-3);
  const old:Pair={raw:variant==='secours-seul'?null:initial,backup:variant==='secours-seul'?initial:older};
  const next=variant==='autre-graine'?snapshot(73):variant==='meme-graine-avancee'?snapshot(42,40):variant==='secours-seul'?snapshot(42,80):snapshot(233,5);
  const updated:Pair=variant==='secours-seul'?{raw:null,backup:next}:variant==='seul-secours-modifie'?{raw:initial,backup:next}:variant==='suppression'?{raw:null,backup:null}:variant==='import-apres-suppression'?{raw:next,backup:null}:{raw:next,backup:initial};
  await open(a,old);await expect(selected(a)).toContainText('Graine 42');
  const downloads:string[]=[];a.on('download',d=>downloads.push(d.suggestedFilename()));
  await b.goto('/');
  if(variant==='suppression'||variant==='import-apres-suppression'){
    // A real title delete/import in another tab, not a synthetic write.
    await b.locator('#manage-saves').click();
    await selected(b).getByRole('button',{name:'Supprimer',exact:true}).click();
    await b.getByRole('button',{name:'Confirmer la suppression'}).click();
    expect(await values(b)).toEqual({raw:null,backup:null});
    if(variant==='import-apres-suppression'){
      await b.locator('#manage-saves').click();
      await b.locator('#carnet-import').setInputFiles({name:'nouveau.json',mimeType:'application/json',buffer:Buffer.from(next)});
      await expect(b.locator('#carnet-message')).toContainText('Partie importée');
    }
  }else await setPair(b,updated);
  await a.bringToFront();
  await selected(a).getByRole('button',{name:'Exporter',exact:true}).click();
  await expect(a.locator('#carnet-message')).toContainText('a changé');
  expect(downloads).toEqual([]);
  expect(await values(a)).toEqual(updated);
  if(variant==='suppression'){
    await expect(selected(a)).toContainText('Libre');
    await expect(selected(a).getByRole('button',{name:'Exporter',exact:true})).toHaveCount(0);
    return;
  }
  if(variant==='autre-graine'||variant==='seul-secours-modifie'){
    // Distinct qualified worlds must not be collapsed into a single implicit export.
    await expect(selected(a)).toContainText('Deux versions à préserver');
    await expect(selected(a)).toContainText('mondes différents');
    await expect(selected(a).getByRole('button',{name:'Exporter',exact:true})).toHaveCount(0);
    for(const [role,expected] of [['principal',updated.raw],['secours',updated.backup]] as const){
      const dl=a.waitForEvent('download');await selected(a).getByRole('button',{name:'Exporter '+role,exact:true}).click();
      const exported=await readFile((await(await dl).path())!,'utf8');
      expect(exported).toBe(expected);expect(restore(exported)).not.toBeNull();
    }
    expect(downloads).toHaveLength(2);expect(await values(a)).toEqual(updated);
    return;
  }
  const expected=variant==='secours-seul'?updated.backup:updated.raw;
  const dl=a.waitForEvent('download');await selected(a).getByRole('button',{name:'Exporter',exact:true}).click();
  const download=await dl,exported=await readFile((await download.path())!,'utf8');
  expect(exported).toBe(expected);expect(restore(exported)).not.toBeNull();
  expect(downloads).toHaveLength(1);
  await info.attach('export',{body:JSON.stringify({variant,seed:restore(exported)?.seed,t:restore(exported)?.t,bytes:exported}),contentType:'application/json'});
 });
}
test('QA04 une exigence legacy inconnue conserve le principal et le secours sans proposer de reprise',async({page})=>{
  const old=snapshot(42),raw=JSON.stringify({...JSON.parse(old),requires:['future-progress.v1'],futureProgress:{turn:7}});
  const pair={raw,backup:old};await open(page,pair);
  await expect(selected(page)).toContainText('Version plus récente');
  await expect(selected(page).getByRole('button',{name:'Reprendre',exact:true})).toHaveCount(0);
  expect(await values(page)).toEqual(pair);
  await page.locator('#carnet-import').setInputFiles({name:'inconnu.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await expect(page.locator('#carnet-message')).toContainText('version plus récente');
  expect(await values(page)).toEqual(pair);
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-2'))).toBeNull();
});

test('QA02 un secours devenu futur pendant la gestion ne déclenche aucun export ordinaire',async({context})=>{
 const a=await context.newPage(),b=await context.newPage(),raw=snapshot(42);
 const unknown=JSON.stringify({...JSON.parse(raw),requires:['future-progress.v1'],futureProgress:{turn:7}});
 await open(a,{raw,backup:snapshot(42,-3)});await expect(selected(a)).toContainText('Graine 42');
 let downloads=0;a.on('download',()=>downloads++);
 await b.goto('/');await setPair(b,{raw,backup:unknown});await a.bringToFront();
 await selected(a).getByRole('button',{name:'Exporter',exact:true}).click();
 await expect(a.locator('#carnet-message')).toContainText('a changé');await expect(selected(a)).toContainText('Version plus récente');
 await expect(selected(a).getByRole('button',{name:'Exporter',exact:true})).toHaveCount(0);
 expect(downloads).toBe(0);expect(await values(a)).toEqual({raw,backup:unknown});
});
test('QA02 un conflit apparu pendant la gestion refuse l’export aveugle et propose les deux copies',async({context})=>{
 test.setTimeout(90_000);
 const a=await context.newPage(),b=await context.newPage(),raw=fixtureEtapesFours(42,false).abri,backup=fixtureEtapesFours(42,true).latte;
 await open(a,{raw,backup:raw});await expect(selected(a)).toContainText('Graine 42');
 let downloads=0;a.on('download',()=>downloads++);
 await b.goto('/');await setPair(b,{raw,backup});await a.bringToFront();
 await selected(a).getByRole('button',{name:'Exporter',exact:true}).click();
 await expect(a.locator('#carnet-message')).toContainText('a changé');await expect(selected(a)).toContainText('Deux versions');
 expect(downloads).toBe(0);expect(await values(a)).toEqual({raw,backup});
 for(const [role,expected] of [['principal',raw],['secours',backup]] as const){
  const copy=a.waitForEvent('download');await selected(a).getByRole('button',{name:'Exporter '+role,exact:true}).click();
  expect(await readFile((await(await copy).path())!,'utf8')).toBe(expected);
 }
 expect(downloads).toBe(2);expect(await values(a)).toEqual({raw,backup});
});
