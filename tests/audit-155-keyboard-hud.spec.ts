import {test, expect} from '@playwright/test';

// A real Tab navigation chooses a labelled HUD button. Space must activate
// that control, not the global combat shortcut. A separate existing hero
// journey exercises Space after clicking a harvest button with the mouse.
for (const item of [
  {previous:'#attack', target:'#craft', outcome:'#workshop', name:'Fabriquer'},
  {previous:'#craft', target:'#build', outcome:'#build-panel', name:'Construire'},
  {previous:'#build', target:'#pause', outcome:'#pause-panel', name:'Pause'},
]) {
  test(`Tab puis Espace active ${item.name} au lieu de frapper`, async ({page}) => {
    await page.goto('/');
    await page.locator('#seed').fill('42');
    await page.locator('#start').click();
    await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:20000});
    await expect(page.locator(item.previous)).toBeEnabled();
    await page.locator(item.previous).focus();
    await page.keyboard.press('Tab');
    const control=page.locator(item.target);
    await expect(control).toBeFocused();
    await expect(control).toBeEnabled();
    await expect(page.locator(item.outcome)).toBeHidden();
    await page.keyboard.press('Space');
    await expect(page.locator(item.outcome)).toBeVisible();
  });
}
