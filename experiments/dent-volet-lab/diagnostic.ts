/** Standalone genuine GLBs and single native owner; test-only surface, no product mount. */
import * as T from 'three';
import fixtures from '../dent-render-lab/fixtures.json';
import {makeDentScene} from '../../src/dent-render-lab.ts';
import {makeDentVoletScene} from '../../src/dent-volet-visual.ts';
import {makeDentVoletBlender} from '../../src/dent-volet-blender.ts';
import {dentVoletSite,dentVoletWind,dentVoletBarrier,interactDentVolet,voletReach,type DentVoletOrientation} from '../../src/dent-volet.ts';
import {readNativeDentSave,readNativeDentVoletSave,deriveDentVoletCopy,saveExpedition} from '../../src/expedition-save.ts';
import {guardedDentFrame,guardedDentAction} from '../../src/dent-render-guard.ts';
import {presentationNativeDent,poseNativeDent} from '../../src/expedition-dent.ts';
import {isNight,type P} from '../../src/world.ts';
import type {Helm} from '../../src/navigation.ts';
const params=new URLSearchParams(location.search),seed=Number(params.get('seed')??42),fixture=params.get('fixture')==='night'?'refugeNight':'quay',f=fixtures.find(x=>x.seed===seed);if(!f)throw Error('fixture absente');
function read(raw:string){const r=readNativeDentVoletSave(raw);if(r.kind!=='composite'||r.session.cloches.world.seed!==seed)throw Error('Dent LAB invalide');return r.session;}
let s=read(f[fixture]),dent=makeDentScene(seed);
const transport:{url:string;state:'requested'|'decoded'|'disposed'|'rejected'}[]=[];
function buildVolet(){return makeDentVoletScene(seed,{load:async url=>{transport.push({url,state:'requested'});try{const a=await makeDentVoletBlender(url);transport.push({url,state:'decoded'});return {...a,dispose(){transport.push({url,state:'disposed'});a.dispose();}};}catch(e){transport.push({url,state:'rejected'});throw e;}}});}
let volet=buildVolet();
const scene=new T.Scene(),canvas=document.querySelector<HTMLCanvasElement>('#scene')!,renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
scene.add(dent.group,volet.group);
const sea=new T.Mesh(new T.PlaneGeometry(320,320),new T.MeshStandardMaterial({color:0x385768,roughness:.92}));sea.rotation.x=-Math.PI/2;sea.position.set(dent.site.center.x,-.035,dent.site.center.z);scene.add(sea);
const sun=new T.DirectionalLight(0xf3ead3,2.16);sun.position.set(dent.site.center.x-25,35,dent.site.center.z+37);scene.add(sun);
const fill=new T.HemisphereLight(0xd1e4e5,0x53635a,1.43);scene.add(fill);
const camera=new T.OrthographicCamera(),d=dent.site,anchor=dentVoletSite(d).anchor;
let yaw=.65,field=12.6,hidden=false,disposed=false,feedback='';
function draw(){
 const p=presentationNativeDent(s,volet.status());if(p)dent.sync(p.player,p.exposure.covered&&!p.atSea,!!s.dent?.seen);volet.sync(s);
 if(hidden)volet.group.visible=false;
 const night=isNight(s.cloches.world.t);scene.background=new T.Color(night?0x253858:0xa9c4cf);sun.intensity=night?1.28:2.16;sun.color.setHex(night?0xa8c1ff:0xf3ead3);fill.intensity=night?1.10:1.43;fill.color.setHex(night?0x859cdb:0xd1e4e5);
 const w=innerWidth,h=innerHeight,aspect=w/h;renderer.setSize(w,h,false);
 camera.left=-field*aspect/2;camera.right=field*aspect/2;camera.top=field/2;camera.bottom=-field/2;camera.near=.01;camera.far=150;
 const focus=new T.Vector3(anchor.x,d.height(anchor)+.4,anchor.z);camera.position.copy(focus).add(new T.Vector3(Math.sin(yaw)*27,27,Math.cos(yaw)*27));camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);renderer.render(scene,camera);
 canvas.dataset.dent=dent.status().model;canvas.dataset.model=volet.status().model;canvas.dataset.wind=dentVoletWind(s.cloches.world);
 canvas.dataset.guard=dentVoletBarrier(s,volet.status())?'oui':'non';canvas.dataset.lee=p?.exposure.leeward?'oui':'non';canvas.dataset.night=night?'oui':'non';
 canvas.dataset.pose=volet.group.getObjectByName('volet-tendu')?.visible?'tendu':volet.status().model==='blender'?'replie':'aucun';
 canvas.dataset.capability=s.dentVolet?'dent-volet.v1':'native-dent';canvas.dataset.triangles=String(renderer.info.render.triangles);
 document.querySelector('#status')!.textContent=volet.status().model+' · '+canvas.dataset.wind+' · '+canvas.dataset.pose;document.querySelector('#feedback')!.textContent=feedback;
}
function ensureVisible(){if(hidden)throw Error('Restaurer la vraie géométrie avant geste natif.');}
function step(dt:number,dir:P={x:0,z:0},helm:Helm={steer:0,throttle:0}){ensureVisible();guardedDentFrame(s,dent.status(),dt,helm,dir,false,volet.status());}
function act(orientation:DentVoletOrientation){ensureVisible();const r=interactDentVolet(s,orientation,volet.status());feedback=r.why;draw();return r;}
function copy(){ensureVisible();const r=deriveDentVoletCopy(saveExpedition(s),true,volet.status());if(r.ok)s=r.session;feedback=r.ok?'Copie native explicite':'Copie refusée';draw();return r.ok;}
function walk(q:P){
 for(let i=0;i<8000;i++){const p=presentationNativeDent(s,volet.status())!.player,dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.06){draw();return;}
  const before=s.cloches.world.t;step(1/60,{x:dx/L,z:dz/L});if(s.cloches.world.t===before)throw Error('Garde locale: pas refusé');
 }throw Error('Marche native non atteinte');
}
function row(q:P){for(let i=0;i<18000;i++){const p=poseNativeDent(s),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){draw();return;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));step(1/60,{x:0,z:0},{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}throw Error('Navigation native non atteinte');}
function reachPocket(sign?:number){
 const p=presentationNativeDent(s,volet.status());if(!p||p.atSea)throw Error('Dent à terre requise');
 if(p.exposure.covered){for(const q of [...d.west].reverse().slice(1))walk(q);}
 else if(Math.hypot(p.player.x-d.dock.land.x,p.player.z-d.dock.land.z)>.2)throw Error('Commencer au vrai quai ou refuge');
 const side=sign??(dentVoletWind(s.cloches.world)==='east'?-1:1);walk(d.at(side*2.3,1.9));if(!voletReach(s))throw Error('Poignée non atteinte');return {side,wind:dentVoletWind(s.cloches.world)};
}
function flank(){
 const p=presentationNativeDent(s,volet.status())!.player,sign=p.x<anchor.x?-1:1,t=s.cloches.world.t,temp=s.cloches.world.player.temp;
 walk(d.at(sign*5.4,1.9));walk(d.at(sign*2.3,1.9));return {dt:s.cloches.world.t-t,tempBefore:temp,tempAfter:s.cloches.world.player.temp};
}
function switchWind(){
 const previous=dentVoletWind(s.cloches.world);walk(d.dock.land);for(const q of d.west.slice(1))walk(q);if(!presentationNativeDent(s,volet.status())!.exposure.covered)throw Error('Attente vraie sous toit requise');
 // Diagnostic proof of actual native wind change, never a required player wait.
 let n=0;while(dentVoletWind(s.cloches.world)===previous&&n<3601){step(.25);n++;}if(n>=3601)throw Error('vent non renouvelé');for(const q of [...d.west].reverse().slice(1))walk(q);
 return reachPocket();
}
function ferryReturn(){walk(d.dock.land);if(!guardedDentAction(s,dent.status()).ok)throw Error('Embark refusé');const dock=s.cloches.world.chart.docks.shoal;
 for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);
 if(!guardedDentAction(s,dent.status()).ok)throw Error('Retour refusé');draw();return {region:s.cloches.world.region,died:s.cloches.world.died,trip:!!s.dent?.trip};
}
async function reloadVolet(retry=false){const pending=volet.request(retry);draw();await pending;draw();}
function dispose(){volet.dispose();disposed=true;draw();}
const api={
 snapshot:()=>saveExpedition(s),legacy:()=>readNativeDentSave(saveExpedition(s)).kind,status:()=>volet.status(),transport:()=>transport.slice(),
 meshes:()=>{const names:string[]=[];volet.group.traverse(o=>{if(o instanceof T.Mesh)names.push(o.name);});return names.sort();},
 reload:(raw:string)=>{ensureVisible();s=read(raw);draw();}, reachPocket,copy,act,flank,switchWind,ferryReturn,goQuay:()=>walk(d.dock.land),
 step:(dt=.25,dir:P={x:0,z:0})=>{step(dt,dir);draw();},
 view:(azimuth=.65,width=12.6)=>{yaw=azimuth;field=width;draw();},
 diagnosticHide:(b:boolean)=>{hidden=b;draw();},
 request:reloadVolet,dispose,rebuild:()=>{if(!disposed)throw Error('Démonter premier volet');volet=buildVolet();scene.add(volet.group);disposed=false;draw();void reloadVolet();}
};
declare global{interface Window{voletLab:typeof api;}}
window.voletLab=api;
document.querySelector<HTMLButtonElement>('#retry')!.onclick=()=>void reloadVolet(true);
document.querySelector<HTMLButtonElement>('#copy')!.onclick=()=>copy();
document.querySelector<HTMLButtonElement>('#east')!.onclick=()=>act('east');document.querySelector<HTMLButtonElement>('#west')!.onclick=()=>act('west');document.querySelector<HTMLButtonElement>('#fold')!.onclick=()=>act('replie');
document.querySelector<HTMLButtonElement>('#dispose')!.onclick=dispose;
addEventListener('resize',draw);draw();void dent.request()?.then(draw);void reloadVolet();
