import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createGzip} from 'node:zlib';
import {once} from 'node:events';
const root=path.resolve(process.argv[2]),dest=path.resolve(process.argv[3]);
const T=await import(pathToFileURL(path.join(root,'node_modules/three/build/three.module.js')).href);
const {GLTFLoader}=await import(pathToFileURL(path.join(root,'node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
const {makeBlenderHero}=await import(pathToFileURL(path.join(root,'src/heros-blender.ts')).href);
const {actionPose}=await import(pathToFileURL(path.join(root,'src/hero-action.ts')).href);
// Geometry-only CPU loader: real GLB bytes, real GLTFLoader and native skin,
// PNG/JPEG dimensions read from original buffer. No claim of actual browser pixels.
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>{const b=Buffer.from(await blob.arrayBuffer());if(b.toString('hex',0,8)==='89504e470d0a1a0a')return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};if(b[0]===0xff&&b[1]===0xd8){let i=2;while(i+9<b.length){if(b[i++]!==0xff)continue;let marker=b[i++];while(marker===0xff)marker=b[i++];if(marker===0xd9||marker===0xda)break;const l=b.readUInt16BE(i);if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return {width:b.readUInt16BE(i+5),height:b.readUInt16BE(i+3),close(){}};i+=l;}}throw Error('Dimensions image non décodables dans pack de pose');};
const loadedFiles=[];
GLTFLoader.prototype.loadAsync=async function(url){const p=fileURLToPath(new URL(url));loadedFiles.push(path.basename(p));const b=fs.readFileSync(p);return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const h=await makeBlenderHero(pathToFileURL(path.join(root,'src/assets/naufrage.glb')).href,()=>0);const parent=new T.Group();parent.add(h.scene);parent.updateMatrixWorld(true);
const arm=h.scene.getObjectByName('UpperArm_R'),grip=h.scene.getObjectByName('Grip_R'),hand=h.scene.getObjectByName('Hand_R');if(!arm?.isBone||!hand?.isBone||grip?.parent!==hand)throw Error('Rig unexpected');
const initialHand=hand.matrixWorld.clone().invert().multiply(grip.matrixWorld);
h.requestAxe();h.requestUpgrades();for(let i=0;i<200;i++){if(h.axeStatus==='blender'&&h.upgradeStatus==='blender')break;await new Promise(r=>setTimeout(r,25));}if(h.axeStatus!=='blender'||h.upgradeStatus!=='blender')throw Error('pack real unavailable');
const body=[];h.scene.traverse(o=>{if(o.isSkinnedMesh)body.push(o)});const meta=body.map(o=>({name:o.name,uv:Array.from({length:o.geometry.attributes.uv.count},(_,i)=>[o.geometry.attributes.uv.getX(i),o.geometry.attributes.uv.getY(i)]).flat(),indices:Array.from(o.geometry.index.array)}));
const gzip=createGzip({level:6});const output=fs.createWriteStream(dest);gzip.pipe(output);let n=0,maxGrip=0,maxHand=0,maxLength=0,elapsed=0,z=0;const vec=new T.Vector3();
const line=async obj=>{if(!gzip.write(JSON.stringify(obj)+'\n'))await once(gzip,'drain');};
await line({kind:'meta',meta,source:'0.1.133 exact LAB V2',scope:'actual makeBlenderHero runtime B; no post-update bone intervention'});
function frame(tier,cape,reduced,speed=0,action,armed=true){z+=speed/60;parent.position.set(0,.032,z);return {x:0,y:0,z,heading:0,zone:'runtime-'+tier+'-'+cape+'-'+reduced,dt:1/60,speed,reduced,armed,elapsed:elapsed+=1/60,lame:true,axe2:tier===2,equippedCape:cape!=='none',jacket2:cape==='II',action};}
const md=(a,b)=>Math.max(...a.elements.map((v,i)=>Math.abs(v-b.elements[i])));
function visible(name){let found;h.scene.traverseVisible(o=>{if(o.isMesh&&o.name===name)found=o;});return found;}
let maxCarrier=0;
async function snapshot(tier,cape,reduced,phase,f){
 h.update(f);parent.updateMatrixWorld(true);for(const mesh of body)mesh.skeleton.update();const tool=visible(tier===2?'Hache2':'Hache1');if(!tool||tool.parent.parent!==grip||h.actualGear.axe!==(tier===2?'Hache2':'Hache1'))throw Error('real mounted V2 tool missing '+phase);
 const rel=grip.matrixWorld.clone().invert().multiply(tool.matrixWorld),carrier=tool.parent.matrix.clone(),rigRel=hand.matrixWorld.clone().invert().multiply(grip.matrixWorld);
 const gripError=md(rel,carrier),handError=md(rigRel,initialHand);maxGrip=Math.max(maxGrip,gripError);maxHand=Math.max(maxHand,handError);const carrierTranslation=tool.parent.position.length();maxCarrier=Math.max(maxCarrier,carrierTranslation);if(Math.max(gripError,handError,carrierTranslation)>1e-8||md(tool.matrix,new T.Matrix4())>1e-8)throw Error('floating mounted tool or grip changed');
 const inverse=parent.matrixWorld.clone().invert(),skinned=body.map(o=>{const p=[];for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,vec);vec.applyMatrix4(o.matrixWorld).applyMatrix4(inverse);p.push(vec.x,vec.y,vec.z)}return p});
 let cloak=null;const c=cape==='none'?null:visible(cape==='II'?'Veste':'CapeDoublee');if(cape!=='none'){if(!c)throw Error('cape real missing '+h.actualGear.cape);const verts=[];for(let i=0;i<c.geometry.attributes.position.count;i++){vec.fromBufferAttribute(c.geometry.attributes.position,i).applyMatrix4(c.matrixWorld).applyMatrix4(inverse);verts.push(vec.x,vec.y,vec.z)}cloak={name:c.name,verts,indices:Array.from(c.geometry.index.array)}}
 await line({kind:'frame',tier,cape,reduced,phase,angle:'actual-runtime',body:skinned,cloak,grip:(inverse.clone().multiply(tool.matrixWorld)).toArray(),gripError,handError,carrierTranslation});n++;
}
for(const tier of [1,2])for(const cape of ['none','I','II'])for(const reduced of [false,true]){
 for(let i=0;i<20;i++){h.update(frame(tier,cape,reduced,0,undefined,false));if(cape!=='none'&&h.actualGear.cape==='none')await new Promise(r=>setTimeout(r,20));}
 if(cape!=='none'&&h.actualGear.cape!==(cape==='II'?'Veste':'base'))throw Error('cape not ready '+cape+' '+h.actualGear.cape);
 for(let i=0;i<10;i++)await snapshot(tier,cape,reduced,'mount-'+i,frame(tier,cape,reduced));
 await snapshot(tier,cape,reduced,'idle',frame(tier,cape,reduced));
 for(const speed of [.25,.5,1,1.5,2,4.7,2,1.5,1,.5,.25,0]){for(let i=0;i<3;i++)h.update(frame(tier,cape,reduced,speed));await snapshot(tier,cape,reduced,'walk-'+speed,frame(tier,cape,reduced,speed));}
 for(const kind of ['chop','slash']){for(let i=0;i<24;i++){const t=i/24*(kind==='chop'?.69:.54);const action=actionPose({kind,start:0},t,reduced);await snapshot(tier,cape,reduced,kind+'-'+i,frame(tier,cape,reduced,0,action));}await snapshot(tier,cape,reduced,kind+'-recovery',frame(tier,cape,reduced));}
}
if(!loadedFiles.includes('heros-lisibilite-v2.glb')||loadedFiles.includes('heros-lisibilite.glb'))throw Error('wrong runtime V2 asset');
await line({kind:'summary',frames:n,maxGrip,maxHand,maxCarrier,loadedFiles});gzip.end();await once(output,'finish');h.disposeTools();console.log(JSON.stringify({frames:n,maxGrip,maxHand,maxCarrier,loadedFiles}));
