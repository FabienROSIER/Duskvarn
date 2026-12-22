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
 // Versant noir brut : jeu courant ne dispose d'aucune récolte de bois/fibres sur le Goulet.
 let s=j.newWorld(seed);console.log(seed,'ressources Goulet natives',s.shoal.nodes.map(x=>[x.kind,x.left,x.id]));
 for(const [id,n] of [['start-0',4],['start-1',4],['start-2',2],['start-3',4],['start-4',2],['start-5',3]])collect(s,id,n);
 sousRoche(s);assert.ok(j.place(s,'feu',s.shelter,0).ok);assert.equal(s.t<610,true);
 jusqua(s,900.02);
 console.log('aube',s.t,s.player.hp,s.bag);
 marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
 marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 assert.ok(j.choosePassage(s,'chenal').ok);agir(s);arrive(s);assert.equal(s.region,'shoal');
 marcher(s,s.shoal.lee,.7);const camp={x:s.shoal.plateau.x,z:s.shoal.plateau.z};
 assert.ok(j.place(s,'feu',camp,0).ok);assert.ok(j.place(s,'toit',camp,0).ok);
 assert.deepEqual(j.warmth(s),{covered:true,fire:true});
 console.log('camp Goulet',s.t,s.player.hp,s.bag);
 const q=j.worldCarreletStatus(s).site;
 marcher(s,q.block,1.05);agir(s);marcher(s,s.shoal.lee,.72);marcher(s,s.chart.docks.shoal.land,.4);
 marcher(s,q.lever,1);assert.ok(j.useCarrelet(s,'install').ok);assert.ok(j.useCarrelet(s,'lower-net').ok);avancer(s,3.8);assert.ok(j.useCarrelet(s,'raise-net').ok);
 assert.ok(s.carrelet.caught);
 marcher(s,s.chart.docks.shoal.land,1.15);agir(s);arrive(s);assert.equal(s.region,'home');
 const raw=j.serialize(s);s=j.restore(raw);assert.equal(j.serialize(s),raw);
 agir(s);arrive(s);assert.equal(s.region,'shoal');
 marcher(s,s.shoal.lee,.7);
 assert.deepEqual(j.warmth(s),{covered:true,fire:true});
 assert.equal(j.worldCarreletStatus(s).phase,'mounted');
 const second=j.serialize(s);assert.equal(j.serialize(j.restore(second)),second);
 console.log('deuxième sortie',s.t,s.player.hp,s.buildings.map(b=>b.kind),s.carrelet.caught,s.died);
}
