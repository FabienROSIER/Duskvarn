import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {J2,worldPoint as j2Point} from '../src/construction-elevation.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {createAutonomousDatum} from '../src/construction-mezzanine-autonomous.ts';
import * as A from '../src/construction-mezzanine-assembly.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
test('A6 real J2 failed first foot reports native point without a successful platform or route',()=>{
 const s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 const p={x:-25,z:-25,a:0};Object.assign(s.player,{x:-25,z:-27.6});const before=W.serialize(s),old=W.previewJ2Kit(s,p);assert.equal(old.why,'Un des quatre pieds ne porte pas');
 assert.equal(typeof W.inspectJ2Kit,'function','J2 native inspection');const q=W.inspectJ2Kit(s,p);assert.deepEqual(q.result,old);assert.equal(q.failure!.cause,'foot');assert.deepEqual(q.failure!.point,j2Point(p,-J2.footOffset,-J2.footOffset));assert.equal(q.ramp,undefined);assert.equal(W.serialize(s),before);
});
test('A6 actual paid J2 kit gives native ramp foot/top/exit only when the real ramp preview succeeds',()=>{
 const s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 const p={x:-20,z:9,a:3*Math.PI/2};stand(s,j2Point(p,0,-2.65));assert.ok(W.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0].id,before=W.serialize(s),old=W.previewJ2Ramp(s,id);assert.ok(old.ok);
 assert.equal(typeof W.inspectJ2Ramp,'function','J2 native ramp inspection');const q=W.inspectJ2Ramp(s,id);assert.deepEqual(q.result,old);
 assert.deepEqual(q.ramp!.foot,j2Point(p,0,J2.toe));assert.deepEqual(q.ramp!.top,j2Point(p,0,J2.portal));assert.deepEqual(q.ramp!.exit,j2Point(p,0,J2.toe-.4));assert.equal(W.serialize(s),before);
 stand(s,j2Point(p,0,-1.5));const occupied=W.serialize(s),denied=W.previewJ2Ramp(s,id);assert.equal(denied.why,'Quitte la rampe.');
 const detail=W.inspectJ2Ramp(s,id);assert.deepEqual(detail.result,denied);assert.equal(detail.failure!.cause,'player');assert.deepEqual(detail.failure!.point,{x:s.player.x,z:s.player.z});assert.equal(detail.ramp,undefined);assert.equal(W.attachJ2Ramp(s,id).ok,false);assert.equal(W.serialize(s),occupied);
 stand(s,j2Point(p,0,-2.65));assert.ok(W.attachJ2Ramp(s,id).ok);assert.ok(W.restore(W.serialize(s)));
});
test('A6 J6 actual terrain assembly captures exact blocked sweep start and never publishes rejected route',()=>{
 const s=W.newWorld(42),before=W.serialize(s),terrain=(x:number,z:number)=>{const y=W.constructionGround(s,x,z);return{y,dry:y>=.36};},r=createAutonomousDatum('probe',P42,'toe',terrain);assert.ok(r.ok);
 const point=worldPoint(P42,-3,-1.82),y=terrain(point.x,point.z).y,obstacle={id:'approach-probe',bounds:{xMin:-3.1,xMax:-2.9,zMin:-1.92,zMax:-1.72},yMin:y,yMax:y+3};
 const opts={perimeter:'left' as const,obstacles:[obstacle]},old=A.planAssembly(r.reference,['L','B'],terrain,opts);assert.equal(old.why,'trajet approach départ obstrué approach-probe');
 assert.equal(typeof A.inspectAssembly,'function','native same-plan assembly observation');const q=A.inspectAssembly(r.reference,['L','B'],terrain,opts);
 assert.deepEqual(q.result,old);assert.equal(q.failure!.cause,'route');assert.equal(q.failure!.routeId,'approach');assert.equal(q.failure!.obstructionId,'approach-probe');assert.deepEqual(q.failure!.point,point);assert.equal(q.ramp,undefined);assert.equal(W.serialize(s),before);
});
test('A6 actual paid L, real fire obstruction at B exit and native B payable only after removal; diagnostics never grant authority',()=>{
 const s=campJ6(42);for(let i=0;i<4;i++)assert.ok(W.assemble(s,'planche').ok);
 stand(s,worldPoint(P42,-3.3,-6.42));const l=W.previewJ6LiveLab(s,{action:'new',kind:'L',pose:P42,mode:'toe',perimeter:'left'});assert.ok(l.ok,l.why);assert.ok(W.commitJ6LiveLab(s,l.ticket).ok);const ref=l.ticket.refId;
 stand(s,worldPoint(P42,-3,-1.82));const intent={action:'add' as const,refId:ref,kind:'B' as const},valid=W.previewJ6LiveLab(s,intent);assert.ok(valid.ok,valid.why);
 const plan=valid.ticket.preview.plans.find(x=>x.refId===ref)!.plan;
 assert.equal(typeof A.assemblyRampMarkers,'function','actual certified route projection');const marker=A.assemblyRampMarkers(plan)!;assert.ok(marker);
 assert.deepEqual(marker.foot,plan.routes.find(x=>x.id==='approach')!.samples.at(-1));assert.deepEqual(marker.top,plan.routes.find(x=>x.id==='up')!.samples.at(-1));assert.deepEqual(marker.exit,plan.routes.find(x=>x.id==='down')!.samples.at(-1));assert.equal(marker.exit.surfaceId,'ground');W.cancelJ6LiveLab(s,valid.ticket);
 stand(s,worldPoint(P42,-3.7,-.8));const fire=worldPoint(P42,-3.4,-1.82);assert.ok(W.place(s,'feu',fire,P42.a).ok);const b=s.buildings.at(-1)!;stand(s,worldPoint(P42,-3,-1.82));const before=W.serialize(s),details:A.AssemblyFailure[]=[];
 const denied=W.previewJ6LiveLab(s,intent,x=>details.push(x));assert.equal(denied.ok,false);assert.equal(denied.why,'protection / accès');assert.equal(details.length,1);
 assert.equal(details[0].cause,'legacy-route');assert.equal(details[0].obstructionId,b.id);assert.equal(details[0].routeId,'approach');assert.equal(W.serialize(s),before);
 assert.ok(W.manage(s,b.id,'remove').ok);const after=W.previewJ6LiveLab(s,intent);assert.ok(after.ok,after.why);assert.ok(W.commitJ6LiveLab(s,after.ticket).ok);assert.equal(W.serialize(W.restore(W.serialize(s),{j6LiveLabCodec:true})!),W.serialize(s));
});

