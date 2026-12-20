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
  assert.equal(w.write(m,'B',valid),true);assert.equal(m.getItem(key+'-backup'),'A');
  assert.equal(w.write(m,'C',valid),true);assert.equal(m.getItem(key+'-backup'),'B');
  m.setItem(key+'-backup','autre');assert.equal(w.write(m,'D',valid),false);
  assert.deepEqual(slotBytes(m,key),{raw:'C',backup:'autre'});
});
test('un carnet supprimé ou rempli ailleurs ne peut pas être recréé par une sauvegarde tardive',()=>{
  const m=memory(),w=slotWriter('1',emptySlot()),ok=()=>true;
  assert.equal(w.write(m,'A',ok),true);m.removeItem('1');
  assert.equal(w.write(m,'B',ok),false);assert.equal(m.getItem('1'),null);
  const x=slotWriter('2',emptySlot());m.setItem('2','tiers');
  assert.equal(x.write(m,'copie',ok),false);assert.equal(m.getItem('2'),'tiers');
});
