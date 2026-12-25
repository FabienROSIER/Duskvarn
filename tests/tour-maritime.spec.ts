import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Page,type BrowserContext,type TestInfo} from '@playwright/test';
import {premierAccostage} from './defile-fixture.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
import {row} from './arpenteur-fixture.ts';
import {clochesSession,saveClochesSession,readClochesSession,interactClochesSession,type ClochesSession} from '../src/cloches-session.ts';
import {boatPose,atSea,dist,radiusAt,worldHeight,type P} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1';
const readRaw=(page:Page)=>page.evaluate(k=>localStorage.getItem(k)!,key);
const wrap=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle));

/** One true engine-produced initial save. No world writes after opening the browser. */
async function open(page:Page,raw:string,touch:boolean){
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-22T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');if(touch)await page.locator('#continue').tap();else await page.locator('#continue').click();
 await waitInPlace(page,220);
}

/** The controller only uses player input, explicit Pause saves, and exact read-only snapshots.
 * Coarse gestures limit the expensive software-rendered frames; no teleport, speed hack, or injected state. */
async function pilot(page:Page,context:BrowserContext,touch:boolean){
 const click=async(selector:string)=>{
   const el=page.locator(selector);
   if(touch){
     await expect(el).toBeVisible();const b=(await el.boundingBox())!;
     await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
   }else await el.click();
 };
 const cdp=touch?await context.newCDPSession(page):undefined;
 async function pulse(control:'left'|'right'|'forward',ms:number){
   if(ms<=0)return;
   if(cdp){
     const box=(await page.locator('#joystick').boundingBox())!,x=box.x+box.width/2,y=box.y+box.height/2;
     const r=Math.min(box.width,box.height)*.43;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(control==='left'?-r:control==='right'?r:0),y:y+(control==='forward'?-r:0)}]});
     await holdNativeTouch(()=>waitInPlace(page,ms));await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{
     const k=control==='left'?'ArrowLeft':control==='right'?'ArrowRight':'ArrowUp';
     await page.keyboard.down(k);await waitInPlace(page,ms);await page.keyboard.up(k);
   }
   await waitInPlace(page,control==='forward'?1250:650);
 }
 async function snapshot(){
   await expect(page.locator('#pause')).toBeVisible();
   await click('#pause');
   if(touch){
     await waitInPlace(page,250);
     if(!await page.locator('#resume').isVisible()){
       console.log('tap Pause après barre à répéter, deuxième geste réel');
       await waitInPlace(page,400);await click('#pause');await waitInPlace(page,250);
     }
   }
   try{await expect(page.locator('#resume')).toBeVisible();}
   catch(e){if(touch)console.log('pointer diagnostic',await page.evaluate(()=>({events:(window as any).__tourEvents,hit:(()=>{const b=document.querySelector('#pause')!.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.outerHTML;})()})));throw e;}
   const raw=await readRaw(page),s=readClochesSession(raw);
   expect(s).not.toBeNull();expect(s!.excursion).toBeUndefined();
   await click('#resume');await expect(page.locator('#pause')).toBeVisible();
   // Separate real touch gestures in played time; simultaneous virtual-clock taps
   // would not represent a human opening and closing Pause.
   if(touch)await waitInPlace(page,220);return s!;
 }
 async function go(target:P,tolerance=1.65){
   for(let iteration=0;iteration<14;iteration++){
     let s=await snapshot(),b=boatPose(s.world),length=dist(b,target);
     if(length<tolerance&&Math.abs(b.speed)<.35){console.log('waypoint natif',JSON.stringify({target,boat:b}));return s;}
     expect(atSea(s.world),JSON.stringify({target,b})).toBe(true);
     const turn=wrap(Math.atan2(target.x-b.x,target.z-b.z)-b.heading);
     if(Math.abs(turn)>(touch?.105:.035)){
       // Left stick steers + (the game's helm maps steer=-x), right steers -.
       await pulse(turn>0?'left':'right',Math.max(touch?65:30,Math.round(Math.abs(turn)/1.72*1000)));
       s=await snapshot();b=boatPose(s.world);length=dist(b,target);
       if(length<tolerance){console.log('waypoint natif',JSON.stringify({target,boat:b}));return s;}
       const remains=wrap(Math.atan2(target.x-b.x,target.z-b.z)-b.heading);
       if(Math.abs(remains)>.16)continue;
     }
     const distance=Math.min(24,length),seconds=distance<6.9?Math.sqrt(distance/3.377):(distance+1.096)/5.55;
     await pulse('forward',Math.round(seconds*1000));
   }
   const last=await snapshot();throw Error('Trajet navigateur bloqué '+JSON.stringify({target,boat:boatPose(last.world)}));
 }
 async function inspectMap(s:ClochesSession,info:TestInfo,name:string){
   await click('#map-open');const svg=page.locator('#map-svg'),m=svg.locator('[data-repere="joueur"]');
   await expect(svg).toHaveAttribute('data-view','archipelago');
   await expect(m).toBeVisible();
   const actual=await m.evaluate(el=>({x:Number(el.getAttribute('cx')),y:Number(el.getAttribute('cy'))})),b=boatPose(s.world);
   expect(actual.x).toBeCloseTo(82+b.x,1);expect(actual.y).toBeCloseTo(88+b.z,1);
   const v=await svg.evaluate((el:SVGSVGElement)=>({x:el.viewBox.baseVal.x,y:el.viewBox.baseVal.y,w:el.viewBox.baseVal.width,h:el.viewBox.baseVal.height}));
   expect(actual.x-5.3).toBeGreaterThan(v.x);expect(actual.x+5.3).toBeLessThan(v.x+v.w);
   expect(actual.y-5.3).toBeGreaterThan(v.y);expect(actual.y+5.3).toBeLessThan(v.y+v.h);
   await expect(page.locator('#map-cloches-cap')).toBeHidden();
   await page.screenshot({path:info.outputPath(name+'-atlas.png')});await click('#map-close');
 }
 async function reload(s:ClochesSession){
   // The played spacing between taps can legitimately advance the clock/autosave.
   // Reload the actual last bytes and verify that exact nautical pose, not a stale time sample.
   const before=await readRaw(page),saved=readClochesSession(before)!;
   expect(boatPose(saved.world)).toEqual(boatPose(s.world));
   await page.reload();expect(await readRaw(page)).toEqual(before);
   await expect(page.locator('#continue')).toBeEnabled();await click('#continue');await waitInPlace(page,160);
   const after=await snapshot();expect(dist(boatPose(saved.world),boatPose(after.world))).toBeLessThan(.08);
   expect(after.world.nav.mode).toBe(saved.world.nav.mode);
   return after;
 }
 return {click,go,snapshot,inspectMap,reload};
}

