import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Group } from 'three';
import { createStrictHeroSlot } from '../src/hero-strict-slot.ts';
const wait=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
test('hero strict : seul le modèle acquis est attaché, transport en attente interdit la reprise',async()=>{
 const carrier=new Group();let finish!:(v:Group)=>void;
 const source=new Promise<Group>(r=>finish=r);
 const slot=createStrictHeroSlot(carrier,()=>source,()=>{},1000);
 const loading=slot.request();assert.equal(slot.status(),'chargement');assert.equal(slot.ready(),false);assert.equal(carrier.children.length,0);
 const model=new Group();finish(model);await loading;
 assert.equal(slot.status(),'blender');assert.equal(slot.ready(),true);assert.deepEqual(carrier.children,[model]);
});
test('hero strict : panne tardive disposée, retry distinct, aucun proxy ni montage périmé',async()=>{
 const carrier=new Group(), first=new Group(), second=new Group();const attempts:number[]=[],disposed:Group[]=[];let finish!:(v:Group)=>void;
 const slot=createStrictHeroSlot(carrier,n=>{attempts.push(n);return n===1?new Promise<Group>(r=>finish=r):Promise.resolve(second);},m=>disposed.push(m),10);
 await slot.request();assert.equal(slot.status(),'indisponible');assert.equal(slot.ready(),false);assert.equal(carrier.children.length,0);
 await slot.request();assert.deepEqual(attempts,[1]);await slot.request(true);assert.deepEqual(attempts,[1,2]);assert.equal(slot.ready(),true);
 finish(first);await wait(1);assert.deepEqual(disposed,[first]);assert.deepEqual(carrier.children,[second]);
 slot.dispose();assert.equal(slot.ready(),false);assert.deepEqual(carrier.children,[]);assert.deepEqual(disposed,[first,second]);
});
