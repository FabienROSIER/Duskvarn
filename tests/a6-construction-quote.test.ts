import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import * as F from '../src/fours.ts';
import * as J from '../src/jonctions.ts';
import {fixtureMurFerrure} from './fours-fixture.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {regrowDelay} from '../src/resource-gather.ts';
const inspect=(...args:Parameters<typeof W.canPlace>)=>{assert.equal(typeof W.inspectConstruction,'function','native structured construction observation');return W.inspectConstruction(...args)};
const assistance=async()=>{const m=await import('../src/construction-assistance.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('construction-assistance.ts'))return null;throw e;});assert.ok(m,'native explicit assistance controller');return m;};
function deckPair(){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:24,pierre:8,fibre:0,baies:0};s.atelier={...W.stock(s),bench2:true};
 for(const p of [{x:-9,z:16},{x:-10,z:17.5}])assert.ok(W.place(s,'caillebotis',p,0).ok);
 return s;
}
test('A6 native observation keeps exact first refusal, then exact overlapping paid deck ID',()=>{
 const s=deckPair(),p={x:-9,z:16},before=W.serialize(s);
 assert.deepEqual(W.canPlace(s,'caillebotis',p,0),{ok:false,why:'Laisse chaque caillebotis dégagé.'});
 const q=inspect(s,'caillebotis',p,0);
 assert.deepEqual(q.result,W.canPlace(s,'caillebotis',p,0));
 assert.deepEqual(q.failure,{cause:'collision',why:q.result.why,buildingId:'pose-1'});
 assert.equal(q.payment,undefined);assert.deepEqual(q.regrowth,[]);
 s.bag={bois:0,pierre:0,fibre:0,baies:0};const poor=W.serialize(s);
 const support=inspect(s,'casier',p,0,false,false,{kind:'floor',ids:['missing']});
 assert.equal(support.result.why,'Appui carré absent sur cette rive.');assert.equal(support.failure!.cause,'support');
 assert.equal(support.failure!.point,undefined);assert.equal(support.payment,undefined);assert.equal(W.serialize(s),poor);
 assert.notEqual(before,poor);
});
test('A6 rejected wall reports the real first failed foot; actual session ferrure offer requires stock and same pose',()=>{
 const {raw,point,orientation}=fixtureMurFerrure(42),s=readClochesSession(raw)!;const before=saveClochesSession(s);
 assert.equal(W.canPlace(s.world,'mur',point,orientation).why,'Un pied du mur ne touche pas le sol');
 const plain=inspect(s.world,'mur',point,orientation);
 assert.equal(plain.failure!.cause,'wall-foot');assert.ok(plain.failure!.point);
 const native=W.ferrureSupports(s.world,point,orientation);assert.ok(native.ok);
 assert.deepEqual(plain.failure!.point,{x:native.feet[0].x,z:native.feet[0].z});
 assert.equal(plain.failure!.foot!.ground,native.feet[0].ground);assert.equal(plain.failure!.foot!.delta,native.feet[0].delta);
 assert.equal(typeof F.inspectFerrureConstruction,'function','native session-level ferrure observation');
 const metal=F.inspectFerrureConstruction(s,point,orientation);
 assert.deepEqual(metal.result,F.canPlaceFerrure(s,point,orientation));assert.ok(metal.result.ok);
 assert.equal(metal.kits,1);assert.deepEqual(metal.feet,native.feet);assert.equal(saveClochesSession(s),before);
 const noKit=readClochesSession(raw)!;noKit.ferrage!.kits=0;const denied=F.inspectFerrureConstruction(noKit,point,orientation);
 assert.equal(denied.result.why,'Il faut une paire de sabots des Fours.');assert.equal(denied.failure!.cause,'capability');assert.equal(denied.feet,undefined);
 assert.ok(F.placeFerrure(s,point,orientation).ok);assert.equal(F.ferrureStock(s),0);assert.equal(saveClochesSession(readClochesSession(saveClochesSession(s))!),saveClochesSession(s));
});
test('A6 real renewable resource warning is prospective, not an added rule or already-blocked copy',()=>{
 const s=W.newWorld(42);s.bag.bois=24;s.bag.pierre=24;
 const n=s.nodes.find(n=>n.kind==='baies'&&regrowDelay(n)>0)!;assert.ok(n);Object.assign(s.player,n);while(n.left){s.player.stamina=100;assert.ok(W.gather(s).ok);}
 assert.ok(n.regrowAt);let player:W.P|undefined;
 for(let d=0;d<360&&!player;d+=10){const a=d*Math.PI/180,p={x:n.x+3*Math.cos(a),z:n.z+3*Math.sin(a)};if(W.constructionGround(s,p.x,p.z)<.36)continue;Object.assign(s.player,p);if(W.canPlace(s,'feu',n,0).ok)player=p;}
 assert.ok(player);Object.assign(s.player,player);const before=W.serialize(s),control=W.restore(before)!;
 const q=inspect(s,'feu',n,0);assert.ok(q.result.ok);assert.equal(q.payment!.fromBag.bois,3);assert.equal(q.payment!.fromBag.pierre,3);assert.equal(q.payment!.fromCable,0);assert.ok(q.regrowth.some(x=>x.id===n.id&&x.kind==='baies'&&x.point.x===n.x&&x.point.z===n.z));assert.equal(W.serialize(s),before);
 assert.ok(W.place(s,'feu',n,0).ok);
 // An already blocked renewable node is not a new prospective obstruction.
 const nearby={x:n.x+1.9,z:n.z};const repeated=inspect(s,'feu',nearby,0);assert.ok(!repeated.regrowth.some(x=>x.id===n.id));
 const due=Math.floor(n.regrowAt)+1.9;s.t=due;control.t=due;W.step(s,.25,{x:0,z:0});W.step(control,.25,{x:0,z:0});assert.equal(n.left,0);assert.equal(control.nodes.find(x=>x.id===n.id)!.left,n.max);
});
test('A6 actual nearest rejected native candidate exposes further valid exact option but Libre never offers or rotates',async()=>{
 const s=deckPair(),raw={x:-8.4,z:16.5};Object.assign(s.player,{x:.54,z:17.5});const before=W.serialize(s);
 const first=J.resolveJoint(s,'caillebotis',raw,0);assert.equal(W.canPlace(s,'caillebotis',first.pose,first.pose.a).why,'Terrain hors de portée');
 const all=J.resolveCaillebotisJointCandidates(s,raw,0),second=all.slice(1).find(c=>W.canPlace(s,'caillebotis',c.pose,c.pose.a).ok)!;assert.ok(second);
 const m=await assistance(),linked=m.inspectConstructionAssistance(s,'caillebotis',raw,0,true,false);
 assert.deepEqual(linked.primary.resolution,first);assert.equal(linked.primary.inspection.failure!.cause,'range');
 assert.ok(linked.alternatives.some(c=>JSON.stringify(c.resolution)===JSON.stringify(second)));
 const free=m.inspectConstructionAssistance(s,'caillebotis',raw,0,false,false);assert.deepEqual(free.primary.resolution,{pose:{...raw,a:0}});assert.deepEqual(free.alternatives,[]);
 assert.equal(W.serialize(s),before);
 const scope={},controller=m.createConstructionAssistance(),choices=controller.aim(s,scope,'caillebotis',raw,0,true,false);
 assert.equal(controller.current(s,scope,false),undefined,'no automatic selection');assert.ok(choices.alternatives.length);
 const picked=controller.choose(s,scope,false,0);assert.ok(picked);assert.deepEqual(picked.resolution,second);assert.equal(W.serialize(s),before);
 s.bag.bois--;assert.equal(controller.current(s,scope,false),undefined);assert.equal(controller.consume(s,scope,false,picked),undefined);
 s.bag.bois++;controller.aim(s,scope,'caillebotis',raw,0,true,false);const chosen=controller.choose(s,scope,false,0)!;assert.equal(controller.consume(s,scope,false,chosen),chosen);assert.equal(controller.consume(s,scope,false,chosen),undefined);
 assert.ok(W.place(s,'caillebotis',chosen.resolution.pose,chosen.resolution.pose.a).ok);assert.equal(s.bag.bois,15);assert.equal(s.bag.pierre,5);assert.equal(W.serialize(W.restore(W.serialize(s))!),W.serialize(s));
});

test('A6 actual paid square support overhang exposes only first real rejected corner and actual floor identity',()=>{
 const s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true};s.bag={bois:40,pierre:20,fibre:20,baies:0};Object.assign(s.player,{x:-21,z:4.5});
 assert.ok(W.place(s,'caillebotis',{x:-21,z:6.5},0).ok);const f=s.buildings[0],p={x:-20,z:6.5},mode={kind:'floor' as const,ids:[f.id]},before=W.serialize(s);
 assert.equal(W.canPlace(s,'casier',p,0,false,false,mode).why,'Le casier dépasse la surface haute des lattes.');
 const q=inspect(s,'casier',p,0,false,false,mode);assert.equal(q.failure!.cause,'support');assert.equal(q.failure!.floorId,f.id);assert.deepEqual(q.failure!.point,{x:-19.442,z:6.13});
 assert.equal(q.result.ok,false);assert.equal(W.serialize(s),before);
});

