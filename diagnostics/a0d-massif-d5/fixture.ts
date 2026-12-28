import {makeRenderer} from '../../src/render.ts';
import fixtures from '../../experiments/massif-native-render/fixtures.json';
import manifest from '../../src/alpine-assets.contract.json';
import {readNativeMassifCampSave,saveExpedition} from '../../src/expedition-save.ts';
import {encodeIdentityEnvelope,stageIdFor} from '../../src/adventure-identity.ts';
import {catalogueDatabase} from '../../src/adventure-storage.ts';
import {prepareIdentifiedDentGenesis,createIdentifiedPairDriver,makeIdentifiedDentRepository,makeIdentifiedMassifRepository,sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
import {createIdentifiedDentResume} from '../../src/adventure-dent-preparation.ts';
import {createIdentifiedMassifPreparation} from '../../src/adventure-massif-preparation.ts';
import {mountPreparedIdentifiedMassif,createIdentifiedMassifResume} from '../../src/adventure-massif-runtime.ts';
import {createAdventureOwnership} from '../../src/adventure-ownership.ts';
export const DENT=catalogueDatabase('identified','dent','production')!,MASSIF=catalogueDatabase('identified','massif','production')!;
const need=(x:any,m:string)=>{if(!x)throw Error(m);return x;};
async function seed(name:string,row:any){return new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error);};};});}
export function physical(name:string){return new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};});}
export async function fixture(adventureId:string){
 const r=readNativeMassifCampSave((fixtures as any)['42-sea']);if(r.kind!=='composite')throw Error('native recorded gate fixture');
 const raw=saveExpedition({...r.session,massif:undefined,massifCamp:undefined,massifChantier:undefined}),identity={adventureId,stage:'dent' as const,stageId:stageIdFor(adventureId,'dent'),parent:{relation:'dent' as const,adventureId,stageId:stageIdFor(adventureId,'ordinary'),evidence:{kind:'ordinary-pair' as const,digest:'a'.repeat(64),selected:'primary' as const,revision:null}}};
 const row=need(await prepareIdentifiedDentGenesis(encodeIdentityEnvelope(identity,raw),'production'),'native identified row');await seed(DENT,row);
 let providerHook=()=>{};const codec=()=>{providerHook();return {};},dent=makeIdentifiedDentRepository(createIdentifiedPairDriver(indexedDB,'production','dent'),codec),massif=makeIdentifiedMassifRepository(createIdentifiedPairDriver(indexedDB,'production','massif'),codec);
 const canvas=document.querySelector('canvas')!,renderer=makeRenderer(canvas,{alpineLab:true}),host=need(await renderer.labAlpineHost?.(),'actual host'),urls=Object.fromEntries(Object.entries(manifest).map(([k,v])=>[k,location.origin+'/'+v.path]));
 const resume=createIdentifiedDentResume(dent,massif,host,{urls,codec,timeout:12000}),opened=await resume.open(row,true);if(opened.kind!=='mounted')throw Error('native Dent resume '+JSON.stringify(opened));const owner=opened.owner;
 const offer=need(createIdentifiedMassifPreparation(owner,{urls,timeout:12000}).offer(),'actual source offer'),p=await offer.confirm(true);if(p.kind!=='prepared')throw Error('actual D2 '+JSON.stringify(p));const result=await massif.deriveDent(p.ticket,p.prepared);if(result.kind!=='committed')throw Error('actual D3 '+JSON.stringify(result));
 let target:any;
 return {dent,massif,owner,renderer,canvas,host,result,p,source:owner.row,resumer:()=>createIdentifiedMassifResume(dent,massif,host,{codec,urls,timeout:12000}),setProviderHook(cb:()=>void){providerHook=cb;},async mount(value:any=result){const m=await mountPreparedIdentifiedMassif(value,p.ticket,p.prepared,{urls,timeout:12000});if(m.kind==='mounted')target=m.owner;return m;},async close(){await target?.abandon();await offer.cancel();await owner.abandon();renderer.dispose();}};
}
export {sameIdentifiedPair,createAdventureOwnership};
