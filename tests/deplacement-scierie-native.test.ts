import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {frame,WALL} from '../src/solides.ts';
import {contour} from '../src/jonctions.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';

function camp(side=-1,up=false){
 // Synthetic supply/actor start, every building and upgrade paid through native transactions.
 const s=g.newWorld(118);Object.assign(s.player,side<0?{x:-9,z:14.2}:{x:-8,z:19});
 s.bag={bois:50,pierre:50,fibre:50,baies:0};s.atelier={...g.stock(s),bench2:true,planche:3,corde:3};
 assert.ok(g.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);
 // Keep the side +1 test on the actual accessible side of the wall.
 assert.ok(g.place(s,'scierie',side<0?{x:-7.5,z:15}:{x:-7,z:17},0).ok);
 const [wall,b]=s.buildings;if(up)assert.ok(g.manage(s,b.id,'improve').ok);
 const f=frame(wall,wall.a),d=f.normal(0,side*.6);return {s,b,wall,aim:{x:wall.x+d.x,z:wall.z+d.z}};
}
const tick=(s:g.State,n:number)=>{for(let i=0;i<n;i++)g.step(s,.25,{x:0,z:0});};
const unchanged=(s:g.State,b:g.Building,p:g.P,a:number,linked=false)=>{const raw=g.serialize(s),state=structuredClone(s),r=g.previewBuildingMove(s,b.id,p,a,linked);assert.equal(r.ok,false,r.why);assert.equal(r.plan,undefined);assert.equal(g.serialize(s),raw);assert.deepEqual(s,state);return r;};
for(const side of [-1,1])for(const up of [false,true])test(`scierie ${up?'II':'I'} payée Lié côté ${side}, même id/stock/empreinte et carnet`,()=>{
 const {s,b,wall,aim}=camp(side,up),raw=g.serialize(s),old=structuredClone(s),f=frame(wall,wall.a);const p=g.previewBuildingMove(s,b.id,aim,0,true);
 assert.ok(p.ok&&p.plan,p.why);assert.deepEqual(p.anchor?.ids,[wall.id]);assert.equal(g.serialize(s),raw);
 const bounds=contour({...p.plan.pose,kind:'scierie'}).map(q=>f.local(q).z);
 assert.ok(Math.abs((side<0?Math.max(...bounds):Math.min(...bounds))-(side<0?WALL.minZ:WALL.maxZ))<1e-8);
 assert.ok(Math.abs(Math.cos(p.plan.pose.a+wall.a)-side)<1e-8);assert.ok(g.commitBuildingMove(s,p.plan).ok);assert.equal(s.buildings[1],b);
 Object.assign(old.buildings[1],p.plan.pose);assert.deepEqual(s,old);const next=g.serialize(s);assert.equal(g.serialize(g.restore(next)!),next);assert.equal(JSON.parse(next).version,JSON.parse(raw).version);
 assert.equal(g.nextProductionDuration(s,b,'sciage'),up?22.5:45);assert.equal(g.commitBuildingMove(s,p.plan).ok,false);assert.equal(g.serialize(s),next);
});
test('scierie Libre rotation en place sans ressources et refus des poses invalides/occupées',()=>{
 const {s,b,wall}=camp();s.bag={bois:0,pierre:0,fibre:0,baies:0};
 for(const [p,a] of [[b,b.a],[wall,0],[s.player,0],[{x:100,z:0},0],[{x:180,z:0},0],[{x:NaN,z:0},0],[b,NaN]] as const)unchanged(s,b,p,a);
 const old=structuredClone(s),r=g.previewBuildingMove(s,b.id,b,Math.PI/2,false);assert.ok(r.plan,r.why);assert.ok(g.commitBuildingMove(s,r.plan).ok);old.buildings[1].a=Math.PI/2;assert.deepEqual(s,old);
});
test('confirmation ne prend ni plan copié ni plan ancien, même après production réelle et collecte',()=>{
 const {s,b,aim}=camp();const p=g.previewBuildingMove(s,b.id,aim,0,true);assert.ok(p.plan,p.why);const raw=g.serialize(s);
 assert.equal(g.commitBuildingMove(s,{...p.plan}).ok,false);assert.equal(g.commitBuildingMove(s,{...p.plan,pose:{...p.plan.pose,a:0}}).ok,false);assert.equal(g.serialize(s),raw);
 assert.equal(g.commitBuildingMove(g.restore(raw)!,p.plan).ok,false);
 assert.equal(g.commitBuildingMove({...s},p.plan).ok,false);assert.equal(g.serialize(s),raw);
 assert.ok(g.manage(s,b.id,'sciage').ok);const started=g.serialize(s);assert.equal(g.commitBuildingMove(s,p.plan).ok,false);assert.equal(g.serialize(s),started);unchanged(s,b,aim,0,true);
 tick(s,180);assert.equal(g.production(b,s.t)?.remaining,0);unchanged(s,b,aim,0,true);const ready=g.serialize(s);assert.equal(g.commitBuildingMove(s,p.plan).ok,false);assert.equal(g.serialize(s),ready);
 assert.ok(g.manage(s,b.id,'collect').ok);const after=g.serialize(s);assert.equal(g.commitBuildingMove(s,p.plan).ok,false);assert.equal(g.serialize(s),after);
 const q=g.previewBuildingMove(s,b.id,aim,0,true);assert.ok(q.plan,q.why);assert.ok(g.commitBuildingMove(s,q.plan).ok);
 // Walk to the real work face, then press forward against its physical hull.
 const front=frame(b,-b.a).normal(0,1.45);marcher(s,{x:b.x+front.x,z:b.z+front.z},.15);
 for(let i=0;i<60;i++)g.step(s,1/60,{x:-front.x/1.45,z:-front.z/1.45});
 const local=frame(b,-b.a).local(s.player);assert.ok(local.z>.7&&local.z<.85);
 const bag={...s.bag},stock=g.stock(s).planche;assert.ok(g.manage(s,b.id,'sciage').ok);assert.equal(s.bag.bois,bag.bois-3);tick(s,180);assert.ok(g.manage(s,b.id,'collect').ok);assert.equal(g.stock(s).planche,stock+3);assert.equal(g.manage(s,b.id,'collect').ok,false);
});
test('un aperçu scierie est révoqué par amélioration et aller-retour géométrique, sans régénération de plan arbitraire',()=>{
 const {s,b,aim}=camp();const p=g.previewBuildingMove(s,b.id,aim,0,true);assert.ok(p.plan,p.why);assert.ok(g.manage(s,b.id,'improve').ok);
 const improved=g.serialize(s);assert.equal(g.commitBuildingMove(s,p.plan).ok,false);assert.equal(g.serialize(s),improved);
 const a=g.previewBuildingMove(s,b.id,aim,0,true),stale=g.previewBuildingMove(s,b.id,aim,0,true);assert.ok(a.plan&&stale.plan);assert.ok(g.commitBuildingMove(s,a.plan).ok);
 const back=g.previewBuildingMove(s,b.id,a.plan.origin,a.plan.origin.a,false);assert.ok(back.plan,back.why);assert.ok(g.commitBuildingMove(s,back.plan).ok);
 assert.equal(g.serialize(s),improved);assert.equal(g.commitBuildingMove(s,stale.plan).ok,false);assert.equal(g.serialize(s),improved);
});
test('une vraie pose de casier après aperçu révoque la destination occupée',()=>{
 const {s,b}=camp();const p=g.previewBuildingMove(s,b.id,{x:-10.5,z:14.5},0,false);assert.ok(p.plan,p.why);
 assert.ok(g.place(s,'casier',p.plan.pose,0).ok);const raw=g.serialize(s);assert.equal(g.commitBuildingMove(s,p.plan).ok,false);assert.equal(g.serialize(s),raw);
});
test('le fournisseur casier est recalculé après déplacement, lot II et prélèvement exact, ancien plan refusé après collecte',()=>{
 const {s,b}=camp(-1,true);assert.ok(g.place(s,'casier',{x:-11.5,z:14.2},0).ok);const box=s.buildings.at(-1)!;
 assert.ok(g.transferCrate(s,box.id,'bois','deposit').ok);assert.ok(g.transferCrate(s,box.id,'bois','deposit').ok);s.bag.bois=1;
 assert.equal(g.scierieCrateWood(s,b.id,box.id),0);const p=g.previewBuildingMove(s,b.id,{x:-10,z:15.1},0,false);assert.ok(p.plan,p.why);
 const before=structuredClone(s);assert.ok(g.commitBuildingMove(s,p.plan).ok);Object.assign(before.buildings[1],p.plan.pose);assert.deepEqual(s,before);
 assert.equal(g.scierieCrateWood(s,b.id,box.id),2);const returnPlan=g.previewBuildingMove(s,b.id,p.plan.origin,0,false);assert.ok(returnPlan.plan,returnPlan.why);
 const n=g.stock(s).planche;const q=g.previewSawmill(s,b.id,'launch',box.id);assert.ok(q.plan,q.why);assert.ok(g.commitSawmill(s,q.plan).ok);assert.equal(s.bag.bois,0);assert.equal(box.crate,undefined);assert.equal(g.production(b,s.t)?.remaining,22.5);
 tick(s,90);assert.ok(g.manage(s,b.id,'collect').ok);assert.equal(g.stock(s).planche,n+3);assert.equal(g.manage(s,b.id,'collect').ok,false);const raw=g.serialize(s);assert.equal(g.commitBuildingMove(s,returnPlan.plan).ok,false);assert.equal(g.serialize(s),raw);
});
function canopy(covered:boolean){
 const s=g.newWorld(118);s.bag={bois:100,pierre:100,fibre:100,baies:20};s.atelier={...g.stock(s),bench2:true,planche:20,corde:20};Object.assign(s.player,{x:-9,z:19.7});
 assert.ok(g.place(s,'auvent',{x:-9,z:17},0).ok);const p=covered?{x:-9,z:16.55}:{x:-9,z:20};
 if(!covered)Object.assign(s.player,{x:-7.5,z:19.55});assert.ok(g.place(s,'scierie',p,0).ok);return {s,b:s.buildings.at(-1)!};
}
test('source et destination auvent refusées sans altérer le débit couvert',()=>{
 const covered=canopy(true);assert.equal(g.coveredSawing(covered.s,covered.b),true);unchanged(covered.s,covered.b,{x:-9,z:19.8},0);
 const outside=canopy(false);assert.equal(g.coveredSawing(outside.s,outside.b),false);assert.ok(g.buildingMoveEligibility(outside.s,outside.b.id).ok);unchanged(outside.s,outside.b,{x:-9,z:16.55},0);
 assert.match(unchanged(outside.s,outside.b,outside.b,Math.PI/2).why,/auvent/);
 assert.match(unchanged(outside.s,outside.b,{x:-9,z:16.55},Math.PI/2).why,/auvent/);
});
test('casier porté : la dernière approche native reste ouverte même si la scierie est proche',()=>{
 const s=g.newWorld(42);s.atelier={...g.stock(s),bench2:true};s.bag={bois:100,pierre:50,fibre:50,baies:0};const x=-21,z=6.5;Object.assign(s.player,{x:x+2.4,z:z+2.4});
 assert.ok(g.place(s,'caillebotis',{x,z},0).ok);assert.ok(g.place(s,'casier',{x,z},0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 for(const w of [{x:x-1.3,z,a:Math.PI/2},{x,z:z-1.3,a:0},{x:x+1.3,z,a:Math.PI/2}])assert.ok(g.place(s,'mur',w,w.a).ok);
 assert.ok(g.place(s,'scierie',{x,z:z+2.8},0).ok);const b=s.buildings.at(-1)!;assert.ok(g.buildingMoveEligibility(s,b.id).ok);
 assert.match(unchanged(s,b,{x,z:z+2},0).why,/accès praticable/);const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
});
test('Goulet : départ réel et scierie payée locale restent hors de cette première tranche',()=>{
 const s=premierAccostage(42),dock={...s.player};s.bag={bois:50,pierre:50,fibre:50,baies:0};const before=g.serialize(s);assert.match(g.place(s,'scierie',{x:dock.x-1,z:dock.z+3},0).why,/Sol trop près de l’eau/);assert.equal(g.serialize(s),before);
 // Same paid coastal station, but a genuinely level oriented envelope.
 assert.ok(g.place(s,'scierie',{x:dock.x-.5,z:dock.z+2},0).ok);const b=s.buildings.at(-1)!;
 assert.equal(g.buildingMoveEligibility(s,b.id).ok,false);unchanged(s,b,b,Math.PI/2);assert.ok(g.act(s)!=='voile'&&g.atSea(s));unchanged(s,b,b,Math.PI/2);
});
