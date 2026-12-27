/** Pure structural envelope and checkpoint evidence. No native admission, storage,
 * owner or session binding. In particular ordinary JSON is not a signature. */
export type Stage='ordinary'|'dent'|'massif';
export type Selected='primary'|'backup';
export type AdventureId=string;
export type StageId=string;
export type ParentProof=Readonly<{kind:'ordinary-pair'|'sealed-pair';digest:string;selected:Selected;revision:number|null}>;
export type Parent=Readonly<{relation:'copy'|'dent'|'massif';adventureId:AdventureId|null;stageId:StageId|null;evidence:ParentProof}>;
export type Identity=Readonly<{adventureId:AdventureId;stage:Stage;stageId:StageId;parent:Parent|null}>;
export type IdentityRead=Readonly<{kind:'identified';identity:Identity;payload:string}>|Readonly<{kind:'legacy';raw:string}>|Readonly<{kind:'future'|'invalid'}>;
export const IDENTITY_TOKEN='adventure-identity.v1';
export const ORDINARY_PAYLOAD_MAX=170_000,COMPOSITE_PAYLOAD_MAX=400_000;
export const OUTER_ORDINARY_MAX=6*ORDINARY_PAYLOAD_MAX+1024,OUTER_COMPOSITE_MAX=6*COMPOSITE_PAYLOAD_MAX+1024;
export const PAIR_12_MAX=12*OUTER_COMPOSITE_MAX+2048;
const utf8=new TextEncoder();
const bounded=(x:unknown,max:number):x is string=>typeof x==='string'&&x.length<=max&&utf8.encode(x).length<=max;
const record=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const exact=(x:unknown,keys:readonly string[]):x is Record<string,unknown>=>record(x)&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)&&!!Object.getOwnPropertyDescriptor(x,k)&&'value' in Object.getOwnPropertyDescriptor(x,k)!);
const uuid=(x:unknown):x is string=>typeof x==='string'&&x.length===36&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x);
const stage=(x:unknown):x is Stage=>x==='ordinary'||x==='dent'||x==='massif';
const selection=(x:unknown):x is Selected=>x==='primary'||x==='backup';
const revision=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>0;
const digest=(x:unknown):x is string=>typeof x==='string'&&x.length===64&&/^[0-9a-f]{64}$/.test(x);
function insist(ok:unknown,message='Identité ou preuve invalide.'):asserts ok {if(!ok)throw Error(message);}
export function stageIdFor(adventureId:unknown,s:unknown):StageId{
 insist(uuid(adventureId)&&stage(s));return (s==='ordinary'?'o':s)+'-'+adventureId;
}
function evidenceShape(x:unknown):x is ParentProof{
 return exact(x,['kind','digest','selected','revision'])&&digest(x.digest)&&selection(x.selected)&&
 (x.kind==='ordinary-pair'?x.revision===null:x.kind==='sealed-pair'&&revision(x.revision));
}
export function validateIdentity(x:unknown):x is Identity{
 if(!exact(x,['adventureId','stage','stageId','parent'])||!uuid(x.adventureId)||!stage(x.stage)||x.stageId!==stageIdFor(x.adventureId,x.stage))return false;
 const p=x.parent;
 if(p===null)return x.stage==='ordinary';
 if(!exact(p,['relation','adventureId','stageId','evidence'])||!evidenceShape(p.evidence))return false;
 const e=p.evidence;
 if(p.relation==='copy'){
  if(e.kind!==(x.stage==='ordinary'?'ordinary-pair':'sealed-pair'))return false;
  return p.adventureId===null?p.stageId===null:
   uuid(p.adventureId)&&p.adventureId!==x.adventureId&&p.stageId===stageIdFor(p.adventureId,x.stage);
 }
 return p.adventureId===x.adventureId&&e.selected==='primary'&&
  (p.relation==='dent'&&x.stage==='dent'&&p.stageId===stageIdFor(x.adventureId,'ordinary')&&e.kind==='ordinary-pair'||
   p.relation==='massif'&&x.stage==='massif'&&p.stageId===stageIdFor(x.adventureId,'dent')&&e.kind==='sealed-pair');
}
function detachedIdentity(i:Identity):Identity{
 const p=i.parent,e=p?.evidence;
 return Object.freeze({adventureId:i.adventureId,stage:i.stage,stageId:i.stageId,parent:p&&e?Object.freeze({
  relation:p.relation,adventureId:p.adventureId,stageId:p.stageId,evidence:Object.freeze({kind:e.kind,digest:e.digest,selected:e.selected,revision:e.revision})
 }):null});
}
function versioned(x:unknown):x is Record<string,unknown>&{version:number}{
 return record(x)&&revision(x.version);
}
type PayloadShape='legacy'|'dent'|'massif'|'moulin'|'future'|'invalid';
const MODULES={'dent-nav.v1':'dent','massif-nav.v1':'massif','massif-camp-combe.v1':'massifCamp','massif-chantier.v1':'massifChantier','moulin-relais.v1':'moulin'} as const;
type Token=keyof typeof MODULES;
// This checks the outer native transport shape and dependency graph only. Data
// fields are opaque here, no native reader or dynamic asset qualification.
function payloadShape(raw:unknown):PayloadShape{
 if(!bounded(raw,COMPOSITE_PAYLOAD_MAX))return 'invalid';
 const j:unknown=JSON.parse(raw);
 if(!versioned(j))return 'invalid';
 if(j.version<=9)return bounded(raw,ORDINARY_PAYLOAD_MAX)?'legacy':'invalid';
 if(j.version!==11)return 'future';
 if(!exact(j,['version','requires','prior','modules'])||!Array.isArray(j.requires)||!j.requires.length||j.requires.length>5||
 !j.requires.every(t=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,62}\.v[1-9][0-9]{0,3}$/.test(t)&&!/[\r\n\u2028\u2029]/.test(t))||new Set(j.requires).size!==j.requires.length||!bounded(j.prior,ORDINARY_PAYLOAD_MAX))return 'invalid';
 const prior:unknown=JSON.parse(j.prior);if(!versioned(prior)||prior.version>9)return 'invalid';
 const unknown=j.requires.some(t=>!Object.hasOwn(MODULES,t));if(unknown)return 'future';
 const names=(j.requires as Token[]).map(t=>MODULES[t]);if(!exact(j.modules,names))return 'invalid';
 const has=(n:string)=>names.includes(n as typeof names[number]);
 if(has('massifChantier')&&!has('massifCamp')||has('massifCamp')&&!has('massif')||has('massif')&&!has('dent'))return 'invalid';
 for(const name of names){const m=j.modules[name];if(!exact(m,['schema','data'])||m.schema!==1)return 'invalid';}
 return has('massif')?'massif':has('dent')?'dent':'moulin';
}
const stageMatches=(s:Stage,p:PayloadShape)=>s==='ordinary'?p==='legacy':p===s;
const fixed=(identity:Identity,payload:string)=>JSON.stringify({version:12,requires:[IDENTITY_TOKEN],identity,payload});
export function encodeIdentityEnvelope(identity:unknown,payload:unknown):string{
 insist(validateIdentity(identity));const detached=detachedIdentity(identity);
 insist(validateIdentity(detached)&&typeof payload==='string'&&stageMatches(detached.stage,payloadShape(payload)));
 const raw=fixed(detached,payload);
 insist(bounded(raw,detached.stage==='ordinary'?OUTER_ORDINARY_MAX:OUTER_COMPOSITE_MAX));
 return raw;
}
export function parseIdentityEnvelope(raw:unknown,expectedStage?:Stage):IdentityRead{
 try{
  if(!bounded(raw,OUTER_COMPOSITE_MAX)||expectedStage!==undefined&&!stage(expectedStage))return {kind:'invalid'};
  const j:unknown=JSON.parse(raw);
  if(!versioned(j))return {kind:'invalid'};
  if(j.version!==12){
   if(j.version>11||j.version===10)return bounded(raw,COMPOSITE_PAYLOAD_MAX)?{kind:'future'}:{kind:'invalid'};
   const p=payloadShape(raw);return p==='future'?{kind:'future'}:p==='invalid'?{kind:'invalid'}:Object.freeze({kind:'legacy',raw});
  }
  // Unknown or malformed v12 is invalid, which the future pair reader must preserve, not rotate.
  if(!exact(j,['version','requires','identity','payload'])||!Array.isArray(j.requires)||j.requires.length!==1||j.requires[0]!==IDENTITY_TOKEN||!validateIdentity(j.identity)||typeof j.payload!=='string')return {kind:'invalid'};
  const identity=detachedIdentity(j.identity);
  if(!bounded(raw,identity.stage==='ordinary'?OUTER_ORDINARY_MAX:OUTER_COMPOSITE_MAX)||
    expectedStage!==undefined&&expectedStage!==identity.stage||fixed(identity,j.payload)!==raw)return {kind:'invalid'};
  const p=payloadShape(j.payload);
  // Nested v12 / v10 / unknown future payloads cannot be admitted as identified.
  if(p==='future')return {kind:'future'};
  if(!stageMatches(identity.stage,p))return {kind:'invalid'};
  return Object.freeze({kind:'identified',identity,payload:j.payload});
 }catch{return {kind:'invalid'};}
}
async function hashProof(kind:ParentProof['kind'],snapshot:readonly unknown[],selected:Selected,r:number|null):Promise<ParentProof>{
 // JSON string and UTF-8 bytes captured synchronously before the first await.
 const bytes=utf8.encode(JSON.stringify(snapshot));
 const out=await crypto.subtle.digest('SHA-256',bytes);
 return Object.freeze({kind,digest:Array.from(new Uint8Array(out),b=>b.toString(16).padStart(2,'0')).join(''),selected,revision:r});
}
// External native reader must qualify the selected snapshot. Hash the other
// exact observed value (including opaque bytes) up to the ordinary outer cap.
// Larger opaque values require preservation/export only, not a checkpoint.
const selectedOrdinary=(x:unknown)=>typeof x==='string'&&x.length>0&&(bounded(x,ORDINARY_PAYLOAD_MAX)||bounded(x,OUTER_ORDINARY_MAX)&&parseIdentityEnvelope(x,'ordinary').kind==='identified');
const observedOrdinary=(x:unknown)=>x===null||bounded(x,OUTER_ORDINARY_MAX);
export async function proofOfOrdinary(pair:unknown,selected:Selected):Promise<ParentProof>{
 insist(exact(pair,['raw','backup'])&&selection(selected));
 const {raw,backup}=pair;
 insist(observedOrdinary(raw)&&observedOrdinary(backup)&&selectedOrdinary(selected==='primary'?raw:backup));
 return hashProof('ordinary-pair',['duskvarn-adventure-checkpoint-ordinary.v1',raw,backup,selected],selected,null);
}
type Seal=Readonly<{revision:number;parent:string|null;digest:string}>;
const sealShape=(x:unknown):x is Seal=>exact(x,['revision','parent','digest'])&&revision(x.revision)&&digest(x.digest)&&(x.revision===1?x.parent===null:digest(x.parent));
const key=(x:unknown):x is string=>typeof x==='string'&&x.length>0&&x.length<=72&&!/[^a-z0-9-]/.test(x);
// .144 historical origin policy prefixes wrap a valid row id (up to 72
// chars); the total origin length can therefore be 77 or 79, unlike row.id.
const originKey=(x:unknown):x is string=>typeof x==='string'&&(
 /^legacy-[123]$/.test(x)||(/^moulin-[a-z0-9-]{1,72}$/.test(x)&&key(x.slice(7)))||
 (/^dent-[a-z0-9-]{1,72}$/.test(x)&&key(x.slice(5)))||x.startsWith('avent-')&&uuid(x.slice(6)));
