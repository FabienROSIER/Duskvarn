/** LAB P0a: inventory projection of an already certified COMPLETE C reference.
 * NOT a partial planner, collision-ready geometry, save format or placement authority.
 * P0b will build D/L directly from their own sockets/terrain and real cap volumes.
 */
import {type Terrain,type Volume,type Surface,type Foot} from './construction-mezzanine.ts';
import {validateMezzanineTerrain,type TerrainPlan,type UPortal,type USeat} from './construction-mezzanine-terrain.ts';
import {type FoundationStack} from './construction-foundation-stack.ts';
export const UNIT_KINDS=Object.freeze(['D','L','B','H'] as const);
export type UnitKind=typeof UNIT_KINDS[number];
type KindRecord<T>={id:string;kind:UnitKind;value:T};
type StackRecord=KindRecord<FoundationStack>&{owner:string};
type PortalRecord=KindRecord<UPortal>&{from:string;to:string};
type SeatRecord=KindRecord<USeat>&{dependent:string;support:string};
export type UnitReference={kind:UnitKind;id:string;feet:KindRecord<Foot>[];stacks:StackRecord[];surfaces:KindRecord<Surface>[];volumes:KindRecord<Volume>[];portals:PortalRecord[];seats:SeatRecord[]};
type Meta=Pick<TerrainPlan,'mode'|'pose'|'datum'|'top'|'reservations'|'certificate'>;
export type CompleteReference={namespace:string;meta:Meta;units:UnitReference[]};
export type ReferenceSelection={namespace:string;units:UnitReference[];feet:KindRecord<Foot>[];stacks:StackRecord[];surfaces:KindRecord<Surface>[];volumes:KindRecord<Volume>[];portals:PortalRecord[];seats:SeatRecord[];geometryValidated:false};
type Result<T>={ok:true;why?:never}&T|{ok:false;why:string};
const fail=(why:string)=>({ok:false as const,why});
const validNamespace=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
function freeze<T>(v:T):T{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
function same(a:unknown,b:unknown):boolean{
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>,keys=Object.keys(aa),other=Object.keys(bb);
 return keys.length===other.length&&keys.every((k,i)=>k===other[i]&&same(aa[k],bb[k]));
}
function owner(id:string):UnitKind|undefined{
 if(id==='deck'||id.startsWith('deck-'))return 'D';
 if(id.startsWith('landing:')||id.startsWith('landing-'))return 'L';
 if(id.startsWith('low:'))return 'B';
 if(id.startsWith('high:'))return 'H';
}
const qualified=(ns:string,k:UnitKind,type:string,local:string)=>`${ns}/${k}/${type}/${local}`;
function surfaceKey(ns:string,id:string){return id==='ground'?'ground':qualified(ns,owner(id)!, 'surface',id);}
const portalOwner=(v:UPortal)=>v.from==='ground'||owner(v.from)==='B'||owner(v.to)==='B'?'B':owner(v.from)==='H'||owner(v.to)==='H'?'H':'L';
function record<T>(ns:string,kind:UnitKind,type:string,id:string,value:T):KindRecord<T>{return {id:qualified(ns,kind,type,id),kind,value};}
function project(p:TerrainPlan,ns:string):CompleteReference|undefined{
 const {mode,pose,datum,top,reservations,certificate}=p;
 const units=UNIT_KINDS.map(kind=>({kind,id:`${ns}/${kind}`,feet:[],stacks:[],surfaces:[],volumes:[],portals:[],seats:[]} as UnitReference));
 const unit=(kind:UnitKind|undefined)=>units.find(v=>v.kind===kind);
 for(const f of p.feet){const u=unit(owner(f.owner));if(!u||owner(f.id)!==u.kind)return;u.feet.push(record(ns,u.kind,'foot',f.id,f));}
 for(const s of p.stacks){const u=unit(owner(s.request.owner));if(!u||owner(s.request.id)!==u.kind)return;u.stacks.push({...record(ns,u.kind,'stack',s.request.id,s),owner:surfaceKey(ns,s.request.owner)});}
 for(const s of p.surfaces){const u=unit(owner(s.id));if(!u)return;u.surfaces.push(record(ns,u.kind,'surface',s.id,s));}
 for(const v of p.volumes){const u=unit(owner(v.id));if(!u)return;u.volumes.push(record(ns,u.kind,'volume',v.id,v));}
 for(const q of p.portals){const u=unit(portalOwner(q));if(!u||q.from!=='ground'&&!owner(q.from)||!owner(q.to))return;u.portals.push({...record(ns,u.kind,'portal',q.id,q),from:surfaceKey(ns,q.from),to:surfaceKey(ns,q.to)});}
 for(const s of p.seats){const u=unit(owner(s.dependent)),k=owner(s.support);if(!u||!k)return;u.seats.push({...record(ns,u.kind,'seat',s.id,s),dependent:qualified(ns,u.kind,'volume',s.dependent),support:qualified(ns,k,'volume',s.support)});}
 return {namespace:ns,meta:{mode,pose,datum,top,reservations,certificate},units};
}
/** Rebuild only full reference, preserving C's exact canonical array ordering.
 * Returned certificate denotes the original complete geometry, never a subset. */
function reconstruct(r:CompleteReference):TerrainPlan{
 const m=r.meta,units=r.units;
 const values=<T>(v:KindRecord<T>[])=>v.map(q=>q.value);
 return {mode:m.mode,stacks:units.flatMap(u=>values(u.stacks)),pose:m.pose,datum:m.datum,top:m.top,feet:units.flatMap(u=>values(u.feet)),surfaces:units.flatMap(u=>values(u.surfaces)),volumes:units.flatMap(u=>values(u.volumes)),portals:['B','L','H'].flatMap(k=>values(units.find(u=>u.kind===k)!.portals)),seats:units.flatMap(u=>values(u.seats)),reservations:m.reservations,certificate:m.certificate};
}
/** The projection is not an authority boundary: this check verifies canonical
 * wrapper metadata independently of requested membership, not placement or terrain. */
function consistent(r:CompleteReference):boolean{
 try{
  if(!validNamespace(r.namespace)||r.units.length!==4||r.units.some((u,i)=>u.kind!==UNIT_KINDS[i]))return false;
  const p=reconstruct(r),q=project(p,r.namespace);return !!q&&same(q,r);
 }catch{return false;}
}
export function partitionReference(p:TerrainPlan,namespace:string,terrain:Terrain,obstacles:readonly Volume[]=[]):Result<{reference:CompleteReference}>{
 if(!validNamespace(namespace)||!validateMezzanineTerrain(p,terrain,p?.mode,obstacles))return fail('référence C complète invalide');
 const r=project(structuredClone(p),namespace);if(!r||!consistent(r))return fail('partition invalide');
 return {ok:true,reference:freeze(r)};
}
export function composeFullReference(r:CompleteReference,terrain:Terrain,obstacles:readonly Volume[]=[]):Result<{plan:TerrainPlan}>{
 if(!consistent(r))return fail('référence incohérente');
 const p=reconstruct(r);if(!validateMezzanineTerrain(p,terrain,p.mode,obstacles))return fail('référence complète falsifiée');
 return {ok:true,plan:freeze(structuredClone(p))};
}
/** Structural inventory only. No certified plan, no reservation, no fake
 * collision or cap geometry, no claim that partial placement is possible. */
export function selectReference(r:CompleteReference,requested:readonly UnitKind[]):Result<{selection:ReferenceSelection}>{
 if(!consistent(r)||!Array.isArray(requested)||requested.length>4||requested.some(k=>!UNIT_KINDS.includes(k))||new Set(requested).size!==requested.length)return fail('sélection invalide');
 const set=new Set(requested);if(set.has('B')&&!set.has('L')||set.has('H')&&(!set.has('L')||!set.has('D')))return fail('dépendance absente');
 const units=r.units.filter(u=>set.has(u.kind));
 const q:ReferenceSelection={namespace:r.namespace,units,feet:units.flatMap(u=>u.feet),stacks:units.flatMap(u=>u.stacks),surfaces:units.flatMap(u=>u.surfaces),volumes:units.flatMap(u=>u.volumes),portals:['B','L','H'].flatMap(k=>units.find(u=>u.kind===k)?.portals??[]),seats:units.flatMap(u=>u.seats),geometryValidated:false};
 const surfaces=new Set(q.surfaces.map(v=>v.id)),volumes=new Set(q.volumes.map(v=>v.id));
 const ids=[...q.feet,...q.stacks,...q.surfaces,...q.volumes,...q.portals,...q.seats].map(v=>v.id);
 if(new Set(ids).size!==ids.length||q.portals.some(v=>v.from!=='ground'&&!surfaces.has(v.from)||!surfaces.has(v.to))||q.seats.some(v=>!volumes.has(v.dependent)||!volumes.has(v.support))||q.stacks.some(v=>!surfaces.has(v.owner)))return fail('références absentes ou dupliquées');
 return {ok:true,selection:freeze(structuredClone(q))};
}
