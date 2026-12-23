import {holdNativeTouch} from './native-touch-hold.ts';
import { expect,test,type Browser,type Page } from '@playwright/test';
import { act,boatPose,choosePassage,dist,isWet,newWorld,passagePreview,place,restore,serialize,step,voyageStatus,warmth,type State } from '../src/world.ts';

const SAVE='duskvarn-v1-1';
function ready(way:'aller'|'retour',hut:'none'|'sheltered'|'pretend'='none'){
  const s=newWorld(42);
  s.t=1550;s.dawn=s.axe=s.visits.ruins=true;
  s.bag={bois:8,pierre:3,fibre:3,baies:1};
  Object.assign(s.player,s.chart.docks.home.land);
  if(hut!=='none'){
    expect(place(s,'toit',{x:58,z:4},0).ok).toBe(true);
    expect(place(s,'feu',{x:hut==='sheltered'?58:55,z:4},0).ok).toBe(true);
  }
  if(way==='retour'){
    s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
    Object.assign(s.player,s.chart.docks.shoal.land);
  }
  return s;
}
async function boot(browser:Browser,s:State){
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const p=await c.newPage(),input=await c.newCDPSession(p);
  const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  const time=new Date('2026-12-20T08:18:00Z');
  await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
  await p.goto('/');
  const tap=async(sel:string)=>{
    const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
    const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
    expect(await p.evaluate(({x,y,sel})=>!!document.elementFromPoint(x,y)?.closest(sel),{x,y,sel}),sel+' au toucher').toBe(true);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.clock.runFor(190);
  };
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
  return {c,p,input,tap,errors,read:async()=>restore((await p.evaluate(k=>localStorage.getItem(k)!,SAVE)))!};
}
async function layout(p:Page){
  return p.evaluate(()=>{
    const box=(q:string)=>{const a=document.querySelector<HTMLElement>(q)!,r=a.getBoundingClientRect();return {
      left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,visible:a.checkVisibility(),
    };};
    const selectors=['#notice','#hint','#gather','#joystick','.cameras','#voyage-bar','#sail-wide','#sail-lee'];
    return Object.fromEntries(selectors.map(q=>[q,box(q)]));
  });
}

test('premier quai : le repli est proposé sans construire, masquer la météo ni bloquer Embarquer',async({browser},info)=>{
  const s=ready('aller'),{c,p,input,tap,read,errors}=await boot(browser,s);
  try{
    await expect(p.locator('#hint')).toContainText('Toit + feu pour le retour ?');
    await expect(p.locator('#voyage-info')).toContainText('Pluie forte');
    await expect(p.locator('#gather > span')).toHaveText('Embarquer');
    await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(p.locator('#gather')).toBeEnabled();
    const before=await read();expect(before.buildings).toEqual([]);expect(before.bag).toEqual(s.bag);
    const d=await layout(p);
    expect(d['#notice'].visible).toBe(true);
    expect(d['#notice'].top,'ne pas cacher la légende du comparateur avec la notification naturelle').toBeGreaterThanOrEqual(d['#voyage-bar'].bottom);
    expect(d['#hint'].bottom).toBeLessThanOrEqual(d['#joystick'].top+1);
    const j=d['#joystick'],x=j.left+j.width/2,y=j.top+j.height/2;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-22,y}]});
    await holdNativeTouch(()=>p.clock.runFor(240));
    const moving=await layout(p);
    expect(moving['#notice'].visible).toBe(true);
    expect(moving['#notice'].top).toBeGreaterThanOrEqual(moving['#voyage-bar'].bottom);
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    expect(d['#voyage-bar'].right).toBeLessThan(d['.cameras'].left);
    expect(d['#sail-wide'].height).toBeGreaterThanOrEqual(44);
    await p.screenshot({path:info.outputPath('aller-repli-facultatif.png')});
    await tap('#sail-lee');
    const walked=await read();
    expect(Math.hypot(walked.player.x-before.player.x,walked.player.z-before.player.z)).toBeGreaterThan(.1);
    await tap('#gather');
    expect((await read()).nav).toMatchObject({mode:'sailing',lastDock:'home'});
    expect((await read()).buildings).toEqual([]);
    await expect(p.locator('#route-picks')).toBeHidden();
    console.log('aller 320x480 : bas comparateur %d, début notice %d (%d en mouvement), bas de bulle %d, joystick %d, boutons %d/%d',d['#voyage-bar'].bottom,d['#notice'].top,moving['#notice'].top,d['#hint'].bottom,d['#joystick'].top,d['#sail-wide'].height,d['#sail-lee'].height);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('retour pluvieux : vrai foyer abrité annoncé, estimations conservées, le Large reste pilotable',async({browser},info)=>{
  const s=ready('retour','sheltered'),{c,p,input,tap,read,errors}=await boot(browser,s);
  try{
    const expand=p.locator('#voyage-expand');if(await expand.isVisible())await tap('#voyage-expand');
    const expected=passagePreview(s);
    await expect(p.locator('#voyage-info')).toHaveText('Foyer abrité à la cale d’arrivée');
    await expect(p.locator('#sail-wide-cold')).toHaveText(Math.round(expected.large.distance)+' m · ≈ −'+Math.round(expected.large.cooling));
    await expect(p.locator('#sail-lee-cold')).toHaveText(Math.round(expected.chenal.distance)+' m · ≈ −'+Math.round(expected.chenal.cooling));
    expect(expected.large.cooling).toBeGreaterThan(expected.chenal.cooling);
    const d=await layout(p);
    expect(d['#voyage-bar'].bottom).toBeLessThan(d['#gather'].top);
    expect(d['#sail-wide'].height).toBeGreaterThanOrEqual(44);
    expect(d['#sail-lee'].height).toBeGreaterThanOrEqual(44);
    await p.screenshot({path:info.outputPath('retour-foyer-abrite.png')});
    await tap('#sail-wide');await tap('#gather');
    const initial=await read();
    expect(initial.nav).toMatchObject({mode:'sailing',lastDock:'shoal'});
    expect(initial.passage).toBe('large');
    await expect(p.locator('#route-picks')).toBeHidden();
    const r=await p.locator('#joystick').boundingBox();expect(r).not.toBeNull();
    const x=r!.x+r!.width/2,y=r!.y+r!.height/2;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-30}]});
    await holdNativeTouch(()=>p.clock.runFor(890));
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await tap('#pause');
    const underway=await read();
    expect(Math.hypot(underway.player.x-initial.player.x,underway.player.z-initial.player.z)).toBeGreaterThan(.1);
    expect(underway.buildings).toEqual(s.buildings);
    expect(errors).toEqual([]);
    console.log('retour 320x480, bas comparateur %d, début embarquement %d, boutons %d/%d',d['#voyage-bar'].bottom,d['#gather'].top,d['#sail-wide'].height,d['#sail-lee'].height);
  }finally{await c.close();}
});

