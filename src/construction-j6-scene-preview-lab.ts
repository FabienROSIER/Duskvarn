/** LAB read-only presenter. Actual stage/owner are supplied by the canonical
 * renderer only in the private dev build. No CAS ticket or paid method exposed. */
import type {Group,Object3D} from 'three';
import {createJ6NativeDLReadOnlyLab} from './construction-j6-native-cas-dl-lab.ts';
import {j6ReadOnlyQuote,j6PlanFacts} from './construction-j6-ui.ts';
import {previewJ6NativeReadOnly,stock,type State} from './world.ts';
import type {AuthorityIntent} from './construction-mezzanine-authority.ts';
export type J6SceneContext={stage:Object3D;owns(owner:State):boolean};
export type J6SceneIntent=Extract<AuthorityIntent,{action:'new'}>;
export type J6SceneView={status:'loading'|'unavailable'|'suspended'|'updating'|'refused'|'readonly';reason:string;confirmEnabled:false;root?:Group;quote?:ReturnType<typeof j6ReadOnlyQuote>;facts?:ReturnType<typeof j6PlanFacts>};
const view=(status:J6SceneView['status'],reason:string):J6SceneView=>({status,reason,confirmEnabled:false});
const poseKey=(i:J6SceneIntent)=>JSON.stringify([i.kind,i.pose.x,i.pose.z,i.pose.a,i.mode,i.perimeter??null]);
const stateKey=(s:State)=>JSON.stringify([s.seed,s.region,s.nav.mode,s.serial,s.player.x,s.player.z,s.player.hp,s.j2,s.j6,s.choice,s.buildings,s.bag,s.atelier,s.carrelet,s.nodes.map(n=>[n.id,n.left])]);
const funds=(s:State)=>({bag:{bois:s.bag.bois,pierre:s.bag.pierre},atelier:{planche:stock(s).planche,corde:stock(s).corde}});
export function createJ6ScenePreviewLab(context:J6SceneContext,fetchRaw:(attempt:number,signal:AbortSignal)=>Promise<ArrayBuffer>,timeout=12000){
 let bridge=createJ6NativeDLReadOnlyLab(context.stage),owner:State|undefined,model:'idle'|'loading'|'ready'|'failed'='idle',closed=false,attempt=0,count=0;
 let pending:{abort:AbortController;timer:ReturnType<typeof setTimeout>;promise:Promise<void>}|undefined;
 let lastPose='',lastKey='',lastSample=-Infinity,lastDerive=-Infinity,current=view('suspended','Aperçu LAB fermé.');
 function clearRoot(){if(current.root)bridge.clear();current=view('updating','Actualisation du devis LAB · pose indisponible.');lastKey='';}
 function resetTransport(keepOwner:boolean){
  if(pending){pending.abort.abort();clearTimeout(pending.timer);pending=undefined;}
  bridge.dispose();bridge=createJ6NativeDLReadOnlyLab(context.stage);model='idle';if(!keepOwner)owner=undefined;else if(owner)bridge.bind(owner);
 }
 function request(){
  if(closed||!owner||pending||model!=='idle')return false;
  const actual=bridge,abort=new AbortController(),n=++attempt;model='loading';current=view('loading','Chargement du vrai modèle Blender J6.');
  const record={abort,timer:setTimeout(()=>{if(pending!==record)return;resetTransport(true);model='failed';current=view('unavailable','Délai du modèle J6 dépassé · Réessayer.');},timeout),promise:Promise.resolve()};pending=record;
  let raw:Promise<ArrayBuffer>;try{raw=fetchRaw(n,abort.signal);}catch(e){raw=Promise.reject(e);}
  record.promise=raw.then(async bytes=>{if(pending!==record)return;const ok=await actual.load(bytes);if(pending!==record)return;if(!ok)throw Error('Modèle J6 refusé.');model='ready';current=view('updating','Modèle auteur chargé · devis LAB à vérifier.');lastSample=-Infinity;},()=>{throw Error('Transport J6 indisponible.');}).catch(()=>{if(pending===record){model='failed';current=view('unavailable','Modèle Blender J6 indisponible · Réessayer.');}}).finally(()=>{if(pending===record){clearTimeout(record.timer);pending=undefined;}});
  return true;
 }
 function leave(){clearRoot();resetTransport(false);lastPose='';lastSample=lastDerive=-Infinity;current=view('suspended','Aperçu LAB fermé.');}
 function suspend(){if(current.status!=='suspended'){clearRoot();if(pending)resetTransport(true);lastPose='';lastSample=lastDerive=-Infinity;current=view('suspended','Aperçu LAB suspendu.');}return current;}
 function refresh(s:State,intent:J6SceneIntent,allowed:boolean,now:number):J6SceneView{
  if(closed)return current;
  if(!context.owns(s)){if(owner)leave();return current;}
  if(owner!==s){leave();owner=s;bridge.bind(s);}
  if(!allowed||!['D','L'].includes(intent.kind))return suspend();
  if(model==='idle')request();
  if(model==='loading')return current=view('loading','Chargement du vrai modèle Blender J6.');
  if(model==='failed')return current=view('unavailable','Modèle Blender J6 indisponible · Réessayer.');
  const pKey=poseKey(intent);
  if(pKey!==lastPose){clearRoot();lastPose=pKey;}
  if(now-lastSample<130)return current;
  lastSample=now;
  const key=stateKey(s)+'|'+pKey;
  if(key===lastKey&&now-lastDerive<500)return current;
  lastKey=key;lastDerive=now;count++;
  let shown=bridge.observe(s,intent);
  if(!shown.ok){if(bridge.present(s,intent))shown=bridge.observe(s,intent);}
  if(!shown.ok){bridge.clear();const {kind,pose,mode,perimeter}=intent;if(kind!=='D'&&kind!=='L')return current=view('refused','Famille LAB indisponible.');const q=previewJ6NativeReadOnly(s,{kind,pose,mode,...(perimeter?{perimeter}:{})});const quote=j6ReadOnlyQuote(q,funds(s));return current={...view('refused',q.ok?shown.why:q.why),quote};}
  return current={...view('readonly',shown.why),root:shown.root,quote:j6ReadOnlyQuote(shown,shown.stock),facts:j6PlanFacts(shown.plan)};
 }
 function retry(){if(model!=='failed'||!owner||closed)return false;resetTransport(true);return request();}
 function dispose(){if(closed)return;leave();bridge.dispose();closed=true;}
 return Object.freeze({refresh,retry,suspend,leave,dispose,settled:()=>pending?.promise??Promise.resolve(),derivations:()=>count,status:()=>current});
}
