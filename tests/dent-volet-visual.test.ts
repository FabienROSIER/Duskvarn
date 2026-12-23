import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {Mesh,Vector3} from 'three';
import {makeDentVoletScene} from '../src/dent-volet-visual.ts';
import {makeDentVoletBlender} from '../src/dent-volet-blender.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {dentVoletWind,dentVoletSite} from '../src/dent-volet.ts';
import {readNativeDentSave} from '../src/expedition-save.ts';
const raw=readFileSync(new URL('../art/dent-volet/dent-volet.glb',import.meta.url)),fixtures=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
async function asset(){const g=globalThis as any,before={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.createImageBitmap=async()=>({width:512,height:256});g.ProgressEvent??=class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}};try{return await makeDentVoletBlender('data:model/gltf-binary;base64,'+raw.toString('base64'));}finally{for(const [k,v]of Object.entries(before))if(v===undefined)delete g[k];else g[k]=v;}}
function meshes(g:any){const m:Mesh[]=[];g.traverse((o:any)=>{if(o instanceof Mesh)m.push(o);});return m;}
test('real Volet mounts atomically in blocked site, without fake mesh; true wind switches actual geometry',async()=>{
 for(const seed of [42,317]){
 const f=fixtures.find((x:any)=>x.seed===seed),r=readNativeDentSave(f.quay);assert.ok(r.kind==='composite');const s=r.session,d=dentIsland(seed),site=dentVoletSite(d),a=await asset(),p=a.parts.cadre.geometry.getAttribute('position').array.slice();
 const stage=makeDentVoletScene(seed,{load:async()=>a});stage.sync(s);assert.equal(meshes(stage.group).length,0);
 await stage.request();assert.equal(stage.status().model,'blender');assert.equal(meshes(stage.group).length,6);
 assert.equal(stage.group.getObjectByName('volet-tendu')!.visible,false);assert.equal(stage.group.getObjectByName('volet-replie')!.visible,true);
 const wind=dentVoletWind(s.cloches.world);s.dentVolet={orientation:wind};stage.sync(s);assert.equal(stage.group.getObjectByName('volet-tendu')!.visible,true);assert.equal(stage.group.getObjectByName('volet-replie')!.visible,false);
 s.dentVolet={orientation:wind==='east'?'west':'east'};stage.sync(s);assert.equal(stage.group.getObjectByName('volet-tendu')!.visible,false);
 stage.group.updateMatrixWorld(true);
 for(const m of meshes(stage.group)){const p=m.geometry.getAttribute('position');for(let i=0;i<p.count;i++){const q=m.localToWorld(new Vector3().fromBufferAttribute(p,i));assert.ok(Math.hypot(q.x-d.center.x,q.z-d.center.z)<2.4+1e-6);assert.equal(d.standable(q),false);}}
 assert.deepEqual(a.parts.cadre.geometry.getAttribute('position').array,p);
 assert.equal(stage.group.getObjectByName('volet-poignee-0')!.position.y,site.handles[0].y-.4);
 stage.dispose();assert.equal(stage.status().model,'indisponible');assert.equal(meshes(stage.group).length,0);
 }
});
test('real asset lifetime: delay, retry URL, old result disposed, no new fallback',async()=>{
 const first=await asset(),second=await asset(),calls:string[]=[];let late:(x:any)=>void=()=>{},disposed=0;
 const s=makeDentVoletScene(42,{url:'https://example.test/volet.glb',timeout:5,load:u=>{calls.push(u);if(calls.length===1)return new Promise(r=>late=r);return Promise.resolve(second);}});
 await s.request();assert.equal(s.status().model,'indisponible');assert.equal(meshes(s.group).length,0);await s.request(true);assert.equal(new URL(calls[1]).searchParams.get('retry'),'2');assert.equal(s.status().model,'blender');
 late({...first,dispose(){disposed++;first.dispose();}});await new Promise(r=>setTimeout(r,1));assert.equal(disposed,1);assert.equal(meshes(s.group).length,6);s.dispose();
});
