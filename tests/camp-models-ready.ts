import {expect,type Page} from '@playwright/test';
import {waitRefugeReady} from './refuge-ready.ts';

/** Reprise d'un vrai camp ancien avec plusieurs transports proches.
 * Le clock est suspendu : attendre le refuge monté et les vrais ouvrages
 * requis par les fixtures, puis une fenêtre HUD réelle avant le premier geste. */
export async function waitCampModelsReady(p:Page,models:ReadonlyArray<readonly [string,string|RegExp]>){
  await waitRefugeReady(p,true);
  const scene=p.locator('#scene');
  await Promise.all(models.map(([attribute,ready])=>expect(scene).toHaveAttribute('data-'+attribute,ready,{timeout:14000})));
  // Le HUD est réévalué à 130 ms ; 160 ms garantissent une fenêtre réelle.
  await p.clock.runFor(160);
  // Ni reprendre un écran Pause ouvert par une panne, ni agir pendant une garde.
  await expect(p.locator('#pause-panel')).toBeHidden();
  await expect(p.locator('#gather')).toBeEnabled();
}
