import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {resolveJoint} from '../src/jonctions.ts';
import {createDeckSeries} from '../src/construction-series.ts';
const door={x:-32,z:8,a:0},target={x:-33.13,z:6.8,a:0},source={x:-35,z:7.5,a:0},stance={x:-32.7,z:9.3};
function base(){const s=W.newWorld(42);Object.assign(s.player,{x:-32,z:10});s.bag={bois:100,pierre:100,fibre:100,baies:0};assert.ok(W.place(s,'etabli',{x:-29.4,z:9.6},0).ok);return s;}
for(const opened of [false,true])test('casier chargé: déplacement vers battant '+(opened?'ouvert':'fermé')+' refuse',()=>{
 const s=base();assert.ok(W.place(s,'porte',door,0).ok);
 if(opened){for(let i=0;i<10;i++)W.step(s,1/60,{x:0,z:-1});const r=W.act(s);assert.ok(typeof r!=='string'&&r.ok);}
 Object.assign(s.player,stance);assert.ok(W.place(s,'casier',source,0).ok);const b=s.buildings.at(-1)!;
 assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);const raw=W.serialize(s),r=W.previewBuildingMove(s,b.id,target,0,false);
 assert.equal(r.why,'Laisse libre le battant de la porte.');assert.equal(r.ok,false);assert.equal(r.plan,undefined);assert.equal(W.serialize(s),raw);
});
test('plan casier chargé émis avant vraie porte payée: refus terminal, retrait puis nouveau move gratuit',()=>{
 const s=base();Object.assign(s.player,stance);assert.ok(W.place(s,'casier',source,0).ok);const b=s.buildings.at(-1)!;
 assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);const p=W.previewBuildingMove(s,b.id,target,0,false);assert.ok(p.ok&&p.plan);
 assert.ok(W.place(s,'porte',door,0).ok);const before=W.serialize(s);const failure=W.commitBuildingMove(s,p.plan);
 assert.equal(failure.ok,false);assert.equal(failure.why,'Laisse libre le battant de la porte.');assert.equal(W.serialize(s),before);
 const d=s.buildings.find(o=>o.kind==='porte')!;assert.ok(W.manage(s,d.id,'remove').ok);const after=W.serialize(s);
 assert.equal(W.commitBuildingMove(s,p.plan).ok,false);assert.equal(W.serialize(s),after);const fresh=W.previewBuildingMove(s,b.id,target,0,false);assert.ok(fresh.plan);
 const bag={...s.bag},stock=b.crate,serial=s.serial;assert.ok(W.commitBuildingMove(s,fresh.plan).ok);
 assert.equal(s.buildings.at(-1),b);assert.equal(b.crate,stock);assert.deepEqual(s.bag,bag);assert.equal(s.serial,serial);assert.deepEqual({x:b.x,z:b.z,a:b.a},target);
});
test('ancien casier chargé dans battant ouvert peut quitter gratuitement sans perdre stock ni ID',()=>{
 const raw=readFileSync(new URL('./fixtures/porte-battant-casier-legacy.v6.json',import.meta.url),'utf8'),s=W.restore(raw)!;assert.ok(s);assert.equal(W.serialize(s),raw);
 const b=s.buildings.find(o=>o.kind==='casier')!;assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);const stock=b.crate,bag={...s.bag},serial=s.serial;
 const p=W.previewBuildingMove(s,b.id,source,source.a,false);assert.ok(p.plan);assert.ok(W.commitBuildingMove(s,p.plan).ok);
 assert.equal(s.buildings.find(o=>o.id===b.id),b);assert.equal(b.crate,stock);assert.deepEqual(s.bag,bag);assert.equal(s.serial,serial);
 assert.deepEqual({x:b.x,z:b.z,a:b.a},source);const next=W.serialize(s);assert.equal(W.serialize(W.restore(next)!),next);
});
test('série caillebotis sous le battant reste admissible et paie une seule fois',()=>{
 const s=base();s.atelier={...W.stock(s),bench2:true};assert.ok(W.place(s,'porte',door,0).ok);
 const aim={x:-33.1,z:6.2},r=resolveJoint(s,'caillebotis',aim,0),session=clochesSession(s),series=createDeckSeries();series.start(s,session);
 assert.ok(series.aim(s,session,aim,r));const t=series.consume(s,session,r);assert.ok(t);const bag={...s.bag};
 const floor=W.place(s,'caillebotis',r.pose,r.pose.a);assert.ok(floor.ok,floor.why);assert.ok(series.paid(t));assert.equal(series.paid(t),false);
 assert.equal(s.bag.bois,bag.bois-3);assert.equal(s.bag.pierre,bag.pierre-1);
});
