import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

// Standalone explicit proof, never part of default native inventory.
// Run only after GREEN has generated real bytes via II_PROOF_OUTPUT.
// Prior root must be a separate genuine extracted 63eb7ed tree; no mock reader.
const root=process.env.II_PRIOR_ROOT,proof=process.env.II_PROOF_OUTPUT;
assert.ok(root&&proof,'provide prior exact checkout and generated proof directory');
const sha=(p:string)=>createHash('sha1').update(Buffer.concat([
 Buffer.from('blob '+readFileSync(p).length+'\0'),readFileSync(p)
])).digest('hex');
const expected={
 'src/world.ts':'5859a0121bd94f5b4ac48671f0a3c95a322c4dbe',
 'src/carnets-accueil.ts':'62873c7f80d5341a1325b01fef6722c926c53448',
 'src/cloches-session.ts':'c8a9441243a8d51dcbe904f1b5045f255e8da818'
};
for(const [path,hash] of Object.entries(expected))assert.equal(sha(join(root,path)),hash,'genuine previous source '+path);
const load=(p:string)=>import(pathToFileURL(resolve(root,p)).href);
const previousWorld=await load('src/world.ts'),previousCloches=await load('src/cloches-session.ts'),previousCarnet=await load('src/carnets-accueil.ts');
for(const version of [6,7,8,9])test('ancien lecteur I réel refuse II v'+version+' et conserve les deux copies',()=>{
 const fresh=readFileSync(join(proof,'v'+version+'-ii.json'),'utf8'),old=readFileSync(join(proof,'v'+version+'-old.json'),'utf8');
 const doc=JSON.parse(fresh);assert.equal(doc.version,version);assert.ok(doc.requires.includes('construction-window-shutters.v1'));
 assert.ok(previousCloches.readClochesSession(old),'positive previous reader for historical control');
 assert.equal(previousCloches.futureClochesSession(fresh),true);assert.equal(previousCloches.readClochesSession(fresh),null);
 assert.equal(previousWorld.futureCarnet(fresh),true);assert.equal(previousWorld.restore(fresh),null);
 const key='duskvarn-v1-1';
 for(const [primary,backup] of [[fresh,old],[old,fresh]]){
  const mem=new Map([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
   getItem:(k:string)=>mem.get(k)??null,
   setItem:(k:string,v:string)=>{mem.set(k,v);},removeItem:(k:string)=>{mem.delete(k);}
  }});
  try{
   for(const opts of [{},{guardedEntry:true,modelReady:true}]){
    const entry=previousCarnet.readCarnet('1',true,opts);
    assert.equal(entry.future,true);assert.equal(entry.state,null);assert.equal(entry.session,null);assert.equal(entry.selectedRaw,null);
    assert.equal(entry.canRotate(fresh),false);assert.equal(entry.canRotate(old),false);
    assert.equal(mem.get(key),primary);assert.equal(mem.get(key+'-backup'),backup);
   }
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});
