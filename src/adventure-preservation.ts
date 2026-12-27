/** Preservation-only transport. Carries observed data, never admission, ownership,
 * a native session, or authority to overwrite a save. Original file archives
 * remain a separate byte-level operation. */
import {PAIR_12_MAX} from './adventure-identity.ts';
import type {StorageNamespace,StorageProfile} from './adventure-storage.ts';
export const PRESERVATION_FORMAT='duskvarn-preservation-only.v1';
export const MAX_PRESERVATION_BYTES=PAIR_12_MAX;
type Scope=Readonly<{namespace:StorageNamespace;profile:StorageProfile;stage:'ordinary';slot:'1'|'2'|'3'}|{namespace:'identified';profile:StorageProfile;stage:'dent'|'massif'}|{namespace:'legacy';profile:null;stage:'dent'|'massif'}>;
type Json=null|boolean|string|number|Json[]|{[key:string]:Json};
type Copy=Readonly<{kind:'value';value:string|null}|{kind:'missing'|'unsupported'}|{kind:'json';value:Json}>;
type Metadata=Readonly<{kind:'complete';value:Json}|{kind:'unsupported'}>;
export type Preservation=Readonly<{format:typeof PRESERVATION_FORMAT;scope:Scope;copies:Readonly<{primary:Copy;backup:Copy}>;metadata:Metadata}>;
export type PreservationOutcome=Readonly<{kind:'encoded';raw:string;complete:boolean}|{kind:'refused';reason:'shape'|'oversized'|'unreadable'}>;
const unsupported=Symbol('unsupported'),oversized=Symbol('oversized');
const utf8=new TextEncoder();
function plain(v:unknown):v is Record<string,unknown>{return !!v&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));}
function descriptor(v:unknown,k:PropertyKey):PropertyDescriptor|undefined{return v!==null&&typeof v==='object'?Object.getOwnPropertyDescriptor(v,k):undefined;}
function data(d:PropertyDescriptor|undefined):d is PropertyDescriptor&{value:unknown}{return !!d&&Object.hasOwn(d,'value');}
function exact(v:unknown,keys:readonly string[]):v is Record<string,unknown>{return plain(v)&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>data(descriptor(v,k)));}
function scopeOf(v:unknown):Scope|null{
 if(!plain(v))return null;
 const stage=descriptor(v,'stage');if(!data(stage))return null;
 if(stage.value==='ordinary'){
  if(!exact(v,['namespace','profile','stage','slot']))return null;
  const {namespace,profile,slot}=v;
  if((namespace!=='legacy'&&namespace!=='identified')||(profile!=='production'&&profile!=='j6-lab')||(slot!=='1'&&slot!=='2'&&slot!=='3'))return null;
  return {namespace,profile,stage:'ordinary',slot};
 }
 if(!exact(v,['namespace','profile','stage']))return null;
 const {namespace,profile}=v;if(stage.value!=='dent'&&stage.value!=='massif')return null;
 if(namespace==='legacy'&&profile===null)return {namespace,profile,stage:stage.value}; // historical catalogue shared across profiles
 if(namespace==='identified'&&(profile==='production'||profile==='j6-lab'))return {namespace,profile,stage:stage.value};
 return null;
}
function put(o:{[key:string]:Json},k:string,value:Json){Object.defineProperty(o,k,{value,enumerable:true,configurable:true,writable:true});}
/** Detached strict JSON values, not a reconstruction of JS object identity.
 * Refuse lossy JSON conversions: nonfinite/-0, aliases/cycles, getters, symbols,
 * typed arrays, sparse arrays, special objects, functions and undefined. */