import {frame} from '../src/solides.ts';
import {hacheEtMateriaux,marcher,avancer} from './premiere-nuit-fixture.ts';
test('A6 actual paid wall seam exposes distinct genuine sawmill alternative and exact native payment without auto-rotation in Libre',async()=>{
 const s=hacheEtMateriaux(true);
 for(const [kind,goal] of [['bois',14],['pierre',6],['fibre',6]] as const)while(s.bag[kind]<goal){
  let ok=false;for(const n of s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(a,s.player)-W.dist(b,s.player)).slice(0,15)){
   try{marcher(s,n,2.1);if(W.reach(s)?.id===n.id&&W.gather(s).ok){avancer(s,.1);ok=true;break;}}catch{}
  }assert.ok(ok,'récolte native '+kind);
 }
 const p1={x:-28,z:27,a:Math.PI/4},P=(x:number,z:number)=>{const v=frame(p1,p1.a).normal(x,z);return{x:p1.x+v.x,z:p1.z+v.z};};
 assert.ok(W.place(s,'mur',p1,p1.a).ok);assert.ok(W.place(s,'mur',P(-2.6,0),p1.a).ok);marcher(s,P(-1.3,-2.4),.18);
 const raw=P(-2.3,-1.4),before=W.serialize(s),m=await assistance(),all=m.inspectConstructionAssistance(s,'scierie',raw,0,true,false);
 assert.deepEqual(all.primary.resolution,J.resolveJoint(s,'scierie',raw,0));assert.ok(all.primary.inspection.result.ok);assert.ok(all.primary.resolution.anchor?.ids.length===2);
 assert.ok(all.alternatives.length);const alt=all.alternatives[0];assert.ok(alt.inspection.result.ok);assert.ok(W.dist(alt.resolution.pose,all.primary.resolution.pose)>.1);assert.equal(alt.resolution.pose.a,3*Math.PI/4);
 const libre=m.inspectConstructionAssistance(s,'scierie',raw,0,false,false);assert.deepEqual(libre.primary.resolution,{pose:{...raw,a:0}});assert.deepEqual(libre.alternatives,[]);assert.equal(W.serialize(s),before);
 const c=m.createConstructionAssistance(),scope={};c.aim(s,scope,'scierie',raw,0,true,false);const ticket=c.choose(s,scope,false,0)!;
 assert.ok(ticket);assert.equal(c.current(s,{},false),undefined);assert.equal(c.consume(s,scope,false,ticket),undefined);assert.equal(W.serialize(s),before);
 c.aim(s,scope,'scierie',raw,0,true,false);const t=c.choose(s,scope,false,0)!;assert.equal(c.consume(s,scope,false,t),t);const bag={...s.bag};
 assert.ok(W.place(s,'scierie',t.resolution.pose,t.resolution.pose.a).ok);
 assert.equal(s.bag.bois,bag.bois-6);assert.equal(s.bag.pierre,bag.pierre-4);assert.equal(s.bag.fibre,bag.fibre-2);assert.equal(s.buildings.at(-1)!.a,t.resolution.pose.a);
 assert.equal(W.serialize(W.restore(W.serialize(s))!),W.serialize(s));
});

