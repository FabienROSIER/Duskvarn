import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {massifIsland} from '../src/massif-terrain.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {seaHeight} from '../src/skiff-waterline.ts';
const lib=async()=>{const m=await import('../src/massif-visual-terrain.ts').catch(e=>{if(e?.code!=='ERR_MODULE_NOT_FOUND')throw e;return {} as any;});assert.equal(typeof m.makeAlpineReliefTile,'function','missing alpine relief renderer');return m;};
const close=(a:number,b:number,e=.0001)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
function heights(mesh:T.Mesh,site:{height(p:{x:number,z:number}):number}){
 const pos=mesh.geometry.getAttribute('position');assert.ok(pos.count>0);
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);close(y,site.height({x,z}),.0005);assert.ok(y>=seaHeight-.0001);
 }
}
function edge(mesh:T.Mesh,x:number){
 const p=mesh.geometry.getAttribute('position'),n=mesh.geometry.getAttribute('normal'),out=new Set<string>();
 for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.00001)out.add([p.getZ(i),p.getY(i),n.getX(i),n.getY(i),n.getZ(i)].map(v=>v.toFixed(5)).join(':'));
 return out;
}
for(const [seed,profile] of [[42,'legacy'],[317,'bifurque']] as const)test('relief natif, couture 1m et côte réelle '+seed,async()=>{
 const api=await lib(),f=massifIsland(seed,profile),x=f.center.x-24,z=f.center.z+72;
 const a=api.makeAlpineReliefTile(f,x,z,'near'),b=api.makeAlpineReliefTile(f,x+24,z,'distant');
 heights(a,f);heights(b,f);assert.equal(edge(a,x+24).size,25);assert.deepEqual(edge(a,x+24),edge(b,x+24));
 const coast=api.makeAlpineReliefTile(f,f.center.x-12,f.center.z+120,'near');heights(coast,f);
 const p=coast.geometry.getAttribute('position');assert.ok(Array.from({length:p.count},(_,i)=>p.getY(i)).some(y=>Math.abs(y-seaHeight)<.001));
 assert.equal(api.makeAlpineReliefTile(f,f.center.x+144,f.center.z+144,'distant').geometry.getAttribute('position').count,0);
 const samples=api.massifShoreSamples(f);assert.equal(samples.length,512);
 for(let i=0;i<512;i++){const a=i/512*Math.PI*2-Math.PI,r=samples[i]!;close(f.height({x:f.center.x+r*Math.cos(a),z:f.center.z+r*Math.sin(a)}),seaHeight,.001);}
 for(const m of [a,b,coast]){m.geometry.dispose();(m.material as T.Material).dispose();}
});
test('Dent réellement dessinée en mer, cache terrain borné, sortie et reprise',async()=>{
 const api=await lib(),f=massifIsland(42,'legacy'),dent=dentIsland(42),layer=api.makeAlpineTerrainLayer(f,'massif'),d=api.makeAlpineTerrainLayer(dent,'dent');
 const point=f.west[2];layer.sync(point,32);assert.ok(layer.group.children.length>0&&layer.group.children.length<150);
 const first=layer.group.children[0];layer.sync(point,32);assert.ok(layer.group.children.includes(first),'rebuild stable tiles');
 d.sync(dent.dock.land,32);assert.ok(d.group.children.length>0);for(const m of d.group.children)heights(m as T.Mesh,dent);
 layer.clear();d.clear();assert.equal(layer.group.children.length,0);assert.equal(d.group.children.length,0);
 layer.sync(point,32);assert.ok(layer.group.children.length>0);const stage=new T.Group();stage.add(layer.group,d.group);layer.dispose();d.dispose();assert.equal(stage.children.length,0);
});
for(const [seed,profile] of [[42,'legacy'],[317,'bifurque']] as const)test('refuges réels, entrée ouverte, empreinte roche visible et voile couverture '+seed,async()=>{
 const globals=globalThis as any;globals.self=globalThis;globals.createImageBitmap=async()=>({width:256,height:128});globals.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};
 const url=(p:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+p,import.meta.url)).toString('base64');
 const api=await lib(),f=massifIsland(seed,profile),landmarks=api.makeAlpineLandmarks(f,'massif',{refugeUrl:url('refuge-alpin.glb'),markerUrl:url('balise-cotiere.glb')});
 assert.equal(landmarks.group.getObjectByName('massif-roof-0'),undefined,'pas de faux modèle au chargement');await landmarks.ready;assert.equal(landmarks.status().refuge,'blender');assert.equal(landmarks.status().marker,'blender');
 landmarks.group.updateMatrixWorld(true);
 for(const [i,s] of f.shelters.entries()){
  const roof=landmarks.group.getObjectByName('massif-roof-'+i)!;assert.ok(roof);
  const b=new T.Box3().setFromObject(roof);close(b.min.x,s.center.x-s.halfX,.001);close(b.max.x,s.center.x+s.halfX,.001);close(b.min.z,s.center.z-s.halfZ,.001);close(b.max.z,s.center.z+s.halfZ,.001);close(b.min.y,s.roofY,.001);
  const walls=s.walls.map((w,j)=>{const m=landmarks.group.getObjectByName('massif-wall-'+i+'-'+j)!;assert.ok(m);const b=new T.Box3().setFromObject(m);close(b.min.x,w.x-w.hx,.001);close(b.max.x,w.x+w.hx,.001);close(b.min.z,w.z-w.hz,.001);close(b.max.z,w.z+w.hz,.001);close(b.max.y,s.roofY,.001);return m;});
  // Real free entrance along the actual south opening; no fourth visual wall.
  const entrance=new T.Vector3(s.approach.x,s.roofY-.5,s.approach.z);
  const ray=new T.Raycaster(entrance,new T.Vector3(0,0,-1),0,1.9);assert.equal(ray.intersectObjects(walls).length,0);
  landmarks.sync(s.center,true);assert.equal(roof.visible,false,'roof must not hide covered player');landmarks.sync(s.approach,false);assert.equal(roof.visible,true);
 }
 for(const [i,r] of f.rocks.entries()){
  assert.equal(!!landmarks.group.getObjectByName('massif-rock-'+i),false,'aucune surface superposée au relief');
  assert.equal(f.standable(f.at(r.x,r.z)),false,'obstacle moteur conservé');
 }
 const marker=landmarks.group.getObjectByName('massif-dock-marker')!;assert.ok(marker);assert.ok(Math.abs(marker.position.x-f.dock.land.x)>=2.5);assert.ok(f.standable(marker.position));
 landmarks.dispose();assert.equal(landmarks.group.children.length,0);
});
test('océan host étendu seulement pendant Massif puis remis exactement',async()=>{
 const api=await lib(),o=new T.Mesh();o.scale.set(1.2,.9,3);const raw=o.scale.clone();const reset=api.extendMassifSea(o);
 close(o.scale.y,raw.y*2.4);close(o.scale.x,raw.x);close(o.scale.z,raw.z);reset();reset();assert.ok(o.scale.equals(raw));
});
test('Dent : refuge Blender et repère de rive sans collider, absence explicite et load tardif',async()=>{
 const api=await lib(),d=dentIsland(42);
 const g=globalThis as any;g.self=globalThis;g.createImageBitmap=async()=>({width:256,height:128});g.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};
 const url=(p:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+p,import.meta.url)).toString('base64');
 const o={refugeUrl:url('refuge-alpin.glb'),markerUrl:url('balise-cotiere.glb')};
 const a=api.makeAlpineLandmarks(d,'dent',o);await a.ready;assert.deepEqual(a.status(),{refuge:'blender',marker:'blender'});
 for(const [i] of d.rocks.entries())assert.equal(!!a.group.getObjectByName('dent-rock-'+i),false);
 const p=api.alpineDockMarkerPoint(d)!;assert.ok(d.standable(p));assert.ok(Math.abs(p.x-d.dock.land.x)>=2.5);
 const m=a.group.getObjectByName('dent-dock-marker')!;close(m.position.x,p.x);close(m.position.y,p.y);close(m.position.z,p.z);
 const b=new T.Box3().setFromObject(m);close(b.max.y-b.min.y,2.60,.002);
 a.dispose();const missing=api.makeAlpineLandmarks(d,'dent',{refugeUrl:null,markerUrl:null});await missing.ready;assert.deepEqual(missing.status(),{refuge:'missing',marker:'missing'});assert.equal(missing.group.getObjectByName('dent-roof-0'),undefined);assert.equal(missing.group.getObjectByName('dent-dock-marker'),undefined);missing.dispose();
 const late=api.makeAlpineLandmarks(d,'dent',o);late.dispose();await late.ready;assert.equal(late.group.children.length,0);
});

