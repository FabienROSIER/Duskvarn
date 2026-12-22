import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {newWorld,restore,serialize} from '../src/world.ts';
import {lisiereSite} from '../src/bete-lisiere.ts';
const key='duskvarn-v1-1';
const scene=(page:Page)=>page.locator('#scene');
async function clock(page:Page){
  const now=new Date('2026-12-22T06:00:00Z');
  await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
}
function near(seed:number,d:number){
  const s=newWorld(seed),site=lisiereSite(s)!;s.t=930;s.dawn=true;
  // Garder la Bête dans le cadre au lieu de superposer les deux corps.
  Object.assign(s.player,{x:site.x,z:site.z+d,a:Math.PI});
  return s;
}
async function setSaves(page:Page,raw:string,other?:string){
  await page.addInitScript(({key,raw,other})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,raw);
    if(other&&!localStorage.getItem('duskvarn-v1-2'))localStorage.setItem('duskvarn-v1-2',other);
  },{key,raw,other});
}
for(const [width,height,seed] of [[320,480,42],[844,390,233]])test.describe(`Lisière Blender ${width}×${height}`,()=>{
  test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('collerette native visible, aucune pince avant contact et retour à l’accueil',async({page},info)=>{
    const raw=serialize(near(seed,3.2));
    await setSaves(page,raw);await clock(page);await page.goto('/');
    const canvas=scene(page);
    await expect(canvas).toHaveAttribute('data-lisiere','blender',{timeout:20000});
    await page.locator('#continue').tap();
    await page.clock.runFor(120);
    await expect(canvas).toHaveAttribute('data-lisiere-visible','true');
    await expect(canvas).toHaveAttribute('data-lisiere-roseaux','bas');
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
    await page.clock.runFor(1750);
    await expect(canvas).toHaveAttribute('data-lisiere-alerte','1');
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
    await page.screenshot({path:info.outputPath('alerte-native.png')});
    await page.locator('#pause').tap();
    await page.locator('#return-title').tap();await page.clock.runFor(100);
    await expect(canvas).toHaveAttribute('data-lisiere-visible','false');
    await expect(canvas).toHaveAttribute('data-lisiere-roseaux','normaux');
    await page.locator('#continue').tap();await page.clock.runFor(100);
    await expect(canvas).toHaveAttribute('data-lisiere-visible','true');
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
  });
});
test.describe('transport réel indisponible',()=>{
  test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('échec du GLB près de la Bête : pause sûre, export/ancien quai, retry et reprise volontaire',async({page},info)=>{
    const raw=serialize(near(42,1.3));
    const other=readFileSync(new URL('./fixtures/scierie-quai-sec.v5.json',import.meta.url),'utf8').trim();
    expect(restore(other)).toBeTruthy();
    await setSaves(page,raw,other);await clock(page);
    let requests=0;
    await page.route('**/bete-lisiere-*.glb',r=>{requests++;return r.abort();});
    await page.goto('/');const canvas=scene(page);
    await expect(canvas).toHaveAttribute('data-lisiere','indisponible',{timeout:20000});
    await page.locator('#continue').tap();await page.clock.runFor(100);
    await expect(page.locator('#pause-panel')).toBeVisible();
    await expect(page.locator('#resume')).toBeDisabled();
    await expect(page.locator('#lisiere-model-warning')).toContainText('modèle indisponible');
    await expect(canvas).toHaveAttribute('data-lisiere-visible','false');
    expect(requests).toBe(1);
    const before=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
    await page.clock.runFor(2500);
    expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(before);
    await page.screenshot({path:info.outputPath('pause-modele-indisponible.png')});
    const exporting=page.waitForEvent('download');await page.locator('#export').tap();
    const exported=await (await exporting).path();
    expect(restore(readFileSync(exported!,'utf8'))?.player.hp).toBe(100);
    await page.locator('#return-title').tap();await page.clock.runFor(100);
    await expect(page.locator('#intro')).toBeVisible();
    await page.locator('#manage-saves').tap();
    await page.locator('#carnet-list section').nth(1).getByRole('button',{name:'Reprendre'}).tap();
    await page.clock.runFor(150);
    await expect(page.locator('#pause-panel')).toBeHidden();
    await expect(canvas).toHaveAttribute('data-lisiere-visible','false');
    // La panne n’empêche pas un ancien carnet au quai de continuer.
    await page.locator('#pause').tap();await page.locator('#return-title').tap();
    await page.locator('#manage-saves').tap();
    await page.locator('#carnet-list section').first().getByRole('button',{name:'Reprendre'}).tap();
    await page.clock.runFor(100);await expect(page.locator('#resume')).toBeDisabled();
    await page.unroute('**/bete-lisiere-*.glb');
    await expect(page.locator('#retry-lisiere')).toBeInViewport();
    await page.locator('#retry-lisiere').tap();
    await expect(canvas).toHaveAttribute('data-lisiere','blender',{timeout:20000});
    await page.clock.runFor(120);
    await expect(page.locator('#pause-panel')).toBeVisible();
    await expect(page.locator('#resume')).toBeEnabled();
    await expect(page.locator('#lisiere-model-warning')).toBeHidden();
    const after=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
    expect(after).toEqual(before);
    await page.locator('#resume').tap();await page.clock.runFor(150);
    await expect(page.locator('#pause-panel')).toBeHidden();
    await expect(canvas).toHaveAttribute('data-lisiere-visible','true');
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
  });
});
test.describe('Pince à l’impact confirmé',()=>{
  test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
  test('morph Pince seulement au vrai impact, revient à zéro et ne rejoue pas au rechargement',async({page},info)=>{
    const raw=serialize(near(42,1.3));await setSaves(page,raw);await clock(page);await page.goto('/');
    const canvas=scene(page);
    await expect(canvas).toHaveAttribute('data-lisiere','blender',{timeout:20000});
    await page.locator('#continue').tap();
    await page.clock.runFor(1000);
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
    expect(Number(await canvas.getAttribute('data-lisiere-alerte'))).toBeGreaterThan(0);
    await page.clock.runFor(420);
    expect(Number(await canvas.getAttribute('data-lisiere-pince'))).toBeGreaterThan(0);
    await expect(page.locator('#notice')).toContainText('La Bête de lisière pince');
    await page.screenshot({path:info.outputPath('pince-vrai-impact.png')});
    await page.clock.runFor(450);
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
    await page.locator('#pause').tap();
    const saved=await page.evaluate(k=>localStorage.getItem(k)!,key);
    expect(restore(saved)?.player.hp).toBe(88);
    await page.reload();await expect(canvas).toHaveAttribute('data-lisiere','blender',{timeout:20000});
    await page.locator('#continue').tap();await page.clock.runFor(80);
    await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
  });
});