test('retour pluvieux : toit et feu séparés ne remplacent pas le conseil météo',async({browser},info)=>{
  const {c,p,tap,errors}=await boot(browser,ready('retour','pretend'));
  try{
    if(await p.locator('#voyage-expand').isVisible())await tap('#voyage-expand');
    await expect(p.locator('#voyage-info')).toHaveText('Pluie forte · chenal conseillé');
    const d=await layout(p);
    console.log('témoin faux repli 320x480, bas comparateur %d, boutons %d/%d',d['#voyage-bar'].bottom,d['#sail-wide'].height,d['#sail-lee'].height);
    await p.screenshot({path:info.outputPath('retour-faux-repli.png')});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});


test('en débarquant du Goulet sous la pluie, le froid conseille le sec sans désactiver le canot',async({browser})=>{
  const approaching=ready('retour');
  expect(choosePassage(approaching,'chenal')).toMatchObject({ok:true});
  expect(act(approaching)).toMatchObject({ok:true});
  // Prepare the legal approach with the real helm once; the actual landing is a browser touch.
  for(let i=0;i<60*30;i++){
    const v=voyageStatus(approaching);
    if(v.action==='dock')break;
    const b=boatPose(approaching),gap=dist(b,v.target),d=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
    const angle=Math.atan2(Math.sin(d),Math.cos(d));
    step(approaching,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,angle*2.9)),
      throttle:Math.abs(angle)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  expect(voyageStatus(approaching)).toMatchObject({atSea:true,action:'dock',destination:'home'});
  expect(isWet(approaching.t)).toBe(true);
  const hints:string[]=[];
  for(const temp of [18,52]){
    const start=structuredClone(approaching);start.player.temp=temp;
    const {c,p,tap,read,errors}=await boot(browser,start);
    try{
      await expect(p.locator('#gather')).toHaveAccessibleName(/^Accoster/);
      await tap('#gather');
      const landed=await read();
      expect(landed.nav).toMatchObject({mode:'moored',dock:'home'});
      expect(landed.player).toMatchObject(start.chart.docks.home.land);
      expect(warmth(landed)).toEqual({covered:false,fire:false});
      expect(isWet(landed.t)).toBe(true);
      // Le titre décrit la cale ouverte ; les conseils de froid restent dans le bandeau.
      await expect(p.locator('#objective')).toHaveText('Canot au quai · traversée possible');
      await expect(p.locator('#voyage-info')).toHaveText('Pluie forte · chenal conseillé');
      await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers le Goulet noir');
      hints.push((await p.locator('#hint').innerText()).trim());
      await tap('#sail-wide');
      await tap('#gather');
      expect(await read()).toMatchObject({passage:'large',nav:{mode:'sailing',lastDock:'home'}});
      expect(errors).toEqual([]);
    }finally{await c.close();}
  }
  expect(hints).toEqual(['Froid : mets-toi à l’abri de la pluie','Embarquer vers le Goulet noir']);
});
