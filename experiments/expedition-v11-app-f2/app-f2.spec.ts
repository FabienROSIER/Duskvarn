import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {readExpeditionSave} from '../../src/expedition-save.ts';
import {boatPose,dist,voyageStatus,stock} from '../../src/world.ts';
import {moulinView} from '../../src/moulin.ts';
import {waitInPlace} from '../../tests/stationary-clock.ts';
const key='duskvarn-v1-1',stageKey='duskvarn-expedition-f2-stage-1';
const originals=(p:Page)=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
const stage=(p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),stageKey);
async function row(p:Page){return p.evaluate(async()=>{const {makeExpeditionRepository,createExpeditionIndexedDriver}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-1');});}
async function camp(p:Page){await p.locator('#craft').click();await p.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).click();}
async function seed(p:Page){await p.goto('/experiments/expedition-v11-store-e2/index.html');await expect(p.locator('#status')).toHaveText('Prêt');await p.locator('#fixture').click();await p.goto('/');await p.locator('#expedition-stage').click();await expect(p.locator('#intro')).toBeHidden();if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').click();}await camp(p);}
async function install(p:Page){await p.locator('[data-moulin=install]').click();await expect(p.locator('[data-moulin=install]')).toContainText('Confirmer');const snapshot=await stage(p);await p.locator('[data-moulin=install]').click();await expect(p.locator('#workshop')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-moulin-modele','blender');await expect(p.locator('#scene')).toHaveAttribute('data-scierie','blender');await expect(p.locator('#scene')).toHaveAttribute('data-casier','blender');return snapshot;}
test('portrait : staged source, refused model, paid consent, exact original and staging pair',async({page})=>{
 await page.setViewportSize({width:320,height:568});let attempts=0;await page.route('**/src/assets/moulin-relais.glb*',r=>++attempts===1?r.abort():r.continue());
 await seed(page);const old=await originals(page);await page.locator('[data-moulin=install]').click();const frozen=await stage(page);await pConfirm(page);
 await expect(page.locator('#workshop')).toBeVisible();await expect.poll(()=>row(page)).toBeNull();await expect.poll(()=>attempts).toBe(1);expect(await stage(page)).toEqual(frozen);expect(await originals(page)).toEqual(old);
 const snapshot=await install(page);const paid=(await row(page))!,before=readExpeditionSave(snapshot.raw),after=readExpeditionSave(paid.primary);if(before.kind!=='legacy'||after.kind!=='composite')throw Error('format');
 const a=before.session.cloches.world,b=after.session.cloches.world;expect([a.bag.bois-b.bag.bois,a.bag.pierre-b.bag.pierre,stock(a).planche-stock(b).planche,stock(a).corde-stock(b).corde]).toEqual([2,2,2,1]);expect(await stage(page)).toEqual(snapshot);expect(await originals(page)).toEqual(old);expect(attempts).toBeGreaterThan(1);
});
async function pConfirm(p:Page){await p.locator('[data-moulin=install]').click();await expect(p.locator('[data-moulin=install]')).toContainText('Installer');}
async function durable(p:Page){
 await p.locator('#pause').click();await p.locator('#save').click();await expect(p.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const r=readExpeditionSave((await row(p))!.primary);if(r.kind!=='composite')throw Error('save missing');
 await p.locator('#resume').click();return r.session;
}
const turn=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x));
async function sail(p:Page,target:'home'|'shoal',reloadAtSea=false){
 await expect(p.locator('#gather')).toHaveAccessibleName(/Embarquer|Rembarquer/);await p.locator('#gather').click();
 let s=await durable(p);
 expect(s.cloches.world.nav.mode).toBe('sailing');
 if(reloadAtSea){
  await p.locator('#pause').click();await p.locator('#return-title').click();await expect(p.locator('#intro')).toBeVisible();
  const before=(await row(p))!;
  // The title/model gate polls with actual timers. Do not freeze its scheduler during reload.
  // No live world is mounted here; use ordinary wall-clock until the explicit resume succeeds.
  await p.clock.resume();await p.reload();await expect(p.locator('[data-expedition-resume="moulin-1"]')).toBeEnabled();expect(await row(p)).toEqual(before);
  await p.locator('[data-expedition-resume="moulin-1"]').click();await expect(p.locator('#intro')).toBeHidden();
  await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+1000));s=await durable(p);expect(s.cloches.world.nav.mode).toBe('sailing');
  const previous=readExpeditionSave(before.primary);if(previous.kind!=='composite')throw Error('before reload');
  const dt=s.cloches.world.t-previous.session.cloches.world.t,de=moulinView(s)!.energy-moulinView(previous.session)!.energy;
  expect(dt).toBeGreaterThanOrEqual(0);expect(de).toBeGreaterThanOrEqual(0);expect(de).toBeLessThanOrEqual(dt+1e-6);
  console.log('Reload actual native delta',dt,'energy',de);
 }
 for(let i=0;i<38;i++){
  const w=s.cloches.world,v=voyageStatus(w),boat=boatPose(w),gap=dist(boat,v.target);
  if(v.action==='dock'){await expect(p.locator('#gather')).toHaveAccessibleName('Accoster');await p.locator('#gather').click();s=await durable(p);expect(s.cloches.world.region).toBe(target);expect(s.cloches.world.nav.mode).toBe('moored');return s;}
  if(v.action==='slow')await waitInPlace(p,900);
  else{
   const a=turn(Math.atan2(v.target.x-boat.x,v.target.z-boat.z)-boat.heading),key=Math.abs(a)>.14?(a>0?'ArrowLeft':'ArrowRight'):'ArrowUp';
   const d=Math.min(22,Math.max(1,gap-.7)),sec=d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55;
   const ms=Math.abs(a)>.14?Math.max(100,Math.round(Math.abs(a)/1.72*1000)):Math.round(sec*1000);
   await p.keyboard.down(key);await waitInPlace(p,ms);await p.keyboard.up(key);await waitInPlace(p,v.targetKind==='mouillage'?1400:350);
  }
  s=await durable(p);
 }
 throw Error('native landing not reached '+target);
}
test('landscape : charge, actual outward and return navigation, local collection, old copies unchanged',async({page})=>{
 await page.setViewportSize({width:844,height:390});await seed(page);const old=await originals(page),snapshot=await install(page);
 await camp(page);for(let i=0;i<4;i++)await page.locator('[data-moulin=charge]').click();await page.locator('[data-moulin=toggle]').click();await page.locator('#close-book').click();
 const time=new Date('2026-12-23T08:00:00Z');await page.clock.install({time});await page.clock.pauseAt(new Date(time.getTime()+1000));
 const loaded=await durable(page);expect(moulinView(loaded)?.source).toBeGreaterThan(0);
 const gone=await sail(page,'home',true);expect(moulinView(gone)!.energy).toBeGreaterThan(0);
 await camp(page);await expect(page.locator('[data-moulin=take]')).toHaveCount(0);await page.locator('#close-book').click();
 const returned=await sail(page,'shoal');expect(moulinView(returned)!.energy).toBeGreaterThan(moulinView(gone)!.energy);
 // Four real paid 45s lots, not an arbitrary 120s wait. At the observed return
 // the live ledger had only 46.68 energy; 133.32 remained. Keep the exact 12-plank gate.
 const v=moulinView(returned)!;const remaining=4*v.duration-v.energy;
 const samples=Math.ceil(remaining/6)+1; // native work seconds at observed full wind + one read/sample boundary
 let state=returned;for(let i=0;i<samples&&moulinView(state)!.rack<12;i++){await waitInPlace(page,6000);state=await durable(page);}
 expect(moulinView(state)!.rack).toBe(12);const planche=stock(state.cloches.world).planche;
 await camp(page);await page.locator('[data-moulin=take]').click();await page.locator('#close-book').click();state=await durable(page);expect(stock(state.cloches.world).planche-planche).toBe(12);expect(state.moulin!.issued).toBe(12);
 await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const saved=(await row(page))!,download=page.waitForEvent('download');await page.locator('#expedition-pair-export').click();const file=await (await download).path();
 expect(JSON.parse(await readFile(file!,'utf8')).record).toEqual(saved);
 expect(await stage(page)).toEqual(snapshot);expect(await originals(page)).toEqual(old);
});
