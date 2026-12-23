/** Explicit isolated test surface. Uses native owner, no frame loop or product activation. */
import * as T from 'three';
import fixtures from './fixtures.json';
import {makeDentBlender} from '../../src/dent-blender.ts';
import {makeDentScene,dentMarkerPoint} from '../../src/dent-render-lab.ts';
import {dentAssetBarrier,guardedDentAction,guardedDentFrame} from '../../src/dent-render-guard.ts';
import {readNativeDentSave,saveExpedition} from '../../src/expedition-save.ts';
import {presentationNativeDent,poseNativeDent} from '../../src/expedition-dent.ts';
import {isNight,type P} from '../../src/world.ts';
import type {Helm} from '../../src/navigation.ts';
const params=new URLSearchParams(location.search),seed=Number(params.get('seed')??42),fixtureName=params.get('fixture')??'approachDay';
const f=fixtures.find(f=>f.seed===seed);if(!f)throw Error('Fixture seed indisponible');
if(!['quay','refuge','refugeDay','refugeNight','approachDay','approachNight','approachGate'].includes(fixtureName))throw Error('Fixture non autorisée');
function read(raw:string){const p=readNativeDentSave(raw);if(p.kind!=='composite')throw Error('Dent natif invalide');return p.session!;}
const transport:{url:string;state:'requested'|'decoded'|'disposed'|'rejected'}[]=[];
function buildScene(){return makeDentScene(seed,{load:async url=>{transport.push({url,state:'requested'});try{const a=await makeDentBlender(url);transport.push({url,state:'decoded'});return {...a,dispose(){transport.push({url,state:'disposed'});a.dispose();}};}catch(e){transport.push({url,state:'rejected'});throw e;}}});}
let s=read(f[fixtureName as 'quay']),dent=buildScene();
const scene=new T.Scene(),canvas=document.querySelector<HTMLCanvasElement>('#scene')!,renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
scene.add(dent.group);
const sea=new T.Mesh(new T.PlaneGeometry(320,320),new T.MeshStandardMaterial({color:0x385768,roughness:.92}));sea.rotation.x=-Math.PI/2;sea.position.set(dent.site.center.x,-.035,dent.site.center.z);sea.name='mer diagnostic';scene.add(sea);
const sun=new T.DirectionalLight(0xf3ead3,2.16);sun.position.set(dent.site.center.x-25,35,dent.site.center.z+37);scene.add(sun);
const fill=new T.HemisphereLight(0xd1e4e5,0x53635a,1.43);scene.add(fill);
const camera=new T.OrthographicCamera(),angle=()=>yaw,markPoint=dentMarkerPoint(dent.site)!;
let yaw=.65,field=22.15,aim:'player'|'refuge'|'amer'='player',hidden:'refuge'|'amer'|null=null,disposed=false,lastFeedback='';
type Vec={x:number;z:number};
function target(){const p=presentationNativeDent(s),v=aim==='refuge'?dent.site.shelter.center:aim==='amer'?markPoint:p?.player??dent.site.dock.land;return new T.Vector3(v.x,dent.site.height(v)+(aim==='amer'?1.15:1.4),v.z);}
function draw(){
 const p=presentationNativeDent(s);if(p)dent.sync(p.player,p.exposure.covered&&!p.atSea,!!s.dent?.seen);
 if(hidden==='amer'){const m=dent.group.getObjectByName('dent-amer');if(m)m.visible=false;}
 else if(hidden==='refuge'){dent.group.traverse(o=>{if(o.name.startsWith('dent-wall-')||o.name==='dent-roof')o.visible=false;});}
 // Restore actual mesh visibility after a paired diagnostic screenshot.
 else dent.group.traverse(o=>{if(o.name.startsWith('dent-wall-'))o.visible=true;});
 const night=isNight(s.cloches.world.t);scene.background=new T.Color(night?0x253858:0xa9c4cf);
 sun.intensity=night?1.28:2.16;sun.color.setHex(night?0xa8c1ff:0xf3ead3);fill.intensity=night?1.10:1.43;fill.color.setHex(night?0x859cdb:0xd1e4e5);
 const w=innerWidth,h=innerHeight,aspect=w/h;renderer.setSize(w,h,false);
 camera.left=-field*aspect/2;camera.right=field*aspect/2;camera.top=field/2;camera.bottom=-field/2;camera.near=.01;camera.far=150;
 const focus=target();camera.position.copy(focus).add(new T.Vector3(Math.sin(angle())*27,27,Math.cos(angle())*27));camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);renderer.render(scene,camera);
 canvas.dataset.model=dent.status().model;canvas.dataset.seed=String(seed);canvas.dataset.guard=dentAssetBarrier(s,dent.status())?'oui':'non';
 canvas.dataset.night=night?'oui':'non';canvas.dataset.triangles=String(renderer.info.render.triangles);canvas.dataset.calls=String(renderer.info.render.calls);
 canvas.dataset.covered=p?.exposure.covered?'oui':'non';canvas.dataset.marker=dent.group.getObjectByName('dent-amer')?.visible?'visible':'absent';
 document.querySelector('#status')!.textContent=dent.status().model;document.querySelector('#feedback')!.textContent=lastFeedback;
}
function ensureVisible(){if(hidden)throw Error('Diagnostic masqué: restaurer les vrais maillages avant tout pas ou action.');}
function step(dt:number,helm:Helm,dir:P={x:0,z:0}){ensureVisible();return guardedDentFrame(s,dent.status(),dt,helm,dir);}
function act(){ensureVisible();const r=guardedDentAction(s,dent.status());lastFeedback=r.why;draw();return r;}
function runRow(q:Vec){
 for(let i=0;i<18000;i++){const p=poseNativeDent(s),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){draw();return;}
 const a=Math.atan2(dx,dz)-p.heading,d=Math.atan2(Math.sin(a),Math.cos(a));step(1/60,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&L>.74?Math.min(.75,L*.48):0});}
 throw Error('Route native non atteinte');
}
async function request(retry=false){const pending=dent.request(retry);draw();await pending;draw();}
function dispose(){dent.dispose();disposed=true;draw();}
function projected(name:'refuge'|'amer'){
 scene.updateMatrixWorld(true);const box=new T.Box3();
 if(name==='amer'){const m=dent.group.getObjectByName('dent-amer');if(!m)return null;box.setFromObject(m);}
 else dent.group.traverse(o=>{if(o.name.startsWith('dent-wall-')||o.name==='dent-roof')box.expandByObject(o);});
 if(box.isEmpty())return null;
 const pts=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])pts.push(new T.Vector3(x,y,z).project(camera));
 return {left:Math.floor(Math.min(...pts.map(p=>(p.x+1)*innerWidth/2))),right:Math.ceil(Math.max(...pts.map(p=>(p.x+1)*innerWidth/2))),top:Math.floor(Math.min(...pts.map(p=>(1-p.y)*innerHeight/2))),bottom:Math.ceil(Math.max(...pts.map(p=>(1-p.y)*innerHeight/2)))};
}
const api={
 snapshot:()=>saveExpedition(s),status:()=>dent.status(),transport:()=>transport.slice(),source:()=>[f.source,f.backup],
 reload:(raw:string)=>{s=read(raw);if(s.cloches.world.seed!==seed)throw Error('seed différente');draw();},
 advance:(dt=.25,dir:P={x:0,z:0},helm:Helm={steer:0,throttle:0})=>{step(dt,helm,dir);draw();},
 engage:act,
 view:(a:'player'|'refuge'|'amer',azimuth=.65,width=22.15)=>{aim=a;yaw=azimuth;field=width;draw();},
 diagnosticHide:(a:'refuge'|'amer'|null)=>{hidden=a;draw();},
 projected,
 meshes:()=>{const names:string[]=[];dent.group.traverse(o=>{if(o instanceof T.Mesh)names.push(o.name);});return names.sort();},
 ferryReturn:()=>{if(!s.dent?.trip||s.dent.trip.nav.mode!=='moored')throw Error('Départ natif au quai requis');if(!act().ok)throw Error('Embark refusé');
  const dock=s.cloches.world.chart.docks.shoal,d=dent.site;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])runRow(q);if(!act().ok)throw Error('Retour refusé');return {region:s.cloches.world.region,died:s.cloches.world.died,trip:!!s.dent?.trip};},
 request,dispose,rebuild:()=>{if(!disposed)throw Error('Démonter le premier rendu');dent=buildScene();scene.add(dent.group);disposed=false;draw();void request();}
};
declare global{interface Window{dentLab:typeof api;}}
window.dentLab=api;
document.querySelector<HTMLButtonElement>('#retry')!.onclick=()=>void request(true);
document.querySelector<HTMLButtonElement>('#step')!.onclick=()=>api.advance(.25,{x:0,z:-1});
document.querySelector<HTMLButtonElement>('#act')!.onclick=()=>act();
document.querySelector<HTMLButtonElement>('#dispose')!.onclick=dispose;
addEventListener('resize',draw);draw();void request();
