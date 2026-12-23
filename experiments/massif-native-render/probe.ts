import * as T from 'three';
import fixtures from './fixtures.json' with {type:'json'};
import {makeMassifNativeScene} from '../../src/massif-native-scene.ts';
import {readNativeMassifCampSave,saveExpedition} from '../../src/expedition-save.ts';
import {presentationNativeMassif} from '../../src/expedition-massif.ts';
const canvas=document.querySelector<HTMLCanvasElement>('#stage')!,label=document.querySelector<HTMLElement>('#label')!;
const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});renderer.setPixelRatio(1);
const scene=new T.Scene();scene.background=new T.Color(0x9caec0);scene.add(new T.HemisphereLight(0xdce9f7,0x82919e,2.1));const sun=new T.DirectionalLight(0xffeed9,2.7);sun.position.set(-20,80,40);scene.add(sun);
const water=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshStandardMaterial({color:0x426e85,roughness:.7,metalness:.1}));water.rotation.x=-Math.PI/2;water.position.set(170,.045,-210);scene.add(water); // diagnostic environment, not a second native world or product ocean.
const cam=new T.OrthographicCamera(-12,12,12,-12,.1,240);let stage:ReturnType<typeof makeMassifNativeScene>|undefined;let seed=0;let snapshot='';
function drawEmpty(){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);renderer.render(scene,cam);}
function select(s:number,timeout=12000){stage?.dispose();seed=s;snapshot='';stage=makeMassifNativeScene(seed,{timeout});scene.add(stage.group);drawEmpty();return stage.status();}
async function request(retry=false){if(!stage)throw Error('select first');await stage.request(retry);drawEmpty();return stage.status();}
function draw(name:string){if(!stage)throw Error('select first');const raw=fixtures[(seed+'-'+name) as keyof typeof fixtures];if(!raw)throw Error('snapshot absent');const parsed=readNativeMassifCampSave(raw);if(parsed.kind!=='composite')throw Error('snapshot non native');const v=presentationNativeMassif(parsed.session);if(!v)throw Error('Massif hors trajet');
 const show=stage.sync(parsed.session,0,true);if(saveExpedition(parsed.session)!==raw)throw Error('lecture rendu non pure');snapshot=name;label.textContent='LAB · '+seed+' · '+name+(show?' · modèles chargés':' · modèles en attente');
 const p=v.player,h=v.atSea?.4:v.site.height(p),reach=name==='quay'?10:name==='camp'?9:12,aspect=canvas.clientWidth/canvas.clientHeight;
 cam.left=-reach*aspect;cam.right=reach*aspect;cam.top=reach;cam.bottom=-reach;cam.position.set(p.x+20,h+30,p.z+34);cam.lookAt(p.x,h+.4,p.z);cam.updateProjectionMatrix();renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);renderer.render(scene,cam);
 return {show,byteExact:saveExpedition(parsed.session)===raw,status:stage.status(),canvas:[canvas.width,canvas.height]};
}
function inspect(){if(!stage)return null;const p=stage.group;return {visible:p.visible,snapshot,actual:['massif-marker','massif-refuge-0-wall-0','massif-camp-cloth','massif-camp-post-0','massif-hearth','combe-bois-1'].map(n=>({name:n,exists:!!p.getObjectByName(n),visible:p.getObjectByName(n)?.visible??false})),status:stage.status(),webgl:!!renderer.getContext()};}
Object.assign(window,{massifProbe:{select,request,draw,inspect,dispose(){stage?.dispose();stage=undefined;renderer.dispose();water.geometry.dispose();water.material.dispose();}}});
