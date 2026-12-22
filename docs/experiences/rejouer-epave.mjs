import assert from 'node:assert/strict';
import * as j from '../../src/world.ts';
import {marcher,avancer,jusqua,bouche,sousRoche} from '../../tests/premiere-nuit-fixture.ts';
const still={x:0,z:0};
function agir(s){const r=j.act(s);assert.ok(r!=='voile'&&r.ok,JSON.stringify(r));}
function arrive(s){
 for(let i=0;i<4600;i++){
 const v=j.voyageStatus(s),b=j.boatPose(s);
 if(v.action==='dock'){agir(s);return;}
 const angle=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
 const turn=Math.atan2(Math.sin(angle),Math.cos(angle)),gap=j.dist(b,v.target);
 j.step(s,1/60,still,false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
 }
 assert.fail('Cale inaccessible');
}
function collect(s,id,n){const node=s.nodes.find(v=>v.id===id); marcher(s,node,2.1);for(let i=0;i<n;i++){assert.equal(j.reach(s)?.id,id);assert.ok(j.gather(s).ok);avancer(s,.1)}}

for(const seed of [42,233]){
 let s=j.newWorld(seed);
 collect(s,'start-0',2);collect(s,'start-5',1);
 marcher(s,{x:18,z:11},.6);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 assert.ok(j.choose(s,'treuil').ok);avancer(s,12.1);assert.ok(j.useCargo(s).ok);
 assert.deepEqual(s.bag,{bois:7,pierre:3,fibre:3,baies:0});
 // Un terrain à 4 m ou plus de la roche et 4-8 m du quai : essai placement réel.
 let p;
 for(const d of [4,5,6,7,8]){
  for(let i=0;i<16;i++){
   let c={x:s.rack.x+Math.cos(i*Math.PI/8)*d,z:s.rack.z+Math.sin(i*Math.PI/8)*d};
   if(j.dist(c,s.shelter)<4||j.dist(c,s.player)>8.5)continue;
   if(j.canPlace(s,'feu',c).ok&&j.canPlace(s,'toit',c).ok){p=c;break}
  } if(p)break;
 }
 assert.ok(p);
 assert.ok(j.place(s,'toit',p,0).ok); assert.ok(j.place(s,'feu',p,0).ok);marcher(s,p,.5);
 assert.deepEqual(j.warmth(s),{covered:true,fire:true});
 console.log(seed,'camp épave',s.t,p,j.dist(p,s.shelter),s.player.hp,s.bag);
 jusqua(s,900.02);
 console.log('aube',s.t,s.died,s.player.hp);
 assert.equal(s.died,0); assert.equal(s.player.hp,100);
 marcher(s,s.chart.docks.home.land,1.15);assert.ok(j.choosePassage(s,'chenal').ok);agir(s);arrive(s);assert.equal(s.region,'shoal');
 const q=j.worldCarreletStatus(s).site;
 marcher(s,s.shoal.lee,.7);marcher(s,q.block,1.05);agir(s);marcher(s,s.shoal.lee,.72);marcher(s,s.chart.docks.shoal.land,.4);
 marcher(s,q.lever,1);assert.ok(j.useCarrelet(s,'install').ok);assert.ok(j.useCarrelet(s,'lower-net').ok);avancer(s,3.8);assert.ok(j.useCarrelet(s,'raise-net').ok);
 marcher(s,s.chart.docks.shoal.land,1.15);agir(s);arrive(s);
 assert.equal(s.region,'home');marcher(s,p,.5);assert.deepEqual(j.warmth(s),{covered:true,fire:true});
 let raw=j.serialize(s);s=j.restore(raw);assert.equal(j.serialize(s),raw);
 // Nuit suivante au même camp, poisson pêché et couvert persistent.
 jusqua(s,1800.02);assert.equal(s.died,0);assert.equal(s.player.hp,100);assert.ok(s.carrelet.caught);
 console.log('deuxième aube',s.t,s.player.hp,s.died, s.choice,s.cargo,s.buildings.map(b=>b.kind),s.carrelet.caught);
}
