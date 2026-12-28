import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {resolveJoint,resolveCaillebotisJointCandidates} from '../../src/jonctions.ts';
import {createManualDeckAnchor} from '../../src/construction-manual-anchor.ts';
import {fixtureMurFerrure} from '../../tests/fours-fixture.ts';
import {readClochesSession,saveClochesSession} from '../../src/cloches-session.ts';
import {canPlaceFerrure,placeFerrure,ferrureStock} from '../../src/fours.ts';
import {regrowDelay} from '../../src/resource-gather.ts';
test('A6 candidate ranking is geometry only; a paid native pair can expose a further payable explicit deck after the first is out of range',()=>{
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:24,pierre:8,fibre:0,baies:0};s.atelier={...W.stock(s),bench2:true};
 for(const p of [{x:-9,z:16},{x:-10,z:17.5}])assert.ok(W.place(s,'caillebotis',p,0).ok,'native source deck payment');
 let found:{raw:W.P;player:W.P;first:ReturnType<typeof resolveJoint>;second:ReturnType<typeof resolveJoint>}|undefined;
 const original={x:s.player.x,z:s.player.z};
 for(let x=-10;x<=-6&&!found;x+=.1)for(let z=15;z<=19&&!found;z+=.1){
  const raw={x,z};Object.assign(s.player,original);const all=resolveCaillebotisJointCandidates(s,raw,0);
  if(all.length<2||!all.every(c=>W.canPlace(s,'caillebotis',c.pose,c.pose.a).ok))continue;
  for(let deg=0;deg<360&&!found;deg+=5){
   const a=deg*Math.PI/180,player={x:all[0].pose.x+9.04*Math.cos(a),z:all[0].pose.z+9.04*Math.sin(a)};
   if(W.constructionGround(s,player.x,player.z)<.36)continue;
   Object.assign(s.player,player);
   const first=resolveJoint(s,'caillebotis',raw,0),candidates=resolveCaillebotisJointCandidates(s,raw,0);
   if(!first.anchor||W.canPlace(s,'caillebotis',first.pose,first.pose.a).why!=='Terrain hors de portée')continue;
   const second=candidates.slice(1).find(c=>W.canPlace(s,'caillebotis',c.pose,c.pose.a).ok);
   if(second)found={raw,player,first,second};
  }
 }
 assert.ok(found,'native geometry solver must have concrete first-refused / further-valid witness');
 const {raw,player,first,second}=found;Object.assign(s.player,player);const before=W.serialize(s);
 assert.deepEqual(resolveJoint(s,'caillebotis',raw,0),first);
 assert.equal(W.canPlace(s,'caillebotis',first.pose,first.pose.a).why,'Terrain hors de portée');
 assert.equal(W.place(s,'caillebotis',first.pose,first.pose.a).ok,false);assert.equal(W.serialize(s),before);
 const manual=createManualDeckAnchor(),scope={},choices=manual.aim(s,scope,raw,0,false);assert.ok(choices.length);assert.deepEqual(choices[0].resolution,second);assert.equal(W.serialize(s),before);
 const t=manual.current(s,scope,false)!;assert.equal(manual.consume(s,scope,false,t),t);assert.equal(manual.consume(s,scope,false,t),undefined);
 assert.ok(W.place(s,'caillebotis',t.resolution.pose,t.resolution.pose.a).ok);assert.equal(s.bag.bois,15);assert.equal(s.bag.pierre,5);
 assert.equal(W.serialize(W.restore(W.serialize(s))!),W.serialize(s));console.log('A6 exact deck choice',JSON.stringify({raw,player,first,second,firstReason:'Terrain hors de portée',paid:s.buildings.at(-1),bag:s.bag}));
});
test('A6 ferrure alternative uses actual paid-world foot witnesses and native kit stock, never inferred feet',()=>{
 const fixture=fixtureMurFerrure(42),s=readClochesSession(fixture.raw)!;const {point,orientation}=fixture,before=saveClochesSession(s),plain=W.canPlace(s.world,'mur',point,orientation),metal=canPlaceFerrure(s,point,orientation);
 const f=W.ferrureSupports(s.world,point,orientation);assert.equal(plain.ok,false);assert.equal(plain.why,'Un pied du mur ne touche pas le sol');assert.ok(metal.ok,metal.why);assert.ok(f.ok,f.why);assert.equal(f.feet.length,2);assert.ok(f.feet.some(x=>x.delta>.37));
 assert.equal(saveClochesSession(s),before);const stock=ferrureStock(s);assert.ok(stock);assert.ok(placeFerrure(s,point,orientation).ok);assert.equal(ferrureStock(s),stock-1);assert.ok(s.ferrage!.walls.includes(s.world.buildings.at(-1)!.id));assert.equal(saveClochesSession(readClochesSession(saveClochesSession(s))!),saveClochesSession(s));
 console.log('A6 exact same pose ferrure',JSON.stringify({point,orientation,plain,metal,feet:f.feet,stockBefore:stock,stockAfter:ferrureStock(s)}));
});
test('A6 paid construction can actually prevent due renewable node without making the placement invalid',()=>{
 const s=W.newWorld(42);s.bag.bois=24;s.bag.pierre=24;
 const n=s.nodes.find(n=>n.kind==='baies'&&regrowDelay(n)>0)!;assert.ok(n);Object.assign(s.player,n);while(n.left){s.player.stamina=100;assert.ok(W.gather(s).ok);}
 assert.ok(n.regrowAt);let player:W.P|undefined;
 for(let d=0;d<360&&!player;d+=10){const a=d*Math.PI/180,p={x:n.x+3*Math.cos(a),z:n.z+3*Math.sin(a)};if(W.constructionGround(s,p.x,p.z)<.36)continue;Object.assign(s.player,p);if(W.canPlace(s,'feu',n,0).ok)player=p;}
 assert.ok(player);Object.assign(s.player,player);const before=W.serialize(s),control=W.restore(before)!;assert.ok(control);const due=Math.floor(n.regrowAt)+1.9;
 assert.ok(W.canPlace(s,'feu',n,0).ok);assert.equal(W.serialize(s),before);assert.ok(W.place(s,'feu',n,0).ok);assert.equal(s.bag.bois,21);assert.equal(s.bag.pierre,21);
 s.t=due;control.t=due;W.step(s,.25,{x:0,z:0});W.step(control,.25,{x:0,z:0});assert.equal(n.left,0);assert.equal(control.nodes.find(x=>x.id===n.id)!.left,n.max);
 console.log('A6 actual regrowth obstruction',JSON.stringify({node:n.id,point:{x:n.x,z:n.z},player,due,blocked:n.left,control:control.nodes.find(x=>x.id===n.id)!.left,paid:s.buildings.at(-1),distance:W.dist(s.buildings.at(-1)!,n),delay:regrowDelay(n)}));
});