import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {hacheEtMateriaux,marcher} from './premiere-nuit-fixture.ts';

// Real seed, harvested resources and native walking; no player/resource setter.
function camp(){
 const s=hacheEtMateriaux(true),n=s.nodes.find(n=>n.id==='wild-47')!;
 marcher(s,n,2.1);
 assert.equal(W.reach(s)?.id,n.id);assert.equal(n.left,6);assert.equal(n.max,6);
 assert.deepEqual(s.bag,{bois:8,pierre:3,fibre:3,baies:0});
 return {s,n};
}
const reject=(r:ReturnType<typeof W.canPlace>)=>{assert.equal(r.ok,false,r.why);assert.match(r.why,/rocher/i);};
const at=(n:W.P,x:number,z:number)=>({x:n.x+x,z:n.z+z});

test('rocher sauvage intact : le vrai établi ne débite rien au centre ni au bord recouvert',()=>{
 const {s,n}=camp(),raw=W.serialize(s);
 for(const [p,a] of [[n,0],[at(n,0,1.545),0],[at(n,1.545,0),Math.PI/2]] as const){
  reject(W.canPlace(s,'etabli',p,a));reject(W.place(s,'etabli',p,a));
  assert.equal(W.serialize(s),raw);
 }
 assert.equal(n.left,6);assert.equal(s.serial,0);
});

test('l’appui tangent au rayon natif 1,15 m reste constructible, payé une fois et rechargeable',()=>{
 // Etabli native footprint depth .415 m. At .415+1.15 exact contact is allowed.
 const {s,n}=camp(),p=at(n,0,1.565);assert.ok(W.canPlace(s,'etabli',p,0).ok);assert.ok(W.place(s,'etabli',p,0).ok);
 assert.deepEqual(s.bag,{bois:3,pierre:1,fibre:1,baies:0});assert.equal(n.left,6);assert.equal(s.serial,1);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);
});

for(const kind of ['etabli','scierie'] as const)test('déplacement '+kind+' : destination rocheuse refusée, plan Libre tangent gratuit',()=>{
 const {s,n}=camp();if(kind==='scierie')assert.ok(W.gather(s).ok); // 4 pierres requises, gisement toujours actif.
 const depth=kind==='etabli'?.415:.435,source=at(n,0,1.15+depth);
 assert.ok(W.place(s,kind,source,0).ok);const b=s.buildings[0],raw=W.serialize(s);
 const denied=W.previewBuildingMove(s,b.id,n,0,false);reject(denied);assert.equal(denied.plan,undefined);assert.equal(W.serialize(s),raw);
 const ok=W.previewBuildingMove(s,b.id,at(n,0,1.15+depth+.20),0,false);
 assert.ok(ok.ok&&ok.plan,ok.why);const bag={...s.bag},serial=s.serial;assert.ok(W.commitBuildingMove(s,ok.plan).ok);
 assert.equal(s.buildings[0],b);assert.deepEqual(s.bag,bag);assert.equal(s.serial,serial);
});

test('petit amas de départ non solide : aucun changement de pose ni de récolte',()=>{
 const s=hacheEtMateriaux(true),n=s.nodes.find(n=>n.id==='start-4')!;marcher(s,n,2.1);
 assert.equal(n.max,4);assert.equal(n.left,3);assert.ok(W.canPlace(s,'etabli',n,0).ok);assert.ok(W.place(s,'etabli',n,0).ok);
 assert.equal(n.left,3);assert.deepEqual(s.bag,{bois:3,pierre:1,fibre:1,baies:0});
});

test('rocher vraiment épuisé : pose permise, délai natif et repousse protégée par l’ouvrage',()=>{
 const {s,n}=camp();while(n.left>0){assert.equal(W.reach(s)?.id,n.id);assert.ok(W.gather(s).ok);}
 assert.equal(n.left,0);assert.equal(n.regrowAt,s.t+2700);assert.ok(W.place(s,'etabli',n,0).ok);
 marcher(s,at(n,-3,1),.2);assert.ok(W.dist(s.player,n)>2&&W.dist(s.player,n)<3.5);
 const due=n.regrowAt!;s.t=Math.ceil(due)+.9;W.step(s,.25,{x:0,z:0}); // isolate the existing clock deadline, not the pose/harvest
 assert.equal(n.left,0);assert.equal(n.regrowAt,due);assert.ok(W.manage(s,s.buildings[0].id,'remove').ok);
 s.t=Math.floor(s.t)+.9;W.step(s,.25,{x:0,z:0});assert.equal(n.left,n.max);assert.equal(n.regrowAt,undefined);
});

