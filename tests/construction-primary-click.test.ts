import test from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,place,serialize,restore,stock,type State} from '../src/world.ts';
import {createConstructionAssistance,type ConstructionAssistanceIntent} from '../src/construction-assistance.ts';

// Same valid native ordinary linked geometry, and actual resource/payment rules.
const raw={x:-9.377746032555837,z:16.622253967444163};
function setup(){
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:19,a:0});s.axe=true;s.bag={bois:24,pierre:8,fibre:10,baies:0};s.atelier={...stock(s),bench2:true};s.serial=2;
 s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10,z:17.3,a:Math.PI/2}];
 const scope={},aid=createConstructionAssistance(),intent:ConstructionAssistanceIntent={kind:'caillebotis',raw,angle:0,linked:true};
 const expected=aid.aim(s,scope,intent.kind,intent.raw,intent.angle,intent.linked,false);assert.ok(expected.primary.inspection.result.ok);
 const ticket=aid.showPrimary(s,scope,false)!;assert.ok(ticket);assert.equal(aid.current(s,scope,false,intent),ticket);
 return {s,scope,aid,ticket,intent,crate:false,camera:'exact-camera-A',at:{x:700.25,y:348.3}};
}
async function factory(){const m=await import('../src/construction-primary-click.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('construction-primary-click.ts'))return null;throw e;});assert.ok(m,'explicit private one-frame primary click reservation');return m.createConstructionPrimaryClick();}

test('one actual native ticket is frozen for exactly one frame, no payment while waiting and no proof means no payment',async()=>{
 const x=setup(),c=await factory(),before=serialize(x.s);
 assert.equal(c.reserve(x),true);assert.equal(c.reserve(x),false);assert.equal(serialize(x.s),before);
 const ticket=c.beginFrame();assert.ok(ticket);assert.deepEqual(ticket.at,x.at);
 assert.equal(c.consume(ticket,x,false),false);assert.equal(serialize(x.s),before);
 assert.equal(c.consume(ticket,x,true),false);assert.equal(c.beginFrame(),undefined);assert.equal(serialize(x.s),before);
});

test('changed native owner/scope, stock/quote, aim, exact ticket, camera or explicit cancel never reserves a later debit',async()=>{
 for(const changed of ['owner','scope','stock','intent','ticket','camera','point','crate','cancel','lateFrame','earlyReturn'] as const){
  const x=setup(),c=await factory();assert.ok(c.reserve(x));const q=c.beginFrame()!;assert.ok(q);
  let now={...x};switch(changed){case 'owner':now.s=restore(serialize(x.s))!;break;case 'scope':now.scope={};break;case 'stock':x.s.bag.bois--;break;case 'intent':now.intent={...x.intent,raw:{x:raw.x+.1,z:raw.z}};break;case 'ticket':now.ticket={...x.ticket};break;case 'camera':now.camera='other actual camera';break;case 'point':now.at={x:701,y:348.3};break;case 'crate':now.crate=true;break;case 'cancel':c.clear();break;case 'lateFrame':assert.equal(c.beginFrame(),undefined);break;case 'earlyReturn':c.endFrame();break;}
  const before=serialize(x.s);assert.equal(c.consume(q,now,true),false,changed);assert.equal(serialize(x.s),before,changed);assert.equal(c.consume(q,x,true),false,changed);
 }
});

test('invalid native quote cannot reserve, matching current ticket + actual witness permits one normal native payment',async()=>{
 const x=setup(),c=await factory();x.s.bag.bois=0;const bad=x.aid.aim(x.s,x.scope,x.intent.kind,x.intent.raw,x.intent.angle,true,false).primary;assert.equal(bad.inspection.result.ok,false);assert.equal(c.reserve({...x,ticket:bad}),false);assert.equal(c.beginFrame(),undefined);
 const y=setup(),before=serialize(y.s),reserve=await factory();assert.ok(reserve.reserve(y));const pending=reserve.beginFrame()!;assert.equal(serialize(y.s),before);
 // The pure reservation receives the renderer's actual proof flag in main; here
 // only native ticket binding and one-shot spending are tested, not WebGL.
 assert.equal(reserve.consume(pending,y,true),true);assert.equal(y.aid.consume(y.s,y.scope,false,y.ticket,y.intent),y.ticket);
 const p=y.ticket.resolution.pose;assert.ok(place(y.s,'caillebotis',p,p.a).ok);assert.equal(y.s.serial,3);assert.equal(y.s.bag.bois,21);assert.equal(y.s.bag.pierre,7);assert.equal(reserve.consume(pending,y,true),false);
});
