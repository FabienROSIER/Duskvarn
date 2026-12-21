import test from 'node:test';
import assert from 'node:assert/strict';
import {act,atSea,boatPose,choosePassage,dist,discover,footInteraction,futureCarnet,navigationUnlocked,newWorld,objective,sailclothNearby,
  restore,serialize,step,useCable,useCarrelet,voyageStatus,worldCableRoute,worldCarreletStatus,worldPatelleSite,type State} from '../src/world.ts';
import {archipelagoSheet} from '../src/carnet.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {avancer,bouche,marcher} from './premiere-nuit-fixture.ts';

const still={x:0,z:0};
function agir(s:State){const r=act(s);assert.ok(r!=='voile'&&r.ok,JSON.stringify(r));}
function arrive(s:State){
  for(let i=0;i<4600;i++){
    const v=voyageStatus(s),b=boatPose(s);
    if(v.action==='dock'){agir(s);return;}
    const angle=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
    const turn=Math.atan2(Math.sin(angle),Math.cos(angle)),gap=dist(b,v.target);
    step(s,1/60,still,false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:
      Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  assert.fail('Cale inaccessible');
}
test('aucun refuge en canot avant la première aube ; une vraie aube suffit',()=>{
  const early=newWorld(42);
  Object.assign(early.player,early.chart.docks.home.land);
  assert.equal(choosePassage(early,'chenal').ok,false);
  assert.doesNotMatch(choosePassage(early,'chenal').why,/hache|stèle/i);
  assert.equal(act(early),'voile');assert.equal(atSea(early),false);
  assert.equal(archipelagoSheet(early),null);
  const oldFoot=newWorld(42);oldFoot.t=899.95;oldFoot.dawn=true;oldFoot.axe=true;oldFoot.visits.ruins=true;
  Object.assign(oldFoot.player,oldFoot.rack);
  // Même les trois anciens drapeaux ne permettent pas un *premier* départ avant le lever réel.
  assert.equal(navigationUnlocked(oldFoot),false);assert.equal(act(oldFoot),'voile');
  const s=matinSansHache();
  assert.equal(navigationUnlocked(s),true);assert.ok(archipelagoSheet(s));
  assert.equal(s.axe||s.visits.ruins,false);assert.equal(JSON.parse(serialize(s)).version,1);
});

test('au quai la voile reste utilisable jusqu’à 4,4 m ; le canot ne se propose jamais hors de 2,8 m',()=>{
  const s=matinSansHache();
  for(const [delta,kind,available] of [[2.79,'boat',true],[2.81,'sailcloth',true],[4.39,'sailcloth',true],[4.41,'none',false]] as const){
    Object.assign(s.player,{x:s.rack.x-delta,z:s.rack.z});
    assert.equal(footInteraction(s).kind,kind);assert.equal(sailclothNearby(s),available);
    if(kind!=='boat')assert.equal(choosePassage(s,'chenal').ok,false);
  }
  Object.assign(s.player,s.rack);
  assert.equal(footInteraction(s).kind,'boat');s.choice='treuil';s.cargo='livre';
  assert.equal(footInteraction(s).kind,'cargo');assert.equal(sailclothNearby(s),false);
  agir(s);assert.equal(s.cargo,'pris');assert.equal(footInteraction(s).kind,'boat');
});

for(const seed of [42,233])test('voie de pêche entièrement jouée sans hache ni stèle, reprises exactes, graine '+seed,()=>{
  let s=matinSansHache(seed);
  const resume=()=>{
    const raw=serialize(s),j=JSON.parse(raw);
    assert.equal(j.version,5);
    assert.equal(futureCarnet(raw),false);
    const r=restore(raw);assert.ok(r,'reprise de '+j.voyage?.region);
    assert.equal(serialize(r),raw);
    // Les anciennes enveloppes n'ont jamais pu produire une telle expédition.
    const fake=JSON.stringify({...j,version:j.carrelet?4:j.cable?3:2});
    assert.equal(restore(fake),null);
    s=r;step(s,1/60,still);
  };
  marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  assert.equal(footInteraction(s).kind,'boat');
  assert.doesNotMatch(objective(s),/fabrique|trouve la stèle|cap sur le basalte/i);
  assert.equal(choosePassage(s,'chenal').ok,true);resume();
  agir(s);assert.ok(atSea(s));resume();arrive(s);assert.equal(s.region,'shoal');resume();
  const q=worldCarreletStatus(s)!.site;
  marcher(s,s.shoal.lee,.7);marcher(s,q.block,1.05);assert.equal(footInteraction(s).kind,'carrelet');
  agir(s);resume();assert.equal(worldCarreletStatus(s)?.phase,'held');
  marcher(s,s.shoal.lee,.72);marcher(s,s.chart.docks.shoal.land,.4);
  assert.ok(useCarrelet(s,'set-down').ok);resume();assert.ok(useCarrelet(s,'lift').ok);
  marcher(s,q.lever,1.0);assert.ok(useCarrelet(s,'install').ok);resume();assert.equal(worldCarreletStatus(s)?.phase,'mounted');
  assert.ok(useCarrelet(s,'lower-net').ok);avancer(s,3.8);resume();
  assert.equal(worldCarreletStatus(s)?.net.school,'sur-filet');
  assert.ok(useCarrelet(s,'raise-net').ok);resume();
  assert.ok(s.carrelet?.caught);assert.equal(s.shoal.reserve.left,4);assert.equal(s.cable,undefined);
  assert.equal(s.bag.pierre,0);
  marcher(s,s.chart.docks.shoal.land,1.15);agir(s);resume();arrive(s);resume();
  assert.equal(s.region,'home');assert.equal(s.axe||s.visits.ruins,false);assert.ok(s.carrelet?.caught);
  assert.equal(s.died,0);assert.ok(s.player.hp>0);
  // Même support après une deuxième traversée : pas de deuxième portage.
  agir(s);arrive(s);assert.equal(worldCarreletStatus(s)?.phase,'mounted');
  const before=JSON.parse(serialize(s));
  // Oracle de sérialisation : quand on acquiert réellement les deux anciens prérequis, seule
  // l'enveloppe (et ces deux acquis) change. Pas de nouveau format forcé pour un état v4.
  const owner=restore(serialize(s))!;owner.axe=true;owner.visits.ruins=true;
  const compatible=serialize(owner);
  assert.deepEqual(JSON.parse(compatible),{...before,version:4,axe:true,visits:{ruins:true}});
  assert.equal(serialize(restore(compatible)!),compatible);
});

test('la voie nouvelle ne transforme pas un faux carnet maritime ancien en v5 valable',()=>{
 const s=newWorld(42);s.t=1100;s.dawn=true;s.visits.ruins=true;s.axe=true;
 Object.assign(s.player,s.chart.docks.home.land);agir(s);
 const old=JSON.parse(serialize(s));assert.equal(old.version,2);
 const fresh={...old,version:5,axe:false};
 assert.ok(restore(JSON.stringify(fresh)));
 for(const broken of [{...fresh,t:898},{...fresh,dawn:false},{...fresh,axe:true},{...fresh,voyage:undefined},
   {...fresh,voyage:{...fresh.voyage,region:'shoal'}},{...fresh,carrelet:null},{...fresh,cable:null}])
    assert.equal(restore(JSON.stringify(broken)),null);
 assert.equal(restore(JSON.stringify({...fresh,version:2})),null);
 assert.equal(futureCarnet(JSON.stringify({...fresh,version:6})),true);
});
test('avec ou sans outil la Patelle reste territoriale et le câble reste manœuvrable à son véritable poste',()=>{
 const s=newWorld(233);Object.assign(s,{dawn:true,t:930,region:'shoal',shoalVisited:true,nav:{version:1,mode:'moored',dock:'shoal'}});
 Object.assign(s.player,s.chart.docks.shoal.land);assert.equal(useCable(s,{kind:'rig'}).ok,false);
 Object.assign(s.player,worldCableRoute(s).source);discover(s);
 assert.ok(useCable(s,{kind:'rig'}).ok);const raw=serialize(s);assert.equal(JSON.parse(raw).version,5);
 assert.equal(serialize(restore(raw)!),raw);
 const p=worldPatelleSite(s);
 Object.assign(s.player,{x:p.origin.x+Math.sin(p.guardHeading)*2,z:p.origin.z+Math.cos(p.guardHeading)*2});
 avancer(s,.15);assert.equal(s.patelle?.phase,'redressement');
});
