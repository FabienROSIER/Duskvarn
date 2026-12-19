import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {selectRivageResources} from '../src/ressources-rivage-modele.ts';
function fixture(){
 const mat=new T.MeshStandardMaterial({map:new T.Texture(),vertexColors:true});
 const source=new T.Scene();
 const dims=[
   ['logs',[-.63814,-.00587,-.30201],[.59289,.56325,.48715]],
   ['rocks',[-.76990,-.19360,-.45744],[.68882,.92466,.58643]],
   ['reeds',[-.70575,-.06173,-.69013],[.70870,1.56510,.71595]],
 ] as const;
 for(const [name,lo,hi] of dims){
   const geom=new T.BoxGeometry(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]).translate((hi[0]+lo[0])*.5,(hi[1]+lo[1])*.5,(hi[2]+lo[2])*.5);
   geom.clearGroups();
   geom.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geom.attributes.position.count*3).fill(1),3));
   const m=new T.Mesh(geom,mat);m.name=name;source.add(m);
 }
 return source;
}
test('retient exactement trois ressources UV qui partagent un atlas et un pivot neutre',()=>{
 const scene=fixture(),m=selectRivageResources(scene);
 assert.ok(m);assert.equal(m.parts.logs.name,'logs');assert.equal(m.parts.rocks.material,m.parts.reeds.material);
});
test('refuse la dérive de gabarit, un UV manquant ou le mauvais pivot',()=>{
 let s=fixture();(s.getObjectByName('logs') as T.Mesh).geometry.translate(.11,0,0);assert.equal(selectRivageResources(s),null);
 s=fixture();(s.getObjectByName('reeds') as T.Mesh).geometry.deleteAttribute('uv');assert.equal(selectRivageResources(s),null);
 s=fixture();s.getObjectByName('rocks')!.position.y=.12;assert.equal(selectRivageResources(s),null);
});
test('refuse deux matières, quatre ressources ou une triangulation plus coûteuse par instance',()=>{
 let s=fixture();const o=s.getObjectByName('logs') as T.Mesh;o.material=o.material.clone();assert.equal(selectRivageResources(s),null);
 s=fixture();s.add(s.getObjectByName('reeds')!.clone());assert.equal(selectRivageResources(s),null);
 s=fixture();const m=s.getObjectByName('rocks') as T.Mesh;
 m.geometry.setIndex(new T.Uint16BufferAttribute(new Uint16Array(552*3),1));assert.equal(selectRivageResources(s),null);
});
