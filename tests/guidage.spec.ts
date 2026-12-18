import {expect,test} from '@playwright/test';
test('une flèche diagonale lisible et nommée sans police de symboles',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
 const page=await ctx.newPage();await page.goto('/');
 await page.locator('#seed').fill('42');await page.locator('#start').tap();
 const arrow=page.locator('#hint .direction-mark');
 await expect(arrow).toHaveAttribute('aria-label','en bas à droite');
 await expect(arrow.locator('path')).toHaveAttribute('transform','rotate(135 8 8)');
 const draw=await arrow.locator('svg').evaluate(s=>({w:s.getBoundingClientRect().width,stroke:getComputedStyle(s).strokeWidth}));
 expect(draw.w).toBeGreaterThan(8);expect(draw.stroke).not.toBe('0px');
 await page.screenshot({path:info.outputPath('cap-diagonal-320.png')});
 await page.locator('#camera-right').tap();
 await expect(arrow.locator('path')).toHaveAttribute('transform','rotate(180 8 8)');
 await expect(arrow).toHaveAttribute('aria-label','en bas');
 await ctx.close();
});
