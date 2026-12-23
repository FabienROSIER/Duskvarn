/** LAB-only native owner composition. Unused by main, normal renderer and E1. */
import {handoffDent} from './expedition-dent-handoff.ts';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionRecord} from './expedition-dent-store.ts';
import {makeNativeLabOwnerCore} from './expedition-native-owner-core.ts';
import {type ExpeditionSession} from './expedition-session.ts';
import {guardedDentFrame,guardedDentAction,dentGouletPontonBlocked} from './dent-render-guard.ts';
import type {makeDentScene} from './dent-render-lab.ts';
import type {Helm} from './navigation.ts';
import type {P} from './world.ts';
type Scene=Pick<ReturnType<typeof makeDentScene>,'request'|'status'>;
type Repo=ReturnType<typeof makeDentLabRepository>;
type Source=Parameters<typeof handoffDent>[0];
type Options=Omit<Parameters<typeof handoffDent>[2],'ensureModels'>;
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const modelReady=(scene:Scene,seed:number)=>{const status=scene.status();return status.seed===seed&&status.model==='blender';};
function owner(session:ExpeditionSession,row:ExpeditionRecord,repo:Repo,scene:Scene){
 const core=makeNativeLabOwnerCore(session,row,repo,readDentLabCopies);
 const {active}=core;
 return {
  ...core,
  /** Sole frame path: guarded native step, never an additional clock. */
  frame(dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false){if(active())guardedDentFrame(session,scene.status(),dt,helm,dir,sprint);},
  action(pontonReady=false){
   if(!active())return {ok:false,why:'Carnet fermé ou en conflit.'};
   if(dentGouletPontonBlocked(session,pontonReady))return {ok:false,why:'Ponton du Goulet indisponible · attends le vrai modèle.'};
   return guardedDentAction(session,scene.status());
  },

 };
}
export type DentOwner=ReturnType<typeof owner>;
type HandoffOutcome={kind:'refused'|'created'}|{kind:'ready';owner:DentOwner};
/** Strict new-copy gate. While ticket held, any loss of the loaded scene invalidates activation. */
export async function handoffDentOwner(source:Source,repo:Repo,options:Options,scene:Scene):Promise<HandoffOutcome>{
 const seed=(source.kind==='legacy'?source.session:source.mount.session).cloches.world.seed,id=options.id;
 let gated=false;
 const current=()=>options.explicit===true&&options.id===id&&options.current()&&(!gated||modelReady(scene,seed));
 const result=await handoffDent(source,repo,{...options,current,ensureModels:async()=>{
  if(scene.status().seed!==seed)return false;
  await scene.request();gated=modelReady(scene,seed);return gated;
 }});
 if(result.kind!=='ready')return result;
 return current()&&options.locked()&&modelReady(scene,seed)?{kind:'ready',owner:owner(result.session,result.row,repo,scene)}:{kind:'created'};
}
/**
 * Only explicit opt-in resumes an existing durable Dent record. A failed model is not readiness:
 * its local native guard remains in force, but the genuine sea/quay return is not disabled.
 * The host must hold the exclusive owner selection lock through installation, exactly as handoff.
 */
export async function resumeDentOwner(row:ExpeditionRecord,repo:Repo,explicit:boolean,current:()=>boolean,locked:()=>boolean,scene:Scene):Promise<DentOwner|null>{
 try{
  const selected=structuredClone(row),still=()=>explicit===true&&current()&&locked();
  if(!still())return null;
  const verified=await readDentLabCopies(selected);
  if(verified.kind!=='stable'||!still()||scene.status().seed!==verified.session.cloches.world.seed||!equal(await repo.get(selected.id),selected)||!still())return null;
  await scene.request(); // Failed load stays unavailable and guarded. Retry is explicit by the host.
  if(!still()||scene.status().seed!==verified.session.cloches.world.seed||!equal(await repo.get(selected.id),selected)||!still())return null;
  return owner(verified.session,verified.sealed,repo,scene);
 }catch{return null;}
}
