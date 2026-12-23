/** M3-B LAB-only protocol. No host/scene implementation; normal entry and renderer never import it. */
import {makeNativeLabOwnerCore} from './expedition-native-owner-core.ts';
import {makeMassifCampLabRepository,readMassifCampLabCopies,readMassifChantierLabCopies} from './expedition-massif-store.ts';
import {samePairRecord,type ExpeditionRecord} from './expedition-dent-store.ts';
import {saveExpedition} from './expedition-save.ts';
import type {DentOwner} from './expedition-dent-owner.ts';
import {guardedDentFrame,guardedDentAction,dentGouletPontonBlocked,type DentAssetStatus} from './dent-render-guard.ts';
import {nativeMassifPassage,nativeMassifDockTarget,interactNativeMassif} from './expedition-massif.ts';
import {nativeDentPassage} from './expedition-dent.ts';
import {enableNativeCombe,gatherNativeCombe,placeNativeMassifCamp,type CampKind} from './expedition-massif-camp.ts';
import {repairNativeChantier,removeNativeChantier,assembleNativeChantier} from './expedition-massif-chantier.ts';
import {interactClochesSession} from './cloches-session.ts';
import {stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {takeMoulinPlanks} from './moulin.ts';
import {initialMassifProfile,type MassifProfile} from './massif-terrain.ts';
import type {Helm,NavPoint} from './navigation.ts';
import type {P} from './world.ts';

type Model=DentAssetStatus['model'];
const necessary=['hero','canot','refuges','balise','combe','toit','feu'] as const;
export type MassifAssetStatus={seed:number;profile:MassifProfile}&Record<typeof necessary[number],Model>&{chantier?:Model};
/** Future host must read these statuses from the exact authored assets. No defaults, fallback, or concrete model claims. */
export type MassifModelGate={status():MassifAssetStatus;request():Promise<unknown>;dent:{status():DentAssetStatus};ordinaryReady():boolean;pontonReady():boolean};
type Repo=ReturnType<typeof makeMassifCampLabRepository>;
type Options={id:string;explicit:boolean;current:()=>boolean;locked:()=>boolean};
const no=(why='Modèles en attente ou carnet fermé.')=>({ok:false,why});
function massifReady(gate:MassifModelGate,seed:number,profile:MassifProfile,chantier=false){try{const st=gate.status();return st.seed===seed&&st.profile===profile&&necessary.every(k=>st[k]==='blender')&&(!chantier||st.chantier==='blender');}catch{return false;}}
function dentReady(gate:MassifModelGate,seed:number){try{const st=gate.dent.status();return st.seed===seed&&st.model==='blender';}catch{return false;}}
function ordinaryReady(gate:MassifModelGate){try{return gate.ordinaryReady()===true;}catch{return false;}}
function pontonReady(gate:MassifModelGate){try{return gate.pontonReady()===true;}catch{return false;}}
function owner(s:ExpeditionSession,row:ExpeditionRecord,repo:Repo,gate:MassifModelGate){
 const hasChantier=!!s.massifChantier,core=makeNativeLabOwnerCore(s,row,repo,hasChantier?readMassifChantierLabCopies:readMassifCampLabCopies);
 const seed=s.cloches.world.seed,profile=s.massif!.profile;
 const inMassif=()=>!!s.massif?.trip;
 const massAction=()=>core.active()&&inMassif()&&massifReady(gate,seed,profile,hasChantier);
 const ready=()=>core.active()&&(inMassif()?massifReady(gate,seed,profile,hasChantier):s.dent?.trip?dentReady(gate,seed):ordinaryReady(gate));
 return {...core,
  frame(dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false){if(!ready())return;if(s.dent?.trip&&!inMassif())guardedDentFrame(s,gate.dent.status(),dt,helm,dir,sprint);else stepExpeditionSession(s,dt,helm,dir,sprint);},
  action(){
   if(!ready())return no();
   if(inMassif())return nativeMassifDockTarget(s)==='dent'&&!dentReady(gate,seed)?no('Quai de la Dent en attente.'):interactNativeMassif(s);
   if(s.dent?.trip)return dentGouletPontonBlocked(s,pontonReady(gate))?no('Ponton du Goulet indisponible.'):guardedDentAction(s,gate.dent.status());
   return interactClochesSession(s.cloches);
  },
  /** Later passages remain opt-in in the same durable owner and store, never a new derive. */
  enterMassif(explicit:boolean){return ready()&&explicit===true&&nativeMassifPassage(s)&&massifReady(gate,seed,profile,hasChantier)?interactNativeMassif(s):no('Passe alpine ou modèles indisponibles.');},
  enterDent(explicit:boolean){return ready()&&explicit===true&&!s.massif?.trip&&!s.dent?.trip&&nativeDentPassage(s)&&dentReady(gate,seed)?guardedDentAction(s,gate.dent.status()):no('Passe Dent ou modèles indisponibles.');},
  enableCombe(explicit:boolean){return massAction()?enableNativeCombe(s,explicit):no();},
  gather(id?:string){return massAction()?gatherNativeCombe(s,id):no();},
  place(kind:CampKind,p:NavPoint,a=0){return massAction()?placeNativeMassifCamp(s,kind,p,a):no();},
  repairChantier(){return hasChantier&&massAction()?repairNativeChantier(s):no();},
  removeChantier(explicit:boolean){return hasChantier&&massAction()?removeNativeChantier(s,explicit):no();},
  assembleChantier(id:string){return hasChantier&&massAction()?assembleNativeChantier(s,id):no();},
  takePlanks(amount:number){return ready()&&!s.massif?.trip&&!s.dent?.trip?takeMoulinPlanks(s,amount):no();}
 };
}
export type MassifOwner=ReturnType<typeof owner>;
type Outcome={kind:'refused'|'created'}|{kind:'ready';owner:MassifOwner};
/** The two stores are independent. If the selection is revoked after commit, a copy can remain, never a mounted owner. */
export async function handoffMassifOwner(dent:DentOwner,repo:Repo,options:Options,gate:MassifModelGate,hasChantier=false):Promise<Outcome>{
 let committed=false,hold:Awaited<ReturnType<DentOwner['holdExact']>>=null;
 const failure=():Outcome=>({kind:committed?'created':'refused'});
 try{
  const source=dent.session,id=options.id,seed=source.cloches.world.seed,profile=initialMassifProfile(seed);
  const selected=()=>options.explicit===true&&options.id===id&&options.current()&&options.locked()&&dent.session===source&&nativeMassifPassage(source);
  if(!selected())return failure();
  hold=await dent.holdExact();if(!hold)return failure();
  const captured=hold,expected=captured.row,still=()=>selected()&&captured.valid()&&saveExpedition(source)===expected.primary;
  if(!still())return failure();
  const st=gate.status();if(st.seed!==seed||st.profile!==profile)return failure();
  await gate.request();const ready=()=>still()&&massifReady(gate,seed,profile,hasChantier);
  if(!ready())return failure();
  const row=await repo.deriveDent(id,expected,captured.sourceGet,true,ready);committed=true;
  if(!ready())return failure();
  const checked=await (hasChantier?readMassifChantierLabCopies:readMassifCampLabCopies)(row);if(checked.kind!=='stable'||!ready())return failure();
  const sourceLatest=await captured.sourceGet(expected.id);if(!sourceLatest||!samePairRecord(expected,sourceLatest)||!ready())return failure();
  // Read the target last: an independent writer can change it during the final source read.
  const latest=await repo.get(row.id);if(!latest||!samePairRecord(checked.sealed,latest)||!ready())return failure();
  // There is no await between exclusive source release and new owner construction.
  if(!captured.release())return failure();return {kind:'ready',owner:owner(checked.session,checked.sealed,repo,gate)};
 }catch{return failure();}finally{hold?.cancel();}
}
/** Explicit resume of the already durable Massif pair, no old Dent reader or new derive. */
export async function resumeMassifOwner(row:ExpeditionRecord,repo:Repo,explicit:boolean,current:()=>boolean,locked:()=>boolean,gate:MassifModelGate,hasChantier=false):Promise<MassifOwner|null>{
 try{
  const selected=structuredClone(row),still=()=>explicit===true&&current()&&locked();if(!still())return null;
  const check=await (hasChantier?readMassifChantierLabCopies:readMassifCampLabCopies)(selected);if(check.kind!=='stable'||!still())return null;
  const s=check.session,seed=s.cloches.world.seed,profile=s.massif!.profile;
  const observed=await repo.get(selected.id);if(!observed||!samePairRecord(selected,observed)||!still())return null;
  const st=gate.status();if(st.seed!==seed||st.profile!==profile)return null;
  await gate.request();const ready=()=>still()&&massifReady(gate,seed,profile,hasChantier)&&(s.massif?.trip?true:s.dent?.trip?dentReady(gate,seed):ordinaryReady(gate));
  if(!ready())return null;
  const latest=await repo.get(selected.id);if(!latest||!samePairRecord(selected,latest)||!ready())return null;
  return owner(s,check.sealed,repo,gate);
 }catch{return null;}
}
