import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {newWorld,worldCableRoute} from '../src/world.ts';
import {cableMechanics,selectStations,stationOrigins} from '../src/stations-modele.ts';
function fixture(){
  const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:new T.Texture()});
  const shapes={UpperFrame:[1.18,2.85,.78,0,-1.23,.245],LowerFrame:[1.17,2.35,.78,0,-.98,.245],
    UpperWheel:[.50,.34,.34,0,0,0],LowerDrum:[.38,.35,.35,0,0,0],
    LowerCrank:[.34,.44,.215,.132,.11,0]} as const;
  const models=Object.fromEntries(Object.entries(shapes).map(([k,[w,h,d,x,y,z]])=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d).translate(x,y,z),m);
    mesh.name=k;mesh.position.set(...stationOrigins[k as keyof typeof stationOrigins]);scene.add(mesh);
    return [k,mesh];
  }));
  return {scene,models};
}
test('accepte les cinq pièces, pivots d’origine et même atlas ; refuse mauvais pivot, volume ou matière',()=>{
  let fx=fixture();assert.ok(selectStations(fx.scene));
  fx=fixture();fx.models.UpperWheel.position.y=.35;assert.equal(selectStations(fx.scene),null);
  fx=fixture();fx.models.LowerCrank.geometry.translate(.4,0,0);assert.equal(selectStations(fx.scene),null);
  fx=fixture();fx.models.UpperFrame.geometry.deleteAttribute('uv');assert.equal(selectStations(fx.scene),null);
  fx=fixture();fx.models.LowerFrame.material=fx.models.LowerFrame.material.clone();assert.equal(selectStations(fx.scene),null);
  fx=fixture();fx.scene.add(fx.models.LowerFrame.clone());assert.equal(selectStations(fx.scene),null);
});
test('les axes ne dépendent que de la progression réelle du bac : frein, arrêt, retour et mouvement réduit',()=>{
  const moving=cableMechanics(.237,'descente',false,false);
  assert.notEqual(moving.wheel,cableMechanics(.257,'descente',false,false).wheel);
  const stopped=cableMechanics(.237,'descente',true,false);
  assert.equal(stopped.state,'frein');
  assert.equal(stopped.wheel,moving.wheel);assert.equal(stopped.crank,moving.crank);
  assert.equal(cableMechanics(.237,'retour',false,false).wheel,moving.wheel);
  assert.notEqual(cableMechanics(.257,'retour',false,false).crank,stopped.crank);
  assert.deepEqual(cableMechanics(.247,'descente',false,true),{state:'repos',wheel:0,drum:0,crank:0});
  assert.deepEqual(cableMechanics(1,'reception',false,false),{state:'repos',wheel:0,drum:0,crank:0});
  assert.deepEqual(cableMechanics(0,'pret',false,false),{state:'repos',wheel:0,drum:0,crank:0});
});
test('la fixation d’une station suit les ancrages d’origine sur 33 graines sans toucher au bac',()=>{
  for(const seed of [...Array.from({length:32},(_,i)=>i),42]){
    const s=newWorld(seed),r=worldCableRoute(s);
    assert.ok(r.upper.y>r.lower.y&&r.upper.x>r.lower.x);
    assert.equal(r.upper.x,r.source.x);assert.equal(r.upper.z,r.source.z);
    assert.equal(r.lower.x,r.receiver.x);assert.equal(r.lower.z,r.receiver.z);
  }
});