function vertexColorAt(mesh:T.Mesh,x:number,z:number){const p=mesh.geometry.getAttribute('position'),c=mesh.geometry.getAttribute('color');for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.00001&&Math.abs(p.getZ(i)-z)<.00001)return [c.getX(i),c.getY(i),c.getZ(i)];throw Error('vertex missing');}
for(const f of [massifIsland(42,'legacy'),massifIsland(317,'bifurque'),dentIsland(42)])test('pigment roche intégré au relief, normale et hauteur identiques, couture sans disque '+f.center.x+':'+f.center.z,async()=>{const api=await lib(),r=f.rocks[0]!,x=f.center.x+r.x,z=f.center.z+r.z,unpigmented={...f,rocks:[]};const a=api.makeAlpineReliefTile(f,x-4,z-12,'near'),bare=api.makeAlpineReliefTile(unpigmented,x-4,z-12,'near');heights(a,f);assert.deepEqual(a.geometry.getAttribute('position').array,bare.geometry.getAttribute('position').array);assert.deepEqual(a.geometry.getAttribute('normal').array,bare.geometry.getAttribute('normal').array);assert.deepEqual(a.geometry.index!.array,bare.geometry.index!.array);const c=vertexColorAt(a,x,z),d=vertexColorAt(bare,x,z);assert.ok(Math.hypot(...c.map((v,i)=>v-d[i]))>.16,'coeur réellement minéral');const far=x+Math.ceil(r.r*1.6)+1;assert.deepEqual(vertexColorAt(a,far,z),vertexColorAt(bare,far,z),'aucune piste hors affleurement réel');const l=api.makeAlpineReliefTile(f,x-24,z-12,'near'),rr=api.makeAlpineReliefTile(f,x,z-12,'distant');for(let i=0;i<=24;i++)assert.deepEqual(vertexColorAt(l,x,z-12+i),vertexColorAt(rr,x,z-12+i),'pigment jointif LOD');for(const m of [a,bare,l,rr]){m.geometry.dispose();(m.material as T.Material).dispose();}});
