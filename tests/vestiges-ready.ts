import {expect,type Page} from '@playwright/test';
export async function waitVestigesReady(p:Page,clock=false){
 if(clock){
  if(await p.locator('#scene').getAttribute('data-vestiges-transport')==='attente')await p.clock.runFor(40);
  await expect(p.locator('#scene')).toHaveAttribute('data-vestiges-transport','blender',{timeout:14000});
  if(await p.locator('#scene').getAttribute('data-vestiges')!=='blender')await p.clock.runFor(40);
 }
 await expect(p.locator('#scene')).toHaveAttribute('data-vestiges','blender',{timeout:14000});
 if(await p.locator('#pause-panel').isVisible()){
  if(clock)await p.clock.runFor(100);
  await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').click();
  if(clock)await p.clock.runFor(16);
 }
}
