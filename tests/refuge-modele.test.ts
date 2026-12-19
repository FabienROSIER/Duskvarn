import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {newWorld,step,warmth,place} from '../src/world.ts';
import {naturalLedgeVisible,selectRefuge} from '../src/refuge-modele.ts';
function fixture(){
  const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:new T.Texture()});
  const body=new T.Mesh(new T.BoxGeometry(5.52,3.012,2.79).translate(-.17,1.165,-1.54),m);body.name='RefugeBody';
  const roof=new T.Mesh(new T.BoxGeometry(3.2,.53,2.5).translate(0,2.28,-.85),m);roof.name='RefugeOverhang';
  const p=roof.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++)if(p.getZ(i)>.1)p.setX(i,Math.sign(p.getX(i))*1.38);
  scene.add(body,roof);
  return {scene,body,roof};
}
test('le refuge exige deux pièces et un atlas, sans surplomber une zone sèche fictive à l’entrée',()=>{
  let fx=fixture();assert.ok(selectRefuge(fx.scene));
  fx=fixture();fx.roof.geometry.translate(0,0,.60);assert.equal(selectRefuge(fx.scene),null);
  fx=fixture();
  const vertices=fx.roof.geometry.getAttribute('position');
  for(let i=0;i<vertices.count;i++)if(vertices.getX(i)>0&&vertices.getZ(i)<0){vertices.setX(i,2.10);vertices.setZ(i,-.001);break;}
  assert.equal(selectRefuge(fx.scene),null);
  fx=fixture();fx.body.position.y=.12;assert.equal(selectRefuge(fx.scene),null);
  fx=fixture();fx.roof.material=fx.roof.material.clone();assert.equal(selectRefuge(fx.scene),null);
  fx=fixture();fx.body.geometry.deleteAttribute('uv');assert.equal(selectRefuge(fx.scene),null);
  fx=fixture();fx.scene.add(fx.body.clone());assert.equal(selectRefuge(fx.scene),null);
});
test('la coupure visuelle à 1,70 m reste indépendante de la vraie protection à 1,58 m et du foyer à 1,85 m',()=>{
  const delta=(distance:number,fire?:number)=>{
    const s=newWorld(42);s.t=656;s.player.temp=60;
    const pos=(z:number)=>({x:s.shelter.x,z:s.shelter.z+z});
    if(fire!==undefined){
      Object.assign(s.bag,{bois:8,pierre:8});
      Object.assign(s.player,pos(.41));
      assert.ok(place(s,'feu',pos(fire),0).ok);
    }
    Object.assign(s.player,pos(distance));
    const w=warmth(s);
    for(let i=0;i<60;i++)step(s,1/60,{x:0,z:0});
    return {...w,delta:+(s.player.temp-60).toFixed(3)};
  };
  assert.equal(naturalLedgeVisible(1.70),false);
  assert.equal(naturalLedgeVisible(1.701),true);
  assert.deepEqual(delta(1.57),{covered:true,fire:false,delta:2.8});
  assert.deepEqual(delta(1.59),{covered:false,fire:false,delta:-3.1});
  assert.deepEqual(delta(1.67,1.84),{covered:false,fire:true,delta:14});
  assert.deepEqual(delta(1.67,1.86),{covered:false,fire:false,delta:-3.1});
});
