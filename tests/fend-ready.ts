import {expect,type Page} from '@playwright/test';
/** Attendre un vrai modèle avant les gestes d'un combat déjà présent au carnet.
 * Si la garde a ouvert Pause, la reprise reste un vrai geste utilisateur. */
export async function waitFendReady(p:Page,clock=false){
 await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','blender',{timeout:14000});
 if(await p.locator('#pause-panel').isVisible()){
  if(clock)await p.clock.runFor(100);
  await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').tap();
  if(clock)await p.clock.runFor(16);
 }
}
