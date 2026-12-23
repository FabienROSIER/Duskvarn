/** Genuine authored volet mounting, isolated opt-in LAB; no game entry imports. */
import * as T from 'three';
import {dentIsland} from './dent-terrain.ts';
import {dentVoletSite,dentVoletWind,type DentVoletStatus} from './dent-volet.ts';
import {makeDentVoletBlender} from './dent-volet-blender.ts';
import {constructionDeadline,constructionRetryUrl} from './construction-blender.ts';
import type {ExpeditionSession} from './expedition-session.ts';
type Asset=Awaited<ReturnType<typeof makeDentVoletBlender>>;
type Options={load?:(url:string)=>Promise<Asset>;url?:string;timeout?:number};
const VOLET_URL=new URL('../art/dent-volet/dent-volet.glb',import.meta.url).href;
export function makeDentVoletScene(seed:number,{load=makeDentVoletBlender,url=VOLET_URL,timeout=12000}:Options={}){
 const site=dentIsland(seed),placement=dentVoletSite(site),group=new T.Group();group.name='dent-volet-blender';group.visible=false;
 let model:Asset|undefined,objects:T.Group|undefined,taut:T.Mesh|undefined,slack:T.Mesh|undefined,owned:T.BufferGeometry[]=[],pending:Promise<void>|undefined,dead=false,attempt=0;
 let last:ExpeditionSession|undefined,status:DentVoletStatus['model']='attente';
 function sync(s:ExpeditionSession){
  if(dead)return;last=s;group.visible=!!model&&s.cloches.world.seed===seed&&!!s.dent?.seen&&!!s.dent.trip;
  const tension=group.visible&&s.dentVolet?.orientation===dentVoletWind(s.cloches.world);
  if(taut)taut.visible=tension;if(slack)slack.visible=!tension;
 }
 function mounted(a:Asset){
  const set=new T.Group(),clones:T.BufferGeometry[]=[];
  function part(key:'cadre'|'tendu'|'replie'|'liaison',name:string){
   const p=a.parts[key],g=p.geometry.clone();clones.push(g);
   const pos=g.getAttribute('position');
   for(let i=0;i<pos.count;i++){
    const x=placement.anchor.x+pos.getX(i),z=placement.anchor.z+pos.getZ(i),base=site.height({x,z});
    if(Math.hypot(x-site.center.x,z-site.center.z)>=2.4||site.standable({x,z}))throw Error('Volet : volume hors obstacle natif');
    pos.setXYZ(i,x,key==='liaison'?base+pos.getY(i):base+(placement.top-base)*pos.getY(i),z);
   }
   pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   const m=new T.Mesh(g,p.material);m.name=name;m.castShadow=m.receiveShadow=true;set.add(m);return m;
  }
  try{
   part('cadre','volet-cadre');const t=part('tendu','volet-tendu'),r=part('replie','volet-replie');t.visible=false;r.visible=true;part('liaison','volet-liaison');
   for(const [i,h] of placement.handles.entries()){
    const source=a.parts.poignee,p=source.geometry.getAttribute('position');
    for(let j=0;j<p.count;j++){
     const x=h.x+p.getX(j),z=h.z+p.getZ(j);if(Math.hypot(x-site.center.x,z-site.center.z)>=2.4||site.standable({x,z}))throw Error('Volet : poignée hors obstacle');
    }
    const m=new T.Mesh(source.geometry,source.material);m.name='volet-poignee-'+i;m.position.set(h.x,h.y-.4,h.z);m.castShadow=m.receiveShadow=true;set.add(m);
   }
   objects=set;owned=clones;taut=t;slack=r;group.add(set);model=a;if(last)sync(last);
  }catch(e){for(const g of clones)g.dispose();set.clear();throw e;}
 }
 function request(retry=false):Promise<void>|undefined{
  if(dead||model||pending||status==='indisponible'&&!retry)return pending;
  status='chargement';const n=++attempt;
  pending=constructionDeadline(()=>load(constructionRetryUrl(url,n)),timeout).then(a=>{if(dead){a.dispose();return;}try{mounted(a);status='blender';}catch(e){a.dispose();throw e;}}).catch(()=>{if(!dead)status='indisponible';}).finally(()=>{pending=undefined;});
  return pending;
 }
 return {group,request,sync,status:():DentVoletStatus=>({seed,model:status}),dispose(){if(dead)return;dead=true;status='indisponible';for(const g of owned)g.dispose();objects?.clear();model?.dispose();group.removeFromParent();group.clear();}};
}
