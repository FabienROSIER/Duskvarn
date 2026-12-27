import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,manage,restore,serialize,production,stock,step,choose,place,costs,canPlace,type State} from '../src/world.ts';

function camp(){
  const s=newWorld(42);
  s.bag.baies=1;s.bag.bois=3;s.bag.fibre=1;
  s.buildings.push({id:'pose-1',kind:'jardin',x:s.player.x+1,z:s.player.z,a:0},
    {id:'pose-2',kind:'scierie',x:s.player.x-1,z:s.player.z,a:0});
  s.serial=2;
  return s;
}
test('le temps du jeu fait pousser une seule récolte même après une reprise',()=>{
  const s=camp();
  assert.ok(manage(s,'pose-1','fruit').ok);
  for(const action of ['lin','collect','remove','improve'] as const)assert.ok(!manage(s,'pose-1',action).ok);
  for(let i=0;i<100;i++)step(s,.05,{x:0,z:0},false);
  const loaded=restore(serialize(s))!;
  assert.ok(Math.abs(production(loaded.buildings[0],loaded.t)!.remaining-85)<.01);
  loaded.t+=86;
  assert.ok(manage(loaded,'pose-1','collect').ok);
  assert.equal(loaded.bag.baies,4);
  assert.ok(!manage(loaded,'pose-1','collect').ok);
  assert.ok(manage(loaded,'pose-1','remove').ok);
  assert.ok(!manage(loaded,'pose-1','remove').ok);
  assert.equal(loaded.bag.bois,6);
});
test('les planches améliorent le potager et la distance bloque la collecte',()=>{
  const s=camp();
  assert.ok(manage(s,'pose-2','sciage').ok);
  s.t+=45;s.player.x+=10;
  assert.ok(!manage(s,'pose-2','collect').ok);
  s.player.x-=10;
  assert.ok(manage(s,'pose-2','collect').ok);
  assert.equal(stock(s).planche,3);
  assert.ok(!manage(s,'pose-1','improve').ok);
  s.atelier!.corde++;
  assert.ok(manage(s,'pose-1','improve').ok);
  assert.ok(manage(s,'pose-1','lin').ok);
  assert.equal(production(s.buildings[0],s.t)?.remaining,37.5);
  const data=JSON.parse(serialize(s));data.buildings[0].batch.job='sciage';
  assert.equal(restore(JSON.stringify(data)),null);
});
function roofSpot(s:State){
  for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
    const p={x:s.player.x+dx,z:s.player.z+dz};
    if(canPlace(s,'toit',p,0).ok)return p;
  }
  throw new Error('Pas de sol constructible proche');
}
test('le démontage rend exactement le coût et résiste aux reconstructions et aux reprises',()=>{
  let s=newWorld(42);
  s.bag.bois=20;s.bag.pierre=20;s.bag.fibre=20;
  const before={...s.bag},p=roofSpot(s);
  for(let i=0;i<2;i++){
    assert.ok(place(s,'toit',p,0).ok);
    assert.equal(s.bag.bois,before.bois-costs.toit.bois);
    s.player.x=p.x;s.player.z=p.z;
    s=restore(serialize(s))!;
    const b=s.buildings[0];
    assert.ok(manage(s,b.id,'remove').ok);
    assert.deepEqual(s.bag,before);
    assert.equal(manage(s,b.id,'remove').ok,false);
  }
});
test('la voile ne crée pas de matériaux, même sans origine dans une ancienne sauvegarde',()=>{
  const s=newWorld(42);
  s.player.x=s.rack.x;s.player.z=s.rack.z;
  assert.ok(chooseAndInstallSailFixture(s).ok);
  s.player.x=s.shelter.x;s.player.z=s.shelter.z;
  const legacy=JSON.parse(serialize(s));
  delete legacy.buildings[0].roofPaid;
  for(const copy of [restore(serialize(s))!,restore(JSON.stringify(legacy))!]){
    const before={...copy.bag};
    assert.ok(manage(copy,copy.buildings[0].id,'remove').ok);
    assert.deepEqual(copy.bag,before);
    copy.bag.bois=10;copy.bag.fibre=10;
    const paid={...copy.bag};
    const p=roofSpot(copy);
    assert.ok(place(copy,'toit',p,0).ok);
    Object.assign(copy.player,p);
    const loaded=restore(serialize(copy))!;
    assert.ok(manage(loaded,loaded.buildings[0].id,'remove').ok);
    assert.deepEqual(loaded.bag,paid);
  }
});
test('démonter un atelier amélioré rend aussi ses planches et sa corde, ou ne touche à rien',()=>{
  const s=camp();
  s.atelier={planche:2,corde:1,pic:false,lame:false,cape:false};
  assert.ok(manage(s,'pose-1','improve').ok);
  const loaded=restore(serialize(s))!;
  loaded.atelier!.planche=98;
  const blocked=serialize(loaded);
  assert.equal(manage(loaded,'pose-1','remove').ok,false);
  assert.equal(serialize(loaded),blocked);
  loaded.atelier!.planche=97;
  assert.ok(manage(loaded,'pose-1','remove').ok);
  assert.equal(stock(loaded).planche,99);
  assert.equal(stock(loaded).corde,1);
});
