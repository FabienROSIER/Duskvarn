import {expect,type Page} from '@playwright/test';
/** Attendre un vrai modèle avant les gestes d'un combat déjà présent au carnet.
 * Si la garde a ouvert Pause, la reprise reste un vrai geste utilisateur. */
export async function waitFendReady(p:Page,clock=false){
 if(clock&&await p.locator('#scene').getAttribute('data-fend-sel')==='attente')await p.clock.runFor(40);
 await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','blender',{timeout:14000});
 if(await p.locator('#pause-panel').isVisible()){
  if(clock)await p.clock.runFor(100);
  await expect(p.locator('#resume')).toBeEnabled();if(await p.evaluate(()=>navigator.maxTouchPoints>0))await p.locator('#resume').tap();else await p.locator('#resume').click();
  if(clock)await p.clock.runFor(16);
 }
}
