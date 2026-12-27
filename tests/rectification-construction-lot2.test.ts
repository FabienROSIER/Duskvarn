import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {contour,triangle} from '../src/jonctions.ts';
import {frame} from '../src/solides.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';

function rich(seed:number){const s=W.newWorld(seed);s.bag={bois:100,pierre:100,fibre:80,baies:0};s.axe=true;return s;}
function rejected(s:W.State,kind:W.Build,p:W.P&{angleSol?:number},a:number,why:RegExp){
 const raw=W.serialize(s);
 for(const r of [W.canPlace(s,kind,p,a),W.place(s,kind,p,a)]){assert.equal(r.ok,false,r.why);assert.match(r.why,why);}
 assert.equal(W.serialize(s),raw);
}
const slope={x:-35,z:-24};
for(const kind of ['jardin','scierie'] as const)test('C01 '+kind+' : pente selon empreinte orientée, refus sans coût mais rotation valide',()=>{
 const s=rich(118);Object.assign(s.player,{x:-35,z:-26.8,a:0});W.discover(s);
 for(const a of [0,Math.PI/4]){
  const heights=contour({...slope,kind,a}).map(q=>W.constructionGround(s,q.x,q.z));
  assert.ok(Math.max(...heights)-Math.min(...heights)>.67);
  rejected(s,kind,slope,a,/inclin/);
 }
 // For the garden, a side midpoint at the audited pose exceeds .67 even
 // with 90° rotation; use the nearby genuinely safe orientation witness.
 if(kind==='jardin')rejected(s,kind,slope,Math.PI/2,/inclin/);
 const rescue=kind==='jardin'?{x:-34.5,z:-24}:slope;
 assert.ok(W.place(s,kind,rescue,Math.PI/2).ok);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);
 assert.equal(s.bag.bois,100-W.costs[kind].bois);
});
test('C01 déplacement scierie vers pente refusé, aperçu sans ticket ni débit',()=>{
 const s=rich(118);Object.assign(s.player,{x:-35,z:-26.8,a:0});
 assert.ok(W.place(s,'scierie',{x:-34.5,z:-24},Math.PI/2).ok);
 const raw=W.serialize(s),q=W.previewBuildingMove(s,'pose-1',slope,0,false);
 assert.equal(q.ok,false,q.why);assert.match(q.why,/inclin/);assert.equal(q.plan,undefined);assert.equal(W.serialize(s),raw);
});
test('C01 ancien potager incliné reste lisible et démontable',()=>{
 const s=rich(118);Object.assign(s.player,{x:-35,z:-26.8,a:0});s.serial=1;s.buildings.push({id:'pose-1',kind:'jardin',...slope,a:0});
 const raw=W.serialize(s),back=W.restore(raw)!;assert.ok(back);assert.equal(W.serialize(back),raw);assert.ok(W.manage(back,'pose-1','remove').ok);
});
const door={x:-32,z:8,a:0},side={x:-33.3,z:6.7,a:Math.PI/2};
function doorCamp(){const s=rich(42);Object.assign(s.player,{x:-32,z:10});assert.ok(W.place(s,'etabli',{x:-29.4,z:9.6},0).ok);return s;}
function openDoor(s:W.State){Object.assign(s.player,{x:-32,z:9.1});const r=W.act(s);assert.ok(typeof r!=='string'&&r.ok);}
for(const kind of ['mur','porte'] as const) for(const order of ['door-first','wall-first','open-first'] as const)test('C02 '+kind+' '+order+' : battant en conflit refusé',()=>{
 const s=doorCamp();if(order==='wall-first'){assert.ok(W.place(s,kind,side,side.a).ok);rejected(s,'porte',door,door.a,/battant/);}
 else{assert.ok(W.place(s,'porte',door,door.a).ok);if(order==='open-first')openDoor(s);rejected(s,kind,side,side.a,/battant/);}
});
test('C02 retour de mur côté opposé autorisé et ouverture sans recouvrement',()=>{
 const s=doorCamp();assert.ok(W.place(s,'porte',door,door.a).ok);const q={x:-30.7,z:6.7,a:Math.PI/2};assert.ok(W.place(s,'mur',q,q.a).ok);openDoor(s);assert.ok(s.buildings[1].doorOpen);
});
test('C02 tangence exacte mur/battant autorisée, 1 mm de pénétration refusé',()=>{
 const s=doorCamp();assert.ok(W.place(s,'porte',door,0).ok);
 rejected(s,'mur',{x:-33.414,z:6.7},Math.PI/2,/battant/);
 assert.ok(W.place(s,'mur',{x:-33.415,z:6.7},Math.PI/2).ok);
});
test('C02 ancien carnet conflit de mur : lecture et gestes historiques conservés',()=>{
 const s=doorCamp();assert.ok(W.place(s,'porte',door,0).ok);s.buildings.push({id:'pose-'+ ++s.serial,kind:'mur',...side});Object.assign(s.player,{x:-32,z:9.1});const raw=W.serialize(s),b=W.restore(raw)!;assert.ok(b);assert.equal(W.serialize(b),raw);
 openDoor(b);assert.ok(b.buildings[1].doorOpen);openDoor(b);assert.equal(b.buildings[1].doorOpen,undefined);assert.ok(W.manage(b,'pose-3','remove').ok);
});
function rockCamp(){const s=rich(6),n=s.nodes.find(n=>n.id==='wild-47')!;assert.equal(n.left,6);s.atelier={...W.stock(s),bench2:true};Object.assign(s.player,{x:n.x+2,z:n.z,a:-Math.PI/2});W.discover(s);return {s,n};}
test('C03 caillebotis centré sur rocher actif refusé sans débit',()=>{
 const {s,n}=rockCamp();rejected(s,'caillebotis',{x:n.x,z:n.z},0,/rocher/i);
});
test('C03 carré tangent accepté ; pénétration de 1mm refusée',()=>{
 const {s,n}=rockCamp();const p={x:n.x+1.9,z:n.z};Object.assign(s.player,{x:p.x+2,z:p.z});
 rejected(s,'caillebotis',{x:p.x-.001,z:p.z},0,/rocher/i);assert.ok(W.place(s,'caillebotis',p,0).ok);
});
for(const angleSol of [40,90,140])for(const a of [0,Math.PI/4,Math.PI/2])test('C03 triangle '+angleSol+'° orientation '+a+': tangence de base exacte',()=>{
 const {s,n}=rockCamp();const q=frame(n,-a).normal(0,-triangle(angleSol).demi-1.15),p={x:n.x+q.x,z:n.z+q.z,angleSol};Object.assign(s.player,{x:p.x+2,z:p.z});
 const l=Math.hypot(q.x,q.z);rejected(s,'caillebotis',{...p,x:p.x-.001*q.x/l,z:p.z-.001*q.z/l},a,/rocher/i);
 assert.ok(W.place(s,'caillebotis',p,a).ok);assert.equal(s.buildings[0].angleSol,angleSol);
});
test('C03 ancien sol sur rocher : activation refusée, ancien actif rechargeable et démontable',()=>{
 const {s,n}=rockCamp();s.serial=1;s.buildings=[{id:'pose-1',kind:'caillebotis',x:n.x,z:n.z,a:0}];const raw=W.serialize(s),back=W.restore(raw)!;assert.ok(back);assert.equal(W.serialize(back),raw);
 const r=W.setFloorBearing(back,'pose-1',true);assert.equal(r.ok,false,r.why);assert.match(r.why,/rocher/i);assert.equal(W.serialize(back),raw);
 const c=W.place(back,'casier',n,0,false,false,{kind:'floor',ids:['pose-1']});assert.equal(c.ok,false,c.why);assert.match(c.why,/rocher/i);assert.equal(W.serialize(back),raw);
 back.buildings[0].floorBearing=true;const old=W.serialize(back),paid=W.restore(old)!;assert.ok(paid);assert.equal(W.serialize(paid),old);assert.ok(W.manage(paid,'pose-1','remove').ok);
});
test('C03 petit amas non solide ne bloque pas le caillebotis',()=>{
 const {s}=rockCamp(),n=s.nodes.find(n=>n.id==='start-4')!;assert.equal(n.max,4);Object.assign(s.player,{x:n.x+2,z:n.z});
 assert.ok(W.place(s,'caillebotis',n,0).ok);
});
test('C03 rocher épuisé, repousse empêchée sous plancher',()=>{
 const {s,n}=rockCamp();while(n.left>0)assert.ok(W.gather(s).ok);assert.ok(W.place(s,'caillebotis',n,0).ok);assert.ok(W.setFloorBearing(s,'pose-1',true).ok);
 Object.assign(s.player,{x:n.x+3,z:n.z});s.t=Math.ceil(n.regrowAt!)+.9;W.step(s,.25,{x:0,z:0});assert.equal(n.left,0);
 assert.ok(W.manage(s,'pose-1','remove').ok);s.t=Math.floor(s.t)+.9;W.step(s,.25,{x:0,z:0});assert.equal(n.left,n.max);
});
test('J6 payée : garde native et paiement historique inchangés par refus C01',()=>{
 const s=campJ6(42);for(let i=0;i<4;i++)assert.ok(W.assemble(s,'planche').ok);stand(s,worldPoint(P42,3.5,0));const q=W.previewJ6LiveLab(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok,q.why);assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);
 const raw=W.serialize(s);const blocked=W.canPlace(s,'jardin',P42,0);assert.equal(blocked.ok,false);assert.equal(W.serialize(s),raw);assert.equal(W.serialize(W.restore(raw,{j6LiveLabCodec:true})!),raw);
});
