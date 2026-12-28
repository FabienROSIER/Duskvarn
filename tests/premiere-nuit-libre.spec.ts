import {waitRefugeReady} from './refuge-ready.ts';
import {waitFendReady} from './fend-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type BrowserContext,type TestInfo} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {dist,newWorld,serialize,type State} from '../src/world.ts';
import {hacheEtMateriaux,jusqua,premierFroid,sousRoche} from './premiere-nuit-fixture.ts';

async function ouvrir(c:BrowserContext,s:State,info:TestInfo){
  const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const now=new Date('2026-12-20T08:00:00Z');
  await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
  await p.goto('/');await p.locator('#continue').tap();
  // La frame du refuge peut être montée après le premier HUD. Garder les
  // 280 ms historiques après le vrai montage, avant de lire indice ou flèche.
  if(s.region==='home'&&dist(s.player,s.shelter)<38)await waitRefugeReady(p,true);
  await p.clock.runFor(280);
  const move=async(x:number,z:number,ms:number)=>{
    const b=(await p.locator('#joystick').boundingBox())!,cx=b.x+b.width/2,cz=b.y+b.height/2;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz,id:1}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+28*x,y:cz+28*z,id:1}]});
    await holdNativeTouch(()=>p.clock.runFor(ms));
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(40);
  };
  const shot=async(name:string)=>{
    const {data}=await input.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
  };
  const badge=async()=>{
    const title='À l’abri de la pluie';
    await expect(p.locator('#sheltered small')).toHaveText(title);
    await expect(p.locator('#sheltered')).toHaveAttribute('title',title);
    await expect(p.locator('#vitals')).toContainText(title);
    const shelter=p.locator('#sheltered');
    await expect(shelter).toBeInViewport({ratio:1});
    expect(await shelter.evaluate(el=>{
      const text=el.querySelector('small')!.getBoundingClientRect(),badge=el.getBoundingClientRect();
      return text.left>=badge.left&&text.right<=badge.right;
    })).toBe(true);
  };
  return {p,move,shot,errors,badge};
}

test('320×480 : rentrer au sec sans feu ne relance pas le trajet de la voile',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try {
    const s=premierFroid(),{p,move,shot,errors,badge}=await ouvrir(c,s,info);
    const cap=p.locator('#objective'),hint=p.locator('#hint');
    await expect(hint).toContainText('Froid : refuge sous roche');
    await expect(cap).toHaveText('Froid · trouve un abri');
    await shot('01-froid-devant-la-roche');
    const d=dist(s.player,s.shelter);
    await move((s.shelter.x-s.player.x)/d,(s.shelter.z-s.player.z)/d,Math.round((d-1.10)/4.3*1000));
    await badge();
    await expect(cap).toHaveText('Au sec · pas de foyer allumé');
    await expect(hint).toContainText('Construire → Feu');
    await expect(hint.locator('.direction-mark')).toHaveCount(0);
    await shot('02-au-sec-froid-sans-flèche');
    await p.locator('#build').tap();
    await expect(p.getByRole('button',{name:'Feu',exact:true})).toBeVisible();
    expect(errors).toEqual([]);
  } finally {await c.close();}
});

for(const height of [480,568])test(`320×${height} : le badge de pluie et la vraie alerte ne recouvrent pas la caméra`,async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try {
    const s=hacheEtMateriaux();sousRoche(s,.92);
    jusqua(s,706.7);expect(s.enemySeen).toBe(false);
    const {p,shot,errors,badge}=await ouvrir(c,s,info);
    const hint=p.locator('#hint');await waitFendReady(p,true);
    for(let i=0;i<70&&!((await hint.innerText()).includes('Fend-Sel en attaque'));i++)
      await p.clock.runFor(100);
    await expect(hint).toContainText('Fend-Sel en attaque');
    await expect(p.locator('#objective')).toContainText('Aube dans');
    await badge();
    const h=(await hint.boundingBox())!,camera=(await p.locator('.cameras').boundingBox())!;
    expect(h.x+h.width<=camera.x||camera.x+camera.width<=h.x||h.y+h.height<=camera.y||camera.y+camera.height<=h.y).toBe(true);
    expect(await p.locator('#camera-left').evaluate(el=>{
      const a=el.getBoundingClientRect();return el.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
    })).toBe(true);
    await shot('03-alerte-reelle-et-badge-pluie');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('320×480 : sans hache, l’abri réel et la proposition de feu priment sur un détour de récolte',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try {
    const s=premierFroid(newWorld(42));sousRoche(s);
    expect(s.axe).toBe(false);expect(s.player.temp).toBeLessThan(34);
    const {p,shot,errors,badge}=await ouvrir(c,s,info);
    const hint=p.locator('#hint');
    await badge();
    await expect(p.locator('#objective')).toContainText('Au sec · pas de foyer allumé');
    await shot('04-feu-optionnel-sous-roche');
    await expect(hint).toContainText('Construire → Feu');
    await expect(hint.locator('.direction-mark')).toHaveCount(0);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
