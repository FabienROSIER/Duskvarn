import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
const current='duskvarn-v1-2';
test.setTimeout(120000);
for(const [width,height] of [[320,480],[844,390]]){
 test.describe(`format ${width}x${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test(`retour accueil tactile ${width}×${height}`,async({page})=>{
  const s=newWorld(42);s.bag.bois=7;
  await page.addInitScript(({current,raw})=>{localStorage.setItem(current,raw);localStorage.setItem('duskvarn-v1-1','ancien carnet');localStorage.setItem('duskvarn-v1-3-backup','secours à conserver');},{current,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').tap();await page.locator('#pause').tap();
  const home=page.getByRole('button',{name:'Retour à l’accueil'});
  await expect(home).toBeVisible({timeout:3000});await home.tap();
  await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#pause-panel')).toBeHidden();
  await expect(page.locator('#manage-saves')).toBeFocused();await page.locator('#manage-saves').tap();
  await expect(page.locator('#carnet-list')).toBeVisible();
  await page.keyboard.press('Escape');await page.locator('#continue').tap();await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('2');
  const bytes=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem('duskvarn-v1-1'),localStorage.getItem('duskvarn-v1-3-backup')],current);
  expect(restore(bytes[0]!)?.bag.bois).toBe(7);expect(bytes.slice(1)).toEqual(['ancien carnet','secours à conserver']);
 });
 });
}
test('carnet changé ailleurs : la partie reste ouverte sans écraser la nouvelle copie',async({page})=>{
 await page.goto('/');await page.locator('#start').click();await page.locator('#pause').click();
 const other=serialize(newWorld(233));
 await page.evaluate(raw=>localStorage.setItem('duskvarn-v1-1',raw),other);
 await page.getByRole('button',{name:'Retour à l’accueil'}).click();
 await expect(page.locator('#pause-feedback')).toContainText('Ta partie reste ouverte');
 await expect(page.locator('#intro')).toBeHidden();await expect(page.locator('#pause-panel')).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBe(other);
});
