/** Independent exact .129 reader check. Pass its extracted source root as argv[2]. */
import assert from 'node:assert/strict';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import * as W from '../../../src/world.ts';
import {mixedCoveredCamp} from '../../../tests/auvent-debit-fixture.ts';
import {readExpeditionSave,saveExpedition,deriveDentCopy,readNativeDentSave} from '../../../src/expedition-save.ts';
import {stepExpeditionSession} from '../../../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession,readClochesSession} from '../../../src/cloches-session.ts';
import {nativeDentPassage} from '../../../src/expedition-dent.ts';
import {dentIsland} from '../../../src/dent-terrain.ts';
const root=process.argv[2];if(!root)throw Error('Exact independent .129 source tree required.');
const old=await import(pathToFileURL(resolve(root,'src/cloches-session.ts'))),oldSlots=await import(pathToFileURL(resolve(root,'src/carnets-accueil.ts')));
const fixture=JSON.parse(readFileSync(new URL('../../../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
const tokens=[W.CONSTRUCTION_ANGLE_CAPABILITY,W.CONSTRUCTION_FLOOR_CAPABILITY,W.CONSTRUCTION_CANOPY_CAPABILITY,W.CONSTRUCTION_J2_CAPABILITY,W.CONSTRUCTION_J3_CAPABILITY,W.CANOPY_SAWING_CAPABILITY];
const sha=s=>createHash('sha256').update(s).digest('hex');
for(const [version,file] of [[6,null],[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const x=readExpeditionSave(fixture.backup);assert.equal(x.kind,'legacy');const session=x.session.cloches,w=session.world;
 const {s:paid}=mixedCoveredCamp(W);assert.equal(paid.seed,w.seed);for(const field of ['buildings','j2','serial','atelier','bag','axe'])w[field]=paid[field];
 if(file){const prior=readClochesSession(readFileSync(new URL('../../../tests/fixtures/'+file,import.meta.url),'utf8'));session.seen=prior.seen;session.arpentage=prior.arpentage;session.ferrage=prior.ferrage;}
 const pre=saveExpedition(x.session);assert.deepEqual(JSON.parse(pre).requires.slice(-6),tokens);assert.equal(old.saveClochesSession(old.readClochesSession(pre)),pre);
 const dock=w.chart.docks.shoal,d=dentIsland(w.seed);
 for(let i=0;i<1200;i++){const p=w.player,L=W.dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(x.session,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 assert.ok(interactClochesSession(session).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(session),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(x.session,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
 }
 assert.ok(nativeDentPassage(x.session));const atGate=saveExpedition(x.session);assert.equal(JSON.parse(atGate).version,version);assert.equal(old.saveClochesSession(old.readClochesSession(atGate)),atGate);
 const copy=deriveDentCopy(atGate,true);assert.ok(copy.ok);const raw=saveExpedition(copy.session);assert.equal(JSON.parse(raw).prior,atGate);assert.equal(old.readClochesSession(raw),null);assert.equal(old.futureClochesSession(raw),true);assert.equal(readNativeDentSave(raw).kind,'composite');
 const priorGlobal=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let writes=0,orders=0;
 try{for(const id of ['1','2','3'])for(const [primary,backup] of [[raw,atGate],[atGate,raw],[raw,raw]]){
  const key=oldSlots.saveKey(id),data=new Map([[key,primary],[key+'-backup',backup]]),before=[...data];
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem(){writes++;throw Error('old reader wrote');}}});
  const result=oldSlots.readCarnet(id,true);assert.ok(result.future);assert.equal(result.state,null);assert.equal(result.canRotate(atGate),false);assert.deepEqual([...data],before);orders++;
 }}finally{if(priorGlobal)Object.defineProperty(globalThis,'localStorage',priorGlobal);else Reflect.deleteProperty(globalThis,'localStorage');}
 assert.equal(writes,0);console.log(JSON.stringify({version,legacyExact:sha(atGate),copied:sha(raw),constructionTokens:tokens,oldReaderOrders:orders,writes}));
}
