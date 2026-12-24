// CPU inspection only: real .131 native hero implementation and GLB geometries;
// maps are placeholders only for Node load compatibility, actual atlas parsed by board.py.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {makeBlenderHero} from '../../../src/heros-blender.ts';
import {actionPose} from '../../../src/hero-action.ts';
const assetsRoot=new URL('../../../src/assets/',import.meta.url),files=['naufrage.glb','hache.glb','heros-ameliorations.glb','pic-carrier.glb','cape-doublee.glb'],assets={};
for(const f of files){const b=await readFile(new URL(f,assetsRoot));assets[f]={sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length};}
const map={Naufrage:'naufrage.glb','Hache_de_silex':'hache.glb',Hache1:'heros-ameliorations.glb',Hache2:'heros-ameliorations.glb',Pic:'heros-ameliorations.glb',Veste:'heros-ameliorations.glb',PicCarrier:'pic-carrier.glb',CapeDoublee:'cape-doublee.glb'};
let policy={},requests=[],pending={};const parse=async function(url){const file=new URL(url);const name=file.pathname.split('/').at(-1);requests.push({name,search:file.search});file.search='';assert.ok(files.includes(name));if(policy[name]==='reject')throw Error('synthetic asset refusal');if(policy[name]==='hold')await new Promise(resolve=>pending[name]=resolve);const b=await readFile(file);this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new T.Texture())}}));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('.',file).pathname)};
GLTFLoader.prototype.loadAsync=parse;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),frame={x:0,y:2,z:0,heading:0,zone:'gear-audit',dt:1/60,speed:0,reduced:false,elapsed:0,armed:false};
const mine=actionPose({kind:'mine',start:0},.34,false),craft=actionPose({kind:'craft',start:0},.34,false),chop=actionPose({kind:'chop',start:0},.34,false);assert.ok(mine&&craft&&chop);
async function hero(){const h=await makeBlenderHero(new URL('naufrage.glb',assetsRoot).href,()=>2),root=new T.Group();root.add(h.scene);root.position.set(0,2.032,0);h.requestAxe();h.requestUpgrades();return {h,root};}
function step(o,f){o.h.update({...frame,...f});o.root.updateMatrixWorld(true);}
async function ready(o,f,cond=()=>o.h.axeStatus==='blender'&&o.h.upgradeStatus==='blender'){for(let i=0;i<200;i++){step(o,f);if(cond())return;await sleep(5);}throw Error('not ready');}
function snap(o,label){const parts=[],mounted=[];o.h.scene.traverse(m=>{if(!m.isMesh)return;let visible=true;for(let a=m;a;a=a.parent)visible&&=a.visible;mounted.push({name:m.name,visible,parent:m.parent.name,source:map[m.name]??null});if(!visible)return;const g=m.geometry,n=g.getAttribute('position').count,uv=g.getAttribute('uv'),verts=[],tex=[];for(let i=0;i<n;i++){verts.push(o.root.worldToLocal(m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld)).toArray());tex.push([uv.getX(i),uv.getY(i)]);}const index=Array.from(g.index?.array??Array.from({length:n},(_,i)=>i));const box=[0,1,2].map(k=>[Math.min(...verts.map(v=>v[k])),Math.max(...verts.map(v=>v[k]))]);parts.push({name:m.name,source:map[m.name],verts,uv:tex,index,triangles:index.length/3,box});});return {label,actual:o.h.actualGear,axeStatus:o.h.axeStatus,upgradeStatus:o.h.upgradeStatus,axeMode:o.h.axeMode,hasPic:o.h.hasPic,picVisible:o.h.picVisible,capeVisible:o.h.capeVisible,mounted,parts};}
const cases=[
 ['initial',{}],['axe-base',{armed:true}],['axe-I',{armed:true,lame:true}],['axe-II',{armed:true,lame:true,axe2:true}],
 ['pic-I-idle',{armed:true,equippedPic:true}],['pic-I-mine',{armed:true,equippedPic:true,action:mine}],['pic-II-mine',{armed:true,equippedPic:true,pick2:true,action:mine}],
 ['cape-I',{equippedCape:true}],['veste-II',{equippedCape:true,jacket2:true}],['all-II-idle',{armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true}],
 ['all-II-chop',{armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true,action:chop}],['all-II-mine',{armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true,action:mine}],
 ['all-II-craft',{armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true,action:craft}],['all-II-carry',{armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true,carryWeight:true}],
 ['all-II-seat',{armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true,seat:new T.Group()}]
];
const normal=[];
for(const [label,f] of cases){policy={};requests=[];const o=await hero();await ready(o,f,()=>o.h.axeStatus==='blender'&&o.h.upgradeStatus==='blender'&&(!f.equippedPic||o.h.hasPic)&&(!f.equippedCape||o.h.capeVisible));step(o,f);const s=snap(o,label);s.requests=requests;normal.push(s);o.h.disposeTools();}
const failure=[];
function small(s){return {...s,parts:s.parts.map(({name,source,triangles,box})=>({name,source,triangles,box}))};}
for(const mode of ['reject','hold']){
 policy={'pic-carrier.glb':mode,'cape-doublee.glb':mode};requests=[];pending={};const o=await hero(),f={armed:true,equippedPic:true,equippedCape:true,action:mine};await ready(o,f);await sleep(40);step(o,f);const before=small(snap(o,mode+'-before'));const countBefore=requests.length;policy={};o.h.retryPic();o.h.retryCape();step(o,f);await sleep(40);step(o,f);const after=small(snap(o,mode+'-retry'));const countAfter=requests.length;
 if(mode==='hold'){for(const resolve of Object.values(pending))resolve();await ready(o,f,()=>o.h.hasPic&&o.h.capeVisible);}
 failure.push({mode,before,after,countBefore,countAfter,late:small(snap(o,mode+'-late')),requests});o.h.disposeTools();
}
policy={'heros-ameliorations.glb':'reject'};requests=[];const o=await hero(),f={armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true,action:mine};await ready(o,f,()=>o.h.axeStatus==='blender'&&o.h.upgradeStatus==='indisponible'&&o.h.hasPic&&o.h.capeVisible);const packFail=small(snap(o,'pack-refused-owned-II'));policy={};o.h.retryUpgrades();await ready(o,f,()=>o.h.upgradeStatus==='blender');failure.push({mode:'pack-refused-owned-II',before:packFail,after:small(snap(o,'pack-retry')),requests});o.h.disposeTools();
const summary={source:'63eb7edec0d8e29abb77ce9571fc19f0d6626073',assets,normal:normal.map(small),failure};console.error(JSON.stringify(summary,null,2));console.log(JSON.stringify({source:summary.source,assets,normal,failure}));
