import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {clochesSession,saveClochesSession,readClochesSession,clochesPassageDisponible,interactClochesSession} from '../src/cloches-session.ts';
import {sailFoursToGoulet} from './fours-fixture.ts';
import {row} from './arpenteur-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1';
const fixture=(seed:number)=>readFileSync(new URL('./fixtures/fours-apres-cite-'+seed+'.v7.json',import.meta.url),'utf8');
async function open(page:Page,raw:string){
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-22T13:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
}
const saved=(page:Page)=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
const atlas=async(page:Page)=>{await page.locator('#map-open').tap();await page.locator('#map-view').tap();};
async function assertFlow(page:Page){
 const hint=page.locator('#map-exploration-hint');
 await expect(hint).toBeInViewport({ratio:1});
 const b=(await hint.boundingBox())!;
 for(const sel of ['#map-close','.chart-tabs','#map-svg','.chart-heading','#map-cloches-cap','#map-legend','.chart-note','#map-relays']){
  const element=page.locator(sel),a=await element.boundingBox();
  if(a)expect(b.x<a.x+a.width&&b.x+b.width>a.x&&b.y<a.y+a.height&&b.y+b.height>a.y,'piste chevauche '+sel).toBe(false);
 }
}
for(const {seed,width,height} of [{seed:42,width:320,height:480},{seed:42,width:320,height:568},{seed:233,width:844,height:390}])test.describe('Piste libre '+width+'×'+height,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('après la Cité, ancien atelier lisible sur l’Atlas et non sur les autres cartes, aucune écriture',async({page},info)=>{
  await open(page,fixture(seed));
  // Seed 233 resumes within both authentic local guards; the frozen test
  // clock must publish their successful models before the actual map touch.
  if(seed===233){
   const scene=page.locator('#scene');
   await expect.poll(async()=>{await waitInPlace(page,60);return {
    refuge:await scene.getAttribute('data-refuge-roche'),foyer:await scene.getAttribute('data-foyer')
   };}).toEqual({refuge:'blender',foyer:expect.stringMatching(/^(blender|rivage)$/)});
   await waitInPlace(page,120);await expect(page.locator('#map-open')).toBeVisible();await expect(page.locator('#map-open')).toBeEnabled();
  }
  const objective=await page.locator('#objective').innerText();
  await atlas(page);const before=await saved(page);
  const hint=page.locator('#map-exploration-hint');
  await expect(hint).toContainText(/atelier.*ouest.*Cloches.*sud du Goulet.*Prendre la passe/);
  await assertFlow(page);
  await expect(page.locator('#map-svg [data-repere=cloches]')).toBeVisible();
  await page.screenshot({path:info.outputPath('piste-atelier.png')});
  await expect(page.locator('#map-legend')).toContainText(/Large|Chenal/);
  await page.locator('#map-shoal').tap();await expect(hint).toBeHidden();
  await page.locator('#map-home').tap();await expect(hint).toBeHidden();
  await page.locator('#map-view').tap();await expect(hint).toBeVisible();
  await page.locator('#map-close').tap();await expect(page.locator('#map-panel')).toBeHidden();
  expect(await saved(page)).toEqual(before);expect(await page.locator('#objective').innerText()).toBe(objective);
 });
});
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('sans premier débarquement, seule une passe vers d’autres terres est évoquée après la Cité',async({page},info)=>{
 const source=readClochesSession(fixture(42))!,s=clochesSession(source.world),raw=saveClochesSession(s);
 await open(page,raw);await atlas(page);const before=await saved(page);
 const hint=page.locator('#map-exploration-hint');
 await expect(hint).toContainText(/sud du Goulet.*autres terres.*Prendre la passe/);
 await expect(hint).not.toContainText(/Cloches|Fours|atelier/);
 await expect(page.locator('#map-svg [data-island=cloches],#map-svg [data-repere=cloches],#map-svg [data-repere=cloches-quai]')).toHaveCount(0);
 await expect(page.locator('#map-cloches-cap')).toBeHidden();await assertFlow(page);
 await page.screenshot({path:info.outputPath('passe-inconnue.png')});
 await page.locator('#map-close').tap();expect(await saved(page)).toEqual(before);
});
test('le geste indiqué est réellement disponible au sud du Goulet et le choix ne révèle pas l’île inconnue',async({page},info)=>{
 const source=readClochesSession(fixture(42))!,s=clochesSession(source.world);
 sailFoursToGoulet(s);
 const dock=s.world.chart.docks.shoal,x=110,bypass={x:dock.berth.x-12,z:dock.berth.z};
 expect(interactClochesSession(s).ok).toBe(true);
 [bypass,{x:bypass.x,z:40},{x,z:40},{x,z:46}].forEach(p=>row(s,p));
 expect(clochesPassageDisponible(s)).toBe(true);
 await open(page,saveClochesSession(s));
 const gather=page.locator('#gather');await expect(gather).toHaveAccessibleName('Prendre la passe');
 await expect(gather).toHaveClass(/primary/);await expect(gather.locator('span')).toHaveText('Prendre la passe');
 await page.screenshot({path:info.outputPath('vrai-geste-passe.png')});
 await gather.tap();await waitInPlace(page,120);await expect(page.locator('#objective')).toHaveText('En mer · au large du Goulet');
 // The historic first excursion deliberately disables the Atlas until first landfall.
 await expect(page.locator('#map-open')).toBeDisabled();
 await expect(page.locator('#map-panel')).toBeHidden();
 await expect(page.locator('#map-exploration-hint')).toBeHidden();
 await expect(page.locator('#map-svg [data-island=cloches]')).toHaveCount(0);
});
