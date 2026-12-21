import assert from 'node:assert/strict';
import {act,footInteraction,gather,navigationUnlocked,newWorld,place,reach,warmth} from '../src/world.ts';
import {avancer,hacheEtMateriaux,jusqua,marcher,sousRoche} from './premiere-nuit-fixture.ts';

export function matinAuCamp(lire=false){
  const s=hacheEtMateriaux();
  sousRoche(s);
  assert.ok(place(s,'feu',s.shelter,0).ok);
  jusqua(s,900.02);
  assert.equal(s.dawn,true);assert.equal(s.died,0);assert.equal(s.shoalVisited,false);
  assert.deepEqual(warmth(s),{covered:true,fire:true});
  if(lire){
    for(const [x,z,r] of [[-9.2,17.3,.51],[-4.8,16.3,.76],[-4.7,7,1],[-5,-8,1.1]])marcher(s,{x,z},r);
    marcher(s,{x:s.ruins.x,z:s.ruins.z+1.9},.46);
    assert.equal(footInteraction(s).kind,'stele');
    assert.notEqual(act(s),'voile');
    for(const [x,z,r] of [[-5,-8,1.1],[-4.7,7,1],[-4.8,16.3,.76],[-9.2,17.3,.51]])marcher(s,{x,z},r);
    sousRoche(s);
  }
  assert.equal(s.visits.ruins,lire);
  return s;
}


export function campSansHache(seed=42){
  const s=newWorld(seed);
  for(const id of ['start-0','start-3']){
    const node=s.nodes.find(v=>v.id===id)!;
    marcher(s,node,2.1);
    for(let i=0;i<3;i++){
      assert.equal(reach(s)?.id,id);assert.ok(gather(s).ok);avancer(s,.1);
    }
  }
  sousRoche(s);assert.ok(place(s,'feu',s.shelter,0).ok);
  assert.equal(s.axe,false);assert.equal(s.dawn,false);
  assert.equal(s.visits.ruins,false);assert.equal(navigationUnlocked(s),false);
  return s;
}
export function matinSansHache(seed=42){
  const s=campSansHache(seed);
  jusqua(s,900.02);
  assert.equal(s.dawn,true);assert.equal(s.died,0);
  return s;
}
