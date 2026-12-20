import assert from 'node:assert/strict';
import test from 'node:test';
import {courantCoupe} from '../src/brise-vent.ts';
const nord={x:0,z:-1}, sol=()=>3.5;
const mur={x:0,z:0,a:0};

test('une palissade perpendiculaire coupe le vent seulement derrière sa vraie largeur',()=>{
  assert.equal(courantCoupe({x:0,z:1.9},nord,[mur],sol),true);
  assert.equal(courantCoupe({x:1.5,z:1.9},nord,[mur],sol),false);
  assert.equal(courantCoupe({x:0,z:-1.9},nord,[mur],sol),false);
  assert.equal(courantCoupe({x:0,z:3.7},nord,[mur],sol),false);
});

test('la bande de calme tourne avec le vent, pas avec la caméra',()=>{
  assert.equal(courantCoupe({x:0,z:1.9},nord,[{...mur,a:Math.PI/2}],sol),false);
  const orientee={...mur,a:Math.PI/2}, ouest={x:-3,z:0};
  assert.equal(courantCoupe({x:1.9,z:0},ouest,[orientee],sol),true);
  assert.equal(courantCoupe({x:1.9,z:0},{x:0,z:0},[orientee],sol),false);
});

test('une paroi plus basse que la zone exposée ne protège pas la crête',()=>{
  assert.equal(courantCoupe({x:0,z:1.9},nord,[mur],p=>p.z>1?4.6:2.9),false);
  assert.equal(courantCoupe({x:0,z:1.9},nord,[mur],p=>p.z>1?4:3.7),true);
  assert.equal(courantCoupe({x:0,z:1.9},nord,[mur],()=>NaN),false);
});
