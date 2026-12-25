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
GLTFLoader.prototype.loadAsync=async function(url){const b=fs.readFileSync(fileURLToPath(new URL(url)));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const h=await makeBlenderHero(pathToFileURL(path.join(root,'src/assets/naufrage.glb')).href,()=>0);const parent=new T.Group();parent.add(h.scene);parent.updateMatrixWorld(true);
const arm=h.scene.getObjectByName('UpperArm_R'),grip=h.scene.getObjectByName('Grip_R'),hand=h.scene.getObjectByName('Hand_R');if(!arm?.isBone||!hand?.isBone||grip?.parent!==hand)throw Error('Rig unexpected');
const axis=new T.Vector3(0,0,1).applyQuaternion(arm.getWorldQuaternion(new T.Quaternion()).invert());
h.requestAxe();h.requestUpgrades();for(let i=0;i<200;i++){if(h.axeStatus==='blender'&&h.upgradeStatus==='blender')break;await new Promise(r=>setTimeout(r,25));}if(h.axeStatus!=='blender'||h.upgradeStatus!=='blender')throw Error('pack real unavailable');
const body=[];h.scene.traverse(o=>{if(o.isSkinnedMesh)body.push(o)});const meta=body.map(o=>({name:o.name,uv:Array.from({length:o.geometry.attributes.uv.count},(_,i)=>[o.geometry.attributes.uv.getX(i),o.geometry.attributes.uv.getY(i)]).flat(),indices:Array.from(o.geometry.index.array)}));
const gzip=createGzip({level:6});const output=fs.createWriteStream(dest);gzip.pipe(output);let n=0,maxGrip=0,maxHand=0,maxLength=0,elapsed=0,z=0;const vec=new T.Vector3();
const line=async obj=>{if(!gzip.write(JSON.stringify(obj)+'\n'))await once(gzip,'drain');};
await line({kind:'meta',meta,axis:axis.toArray(),source:'6bbcc56e0b7aa2207afafb20c01903b7c5e5d3df',scope:'real native skin + offline candidate roll; no runtime edit'});
function frame(tier,cape,reduced,speed=0,action){z+=speed/60;parent.position.set(0,.032,z);return {x:0,y:0,z,heading:0,zone:'art-'+tier+'-'+cape+'-'+reduced,dt:1/60,speed,reduced,armed:true,elapsed:elapsed+=1/60,lame:true,axe2:tier===2,equippedCape:cape!=='none',jacket2:cape==='II',action};}
const world=o=>o.getWorldPosition(new T.Vector3());const md=(a,b)=>Math.max(...a.elements.map((v,i)=>Math.abs(v-b.elements[i])));
function visible(name){let found;h.scene.traverseVisible(o=>{if(o.isMesh&&o.name===name)found=o;});return found;}
async function snapshot(tier,cape,reduced,phase,f,weight,angles){h.update(f);parent.updateMatrixWorld(true);const gear=visible(tier===2?'Hache2':'Hache1');if(!gear)throw Error('Expected visible owned hache tier '+tier+' '+phase);const original=arm.quaternion.clone();const grip0=grip.matrixWorld.clone().invert().multiply(gear.matrixWorld),hand0=hand.matrixWorld.clone().invert().multiply(grip.matrixWorld),length0=world(arm).distanceTo(world(hand)),g0=world(grip);const inverse=parent.matrixWorld.clone().invert();
 for(const a of angles){const effective=a*weight;arm.quaternion.copy(original).multiply(new T.Quaternion().setFromAxisAngle(axis,-effective*Math.PI/180));parent.updateMatrixWorld(true);for(const mesh of body)mesh.skeleton.update();const rel=grip.matrixWorld.clone().invert().multiply(gear.matrixWorld),handRel=hand.matrixWorld.clone().invert().multiply(grip.matrixWorld);const gripError=md(grip0,rel),handError=md(hand0,handRel),lengthError=Math.abs(length0-world(arm).distanceTo(world(hand)));maxGrip=Math.max(maxGrip,gripError);maxHand=Math.max(maxHand,handError);maxLength=Math.max(maxLength,lengthError);// Contact matrices keep 1e-8 strict; world length computed through scaled GLTF skin uses a 1 micrometre numerical bound.
  if(Math.max(gripError,handError)>1e-8||lengthError>1e-6)throw Error(JSON.stringify({msg:'Floating tool or changed hand contact',tier,cape,reduced,phase,a,effective,gripError,handError,lengthError}));
 const skinned=body.map(o=>{const p=[];for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,vec);vec.applyMatrix4(o.matrixWorld).applyMatrix4(inverse);p.push(vec.x,vec.y,vec.z)}return p});
 let cloak=null;const c=cape==='none'?null:visible(cape==='II'?'Veste':'CapeDoublee');if(cape!=='none'){if(!c)throw Error('cape real missing '+h.actualGear.cape);const verts=[];for(let i=0;i<c.geometry.attributes.position.count;i++){vec.fromBufferAttribute(c.geometry.attributes.position,i).applyMatrix4(c.matrixWorld).applyMatrix4(inverse);verts.push(vec.x,vec.y,vec.z)}cloak={name:c.name,verts,indices:Array.from(c.geometry.index.array)}}
 await line({kind:'frame',tier,cape,reduced,phase,angle:a,effective,body:skinned,cloak,grip:(inverse.clone().multiply(gear.matrixWorld)).toArray(),handOffset:world(grip).x-g0.x,gripError,handError,lengthError});n++;
 }
 arm.quaternion.copy(original);parent.updateMatrixWorld(true);
}
for(const tier of [1,2])for(const cape of ['none','I','II'])for(const reduced of [false,true]){
 for(let i=0;i<20;i++){h.update(frame(tier,cape,reduced));if(cape!=='none'&&h.actualGear.cape==='none')await new Promise(r=>setTimeout(r,20));}
 if(cape!=='none'&&h.actualGear.cape!==(cape==='II'?'Veste':'base'))throw Error('cape not ready '+cape+' '+h.actualGear.cape);
 await snapshot(tier,cape,reduced,'idle',frame(tier,cape,reduced),1,[0,8,10,12]);
 for(const speed of [.5,1,1.5,2,4.7]){for(let i=0;i<4;i++)h.update(frame(tier,cape,reduced,speed));const weight=Math.max(0,1-speed/2);await snapshot(tier,cape,reduced,'walk-'+speed,frame(tier,cape,reduced,speed),weight,weight?[0,8,10,12]:[0]);}
 for(const kind of ['chop','slash'])for(let i=0;i<12;i++){const t=(i+.5)/12*(kind==='chop'?.69:.54);const action=actionPose({kind,start:0},t,reduced);const endpoint=i===0||i===11?.5:0;await snapshot(tier,cape,reduced,kind+'-'+i,frame(tier,cape,reduced,0,action),endpoint,endpoint?[0,8,10,12]:[0]);}
}
await line({kind:'summary',frames:n,maxGrip,maxHand,maxLength});gzip.end();await once(output,'finish');h.disposeTools();console.log(JSON.stringify({frames:n,maxGrip,maxHand,maxLength,axis:axis.toArray()}));
