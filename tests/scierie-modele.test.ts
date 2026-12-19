import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {selectSawmill,sawPose,sawStockY} from '../src/scierie-modele.ts';
function fixture(){
  const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:new T.Texture()});
  const base=new T.Mesh(new T.BoxGeometry(2.245,2.223,.98).translate(0,1.063,0),m);base.name='Sawmill';
  const blade=new T.Mesh(new T.BoxGeometry(.855,.855,.174),m);blade.name='Cutter';blade.position.y=1.55;
  const stack=new T.Mesh(new T.BoxGeometry(1.86,.43,.54).translate(0,.506,0),m);stack.name='Lumber';
  scene.add(base,blade,stack);
  return {scene,base,blade,stack};
}
test('la scierie exige le bâti, la lame centrée et le débit, dans le même atlas',()=>{
  const {scene,base,blade,stack}=fixture();
  const model=selectSawmill(scene);
  assert.ok(model);
  assert.equal(model.base,base);
  assert.equal(model.blade,blade);
  assert.equal(model.stack,stack);
  assert.equal(model.blade.position.y,1.55);
  assert.equal(model.stackFloor,stack.geometry.boundingBox!.min.y);
});
test('refuse la lame sans pivot exact, le débit sans atlas original, et toute géométrie excessive',()=>{
  let fx=fixture();fx.blade.position.x=.10;assert.equal(selectSawmill(fx.scene),null);
  fx=fixture();fx.blade.geometry.translate(.12,0,0);assert.equal(selectSawmill(fx.scene),null);
  fx=fixture();fx.stack.material=fx.stack.material.clone();assert.equal(selectSawmill(fx.scene),null);
  fx=fixture();fx.stack.geometry.deleteAttribute('uv');assert.equal(selectSawmill(fx.scene),null);
  fx=fixture();fx.base.geometry=new T.BoxGeometry(2.245,2.223,.98,20,20,20).translate(0,1.063,0);assert.equal(selectSawmill(fx.scene),null);
  fx=fixture();fx.scene.add(fx.stack.clone());assert.equal(selectSawmill(fx.scene),null);
});
test('scie seulement un lot en cours avec mouvement normal ; la reprise reproduit la même pose',()=>{
  assert.equal(sawPose(undefined,35,false).angle,0);
  assert.equal(sawPose(undefined,35,false).moving,false);
  const mid={start:10,remaining:12};
  assert.notEqual(sawPose(mid,10.15,false).angle,sawPose(mid,10.29,false).angle);
  assert.deepEqual(sawPose(mid,10.29,false),sawPose(mid,10.29,false));
  assert.deepEqual(sawPose(mid,10.29,true),{angle:0,moving:false});
  assert.deepEqual(sawPose({start:10,remaining:0},60,false),{angle:0,moving:false});
  assert.ok(Math.abs(sawStockY(.2911,.12)+.2911*.12-.2911)<1e-8);
});
