import {expect,type Page} from '@playwright/test';
/** Attente réelle du GLB et montage dans une frame, sans modifier la simulation. */
export async function waitRefugeReady(p:Page,clock=false){
 if(clock&&await p.locator('#scene').getAttribute('data-refuge-transport')==='attente')await p.clock.runFor(40);
 await expect(p.locator('#scene')).toHaveAttribute('data-refuge-transport','blender',{timeout:14000});
 if(clock&&await p.locator('#scene').getAttribute('data-refuge-roche')!=='blender')await p.clock.runFor(40);
 await expect(p.locator('#scene')).toHaveAttribute('data-refuge-roche','blender');
}
