/**
 * Tranche A, laboratoire, volontairement non importée par le jeu.
 * Ce codec ne crée aucun node, ne choisit aucun emplacement, ne paie/récolte
 * rien et n'écrit jamais dans un carnet. Il ne rend pas une session jouable.
 */
import {futureClochesSession,readClochesSession,saveClochesSession} from './cloches-session.ts';
import type {SlotBytes} from './carnet-ecriture.ts';

export const AULNAIE_RESOURCES_CAPABILITY='aulnaie-ressources.v1' as const;
export const AULNAIE_FIBRE_ID='aulnaie:oseraie:fibre-1' as const;
const FIELD='aulnaieResources', LIMIT=170_000, MAX=3, REGROW=900;
type Obj=Record<string,unknown>;
export type AulnaieFamily=Readonly<{id:typeof AULNAIE_FIBRE_ID;left:number;regrowAt?:number}>;
type Options=Readonly<{lab?:true}>;
export type AulnaieRead=
 |{status:'ordinary';raw:string}
 |{status:'invalid'|'protected';raw:string}
 |{status:'lab';raw:string;baseRaw:string;family:AulnaieFamily};
type AulnaiePair =
 |{status:'ordinary'} // le lecteur normal conserve toute sa responsabilité
 |{status:'protected';selectedRaw:null;canRotate:false}
 |{status:'lab';selectedRaw:string;baseRaw:string;family:AulnaieFamily;canRotate:false};

const object=(o:unknown):o is Obj=>!!o&&typeof o==='object'&&!Array.isArray(o);
const own=(o:Obj,k:string)=>Object.hasOwn(o,k);
function parse(raw:string):Obj|null{
 if(raw.length>LIMIT)return null;
 try{const j:unknown=JSON.parse(raw);return object(j)?j:null;}catch{return null;}
}
function token(v:unknown){return typeof v==='string'&&v.startsWith('aulnaie-ressources.');}
function reservedInMaps(j:Obj){
 const voyage=object(j.voyage)?j.voyage:{};
 return [j.delta,j.regrowth,voyage.delta,voyage.regrowth].some(m=>object(m)&&Object.keys(m).some(k=>k.startsWith('aulnaie:')));
}
function reserved(j:Obj){
 return own(j,FIELD)||(Array.isArray(j.requires)&&j.requires.some(token))||reservedInMaps(j);
}
function trace(j:Obj){
 // Protect even a malformed token not inside its normal array, including JSON escapes.
 const canonical=JSON.stringify(j);
 return reserved(j)||canonical.includes('aulnaie-ressources.')||canonical.includes('aulnaie:')||canonical.includes(FIELD);
}
function family(value:unknown,t:number):AulnaieFamily|null{
 if(!object(value)||value.id!==AULNAIE_FIBRE_ID||typeof value.left!=='number'||
  !Number.isInteger(value.left)||Object.is(value.left,-0)||value.left<0||value.left>MAX||
  Object.keys(value).some(k=>k!=='id'&&k!=='left'&&k!=='regrowAt'))return null;
 const left=value.left;
 if(left===0){
  const at=value.regrowAt;
  // Une repousse peut être en retard (avatar/ouvrage près du node) : pas de borne
  // inférieure relative à l'heure courante, mais jamais une date créée hors monde.
  if(typeof at!=='number'||!Number.isFinite(at)||at<REGROW||at>t+REGROW)return null;
  return Object.freeze({id:AULNAIE_FIBRE_ID,left,regrowAt:at});
 }
 if(own(value,'regrowAt'))return null;
 return Object.freeze({id:AULNAIE_FIBRE_ID,left});
}

/** Produit une copie canonique de laboratoire, jamais une écriture.
 * v6–9 gardent leur numéro et leurs jetons existants. v1–5 ne s'élargissent
 * pas implicitement : le premier accès réel aux îlots est v6 ou plus.
 */
export function encodeAulnaieCarnet(baseRaw:string,value:unknown):string|null{
 const j=parse(baseRaw);
 if(!j||trace(j)||![6,7,8,9].includes(j.version as number)||futureClochesSession(baseRaw))return null;
 const session=readClochesSession(baseRaw);
 if(!session||!session.world.shoalVisited||saveClochesSession(session)!==baseRaw)return null;
 const f=family(value,session.world.t);
 if(!f)return null;
 const marked=JSON.stringify({...j,requires:[...(Array.isArray(j.requires)?j.requires:[]),AULNAIE_RESOURCES_CAPABILITY],[FIELD]:f});
 return marked.length<=LIMIT?marked:null;
}

/** Sans opt-in, toute trace réservée ou future reste protégée.
 * Les vieux carnets ordinaires sont délivrés octet pour octet, sans codec nouveau.
 * Un ancien lecteur ne garantit pas la protection si un attaquant retire TOUS
 * les indices de capacité et de données ; cette limite ne peut être réparée rétroactivement.
 */
export function readAulnaieCarnet(raw:string,options:Options={}):AulnaieRead{
 const protectedCopy={status:'protected',raw} as const;
 const j=parse(raw);
 if(!j)return raw.includes(FIELD)||raw.includes('aulnaie-ressources.')||raw.includes('aulnaie:')?protectedCopy:{status:'invalid',raw};
 if(!reserved(j)){
  if(trace(j)||futureClochesSession(raw))return protectedCopy;
  return readClochesSession(raw)?{status:'ordinary',raw}:{status:'invalid',raw};
 }
 if(options.lab!==true||reservedInMaps(j))return protectedCopy;
 if(!Array.isArray(j.requires)||j.requires.length>32||
    j.requires.at(-1)!==AULNAIE_RESOURCES_CAPABILITY||
    j.requires.filter(token).length!==1||!own(j,FIELD))return protectedCopy;
 const base={...j},requires=j.requires.slice(0,-1),value=j[FIELD];
 delete base[FIELD];
 if(requires.length)base.requires=requires;
 else delete base.requires;
 const baseRaw=JSON.stringify(base);
 // encode performs actual legacy validation and canonical checks, including old
 // wrappers, their required token order and the actual world clock.
 const marked=encodeAulnaieCarnet(baseRaw,value);
 if(marked!==raw)return protectedCopy;
 const session=readClochesSession(baseRaw)!;
 const f=family(value,session.world.t)!;
 return {status:'lab',raw,baseRaw,family:f};
}

/** Inspection pure, pas de slotWriter ni de rotation pour le laboratoire.
 * Toute paire non identique qui comprend un acquis Aulnaie est explicitement
 * non ordonnée pour cette tranche : même base apparente ou quantité supérieure
 * ne prouve pas une trajectoire plus récente (la ressource repousse).
 */
export function inspectAulnaiePair(pair:Readonly<SlotBytes>,options:Options={}):AulnaiePair{
 const blocked={status:'protected',selectedRaw:null,canRotate:false} as const;
 const primary=pair.raw===null?null:readAulnaieCarnet(pair.raw,options);
 const backup=pair.backup===null?null:readAulnaieCarnet(pair.backup,options);
 if(primary?.status==='protected'||backup?.status==='protected')return blocked;
 const advanced=primary?.status==='lab'?primary:backup?.status==='lab'?backup:null;
 if(!advanced)return {status:'ordinary'};
 if(pair.raw!==null&&pair.backup!==null&&pair.raw!==pair.backup)return blocked;
 return {status:'lab',selectedRaw:advanced.raw,baseRaw:advanced.baseRaw,family:advanced.family,canRotate:false};
}
