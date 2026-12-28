import {test,expect,type Page} from '@playwright/test';
import {islandToWorld,newWorld,serialize,restore,type State,type P} from '../src/world.ts';
import {siteCite} from '../src/cite.ts';
import {ouvrageComparison} from '../src/carnet.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
function fixture(seed:number,p:P){const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,islandToWorld(seed,'shoal',p),{temp:85});return s;}
const raw=(page:Page)=>page.evaluate(k=>localStorage.getItem(k)!,key);
async function open(page:Page,s:State,touch:boolean){
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const t=new Date('2026-12-28T08:00:00Z');await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));
 await page.goto('/');if(touch)await page.locator('#continue').tap();else await page.locator('#continue').click();await waitInPlace(page,220);
}
async function mounted(page:Page,cite:boolean){
 const attr=cite?'data-cite-ouvrage':'data-aulnaie-ouvrages';await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute(attr);},{timeout:15000}).toBe('blender');
 const second=cite?'data-halle-cite':'data-goulet-gestes';await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute(second);},{timeout:15000}).toBe('blender');
}
async function ready(page:Page){await expect.poll(async()=>{await waitInPlace(page,100);return await page.locator('#finale-fix').isEnabled();}).toBe(true);}
for(const {seed,touch,viewport} of [{seed:42,touch:false,viewport:{width:1280,height:720}},{seed:233,touch:true,viewport:{width:320,height:480}}])test.describe(`A5 actual choices ${seed}`,()=>{
 test.use({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 const click=async(page:Page,sel:string)=>{if(touch)await page.locator(sel).tap();else await page.locator(sel).click();};
 for(const choice of ['passerelle','ponton'] as const)test(`Veillemer ${choice}: consult, compare, cancel, confirm exactly once`,async({page},info)=>{
  test.setTimeout(80000);const s=fixture(seed,choice==='ponton'?{x:0,z:34.85}:{x:0,z:36.4});s.aulnaieDigue='mare';
  await open(page,s,touch);await mounted(page,false);const before=await raw(page);const ctrl=page.locator('#gather');
  await expect(ctrl).toHaveAccessibleName(choice==='ponton'?'Amarrer la claie au ponton':'Baisser la claie en passerelle');
  await click(page,'#gather');const dialog=page.getByRole('dialog',{name:'Fixer la claie ?'});await expect(dialog).toBeVisible();await ready(page);
  expect(await raw(page)).toBe(before);await expect(dialog.locator('svg[data-ouvrage-map]')).toHaveCount(2);await expect(dialog.locator('[data-ouvrage-boat]')).toContainText('Cale du Goulet noir');
  await click(page,`[data-ouvrage-option="claie-${choice==='ponton'?'passerelle':'ponton'}"]`);await expect(page.locator('#finale-fix')).toBeDisabled();expect(await raw(page)).toBe(before);
  await expect(dialog.locator('[data-ouvrage-admission]')).toContainText('autre appui');
  await page.screenshot({path:info.outputPath('compare-'+choice+'.png')});
  if(touch)await click(page,'#finale-back');else await page.keyboard.press('Escape');await expect(dialog).toBeHidden();expect(await raw(page)).toBe(before);
  await click(page,'#gather');await expect(dialog).toBeVisible();await ready(page);await click(page,'#finale-fix');await expect(dialog).toBeHidden();
  const after=restore(await raw(page))!;expect(after.veillemerPonton).toBe(choice==='ponton'?true:undefined);expect(after.veillemerPassage).toBe(choice==='passerelle'?true:undefined);expect(after.nav).toEqual(s.nav);expect(after.bag).toEqual(s.bag);expect(after.aulnaieDigue).toBe('mare');
  await waitInPlace(page,180);await expect(page.locator('#scene')).toHaveAttribute('data-veillemer-ouvrage',choice==='ponton'?'ponton':'couchee');
  await page.reload();await click(page,'#continue');await waitInPlace(page,220);await mounted(page,false);await waitInPlace(page,180);await expect(page.locator('#scene')).toHaveAttribute('data-veillemer-ouvrage',choice==='ponton'?'ponton':'couchee');
  expect(restore(await raw(page))?.veillemerPonton).toBe(after.veillemerPonton);expect(restore(await raw(page))?.veillemerPassage).toBe(after.veillemerPassage);
 });
 test('Cité both same-scale native projections, real boat, distinct physical appui',async({page},info)=>{
  test.setTimeout(80000);const site=siteCite(seed),choice=touch?'terrasses':'ponton',other=choice==='ponton'?'terrasses':'ponton',s=fixture(seed,site.appuis[choice]);
  await open(page,s,touch);await mounted(page,true);const before=await raw(page);await expect(page.locator('#gather')).toHaveAccessibleName(choice==='ponton'?'Aperçu du ponton':'Aperçu des terrasses');
  await click(page,'#gather');const dialog=page.getByRole('dialog',{name:'Fixer le caisson ?'});await expect(dialog).toBeVisible();await ready(page);
  const expected=ouvrageComparison(s,'cite-'+choice)!;const maps=dialog.locator('svg[data-ouvrage-map]');await expect(maps).toHaveCount(2);expect(await maps.nth(0).getAttribute('viewBox')).toBe(await maps.nth(1).getAttribute('viewBox'));
  const mark=maps.nth(0).locator('[data-ouvrage-mark=boat]');await expect(mark).toHaveAttribute('cx',String(expected.boat!.x));await expect(mark).toHaveAttribute('cy',String(expected.boat!.y));
  expect(await raw(page)).toBe(before);await click(page,`[data-ouvrage-option="cite-${other}"]`);await expect(page.locator('#finale-fix')).toBeDisabled();expect(await raw(page)).toBe(before);
  await expect(dialog.locator('[data-ouvrage-admission]')).toContainText('autre appui');await page.screenshot({path:info.outputPath('cite-alternative.png')});
  await click(page,`[data-ouvrage-option="cite-${choice}"]`);await ready(page);await expect(page.locator('#finale-fix')).toBeInViewport();await page.screenshot({path:info.outputPath('cite-current.png')});
  await click(page,'#finale-fix');await expect(page.getByRole('dialog',{name:'Chapitre de la Cité accompli'})).toBeVisible();await expect(page.locator('#finale-detail')).toContainText('Ta partie continue');
  const after=restore(await raw(page))!;expect(after.cite).toEqual({ouvrage:choice});expect(after.nav).toEqual(s.nav);expect(after.bag).toEqual(s.bag);expect(after.aiguillesCitySeen).toBeUndefined();expect(after.aiguillesServiceOpen).toBeUndefined();expect(after.visits.ruins).toBe(false);
 });
});
test('A5 pending authored model: cannot commit, close and retry actual asset, no old intent',async({page})=>{
 test.setTimeout(80000);const s=fixture(42,{x:0,z:36.4});const asset='**/assets/ouvrages-aulnaie-*.glb';await page.route(asset,r=>r.abort());await open(page,s,false);
 await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-aulnaie-ouvrages');}).toBe('erreur');const before=await raw(page);
 await page.locator('#gather').click();await expect(page.locator('#finale-dialog')).toBeVisible();await expect(page.locator('#finale-fix')).toBeDisabled();await expect(page.locator('#finale-model-status')).toBeVisible();expect(await raw(page)).toBe(before);
 await page.keyboard.press('Escape');await expect(page.locator('#finale-dialog')).toBeHidden();await page.locator('#pause').click();await page.unroute(asset);await page.locator('#retry-models').click();await mounted(page,false);await page.locator('#resume').click();await expect(page.locator('#finale-dialog')).toBeHidden();expect(restore(await raw(page))?.veillemerPassage).toBeUndefined();
 await page.locator('#gather').click();await ready(page);await page.locator('#finale-fix').click();expect(restore(await raw(page))?.veillemerPassage).toBe(true);
});
