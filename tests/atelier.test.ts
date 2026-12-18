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
