import {expect,test} from '@playwright/test';
import {costs,dist,firstNightPreparation,footInteraction,newWorld,restore} from '../src/world.ts';
import {octantLabel,screenOctant} from '../src/hud-directions.ts';
test('une flèche diagonale lisible et nommée sans police de symboles',async({browser},info)=>{
 // The free initial survival choice now points to useful fire materials, not
 // the former compulsory axe target. Derive the real nearest native target.
 const initial=newWorld(42);
 expect(firstNightPreparation(initial)).toBe('voile');
 expect(footInteraction(initial).kind).toBe('none');
 const target=initial.nodes.filter(n=>n.left>0&&initial.bag[n.kind]<costs.feu[n.kind]&&dist(n,initial.player)<=12).sort((a,b)=>dist(a,initial.player)-dist(b,initial.player))[0];
 expect(target?.id).toBe('start-0');expect(target?.kind).toBe('bois');
 const dx=target.x-initial.player.x,dz=target.z-initial.player.z;
 expect(dx).toBeLessThan(0);expect(dz).toBeGreaterThan(0);
 const first=screenOctant(dx,dz,0),turned=screenOctant(dx,dz,Math.PI/4);
 // An independent north mark must rotate as well; no hard-coded swap alone.
 expect(first).toBe(5);expect(turned).toBe(6);
 const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage();await page.goto('/');
  await page.locator('#seed').fill('42');await page.locator('#start').tap();
  const hint=page.locator('#hint'),arrow=hint.locator('.direction-mark'),north=page.locator('#time .direction-mark path');
  await expect(hint).toContainText('Cherche : bois · '+Math.round(dist(initial.player,target))+' m');
  await expect(arrow).toHaveAttribute('aria-label',octantLabel(first));
  await expect(arrow.locator('path')).toHaveAttribute('transform','rotate('+first*45+' 8 8)');
  await expect(north).toHaveAttribute('transform','rotate(0 8 8)');
  const draw=await arrow.locator('svg').evaluate(s=>({w:s.getBoundingClientRect().width,stroke:getComputedStyle(s).strokeWidth}));
  expect(draw.w).toBeGreaterThan(8);expect(draw.stroke).not.toBe('0px');
  await page.screenshot({path:info.outputPath('cap-diagonal-320.png')});
  await page.locator('#camera-right').tap();
  await expect(north).toHaveAttribute('transform','rotate(45 8 8)');
  await expect(arrow.locator('path')).toHaveAttribute('transform','rotate('+turned*45+' 8 8)');
  await expect(arrow).toHaveAttribute('aria-label',octantLabel(turned));
  await expect(hint).toContainText('Cherche : bois · '+Math.round(dist(initial.player,target))+' m');
  const raw=await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'));expect(raw).not.toBeNull();
  const native=restore(raw!)!;expect(native.seed).toBe(initial.seed);expect(native.bag).toEqual(initial.bag);expect(dist(native.player,initial.player)).toBeLessThan(.001);
 }finally{await ctx.close();}
});
