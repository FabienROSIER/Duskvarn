import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {heightAt,newWorld} from '../src/world.ts';
import {quayLayout,selectQuay,buildQuay,quayTypes} from '../src/quai-rivage-modele.ts';
type V=[number,number,number];

function legacy(seed:number){
  const {rack}=newWorld(seed), y=heightAt(seed,rack.x,rack.z), a=Math.atan2(rack.x,rack.z);
  const local=(x:number,z:number)=>heightAt(seed,rack.x+Math.cos(a)*x+Math.sin(a)*z,rack.z-Math.sin(a)*x+Math.cos(a)*z)-y;
  const deck:{at:V,scale:V,rotation:V}[]=[],heads:V[]=[],posts:{from:V,to:V,radius:number}[]=[];
  const hull:{at:V,scale:V,rotation:V}[]=[],ribs:typeof posts=[];
  for(let i=0;i<23;i++){
    const z=-1.9+i*.43, edge=Math.max(local(0,z),-y), h=edge+(0-edge)*.68+.17;
    deck.push({at:[(i%3-1)*.067,h,z],scale:[2.89+(i%4)*.06,.17,.415],rotation:[.013,(i%3-1)*.012,0]});
    if(i%3===0)for(const x of [-1.23,1.23]){
      posts.push({from:[x,Math.min(local(x,z)-.23,-y-.18),z],to:[x,h+.40,z],radius:.128});
      heads.push([x,h+.35,z]);
    }
  }
  for(const sign of [-1,1])for(let i=1;i<=8;i++){
    const x=3+sign*(.43+.64*Math.sin(i/9*Math.PI)),z=4+i*.40,h=Math.min(-y+.42,local(x,z)+.27);
    hull.push({at:[x,h,z],scale:[.198,.26,.50],rotation:[sign*.32,.47*Math.cos(i/9*Math.PI)*sign,-.22*sign]});
    if(i%3===0)ribs.push({from:[x,h,z],to:[3,h-.19,z-.36],radius:.065});
  }
  return {deck,heads,posts,hull,ribs,origin:[rack.x,y,rack.z],rotation:a};
}
test('32 rivages : le quai en bois conserve toutes ses poses de la grève au canot',()=>{
  const bare=<V>(x:V)=>x;
  for(let seed=21;seed<53;seed++){
    const w=newWorld(seed), old=legacy(seed);
    const layout=quayLayout(w.rack, (x,z)=>heightAt(seed,x,z));
    const {boards,heads,piles,wreck,ribs,origin,yaw}=layout;
    assert.deepEqual(boards.map(({part:_,...p})=>p),old.deck);
    assert.deepEqual(heads.map(x=>bare(x.at)),old.heads);
    assert.deepEqual(piles,old.posts);
    assert.deepEqual(wreck.map(({part:_,...p})=>p),old.hull);
    assert.deepEqual(ribs,old.ribs);assert.deepEqual(origin,old.origin);assert.equal(yaw,old.rotation);
    assert.deepEqual([boards.length,heads.length,piles.length,wreck.length,ribs.length],[23,16,16,16,4]);
  }
});

function fixture(){
  const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:new T.Texture()});
  for(const name of quayTypes){
    const o=new T.Mesh(new T.BoxGeometry(1,1,1),m);o.name=name;scene.add(o);
  }
  return scene;
}
test('un atlas valide laisse ses UV aux deux lots ; pièce décalée, UV absent ou atlas incohérent sont refusés',()=>{
  const scene=fixture(),model=selectQuay(scene);assert.ok(model);
  const seed=42,w=newWorld(seed);
  const [deck,wreck]=buildQuay(model,quayLayout(w.rack,(x,z)=>heightAt(seed,x,z)));
  for(const [mesh,n] of [[deck,55],[wreck,20]] as const){
    const g=mesh.geometry;assert.equal((g.index?.count??g.attributes.position.count)/3,n*12);
    assert.equal(g.attributes.uv.count,g.attributes.position.count);
    assert.equal(g.attributes.normal.count,g.attributes.position.count);
    assert.equal(mesh.material,model.DeckA.material);
  }
  let x=fixture();x.children[0].position.x=.001;assert.equal(selectQuay(x),null);
  x=fixture();(x.children[0] as T.Mesh).geometry.deleteAttribute('uv');assert.equal(selectQuay(x),null);
  x=fixture();(x.children[0] as T.Mesh).geometry.translate(0,.1,0);assert.equal(selectQuay(x),null);
  x=fixture();(x.children[0] as T.Mesh).material=(x.children[0] as T.Mesh<T.BufferGeometry,T.Material>).material.clone();assert.equal(selectQuay(x),null);
  x=fixture();x.add(x.children[0].clone());assert.equal(selectQuay(x),null);
});

import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {makeQuay} from '../src/quai-rivage-blender.ts';
test('vrai GLB quai Rivage : neuf gabarits exacts et agrégation 2660 triangles, aucune substitution',async t=>{
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const bytes=readFileSync(new URL('../src/assets/quai-rivage.glb',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'2035ea8f0edea6183fc60f39114638abd0fd9dcf13295402d0fcbd5a8d80a63d');
 const asset=await makeQuay('data:model/gltf-binary;base64,'+bytes.toString('base64'));
 const world=newWorld(42),meshes=buildQuay(asset.model,quayLayout(world.rack,(x,z)=>heightAt(42,x,z)));
 assert.equal(meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0),2660);
 for(const m of meshes){assert.ok(m.material.map);m.geometry.dispose();}asset.dispose();
});
