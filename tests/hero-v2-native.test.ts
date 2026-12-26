import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Group,Matrix4,Mesh,MeshStandardMaterial,Texture,Vector3,Quaternion} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {inspectHeroUpgradePack} from '../src/hero-upgrade-native.ts';
import {makeBlenderHero,type HeroFrame} from '../src/heros-blender.ts';
import {actionPose} from '../src/hero-action.ts';
const root=new URL('../src/assets/',import.meta.url),v2='heros-lisibilite-v2.glb',prior='heros-lisibilite.glb',antique='heros-ameliorations.glb';
const assetSize=(name:string)=>name===v2||name===prior?[512,256]:name===antique?[512,128]:name==='naufrage.glb'?[512,512]:[256,128];
async function real(name:string,loader=new GLTFLoader()){
 const raw=await readFile(new URL(name,root)),[width,height]=assetSize(name);loader.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new Texture({width,height}));}}));
 return loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),root.href);
}
test('V2 : vrai nouveau pack accepté exactement, ancien pack refusé et atlas/longueurs contrôlés',async()=>{
 const b=await readFile(new URL(v2,root));assert.equal(createHash('sha256').update(b).digest('hex'),'9923d9181663e8878a758140b47a3e186313edaff26d0bdf24c6d0479d0179f0');assert.equal(b.length,190864);
 const a=(await real(v2)).scene;assert.equal(inspectHeroUpgradePack(a),true,'vrai V2 authentique, pas ancien secours');
 assert.equal(inspectHeroUpgradePack((await real(prior)).scene),false,'vrai pack v1 sous URL v2 doit refuser');assert.equal(inspectHeroUpgradePack((await real(antique)).scene),false);
 const mesh=a.getObjectByName('Hache1') as Mesh;assert.ok(mesh instanceof Mesh);const g=mesh.geometry;assert.equal(g.getAttribute('position').count,598);assert.equal(g.index!.count,834);const mat=mesh.material as MeshStandardMaterial,im=mat.map!.image;mat.map!.image={width:512,height:128};assert.equal(inspectHeroUpgradePack(a),false,'atlas incorrect');mat.map!.image=im;
 const before=g.getAttribute('position');g.deleteAttribute('position');assert.equal(inspectHeroUpgradePack(a),false);g.setAttribute('position',before);
 const p=mesh.geometry.getAttribute('uv'),x=p.getX(0);p.setX(0,NaN);assert.equal(inspectHeroUpgradePack(a),false);p.setX(0,x);assert.equal(inspectHeroUpgradePack(a),true);
});
type Hero=Awaited<ReturnType<typeof makeBlenderHero>>;
const dt=1/60,base:HeroFrame={x:0,y:0,z:0,heading:0,zone:'hero-v2-real',dt,speed:0,reduced:false,elapsed:0,armed:false};
const angle=(a:Hero,b:Hero)=>a.scene.getObjectByName('UpperArm_R')!.quaternion.angleTo(b.scene.getObjectByName('UpperArm_R')!.quaternion)*180/Math.PI;
const pos=(h:Hero,name:string)=>h.scene.getObjectByName(name)!.getWorldPosition(new Vector3());
const rel=(h:Hero,name:string,parent:string)=>h.scene.getObjectByName(parent)!.matrixWorld.clone().invert().multiply(h.scene.getObjectByName(name)!.matrixWorld);
const md=(a:Matrix4,b:Matrix4)=>Math.max(...a.elements.map((x,i)=>Math.abs(x-b.elements[i])));
test('V2 : ouverture vraie épaule seulement clone I/II monté, retour exact au contact attaque et autres gestes',async()=>{
 const saved=GLTFLoader.prototype.loadAsync;let fallback=false,active:Hero|undefined,old:Hero|undefined;
 GLTFLoader.prototype.loadAsync=async function(url:string){const name=new URL(url).pathname.split('/').at(-1)!;return real(fallback&&(name===v2||name===prior)?antique:name,this);};
 try{
  const boot=async(fail:boolean)=>{fallback=fail;const h=await makeBlenderHero(new URL('naufrage.glb',root).href,()=>0);h.requestAxe();h.requestUpgrades();for(let i=0;i<200;i++){h.update(base);if(h.axeStatus==='blender'&&h.upgradeStatus===(fail?'indisponible':'blender'))return h;await new Promise(r=>setTimeout(r,5));}assert.fail('pack ou vrai secours non chargé');};
  active=await boot(false);old=await boot(true);const a=active,b=old,carrierA=new Group(),carrierB=new Group();carrierA.add(a.scene);carrierB.add(b.scene);let elapsed=0,z=0;
  const update=(patch:Partial<HeroFrame>)=>{elapsed+=dt;z+=(patch.speed??0)*dt;const f={...base,...patch,z,elapsed};carrierA.position.set(0,.032,z);carrierB.position.set(0,.032,z);a.update(f);b.update(f);carrierA.updateMatrixWorld(true);carrierB.updateMatrixWorld(true);return f;};
  const near=(v:number,expected:number,word:string,tol=.03)=>assert.ok(Math.abs(v-expected)<tol,word+' actual '+v+' expected '+expected);
  for(const tier of ['Hache1','Hache2'] as const)for(const reduced of [false,true]){
   const equipped={armed:true,lame:true,axe2:tier==='Hache2',reduced};update({armed:false,reduced});update(equipped);
   assert.equal(a.actualGear.axe,tier);assert.equal(b.actualGear.axe,'base');const first=angle(a,b);assert.ok(first>0&&first<2,'ouverture progressive montage '+first);
   for(let i=0;i<15;i++)update(equipped);near(angle(a,b),10,'ouverture vraie au repos');
   assert.ok(pos(b,'Grip_R').x-pos(a,'Grip_R').x>.07,'vraie main vers extérieur');assert.ok(md(rel(a,tier,'Grip_R'),new Matrix4())<1e-8,'aucun outil flottant');assert.ok(md(rel(a,'Grip_R','Hand_R'),rel(b,'Grip_R','Hand_R'))<1e-8);
   for(const [speed,expected] of [[.5,7.5],[1,5],[1.5,2.5],[2,0],[4.7,0]]){update({...equipped,speed});near(angle(a,b),expected,'ouverture vitesse '+speed);}
   for(const kind of ['chop','slash'] as const){const duration=kind==='chop'?.69:.54;update(equipped);for(const [t0,expected] of [[0,10],[1/24,5],[1/12,0],[.26,0],[.51,0],[.78,0],[11/12,0],[23/24,5]]){
    const action=actionPose({kind,start:0},t0*duration,reduced);update({...equipped,action});near(angle(a,b),expected,kind+' contact t='+t0);
    if(expected===0){assert.ok(pos(a,'Grip_R').distanceTo(pos(b,'Grip_R'))<1e-7,'contact attaque historique exact');assert.ok(md(rel(a,tier,'Grip_R'),rel(b,'Hache_de_silex','Grip_R'))<1e-8,'pose manche historique exacte');}
   }}
   for(const kind of ['mine','pickup','eat','craft','use','punch'] as const){update({...equipped,action:actionPose({kind,start:0},.2,reduced)});near(angle(a,b),0,'geste sans hache '+kind);}
   update({...equipped,carryWeight:true});near(angle(a,b),0,'transport à deux mains');
   update({...equipped,seat:new Group()});near(angle(a,b),0,'assis');
   update({armed:true,reduced});near(angle(a,b),0,'hache base jamais écartée');
  }
 }finally{active?.disposeTools();old?.disposeTools();GLTFLoader.prototype.loadAsync=saved;}
});
