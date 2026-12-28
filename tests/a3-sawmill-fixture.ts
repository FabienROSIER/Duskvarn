import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {marcher,avancer} from './premiere-nuit-fixture.ts';
/** Real newWorld, paid axe, actual native movements, resource-node harvests,
 * paid structures and storage. No bag/gear/pose/clock assignment or generated
 * funds; only the resulting honest bytes are loaded by compiled-main test. */
export function paidCamp(closed:boolean){
 const s=W.newWorld(118),ledger:Record<string,number>={bois:0,pierre:0,fibre:0,baies:0};
 const rec=(id:string,n=Infinity)=>{const node=s.nodes.find(v=>v.id===id)!;assert.ok(node);marcher(s,node,2.1);let i=0;while(node.left&&i++<n){assert.equal(W.reach(s)?.id,id);const before=s.bag[node.kind],left=node.left;let r=W.gather(s);if(!r.ok){avancer(s,5);r=W.gather(s);}assert.ok(r.ok,r.why);const gain=s.bag[node.kind]-before;assert.ok(gain>0&&left-node.left===gain);ledger[node.kind]+=gain;avancer(s,.1);assert.equal(s.died,0);}};
 rec('start-0');rec('start-3');rec('start-6',1);assert.ok(W.craft(s).ok);rec('start-6');rec('start-1');rec('start-4');rec('start-5');rec('start-2');rec('wild-35');rec('wild-50');rec('wild-52');
 assert.deepEqual(ledger,{bois:25,pierre:8,fibre:10,baies:0});assert.deepEqual(s.bag,{bois:23,pierre:6,fibre:9,baies:0});
 marcher(s,{x:-9,z:19.8},.1);
 for(const [kind,x,z,a] of [['scierie',-7.5,20,3*Math.PI/2],['casier',-9,17,0],['etabli',-10.5,20,3*Math.PI/2],...(closed?[['porte',-9,18.5,0]]:[])] as [W.Build,number,number,number][]){const r=W.place(s,kind,{x,z},a);assert.ok(r.ok,r.why);if(kind==='casier')assert.ok(W.transferCrate(s,s.buildings.at(-1)!.id,'bois','deposit',closed?4:5).ok);}
 const [saw,box,bench,door]=s.buildings;assert.equal(s.died,0);assert.equal(saw.id,'pose-1');assert.equal(box.id,'pose-2');assert.equal(bench.id,'pose-3');assert.equal(s.bag.bois,closed?1:4);assert.equal(box.crate?.bois,closed?4:5);assert.equal(W.stock(s).planche,0);
 if(closed){assert.equal(door.kind,'porte');assert.equal(!!door.doorOpen,false);}
 else{assert.ok(W.manage(s,saw.id,'sciage').ok);assert.equal(s.bag.bois,1);for(let i=0;i<180;i++)W.step(s,.25,{x:0,z:0});assert.equal(W.production(saw,s.t)?.remaining,0);assert.equal(s.died,0);}
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);
 return {s,saw,box,door,raw,ledger};
}
