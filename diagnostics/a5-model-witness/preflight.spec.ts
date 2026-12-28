import {test,expect} from '@playwright/test';
for(const mode of ['hidden','layers'])test('A5 actual authored rail '+mode+' cannot witness a frame',async({page},info)=>{
 await page.goto('/diagnostics/a5-model-witness/');await expect.poll(async()=>page.evaluate(()=>typeof (window as any).a5Draw)).toBe('function');
 await expect.poll(async()=>page.evaluate(()=> (window as any).a5Draw()),{timeout:30000}).toEqual({ready:true,actual:true,visible:true,mask:1,unchanged:true,model:'blender'});
 const bad=await page.evaluate(m=>(window as any).a5Draw(m),mode);console.log(mode,bad);expect(bad.actual).toBe(true);expect(bad.unchanged).toBe(true);expect(bad.model).toBe('blender');expect(bad.ready).toBe(false);await page.screenshot({path:info.outputPath(mode+'.png')});
 await expect.poll(async()=>page.evaluate(()=>(window as any).a5Draw()),{timeout:10000}).toEqual({ready:true,actual:true,visible:true,mask:1,unchanged:true,model:'blender'});
});
