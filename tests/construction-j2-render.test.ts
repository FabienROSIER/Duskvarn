import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {selectJ2Pack,mountJ2,clearJ2,j2AssetBarrier} from '../src/construction-j2-render.ts';
import {newWorld,stock,discover,placeJ2Kit,attachJ2Ramp,constructionGround} from '../src/world.ts';
import {planPlatform,worldPoint} from '../src/construction-elevation.ts';
function input(){
 const raw=readFileSync(new URL('../src/assets/construction-j2-060.glb',import.meta.url));
 const length=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+length)),bin=28+length;
 const scene=new T.Group(),mat=new T.MeshStandardMaterial({map:new T.Texture()});
 for(const n of j.nodes){
  const p=j.meshes[n.mesh].primitives[0],g=new T.BufferGeometry();
  for(const [name,attr] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']]){
   const a=j.accessors[p.attributes[attr]],v=j.bufferViews[a.bufferView],stride=name==='uv'?2:3;
   const base=bin+(v.byteOffset??0)+(a.byteOffset??0);assert.equal(a.componentType,5126);
   g.setAttribute(name,new T.BufferAttribute(Float32Array.from({length:a.count*stride},(_,i)=>raw.readFloatLE(base+i*4)),stride));
  }
  const a=j.accessors[p.indices],v=j.bufferViews[a.bufferView],base=bin+(v.byteOffset??0)+(a.byteOffset??0);
  g.setIndex(new T.BufferAttribute(Uint32Array.from({length:a.count},(_,i)=>a.componentType===5123?raw.readUInt16LE(base+i*2):raw.readUInt32LE(base+i*4)),1));
  const m=new T.Mesh(g,mat);m.name=n.name;scene.add(m);
 }
 return {scene,raw};
}
test('exact Blender J2 authored parts, identity, all four sockets, rotated ramp & deck no runtime mutation',()=>{
 const {scene,raw}=input();assert.equal(createHash('sha256').update(raw).digest('hex'),'71e7c2aa4e3f9adf5f0b58c73dd220306f3434d6bac5fe0aa72e8e50566786d6');
 const pack=selectJ2Pack(scene);assert.ok(pack);
 for(const [seed,pose] of [[42,{x:-20,z:9,a:3*Math.PI/2}],[233,{x:-25,z:18,a:Math.PI}]] as const){
  const s=newWorld(seed),r=planPlatform(pose,(x,z)=>constructionGround(s,x,z));assert.ok(r.ok);
  const real=new T.Group(),ghost=new T.Group(),mat=new T.MeshBasicMaterial();
  mountJ2(real,pack,r.platform,true);mountJ2(ghost,pack,r.platform,true,mat);
  for(const group of [real,ghost]){
    assert.equal(group.children.length,6);
    for(let i=0;i<4;i++){
      const m=group.children[i] as T.Mesh;assert.equal(m.geometry,pack.Pilotis060.geometry);
      const f=r.platform.feet[i];assert.ok(m.position.distanceTo(new T.Vector3(f.x,f.socketY,f.z))<1e-7);
    }
    const deck=group.children[4] as T.Mesh,ramp=group.children[5] as T.Mesh;
    assert.equal(deck.geometry,pack.Palier150.geometry);assert.equal(ramp.geometry,pack.Rampe150_072.geometry);
    assert.equal(deck.position.y,r.platform.top);assert.equal(ramp.position.y,r.platform.datum);
    assert.ok(ramp.localToWorld(new T.Vector3(0,.72,1.5)).distanceTo(deck.localToWorld(new T.Vector3(0,0,-.75)))<1e-7);
    for(const m of group.children)assert.deepEqual(m.scale.toArray(),[1,1,1]);
  }
  assert.equal((ghost.children[0] as T.Mesh).material,mat);clearJ2(ghost);assert.equal(ghost.children.length,0);
 }
 pack.Palier150.position.y=.1;assert.equal(selectJ2Pack(scene),null);
});
test('J2 invisible collider gate only near actual home kit, never excursion or at sea',()=>{
 const s=newWorld(233),pose={x:-25,z:18,a:Math.PI};s.atelier={...stock(s),bench2:true,corde:10,planche:10};
 s.bag={bois:50,pierre:50,fibre:20,baies:0};Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 assert.ok(placeJ2Kit(s,pose).ok);assert.ok(attachJ2Ramp(s,s.j2!.kits[0].id).ok);
 assert.ok(j2AssetBarrier(s,false,false));assert.equal(j2AssetBarrier(s,true,false),false);assert.equal(j2AssetBarrier(s,false,true),false);
 s.player.x+=20;assert.equal(j2AssetBarrier(s,false,false),false);
});

import {createAtelierAssetSlot} from '../src/ateliers-display.ts';
import {constructionRetryUrl} from '../src/construction-blender.ts';
test('J2 timeout/retry creates distinct request, late asset disposed and no fallback',async()=>{
 const states:string[]=[],urls:string[]=[],resolvers:Array<(v:{dispose():void})=>void>=[];let drops=0;
 const slot=createAtelierAssetSlot(n=>{urls.push(constructionRetryUrl('https://example.test/construction-j2-060.glb',n));return new Promise(r=>resolvers.push(r));},s=>states.push(s),6);
 await slot.request();assert.equal(slot.status(),'indisponible');assert.equal(slot.asset(),undefined);
 await slot.request();assert.equal(urls.length,1);
 const retry=slot.request(true);await Promise.resolve();resolvers[0]({dispose:()=>drops++});resolvers[1]({dispose:()=>drops++});await retry;
 assert.equal(slot.status(),'blender');assert.equal(urls[1],'https://example.test/construction-j2-060.glb?retry=2');
 slot.dispose();slot.dispose();assert.equal(drops,2);assert.deepEqual(states,['chargement','indisponible','chargement','blender']);
});

import {j2FrameCorrection} from '../src/construction-j2-render.ts';
test('J2 compact portrait frame fits real projected bounds in measured HUD/builder band without moving instances',()=>{
 const before={left:143,right:178,top:72,bottom:129},canvas={left:0,right:320,top:0,bottom:480};
 const hud={left:10,right:270,top:8,bottom:126},panel={left:94,right:312,top:295,bottom:472};
 const c=j2FrameCorrection(before,canvas,hud,panel);
 assert.ok(c);assert.equal(c.scale,1);assert.ok(before.top+c.dy>hud.bottom+4);assert.ok(before.bottom+c.dy<panel.top-4);
 assert.equal(c.dx,0);assert.deepEqual(before,{left:143,right:178,top:72,bottom:129});
 assert.equal(j2FrameCorrection(before,canvas,hud,{...panel,top:140}),null);
});