test('A6 shown primary native quote cannot silently resnap or fallback at confirmation after a different actual aim',async()=>{
 const s=deckPair(),raw={x:-8.35,z:16.5},m=await assistance(),scope={},c=m.createConstructionAssistance(),intent={kind:'caillebotis' as const,raw,angle:0,linked:true},before=W.serialize(s);
 const survey=c.aim(s,scope,intent.kind,raw,0,true,false);assert.ok(survey.primary.inspection.result.ok);assert.equal(c.current(s,scope,false),undefined);
 assert.equal(typeof c.showPrimary,'function','shown primary quote witness');
 const shown=c.showPrimary(s,scope,false)!;assert.ok(shown);assert.deepEqual(shown,survey.primary);assert.equal(W.serialize(s),before);
 const changed={...intent,raw:{x:raw.x+.15,z:raw.z}};
 assert.equal(c.consume(s,scope,false,shown,changed),undefined);assert.equal(W.serialize(s),before);
 c.aim(s,scope,intent.kind,raw,0,true,false);const exact=c.showPrimary(s,scope,false)!;
 assert.equal(c.consume(s,scope,false,exact,intent),exact);assert.equal(c.consume(s,scope,false,exact,intent),undefined);
 assert.ok(W.place(s,'caillebotis',exact.resolution.pose,exact.resolution.pose.a).ok);assert.equal(s.bag.bois,15);assert.equal(s.bag.pierre,5);
});
