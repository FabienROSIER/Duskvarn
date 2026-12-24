import {test,expect} from '@playwright/test';
import * as g from '../src/world.ts';
const key='duskvarn-v1-1';
function fixture(){
 const s=g.newWorld(42);s.atelier={...g.stock(s),bench2:true};s.bag={bois:100,pierre:50,fibre:50,baies:0};const x=-21,z=6.5;
 const f={id:'pose-1',kind:'caillebotis',x,z,a:0};
 Object.assign(s.player,{x:x+2.4,z:z+2.4});
 expect(g.place(s,'caillebotis',f,0).ok).toBe(true);
 expect(g.place(s,'casier',f,0,false,false,{kind:'floor',ids:[f.id]}).ok).toBe(true);
 expect(g.transferCrate(s,'pose-2','bois','deposit').ok).toBe(true);
 for(const w of [{x:x-1.3,z,a:Math.PI/2},{x,z:z-1.3,a:0},{x:x+1.3,z,a:Math.PI/2}])expect(g.place(s,'mur',w,w.a).ok).toBe(true);
 Object.assign(s.player,{x,z:10.8,a:Math.PI});return s;
}
for(const [width,height,touch] of [[1280,720,false],[320,480,true]] as const)test('dernier accès casier porté : même refus aperçu et paiement '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(80000);
 const s=fixture(),c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:g.serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
  const canvas=p.locator('#scene');
  for(const [attr,status] of [['data-ateliers','blender'],['data-casier','blender'],['data-mur','blender']])await expect(canvas).toHaveAttribute(attr,status,{timeout:30000});
  await p.locator('#build').click();await p.locator('[data-build=mur]').click();
  await expect(p.locator('#build-placement-status')).toContainText('Laisse un accès praticable au casier.');
  await expect(p.locator('#place')).not.toHaveClass(/primary/);
  await p.locator('#place').click();await expect(p.locator('#notice')).toContainText('Laisse un accès praticable au casier.');
  const after=g.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
  expect(after.buildings).toEqual(s.buildings);expect(after.bag).toEqual(s.bag);expect(after.serial).toBe(s.serial);
  await p.screenshot({path:info.outputPath('dernier-acces-refus.png')});
  await p.locator('#cancel-build').click();expect(errors).toEqual([]);
 }finally{await c.close();}
});
