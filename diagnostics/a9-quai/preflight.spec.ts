import {expect,test,type Page} from '@playwright/test';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,WINCH_SECONDS,type State} from '../../src/world.ts';
import {waitInPlace} from '../../tests/stationary-clock.ts';
const key='duskvarn-v1-1',asset=/\/assets\/quai-rivage-[^?]+\.glb(?:\?.*)?$/;
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const quay=(warmTime:number)=>{
  const s=newWorld(42);s.t=warmTime;s.axe=true;
  Object.assign(s.player,s.rack,{temp:100});
  return s;
};

test('ancien carnet en mer : retour de sécurité réel malgré quai non affiché',async({page},info)=>{
 const s=quay(1140);s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';
 expect(act(s)).toMatchObject({ok:true});expect(atSea(s)).toBe(true);
 await page.route(asset,r=>r.abort());await resume(page,s);const canvas=page.locator('canvas');await expect(canvas).toHaveAttribute('data-quai-rivage','indisponible');
 await expect(page.locator('#quay-model-local')).toHaveText('Le quai ne s’affiche pas, mais tu peux accoster.');
 await expect(page.locator('#gather')).toHaveAccessibleName('Revenir au quai');await expect(page.locator('#gather')).toBeEnabled();await page.locator('#gather').click();
 await expect(page.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(page.locator('#gather')).toBeDisabled();
 const landed=await read(page);expect(atSea(landed)).toBe(false);expect(landed.region).toBe('home');expect(landed.chart.docks.home).toEqual(s.chart.docks.home);expect(landed.bag).toEqual(s.bag);
 await page.screenshot({path:info.outputPath('retour-natif-quai-absent.png')});
});
