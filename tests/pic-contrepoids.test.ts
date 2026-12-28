import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,dist,footInteraction,newWorld,reach,restore,serialize,worldCableGuidance,worldCarreletStatus,type P} from '../src/world.ts';

const ready=(seed:number,pic:boolean)=>{
  const s=newWorld(seed);
  Object.assign(s,{t:1450,region:'shoal',axe:true,dawn:true,shoalVisited:true,shoalReserveSeen:true,
    nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;s.atelier={corde:0,planche:0,pic,cape:false,lame:false};
  return s;
};
const between=(a:P,b:P,t:number)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});

test('près de la réserve, le bloc intact ne détourne ni Miner ni Ramasser',()=>{
  for(const seed of [42,233,317])for(const equipped of [true,false]){
    const s=ready(seed,equipped),r=s.shoal.reserve,b=worldCarreletStatus(s)!.site.block;
    Object.assign(s.player,{x:r.x-1.85,z:r.z+.26});
    // Les deux objets peuvent être touchés depuis cette façade, le gros amas est la cible.
    assert.ok(dist(r,s.player)<2.65&&dist(b,s.player)<1.55);
    assert.equal(reach(s),r);
    assert.equal(worldCableGuidance(s)?.label,'Réserve haute');
    assert.equal(footInteraction(s).label,equipped?'Miner':'Ramasser',`graine ${seed}, pic ${equipped}`);
    const n=equipped?3:1;
    assert.deepEqual(act(s),{ok:true,why:equipped?'+3 pierres':'+1 pierre'});
    assert.equal(s.bag.pierre,n);assert.equal(r.left,4-n);
    assert.equal(s.carrelet,undefined);
    assert.equal(worldCarreletStatus(s)?.phase,'ground');
  }
});

test('à partage égal, la récolte reste stable même après reprise du carnet',()=>{
  const s=ready(317,true),r=s.shoal.reserve,b=worldCarreletStatus(s)!.site.block;
  Object.assign(s.player,between(b,r,1.55/(1.55+2.65)));
  assert.ok(dist(r,s.player)<2.65&&dist(b,s.player)<1.55);
  for(let i=0;i<8;i++)assert.equal(footInteraction(s).label,'Miner');
  const next=restore(serialize(s));assert.ok(next);
  assert.equal(footInteraction(next).label,'Miner');
});

test('vers le bloc, Soulever reste possible au-dessus du basalte et le portage prime jusqu’au levier',()=>{
  for(const seed of [42,233,317]){
    const s=ready(seed,true),r=s.shoal.reserve,{block,lever}=worldCarreletStatus(s)!.site;
    Object.assign(s.player,between(block,r,.24));
    assert.equal(reach(s),r);
    assert.equal(footInteraction(s).label,'Soulever');
    const stone=s.bag.pierre;
    assert.deepEqual(act(s),{ok:true,why:'Tu portes le contrepoids.'});
    assert.equal(s.bag.pierre,stone);assert.equal(r.left,4);
    Object.assign(s.player,{x:r.x-1.85,z:r.z+.26});
    assert.equal(footInteraction(s).label,'Poser');
    assert.deepEqual(act(s),{ok:true,why:'Contrepoids posé.'});
    assert.equal(footInteraction(s).label,'Soulever');
    assert.deepEqual(act(s),{ok:true,why:'Tu portes le contrepoids.'});
    Object.assign(s.player,lever);
    assert.equal(footInteraction(s).label,'Installer');
    assert.deepEqual(act(s),{ok:true,why:'Contrepoids installé. Le filet peut s’abaisser.'});
    assert.equal(footInteraction(s).label,'Abaisser');
    assert.equal(s.bag.pierre,stone);assert.equal(r.left,4);
  }
});
