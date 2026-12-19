import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,assemble,attack,canPlace,dist,manage,newWorld,place,restore,serialize,step,workshopNear,type P,type State} from '../src/world.ts';

const idle={x:0,z:0};
function walk(s:State,dir:P,frames:number){
  for(let i=0;i<frames;i++)step(s,1/60,dir);
}
const toward=(s:State,x:number,z:number)=>Object.assign(s.player,{x,z});
function camp(kind:'etabli'|'scierie'|'casier',angle=0){
  const s=newWorld(42);s.t=535;
  const site={x:1,z:21},bag={bois:40,pierre:30,fibre:20,baies:4};
  Object.assign(s.bag,bag);
  assert.ok(place(s,kind,site,angle).ok);
  return {s,site,building:s.buildings[0]};
}
const local=(origin:P,angle:number,x:number,z:number):P=>({
  x:origin.x+x*Math.cos(angle)+z*Math.sin(angle),
  z:origin.z-x*Math.sin(angle)+z*Math.cos(angle)});
test('les piliers des vestiges et la stèle bloquent chacun leur axe, sans fermer le passage de lecture',()=>{
  const s=newWorld(42);s.t=535;
  const targets=[
    {x:s.ruins.x-1.39,z:s.ruins.z-1.58},
    {x:s.ruins.x+1.39,z:s.ruins.z-1.29},
    {x:s.ruins.x-.03,z:s.ruins.z-.17},
  ];
  for(const p of targets){
    toward(s,p.x,p.z-1.6);walk(s,{x:0,z:1},44);
    assert.ok(s.player.z<p.z-.27,JSON.stringify({p,player:s.player}));
  }
  toward(s,s.ruins.x,s.ruins.z-4);walk(s,{x:0,z:1},42);
  assert.ok(dist(s.player,s.ruins)<1);
  const read=act(s);assert.ok(read!=='voile'&&read.ok&&s.visits.ruins);
});
test('l’empreinte du mobilier suit son rendu Three, y compris à 45° ; le joueur peut la contourner',()=>{
  for(const kind of ['etabli','scierie','casier'] as const)for(const theta of [0,Math.PI/4,-Math.PI/4,Math.PI/2]){
    const {s,site}=camp(kind,theta);
    function pass(x:number){
      Object.assign(s.player,local(site,theta,x,-1.55));
      walk(s,{x:Math.sin(theta),z:Math.cos(theta)},42);
    }
    function crossed(){
      const dx=s.player.x-site.x,dz=s.player.z-site.z;
      return dx*Math.sin(theta)+dz*Math.cos(theta);
    }
    pass(0);
    assert.ok(crossed()<(kind==='casier'?-.52:-.58),JSON.stringify({kind,theta,projection:crossed()}));
    pass(1.6);
    assert.ok(crossed()>.8,JSON.stringify({kind,theta,projection:crossed()}));
  }
});
test('une ancienne sauvegarde dans l’établi en ressort, le pic se fabrique dehors et on peut libérer le passage',()=>{
  const {s,site,building}=camp('etabli',Math.PI/4);
  for(const recipe of ['axe','corde','planche'])assert.ok(assemble(s,recipe).ok);
  toward(s,site.x,site.z);
  const old=restore(serialize(s))!;
  const direction={x:Math.SQRT1_2,z:Math.SQRT1_2};
  walk(old,direction,17);
  assert.ok(dist(old.player,site)>1.1);assert.ok(workshopNear(old));assert.ok(assemble(old,'pic').ok);
  walk(old,{x:-direction.x,z:-direction.z},25);
  assert.ok((old.player.x-site.x)*direction.x+(old.player.z-site.z)*direction.z>.62);
  assert.ok(manage(old,building.id,'remove').ok);
  walk(old,{x:-direction.x,z:-direction.z},25);
  assert.ok(old.player.z<site.z-.45);
});
test('ni scierie ni casier ne servent de tunnel au Fend-Sel',()=>{
  for(const kind of ['scierie','casier'] as const){
    const {s,site}=camp(kind,0);s.t=730;s.enemySeen=true;s.axe=true;
    toward(s,site.x,site.z+.71);s.player.a=Math.PI;
    s.enemy={x:site.x,z:site.z-.71,a:0,phase:'charge',timer:.65,hp:42,spent:false};
    const hp=s.player.hp;
    assert.equal(attack(s).ok,false);
    walk(s,idle,19);
    assert.equal(s.player.hp,hp);
    assert.ok(s.enemy.z<site.z-(kind==='casier'?.53:.58));
  }
});
test('le jeu refuse de poser l’ossature d’un meuble sur le joueur avant de payer',()=>{
  const s=newWorld(42);s.t=535;Object.assign(s.bag,{bois:40,pierre:30,fibre:20,baies:4});
  const site={x:1,z:21};
  toward(s,site.x+Math.SQRT1_2*.8,site.z-Math.SQRT1_2*.8);
  const initial={...s.bag},angle=Math.PI/4;
  assert.equal(place(s,'etabli',site,angle).ok,false);
  assert.deepEqual(s.bag,initial);assert.equal(s.buildings.length,0);
  toward(s,site.x,site.z-1.5);
  assert.ok(canPlace(s,'etabli',site).ok&&place(s,'etabli',site,angle).ok);
});
