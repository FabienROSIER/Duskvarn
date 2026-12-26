import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const source=(p:string)=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('actual J6 UI frame waits one real promise, keeps paid confirmation pending and cannot close a new owner after stale ACK',async()=>{
 const raw=source('construction-j6-live-app.ts'),start=raw.indexOf('if(pendingSave&&!saveInFlight&&p.controller()?.paidDrawn(p.state()))'),end=raw.indexOf('\n  // Revoking any quote',start);assert.ok(start>0&&end>start);
 // Extract the production frame branch as other main UI seams do; inject only
 // a controlled acknowledgement transport, not a save implementation.
 const create=new Function('p','observer',`let pendingSave=true,saveInFlight=false,owner=p.state(),scope=p.scope(),notice='';const close=reason=>observer.push(reason),refresh=()=>observer.push(notice);return {frame(){${raw.slice(start,end).replace('(ok:boolean)','(ok)')}},state(){return {pendingSave,saveInFlight,notice}}};`);
 let paidDrawn=false,calls=0,resolve!:(ok:boolean)=>void;let owner={},scope={};const log:string[]=[],p={state:()=>owner,scope:()=>scope,controller:()=>({paidDrawn:()=>paidDrawn}),save:()=>{calls++;return new Promise<boolean>(r=>resolve=r);}},a=create(p,log);
 a.frame();assert.equal(calls,0);paidDrawn=true;a.frame();a.frame();assert.equal(calls,1);assert.deepEqual(a.state(),{pendingSave:true,saveInFlight:true,notice:''});assert.deepEqual(log,[]);resolve(true);await Promise.resolve();assert.deepEqual(log,['paid']);assert.equal(a.state().pendingSave,false);
 const refused=create(p,log);refused.frame();assert.equal(calls,2);resolve(false);await Promise.resolve();assert.match(refused.state().notice,/Carnet non enregistré/);assert.equal(log.filter(v=>v==='paid').length,1);
 const stale=create(p,log);stale.frame();assert.equal(calls,3);owner={};scope={};resolve(true);await Promise.resolve();assert.equal(log.filter(v=>v==='paid').length,1);assert.equal(stale.state().pendingSave,false);
});
test('union app accepts only dynamic authenticated codec, and repo read/clone/borrow use that same provider',()=>{
 const m=source('main.ts'),a=source('alpine-app.ts'),d=source('expedition-dent-admission.ts'),m2=source('expedition-massif-adoption.ts'),b=source('expedition-ordinary-borrow.ts'),s=source('expedition-ordinary-checkpoint.ts');
 assert.match(m,/const admittedJ6Codec=.*authenticated\(\)===true\?j6Codec\(\):\{\}/);assert.match(m,/codec:admittedJ6Codec,ordinaryEntryOptions:windowEntryOptions/);assert.match(m,/const ack=lease\.save\(\);borrowedAck\?\.\(ack\)/);assert.match(m,/const immediate=save\(true,undefined,job=>\{ack=job;\}\);return ack\?\?immediate/);
 assert.match(a,/makeDentLabRepository\(createDentLabIndexedDriver\(\),codec\)/);assert.match(a,/makeMassifChantierLabRepository\(createMassifChantierLabIndexedDriver\(\),codec\)/);assert.match(a,/createCanonicalDentResume\(dentRepo,host,\{codec\}\)/);assert.match(a,/createMassifTargetAdoption\(massifRepo,host,\{codec\}\)/);
 assert.match(d,/readNativeDentSave\(sourceRaw,expeditionCodecFor\(session\)\)/);assert.match(m2,/readNativeMassifChantierSave\(sourceRaw,expeditionCodecFor\(owner.session\)\)/);assert.match(b,/readDentLabCopies\(row,expeditionCodecFor\(session\)\):readMassifChantierLabCopies\(row,expeditionCodecFor\(session\)\)/);assert.match(s,/expeditionCodecCurrent\(codec,saveClochesSession\(owner.session\)\)/);
});
