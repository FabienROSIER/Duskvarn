import test from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,assemble,serialize,restore,stock,place,joinWall,gather,canPlace,dist} from '../src/world.ts';

function camp(){
  const s=newWorld(42);
  Object.assign(s.bag,{bois:24,pierre:20,fibre:16,baies:4});
  return s;
}
test('atelier, composants et pic persistent, sans payer une recette refusée',()=>{
  const s=camp();
  assert.ok(!assemble(s,'planche').ok);
  for(const id of ['axe','corde','planche'])assert.ok(assemble(s,id).ok);
  const before=serialize(s);
  assert.ok(!assemble(s,'pic').ok);
  assert.equal(serialize(s),before);
  for(let i=0;i<8;i++){
    const p={x:s.player.x+2*Math.cos(i),z:s.player.z+2*Math.sin(i)};
    if(canPlace(s,'etabli',p).ok){assert.ok(place(s,'etabli',p,0).ok);break;}
  }
  assert.ok(assemble(s,'pic').ok);
  assert.ok(!assemble(s,'pic').ok);
  const loaded=restore(serialize(s))!;
  assert.ok(stock(loaded).pic);
  assert.equal(stock(loaded).corde,0);
  const rock=loaded.nodes.find(n=>n.kind==='pierre'&&n.left>=3)!;
  loaded.player.x=rock.x;loaded.player.z=rock.z;
  const count=loaded.bag.pierre;
  assert.ok(gather(loaded).ok);assert.equal(loaded.bag.pierre,count+3);
  const broken=JSON.parse(serialize(s));broken.atelier.corde=-1;
  assert.equal(restore(JSON.stringify(broken)),null);
});
test('les soins ne consomment rien à vie pleine et la cuisson exige un feu',()=>{
  const s=camp();
  assert.ok(!assemble(s,'bandage').ok);
  s.player.hp=50;
  assert.ok(assemble(s,'bandage').ok);
  assert.equal(s.player.hp,75);
  s.player.temp=35;
  assert.ok(!assemble(s,'soup').ok);
  s.buildings.push({id:'pose-1',kind:'feu',x:s.player.x,z:s.player.z,a:0});
  assert.ok(assemble(s,'soup').ok);
  assert.equal(s.player.temp,75);
});
test('jonction en angle et segment libre loin des murs',()=>{
  const s=camp();
  s.buildings.push({id:'pose-1',kind:'mur',x:0,z:0,a:0});
  assert.ok(dist(joinWall(s,{x:1,z:1},Math.PI/2),{x:1.3,z:1.3})<1e-6);
  assert.deepEqual(joinWall(s,{x:8,z:8},0),{x:8,z:8});
});

import * as W from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';
const berryRecipe=W.recipes.find(r=>r.id==='meal')!;
for(const seed of [42,233])test('baie récoltée : aucun deuxième débit si souffle et bonus sont déjà au maximum '+seed,()=>{
 const s=W.newWorld(seed),n=s.nodes.find(n=>n.id==='start-7')!;
 marcher(s,n,2.1);assert.equal(W.reach(s)?.id,n.id);
 for(let i=0;i<2;i++)assert.ok(W.gather(s).ok);assert.equal(s.bag.baies,2);
 assert.equal(W.recipeState(s,berryRecipe).why,'');assert.ok(W.assemble(s,'meal').ok);
 assert.equal(s.player.stamina,100);assert.equal(s.meal,55);assert.equal(s.bag.baies,1);
 const before=W.serialize(s);
 assert.equal(W.recipeState(s,berryRecipe).why,'Déjà rassasié et en forme');
 assert.deepEqual(W.assemble(s,'meal'),{ok:false,why:'Déjà rassasié et en forme'});assert.equal(W.serialize(s),before);
 assert.deepEqual(W.eat(s),{ok:false,why:'Déjà rassasié et en forme'});assert.equal(W.serialize(s),before);
 const back=W.restore(before)!;assert.ok(back);assert.equal(W.recipeState(back,berryRecipe).why,'Déjà rassasié et en forme');
 // A real elapsed tick makes refreshing the existing duration meaningful;
 // this is not a new hunger meter or a prohibition on preventive food.
 W.step(back,.25,{x:0,z:0});assert.ok(back.meal<55);assert.equal(W.recipeState(back,berryRecipe).why,'');
 assert.ok(W.eat(back).ok);assert.equal(back.bag.baies,0);assert.equal(back.meal,55);
});
