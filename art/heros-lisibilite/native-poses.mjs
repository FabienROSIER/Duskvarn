import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]??'../../duskvarn-construction-integrated-24dec');
const three=await import(pathToFileURL(path.join(root,'node_modules/three/build/three.module.js')).href);
const {GLTFLoader}=await import(pathToFileURL(path.join(root,'node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
GLTFLoader.prototype.loadAsync=function(url) {
 const p=url.startsWith('file:')?fileURLToPath(new URL(url)):url;
 const b=fs.readFileSync(p);return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
};
const {makeBlenderHero}=await import(pathToFileURL(path.join(root,'src/heros-blender.ts')).href);
const {actionPose}=await import(pathToFileURL(path.join(root,'src/hero-action.ts')).href);
const hero=await makeBlenderHero(pathToFileURL(path.join(root,'src/assets/naufrage.glb')).href,()=>0);
const parent=new three.Group();parent.add(hero.scene);hero.requestAxe();hero.requestUpgrades();
for(let i=0;i<120;i++){if(hero.axeStatus==='blender'&&hero.upgradeStatus==='blender')break;await new Promise(r=>setTimeout(r,25));}
if(hero.axeStatus!=='blender'||hero.upgradeStatus!=='blender')throw Error(JSON.stringify({axe:hero.axeStatus,upgrade:hero.upgradeStatus}));
const body=[];hero.scene.traverse(o=>{if(o.isSkinnedMesh)body.push(o)});
const meta=body.map(o=>({name:o.name,uv:Array.from({length:o.geometry.attributes.uv.count},(_,i)=>[o.geometry.attributes.uv.getX(i),o.geometry.attributes.uv.getY(i)]).flat(),indices:Array.from(o.geometry.index.array)}));
const snapshots=[];const v=new three.Vector3();let elapsed=0,x=0,z=0;
function snap(name,frame){
 hero.update(frame);parent.updateMatrixWorld(true);for(const o of body)o.skeleton.update();
 const inverse=parent.matrixWorld.clone().invert();
 const data=body.map(o=>{const p=[];for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inverse);p.push(v.x,v.y,v.z);}return p});
 const gear=hero.scene.getObjectByName(hero.actualGear.axe==='base'?'Hache_de_silex':hero.actualGear.axe);
 if(!gear||!gear.visible)throw Error(name+' gear missing: '+JSON.stringify(hero.actualGear));
 snapshots.push({name,gear:hero.actualGear.axe,body:data,grip:(inverse.clone().multiply(gear.matrixWorld)).toArray()});
}
function frame({speed=0,reduced=false,action,lame=true,axe2=true,x=0,z=0}={}){
 return {x,y:0,z,heading:0,zone:'studio',dt:1/60,speed,reduced,armed:true,elapsed:elapsed+=1/60,action,lame,axe2};
}
for(let i=0;i<20;i++)hero.update(frame());
for(const [name,lame,axe2] of [['idle-base',false,false],['idle-I',true,false],['idle-II',true,true]])snap(name,frame({lame,axe2}));
for(let i=0;i<32;i++){z+=4.7/60;parent.position.set(0,.032,z);let f=frame({speed:4.7,z});if(i%4===0)snap('walk-'+i,f);else hero.update(f);}
for(const kind of ['chop','slash'])for(const reduced of [false,true]){
 for(let i=0;i<24;i++){const t=(i+.5)/24*(kind==='chop'?.69:.54);const a=actionPose({kind,start:0},t,reduced);snap(kind+'-'+reduced+'-'+i,frame({z,reduced,action:a}));}
}
const capeSnapshots=[];
for(const upgraded of [false,true]){
 const f={...frame({z,lame:false,axe2:false}),equippedCape:true,jacket2:upgraded,armed:false};
 for(let i=0;i<60;i++){hero.update(f);if(hero.actualGear.cape===(upgraded?'Veste':'base'))break;await new Promise(r=>setTimeout(r,20));}
 parent.updateMatrixWorld(true);for(const o of body)o.skeleton.update();
 const inverse=parent.matrixWorld.clone().invert();
 const data=body.map(o=>{const p=[];for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inverse);p.push(v.x,v.y,v.z);}return p});
 const gear=hero.scene.getObjectByName(upgraded?'Veste':'CapeDoublee');
 if(!gear||!gear.visible)throw Error('cape missing '+JSON.stringify(hero.actualGear));
 capeSnapshots.push({name:upgraded?'cape-II':'cape-base',body:data,grip:(inverse.clone().multiply(gear.matrixWorld)).toArray()});
}
fs.writeFileSync('native-poses.json',JSON.stringify({root,meta,snapshots,capeSnapshots}));
console.log('Exact .127 source, actual loader/pose update; frames',snapshots.length,'body meshes',meta.map(x=>x.name),'gear',hero.actualGear);
