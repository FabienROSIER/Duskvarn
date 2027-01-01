import assert from 'node:assert/strict';
import {assemble,gather,reach,useCable,useCarrelet,worldCableRoute,act,boatPose,choosePassage,dist,footInteraction,passagePreview,place,step,voyageStatus,worldCarreletStatus} from '../src/world.ts';
import {hacheEtMateriaux,jusqua,marcher,sousRoche} from './premiere-nuit-fixture.ts';

export function arriverAuGoulet(s=hacheEtMateriaux()){
  sousRoche(s);
  assert.ok(place(s,'feu',s.shelter,0).ok);
  jusqua(s,900.2);
  assert.ok(s.dawn&&s.enemySeen&&!s.died);
  marcher(s,{x:s.shelter.x,z:s.shelter.z+4.4},.55);
  marcher(s,{x:s.shelter.x+4,z:s.shelter.z+4.4},.55);
  marcher(s,{x:s.shelter.x+4,z:s.shelter.z-6},.7);
  marcher(s,s.ruins,2.35);
  const agir=()=>{const r=act(s);assert.ok(r!=='voile'&&r.ok,JSON.stringify(r));};
  assert.equal(footInteraction(s).kind,'stele');agir();
  marcher(s,{x:22,z:-9},1);
  marcher(s,s.chart.docks.home.land,1.3);
  assert.ok(choosePassage(s,passagePreview(s).recommended).ok);agir();
  for(let i=0;i<4500;i++){
    const v=voyageStatus(s),b=boatPose(s);
    if(v.action==='dock'){agir();break;}
    const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
    const turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);
    step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),
      throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  assert.equal(s.region,'shoal');assert.equal(s.nav.mode,'moored');
  return s;
}

export function blocPorteAuQuai(){
  const s=arriverAuGoulet();
  const q=worldCarreletStatus(s)!.site;
  marcher(s,s.shoal.lee,.7);marcher(s,q.block,1.05);
  assert.equal(footInteraction(s).kind,'carrelet');
  const picked=act(s);assert.ok(picked!=='voile'&&picked.ok);
  assert.equal(worldCarreletStatus(s)?.phase,'held');
  marcher(s,s.shoal.lee,.72);marcher(s,s.chart.docks.shoal.land,.4);
  assert.equal(worldCarreletStatus(s)?.phase,'held');
  return s;
}

// Parcours sans dotation : récolter la corde, passer la première nuit, naviguer,
// soulever le bloc, monter le câble, le sangler puis marcher à la réception.
export function contrepoidsDescendantAuQuai(){
  const s=hacheEtMateriaux(),f=s.nodes.find(n=>n.id==='start-6')!;
  marcher(s,f,2.1);
  assert.equal(reach(s),f);
  assert.ok(gather(s).ok);assert.ok(gather(s).ok);assert.ok(assemble(s,'corde').ok);
  arriverAuGoulet(s);
  const q=worldCarreletStatus(s)!.site,r=worldCableRoute(s);
  marcher(s,s.shoal.lee,.7);marcher(s,q.block,1.05);
  assert.ok(useCarrelet(s,'lift').ok);
  marcher(s,r.source,.75);
  assert.ok(useCable(s,{kind:'rig'}).ok);assert.ok(useCarrelet(s,'dispatch').ok);
  marcher(s,s.shoal.lee,.72);marcher(s,r.receiver,2.1);
  assert.equal(worldCarreletStatus(s)?.phase,'descending');
  assert.equal(worldCarreletStatus(s)?.haul?.action,'brake');
  return s;
}
