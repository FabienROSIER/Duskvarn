/** Separate DEV diagnostic; no admission/app transition or storage mutation.
 * Same canonical renderer, stage and real historical fixture. */
import * as T from 'three';
import {makeRenderer} from '../../src/render.ts';import {createExpeditionStaticStage} from '../../src/alpine-static-stage.ts';
import {saveKey} from '../../src/carnets-accueil.ts';import {slotWriter} from '../../src/carnet-ecriture.ts';import {readClochesSession,saveClochesSession} from '../../src/cloches-session.ts';
import {readNativeMassifCampSave,saveExpedition} from '../../src/expedition-save.ts';import {presentationNativeMassif} from '../../src/expedition-massif.ts';
import {walkPreharvest} from './preharvest.ts';
import dent from '../dent-render-lab/fixtures.json' with {type:'json'};import massif from '../massif-native-render/fixtures.json' with {type:'json'};
const canvas=document.getElementById('canvas') as HTMLCanvasElement,state=document.getElementById('state')!,scope=document.getElementById('scope')!;
const button=(id:string)=>document.getElementById(id) as HTMLButtonElement;
const mountain=button('mountain'),west=button('west'),east=button('east'),close=button('close');
const selected=new URLSearchParams(location.search).get('fixture'),fixture=selected==='pre317'||selected==='pre42'?selected:'camp317',seed=fixture==='pre42'?42:317;
const original=fixture==='camp317'?massif['317-camp']:seed===42?massif['42-quay']:massif['317-quay'],r=readNativeMassifCampSave(original);
if(r.kind!=='composite')throw Error('Fixture native invalide');
const session=r.session,world=session.cloches.world,walk=fixture==='camp317'?null:walkPreharvest(session),raw=saveExpedition(session);
scope.textContent=fixture==='camp317'?'Camp payé historique 317, aucune pose ajoutée.':'Combe '+seed+' : vrai trajet natif depuis quai historique, avant récolte.';
const source=readClochesSession(dent.find(d=>d.seed===seed)!.source)!;const sourceRaw=saveClochesSession(source),subject={owner:{},epoch:{},session},sourceOwner={epoch:{},slotId:'1',session:source,writer:slotWriter(saveKey('1'),{raw:sourceRaw,backup:sourceRaw})};
const renderer=makeRenderer(canvas,{alpineLab:true}),host=await renderer.labAlpineHost?.(),camera=renderer.labMountainView?.();
if(!host||!camera)throw Error('Mode DEV alpine-lab explicite requis');
const stage=createExpeditionStaticStage(host.scene,()=>subject),binding={source:sourceOwner,sourceRaw,subject,raw,current:()=>true};renderer.draw(source.world,0);
const [receipt,model]=await Promise.all([stage.prepare(),host.prepare(binding)]);if(!receipt||!model||!stage.valid(receipt)||!host.ready(model,binding))throw Error('Modèles Massif canonical indisponibles');
const claim=host.claim(model,binding);if(!claim||!stage.show(receipt)||!claim.attachStage(()=>stage.group()))throw Error('Admission diagnostic refusée');
const lease=stage.acquireLive(receipt,()=>1);if(!lease)throw Error('Lease alpin absent');
const view={session,sync:()=>lease.sync(),frameToken:()=>lease.frameToken()};
if(!claim.bind(view,()=>stage.group())||!host.draw(view,0))throw Error('Rendu canonique Massif absent');
let pick:ReturnType<typeof camera.pick>=null;
function display(){
 const s=camera!.snapshot(),wide=s?.mode==='overview';mountain.hidden=false;mountain.setAttribute('aria-pressed',String(wide));west.hidden=east.hidden=close.hidden=!wide;
 state.textContent=s?.mode==='refused'?'Écran trop petit pour garder le naufragé lisible.':wide?'Vue montagne active · tap pour revenir près':'Prêt · cadrage proche';
}
function choose(want:boolean,side:-1|1=-1){
 pick=null;if(!claim!.actionReady()||!camera!.select(want,side)||!host!.draw(view,0)){state.textContent='Vue indisponible';return;}display();
}
mountain.onclick=()=>choose(camera!.snapshot()?.mode!=='overview');west.onclick=()=>choose(true,-1);east.onclick=()=>choose(true,1);close.onclick=()=>choose(false);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();choose(false);}});
canvas.addEventListener('click',e=>{
 if(camera!.snapshot()?.mode==='overview'){choose(false);return;} // consume tap, never target former distant pixel
 pick=claim!.actionReady()?camera!.pick(e.clientX,e.clientY):null;
});
window.addEventListener('resize',()=>{pick=null;if(host!.draw(view,0))display();});
const digest=async(text:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');
Object.defineProperty(window,'mountainDiagnostic',{value:{snapshot:async()=>{
 const c=camera!.snapshot();if(!c)throw Error('Caméra LAB indisponible');const root=stage.group()!,v=presentationNativeMassif(session)!;root.updateWorldMatrix(true,true);
 const skin=host!.scene.getObjectByName('Naufrage'),heroRoot=skin?.parent?.parent;
 if(!(skin instanceof T.SkinnedMesh)||!heroRoot||heroRoot.parent?.parent!==host!.scene)throw Error('Vrai Naufragé absent de la scène');
 const gearRegistry=JSON.parse(canvas.dataset.alpineGear!) as {axe:string;pic:string;cape:string};
 const owned={axe:!!world.axe,pic:!!world.atelier?.pic,cape:!!world.atelier?.cape};
 const gear={axe:owned.axe?gearRegistry.axe:'none',pic:owned.pic?gearRegistry.pic:'none',cape:owned.cape?gearRegistry.cape:'none'};
 const visibleHeroMeshes:{name:string;mesh:string;geometry:string;material:string}[]=[],axeNodes:{name:string;mesh:string;geometry:string;material:string;triangles:number;chain:{name:string;visible:boolean}[];visible:boolean}[]=[];
 const identity=(o:T.Mesh)=>({name:o.name,mesh:o.uuid,geometry:o.geometry.uuid,material:(o.material as T.Material).uuid});
 heroRoot.traverseVisible(o=>{if(o instanceof T.Mesh)visibleHeroMeshes.push(identity(o));});
 heroRoot.traverse(o=>{if(o instanceof T.Mesh&&['Hache_de_silex','Hache1','Hache2'].includes(o.name)){const chain:{name:string;visible:boolean}[]=[];for(let n:T.Object3D|null=o;n;n=n.parent)chain.push({name:n.name||n.type,visible:n.visible});axeNodes.push({...identity(o),triangles:(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3,chain,visible:chain.every(n=>n.visible)});}});
 const modelIds:{name:string;unit:string;mesh:string;geometry:string;material:string}[]=[],landmarks:{name:string;unit:string;inFrame:boolean;ndc:number[]}[]=[];let stageMeshes=0;
 const proj=new T.Matrix4().fromArray(c.projection),inv=new T.Matrix4().fromArray(c.inverse);
 root.traverseVisible(o=>{if(!(o instanceof T.Mesh))return;stageMeshes++;const unit=o.userData.assetUnit;if(typeof unit!=='string')return;modelIds.push({name:o.name,unit,mesh:o.uuid,geometry:o.geometry.uuid,material:(o.material as T.Material).uuid});if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const box=o.geometry.boundingBox;if(!box)return;const q=box.getCenter(new T.Vector3()).applyMatrix4(o.matrixWorld).applyMatrix4(inv).applyMatrix4(proj);landmarks.push({name:o.name,unit,inFrame:Math.abs(q.x)<=1&&Math.abs(q.y)<=1&&Math.abs(q.z)<=1,ndc:q.toArray()});});
 const rect=canvas.getBoundingClientRect(),heights:number[]=[];
 for(let i=0;i<17;i++)for(let j=0;j<17;j++){const hit=camera!.pick(rect.left+(j+.5)*rect.width/17,rect.top+(i+.5)*rect.height/17);if(hit)heights.push(hit.y);}
 return {fixture,walk,ready:claim!.actionReady(),unchanged:saveExpedition(session)===raw&&saveClochesSession(source)===sourceRaw,stateSha:await digest(saveExpedition(session)),sourceSha:await digest(sourceRaw),resources:session.massifCamp?.nodes?.map(n=>n.left),paidCamp:!!session.massifCamp?.roof,pose:JSON.parse(canvas.dataset.alpinePose!),gear,gearRegistry,owned,axeMode:canvas.dataset.axe,visibleHeroMeshes,axeNodes,canvas:document.querySelectorAll('canvas').length,contexts:(window as any).mountainContexts??null,view:c,stageMeshes,modelIds,landmarks,survey:{hits:heights.length,min:heights.length?Math.min(...heights):null,max:heights.length?Math.max(...heights):null},pick,pickError:pick?Math.abs(v.height(pick.x,pick.z)-pick.y):null};
}}});
display();
window.addEventListener('pagehide',()=>{lease.dispose();claim.retire();renderer.dispose();},{once:true});
