import {expect,test,type Browser} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';

async function boot(browser:Browser,pic:boolean,dark=false,reduce=false,blocked=false,height=568){
  const s=newWorld(317);
  Object.assign(s,{t:dark?1665:1450,region:'shoal',axe:true,dawn:true,shoalVisited:true,shoalReserveSeen:true,
    nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;s.atelier={corde:0,planche:0,pic,cape:false,lame:false};
  const spot=s.shoal.reserve;
  Object.assign(s.player,{x:spot.x-1.85,z:spot.z+.26,a:Math.PI/2,temp:80});
  const c=await browser.newContext({viewport:{width:320,height},hasTouch:true,isMobile:true,reducedMotion:reduce?'reduce':'no-preference'});
  const p=await c.newPage(), clock=new Date('2026-12-20T01:39:00Z');
  const input=await c.newCDPSession(p);
  let requests=0;
  await p.route('**/pic-carrier-*.glb',async r=>{requests++;blocked?await r.abort():await r.continue();});
  await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key,raw:serialize(s)});
  await p.goto('/');
  const tap=async(sel:string)=>{
    const b=(await p.locator(sel).boundingBox())!;
    expect(b,sel).not.toBeNull();
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const scene=p.locator('#scene'),run=(ms:number)=>p.clock.runFor(ms);
  const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(200);await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
  for(let i=0;i<8;i++){
    if(await scene.getAttribute('data-reserve-haute-modele')==='blender'&&(!pic||(blocked?requests>0:await scene.getAttribute('data-pic')==='blender')))break;
    await p.waitForTimeout(140);await run(90);
  }
  return {c,p,tap,scene,run,read,requests:()=>requests};
}

test('pic : deux gestes visibles au vrai basalte, aucun outil porté au repos',async({browser},info)=>{
  const {c,p,tap,scene,run,read,requests}=await boot(browser,true);
  try{
    await expect(p.locator('#gather span')).toHaveText('Miner');
    await tap('#gather');await run(195);
    await expect(scene).toHaveAttribute('data-gesture','mine');
    await expect(scene).toHaveAttribute('data-pic','blender');
    await expect(scene).toHaveAttribute('data-pic-visible','oui');
    expect(requests()).toBe(1);
    expect((await read()).bag.pierre).toBe(3);
    expect((await read()).shoal.nodes[0].left).toBe(1);
    await expect(p.locator('#hint')).toContainText('Miner encore');
    await p.screenshot({path:info.outputPath('pic-lever-jour.png')});
    await run(182);await expect(scene).toHaveAttribute('data-pic-visible','oui');
    await p.screenshot({path:info.outputPath('pic-impact-jour.png')});
    await run(418);
    await expect(scene).toHaveAttribute('data-gesture','none');
    await expect(scene).toHaveAttribute('data-pic-visible','non');
    await tap('#gather');await run(380);
    await expect(scene).toHaveAttribute('data-pic-visible','oui');
    expect((await read()).bag.pierre).toBe(4);
    expect((await read()).shoal.nodes[0].left).toBe(0);
    await run(450);await tap('#pause');
    const before=await read();expect(before.atelier?.pic).toBe(true);
    await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(170);
    expect((await read()).bag.pierre).toBe(4);
    await expect(scene).toHaveAttribute('data-pic-visible','non');
  }finally{await c.close();}
});

test('sombre : mouvement réduit conserve le pic sans modifier le rendement',async({browser},info)=>{
  const {c,p,tap,scene,run,read}=await boot(browser,true,true,true,false,480);
  try{
    await tap('#camera-right');await run(450);
    await tap('#gather');await run(395);
    await expect(scene).toHaveAttribute('data-gesture','mine');
    await expect(scene).toHaveAttribute('data-pic-visible','oui');
    await expect(p.locator('#hint')).toContainText('Miner encore');
    expect((await read()).bag.pierre).toBe(3);
    const geometry=await p.evaluate(()=>{
      const r=(id:string)=>document.getElementById(id)!.getBoundingClientRect();
      const bounds=(id:string)=>{const b=r(id);return {x:b.x,y:b.y,bottom:b.bottom,right:b.right,width:b.width,height:b.height};};
      const includesCenter=(id:string)=>{const b=r(id);return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('#'+id)!=null;};
      return {hint:bounds('hint'),camera:bounds('camera-right'),cable:bounds('cable-rig'),gather:bounds('gather'),joystick:bounds('joystick'),
        targets:['camera-right','gather','cable-rig','joystick'].map(includesCenter)};
    });
    const overlap=(a:typeof geometry.hint,b:typeof geometry.hint)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
    for(const other of [geometry.camera,geometry.cable,geometry.gather,geometry.joystick])expect(overlap(geometry.hint,other)).toBe(false);
    expect(geometry.targets).toEqual([true,true,true,true]);
    await info.attach('mesure-320x480',{body:JSON.stringify(geometry),contentType:'application/json'});
    console.log(JSON.stringify(geometry));
    await p.screenshot({path:info.outputPath('pic-sombre-reduit-profil.png')});
  }finally{await c.close();}
});

for(const blocked of [false,true])test(blocked?'GLB refusé : le pic équipé reste utilisable avec le geste de secours':'sans pic : ramassage et hache conservés, aucune requête de pic',async({browser})=>{
  const {c,p,tap,scene,run,read,requests}=await boot(browser,blocked,false,false,blocked);
  try{
    await expect(p.locator('#gather span')).toHaveText(blocked?'Miner':'Ramasser');
    await tap('#gather');await run(305);
    await expect(p.locator('#hint')).toContainText(blocked?'Miner encore':'Ramasser encore');
    await expect(scene).toHaveAttribute('data-gesture','pickup');
    expect(requests()).toBe(blocked?1:0);
    if(blocked)await expect(scene).toHaveAttribute('data-pic','secours');
    await expect(scene).toHaveAttribute('data-pic-visible','non');
    expect((await read()).bag.pierre).toBe(blocked?3:1);
    expect((await read()).shoal.nodes[0].left).toBe(blocked?1:3);
    expect((await read()).axe).toBe(true);
  }finally{await c.close();}
});
