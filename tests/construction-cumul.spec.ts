import {expect,test,type Page,type BrowserContext} from '@playwright/test';
import * as g from '../src/world.ts';
import {holdNativeTouch} from './native-touch-hold.ts';

const key='duskvarn-v1-1',lastAccess='Laisse un accès praticable au casier.',reserve='Laisse libre la future voile du refuge.';
function camp(seed:number){
 const s=g.newWorld(seed);s.t=558;s.axe=true;s.atelier={...g.stock(s),bench2:true};s.bag={bois:100,pierre:100,fibre:100,baies:0};return s;
}
const raw=(p:Page)=>p.evaluate(k=>localStorage.getItem(k)!,key);
const read=async(p:Page)=>g.restore(await raw(p))!;
async function boot(p:Page,s:g.State){
 const saved=g.serialize(s);expect(g.restore(saved)).not.toBeNull();
 await p.addInitScript(({key,saved})=>{if(!localStorage.getItem(key))localStorage.setItem(key,saved);},{key,saved});
 await p.goto('/');await p.locator('#continue').click();
}
async function pick(p:Page,touch:boolean,paused=false){
 const hit=(selector:string)=>touch?p.locator(selector).tap():p.locator(selector).click();
 await hit('#build');await hit('#build-auvent');
 if(paused)await expect.poll(async()=>{await p.clock.runFor(100);return p.locator('#scene').getAttribute('data-auvent-preview');},{timeout:30000}).toBe('blender');
 await expect(p.locator('#scene')).toHaveAttribute('data-auvent-preview','blender',{timeout:30000});
}
function accessFixture(){
 // Même rive/raison/scénario physique que le natif ; à cette position
 // entière le véritable getFront vise (-19,10), sans injection de rayon.
 const s=camp(42),x=-20.75,z=7;Object.assign(s.player,{x:x+2.4,z:z+2.4});
 expect(g.place(s,'caillebotis',{x,z},0).ok).toBe(true);
 expect(g.place(s,'casier',{x,z},0,false,false,{kind:'floor',ids:['pose-1']}).ok).toBe(true);
 expect(g.transferCrate(s,'pose-2','bois','deposit').ok).toBe(true);
 for(const w of [{x:x-1.3,z:z-.55,a:Math.PI/2},{x,z:z-1.85,a:0},{x:x+1.3,z:z-.55,a:Math.PI/2}])expect(g.place(s,'mur',w,w.a).ok).toBe(true);
 Object.assign(s.player,{x:-19,z:12.8,a:Math.PI});
 expect(g.canPlace(s,'auvent',{x:-19,z:10},0)).toEqual({ok:false,why:lastAccess});
 // Témoin sur copie avant lancement : retirer un mur libère cette même pose.
 const control=g.restore(g.serialize(s))!;Object.assign(control.player,{x:x-2.4,z:z+1.6});
 expect(g.manage(control,'pose-3','remove').ok).toBe(true);Object.assign(control.player,s.player);
 expect(g.canPlace(control,'auvent',{x:-19,z:10},0).ok).toBe(true);
 return s;
}
for(const [width,height,touch] of [[1280,720,false],[320,480,true]] as const)test('Auvent, dernier pied et casier porté : refus réel sans paiement '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(90000);const s=accessFixture(),c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));await boot(p,s);
  for(const attr of ['data-ateliers','data-casier','data-mur'])await expect(p.locator('#scene')).toHaveAttribute(attr,'blender',{timeout:30000});
  await pick(p,touch);
  const status=p.locator('#build-placement-status'),button=p.locator('#place');
  await expect(status).toHaveText(lastAccess);await expect(status).toHaveAttribute('data-valid','false');await expect(button).not.toHaveClass(/primary/);
  const before=await read(p);if(touch)await button.tap();else await button.click();await expect(p.locator('#notice')).toContainText(lastAccess);
  const after=await read(p);expect(after.bag).toEqual(before.bag);expect(after.buildings).toEqual(before.buildings);expect(after.serial).toBe(before.serial);
  expect(after.buildings[1].support).toEqual({floors:['pose-1']});expect(after.buildings[1].crate).toEqual({bois:1,pierre:0,fibre:0});
  await p.screenshot({path:info.outputPath('pied-refuse.png')});
  await p.reload();await p.locator('#continue').click();const saved=await read(p);
  expect(saved.bag).toEqual(before.bag);expect(saved.buildings).toEqual(before.buildings);expect(errors).toEqual([]);
 }finally{await c.close();}
});

