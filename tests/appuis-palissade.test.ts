import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canPlace,isWet,place,restore,serialize,shoalWindShelter,warmth} from '../src/world.ts';
import {avancer} from './premiere-nuit-fixture.ts';

const raw=(file:string)=>readFileSync(new URL('./fixtures/appuis-palissade/'+file+'.json',import.meta.url),'utf8');
function lire(file:string){
  const s=restore(raw(file));assert.ok(s);assert.equal(s.region,'shoal');assert.equal(s.player.hp,100);assert.equal(s.died,0);return s;
}
const refusal={ok:false,why:'Un pied du mur ne touche pas le sol'};
for(const {seed,p,pe} of [
  {seed:42,p:{x:148,z:5},pe:{x:142,z:-4}},
  {seed:233,p:{x:147,z:12},pe:{x:142,z:2}}
]){
  test('palissade graine '+seed+' : refus avant dépense si un pied est dans le vide',()=>{
    const s=lire(seed+'-plage'),before=serialize(s);
    assert.deepEqual(canPlace(s,'mur',p,Math.PI/2),refusal);
    assert.deepEqual(place(s,'mur',p,Math.PI/2),refusal);
    assert.equal(serialize(s),before);
  });
  test('palissade graine '+seed+' : même dalle bien pivotée, mêmes ressources',()=>{
    const s=lire(seed+'-plage');
    assert.ok(place(s,'mur',p,Math.PI).ok);
    assert.deepEqual(s.bag,{bois:6,pierre:3,fibre:4,baies:0});
    assert.deepEqual(restore(serialize(s))?.buildings,s.buildings);
  });
  test('palissade graine '+seed+' : le toit et le foyer n’utilisent pas la règle des pieds du mur',()=>{
    for(const kind of ['toit','feu'] as const){
      const s=lire(seed+'-plage');
      assert.ok(place(s,kind,p,Math.PI/2).ok);assert.equal(s.buildings.at(-1)?.kind,kind);
    }
  });
  test('palissade graine '+seed+' : les appuis gardent un vrai pare-vent à la pluie au plateau',()=>{
    const nue=lire(seed+'-pluie'),couverte=lire(seed+'-pluie'),chaleur=nue.player.temp;
    assert.ok(isWet(nue.t));assert.equal(shoalWindShelter(nue),null);
    assert.ok(place(couverte,'mur',pe,0).ok);
    assert.deepEqual(warmth(couverte),{covered:false,fire:false});
    assert.equal(shoalWindShelter(couverte),'mur');
    avancer(nue,3);avancer(couverte,3);
    assert.ok(Math.abs((chaleur-nue.player.temp)-10.8)<1e-8);
    assert.ok(Math.abs((chaleur-couverte.player.temp)-2.04)<1e-8);
    assert.equal(couverte.player.hp,100);
    assert.equal(shoalWindShelter(restore(serialize(couverte))!),'mur');
  });
}
test('palissade : un mur déjà posé dans un carnet historique n’est pas revalidé ni déplacé',()=>{
  const s=lire('233-mur-existant');
  assert.equal(serialize(s),raw('233-mur-existant'));
  assert.equal(s.buildings.at(-1)?.a,Math.PI/2);assert.equal(s.bag.bois,6);
});
