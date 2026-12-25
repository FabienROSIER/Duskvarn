/**
 * Proof-only C0 reader: no encoder, storage writer, action, asset or activation.
 * Not imported by world/main/session. A future native transaction/entry gate
 * must authorize any live use. Hashes are lineage checks, not authentication.
 */
import {readAulnaieCarnet,type AulnaieFamily} from './aulnaie-ressources-codec.ts';
import {readClochesSession} from './cloches-session.ts';
import type {SlotBytes} from './carnet-ecriture.ts';

const FIELD='aulnaieLineage',LIMIT=170_000;
// Existing native fibre timer (world.ts regrowDelay), also used in proof A/B.
// This is a record-coherence boundary, not an implementation of world regrowth.
const REGROW=900;
type Obj=Record<string,unknown>;
type Owner=Readonly<{id:string;origin:string;nonce:string}>;
type Lineage=Readonly<{owner:Owner;revision:number;previous:string}>;
type Lab={kind:'lab';raw:string;baseRaw:string;family:AulnaieFamily;lineage:Lineage;seed:number;t:number};
type One=Lab|{kind:'ordinary'|'invalid'|'protected';raw:string};
type Status='ordinary'|'protected'|'readonly'|'ordered';
export type LineageInspection=Readonly<{status:Status;selectedRaw:string|null;baseRaw:string|null;canRotate:false}>;

const object=(x:unknown):x is Obj=>!!x&&typeof x==='object'&&!Array.isArray(x);
const hex=(v:unknown,length:number):v is string=>typeof v==='string'&&v.length===length&&/^[0-9a-f]+$/.test(v);
async function digest(raw:string){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
}
async function metadata(value:unknown):Promise<Lineage|null>{
 if(!object(value)||Object.keys(value).length!==3||!object(value.owner)||
    Object.keys(value.owner).length!==3||!hex(value.owner.id,64)||!hex(value.owner.origin,64)||
    !hex(value.owner.nonce,32)||!hex(value.previous,64)||typeof value.revision!=='number'||
    !Number.isSafeInteger(value.revision)||Object.is(value.revision,-0)||value.revision<0)return null;
 const owner=Object.freeze({id:value.owner.id,origin:value.owner.origin,nonce:value.owner.nonce});
 if(await digest(owner.nonce+'\0'+owner.origin)!==owner.id)return null;
 if(value.revision===0&&value.previous!==owner.origin)return null;
 return Object.freeze({owner,revision:value.revision,previous:value.previous});
}
function reservedTrace(raw:string){
 // Decode bounded JSON unicode escapes even when syntax is malformed. No
 // attempt to interpret over-limit input (fail closed in this LAB reader).
 const trace=raw.replace(/\\u([0-9a-f]{4})/gi,(_,digits:string)=>String.fromCharCode(Number.parseInt(digits,16)));
 return trace.includes(FIELD)||trace.includes('aulnaieResources')||trace.includes('aulnaie-ressources.')||trace.includes('aulnaie:');
}
async function readOne(raw:string,lab:boolean):Promise<One>{
 const blocked={kind:'protected',raw} as const;
 if(raw.length>LIMIT)return blocked;
 let j:unknown;try{j=JSON.parse(raw);}catch{return reservedTrace(raw)?blocked:{kind:'invalid',raw};}
 if(!object(j)||!Object.hasOwn(j,FIELD)){
  if(reservedTrace(raw))return blocked;
  const old=readAulnaieCarnet(raw);
  return old.status==='ordinary'?{kind:'ordinary',raw}:old.status==='invalid'?{kind:'invalid',raw}:blocked;
 }
 if(!lab)return blocked;
 const lineage=await metadata(j[FIELD]);if(!lineage)return blocked;
 const a={...j};delete a[FIELD];
 const legacy=readAulnaieCarnet(JSON.stringify(a),{lab:true});
 if(legacy.status!=='lab')return blocked;
 // Reconstruction via A's canonical reader rejects malformed, extra fields,
 // noncanonical JSON, duplicate keys and tokens. Meta must be final and exact.
 if(JSON.stringify({...JSON.parse(legacy.raw),[FIELD]:lineage})!==raw)return blocked;
 const session=readClochesSession(legacy.baseRaw);if(!session)return blocked;
 return {kind:'lab',raw,baseRaw:legacy.baseRaw,family:legacy.family,lineage,seed:session.world.seed,t:session.world.t};
}
function validTransition(before:Lab,after:Lab){
 const a=before.family,b=after.family;
 if(after.t<before.t||after.seed!==before.seed)return false;
 if(a.left===b.left)return a.regrowAt===b.regrowAt;
 if(a.left>0&&b.left===a.left-1)return b.left!==0||b.regrowAt===after.t+REGROW;
 return a.left===0&&b.left===3&&a.regrowAt!==undefined&&after.t>=a.regrowAt;
}
const result=(status:Status,proof?:Lab):LineageInspection=>Object.freeze({status,selectedRaw:proof?.raw??null,baseRaw:proof?.baseRaw??null,canRotate:false});

/**
 * Inspect two supplied byte strings. Ordinary pairs belong to the existing
 * reader. With explicit LAB opt-in, only the actual immediate successor of the
 * supplied backup is ordered; missing/identical evidence remains read-only.
 * Never writes anything, never grants canRotate.
 */
export async function inspectAulnaieLineagePair(pair:Readonly<SlotBytes>,options:Readonly<{lab?:true}>={}):Promise<LineageInspection>{
 const {raw,backup}=pair,lab=options.lab===true;
 const [p,b]=await Promise.all([raw===null?null:readOne(raw,lab),backup===null?null:readOne(backup,lab)]);
 if(p?.kind==='protected'||b?.kind==='protected')return result('protected');
 if(p?.kind!=='lab'&&b?.kind!=='lab')return result('ordinary');
 if(p===null||b===null||p.raw===b.raw)return result('readonly',p?.kind==='lab'?p:b?.kind==='lab'?b:undefined);
 if(p.kind!=='lab')return result('protected');
 const previous=await digest(b.raw);
 if(p.lineage.previous!==previous)return result('protected');
 if(b.kind==='ordinary'){
  if(p.lineage.revision!==0||p.lineage.owner.origin!==previous||p.baseRaw!==b.raw||p.family.left!==3)return result('protected');
  return result('ordered',p);
 }
 if(b.kind!=='lab'||p.lineage.revision!==b.lineage.revision+1||
    JSON.stringify(p.lineage.owner)!==JSON.stringify(b.lineage.owner)||
    !validTransition(b,p))return result('protected');
 return result('ordered',p);
}
