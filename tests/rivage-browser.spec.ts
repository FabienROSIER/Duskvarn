import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';

for(const outcome of ['retard','absence'] as const){
  test('le rivage reste jouable en cas de '+outcome+' du modèle Blender',async({page},info)=>{
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    const s=newWorld(42);
    s.axe=true;
    s.t=590;
    Object.assign(s.player,s.rack);
    await page.setViewportSize({width:844,height:390});
    await page.addInitScript(raw=>localStorage.setItem('duskvarn-v1-1',raw),serialize(s));
    let release!:()=>void;
    const wait=new Promise<void>(resolve=>{release=resolve;});
    const request=page.waitForRequest('**/rivage*.glb');
    await page.route('**/rivage*.glb',async route=>{
      await wait;
      if(outcome==='retard')await route.continue();
      else await route.abort();
    });
    try{
      await page.goto('/',{waitUntil:'domcontentloaded'});
      await request;
      await page.locator('#continue').click();
      const canvas=page.locator('canvas[data-hero="blender"]');
      await expect(canvas).toBeVisible({timeout:18000});
      await expect(canvas).toHaveAttribute('data-rivage','secours');
      await expect(canvas).toHaveAttribute('data-debris-rivage','blender');
      const completion=outcome==='retard'
        ?page.waitForResponse('**/rivage*.glb')
        :page.waitForEvent('requestfailed',r=>r.url().includes('/rivage'));
      release();
      await completion;
      await expect(canvas).toHaveAttribute('data-rivage',outcome==='retard'?'blender':'secours');
      await expect(canvas).toHaveAttribute('data-debris-rivage','blender');
      await page.locator('#gather').click();
      await expect(page.locator('#choice-panel')).toBeVisible();
      await page.screenshot({path:info.outputPath('treuil-'+outcome+'.png')});
      expect(errors).toEqual([]);
    }finally{
      release();
    }
  });
}
