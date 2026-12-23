import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,atSea,choose,newWorld,serialize,footInteraction,boatPose,dist,voyageStatus} from '../src/world.ts';
import {quayRivageBlocked,nearReturnQuay} from '../src/quai-rivage-display.ts';
const ready=()=>{const s=newWorld(42);s.t=216;s.axe=true;Object.assign(s.player,s.rack,{temp:100});return s;};
function attempt(s:ReturnType<typeof ready>,kind:string,ready:boolean,f:()=>unknown){if(!quayRivageBlocked(s,kind,ready))return f();}
test('la voile et la caisse du Rivage attendent le vrai quai sans changer le carnet',()=>{
 const s=ready();assert.equal(footInteraction(s).kind,'sailcloth');let before=serialize(s);
 attempt(s,'choose',false,()=>choose(s,'treuil'));assert.equal(serialize(s),before);
 attempt(s,'choose',true,()=>choose(s,'treuil'));assert.equal(s.choice,'treuil');s.cargo='livre';before=serialize(s);
 assert.equal(footInteraction(s).kind,'cargo');attempt(s,'cargo',false,()=>act(s));assert.equal(serialize(s),before);
 attempt(s,'cargo',true,()=>act(s));assert.equal(s.cargo,'pris');assert.equal(s.bag.bois,5);assert.equal(s.bag.pierre,3);assert.equal(s.bag.fibre,2);
});
test('départ à quai exige bois visibles, retour marin de sécurité garde le mouillage natif',()=>{
 const s=ready();s.t=1140;s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';Object.assign(s.player,s.chart.docks.home.land);const before=serialize(s),dock=structuredClone(s.chart.docks.home);
 assert.equal(footInteraction(s).kind,'boat');attempt(s,'boat',false,()=>act(s));assert.equal(serialize(s),before);
 attempt(s,'boat',true,()=>act(s));assert.ok(atSea(s));assert.ok(dist(boatPose(s),dock.berth)<1e-6);
 assert.equal(quayRivageBlocked(s,'boat',false),false);attempt(s,'boat',false,()=>act(s));assert.equal(atSea(s),false);assert.equal(s.region,'home');assert.deepEqual(s.chart.docks.home,dock);assert.ok(dist(s.player,dock.land)<2.8);
 assert.equal(quayRivageBlocked(s,'gather',false),false);assert.equal(quayRivageBlocked(s,'boat',false,true),false);s.region='shoal';assert.equal(quayRivageBlocked(s,'boat',false),false);
});

test('la destination réellement accostable près du Rivage prime sur le cap vers une balise, jamais un autre quai',()=>{
 const s=ready();s.t=1140;s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';Object.assign(s.player,s.chart.docks.home.land);
 assert.equal(nearReturnQuay(s),false);assert.equal(act(s).ok,true);
 const v=voyageStatus(s);assert.equal(v.action,'return');assert.ok(dist(v.target,s.chart.docks.home.berth)>1);assert.equal(nearReturnQuay(s,v),true);
 assert.equal(s.nav.mode,'sailing');if(s.nav.mode!=='sailing')return;
 const native=structuredClone(s.nav);Object.assign(s.nav,s.chart.docks.shoal.berth);Object.assign(s.player,s.chart.docks.shoal.berth);
 assert.equal(voyageStatus(s).action,'dock');assert.equal(nearReturnQuay(s),false);
 Object.assign(s.nav,native,{x:native.x+1000});Object.assign(s.player,{x:native.x+1000,z:native.z});assert.equal(nearReturnQuay(s),false);
});
