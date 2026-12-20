import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/world.ts';

function camp(){
  const s=game.newWorld(42);
  s.bag={bois:18,pierre:20,fibre:12,baies:5};
  for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
    const p={x:s.player.x+dx,z:s.player.z+dz};
    if(!game.canPlace(s,'toit',p,0).ok||(game.dist(s.player,p)<1.2||game.dist(s.player,p)>3.5))continue;
    const built=game.place(s,'casier',p,0);
    assert.ok(built.ok,built.why);
    return {s,id:s.buildings[0].id};
  }
  throw new Error('Pas de sol constructible proche');
}

test('le casier garde exactement les matériaux déposés et ne les duplique pas après reprise',()=>{
  let {s,id}=camp();
  const bag={...s.bag}, close={x:s.player.x,z:s.player.z};
  for(let i=0;i<12;i++) assert.ok(game.transferCrate(s,id,'pierre','deposit').ok);
  assert.equal(s.bag.pierre,bag.pierre-12);
  assert.ok(!game.transferCrate(s,id,'fibre','deposit').ok);
  assert.ok(!game.manage(s,id,'remove').ok);
  s=game.restore(game.serialize(s))!;
  assert.ok(s);
  s.player.x+=10;
  assert.ok(!game.transferCrate(s,id,'pierre','withdraw').ok);
  Object.assign(s.player,close);
  for(let i=0;i<12;i++) assert.ok(game.transferCrate(s,id,'pierre','withdraw').ok);
  assert.ok(!game.transferCrate(s,id,'pierre','withdraw').ok);
  assert.deepEqual(s.bag,bag);
  assert.ok(game.manage(s,id,'remove').ok);
  assert.deepEqual(s.bag,{bois:18,pierre:20,fibre:12,baies:5});
});

test('le carnet refuse une quantité ou une ressource impossible et un casier en double',()=>{
  const {s,id}=camp();
  assert.ok(game.transferCrate(s,id,'pierre','deposit').ok);
  const raw=game.serialize(s);
  const bad=(mutate:(data:any)=>void)=>{
    const data=JSON.parse(raw);
    mutate(data);
    assert.equal(game.restore(JSON.stringify(data)),null);
  };
  bad(d=>{d.buildings[0].crate.pierre=13;});
  bad(d=>{d.buildings[0].crate.pierre=-1;});
  bad(d=>{d.buildings[0].crate.fibre=.5;});
  bad(d=>{d.buildings[0].crate.baies=1;});
  bad(d=>{d.buildings[0].kind='toit';});
  bad(d=>{d.serial++;d.buildings.push({...d.buildings[0],id:'pose-'+d.serial,x:d.buildings[0].x+3});});
});

test('un casier par rive, indépendant, et le sac seul perd des matériaux au réveil',()=>{
  const {s,id}=camp();
  assert.ok(game.transferCrate(s,id,'pierre','deposit').ok);
  const oldStone=s.bag.pierre;
  s.player.hp=.01;s.player.temp=0;
  game.step(s,.2,{x:0,z:0});
  assert.equal(s.died,1);
  assert.ok(s.bag.pierre<oldStone);
  assert.equal(s.buildings[0].crate?.pierre,1);
  const same={x:s.player.x+1,z:s.player.z};
  assert.match(game.canPlace(s,'casier',same).why,/déjà un casier/);
  s.dawn=true;s.axe=true;s.visits.ruins=true;s.shoalVisited=true;s.region='shoal';
  s.nav={version:1,dock:'shoal',mode:'moored'};
  Object.assign(s.player,s.shoal.landing);
  const far=Array.from({length:7},(_,i)=>i-3).flatMap(dx=>Array.from({length:7},(_,i)=>({x:s.player.x+dx,z:s.player.z+i-3})))
    .find(p=>game.dist(s.player,p)>1.2&&game.dist(s.player,p)<3.5&&game.canPlace(s,'casier',p).ok);
  assert.ok(far);
  assert.ok(game.place(s,'casier',far,0).ok);
  assert.ok(!game.transferCrate(s,id,'pierre','withdraw').ok);
  const loaded=game.restore(game.serialize(s))!;
  assert.ok(loaded);
  assert.equal(loaded.buildings.length,2);
  assert.deepEqual(loaded.buildings.map(b=>b.crate?.pierre),[1,undefined]);
});

test('une pose proche ne prélève que le manque après le sac, sur accord et jamais sur aperçu',()=>{
  let {s,id}=camp();
  const c=s.buildings[0];
  const p=Array.from({length:7},(_,i)=>i-3).flatMap(dx=>Array.from({length:7},(_,i)=>({x:c.x+dx,z:c.z+i-3})))
    .find(p=>game.dist(p,c)<=3.5&&game.canPlace(s,'feu',p).ok)!;
  assert.ok(p);
  for(const k of ['bois','pierre'] as const)for(let i=0;i<4;i++)assert.ok(game.transferCrate(s,id,k,'deposit').ok);
  s.bag.bois=1;s.bag.pierre=0;
  const before=game.serialize(s);
  assert.equal(game.canPlace(s,'feu',p).ok,false);
  assert.equal(game.place(s,'feu',p,0).ok,false);
  assert.equal(game.canPlace(s,'feu',p,0,true).ok,true);
  assert.equal(game.place(s,'feu',c,0,true).ok,false);
  assert.equal(game.serialize(s),before);
  const oldX=s.player.x;
  s.player.x=c.x+4;
  assert.equal(game.place(s,'feu',p,0,true).ok,false);
  s.player.x=oldX;
  assert.equal(game.serialize(s),before);
  assert.ok(game.place(s,'feu',p,0,true).ok);
  s=game.restore(game.serialize(s))!;
  assert.deepEqual(s.buildings[0].crate,{bois:2,pierre:1,fibre:0});
  assert.equal(s.bag.bois,0);
  assert.equal(s.buildings.at(-1)?.kind,'feu');
});

test('reprendre un lot mélangé en un geste rend les ressources sans toucher au format du carnet',()=>{
  let {s,id}=camp();
  const bag={...s.bag};
  for(const k of ['bois','pierre','fibre'] as const)assert.ok(game.transferCrate(s,id,k,'deposit').ok);
  s=game.restore(game.serialize(s))!;
  const result=game.withdrawCrate(s,id);
  assert.ok(result.ok,result.why);
  assert.deepEqual(s.bag,bag);
  assert.equal(s.buildings[0].crate,undefined);
  assert.ok(!game.withdrawCrate(s,id).ok);
  assert.deepEqual(s.bag,bag);
});

test('la reprise de lot est atomique si le sac refuse un matériau ou si le casier est loin',()=>{
  const {s,id}=camp();
  for(const k of ['bois','pierre'] as const)assert.ok(game.transferCrate(s,id,k,'deposit').ok);
  s.bag.pierre=1_000_000;
  let before=game.serialize(s);
  assert.match(game.withdrawCrate(s,id).why,/sac/i);
  assert.equal(game.serialize(s),before);
  s.bag.pierre=0;s.player.x+=10;
  before=game.serialize(s);
  assert.match(game.withdrawCrate(s,id).why,/approche/i);
  assert.equal(game.serialize(s),before);
});
