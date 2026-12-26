import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as w from '../src/world.ts';
import {frame,rectangle} from '../src/solides.ts';
import {furnitureBody} from '../src/solides-usage.ts';
import {polygonsOverlap} from '../src/construction-auvent.ts';
const door={x:-32,z:8,a:0},target={x:-33.13,z:6.8,a:0},source={x:-35,z:7.5,a:0};
const refusal={ok:false,why:'Laisse libre le battant de la porte.'};
function base(){const s=w.newWorld(42);Object.assign(s.player,{x:-32,z:10});s.bag={bois:100,pierre:100,fibre:100,baies:0};assert.ok(w.place(s,'etabli',{x:-29.4,z:9.6},0).ok);return s;}
function approach(s:w.State){for(let i=0;i<10;i++)w.step(s,1/60,{x:0,z:-1});assert.equal(w.footInteraction(s).kind,'porte');assert.ok(w.footActionReady(s,w.footInteraction(s)));}
function equivalent(s:w.State,raw:string){assert.equal(w.serialize(s),raw);assert.equal(w.serialize(w.restore(raw)!),raw);}
function toggles(s:w.State){const action=w.act(s);assert.ok(typeof action!=='string'&&action.ok);}
// Independent test oracle: exact native shapes already present in .137,
// their positive intersection is not a center-distance or broad swing box.
const leaf=rectangle(-1.22,-1.03,-2.14,.12);
function poly(p:w.P,h:typeof leaf,a:number){return h.edges.map(({a:[x,z]})=>{const n=frame(p,a).normal(x,z);return {x:p.x+n.x,z:p.z+n.z};});}
const crosses=(kind:w.Build,p:typeof target,d=door)=>polygonsOverlap(poly(d,leaf,d.a),poly(p,furnitureBody(kind)!,-p.a));
for(const kind of ['casier','etabli','scierie'] as const)for(const order of ['fermee-meuble','ouverte-meuble','meuble-porte'] as const)test(`réserve du battant exact : ${kind}, ${order}`,()=>{
 const s=base();assert.ok(crosses(kind,target));
 if(order==='meuble-porte'){
  assert.ok(w.place(s,kind,target,0).ok);const raw=w.serialize(s);assert.deepEqual(w.canPlace(s,'porte',door,0),refusal);assert.deepEqual(w.place(s,'porte',door,0),refusal);equivalent(s,raw);return;
 }
 assert.ok(w.place(s,'porte',door,0).ok);if(order==='ouverte-meuble'){approach(s);toggles(s);}
 const raw=w.serialize(s);assert.deepEqual(w.canPlace(s,kind,target,0),refusal);assert.deepEqual(w.place(s,kind,target,0),refusal);equivalent(s,raw);
});
test('battant et meuble tournés : vrai recouvrement local non autorisé',()=>{
 const s=base(),d={...door,a:Math.PI/2},q={x:-30.8,z:6.87,a:-Math.PI/2};assert.ok(crosses('casier',q,d));assert.ok(w.place(s,'porte',d,d.a).ok);const raw=w.serialize(s);
 assert.deepEqual(w.canPlace(s,'casier',q,q.a),refusal);assert.deepEqual(w.place(s,'casier',q,q.a),refusal);equivalent(s,raw);
});
test('contact positif de 1 mm refusé mais tangence exacte et sol/toit admis',()=>{
 const s=base();assert.ok(w.place(s,'porte',door,0).ok);const just={x:-33.777,z:6.8,a:0},edge={x:-33.778,z:6.8,a:0};
 assert.ok(crosses('casier',just));assert.ok(!crosses('casier',edge));const raw=w.serialize(s);assert.deepEqual(w.canPlace(s,'casier',just,0),refusal);assert.deepEqual(w.place(s,'casier',just,0),refusal);equivalent(s,raw);
 assert.ok(w.place(s,'casier',edge,0).ok);approach(s);toggles(s);toggles(s);
 for(const kind of ['toit','caillebotis'] as const){const s=base();s.atelier={...w.stock(s),bench2:true};assert.ok(w.place(s,'porte',door,0).ok);assert.ok(w.place(s,kind,{x:-33.1,z:6.2},0).ok);}
});
test('déplacement scierie : aperçu de nouvelle obstruction et plan périmé après pose porte',()=>{
 const s=base();assert.ok(w.place(s,'porte',door,0).ok);approach(s);assert.ok(w.place(s,'scierie',source,0).ok);const b=s.buildings.at(-1)!;const raw=w.serialize(s);
 const denied=w.previewBuildingMove(s,b.id,target,0,false);assert.equal(denied.ok,false);assert.equal(denied.why,refusal.why);assert.equal(denied.plan,undefined);equivalent(s,raw);
 const pre=base();for(let i=0;i<10;i++)w.step(pre,1/60,{x:0,z:-1});assert.ok(w.place(pre,'scierie',source,0).ok);const saw=pre.buildings.at(-1)!;
 const ticket=w.previewBuildingMove(pre,saw.id,target,0,false);assert.ok(ticket.ok&&ticket.plan);assert.ok(w.place(pre,'porte',door,0).ok);const before=w.serialize(pre);
 assert.deepEqual(w.commitBuildingMove(pre,ticket.plan!),refusal);equivalent(pre,before);
});
function legacy(name:string){const raw=readFileSync(new URL('./fixtures/porte-battant-'+name+'-legacy.v6.json',import.meta.url),'utf8'),s=w.restore(raw)!;assert.ok(s);equivalent(s,raw);return s;}
test('ancien casier payé dans le battant : v6 exact, fermer, rouvrir, retirer et démonter normalement',()=>{
 const s=legacy('casier'),d=s.buildings.find(o=>o.kind==='porte')!,c=s.buildings.find(o=>o.kind==='casier')!;assert.equal(d.doorOpen,true);assert.ok(crosses('casier',c,d));const raw=w.serialize(s);
 assert.ok(w.footActionReady(s,w.footInteraction(s)));toggles(s);assert.equal(d.doorOpen,undefined);toggles(s);equivalent(s,raw);
 const bag={...s.bag};assert.ok(w.transferCrate(s,c.id,'bois','deposit').ok);assert.ok(w.withdrawCrate(s,c.id).ok);assert.deepEqual(s.bag,bag);
 assert.ok(w.manage(s,c.id,'remove').ok);assert.deepEqual(s.bag,{...bag,bois:bag.bois+3,fibre:bag.fibre+1});const removed=w.serialize(s);assert.equal(w.manage(s,c.id,'remove').ok,false);equivalent(s,removed);toggles(s);toggles(s);
 for(let i=0;i<35;i++)w.step(s,1/60,{x:0,z:-1});assert.ok(s.player.z<door.z-.5);
});
test('ancienne scierie conflictuelle : pose ouverte restaurée, déplacement vers dégagement sans achat',()=>{
 const s=legacy('scierie'),d=s.buildings.find(o=>o.kind==='porte')!,b=s.buildings.find(o=>o.kind==='scierie')!;assert.equal(d.doorOpen,true);assert.ok(crosses('scierie',b,d));const bag={...s.bag},serial=s.serial;toggles(s);toggles(s);
 const result=w.previewBuildingMove(s,b.id,source,source.a,false);assert.ok(result.ok&&result.plan);assert.ok(w.commitBuildingMove(s,result.plan!).ok);assert.equal(b.x,source.x);assert.equal(b.z,source.z);assert.equal(b.id,result.plan!.id);assert.deepEqual(s.bag,bag);assert.equal(s.serial,serial);assert.equal(crosses('scierie',b,d),false);equivalent(s,w.serialize(s));
});