test('Goulet 42 : tour continu tactile portrait, nouvelle bande, vraie reprise et retour au même quai',async({browser},info)=>{
 test.setTimeout(300_000);
 const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const s=clochesSession(premierAccostage(42)),b=s.world.chart.docks.shoal.berth,c=s.world.chart.centers.shoal;
 await open(page,saveClochesSession(s),true);
 await page.evaluate(()=>{const w=window as any;w.__tourEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>{const p=e as PointerEvent;w.__tourEvents.push({type,target:(e.target as HTMLElement)?.id,ts:e.timeStamp,pointer:p.pointerId,x:p.clientX,y:p.clientY,prevented:e.defaultPrevented});if(w.__tourEvents.length>24)w.__tourEvents.shift();},true);});
 const p=await pilot(page,context,true);
 await expect(page.locator('#gather')).toHaveAccessibleName(/Embarquer|Rembarquer/);await p.click('#gather');
 for(const q of [{x:b.x-12,z:b.z},{x:b.x-12,z:c.z-34},{x:205,z:c.z-34}])await p.go(q);
 let east=await p.go({x:205,z:c.z},1.3);
 expect(boatPose(east.world).x).toBeGreaterThan(202);expect(JSON.parse(saveClochesSession(east)).requires).toContain('coastal-nav.v1');
 expect(worldHeight(42,boatPose(east.world).x,boatPose(east.world).z)).toBe(0);
 await expect(page.locator('canvas')).toHaveAttribute('data-ponton','blender',{timeout:14000});
 await page.screenshot({path:info.outputPath('01-goulet-est-rendu.png')});await p.inspectMap(east,info,'02-goulet-est');
 east=await p.reload(east);await page.screenshot({path:info.outputPath('03-goulet-est-reprise.png')});
 for(const q of [{x:205,z:c.z+43},{x:b.x-12,z:c.z+43},{x:b.x-12,z:b.z}])await p.go(q);
 await p.go(b,1.1);await expect(page.locator('#gather')).toHaveAccessibleName('Revenir au quai');await p.click('#gather');
 const end=await p.snapshot();expect(end.world.region).toBe('shoal');expect(atSea(end.world)).toBe(false);expect(end.world.died).toBe(0);expect(end.world.cite).toBeUndefined();expect(end.seen).toBeUndefined();expect(errors).toEqual([]);
 await page.screenshot({path:info.outputPath('04-goulet-quai.png')});
 }finally{await context.close();}
});

