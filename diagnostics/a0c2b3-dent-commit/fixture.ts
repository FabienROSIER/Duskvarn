// Diagnostic-only browser rig. Uses actual native trajectory, real Three
// objects and GLB loaders, real source Storage and browser Web Locks/IDB.
// This does not claim a GPU draw or mounted gameplay runtime.
import * as T from 'three';
import fixtures from '../../experiments/dent-render-lab/fixtures.json';
import {createCanonicalLabReader,type CanonicalLabAssetKey} from '../../src/canonical-lab-assets.ts';
import {makeBlenderHero} from '../../src/heros-blender.ts';
import {makeCanot} from '../../src/canot-blender.ts';
import {createCanonicalAlpineHost} from '../../src/canonical-alpine-host.ts';
import {createIdentifiedDentPreparation} from '../../src/adventure-dent-preparation.ts';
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
const files={hero:'naufrage.glb',boat:'canot.glb',axe:'hache.glb',upgrades:'heros-lisibilite-v2.glb',pic:'pic-carrier.glb',cape:'cape-doublee.glb'} as const;
const urls=Object.fromEntries(Object.entries(files).map(([k,v])=>[k,location.origin+'/src/assets/'+v])) as Record<CanonicalLabAssetKey,string>;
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
 let gate:any;const subject={mode:'identified' as const,slotId:'1',address,identity:identityOf(source),session:source,writer,lease,claim};let resumes=0,stops=0;
 gate=createIdentifiedOrdinaryGate({subject:()=>subject,profile:'production',j6Enabled:false,entryOptions:()=>({}),mayFreeze:()=>true,pause:()=>{stops++;},checkpoint:permit=>gate.write(gate.host.current(),permit),resume:()=>{resumes++;}});const owner=need(gate.host.current(),'actual current');
 const t=source.world.t;stepExpeditionSession(expeditionSession(source),.1,{steer:0,throttle:0});need(source.world.t>t&&nativeDentPassage(expeditionSession(source)),'true unsaved source advance');
 const reader=createCanonicalLabReader({urls,timeout:12000}),scene=new T.Scene(),actorCarrier=new T.Group(),boatGroup=new T.Group();scene.add(actorCarrier,boatGroup);
 const hero=await makeBlenderHero(urls.hero,()=>0,()=>{},()=>{},reader);actorCarrier.add(hero.scene);const boat=await makeCanot(urls.boat,reader);
 const boatMeshes={hull:new T.Mesh(),port:new T.Mesh(),starboard:new T.Mesh()};for(const k of ['hull','port','starboard'] as const){const m=boatMeshes[k];m.geometry.dispose();(m.material as T.Material).dispose();m.geometry=boat.parts[k].geometry;m.material=boat.parts[k].material;boatGroup.add(m);}
 const host=createCanonicalAlpineHost({reader,scene,actorCarrier,boatGroup,boatMeshes,hero:()=>hero,boat:()=>boat,requestModels:()=>{},draw:()=>{throw Error('diagnostic must not mount runtime');},disposeDisplay:()=>{}},{timeout:12000});
 const coord=createIdentifiedDentPreparation(gate,dentRepo,massifRepo,host,{urls:{dent:location.origin+'/art/dent-blanche/dent-blanche.glb'},timeout:12000});const offer=need(coord.offer(),'actual offer');const p=await offer.confirm(true);if(p.kind!=='prepared')throw Error('actual preparation refused: '+p.reason);
 const ack=writer.acknowledged(localStorage);need(ack?.raw&&writer.ackGeneration()===1,'actual source ACK');
 return {dentRepo,massifRepo,owner,claim,lease,p,ack,address,source,counts:()=>({resumes,stops}),commit:()=>dentRepo.deriveOrdinary(p.ticket,p.prepared),async close(){await offer.cancel();host.dispose();hero.disposeTools();reader.dispose(hero.scene);boat.dispose();scene.clear();lease.retire();need(await lease.releaseAfterRetire(),'actual lock release');},sameSource:()=>localStorage.getItem(address.primary)===ack.raw&&localStorage.getItem(address.backup)===ack.backup&&localStorage.getItem('duskvarn-v1-1')==='historical-raw'&&localStorage.getItem('duskvarn-v1-1-backup')==='historical-backup'};
}
export function physicalRows(name:string):Promise<any[]>{return new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};});}
export function seedDatabase(name:string,rows:any[]=[]):Promise<void>{return new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite'),s=t.objectStore('carnets');for(const row of rows)s.add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});}
export async function hasDb(name:string){return (await indexedDB.databases()).some(x=>x.name===name);}
export {sameIdentifiedPair};
