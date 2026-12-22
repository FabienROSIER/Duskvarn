import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {clochesSession} from '../src/cloches-session.ts';
import {moulinSession,saveMoulinSession} from '../src/lab-moulin-relais.ts';
import {newWorld,stock,serialize} from '../src/world.ts';
import * as app from '../src/lab-moulin-app.ts';

test('le laboratoire choisit des clés totalement séparées et son ouverture ne convertit pas un carnet',()=>{
 const old=serialize(newWorld(42));
 assert.equal(app.isMoulinLab(new URLSearchParams('lab=moulin')),true);
 assert.equal(app.isMoulinLab(new URLSearchParams('lab=moulin&lab=moulin')),false);
 assert.equal(app.moulinSlot('2'),'duskvarn-lab120-moulin-2');
 assert.equal(saveMoulinSession(app.readMoulinCopy(old)!),old);
});
test('le diagnostic distingue vent, ombre, obstacle, vide et plein sans inventer de production',()=>{
 for(const [status,shade,expected] of [
  ['sans-vent',0,'Rotor à l’ombre du relief.'],['sans-vent',1,'Vent insuffisant.'],
  ['liaison-bloquee',1,'Un obstacle coupe la liaison au casier.'],
  ['source-vide',1,'Moins de 3 bois dans le casier lié.'],['rack-plein',1,'Rack plein : retire des planches.']
 ] as const)assert.equal(app.moulinStatusText(status,shade),expected);
});
test('le plan et les recettes ne supposent ni ouvrage distant ni stock dans le sac',()=>{
 const w=newWorld(42), m=moulinSession(clochesSession(w)), raw=serialize(w);
 assert.equal(app.inspectMoulinInstall(m,'absent').candidates.length,0);
 assert.equal(app.maxMoulinCharge(m),0);
 assert.equal(app.rackRecipe(m,'pic'),null);
 assert.equal(stock(w).planche,0);
 assert.equal(serialize(w),raw);
});

test('un lecteur LAB protège le carnet ordinaire et préfère une copie LAB120 plus riche',async()=>{
 const {readCarnet,saveKey}=await import('../src/carnets-accueil.ts');
 const old=serialize(newWorld(42)),next=moulinSession(clochesSession(newWorld(42)));
 next.activated=true;
 const upgraded=saveMoulinSession(next),key=app.moulinSlot('1');
 const values=new Map([[saveKey('1'),old],[saveKey('2'),upgraded],[key,old],[key+'-backup',upgraded]]);
 const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>values.get(k)??null}});
 try{
  assert.equal(readCarnet('1',true).selectedRaw,old);
  assert.equal(readCarnet('1',true,true).selectedRaw,upgraded);
  assert.equal(readCarnet('1',true,true).canRotate(old),false);
  assert.equal(readCarnet('2',true).future,true);
  assert.equal(readCarnet('2',true,true).state,null);
  assert.equal(values.get(saveKey('1')),old);
 }finally{if(before)Object.defineProperty(globalThis,'localStorage',before);else Reflect.deleteProperty(globalThis,'localStorage');}
});
