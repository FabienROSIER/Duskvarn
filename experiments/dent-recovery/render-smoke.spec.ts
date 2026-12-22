import {test,expect} from '@playwright/test';
for(const [width,height,seed,fallback] of [[320,568,42,false],[844,390,233,true]] as const)test(`Dent réel ${seed} ${width}×${height} ${fallback?'secours':'Blender'}`,async({page},info)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&/shader|webgl/i.test(m.text()))errors.push(m.text());});
 await page.setViewportSize({width,height});if(fallback){await page.emulateMedia({reducedMotion:'reduce'});await page.route(/\/(naufrage|canot)\.glb(?:\?|$)/,r=>r.abort());}
 await page.goto('/experiments/dent-recovery/render-smoke.html');await expect.poll(()=>page.evaluate(()=>!!(window as any).smoke)).toBe(true);
 expect(await page.evaluate(()=>(window as any).smoke.ready())).toBe(true);
 for(const name of ['marine','quai','neige','abri']){
  const raw=await page.evaluate(async(name)=>(window as any).smoke.load(name),`${seed}-${name}`);
  let frame=await page.evaluate(()=>(window as any).smoke.frame());
  if(!fallback&&name==='marine'){await expect.poll(async()=>{return (await page.evaluate(()=>(window as any).smoke.frame())).dataset.canot;},{timeout:20000}).toBe('blender');await expect.poll(async()=>{return (await page.evaluate(()=>(window as any).smoke.frame())).dataset.hero;},{timeout:20000}).toBe('blender');}
  frame=await page.evaluate(()=>(window as any).smoke.frame());
  expect(frame.bytes).toBe(raw.trim());expect(frame.dataset.dentModele).toBe('relief-natif-rebuild1');expect(frame.dataset.gesteDent).toBe(name==='marine'?'ramer':'marcher');expect(frame.projection).not.toBeNull();expect(frame.stats.drawCalls).toBeLessThan(400);expect(frame.stats.triangles).toBeLessThan(800000);
  if(name==='quai')expect(frame.height).toBeGreaterThan(1);if(name==='neige'||name==='abri')expect(frame.height).toBeGreaterThan(3.8);
  if(fallback){expect(frame.dataset.hero).toBe('secours');expect(frame.dataset.canot).toBe('secours');}
  await page.screenshot({path:info.outputPath(name+'.png')});console.log(seed,name,frame.stats,frame.height,frame.dataset.hero,frame.dataset.canot);
 }
 expect(await page.evaluate(()=>(window as any).smoke.clear())).toBeNull();expect((await page.evaluate(()=>(window as any).smoke.old())).dentModele).toBeUndefined();
 expect(errors).toEqual([]);await page.evaluate(()=>(window as any).smoke.loss());await expect.poll(()=>page.evaluate(()=>(window as any).smoke.ready())).toBe(false);
});
