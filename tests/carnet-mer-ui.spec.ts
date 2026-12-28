import {expect,test} from '@playwright/test';

test('carnet de mer : les valeurs ont un nom lisible sans survol, même sur téléphone',async({browser,baseURL})=>{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    await page.goto(baseURL!);
    const start=page.locator('#start');
    await expect(start).toBeInViewport({ratio:1});
    await start.tap();
    await expect(page.locator('#objective')).toContainText('La nuit sera froide. Un feu à l’abri aide à tenir.');
    for(const [id,label] of [['hp','Vie'],['stamina','Souffle'],['temp','Chaleur']]){
      await expect(page.locator('#gauge-'+id).getByText(label,{exact:true})).toBeVisible();
    }
    await expect(page.locator('.pack-strip').getByText('Fibre',{exact:true})).toBeVisible();
    const readings=await page.locator('#hud .readouts').boundingBox();
    expect(readings!.x+readings!.width).toBeLessThanOrEqual(320);
    await page.locator('#craft').tap();
    await expect(page.locator('#workshop')).toBeVisible();
    await expect(page.locator('[data-recipe=axe]')).toBeDisabled();
    await page.locator('#close-book').tap();
    await expect(page.locator('#workshop')).toBeHidden();
  }finally{await page.close();}
});
