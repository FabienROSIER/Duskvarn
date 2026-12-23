import {test,expect,type Page} from '@playwright/test';
const e2='/experiments/expedition-v11-store-e2/index.html',key='duskvarn-v1-1';
const legacy=(p:Page)=>p.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),key);
async function row(p:Page){return p.evaluate(async()=>{const {makeExpeditionRepository,createExpeditionIndexedDriver}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('copie-e2');});}
async function seed(p:Page){await p.goto(e2);await expect(p.locator('#status')).toHaveText('Prêt');await p.locator('#fixture').click();await p.locator('#consent').check();await p.locator('#derive').click();await expect(p.locator('#mounted')).toContainText('Révision 1');}
async function title(p:Page){await p.goto('/');await expect(p.locator('#intro')).toBeVisible();await expect(p.locator('#start')).toBeHidden();await expect(p.locator('#continue')).toBeHidden();await expect(p.locator('#manage-saves')).toBeHidden();await expect(p.locator('[data-expedition-resume="copie-e2"]')).toBeEnabled();}
async function enter(p:Page){await p.locator('[data-expedition-resume="copie-e2"]').click();await expect(p.locator('#intro')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-moulin-modele','blender');await expect(p.locator('#scene')).toHaveAttribute('data-moulin-rack','0');}
test('real game resumes a consented v11 copy, renders true Blender mill and returns after durable save',async({page})=>{
 await seed(page);const originals=await legacy(page),initial=(await row(page))!;await title(page);
 expect(await row(page)).toEqual(initial);await expect(page.locator('#scene')).not.toHaveAttribute('data-moulin-modele','blender');await enter(page);
 // If ordinary model gates briefly paused the app, wait for their own normal resume readiness.
 if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled({timeout:25_000});await page.locator('#resume').click();}
 await page.locator('#craft').click();await page.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).click();
 await expect(page.locator('#recipes')).toContainText('Transmission du moulin liée');await expect(page.locator('#recipes').getByText('Transmission du moulin liée').first().locator('..')).not.toContainText('Démonter');
 await page.locator('#close-book').click();await page.keyboard.down('d');await page.waitForTimeout(500);await page.keyboard.up('d');
 await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const progressed=(await row(page))!;expect(progressed.revision).toBeGreaterThan(1);expect(progressed.primary).not.toBe(initial.primary);
 await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible();const durable=(await row(page))!;expect(durable.revision).toBeGreaterThanOrEqual(progressed.revision);expect(await legacy(page)).toEqual(originals);
 await page.locator('[data-expedition-resume="copie-e2"]').click();await expect(page.locator('#intro')).toBeHidden();await expect(page.locator('#scene')).toHaveAttribute('data-moulin-modele','blender');expect(await legacy(page)).toEqual(originals);
});
test('failed true GLB load never enters or advances the paid copy; retry distinct URL then resume',async({page})=>{
 await seed(page);const originals=await legacy(page),initial=(await row(page))!;let failed=0,retried=0;
 await page.route('**/src/assets/moulin-relais.glb*',async route=>{
  const u=new URL(route.request().url());if(!u.searchParams.has('retry')){failed++;await route.abort();}
  else{retried++;await route.continue();}
 });
 await title(page);await page.locator('[data-expedition-resume="copie-e2"]').click();await expect(page.locator('#intro-feedback')).toContainText('Copie non ouverte');await expect(page.locator('#intro')).toBeVisible();expect(failed).toBeGreaterThan(0);expect(await row(page)).toEqual(initial);expect(await legacy(page)).toEqual(originals);
 await expect(page.locator('[data-expedition-resume="copie-e2"]')).toBeEnabled();await enter(page);expect(retried).toBeGreaterThan(0);expect(await legacy(page)).toEqual(originals);
});
