import {expect,test} from '@playwright/test';
import {canPlace,gather,place,reach,restore,serialize,step} from '../src/world.ts';
import {hacheEtMateriaux,marcher} from './premiere-nuit-fixture.ts';

const key='duskvarn-v1-1';
for(const [width,height] of [[320,568],[844,390]])test(`rocher intact ${width}×${height} : véritable aperçu rouge sans paiement`,async({browser},info)=>{
 const s=hacheEtMateriaux(true),n=s.nodes.find(n=>n.id==='wild-47')!;marcher(s,n,2.1);
 const front={x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)};
 expect(front).toEqual({x:26,z:16});expect(n.left).toBe(6);expect(canPlace(s,'etabli',front,0).why).toMatch(/rocher/i);
 const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();
  const scene=p.locator('#scene'),status=p.locator('#build-placement-status'),place=p.locator('#place');
  await expect(scene).toHaveAttribute('data-bench-preview','blender',{timeout:14000});
  await expect(status).toHaveAttribute('data-valid','false');await expect(status).toContainText('Rocher sur l’emplacement.');
  // Ordinary plans keep their refusal button tappable to show a reason.
  await expect(place).toBeInViewport({ratio:1});await expect(place).not.toHaveClass(/\bprimary\b/);
  await place.tap();await expect(p.locator('#build-panel')).toBeVisible();
  await expect(status).toHaveAttribute('data-valid','false');await expect(status).toContainText('Rocher sur l’emplacement.');
  await p.screenshot({path:info.outputPath('rocher-pose-refusee.png')});
  await p.locator('#cancel-build').tap();await expect(p.locator('#build-panel')).toBeHidden();await p.locator('#pause').tap();
  const actual=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(actual.buildings).toEqual([]);expect(actual.serial).toBe(s.serial);expect(actual.bag).toEqual(s.bag);
  expect(actual.nodes.find(q=>q.id===n.id)?.left).toBe(6);
 }finally{await c.close();}
});

for(const [width,height] of [[320,568],[844,390]])test(`tronc sur le bord de l’établi ${width}×${height} : vrai aperçu rouge, aucun paiement`,async({browser},info)=>{
 const s=hacheEtMateriaux(true),n=s.nodes.find(n=>n.id==='wild-10')!;
 marcher(s,{x:9,z:40.2},.08);step(s,.04,{x:0,z:1});
 const front={x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)};
 expect(front).toEqual({x:9,z:43});expect(Math.hypot(n.x-front.x,n.z-front.z)).toBeGreaterThan(1.17);expect(n.left).toBe(7);
 expect(canPlace(s,'etabli',front,0).why).toMatch(/tronc/i);
 const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();
  const scene=p.locator('#scene'),status=p.locator('#build-placement-status'),place=p.locator('#place');
  await expect(scene).toHaveAttribute('data-bench-preview','blender',{timeout:14000});
  await expect(status).toHaveAttribute('data-valid','false');await expect(status).toContainText('Tronc sur l’emplacement');
  await expect(place).toBeInViewport({ratio:1});await expect(place).not.toHaveClass(/\bprimary\b/);
  await place.tap();await expect(p.locator('#build-panel')).toBeVisible();await expect(status).toHaveAttribute('data-valid','false');
  await p.screenshot({path:info.outputPath('tronc-bord-pose-refusee.png')});
  await p.locator('#cancel-build').tap();await expect(p.locator('#build-panel')).toBeHidden();await p.locator('#pause').tap();
  const actual=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(actual.buildings).toEqual([]);expect(actual.serial).toBe(s.serial);expect(actual.bag).toEqual(s.bag);expect(actual.nodes.find(q=>q.id===n.id)?.left).toBe(7);
 }finally{await c.close();}
});

for(const [width,height] of [[320,568],[844,390]])test(`battant devant un pin intact ${width}×${height} : aperçu rouge et paiement refusé`,async({browser},info)=>{
 const s=hacheEtMateriaux(true),extra=s.nodes.find(n=>n.id==='start-1')!,n=s.nodes.find(n=>n.id==='wild-10')!;
 marcher(s,extra,2.1);expect(reach(s)?.id).toBe(extra.id);expect(gather(s).ok).toBe(true);
 marcher(s,{x:9,z:42.05},.08);step(s,.04,{x:0,z:1});
 const front={x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)};
 expect(front).toEqual({x:9,z:45});expect(place(s,'etabli',{x:11.4,z:42.4},0).ok).toBe(true);
 expect(canPlace(s,'porte',front,0).why).toBe('Le battant rencontre un tronc.');
 const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();await p.locator('#build').tap();await p.locator('[data-build=porte]').tap();
  const scene=p.locator('#scene'),status=p.locator('#build-placement-status'),commit=p.locator('#place');
  await expect(scene).toHaveAttribute('data-porte-preview','blender',{timeout:14000});
  await expect(status).toHaveAttribute('data-valid','false');await expect(status).toContainText('Le battant rencontre un tronc.');
  await expect(commit).toBeInViewport({ratio:1});await commit.tap();await expect(status).toHaveAttribute('data-valid','false');
  await p.screenshot({path:info.outputPath('battant-tronc-refuse.png')});await p.locator('#cancel-build').tap();await p.locator('#pause').tap();
  const actual=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(actual.buildings).toEqual(s.buildings);expect(actual.serial).toBe(s.serial);expect(actual.bag).toEqual(s.bag);expect(actual.nodes.find(q=>q.id===n.id)?.left).toBe(n.left);
 }finally{await c.close();}
});
