/** Private witness harness. Imports exact native state/steps, no product/main.ts changes.
 * Camera follows the established orthographic projection; controls are technical scripted route, not a player survey. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {massifBaseSite,massifActiveSite,presentationMassif,stepMassifSession,readMassifSession,saveMassifSession} from '../../src/massif.ts';
import {combeGeometry,combeNodes} from '../../src/massif-combe.ts';
import {beginHeatCharge,heatStonePresentation} from '../../src/massif-pierre.ts';
import {makeHeatStoneView} from '../../src/massif-pierre-visual.ts';
import {makeMassifCombeView} from '../../src/massif-combe-visual.ts';
import {makeMassifCampView} from '../../src/massif-camp-visual.ts';
import {makeAlpineLandmarks,makeAlpineTerrainLayer} from '../../src/massif-visual-terrain.ts';
import {makeBlenderHero} from '../../src/heros-blender.ts';
import {actionPose,type Action} from '../../src/hero-action.ts';
import {seaWeather,isNight,isWet} from '../../src/world.ts';
import {releaseStaticModel} from '../../src/detruire-maillage.ts';
import {witnessExtract} from './witness-transfer.ts';
import raw42 from './42.json?raw';import raw317 from './317.json?raw';
const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const canvas=$<HTMLCanvasElement>('scene'),q=new URLSearchParams(location.search),seed=q.get('seed')==='317'?317:42;
const s=readMassifSession(seed===317?raw317:raw42)!;if(!s)throw Error('Checkpoint natif illisible');
const base=massifBaseSite(s),g=combeGeometry(base),site=massifActiveSite(s),idle={steer:0,throttle:0};
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.07;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,12,-12,.18,176),sky=new T.Color(0xa8bbaf),fog=new T.Fog(0x9caea6,65,136);scene.background=sky;scene.fog=fog;
const sun=new T.DirectionalLight(0xffdb9c,2.1),fill=new T.HemisphereLight(0xe4d9b8,0x69787b,1.66);scene.add(sun,fill);
const terrain=makeAlpineTerrainLayer(site,'pierre-witness'),land=makeAlpineLandmarks(base,'pierre-witness'),combe=makeMassifCombeView(),camp=makeMassifCampView();
scene.add(terrain.group,land.group); // these have no fallback objects
function stoneUrl(fail=false,attempt=0){return fail?new URL('./not-a-real-stone.glb',location.href).href:new URL('../../art/massif-pierre-chauffe/PierreChauffe.glb',import.meta.url).href+(attempt?'?retry='+attempt:'');}
let attempt=0,stone=makeHeatStoneView(stoneUrl(q.get('fail')==='stone'));scene.add(stone.group);
let hero:Awaited<ReturnType<typeof makeBlenderHero>>,sled:T.Object3D,held:T.Mesh|null=null,baseReady=false,failedBase='',anim:Action|undefined,queue:{x:number;z:number}[]=[];
const initialT=s.core.world.t;let azimuth=0,zoom=.84,last=0,acc=0,frames=0,timeSteps=0,route='',moved=0,lastW=0,lastH=0,lastDpr=0,canonical=true;
const keys=new Set<string>(),focus=new T.Vector3();let initialized=false;
const loader=new GLTFLoader();
const btn=(id:string)=>$<HTMLButtonElement>(id);
const readyHero=async()=>{hero=await makeBlenderHero(new URL('../../src/assets/naufrage.glb',import.meta.url).href,(x,z)=>site.height({x,z}),new T.Group());};
const readySled=async()=>{const a=(await loader.loadAsync(new URL('../../src/assets/traineau-alpin.glb',import.meta.url).href)).scene;const mesh=a.getObjectByProperty('isMesh',true);if(!(mesh instanceof T.Mesh)||!(mesh.material instanceof T.MeshStandardMaterial)||!mesh.material.map){releaseStaticModel(a);throw Error('Traîneau GLB invalide');}sled=new T.Group();const carry=new T.Group();carry.position.set(0,.92,-.42);carry.rotation.x=-Math.PI/2;carry.add(a);sled.add(carry);};
function updateHero(speed:number,dt:number){
 const p=presentationMassif(s)!.player,h=site.height(p)+.032;hero.scene.position.set(p.x,h,p.z);hero.scene.rotation.y=p.a;
 const action=anim&&actionPose(anim,s.core.world.t);if(anim&&!action)anim=undefined;
 hero.update({x:p.x,y:h,z:p.z,heading:p.a,zone:'massif-'+base.profile,dt,speed,reduced:false,armed:false,elapsed:s.core.world.t,equippedPic:!!s.core.world.atelier?.pic,equippedCape:!!s.core.world.atelier?.cape,action});
 sled.position.copy(hero.scene.position);sled.rotation.y=p.a;sled.visible=s.sled?.mode==='carried';
 hero.scene.updateMatrixWorld(true);
}
async function initialize(){
 try{
  await Promise.all([readyHero(),readySled(),combe.ready,camp.ready,land.ready,stone.ready]);
  if(combe.status()!=='blender'||camp.status().roof!=='blender'||camp.status().fire!=='blender'||land.status().refuge!=='blender'||land.status().marker!=='blender')throw Error('Décor réel incomplet : aucun secours affiché');
  updateHero(0,0);
  // Existing GLB loaders of cape and pic are lazy; don't start the native clock or display fallback actors.
  for(let i=0;i<500&&(!hero.capeVisible||!hero.hasPic);i++){await new Promise(r=>setTimeout(r,20));updateHero(0,0);}
  if(!hero.capeVisible||!hero.hasPic)throw Error('Cape/pic Blender réels absents');
  scene.add(hero.scene,sled,combe.group,camp.group);baseReady=true;
 }catch(e){failedBase=String(e);$<HTMLElement>('result').textContent=failedBase;}
}
void initialize();
function bounds(o:T.Object3D|null|undefined){if(!o)return null;o.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(o),points:T.Vector3[]=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])points.push(new T.Vector3(x,y,z).project(camera));const X=points.map(p=>(p.x+1)*canvas.clientWidth/2),Y=points.map(p=>(1-p.y)*canvas.clientHeight/2);return {left:Math.min(...X),right:Math.max(...X),top:Math.min(...Y),bottom:Math.max(...Y)};}
function syncState(){
 const p=presentationMassif(s)!,w=s.core.world;
 terrain.sync(p.player,Math.max(28,Math.hypot(camera.right,camera.top/.707)+10));land.sync(p.player,p.exposure.covered);
 if(baseReady){
  combe.sync(s,p.combe);camp.sync(s);stone.sync(s,combe.model('combe-pierre-4'));
  if(held)held.visible=!anim&&s.heatStone?.kind==='carried';
 }
 const heat=heatStonePresentation(s),modelReady=baseReady&&stone.status()==='blender'&&stone.group.visible;
 if(frames%30===0){const raw=saveMassifSession(s);canonical=saveMassifSession(readMassifSession(raw)!)===raw;}
 canvas.dataset.state=JSON.stringify({seed,t:w.t,initialT,ticks:timeSteps,frames,player:p.player,temp:w.player.temp,hp:w.player.hp,bag:w.bag.pierre,left:combeNodes(s).find(n=>n.kind==='pierre')?.left,stone:s.heatStone,baseReady,failedBase,stoneStatus:stone.status(),sourceVisible:stone.group.visible,held:!!held?.visible,pic:hero?.picVisible??false,cape:hero?.capeVisible??false,fire:p.exposure.fire,atSea:p.atSea,route,moved,night:isNight(w.t),wet:isWet(w.t),zoom,azimuth,visibleCount:Number(stone.group.visible)+Number(!!held?.visible),sourceBounds:stone.group.visible?bounds(stone.group.getObjectByName('VeineFerrugineuse')):null,heldBounds:held?.visible?bounds(held):null,canonical});
 $<HTMLElement>('status').textContent=failedBase||(!baseReady?'Chargement des modèles réels…':`Combe / Naufragé / cape / pic / traîneau : Blender · pierre ${stone.status()}`);
 $<HTMLElement>('metrics').textContent=`Graine ${seed} · ${isNight(w.t)?'nuit':'jour'} · ${isWet(w.t)?'pluie':'sec'} · PV ${w.player.hp.toFixed(0)} · Chaleur ${w.player.temp.toFixed(1)} · galet ${(heat?.heat??0).toFixed(1)}/18 · stock ${w.bag.pierre}`;
 btn('mine').disabled=!modelReady||!heat?.ready||!!anim||queue.length>0;
 btn('camp').disabled=!baseReady||s.heatStone?.kind!=='carried'||!!anim||queue.length>0;
 btn('exit').disabled=!baseReady||s.heatStone?.kind!=='carried'||!!anim||queue.length>0||!p.exposure.fire;
 btn('heat').disabled=!baseReady||s.heatStone?.kind!=='carried'||s.heatStone.heat>=17.9999||s.heatStone.charging||!p.exposure.fire||queue.length>0;
 btn('retry').disabled=!baseReady||stone.status()!=='missing'||s.heatStone?.kind!=='source';
}
function msg(t:string){$('result').textContent=t;}
btn('mine').onclick=()=>{
 if(btn('mine').disabled||!stone.group.visible||stone.status()!=='blender'||!hero.hasPic)return;
 const r=witnessExtract(s,stone,hero);msg(r.why);if(!r.ok)return;
 held=r.mesh;
 anim={kind:'mine',start:s.core.world.t,node:'combe-pierre-4'};
};
btn('camp').onclick=()=>{if(btn('camp').disabled)return;queue=[{x:g.center.x-3.5,z:g.center.z+8},g.approaches[0]];route='vers foyer';};
btn('exit').onclick=()=>{if(btn('exit').disabled)return;queue=[{x:g.center.x+4,z:g.center.z+8},base.west[4]];route='hors foyer';};
btn('heat').onclick=()=>{if(btn('heat').disabled)return;const r=beginHeatCharge(s);msg(r.why);};
btn('rotate').onclick=()=>{azimuth=(azimuth+Math.PI/2)%(2*Math.PI);};
btn('zoom').onclick=()=>{zoom=zoom===.84?.42:.84;btn('zoom').textContent=`Zoom natif ${zoom===.84?'.42':'.84'}`;};
btn('retry').onclick=()=>{if(btn('retry').disabled)return;stone.dispose();stone=makeHeatStoneView(stoneUrl(false,++attempt));scene.add(stone.group);void stone.ready;};
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys.add(e.key);e.preventDefault();}});
addEventListener('keyup',e=>keys.delete(e.key));addEventListener('blur',()=>keys.clear());
function tick(){
 const before=presentationMassif(s)!.player;
 let dir={x:0,z:0};
 if(keys.size&&!anim){queue=[];route='manuel';dir={x:Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),z:Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))};}
 else if(queue.length&&!anim){const q=queue[0],dx=q.x-before.x,dz=q.z-before.z,L=Math.hypot(dx,dz);if(L<.11){queue.shift();if(!queue.length)route='arrivé';}else dir={x:dx/L,z:dz/L};}
 stepMassifSession(s,1/60,idle,dir);timeSteps++;const after=presentationMassif(s)!.player,dist=Math.hypot(after.x-before.x,after.z-before.z);moved+=dist;updateHero(dist*60,1/60);
}
const C=(x:number)=>new T.Color(x);
function paint(dt:number){
 const w=s.core.world,p=presentationMassif(s)!,cycle=w.t%900,weather=seaWeather(w.t),night=cycle>=694?.8:0,rain=cycle>=610&&cycle<873?weather.storm:0,dusk=cycle>=560&&cycle<650?.5:0;
 // Taken from the exact LAB105 camera and sky formulas: no enlarged object or artificial signal.
 sky.copy(C(0xa8bbaf)).lerp(C(0xb7a7a5),dusk*.69).lerp(C(0x71899a),rain*.48).lerp(C(0x384766),night*.78);
 fog.color.copy(sky);fog.near=67-night*3-rain*4;fog.far=142-night*18-rain*25;
 sun.color.copy(C(0xffe9c6)).lerp(C(0xffb477),dusk*.77).lerp(C(0xbdcddd),rain*.59).lerp(C(0xa6bce5),night*.96);sun.intensity=2.16-dusk*.18-rain*.68-night*.88;sun.position.set(-25-night*11,35-dusk*17+night*9,37-night*59);
 fill.color.copy(C(0xe4e9dc)).lerp(C(0xc0c8ce),rain*.65).lerp(C(0xa0b2d8),night*.87);fill.groundColor.copy(C(0x899282)).lerp(C(0x616d83),night);fill.intensity=1.43-dusk*.11-rain*.13-night*.33;
 const W=canvas.clientWidth,H=canvas.clientHeight,dpr=Math.min(1.25,devicePixelRatio||1);if(W!==lastW||H!==lastH||dpr!==lastDpr){renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);lastW=W;lastH=H;lastDpr=dpr;}
 const a=W/H,y=T.MathUtils.clamp(23.9+(1-a)*7.4,20.7,28.7)*zoom*.5;camera.left=-y*a;camera.right=y*a;camera.top=y;camera.bottom=-y;camera.updateProjectionMatrix();
 const f=new T.Vector3(p.player.x,site.height(p.player)+.39,p.player.z);focus.lerp(f,initialized?1-Math.exp(-dt*9):1);initialized=true;
 const pitch=.785,horizontal=Math.cos(pitch)*62;camera.position.set(focus.x+Math.sin(azimuth)*horizontal,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(azimuth)*horizontal);camera.lookAt(focus);camera.updateMatrixWorld(true);
 syncState();
 if(baseReady)combe.veil(camera,hero.scene.position.clone());
 renderer.render(scene,camera);frames++;
}
function loop(now:number){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(baseReady){acc+=dt;while(acc>=1/60){tick();acc-=1/60;}}paint(dt);requestAnimationFrame(loop);}
requestAnimationFrame(loop);