const sealVector=(x:Seal)=>[x.revision,x.parent,x.digest] as const;
const compositeValue=(x:unknown)=>bounded(x,COMPOSITE_PAYLOAD_MAX)||bounded(x,OUTER_COMPOSITE_MAX)&&(['dent','massif'] as const).some(s=>parseIdentityEnvelope(x,s).kind==='identified');
export async function proofOfSealed(row:unknown,selected:Selected):Promise<ParentProof>{
 insist(exact(row,['schema','id','origin','revision','primary','backup','primarySeal','backupSeal'])&&row.schema===1&&key(row.id)&&originKey(row.origin)&&revision(row.revision)&&selection(selected)&&compositeValue(row.primary)&&compositeValue(row.backup)&&sealShape(row.primarySeal)&&sealShape(row.backupSeal));
 const {schema,id,origin,revision:r,primary,backup,primarySeal:p,backupSeal:b}=row;
 insist(p.revision===r&&b.revision===(r===1?1:r-1)&&(r===1?primary===backup&&p.digest===b.digest:p.parent===b.digest));
 // Shape and linkage only: this is not native seal validation or proof of ownership.
 return hashProof('sealed-pair',['duskvarn-adventure-checkpoint-sealed.v1',schema,id,origin,r,primary,backup,sealVector(p),sealVector(b),selected],selected,r);
}
