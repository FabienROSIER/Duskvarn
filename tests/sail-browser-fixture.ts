import {expect,type Page} from '@playwright/test';
import {discover,restore,serialize,type State,type P} from '../src/world.ts';
const key='duskvarn-v1-1';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
/** Isolated installation fixture for tests of notice, rendering and costs.
 * Transport is asserted before entering this fixture. The actual end-to-end
 * movement is exercised in voile-refuge-parcours.spec and native seed journeys.
 * The only pose command remains the real browser action. */
type SailModel='rivage'|'dedicated';
export async function resumeSailStance(page:Page,s:State,point:P,touch=false,model:SailModel='rivage'){
 const snapshot=structuredClone(s);Object.assign(snapshot.player,point);discover(snapshot);
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw:serialize(snapshot)});
 await page.reload();const b=page.locator('#continue');await(touch?b.tap():b.click());
 const scene=page.locator('#scene');
 if(model==='dedicated'){
  // This fixture deliberately keeps Rivage transport broken; only an actual
  // valid dedicated sail model can satisfy the installation gate after reload.
  await expect(scene).toHaveAttribute('data-rivage','secours',{timeout:30000});
  await expect(scene).toHaveAttribute('data-voile-refuge','blender',{timeout:30000});
 }else await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:30000});
 if(await page.locator('#pause-panel').isVisible()){const resume=page.locator('#resume');await(touch?resume.tap():resume.click());}
 return read(page);
}
export async function installAtRefuge(page:Page,s:State,touch=false,model:SailModel='rivage'){
 expect(s.sailCarried).toBe(true);expect(s.buildings.filter(b=>b.kind==='toit'&&!b.roofPaid)).toHaveLength(0);
 await resumeSailStance(page,s,{x:s.shelter.x,z:s.shelter.z+3.3},touch,model);
 const act=page.locator('#gather');await expect(act).toHaveAccessibleName('Tendre la toile au refuge');await expect(act).toBeEnabled();await(touch?act.tap():act.click());
 const after=await read(page);expect(after.sailCarried).toBeUndefined();expect(after.buildings.at(-1)).toMatchObject({kind:'toit',x:s.shelter.x,z:s.shelter.z,a:0});expect(after.serial).toBe(s.serial+1);expect(after.bag).toEqual(s.bag);return after;
}
