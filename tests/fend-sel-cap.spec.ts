import {waitFendReady} from './fend-ready.ts';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

test('le côté du Fend-Sel pendant son alerte reste lisible devant les commandes du portrait, même en tournant',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
  const key='duskvarn-v1-1';
  try{
    // État contrôlé pour isoler le repère et filmer une rotation, durée d’alerte volontairement prolongée.
    const s=newWorld(42);s.t=710.5;s.axe=true;s.enemySeen=true;
    s.enemy={x:s.player.x+3.35,z:s.player.z+.71,a:-1.78,hp:42,phase:'alerte',timer:4.7,spent:false};
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();await waitFendReady(p);
    const hint=p.locator('#hint'),turn=p.locator('#camera-right'),strike=p.locator('#attack');
    await expect(turn).toBeInViewport({ratio:1});await expect(strike).toBeInViewport({ratio:1});
    await expect(hint).toHaveText('Fend-Sel en attaque');
    await expect(hint.getByRole('img',{name:'à droite',exact:true})).toBeVisible();
    await turn.tap();
    await expect(hint.getByRole('img',{name:'en bas à droite',exact:true})).toBeVisible();
    await expect(turn).toBeInViewport({ratio:1});await expect(strike).toBeInViewport({ratio:1});
    await p.screenshot({path:info.outputPath('02-apres-rotation.png')});
    await p.locator('#pause').tap();
    const saved=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(saved.player.x).toBe(s.player.x);expect(saved.player.z).toBe(s.player.z);expect(saved.player.a).toBe(s.player.a);
    expect(saved.enemy?.hp).toBe(s.enemy.hp);
  }finally{await c.close();}
});