function jsonSnapshot(value:unknown):Json{
 const seen=new WeakSet<object>();let size=0;
 function charge(n:number){size+=n;if(size>MAX_PRESERVATION_BYTES)throw oversized;}
 function visit(v:unknown):Json{
  charge(1);
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='string'){charge(v.length);return v;}
  if(typeof v==='number'){if(!Number.isFinite(v)||Object.is(v,-0))throw unsupported;return v;}
  if(!v||typeof v!=='object'||seen.has(v))throw unsupported;
  seen.add(v);
  if(Array.isArray(v)){
   if(v.length>MAX_PRESERVATION_BYTES)throw oversized;
   if(Object.getPrototypeOf(v)!==Array.prototype||Reflect.ownKeys(v).length!==v.length+1)throw unsupported;
   const out:Json[]=[];
   for(let i=0;i<v.length;i++){const d=descriptor(v,String(i));if(!data(d)||!d.enumerable)throw unsupported;out.push(visit(d.value));}
   return out;
  }
  if(!plain(v))throw unsupported;
  const out:{[key:string]:Json}={};
  for(const k of Reflect.ownKeys(v)){
   if(typeof k!=='string')throw unsupported;
   const d=descriptor(v,k);if(!data(d)||!d.enumerable)throw unsupported;
   charge(k.length);put(out,k,visit(d.value));
  }
  return out;
 }
 return visit(value);
}
const rawCopy=(value:string|null):Copy=>({kind:'value',value});
function knownCopy(v:unknown,k:string):Copy{
 const d=descriptor(v,k);if(!d)return {kind:'missing'};
 if(data(d)&&(typeof d.value==='string'||d.value===null))return rawCopy(d.value);
 return {kind:'unsupported'};
}
function jsonCopy(v:Json,k:string):Copy{
 if(!plain(v)||!Object.hasOwn(v,k))return {kind:'missing'};
 const x=v[k] as Json;return typeof x==='string'||x===null?rawCopy(x):{kind:'json',value:x};
}
const refused=(reason:'shape'|'oversized'|'unreadable'):PreservationOutcome=>({kind:'refused',reason});
const bounded=(s:string)=>s.length<=MAX_PRESERVATION_BYTES&&utf8.encode(s).length<=MAX_PRESERVATION_BYTES;
function encode(scope:Scope,primary:Copy,backup:Copy,metadata:Metadata):PreservationOutcome{
 for(const c of [primary,backup])if(c.kind==='value'&&typeof c.value==='string'&&c.value.length>MAX_PRESERVATION_BYTES)return refused('oversized');
 const value:Preservation={format:PRESERVATION_FORMAT,scope,copies:{primary,backup},metadata};
 const raw=JSON.stringify(value); // well-formed JSON escapes lone UTF-16 surrogate code units
 return bounded(raw)?{kind:'encoded',raw,complete:metadata.kind==='complete'&&primary.kind!=='unsupported'&&backup.kind!=='unsupported'}:refused('oversized');
}
/** Successful ordinary observation only: unknown/failed reads are not empty pairs. */
export function encodeOrdinaryPreservation(pair:unknown,context:unknown):PreservationOutcome{
 try{
  const scope=scopeOf(context);if(!scope||scope.stage!=='ordinary'||!exact(pair,['raw','backup']))return refused('shape');
  const {raw,backup}=pair;
  if(!(raw===null||typeof raw==='string')||!(backup===null||typeof backup==='string'))return refused('shape');
  return encode(scope,rawCopy(raw),rawCopy(backup),{kind:'complete',value:{}});
 }catch{return refused('unreadable');}
}
/** A detached catalogue observation may be opaque/non-JSON. Retain accessible
 * exact copies and explicitly acknowledge unsupported metadata; no partial JSON
 * metadata is presented as complete. Nonstring JSON copies remain JSON data,
 * never playable payloads. */
export function encodeAlpinePreservation(row:unknown,context:unknown):PreservationOutcome{
 try{
  const scope=scopeOf(context);if(!scope||scope.stage==='ordinary')return refused('shape');
  let snapshot:Json;
  try{snapshot=jsonSnapshot(row);}catch(e){
   if(e===oversized)return refused('oversized');
   const p=knownCopy(row,'primary'),b=knownCopy(row,'backup');
   if(p.kind!=='value'&&b.kind!=='value')return refused('unreadable');
   return encode(scope,p,b,{kind:'unsupported'});
  }
  const p=jsonCopy(snapshot,'primary'),b=jsonCopy(snapshot,'backup');
  let metadata=snapshot;
  if(plain(snapshot)){
   const rest:{[key:string]:Json}={};for(const k of Object.keys(snapshot))if(k!=='primary'&&k!=='backup')put(rest,k,snapshot[k] as Json);
   metadata=rest;
  }
  return encode(scope,p,b,{kind:'complete',value:metadata});
 }catch{return refused('unreadable');}
}
function copyOf(v:unknown):Copy|null{
 if(exact(v,['kind']))return v.kind==='missing'||v.kind==='unsupported'?{kind:v.kind}:null;
 if(!exact(v,['kind','value']))return null;
 if(v.kind==='value'&&(v.value===null||typeof v.value==='string'))return rawCopy(v.value);
 if(v.kind==='json'&&v.value!==null&&typeof v.value!=='string')return {kind:'json',value:jsonSnapshot(v.value)};
 return null;
}
function metadataOf(v:unknown):Metadata|null{
 if(exact(v,['kind']))return v.kind==='unsupported'?{kind:'unsupported'}:null;
 return exact(v,['kind','value'])&&v.kind==='complete'?{kind:'complete',value:jsonSnapshot(v.value)}:null;
}
/** Structural inspection is deliberately not admission or storage authority. */
export function inspectPreservation(raw:unknown):Preservation|null{
 try{
  if(typeof raw!=='string'||!bounded(raw))return null;
  const v:unknown=JSON.parse(raw);
  if(!exact(v,['format','scope','copies','metadata'])||v.format!==PRESERVATION_FORMAT||!exact(v.copies,['primary','backup']))return null;
  const scope=scopeOf(v.scope),p=copyOf(v.copies.primary),b=copyOf(v.copies.backup),m=metadataOf(v.metadata);
  if(!scope||!p||!b||!m)return null;
  if(scope.stage==='ordinary'){
   if(p.kind!=='value'||b.kind!=='value'||m.kind!=='complete'||!exact(m.value,[]))return null;
  }else if(m.kind==='complete'){
   if(p.kind==='unsupported'||b.kind==='unsupported')return null;
   if(plain(m.value)){if(Object.hasOwn(m.value,'primary')||Object.hasOwn(m.value,'backup'))return null;}
   else if(p.kind!=='missing'||b.kind!=='missing')return null;
  }else if(p.kind==='json'||b.kind==='json'||p.kind!=='value'&&b.kind!=='value')return null;
  const candidate:Preservation={format:PRESERVATION_FORMAT,scope,copies:{primary:p,backup:b},metadata:m};
  // Reconstruct only strict, detached JSON values; duplicate keys, alternate
  // lexical representations, -0, etc. cannot pass as canonical framing.
  if(JSON.stringify(candidate)!==raw)return null;
  return candidate;
 }catch{return null;}
}