test.describe('Transport Lisière suspendu sans rejet',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('délai borné, garde de proximité pendant requête suspendue, retry distinct et réponse tardive sans pince',async({page},info)=>{
  const raw=serialize(near(42,1.3));await setSaves(page,raw);await clock(page);
  let parked:import('@playwright/test').Route|undefined;const retries:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/\/assets\/bete-lisiere-[^?]+\.glb(?:\?.*)?$/,async route=>{const url=new URL(route.request().url());if(!url.searchParams.has('retry')){parked=route;return;}retries.push(url.href);await route.continue();});
  await page.goto('/');const canvas=scene(page);await expect.poll(()=>!!parked).toBe(true);await expect(canvas).toHaveAttribute('data-lisiere','chargement');
  await page.locator('#continue').tap();await page.clock.runFor(150);await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();
  const before=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);await page.clock.fastForward(12500);await page.clock.runFor(150);
  await expect(canvas).toHaveAttribute('data-lisiere','indisponible');await expect(page.locator('#retry-lisiere')).toBeInViewport();expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(before);
  await page.locator('#retry-lisiere').tap();await expect(canvas).toHaveAttribute('data-lisiere','blender',{timeout:20000});await page.clock.runFor(120);
  expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#resume')).toBeEnabled();await expect(canvas).toHaveAttribute('data-lisiere-pince','0');
  const original=parked!.request().url(),responded=page.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await page.clock.runFor(150);
  await expect(canvas).toHaveAttribute('data-lisiere','blender');await expect(canvas).toHaveAttribute('data-lisiere-pince','0');expect(errors).toEqual([]);expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(before);
  await page.locator('#resume').tap();await page.clock.runFor(150);await expect(page.locator('#pause-panel')).toBeHidden();await expect(canvas).toHaveAttribute('data-lisiere-visible','true');await expect(canvas).toHaveAttribute('data-lisiere-pince','0');await page.screenshot({path:info.outputPath('lisiere-retry-pendant-panne.png')});
 });
});
