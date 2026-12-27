// Diagnostic only. Real native trajectory and makeRenderer WebGL draw, actual
// GLBs, browser Storage/Web Locks/IDB; not an exposed game UI.
import {makeRenderer} from '../../src/render.ts';
import fixtures from '../../experiments/dent-render-lab/fixtures.json';
import {createIdentifiedDentPreparation,mountPreparedIdentifiedDent,inspectMountedIdentifiedDent,createIdentifiedDentResume} from '../../src/adventure-dent-preparation.ts';
import {createIdentifiedPairDriver,makeIdentifiedDentRepository,makeIdentifiedMassifRepository,sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
import {createAdventureOwnership} from '../../src/adventure-ownership.ts';
import {slotAddress,catalogueDatabase} from '../../src/adventure-storage.ts';
import {encodeIdentityEnvelope,stageIdFor} from '../../src/adventure-identity.ts';
import {identityOf,readIdentifiedClochesSession} from '../../src/adventure-codec.ts';
import {createIdentifiedSlotWriter,createIdentifiedOrdinaryGate} from '../../src/identified-ordinary-writer.ts';
import {readClochesSession,saveClochesSession,interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../../src/expedition-session.ts';
import {nativeDentPassage} from '../../src/expedition-dent.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {dist} from '../../src/world.ts';
const need=(v:any,message:string)=>{if(!v)throw Error(message);return v;};
export const DENT=catalogueDatabase('identified','dent','production')!,MASSIF=catalogueDatabase('identified','massif','production')!,LEGACY=catalogueDatabase('legacy','dent','production')!;
const seed=42,initial=fixtures.find(x=>x.seed===seed)!.backup;
let gatePayload:string|undefined;
function actualNorthGate(){if(gatePayload)return gatePayload;const c=need(readClochesSession(initial),'legacy fixture'),s=expeditionSession(c),w=c.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}need(interactClochesSession(c).ok,'actual depart');
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}need(reached,'actual native sailing target');}
 need(nativeDentPassage(s),'actual north gate');gatePayload=saveClochesSession(c);return gatePayload;
}
export async function makeFixture(uuid:string,ms=12000){
 const dentRepo=makeIdentifiedDentRepository(createIdentifiedPairDriver(indexedDB,'production','dent',ms)),massifRepo=makeIdentifiedMassifRepository(createIdentifiedPairDriver(indexedDB,'production','massif',ms));
 const identity={adventureId:uuid,stage:'ordinary' as const,stageId:stageIdFor(uuid,'ordinary'),parent:null},address=slotAddress('identified','production','1')!,raw=encodeIdentityEnvelope(identity,actualNorthGate()),backup=encodeIdentityEnvelope(identity,initial);
 localStorage.setItem(address.primary,raw);localStorage.setItem(address.backup,backup);localStorage.setItem('duskvarn-v1-1','historical-raw');localStorage.setItem('duskvarn-v1-1-backup','historical-backup');
 const source=need(readIdentifiedClochesSession(raw),'native identified source'),writer=need(createIdentifiedSlotWriter(address,{raw,backup},localStorage,source),'actual writer');
 const ownership=createAdventureOwnership(),lease=need(await ownership.acquire(uuid,'1'),'actual Web Lock'),claim=need(lease.claim(identity.stageId,source,writer),'actual stage claim');
 let gate:any;const subject={mode:'identified' as const,slotId:'1',address,identity:identityOf(source),session:source,writer,lease,claim};let resumes=0,stops=0,sourceHooks=0;let forbidSource=false;
 gate=createIdentifiedOrdinaryGate({subject:()=>{if(forbidSource){sourceHooks++;throw Error('retired ordinary subject');}return subject;},profile:'production',j6Enabled:false,entryOptions:()=>{if(forbidSource){sourceHooks++;throw Error('retired ordinary entry');}return {};},mayFreeze:()=>true,pause:()=>{stops++;},checkpoint:permit=>gate.write(gate.host.current(),permit),resume:()=>{resumes++;}});const owner=need(gate.host.current(),'actual current');
 const t=source.world.t;stepExpeditionSession(expeditionSession(source),.1,{steer:0,throttle:0});need(source.world.t>t&&nativeDentPassage(expeditionSession(source)),'true unsaved source advance');
 const canvas=document.querySelector('canvas')!,renderer=makeRenderer(canvas,{alpineLab:true}),host=need(await renderer.labAlpineHost?.(),'actual renderer alpine host'),scene=host.scene;
 const coord=createIdentifiedDentPreparation(gate,dentRepo,massifRepo,host,{ordinaryEntryOptions:()=>{if(forbidSource){sourceHooks++;throw Error('retired ordinary options');}return {};},urls:{dent:location.origin+'/art/dent-blanche/dent-blanche.glb'},timeout:12000});const offer=need(coord.offer(),'actual offer');const p=await offer.confirm(true);if(p.kind!=='prepared')throw Error('actual preparation refused: '+p.reason);
 const ack=writer.acknowledged(localStorage);need(ack?.raw&&writer.ackGeneration()===1,'actual source ACK');
 let mounted:any;
 return {dentRepo,massifRepo,owner,claim,lease,p,ack,address,source,scene,host,canvas,renderer,gate,counts:()=>({resumes,stops,sourceHooks}),forbidOldSource(){forbidSource=true;},commit:()=>dentRepo.deriveOrdinary(p.ticket,p.prepared),async mount(result:any,ticket=p.ticket,prepared=p.prepared){const r=await mountPreparedIdentifiedDent(result,ticket,prepared);if(r.kind==='mounted')mounted=r.owner;return r;},async close(){await mounted?.abandon();await offer.cancel();renderer.dispose();lease.retire();need(await lease.releaseAfterRetire(),'actual lock release');},sameSource:()=>localStorage.getItem(address.primary)===ack.raw&&localStorage.getItem(address.backup)===ack.backup&&localStorage.getItem('duskvarn-v1-1')==='historical-raw'&&localStorage.getItem('duskvarn-v1-1-backup')==='historical-backup'};

}
export function physicalRows(name:string):Promise<any[]>{return new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};});}
export function seedDatabase(name:string,rows:any[]=[]):Promise<void>{return new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite'),s=t.objectStore('carnets');for(const row of rows)s.add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});}
export async function hasDb(name:string){return (await indexedDB.databases()).some(x=>x.name===name);}
export {sameIdentifiedPair};

export {createAdventureOwnership,inspectMountedIdentifiedDent};

/** Actual ordinary preparation, true genesis receipt and first GPU mount;
 * owner operations below are the product's genuine post-presentation API. */
export async function makeMounted(uuid:string,ms=5000){
 const f=await makeFixture(uuid,ms);
 try{const commit=await f.commit();if(commit.kind!=='committed')throw Error('genesis '+JSON.stringify(commit));const r=await f.mount(commit);if(r.kind!=='mounted')throw Error('mount '+JSON.stringify(r));f.forbidOldSource();return {...f,m:r.owner};}
 catch(e){await f.close();throw e;}
}
export function advance(f:Awaited<ReturnType<typeof makeMounted>>){
 const before=f.m.session.cloches.world.t,start=performance.now(),observer=new MutationObserver(()=>{});
 observer.observe(f.canvas,{attributes:true,attributeFilter:['data-alpine-frame','data-alpine-pose']});
 try{
  const stepped=f.m.step(.1,{throttle:0,steer:0}),drawWrites=observer.takeRecords().length,ms=performance.now()-start;
  if(!stepped||f.m.session.cloches.world.t<=before||f.canvas.dataset.alpineFrame!=='dent'||f.renderer.stats().drawCalls<1||drawWrites<1||!f.m.current())throw Error('actual native step / GPU draw failed '+JSON.stringify({stepped,before,after:f.m.session.cloches.world.t,drawWrites,ms}));
  return {ms,drawWrites,drawCalls:f.renderer.stats().drawCalls};
 }finally{observer.disconnect();}
}
export function resumeTitle(f:Awaited<ReturnType<typeof makeMounted>>){return createIdentifiedDentResume(f.dentRepo,f.massifRepo,f.host,{urls:{dent:location.origin+'/art/dent-blanche/dent-blanche.glb'},timeout:12000});}
