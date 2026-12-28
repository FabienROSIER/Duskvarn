/** Native true north-gate traversal and actual canonical model rig. Test-only
 * mechanical Storage boundary; both repos are injected genuine issued repos. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import fixtures from '../experiments/dent-render-lab/fixtures.json' with {type:'json'};
import manifest from '../src/alpine-assets.contract.json' with {type:'json'};
import {encodeIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {identityOf,readIdentifiedClochesSession,saveIdentifiedClochesSession} from '../src/adventure-codec.ts';
import {createAdventureOwnership} from '../src/adventure-ownership.ts';
import {slotAddress,type StorageProfile} from '../src/adventure-storage.ts';
import {createIdentifiedSlotWriter,createIdentifiedOrdinaryGate} from '../src/identified-ordinary-writer.ts';
import {createIdentifiedDentPreparation} from '../src/adventure-dent-preparation.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {dist} from '../src/world.ts';
import {readClochesSession,saveClochesSession,interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../src/expedition-session.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import type {IdentifiedDentRepository,IdentifiedMassifRepository} from '../src/adventure-pair-store.ts';
import type {ExpeditionCodecProvider} from '../src/expedition-j6-codec.ts';
import type {WindowEntry} from '../src/carnets-accueil.ts';
import type {AlpineAssetKey} from '../src/alpine-assets.ts';
const A='11111111-2222-4333-8444-555555555555';
export const dentFixtureIdentity=(uuid=A):Identity=>({adventureId:uuid,stage:'ordinary',stageId:stageIdFor(uuid,'ordinary'),parent:null});
export const dentFixtureUrls={dent:'data:model/gltf-binary;base64,'+readFileSync(new URL('../'+manifest.dent.path,import.meta.url)).toString('base64')};
const gates=new Map<number,string>();
/** The existing .144 recorded coastal backup is truly sailed to the gate.
 * No assignment to a route, location or progression flag. */
export function actualIdentifiedDentGatePayload(seed=42){if(gates.has(seed))return gates.get(seed)!;const f=fixtures.find(x=>x.seed===seed)!,c=readClochesSession(f.backup)!;assert.ok(c);const s=expeditionSession(c),w=c.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}assert.ok(interactClochesSession(c).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);}
 assert.ok(nativeDentPassage(s));const raw=saveClochesSession(c);gates.set(seed,raw);return raw;
}
type Options={dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;uuid?:string;seed?:number;slot?:'1'|'2'|'3';profile?:StorageProfile;raw?:string;backupRaw?:string|null;codec?:ExpeditionCodecProvider;entryOptions?:()=>WindowEntry;j6Enabled?:boolean;urls?:Partial<Record<AlpineAssetKey,string|null>>;rigOverrides?:Parameters<typeof canonicalTestRig>[0];advance?:boolean;atGate?:boolean;modelTimeout?:number;afterActualDraw?:(frame:ReturnType<Awaited<ReturnType<typeof canonicalTestRig>>['draw']>)=>ReturnType<Awaited<ReturnType<typeof canonicalTestRig>>['draw']>};
export async function identifiedDentFixture(opts:Options){
 const {dentRepo,massifRepo,uuid=A,seed=42,slot='1',profile=dentRepo.profile,j6Enabled=false,advance=true,atGate=true}=opts,identity=dentFixtureIdentity(uuid),address=slotAddress('identified',profile,slot)!;
 const sourceRaw=opts.raw??encodeIdentityEnvelope(identity,atGate?actualIdentifiedDentGatePayload(seed):fixtures.find(x=>x.seed===seed)!.backup),backupRaw=opts.backupRaw===undefined?encodeIdentityEnvelope(identity,fixtures.find(x=>x.seed===seed)!.backup):opts.backupRaw;
 let codec=opts.codec??(()=>({})),entryOptions=opts.entryOptions??(()=>({}));
 const source=readIdentifiedClochesSession(sourceRaw,codec());assert.ok(source);const data=new Map<string,string>([[address.primary,sourceRaw],['duskvarn-v1-'+slot,'legacy-original'],['duskvarn-v1-'+slot+'-backup','legacy-backup']]);if(backupRaw!==null)data.set(address.backup,backupRaw);
 const original=new Map(data),writes:string[]=[];let stops=0,resumes=0,checkpoints=0;
 const storage={get length(){return data.size;},key:(i:number)=>[...data.keys()][i]??null,getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{writes.push(k);data.set(k,v);},removeItem:(k:string)=>{data.delete(k);},clear:()=>data.clear()} satisfies Storage;
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(opts.rigOverrides),host=createCanonicalAlpineHost(opts.afterActualDraw?{...rig,draw:(...args)=>opts.afterActualDraw!(rig.draw(...args))}:rig,{timeout:opts.modelTimeout??1500}),ownership=createAdventureOwnership(),lease=await ownership.acquire(uuid,slot);assert.ok(lease);
 const writer=createIdentifiedSlotWriter(address,{raw:sourceRaw,backup:backupRaw},storage,source);assert.ok(writer);const claim=lease.claim(identity.stageId,source,writer);assert.ok(claim);
 const subject={mode:'identified' as const,slotId:slot,address,identity:identityOf(source)!,session:source,writer,lease,claim};let gate:ReturnType<typeof createIdentifiedOrdinaryGate>;
 let checkpoint=(permit:symbol)=>gate.write(gate.host.current()!,permit),subjectRead=()=>{};
 gate=createIdentifiedOrdinaryGate({subject:()=>{subjectRead();return subject;},profile,j6Enabled,entryOptions:()=>({...entryOptions(),...codec()}),mayFreeze:()=>true,pause:()=>{stops++;},checkpoint:permit=>{checkpoints++;return checkpoint(permit);},resume:()=>{resumes++;}});const owner=gate.host.current();assert.ok(owner);
 if(advance&&atGate){const t=source.world.t;stepExpeditionSession(expeditionSession(source),.1,{steer:0,throttle:0});assert.ok(source.world.t>t);assert.ok(nativeDentPassage(expeditionSession(source)));}
 const coordinator=createIdentifiedDentPreparation(gate,dentRepo,massifRepo,host,{codec:()=>codec(),ordinaryEntryOptions:()=>entryOptions(),j6Enabled,urls:opts.urls??dentFixtureUrls,timeout:opts.modelTimeout??1500});
 let offer:NonNullable<ReturnType<typeof coordinator.offer>>|null=null;
 return {gate,owner,writer,lease,claim,source,host,rig,shim,coordinator,data,original,storage,address,sourceRaw,backupRaw,writes,
  liveRaw:()=>saveIdentifiedClochesSession(source,()=>codec()),counts:()=>({stops,resumes,checkpoints,writes:writes.length}),setCodec:(p:ExpeditionCodecProvider)=>codec=p,setEntryOptions:(p:()=>WindowEntry)=>entryOptions=p,setCheckpoint:(cb:(p:symbol)=>boolean)=>checkpoint=cb,setSubjectRead:(cb:()=>void)=>subjectRead=cb,
  async prepare(){offer=coordinator.offer();assert.ok(offer);return offer.confirm(true);},async close(){await offer?.cancel();host.dispose();rig.dispose();lease.retire();await lease.releaseAfterRetire();shim.restore();if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');}};
}