test('A6 actual paid J3 parent and ramp reveal true connecting seam; paid wall blocks child with exact ID and no false route',()=>{
 const s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 const p={x:-18.5,z:7.5,a:0};stand(s,j2Point(p,0,-2.65));assert.ok(W.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0].id;assert.ok(W.attachJ2Ramp(s,id).ok);
 stand(s,j2Point(p,1.35,.75));const before=W.serialize(s),old=W.previewJ3Extension(s,id);assert.ok(old.ok);
 assert.equal(typeof W.inspectJ3Extension,'function','J3 native extension observation');const q=W.inspectJ3Extension(s,id);assert.deepEqual(q.result,old);assert.deepEqual(q.connection!.point,j2Point(p,0,J2.half));assert.equal(q.connection!.height,old.platform!.top);assert.equal(W.serialize(s),before);
 const wall={x:-20.75,z:8.75};stand(s,{x:wall.x+2,z:wall.z+2});assert.ok(W.place(s,'mur',wall,0).ok);const b=s.buildings.at(-1)!;stand(s,j2Point(p,1.35,.75));
 const obstructed=W.serialize(s),denied=W.previewJ3Extension(s,id);assert.equal(denied.why,'Laisse le palier et son accès dégagés.');
 const detail=W.inspectJ3Extension(s,id);assert.deepEqual(detail.result,denied);assert.equal(detail.failure!.cause,'access');assert.equal(detail.failure!.buildingId,b.id);assert.equal(detail.connection,undefined);assert.equal(W.attachJ3Extension(s,id).ok,false);assert.equal(W.serialize(s),obstructed);
});

test('A6 native D/L assembly reports first real failed independently sampled foundation, no fictitious foot or route',()=>{
 const s=W.newWorld(42),pose={x:-25,z:-25,a:0},before=W.serialize(s),terrain=(x:number,z:number)=>{const y=W.constructionGround(s,x,z);return {y,dry:y>=.36};};
 const r=createAutonomousDatum('probe',pose,'fixed',terrain);assert.ok(r.ok);const old=A.planAssembly(r.reference,['D'],terrain);assert.equal(old.why,'appui dalle: intervalle vide');
 const q=A.inspectAssembly(r.reference,['D'],terrain);assert.deepEqual(q.result,old);assert.equal(q.failure!.cause,'foot');assert.equal(q.failure!.memberId,'deck-foot:-1.5:-1.2');assert.deepEqual(q.failure!.point,worldPoint(pose,-1.5,-1.2));assert.equal(q.ramp,undefined);assert.equal(W.serialize(s),before);
});
