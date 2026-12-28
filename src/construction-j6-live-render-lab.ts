import {createConstructionDiagnosticDisplay} from './construction-diagnostic-render.ts';
import {a6AssemblyFailureClues,type ConstructionClue} from './construction-diagnostic-presentation.ts';
import {worldPoint} from './construction-mezzanine.ts';
/** J6 DEV renderer bridge. All geometry and payment originate in the native
 * paid assembly authority. It does not own a RAF, world, save or renderer. */
import * as T from 'three';
import {makeJ6DLPack} from './construction-j6-dl-loader.ts';
import {makeJ6BHPack,createJ6FullProjection,mountedJ6FullProjection} from './construction-j6-bh-loader.ts';
import {createJ6DLContentSeal,createJ6BHContentSeal} from './construction-j6-dl-content-lab.ts';
import {readJ6LiveVisualPlans,previewJ6LiveLab,commitJ6LiveLab,cancelJ6LiveLab,serialize,constructionGround,type State,type J6LiveTicket} from './world.ts';
import type {AuthorityIntent} from './construction-mezzanine-authority.ts';
import {assemblyRampMarkers,type AssemblyPlan,type AssemblyFailure} from './construction-mezzanine-assembly.ts';
type DL=Awaited<ReturnType<typeof makeJ6DLPack>>;type BH=Awaited<ReturnType<typeof makeJ6BHPack>>;
type Mount={root:T.Group;plan:AssemblyPlan;refId:string};
type Selection={owner:State;ticket:J6LiveTicket;raw:string;root:Mount;borrowed:boolean;presented:object|null;generation:number};
const refuse=(why:string)=>({ok:false as const,why});
export function createJ6LiveRenderLab(stage:T.Scene,urls={dl:new URL('./assets/construction-j6-dl.glb',import.meta.url).href,bh:new URL('./assets/construction-j6-bh.glb',import.meta.url).href}){
 let dl:DL|undefined,bh:BH|undefined,sealDL:ReturnType<typeof createJ6DLContentSeal>,sealBH:ReturnType<typeof createJ6BHContentSeal>,owner:State|undefined,selection:Selection|undefined,generation=0,dead=false,state:'waiting'|'loading'|'ready'|'error'='waiting';
 const mounts=new Map<string,Mount>(),clues=createConstructionDiagnosticDisplay(stage);
 let framePaid:State|undefined;
 function clearSelection(){
  clues.clear();const old=selection;selection=undefined;if(old){cancelJ6LiveLab(old.owner,old.ticket);if(!old.borrowed)old.root.root.removeFromParent();}
  for(const p of mounts.values())p.root.visible=true;framePaid=undefined;
 }
 function clear(){clearSelection();for(const p of mounts.values())p.root.removeFromParent();mounts.clear();owner=undefined;}
 function seals(){return !!dl&&!!bh&&!!sealDL?.verify()&&!!sealBH?.verify();}
 function mounted(m:Mount,s:State){return mountedJ6FullProjection(stage,m.root,dl?.model,bh?.model,s,m.plan);}
 async function load(){
  if(dead)return false;if(state==='ready'&&seals())return true;const n=++generation;clear();state='loading';
  dl?.dispose();bh?.dispose();dl=bh=undefined;sealDL=sealBH=null;
  const [a,b]=await Promise.allSettled([makeJ6DLPack(urls.dl),makeJ6BHPack(urls.bh)]);
  if(dead||n!==generation||a.status!=='fulfilled'||b.status!=='fulfilled'){if(a.status==='fulfilled')a.value.dispose();if(b.status==='fulfilled')b.value.dispose();if(n===generation&&!dead)state='error';return false;}
  const d=createJ6DLContentSeal(a.value.model),h=createJ6BHContentSeal(b.value.model);
  if(!d||!h){a.value.dispose();b.value.dispose();state='error';return false;}dl=a.value;bh=b.value;sealDL=d;sealBH=h;state='ready';return true;
 }
 function sync(s:State){
  if(dead)return false;if(owner!==s){clear();owner=s;}
  if(s.region!=='home'){clearSelection();for(const p of mounts.values())p.root.visible=false;return true;}
  const v=readJ6LiveVisualPlans(s);if(!v)return s.j6===undefined;
  if(s.j6?.version===2&&(!dl||!bh||state!=='ready'))return false;
  const refs=new Set(v.plans.map(p=>p.refId));
  for(const [id,m] of mounts)if(!refs.has(id)){m.root.removeFromParent();mounts.delete(id);}
  for(const p of v.plans){
   const old=mounts.get(p.refId);
   if(old?.plan===p.plan&&old.root.parent===stage){old.root.visible=selection?.root.refId!==p.refId||selection.borrowed;continue;}
   old?.root.removeFromParent();mounts.delete(p.refId);
   const root=createJ6FullProjection(dl?.model,bh?.model,s,p.plan,v.terrain,v.options(p.plan));if(!root)return false;
   stage.add(root);const m={root,plan:p.plan,refId:p.refId};if(!mounted(m,s)){root.removeFromParent();return false;}mounts.set(p.refId,m);
   root.visible=selection?.root.refId!==p.refId||selection.borrowed;
  }
  return true;
 }
 function prepare(s:State,intent:AuthorityIntent){
  clearSelection();if(dead||state!=='ready'||!seals()||!sync(s)||s.region!=='home')return refuse('Modèles 3D de la mezzanine indisponibles.');
  let diagnostic:AssemblyFailure|undefined;const q=previewJ6LiveLab(s,intent,d=>{diagnostic=d;});if(!q.ok){clues.reflect(a6AssemblyFailureClues(s,diagnostic),(x,z)=>constructionGround(s,x,z));return {...q,...(diagnostic?{diagnostic}:{})};}const v=readJ6LiveVisualPlans(s),plan=q.ticket.preview.plans.find(p=>p.refId===q.ticket.refId)?.plan;
  if(!v){cancelJ6LiveLab(s,q.ticket);return refuse('Terrain J6 indisponible.');}
  const actual=mounts.get(q.ticket.refId);let root:Mount|undefined,borrowed=false;
  if(plan){const mesh=createJ6FullProjection(dl?.model,bh?.model,s,plan,v.terrain,v.options(plan));if(mesh){stage.add(mesh);root={root:mesh,plan,refId:q.ticket.refId};}}
  else if(q.ticket.direction==='refund'&&actual){root=actual;borrowed=true;}
  if(!root||!mounted(root,s)){if(root&&!borrowed)root.root.removeFromParent();cancelJ6LiveLab(s,q.ticket);return refuse('L’aperçu 3D de la mezzanine est indisponible.');}
  if(actual&&!borrowed)actual.root.visible=false;
  selection={owner:s,ticket:q.ticket,raw:serialize(s),root,borrowed,presented:null,generation};
  if(plan&&q.ticket.direction==='debit'){
   const marks:ConstructionClue[]=plan.feet.map(f=>({kind:'support',point:worldPoint(plan.pose,f.x,f.z),y:f.tipY+f.embedMin})),ramp=assemblyRampMarkers(plan);
   if(ramp)for(const p of [ramp.foot,ramp.top,ramp.exit])marks.push({kind:'route',point:{x:p.x,z:p.z},y:p.y});
   clues.reflect(marks,(x,z)=>constructionGround(s,x,z));
  }
  return {ok:true as const,why:q.why,ticket:q.ticket};
 }
 function current(s:State,ticket:J6LiveTicket,deep:boolean){
  const r=selection;return !!r&&r.owner===s&&owner===s&&r.ticket===ticket&&r.generation===generation&&r.raw===serialize(s)&&mounted(r.root,s)&&(!deep||seals());
 }
 function beginFrame(s:State,renderer:T.WebGLRenderer,camera:T.Camera){
  framePaid=undefined;const r=selection;if(r)r.presented=null;if(!sync(s)){clues.clear();return ()=>false;}
  const candidate=r&&current(s,r.ticket,false)?r.root:undefined,watched=candidate?[candidate]:[...mounts.values()].filter(m=>m.root.visible),seen=new Set<Mount>();
  const endClues=clues.beginFrame(renderer,camera);
  const callbacks:Array<{mesh:T.Mesh;after:T.Mesh['onAfterRender']}>=[];
  for(const m of watched)m.root.traverse(o=>{if(o instanceof T.Mesh){const after=o.onAfterRender;callbacks.push({mesh:o,after});o.onAfterRender=function(...args){after.apply(this,args);if(args[0]===renderer&&args[1]===stage&&args[2]===camera&&args[3]===o.geometry&&args[4]===o.material)seen.add(m);};}});
  let ended=false;
  return (drawn:boolean)=>{if(ended)return false;ended=true;for(const x of callbacks)x.mesh.onAfterRender=x.after;endClues(drawn);
   if(!drawn||dead||owner!==s)return false;
   if(r&&selection===r&&candidate&&seen.has(candidate)&&current(s,r.ticket,false)){r.presented=Object.freeze({});return true;}
   if(!selection&&[...mounts.values()].every(p=>mounted(p,s))){framePaid=s;return true;}return false;
  };
 }
 function ready(s:State,ticket:J6LiveTicket){return !!selection?.presented&&current(s,ticket,true);}
 function confirm(s:State,ticket:J6LiveTicket){if(!ready(s,ticket)){clearSelection();return refuse('Aperçu exact J6 non rendu ou périmé.');}
  const r=selection!;selection=undefined;clues.clear();if(!r.borrowed)r.root.root.removeFromParent();for(const p of mounts.values())p.root.visible=true;
  const result=commitJ6LiveLab(s,ticket);framePaid=undefined;if(result.ok)sync(s);return result;
 }
 return Object.freeze({load,sync,prepare,ready,drawnClues:()=>clues.drawnClues(),presented:(s:State,ticket:J6LiveTicket)=>!!selection?.presented&&current(s,ticket,false),confirm,beginFrame,paidDrawn:(s:State)=>framePaid===s,clearSelection,clear,status:()=>state,authenticated:()=>state==='ready'&&seals(),dispose(){if(dead)return;dead=true;generation++;clear();clues.dispose();dl?.dispose();bh?.dispose();dl=bh=undefined;}});
}