test('Rivage 233 : première demi-boucle moteur réelle, reprise ouest paysage clavier puis seconde demi-boucle et quai',async({browser},info)=>{
 test.setTimeout(300_000);
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:false,isMobile:false,reducedMotion:'reduce'});try{
 const page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const w=matinSansHache(233),s=clochesSession(w),b=w.chart.docks.home.berth;
 marcher(w,bouche(w),.52);marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);
 expect(interactClochesSession(s).ok).toBe(true);
 const a0=Math.atan2(b.z,b.x);
 const ring=Array.from({length:36},(_,i)=>{const a=a0-i*Math.PI/18,r=radiusAt(233,a)+6;return {x:r*Math.cos(a),z:r*Math.sin(a)};});
 for(const point of ring.slice(0,19))row(s,point);row(s,{x:-79,z:0});
 await open(page,saveClochesSession(s),false);const p=await pilot(page,context,false);
 const western=await p.snapshot();expect(boatPose(western.world).x).toBeLessThan(-77);expect(JSON.parse(saveClochesSession(western)).requires).toContain('coastal-home.v1');
 await p.inspectMap(western,info,'01-rivage-ouest');await p.reload(western);
 let near=await p.go(ring[18],1.3);await expect(page.locator('canvas')).toHaveAttribute('data-rivage','blender',{timeout:14000});await page.screenshot({path:info.outputPath('02-rivage-ouest-rendu.png')});
 for(const i of [20,22,24,26,28,30,32,34,35])near=await p.go(ring[i]);
 await p.go(b,1.1);await expect(page.locator('#gather')).toHaveAccessibleName('Revenir au quai');await p.click('#gather');
 const end=await p.snapshot();expect(end.world.region).toBe('home');expect(atSea(end.world)).toBe(false);expect(end.world.shoalVisited).toBe(false);expect(end.world.died).toBe(0);expect(end.seen).toBeUndefined();expect(errors).toEqual([]);
 await page.screenshot({path:info.outputPath('03-rivage-quai.png')});
 }finally{await context.close();}
});


for(const touch of [true,false])test(`Repères facultatifs à la rame ${touch?'320 portrait':'844 paysage'}`,async({browser},info)=>{
 test.setTimeout(180_000);
 const context=await browser.newContext({viewport:touch?{width:320,height:480}:{width:844,height:390},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const w=matinSansHache(42),s=clochesSession(w),b=w.chart.docks.home.berth;
  marcher(w,bouche(w),.52);marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);
  await open(page,saveClochesSession(s),touch);const p=await pilot(page,context,touch);
  for(const [choice,route] of [['wide','large'],['lee','chenal']] as const){
   if(await page.locator('#voyage-expand').isVisible())await p.click('#voyage-expand');
   const pick=page.locator('#sail-'+choice);await expect(page.locator('#route-picks')).toHaveAccessibleName('Itinéraires conseillés');
   const bounds=(await pick.boundingBox())!;expect(bounds.height).toBeGreaterThanOrEqual(44);expect(bounds.width).toBeGreaterThanOrEqual(44);
   expect(await pick.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
   await p.click('#sail-'+choice);const state=await p.snapshot();expect(state.world.passage).toBe(route);expect(atSea(state.world)).toBe(false);
  }
  await p.click('#gather');await expect(page.locator('#voyage-info')).toContainText('Repères vers le Goulet');
  // Away from the advised Chenal: genuine outward/northward motion and back, without unlocking a mission.
  const moved=await p.go({x:b.x+8,z:b.z-12});expect(atSea(moved.world)).toBe(true);expect(boatPose(moved.world).z).toBeLessThan(b.z-8);
  await p.click('#map-open');await expect(page.locator('.chart-note')).toContainText('Navigation libre près des côtes');await expect(page.locator('.chart-heading')).toContainText('Cap');await expect(page.locator('#map-cloches-cap')).toBeHidden();
  await page.screenshot({path:info.outputPath('navigation-libre.png')});await p.click('#map-close');
  await p.go(b,1.1);await expect(page.locator('#gather')).toHaveAccessibleName('Revenir au quai');await p.click('#gather');
  const end=await p.snapshot();expect(atSea(end.world)).toBe(false);expect(end.world.region).toBe('home');expect(end.world.shoalVisited).toBe(false);expect(end.world.died).toBe(0);expect(end.seen).toBeUndefined();expect(end.world.cite).toBeUndefined();expect(errors).toEqual([]);
 }finally{await context.close();}
});