const site={x:-7,z:13},approach={x:-7,z:15.8,a:Math.PI};
async function walkTo(p:Page,c:BrowserContext,target:g.P,tolerance:number){
 const input=await c.newCDPSession(p);let probes=0,w=await read(p);
 for(let i=0;i<36&&g.dist(w.player,target)>tolerance;i++){
  const before=g.dist(w.player,target),a=Math.atan2(target.x-w.player.x,target.z-w.player.z)+[0,.50,-.50,.95,-.95,1.34,-1.34][probes%7];
  const b=(await p.locator('#joystick').boundingBox())!;
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2+34*Math.sin(a),y:b.y+b.height/2+34*Math.cos(a),id:1}]});
  await holdNativeTouch(()=>p.clock.runFor(Math.round(Math.min(probes?1.1:3,Math.max(.09,(before-tolerance*.39)/4.7))*1000)));
  await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.locator('#pause').tap();w=await read(p);await p.locator('#resume').tap();await p.clock.runFor(120);
  probes=g.dist(w.player,target)<before-.18?0:probes+1;
 }
 expect(g.dist(w.player,target)).toBeLessThanOrEqual(tolerance);
}
test('Voile : refus de l’auvent avant décision, vrai treuil puis marche et même emplacement payé',async({browser},info)=>{
 test.setTimeout(180000);
 const s=camp(42);Object.assign(s.player,approach);expect(g.canPlace(s,'auvent',site,0)).toEqual({ok:false,why:reserve});
 // Deux départs indépendants : la première épreuve au refuge, la seconde au
 // treuil à 70 m. Aucun déplacement ou changement du carnet après lancement.
 const first=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await first.newPage();await boot(p,s);await pick(p,true);
  await expect(p.locator('#build-placement-status')).toHaveText(reserve);
  await p.locator('#place').tap();await expect(p.locator('#notice')).toContainText(reserve);
  const after=await read(p);expect(after.choice).toBeNull();expect(after.buildings).toEqual([]);expect(after.bag).toEqual(s.bag);
  await p.screenshot({path:info.outputPath('voile-reserve-refus.png')});
 }finally{await first.close();}
 const second=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const start=camp(42);Object.assign(start.player,{x:start.rack.x,z:start.rack.z-3.1,a:0,temp:100});
  const p=await second.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  const now=new Date('2026-12-24T05:30:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await boot(p,start);await p.clock.runFor(250);await expect.poll(async()=>{await p.clock.runFor(100);return p.locator('#scene').getAttribute('data-rivage');},{timeout:30000}).toBe('blender');
  await p.locator('#gather').tap();await p.locator('[data-choice=treuil]').tap();await p.clock.runFor(200);
  const chosen=await read(p);expect(chosen.choice).toBe('treuil');expect(chosen.bag).toEqual(start.bag);expect(chosen.buildings).toEqual([]);
  await walkTo(p,second,{x:approach.x,z:approach.z+.20},.18);
  // Face au nord (axe de getFront) par un vrai très court geste tactile.
  const input=await second.newCDPSession(p),b=(await p.locator('#joystick').boundingBox())!;
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2-34,id:1}]});
  await holdNativeTouch(()=>p.clock.runFor(62));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.locator('#pause').tap();const arrived=await read(p);await p.locator('#resume').tap();
  expect({x:Math.round(arrived.player.x+Math.sin(arrived.player.a)*2.8),z:Math.round(arrived.player.z+Math.cos(arrived.player.a)*2.8)}).toEqual(site);
  expect(g.canPlace(arrived,'auvent',site,0).ok).toBe(true);
  await pick(p,true,true);await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');await p.locator('#place').tap();await p.clock.runFor(220);
  await expect(p.locator('#build-panel')).toBeHidden();const placed=await read(p);
  expect(placed.choice).toBe('treuil');expect(placed.buildings).toMatchObject([{kind:'auvent',...site,a:0}]);
  expect(placed.bag).toEqual({...chosen.bag,bois:chosen.bag.bois-6,fibre:chosen.bag.fibre-4});
  await p.screenshot({path:info.outputPath('voile-treuil-auvent-paye.png')});
  await p.reload();await p.locator('#continue').tap();await p.clock.runFor(250);
  const saved=await read(p);expect(saved.buildings).toEqual(placed.buildings);expect(saved.bag).toEqual(placed.bag);expect(errors).toEqual([]);
 }finally{await second.close();}
});
