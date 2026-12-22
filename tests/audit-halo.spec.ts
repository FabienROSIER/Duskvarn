import {expect,test} from '@playwright/test';
import {newWorld,step,serialize,worldCableRoute,worldCarreletStatus,useCable,useCarrelet,assemble} from '../src/world.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('repère de pierre : deux sites et mouvement réduit',async({page},info)=>{
 test.setTimeout(120000);
 const s=newWorld(233),key='duskvarn-v1-1';
 Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
 s.visits.ruins=true;
 const {block}=worldCarreletStatus(s)!.site;
 Object.assign(s.player,{x:block.x-.8,z:block.z,temp:85});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const scene=page.locator('#scene');
 async function record(phase:string,name:string){
  await page.locator('#continue').tap();
  await expect(scene).toHaveAttribute('data-carrelet-modele','blender');
  await expect(scene).toHaveAttribute('data-contrepoids-phase',phase);
  expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  await page.screenshot({path:info.outputPath(name+'.png')});
 }
 await page.goto('/');await record('ground','01-sol');
 await page.locator('#gather').tap();
 await expect(scene).toHaveAttribute('data-contrepoids-phase','held');
 await page.screenshot({path:info.outputPath('02-tenu.png')});
 const route=worldCableRoute(s); s.bag.fibre=2;expect(assemble(s,'corde').ok).toBe(true);
 Object.assign(s.player,block);expect(useCarrelet(s,'lift').ok).toBe(true);
 Object.assign(s.player,route.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);
 expect(useCarrelet(s,'dispatch').ok).toBe(true);
 const gap=route.receiver; Object.assign(s.player,{x:gap.x-1,z:gap.z,temp:85});
 for(let i=0;i<720&&worldCarreletStatus(s)?.phase!=='received';i++)step(s,1/60,{x:0,z:0});
 expect(worldCarreletStatus(s)?.phase).toBe('received');
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw:serialize(s)});
 await page.reload();await record('received','03-reception');
});
