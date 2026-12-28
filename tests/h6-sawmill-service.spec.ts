import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {frame} from '../src/solides.ts';
import {hacheEtMateriaux,marcher,avancer} from './premiere-nuit-fixture.ts';
import {inspectConstructionAssistance} from '../src/construction-assistance.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',wall={x:-28,z:27,a:Math.PI/4};
const P=(x:number,z:number)=>{const v=frame(wall,wall.a).normal(x,z);return{x:wall.x+v.x,z:wall.z+v.z};};
function fixture(){
 const s=hacheEtMateriaux(true);
 for(const [kind,goal] of [['bois',14],['pierre',6],['fibre',6]] as const)while(s.bag[kind]<goal){let ok=false;for(const n of s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(a,s.player)-W.dist(b,s.player)).slice(0,15)){try{marcher(s,n,2.1);if(W.reach(s)?.id===n.id&&W.gather(s).ok){avancer(s,.1);ok=true;break;}}catch{}}expect(ok).toBe(true);}
 expect(W.place(s,'mur',wall,wall.a).ok).toBe(true);expect(W.place(s,'mur',P(-2.6,0),wall.a).ok).toBe(true);marcher(s,P(-1.3,-2.4),.18);return s;
}
async function projected(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176),focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return{x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
const activate=(l:Locator,touch:boolean)=>touch?l.tap():l.click();

import {contour} from '../src/jonctions.ts';
import {WALL} from '../src/solides.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {sawmillQuoteText} from '../src/scierie-ui.ts';

// Objective H6 supplement only: real input, real paid model/pose, physical
// accessibility and native startup. The human discovery test remains separate.
// No new rule: bag-funded native sawmill startup is proximity-based.
test('H6 actual mobile optional sawmill anchor leaves the real work face reachable and starts one native lot',async({browser},info)=>{
 test.setTimeout(120000);
 const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage(),input=await c.newCDPSession(p);
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 const read=async()=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
 try{
  const s=fixture(),before=W.serialize(s);
  // The clock remains real-running until the single joystick hold. Exact
  // native simulation frames during the hold, no player/state setter.
  await p.clock.install({time:new Date('2026-12-20T08:00:00Z')});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:before});
  await p.goto('/');await p.locator('#continue').tap();await waitRefugeReady(p);
  await p.locator('#build').tap();const saw=p.locator('[data-build="scierie"]');await saw.scrollIntoViewIfNeeded();await saw.tap();
  const scene=p.locator('#scene'),next=p.locator('#build-assist-next'),status=p.locator('#build-placement-status'),place=p.locator('#place');
  await expect(p.locator('#snap')).toHaveText('Lié');await expect(scene).toHaveAttribute('data-scierie-preview','blender',{timeout:30000});
  const aimed=await projected(p,s,P(-2.3,-1.4));expect(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,aimed)).toBe('scene');await p.touchscreen.tap(aimed.x,aimed.y);
  await expect(next).toBeVisible();await expect(next).toBeEnabled();const nextBox=(await next.boundingBox())!;
  expect(nextBox.width).toBeGreaterThanOrEqual(44);expect(nextBox.height).toBeGreaterThanOrEqual(44);
  expect(await next.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
  await expect(scene).toHaveAttribute('data-construction-assist-preview',/"choice":"primary"/);
  const primary=JSON.parse((await scene.getAttribute('data-construction-assist-preview'))!);
  await next.tap();await expect(status).toContainText('Ancrage alternatif');await expect(scene).toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);await expect(place).toBeEnabled();
  const alternative=JSON.parse((await scene.getAttribute('data-construction-assist-preview'))!);
  expect(alternative.pose).not.toEqual(primary.pose);expect(alternative.kind).toBe('scierie');expect(alternative.parts).toBe(2);
  const intent=JSON.parse((await status.getAttribute('data-assist-intent'))!),quotes=inspectConstructionAssistance(s,'scierie',intent.raw,intent.angle,true,false);
  const actual=quotes.alternatives.find(q=>JSON.stringify(q.resolution.pose)===JSON.stringify(alternative.pose));
  expect(actual?.inspection.result.ok).toBe(true);expect(actual?.resolution.anchor?.ids.length).toBeGreaterThan(0);
  const support=s.buildings.find(b=>b.id===actual!.resolution.anchor!.ids[0])!,pose=actual!.resolution.pose,f=frame(support,support.a);
  // Actual authored envelope touches the wall, work face (+Z in furniture
  // coordinates) faces away from that wall, never through it.
  const normal=f.local(pose).z,frontNormal=frame(pose,-pose.a).normal(0,1.2),front={x:pose.x+frontNormal.x,z:pose.z+frontNormal.z};
  expect(Math.sign(f.local(front).z)).toBe(Math.sign(normal));
  expect(Math.abs(f.local(front).z)).toBeGreaterThan(Math.abs(normal));
  const edge=contour({...pose,kind:'scierie'}).map(q=>f.local(q).z);
  expect(Math.min(Math.abs(Math.max(...edge)-WALL.minZ),Math.abs(Math.min(...edge)-WALL.maxZ))).toBeLessThan(1e-7);
  const oracle=W.restore(before)!;expect(W.place(oracle,'scierie',pose,pose.a).ok).toBe(true);
  const machine=oracle.buildings.at(-1)!;marcher(oracle,front,.15);
  expect(W.dist(oracle.player,front)).toBeLessThanOrEqual(.15);
  expect(W.previewSawmill(oracle,machine.id,'launch').ok).toBe(true);
  await p.screenshot({path:info.outputPath('h6-saw-authenticated-alternative.png')});
  expect((await read()).buildings).toEqual(s.buildings);expect((await read()).bag).toEqual(s.bag);
  await place.tap();await expect(p.locator('#build-panel')).toBeHidden();await expect(scene).toHaveAttribute('data-scierie','blender');
  await expect.poll(async()=>(await read()).serial).toBe(oracle.serial);
  const paid=await read();expect(paid.buildings).toEqual(oracle.buildings);expect(paid.bag).toEqual(oracle.bag);expect(paid.buildings.find(b=>b.id===machine.id)?.batch).toBeUndefined();

  // True trusted joystick input from the saved player toward the actual
  // service face. Browser time is paused only to remove runner-dependent hold
  // duration; real CDP touch and ordinary RAF/native step still execute.
  const stamp=await p.evaluate(()=>Date.now());await p.clock.pauseAt(new Date(stamp+1000));
  const joy=p.locator('#joystick'),box=(await joy.boundingBox())!,center={x:box.x+box.width/2,y:box.y+box.height/2};
  expect(await joy.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
  const dx=front.x-paid.player.x,dz=front.z-paid.player.z,d=Math.hypot(dx,dz),radius=Math.max(22,Math.min(box.width,box.height)*.34);
  expect(d).toBeGreaterThan(.8);expect(d).toBeLessThan(2.6);
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
  await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+radius*dx/d,y:center.y+radius*dz/d}]});
  await holdNativeTouch(()=>p.clock.runFor(Math.ceil(1000*d/4.7)));
  await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(190);await p.clock.resume();
  await p.locator('#pause').tap();await expect(p.locator('#pause-panel')).toBeVisible();
  const walked=await read(),local=frame(machine,-machine.a).local(walked.player);
  expect(W.dist(walked.player,paid.player)).toBeGreaterThan(.8);expect(Math.abs(local.x)).toBeLessThan(.6);expect(local.z).toBeGreaterThan(.85);expect(local.z).toBeLessThan(1.6);
  expect(walked.buildings).toEqual(paid.buildings);expect(walked.bag).toEqual(paid.bag);
  console.log(JSON.stringify({pose:machine,anchor:actual!.resolution.anchor,front,walked:walked.player,local}));
  await p.locator('#resume').tap();await p.screenshot({path:info.outputPath('h6-saw-real-service-face.png')});
  const quoted=W.quoteSawmill(walked,machine.id,'launch');expect(quoted.ok).toBe(true);expect(quoted.quote).toMatchObject({fromBag:3,fromCrate:0,output:3,duration:45});
  await p.locator('#craft').tap();await p.getByRole('button',{name:'Camp',exact:true}).tap();
  const preview=p.locator('[data-sawmill-preview="'+machine.id+'"]'),confirm=p.locator('[data-sawmill-confirm="'+machine.id+'"]'),price=p.locator('[data-sawmill-status="'+machine.id+'"]');
  await preview.scrollIntoViewIfNeeded();await expect(preview).toBeEnabled();await preview.tap();await expect(confirm).toBeVisible();await expect(price).toHaveText(sawmillQuoteText(quoted.quote!));
  expect((await read()).bag).toEqual(paid.bag);expect((await read()).buildings).toEqual(paid.buildings);
  await confirm.tap();await expect.poll(async()=>(await read()).buildings.find(b=>b.id===machine.id)?.batch?.job).toBe('sciage');
  const started=await read(),running=started.buildings.find(b=>b.id===machine.id)!;
  expect(started.bag.bois).toBe(paid.bag.bois-3);expect(started.bag.pierre).toBe(paid.bag.pierre);expect(started.bag.fibre).toBe(paid.bag.fibre);expect(started.serial).toBe(paid.serial);
  expect(W.production(running,started.t)?.remaining).toBeGreaterThan(0);expect(running.batch?.job).toBe('sciage');expect(started.buildings.filter(b=>b.kind==='scierie')).toHaveLength(1);
  await p.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-scierie','blender');await p.screenshot({path:info.outputPath('h6-saw-native-started.png')});
  expect(errors).toEqual([]);
 }finally{await c.close();}
});