test('ancien carnet avec chevauchement historique : lecture exacte et sortie possible',()=>{
 const {s,n}=camp();
 // Characterization of the paid .137 legacy record at the observed coordinates, not a new native purchase.
 s.bag={bois:3,pierre:1,fibre:1,baies:0};s.serial=1;s.buildings.push({id:'pose-1',kind:'etabli',x:n.x,z:n.z,a:0});
 const raw=W.serialize(s),r=W.restore(raw)!;assert.ok(r);assert.equal(W.serialize(r),raw);
 const next=W.previewBuildingMove(r,'pose-1',at(n,0,1.565),0,false);assert.ok(next.ok&&next.plan,next.why);
 const bag={...r.bag};assert.ok(W.commitBuildingMove(r,next.plan).ok);assert.deepEqual(r.bag,bag);assert.equal(r.serial,1);
 const saved=W.serialize(r);assert.equal(W.serialize(W.restore(saved)!),saved);
});

// Native live trunk: centre-only clearance was smaller than the oriented
// wall / furniture edge. The budget and approach are real early-game actions.
function livePine(sawmill=false){
 const s=hacheEtMateriaux(true);
 if(sawmill){const stone=s.nodes.find(n=>n.id==='start-4')!;marcher(s,stone,2.1);assert.equal(W.reach(s)?.id,stone.id);assert.ok(W.gather(s).ok);}
 const n=s.nodes.find(n=>n.id==='wild-10')!;marcher(s,n,2.4);
 assert.equal(W.reach(s)?.id,n.id);assert.equal(n.left,7);assert.equal(n.max,7);
 return {s,n};
}
for(const [kind,tangent] of [['mur',2.025],['etabli',1.655],['scierie',1.715]] as const)test('tronc debout : bord de '+kind+' refusé, contact tangent et paiement exact',()=>{
 const {s,n}=livePine(kind==='scierie'),raw=W.serialize(s);
 const p=at(n,1.20,0),check=W.inspectConstruction(s,kind,p,0);
 assert.equal(check.result.ok,false,check.result.why);assert.match(check.result.why,/tronc/i);assert.equal(check.failure?.nodeId,n.id);
 assert.equal(W.place(s,kind,p,0).ok,false);assert.equal(W.serialize(s),raw);
 const clear=at(n,tangent,0);assert.ok(W.canPlace(s,kind,clear,0).ok);
 assert.ok(W.place(s,kind,clear,0).ok);for(const k of Object.keys(s.bag) as (keyof typeof s.bag)[])assert.equal(s.bag[k],JSON.parse(raw).bag[k]-W.costs[kind][k]);
 assert.equal(n.left,7);const saved=W.serialize(s);assert.equal(W.serialize(W.restore(saved)!),saved);
});
test('déplacement de vrai établi : pénétration du tronc refusée, arbre coupé libère le même emplacement',()=>{
 const {s,n}=livePine(),clear=at(n,1.655,0),blocked=at(n,1.2,0);
 assert.ok(W.place(s,'etabli',clear,0).ok);const b=s.buildings[0],raw=W.serialize(s);
 const denied=W.previewBuildingMove(s,b.id,blocked,0,false);assert.equal(denied.ok,false,denied.why);assert.match(denied.why,/tronc/i);assert.equal(denied.plan,undefined);assert.equal(W.serialize(s),raw);
 while(n.left){assert.equal(W.reach(s)?.id,n.id);assert.ok(W.gather(s).ok);}
 const bag={...s.bag},serial=s.serial,plan=W.previewBuildingMove(s,b.id,blocked,0,false);
 assert.ok(plan.ok&&plan.plan,plan.why);assert.ok(W.commitBuildingMove(s,plan.plan).ok);assert.equal(s.buildings[0],b);assert.deepEqual(s.bag,bag);assert.equal(s.serial,serial);
});

