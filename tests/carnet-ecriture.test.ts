import test from 'node:test';
import assert from 'node:assert/strict';
import {emptySlot,slotBytes,slotWriter} from '../src/carnet-ecriture.ts';
function memory(){
  const m=new Map<string,string>();
  return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);},removeItem:(k:string)=>m.delete(k)};
}
test('écriture conditionnée aux deux copies lues : reprise du secours et alternance normale',()=>{
  const m=memory(),key='1';
  m.setItem(key,'illisible');m.setItem(key+'-backup','A');
  const w=slotWriter(key,slotBytes(m,key)),valid=(s:string)=>s!=='illisible';
  assert.equal(w.write(m,'B',valid,valid),true);assert.equal(m.getItem(key+'-backup'),'A');
  assert.equal(w.write(m,'C',valid,valid),true);assert.equal(m.getItem(key+'-backup'),'B');
  m.setItem(key+'-backup','autre');assert.equal(w.write(m,'D',valid,valid),false);
  assert.deepEqual(slotBytes(m,key),{raw:'C',backup:'autre'});
});
test('un carnet supprimé ou rempli ailleurs ne peut pas être recréé par une sauvegarde tardive',()=>{
  const m=memory(),w=slotWriter('1',emptySlot()),ok=()=>true;
  assert.equal(w.write(m,'A',ok,ok),true);m.removeItem('1');
  assert.equal(w.write(m,'B',ok,ok),false);assert.equal(m.getItem('1'),null);
  const x=slotWriter('2',emptySlot());m.setItem('2','tiers');
  assert.equal(x.write(m,'copie',ok,ok),false);assert.equal(m.getItem('2'),'tiers');
});
test('ack explicite, copies exactes détachées et aucun accès en écriture du getter',()=>{
  const key='1',m=memory();m.setItem(key,'A');m.setItem(key+'-backup','secours');
  const w=slotWriter(key,slotBytes(m,key)),valid=()=>true;
  assert.equal(typeof w.acknowledged,'function','getter ACK requis');
  assert.equal(w.acknowledged(m),null); // a mounted observation is not a writer acknowledgement
  assert.equal(w.write(m,'A',valid,valid),true); // identical primary still acknowledges the exact pair
  let writes=0;const readOnly={getItem:m.getItem,setItem:()=>{writes++;throw Error('getter read-only');}};
  const first=w.acknowledged(readOnly)!;assert.deepEqual(first,{raw:'A',backup:'secours'});
  first.raw='mutated';first.backup=null;
  assert.deepEqual(w.acknowledged(readOnly),{raw:'A',backup:'secours'});
  assert.equal(w.write(m,'B',valid,valid),true);assert.deepEqual(w.acknowledged(readOnly),{raw:'B',backup:'A'});
  assert.equal(writes,0);assert.deepEqual(slotBytes(m,key),{raw:'B',backup:'A'});
});
test('ACK absent avant première écriture, puis refusé si paire changée ou lecture inaccessible',()=>{
  const key='2',m=memory(),w=slotWriter(key,emptySlot()),valid=()=>true;
  assert.equal(typeof w.acknowledged,'function','getter ACK requis');
  assert.equal(w.acknowledged(m),null);assert.equal(w.write(m,'A',valid,valid),true);
  assert.deepEqual(w.acknowledged(m),{raw:'A',backup:null});
  assert.equal(w.acknowledged({getItem(){throw Error('storage blocked');}}),null);
  m.setItem(key+'-backup','tiers');assert.equal(w.acknowledged(m),null);
  assert.equal(w.write(m,'B',valid,valid),false);assert.equal(w.acknowledged(m),null);
  m.removeItem(key+'-backup');assert.equal(w.acknowledged(m),null); // sticky stale writer remains stale
  assert.deepEqual(slotBytes(m,key),{raw:'A',backup:null});
});
test('aucun nouvel ACK après écriture échouée, même si ancien snapshot est encore présent',()=>{
  const key='3',m=memory(),w=slotWriter(key,emptySlot()),valid=()=>true;
  assert.equal(typeof w.acknowledged,'function','getter ACK requis');
  assert.equal(w.write(m,'A',valid,valid),true);assert.deepEqual(w.acknowledged(m),{raw:'A',backup:null});
  assert.throws(()=>w.write({getItem:m.getItem,setItem(){throw Error('quota');}},'B',valid,valid),/quota/);
  assert.equal(w.acknowledged(m),null);assert.deepEqual(slotBytes(m,key),{raw:'A',backup:null});
  assert.equal(w.write(m,'A',valid,valid),true);assert.deepEqual(w.acknowledged(m),{raw:'A',backup:null});
  assert.throws(()=>w.write({getItem:m.getItem,setItem(k,v){if(k===key)throw Error('primary quota');m.setItem(k,v);}},'B',valid,valid),/primary quota/);
  assert.equal(w.acknowledged(m),null);assert.deepEqual(slotBytes(m,key),{raw:'A',backup:'A'});
});
test('secours protégé: le getter ne prétend pas avoir tourné ou validé les octets anciens',()=>{
  const key='1',m=memory();m.setItem(key,'ancien');m.setItem(key+'-backup','protégé');
  const w=slotWriter(key,slotBytes(m,key));let validCalls=0;
  const protectedRotation=()=>{validCalls++;return false;};
  assert.equal(typeof w.acknowledged,'function','getter ACK requis');
  assert.equal(w.acknowledged(m),null);
  assert.equal(w.write(m,'reprise',protectedRotation,raw=>raw==='reprise'),true);const before=slotBytes(m,key);
  assert.deepEqual(w.acknowledged(m),{raw:'reprise',backup:'protégé'});
  assert.deepEqual(slotBytes(m,key),before);assert.equal(validCalls,1);
});
