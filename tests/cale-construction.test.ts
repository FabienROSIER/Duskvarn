import assert from 'node:assert/strict';
import test from 'node:test';
import {act,atSea,canPlace,discover,manage,newWorld,place,restore,serialize} from '../src/world.ts';

const ouvrages=[
  {kind:'etabli',x:55,z:4,a:0},{kind:'etabli',x:55,z:2,a:0},
  {kind:'etabli',x:56,z:6,a:Math.PI/2},{kind:'scierie',x:56,z:1,a:0},
  {kind:'etabli',x:53,z:4,a:0},
] as const;

for(const dernier of ['etabli','scierie'] as const){
  test(`l’emprise du dernier ${dernier} laisse une place à la cale, même avant le déblocage`,()=>{
    const s=newWorld(0);
    Object.assign(s.player,{x:51.04,z:3.22});
    Object.assign(s.bag,{bois:60,pierre:60,fibre:60});
    const i=dernier==='etabli'?4:3;
    for(const [j,b] of ouvrages.entries())if(j!==i){
      const pose=place(s,b.kind,b,b.a);
      assert.ok(pose.ok,pose.why);
    }
    const b=ouvrages[i],before=serialize(s);
    assert.deepEqual(canPlace(s,b.kind,b,b.a),{ok:false,why:'Laisse un passage libre à la cale.'});
    assert.equal(place(s,b.kind,b,b.a).ok,false);
    assert.equal(serialize(s),before,'aucun ouvrage ni débit lorsque la pose est refusée');
    s.t=1520;s.dawn=s.axe=s.visits.ruins=true;s.choice='toit';
    Object.assign(s.player,{x:54.064,z:2.910});
    const reopened=restore(serialize(s));
    assert.ok(reopened);
    const action=act(reopened);
    assert.ok(action!=='voile'&&action.ok,JSON.stringify(action));
    assert.ok(atSea(reopened));
  });
}

test('une ancienne cale obstruée se libère en démontant un établi, sans modifier la sauvegarde au chargement',()=>{
  const s=newWorld(0);
  s.t=1520;s.dawn=s.axe=s.visits.ruins=true;s.choice='toit';
  Object.assign(s.player,{x:54.064,z:2.910});
  // Positions sur la grille et rotations valides réellement acceptées avant la correction.
  for(const b of ouvrages)s.buildings.push({...b,id:'pose-'+ ++s.serial});
  discover(s);
  const raw=serialize(s),old=restore(raw);
  assert.ok(old);
  assert.equal(serialize(old),raw);
  assert.deepEqual(act(old),{ok:false,why:'La cale est obstruée.'});
  assert.ok(manage(old,'pose-5','remove').ok);
  const action=act(old);
  assert.ok(action!=='voile'&&action.ok);
  assert.ok(atSea(old));
});