test('ancien carnet de vrai chevauchement de pin : entrée préservée et déplacement hors du tronc',()=>{
 const {s,n}=livePine(),p=at(n,1.20,0);
 // Reconstitute the actual pre-fix paid record at the reproduced pose.
 s.bag.bois-=5;s.bag.pierre-=2;s.bag.fibre-=2;s.serial=1;
 s.buildings.push({id:'pose-1',kind:'etabli',...p,a:0});
 const raw=W.serialize(s),back=W.restore(raw)!;assert.ok(back);assert.equal(W.serialize(back),raw);
 const move=W.previewBuildingMove(back,'pose-1',at(n,1.655,0),0,false);
 assert.ok(move.ok&&move.plan,move.why);assert.ok(W.commitBuildingMove(back,move.plan).ok);
 assert.deepEqual(back.bag,s.bag);assert.equal(back.serial,1);const after=W.serialize(back);assert.equal(W.serialize(W.restore(after)!),after);
});

import {rectangle,frame,occupied,WALL} from '../src/solides.ts';
// The door is made with actual harvested materials and the player really walks
// to the site. The closed wall and open leaf have different native geometry.
function doorAtNaturalObstacle(id:'wild-10'|'wild-2'){
 const s=hacheEtMateriaux(true),extra=s.nodes.find(n=>n.id==='start-1')!,n=s.nodes.find(n=>n.id===id)!;
 marcher(s,extra,2.1);assert.equal(W.reach(s)?.id,extra.id);assert.ok(W.gather(s).ok);assert.equal(s.bag.bois,9);
 const d={x:n.x+1.125,z:n.z+2,a:0},p={x:d.x-.5,z:d.z+1.55};
 marcher(s,p,.14);assert.ok(W.place(s,'etabli',{x:d.x+2.4,z:d.z+2.1},0).ok);
 assert.deepEqual(s.bag,{bois:4,pierre:1,fibre:1,baies:0});
 return {s,n,d};
}
for(const [id,radius] of [['wild-10',.64],['wild-2',1.15]] as const)test('porte : réserve du vrai battant auprès de '+id+' et tangence sans débit parasite',()=>{
 const {s,n,d}=doorAtNaturalObstacle(id),leaf=rectangle(-1.22,-1.03,-2.14,.12),local=frame(d,d.a).local(n),raw=W.serialize(s);
 assert.equal(occupied(WALL,local,radius),false);assert.equal(occupied(leaf,local,radius),true);
 const refusal=W.inspectConstruction(s,'porte',d,d.a);assert.equal(refusal.result.ok,false,refusal.result.why);assert.match(refusal.result.why,/battant/);assert.equal(refusal.failure?.nodeId,n.id);
 assert.equal(W.place(s,'porte',d,d.a).ok,false);assert.equal(W.serialize(s),raw);
 // Move just far enough along the hinge axis for true circle/leaf contact.
 const tangent={x:n.x+1.22+radius,z:d.z,a:d.a};
 assert.equal(occupied(leaf,frame(tangent,tangent.a).local(n),radius),false);assert.ok(W.canPlace(s,'porte',tangent,tangent.a).ok);
 assert.ok(W.place(s,'porte',tangent,tangent.a).ok);assert.deepEqual(s.bag,{bois:0,pierre:1,fibre:0,baies:0});assert.equal(n.left,n.max);
 marcher(s,{x:tangent.x,z:tangent.z+1.45},.14);assert.equal(W.footInteraction(s).kind,'porte');
 const action=W.act(s);assert.ok(typeof action!=='string'&&action.ok);assert.equal(s.buildings.at(-1)?.doorOpen,true);
 const opened=W.serialize(s);assert.equal(W.serialize(W.restore(opened)!),opened);
});

test('ancien carnet de porte ouverte contre un tronc : sauvegarde et fermeture non bloquées',()=>{
 const {s,n,d}=doorAtNaturalObstacle('wild-10');
 // Historical paid/open arrangement reproduced before the new placement guard.
 s.bag.bois-=4;s.bag.fibre--;s.serial++;s.buildings.push({id:'pose-2',kind:'porte',...d,doorOpen:true});
 const raw=W.serialize(s),back=W.restore(raw)!;assert.ok(back);assert.equal(W.serialize(back),raw);
 assert.equal(W.footInteraction(back).kind,'porte');let action=W.act(back);assert.ok(typeof action!=='string'&&action.ok);assert.equal(back.buildings.at(-1)?.doorOpen,undefined);
 action=W.act(back);assert.ok(typeof action!=='string'&&action.ok);assert.equal(W.serialize(back),raw);
});
