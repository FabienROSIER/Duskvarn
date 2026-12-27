import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {worldPoint as j2WorldPoint} from '../src/construction-elevation.ts';
import {constructionEnvelope} from '../src/construction-auvent.ts';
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
 stand(h,worldPoint(P42,3.5,0));h.region='shoal';assert.equal(unchanged(h,()=>ask(h)).ok,false);h.region='home';h.t=1520;h.dawn=true;h.visits.ruins=true;stand(h,h.rack);assert.ok(g.choosePassage(h,'chenal').ok);assert.ok((g.act(h) as {ok:boolean}).ok);assert.equal(g.atSea(h),true);assert.equal(unchanged(h,()=>ask(h)).ok,false);
});
test('native paid historical geometry families refuse overlap without invented Y, and retain exact projection classes',()=>{
 for(const kind of ['mur','toit','feu','auvent','caillebotis','casier','jardin','scierie','etabli'] as const){const s=camp(42);stand(s,worldPoint(P42,3.5,0));const p={x:P42.x,z:P42.z,...(kind==='caillebotis'?{angleSol:90}:{})};assert.ok(g.place(s,kind,p,P42.a).ok,kind);const b=s.buildings.at(-1)!;const a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok,a.why);assert.ok(a.obstructions?.some(o=>o.owner===b.id&&o.family===kind&&o.policy==='native-projection-unqualified-height'),kind);assert.deepEqual(a.obstructions?.filter(o=>o.owner===b.id&&o.source==='construction-envelope').map(o=>o.polygon),constructionEnvelope(b));if(kind==='caillebotis')assert.equal(constructionEnvelope(b)[0].length,3);const q=unchanged(s,()=>ask(s));assert.equal(q.ok,false,kind);assert.match(q.why,/historique|non qualifi/);}
});
test('door swing / window and actual J2/J3 extents audited from real paid objects; unknown geometry fails closed',()=>{
 const s=camp(42);stand(s,worldPoint(P42,3.5,0));const bpos=worldPoint(P42,4.2,0);stand(s,worldPoint(P42,4.2,2));assert.ok(g.place(s,'etabli',bpos,P42.a).ok);stand(s,worldPoint(P42,3,1.2));assert.ok(g.place(s,'porte',P42,P42.a).ok);const door=s.buildings.at(-1)!;const a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok);assert.ok(a.obstructions?.some(o=>o.owner===door.id&&o.family==='porte'&&o.source==='construction-envelope'));assert.equal(unchanged(s,()=>ask(s)).ok,false);
 assert.ok(g.manage(s,door.id,'remove').ok);assert.ok(g.place(s,'fenetre',P42,P42.a).ok);const w=s.buildings.at(-1)!;assert.ok(g.auditJ6NativeReadOnly(s).obstructions?.some(o=>o.owner===w.id&&o.family==='fenetre'));assert.equal(unchanged(s,()=>ask(s)).ok,false);
 const k=camp(42),p={x:-18.5,z:7.5,a:0};stand(k,worldPoint(p,0,-2.65));assert.ok(g.placeJ2Kit(k,p).ok);const id=k.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(k,id).ok);stand(k,worldPoint(p,1.35,.75));assert.ok(g.attachJ3Extension(k,id).ok);const audit=g.auditJ6NativeReadOnly(k);assert.ok(audit.ok,audit.why);assert.ok(audit.obstructions?.some(o=>o.family==='J2/J3'&&o.owner===id));assert.equal(audit.legacy?.count,k.buildings.length+3);assert.equal(audit.legacy?.ids.length,k.buildings.length+2);
 const unknown=camp(42);unknown.buildings[0].kind='unknown' as g.Build;assert.equal(g.auditJ6NativeReadOnly(unknown).ok,false);
});
test('actual native free sail witness with exact shape, full legacy count from native actions, no 101 paid',()=>{
 const s=camp(42);stand(s,s.rack);assert.ok(chooseAndInstallSailFixture(s).ok);const roof=s.buildings.at(-1)!;let a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok);assert.equal(a.legacy?.freeSailLastId,roof.id);roof.roofPaid=true;a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok);assert.equal(a.legacy?.freeSailLastId,undefined);delete roof.roofPaid;roof.x+=.001;assert.equal(g.auditJ6NativeReadOnly(s).legacy?.freeSailLastId,undefined);
});

