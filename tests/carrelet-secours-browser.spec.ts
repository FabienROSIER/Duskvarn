import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize,useCarrelet,worldCarreletStatus} from '../src/world.ts';
const key='duskvarn-v1-1';
const rack=/\/assets\/carrelet-goulet-[^?]+\.glb(?:\?.*)?$/;
const weight=/\/assets\/contrepoids-goulet-[^?]+\.glb(?:\?.*)?$/;
function ready(){const s=newWorld(233);Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});s.visits.ruins=true;return s;}
async function clock(page:import('@playwright/test').Page){const t=new Date('2026-12-20T08:00:00Z');await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));}
const read=async(page:import('@playwright/test').Page)=>restore(await page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
const pair=(page:import('@playwright/test').Page)=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);

test('bloc au sol indisponible : prise refusée, retry distinct et vraie pierre soulevée',async({page},info)=>{
 const s=ready();Object.assign(s.player,worldCarreletStatus(s)!.site.block);const raw=serialize(s);
 await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw});await clock(page);
 await page.route(weight,r=>r.abort());await page.goto('/');await page.locator('#continue').click();await page.clock.runFor(175);
 const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-contrepoids-modele','indisponible');
 await expect(page.locator('#gather')).toBeDisabled();await expect(page.locator('#carrelet-model-local')).toContainText('indisponible');
 await page.keyboard.press('e');await page.clock.runFor(150);expect((await read(page)).carrelet).toBeUndefined();expect((await read(page)).bag).toEqual(s.bag);
 await page.screenshot({path:info.outputPath('contrepoids-absent.png')});
 await page.locator('#pause').click();await page.clock.runFor(150);await page.unroute(weight);
 const response=page.waitForResponse(r=>weight.test(r.url())&&new URL(r.url()).searchParams.get('retry')==='2');
 await page.locator('#retry-models').click();await response;await expect(scene).toHaveAttribute('data-contrepoids-modele','blender');
 await page.locator('#resume').click();await page.clock.runFor(150);await expect(page.locator('#gather')).toBeEnabled();
 await page.locator('#gather').click();await page.clock.runFor(150);expect(worldCarreletStatus(await read(page))?.phase).toBe('held');expect((await read(page)).bag).toEqual(s.bag);
 await page.screenshot({path:info.outputPath('vrai-bloc-souleve.png')});
});

test('ancien porteur : gel sans réécriture primaire/secours; retry du vrai bloc puis montage',async({page},info)=>{
 const s=ready(),site=worldCarreletStatus(s)!.site;Object.assign(s.player,site.block);expect(useCarrelet(s,'lift').ok).toBe(true);Object.assign(s.player,site.lever);
 const raw=serialize(s);s.t-=1;const backup=serialize(s);
 await page.addInitScript(({key,raw,backup})=>{localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',backup);},{key,raw,backup});await clock(page);
 let parked:import('@playwright/test').Route|undefined;
 await page.route(weight,r=>{if(new URL(r.request().url()).searchParams.has('retry'))return r.continue();parked=r;});
 await page.goto('/');await page.locator('#continue').click();await page.clock.runFor(175);await expect.poll(()=>!!parked).toBe(true);
 expect(await pair(page)).toEqual([raw,backup]);await page.clock.fastForward(12500);await page.clock.runFor(150);
 const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-contrepoids-modele','indisponible');await expect(page.locator('#carrelet-model-warning')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();
 expect(await pair(page)).toEqual([raw,backup]);await page.screenshot({path:info.outputPath('porteur-pause-intacte.png')});
 await page.locator('#retry-models').click();await expect(scene).toHaveAttribute('data-carrelet-modele','blender');await page.clock.runFor(150);
 await parked!.continue();expect(await pair(page)).toEqual([raw,backup]);
 await page.locator('#resume').click();await page.clock.runFor(150);await page.locator('#gather').click();await page.clock.runFor(150);
 expect(worldCarreletStatus(await read(page))?.phase).toBe('mounted');expect((await read(page)).bag).toEqual(s.bag);
});

test('carrelet seul refusé : vrai bloc portable reste utilisable, montage interdit jusqu’au retry',async({page})=>{
 const s=ready(),site=worldCarreletStatus(s)!.site;Object.assign(s.player,site.block);expect(useCarrelet(s,'lift').ok).toBe(true);Object.assign(s.player,site.lever);const raw=serialize(s);
 await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw});await clock(page);await page.route(rack,r=>r.abort());
 await page.goto('/');await page.locator('#continue').click();await page.clock.runFor(175);const scene=page.locator('#scene');
 await expect(scene).toHaveAttribute('data-contrepoids-modele','blender');await expect(scene).toHaveAttribute('data-carrelet-structure','indisponible');
 await expect(page.locator('#gather')).toBeDisabled();await page.keyboard.press('e');await page.clock.runFor(150);expect(worldCarreletStatus(await read(page))?.phase).toBe('held');
 await expect(page.locator('#craft')).toBeEnabled();await page.locator('#pause').click();await page.clock.runFor(150);await page.unroute(rack);await page.locator('#retry-models').click();
 await expect(scene).toHaveAttribute('data-carrelet-modele','blender');await page.locator('#resume').click();await page.clock.runFor(150);await page.locator('#gather').click();await page.clock.runFor(150);
 expect(worldCarreletStatus(await read(page))?.phase).toBe('mounted');await page.locator('#gather').click();await page.clock.runFor(150);expect(worldCarreletStatus(await read(page))?.net.phase).toBe('submerged');
});
