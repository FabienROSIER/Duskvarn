import assert from 'node:assert/strict';
const W=await import(new URL('src/world.ts', 'file://'+process.cwd()+'/'));
const {matinSansHache}=await import(new URL('tests/cap-camp-fixture.ts', 'file://'+process.cwd()+'/'));
const {avancer,bouche,marcher,sousRoche}=await import(new URL('tests/premiere-nuit-fixture.ts', 'file://'+process.cwd()+'/'));
const paidLot={bois:7,pierre:3,fibre:3,baies:0};
function gathering(seed){
 const s=matinSansHache(seed),start=s.t;
 marcher(s,bouche(s),.52);
 for(const [id,n] of [['start-1',4],['start-2',3],['start-4',3],['start-5',3]]){
  const node=s.nodes.find(v=>v.id===id);assert.ok(node);marcher(s,node,2.1);
  for(let i=0;i<n;i++){assert.equal(W.reach(s)?.id,id);assert.ok(W.gather(s).ok);avancer(s,.1);}
 }
 assert.deepEqual(s.bag,paidLot);assert.equal(s.died,0);sousRoche(s);return {s,seconds:s.t-start};
}
function navigate(start,passage,destination='shoal'){
 const s=W.restore(start);assert.ok(s);const bag={...s.bag},depart=s.t,initialTemp=s.player.temp;
 assert.ok(W.choosePassage(s,passage).ok);let result=W.act(s);assert.ok(result!=='voile'&&result.ok&&W.atSea(s),JSON.stringify(result));let distance=0;
 for(let i=0;i<10000;i++){const v=W.voyageStatus(s),b=W.boatPose(s);if(v.action==='dock'){result=W.act(s);assert.ok(result!=='voile'&&result.ok);assert.equal(s.region,destination);assert.equal(W.atSea(s),false);assert.equal(s.died,0);assert.deepEqual(s.bag,bag);return {seconds:s.t-depart,distance,temperatureLoss:initialTemp-s.player.temp,bag,arrived:s.region,raw:W.serialize(s)};}
 const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=W.dist(b,v.target);
 W.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
 distance+=W.dist(b,W.boatPose(s));
 }
 throw Error('route timeout');
}
const rows=[];
for(const seed of [42,233]){
 const {s,seconds}=gathering(seed);marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 const full=W.serialize(s);
 // Diagnostic sensitivity only: empty the carried inventory in a clone of
 // the exact same departure state, with no change to time, world or weather.
 // This is not a playable progression or a production save.
 const clone=W.restore(full);assert.ok(clone);clone.bag={bois:0,pierre:0,fibre:0,baies:0};const unloaded=W.serialize(clone);assert.equal(W.serialize(s),full);
 for(const passage of ['chenal','large']){const cargo=navigate(full,passage),control=navigate(unloaded,passage);const homeCargo=navigate(cargo.raw,passage,'home'),homeControl=navigate(control.raw,passage,'home'); delete cargo.raw;delete control.raw;delete homeCargo.raw;delete homeControl.raw;rows.push({seed,passage,gatherSeconds:seconds,departureClock:s.t,cargo,control,homeCargo,homeControl,roundTripCargo:cargo.seconds+homeCargo.seconds,roundTripControl:control.seconds+homeControl.seconds,deltaSeconds:cargo.seconds-control.seconds,deltaDistance:cargo.distance-control.distance,deltaTemp:cargo.temperatureLoss-control.temperatureLoss});}
}
console.log(JSON.stringify({source:'3023eab39e7dd2cf3ebb20d7f7610b8977447848',scope:'simulation native issue from genuine resource gather; unloaded comparison cloned diagnostic only; not human playtest',rows},null,2));