test('native actual last access of supported crate blocked by L at two real sites; reopening another wall restores exact quote',()=>{
 for(const [seed,x,z] of [[42,-21,6.5],[233,-25,18.5]]){const s=camp(seed);stand(s,{x:x+2.4,z:z+2.4});assert.ok(g.place(s,'caillebotis',{x,z},0).ok);const floor=s.buildings.at(-1)!;assert.ok(g.place(s,'casier',{x,z},0,false,false,{kind:'floor',ids:[floor.id]}).ok);const crate=s.buildings.at(-1)!;assert.ok(g.transferCrate(s,crate.id,'bois','deposit').ok);const walls=[{x:x-1.3,z,a:Math.PI/2},{x,z:z-1.3,a:0},{x:x+1.3,z,a:Math.PI/2}];for(const w of walls)assert.ok(g.place(s,'mur',w,w.a).ok);const p={x:x+.65,z:z+1.42-5.02,a:Math.PI};stand(s,worldPoint(p,-3.3,-6.42));const q=unchanged(s,()=>g.previewJ6NativeReadOnly(s,{kind:'L',pose:p,mode:'fixed',perimeter:'left'}));assert.equal(q.ok,false);assert.equal(q.why,'Laisse un accès praticable au casier.');const first=s.buildings[s.buildings.length-3],bag={...s.bag};stand(s,{x:x-2.4,z:z+1.6});assert.ok(g.manage(s,first.id,'remove').ok);assert.deepEqual(s.bag,{...bag,bois:bag.bois+3,fibre:bag.fibre+1});stand(s,worldPoint(p,-3.3,-6.42));const after=unchanged(s,()=>g.previewJ6NativeReadOnly(s,{kind:'L',pose:p,mode:'fixed',perimeter:'left'}));assert.ok(after.ok,after.why);assert.equal(after.quote?.cost.bois,10);assert.equal(crate.crate?.bois,1);}
});
test('actual paid historical 100 pieces plus native free quest sail101 only, no J6 debit or forged witness',()=>{
 const s=camp(42);s.bag={bois:1000,pierre:1000,fibre:100,baies:0};const p={x:-20,z:9,a:3*Math.PI/2};stand(s,j2WorldPoint(p,0,-2.65));assert.ok(g.placeJ2Kit(s,p).ok);assert.ok(g.attachJ2Ramp(s,s.j2!.kits[0].id).ok);
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){if(s.buildings.length===98)break outer;const q={x,z};if(g.constructionGround(s,x,z)<.5||g.dist(q,p)<7||g.dist(q,s.rack)<5||g.dist(q,s.shelter)<5)continue;stand(s,q);g.place(s,'feu',q,0);}
 assert.equal(s.buildings.length,98);let a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok,a.why);assert.equal(a.legacy?.count,100);stand(s,worldPoint(P42,3.5,0));assert.equal(unchanged(s,()=>ask(s)).ok,false);
 stand(s,s.rack);const bag={...s.bag},atelier={...g.stock(s)};assert.ok(chooseAndInstallSailFixture(s).ok);assert.deepEqual(s.bag,bag);assert.deepEqual(g.stock(s),atelier);a=g.auditJ6NativeReadOnly(s);assert.ok(a.ok,a.why);assert.equal(a.legacy?.count,101);assert.equal(a.legacy?.freeSailLastId,'pose-'+s.serial);const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);stand(s,worldPoint(P42,3.5,0));assert.equal(unchanged(s,()=>ask(s)).ok,false);const roof=s.buildings.at(-1)!;roof.roofPaid=true;assert.equal(g.auditJ6NativeReadOnly(s).ok,false);delete roof.roofPaid;roof.x+=.001;assert.equal(g.auditJ6NativeReadOnly(s).ok,false);roof.x-=.001;assert.equal(g.auditJ6NativeReadOnly(s).ok,true);
});
test('actual J2 occupied deck reached by native steps refuses J6 preview; source State and save unchanged',()=>{
 const s=camp(42),p={x:-20,z:9,a:3*Math.PI/2};stand(s,j2WorldPoint(p,0,-2.65));assert.ok(g.placeJ2Kit(s,p).ok);assert.ok(g.attachJ2Ramp(s,s.j2!.kits[0].id).ok);const d=j2WorldPoint({...p,x:0,z:0},0,1);for(let i=0;i<32;i++)g.step(s,1/60,d);assert.equal(s.j2!.on?.part,'deck');assert.equal(unchanged(s,()=>ask(s)).ok,false);
});
