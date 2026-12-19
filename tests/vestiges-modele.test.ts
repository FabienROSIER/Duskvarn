import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {vestigePlacements,mergeVestiges,selectVestiges} from '../src/vestiges-modele.ts';
function fixture(){
 const root=new T.Scene(),mat=new T.MeshStandardMaterial({map:new T.Texture()});
 const a={Ashlar:.5,Lintel:.5,Slab:.5,SplitRock:.93417233,Cap:.85065079,Chip:.85065079};
 for(const [name,r] of Object.entries(a)){
  const g=new T.BoxGeometry(r*2,r*2,r*2);g.clearGroups();
  const o=new T.Mesh(g,mat);o.name=name;root.add(o);
 }
 return root;
}
test('conserve les 42 poses du site, sans inclure la stèle',()=>{
 const list=vestigePlacements(42,{x:10,z:-13},(_p,x=0,z=0)=>13+.011*x+.02*z,()=>.5);
 assert.equal(list.length,42);
 assert.equal(list.filter(o=>o.kind==='Ashlar').length,10);
 assert.equal(list.filter(o=>o.kind==='Slab').length,7);
 assert.deepEqual(list.find(o=>o.kind==='Lintel')?.pos,[9.33,16.13909,-14.77]);
 assert.deepEqual(list.find(o=>o.kind==='Lintel')?.scale,[1.44,.37,.75]);
 assert.equal(list.filter(o=>o.kind==='SplitRock').length,6);
 assert.equal(list.filter(o=>o.kind==='Chip').length,17);
});
test('refuse une pièce hors gabarit, translatée, sans atlas, doublée ou absente',()=>{
 const root=fixture();
 assert.ok(selectVestiges(root));
 (root.getObjectByName('Ashlar') as T.Mesh).geometry.translate(.20,0,0);
 assert.equal(selectVestiges(root),null);
 const shifted=fixture();shifted.getObjectByName('Chip')!.position.y=.06;
 assert.equal(selectVestiges(shifted),null);
 const dropped=fixture();dropped.remove(dropped.getObjectByName('Slab')!);
 assert.equal(selectVestiges(dropped),null);
 const extra=fixture();extra.add(extra.getObjectByName('Cap')!.clone());
 assert.equal(selectVestiges(extra),null);
 const bare=fixture();(bare.getObjectByName('Lintel') as T.Mesh).material=new T.MeshStandardMaterial();
 assert.equal(selectVestiges(bare),null);
});
test('fusionne les 42 tirages en un mesh UV avec un budget borné et sans muter les prototypes',()=>{
 const v=selectVestiges(fixture());assert.ok(v);
 const list=vestigePlacements(42,{x:100,z:-30},()=>13,()=>.5);
 const merged=mergeVestiges(v,list);
 assert.equal(merged.groups.length,0);
 assert.ok(merged.hasAttribute('uv')&&merged.hasAttribute('position')&&merged.hasAttribute('color'));
 assert.equal(merged.getAttribute('position').count/3,504);
 assert.ok(merged.boundingSphere!.center.x>99);
 assert.equal(v.parts.Ashlar.geometry.boundingBox!.min.x,-.5);
 merged.dispose();
});
