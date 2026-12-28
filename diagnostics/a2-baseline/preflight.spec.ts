import {test,expect,type Locator} from '@playwright/test';
test('baseline fresh actual main: imperative axe, active fire plan and initial catalogue metadata (not A2 gate)',async({page},info)=>{
 const press=(b:Locator)=>info.project.name==='mobile'?b.tap():b.click();
 await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#start')).toBeEnabled({timeout:45000});await press(page.locator('#start'));await expect(page.locator('#intro')).toBeHidden({timeout:45000});
 await expect(page.locator('#objective')).toContainText('Fabrique une hache');await expect(page.locator('#build')).toBeEnabled();
 await press(page.locator('#build'));await expect(page.locator('#build-panel')).toBeVisible();await expect(page.locator('#build-selected-name')).toHaveText('Foyer');
 const read=await page.evaluate(()=>{const el=(q:string)=>document.querySelector<HTMLElement>(q)!;const card=el('[data-build-card=feu]');const visible=(e:HTMLElement)=>{const r=e.getBoundingClientRect();return e.checkVisibility()&&r.top>=0&&r.bottom<=innerHeight;};return {objective:el('#objective').textContent,selected:el('#build-selected-name').textContent,compact:el('#build-compact-bar').textContent,family:(el('#build-family-jump') as HTMLSelectElement).value,card:card.textContent,cardFullyVisible:visible(card),viewport:[innerWidth,innerHeight]};});
 console.log('ACTUAL_A2_BASELINE '+JSON.stringify(read));await page.screenshot({path:info.outputPath('fresh-build-baseline.png')});
});
