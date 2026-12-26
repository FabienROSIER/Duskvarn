import {expect,test} from '@playwright/test';
import {canPlace,restore,serialize} from '../src/world.ts';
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
