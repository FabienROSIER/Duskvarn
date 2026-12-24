import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {floorSurface} from '../src/construction-support.ts';
const P42={x:1,z:-20,a:3*Math.PI/4},P233={x:-1,z:-10,a:Math.PI/2};
function stand(s:g.State,p:g.P){Object.assign(s.player,p);g.discover(s);}
/** Native actions create bench II and workshop stock; seeded bag is an openly
 * synthetic test budget, not a claimed resource-gathering play-through. */
function camp(seed:number){const s=g.newWorld(seed);s.bag={bois:100,pierre:70,fibre:80,baies:0};assert.ok(g.craft(s).ok);const b={x:s.spawn.x,z:s.spawn.z-3};assert.ok(g.place(s,'etabli',b,0).ok);for(let i=0;i<8;i++)assert.ok(g.assemble(s,'planche').ok);for(let i=0;i<6;i++)assert.ok(g.assemble(s,'corde').ok);assert.ok(g.assemble(s,'bench2').ok);assert.equal(g.stock(s).bench2,true);return s;}
const ask=(s:g.State,p= P42,kind:'D'|'L'='D',perimeter?:'left'|'right')=>g.previewJ6NativeReadOnly(s,{kind,pose:p,mode:'toe',...(perimeter?{perimeter}:{})});
function unchanged<T>(s:g.State,f:()=>T){const before=g.serialize(s),r=f();assert.equal(g.serialize(s),before);return r;}
test('read-only true State .131 bench II/sac/atelier and native D/L terrain preview on seed42/233; no ticket/debit/save',()=>{
 for(const [seed,p] of [[42,P42],[233,P233]] as const){const s=camp(seed);stand(s,worldPoint(p,3.5,0));const d=unchanged(s,()=>ask(s,p));assert.ok(d.ok,d.why);assert.deepEqual(d.quote?.cost,{bois:18,pierre:4,planche:2,corde:1});assert.equal(d.quote?.memberId,'pose-'+(s.serial+1));assert.equal('ticket' in d,false);assert.equal('state' in d,false);const audit=g.auditJ6NativeReadOnly(s);assert.ok(audit.ok,audit.why);assert.deepEqual(audit.stock,{bag:{bois:s.bag.bois,pierre:s.bag.pierre},atelier:{planche:g.stock(s).planche,corde:g.stock(s).corde}});assert.equal(audit.legacy?.count,s.buildings.length);assert.equal(audit.legacy?.ids[0],s.buildings[0].id);
 stand(s,worldPoint(p,-3.3,-6.42));const l=unchanged(s,()=>ask(s,p,'L','left'));assert.ok(l.ok,l.why);assert.deepEqual(l.quote?.cost,{bois:9,pierre:4,planche:2,corde:1});}
});
test('actual native gates and protected landmarks, not fictitious State or raw ledger',()=>{
 const s=g.newWorld(42);stand(s,worldPoint(P42,3.5,0));assert.equal(unchanged(s,()=>ask(s)).ok,false);
 const h=camp(42);stand(h,worldPoint(P42,3.5,0));const old=unchanged(h,()=>ask(h));assert.ok(old.ok,old.why);h.bag.bois=0;assert.equal(unchanged(h,()=>ask(h)).ok,false);h.bag.bois=50;
 for(const p of [h.shelter,h.rack,h.ruins,h.chart.docks.home.land]){stand(h,{x:p.x+3.5,z:p.z});assert.equal(unchanged(h,()=>ask(h,{...p,a:0})).ok,false);}
 stand(h,worldPoint(P42,3.5,0));h.region='shoal';assert.equal(unchanged(h,()=>ask(h)).ok,false);h.region='home';h.nav={mode:'sailing',version:1,boat:{x:0,z:0,heading:0,speed:0},castOff:'home'} as never;assert.equal(unchanged(h,()=>ask(h)).ok,false);
});
test('native paid historical geometry families refuse overlap without invented Y, and retain exact projection classes',()=>{
 for(const kind of ['mur','toit','feu','auvent','caillebotis','casier','jardin','scierie','etabli'] as const){const s=camp(42);stand(s,worldPoint(P42,3.5,0));const p={x:P42.x,z:P42.z,...(kind==='caillebotis'?{angleSol:90}:{})};assert.ok(g.place(s,kind,p,P42.a).ok,kind);const b=s.buildings.at(-1)!;const a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok,a.why);assert.ok(a.obstructions?.some(o=>o.owner===b.id&&o.family===kind&&o.policy==='native-projection-unqualified-height'),kind);const q=unchanged(s,()=>ask(s));assert.equal(q.ok,false,kind);assert.match(q.why,/historique|non qualifi/);}
});
test('door swing / window and actual J2/J3 extents audited from real paid objects; unknown geometry fails closed',()=>{
 const s=camp(42);stand(s,worldPoint(P42,3.5,0));const bpos=worldPoint(P42,4.2,0);assert.ok(g.place(s,'etabli',bpos,P42.a).ok);assert.ok(g.place(s,'porte',P42,P42.a).ok);const door=s.buildings.at(-1)!;const a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok);assert.ok(a.obstructions?.some(o=>o.owner===door.id&&o.family==='porte'&&o.source==='construction-envelope'));assert.equal(unchanged(s,()=>ask(s)).ok,false);
 assert.ok(g.manage(s,door.id,'remove').ok);assert.ok(g.place(s,'fenetre',P42,P42.a).ok);const w=s.buildings.at(-1)!;assert.ok(g.auditJ6NativeReadOnly(s).obstructions?.some(o=>o.owner===w.id&&o.family==='fenetre'));assert.equal(unchanged(s,()=>ask(s)).ok,false);
 const k=camp(42),p={x:-20,z:9,a:3*Math.PI/2};stand(k,worldPoint(p,0,-2.65));assert.ok(g.placeJ2Kit(k,p).ok);const id=k.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(k,id).ok);assert.ok(g.attachJ3Extension(k,id).ok);const audit=g.auditJ6NativeReadOnly(k);assert.ok(audit.ok,audit.why);assert.ok(audit.obstructions?.some(o=>o.family==='J2/J3'&&o.owner===id));assert.equal(audit.legacy?.count,k.buildings.length+3);assert.equal(audit.legacy?.ids.length,k.buildings.length+2);
 const unknown=camp(42);unknown.buildings[0].kind='unknown' as g.Build;assert.equal(g.auditJ6NativeReadOnly(unknown).ok,false);
});
test('actual native free sail witness with exact shape, full legacy count from native actions, no 101 paid',()=>{
 const s=camp(42);stand(s,s.rack);assert.ok(g.choose(s,'toit').ok);const roof=s.buildings.at(-1)!;let a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok);assert.equal(a.legacy?.freeSailLastId,roof.id);roof.roofPaid=true;a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok);assert.equal(a.legacy?.freeSailLastId,undefined);delete roof.roofPaid;roof.x+=.001;assert.equal(g.auditJ6NativeReadOnly(s).legacy?.freeSailLastId,undefined);
});
