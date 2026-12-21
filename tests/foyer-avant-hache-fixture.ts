import assert from 'node:assert/strict';
import {gather,newWorld,place,reach} from '../src/world.ts';
import {avancer,marcher,sousRoche} from './premiere-nuit-fixture.ts';

// Toute la préparation se joue sans mettre de matériaux en poche ni forcer l'aube.
export function premierFoyerSansHache(seed=42){
  const s=newWorld(seed);
  for(const id of ['start-0','start-3']){
    const node=s.nodes.find(n=>n.id===id)!;
    marcher(s,node,2.1);
    for(let i=0;i<3;i++){
      assert.equal(reach(s)?.id,id);assert.ok(gather(s).ok);avancer(s,.15);
    }
  }
  sousRoche(s);
  assert.ok(place(s,'feu',s.shelter,0).ok);
  return s;
}
