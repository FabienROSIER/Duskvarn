import {installSail} from '../src/world.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import {act,choose,footInteraction,homeColdRefuge,newWorld,objective,place,warmth} from '../src/world.ts';
import {avancer,bouche,hacheEtMateriaux,jusqua,marcher,premierFroid,sousRoche} from './premiere-nuit-fixture.ts';

test('la hache et la voile restent facultatives, le feu est un conseil naturel',()=>{
  assert.equal(objective(newWorld(42)),'La nuit sera froide. Un feu à l’abri aide à tenir.');
  const s=hacheEtMateriaux();
  assert.equal(s.choice,null);
  assert.equal(objective(s),'La nuit sera froide. Un feu à l’abri aide à tenir.');
});

test('un vrai foyer sous roche retire le détour, même au-delà de son rayon de chauffe',()=>{
  const s=hacheEtMateriaux();sousRoche(s);
  assert.ok(place(s,'feu',s.shelter,0).ok);
  assert.deepEqual(warmth(s),{covered:true,fire:true});
  assert.equal(objective(s),'Camp abrité · feu prêt pour la nuit');
  jusqua(s,610.025);marcher(s,{x:s.shelter.x+2,z:s.shelter.z+7.3},.55);
  assert.deepEqual(warmth(s),{covered:false,fire:false});
  assert.equal(s.choice,null);
  assert.equal(objective(s),'Camp abrité · feu prêt pour la nuit');
});

test('un feu exposé n’est pas un camp abrité ; le toit est une autre vraie solution',()=>{
  const s=hacheEtMateriaux(true),site=bouche(s,3.8);
  marcher(s,site,.43);assert.ok(place(s,'feu',site,0).ok);
  assert.deepEqual(warmth(s),{covered:false,fire:true});
  assert.equal(objective(s),'La nuit sera froide. Un feu à l’abri aide à tenir.');
  jusqua(s,610.025);assert.deepEqual(warmth(s),{covered:false,fire:false});
  assert.equal(objective(s),'La nuit sera froide. Un feu à l’abri aide à tenir.');
  assert.ok(place(s,'toit',site,0).ok);
  assert.deepEqual(warmth(s),{covered:true,fire:true});
  assert.equal(objective(s),'Camp abrité · feu prêt pour la nuit');
});

test('le froid du premier orage garde le repli, puis distingue la pluie du foyer absent',()=>{
  const s=premierFroid();assert.deepEqual(homeColdRefuge(s),s.shelter);
  assert.equal(objective(s),'Froid · trouve un abri');
  sousRoche(s);assert.ok(s.player.temp<=35);assert.deepEqual(warmth(s),{covered:true,fire:false});
  assert.equal(objective(s),'Au sec · pas de foyer allumé');
});

test('on peut encore choisir la voile au vrai treuil après avoir allumé un feu protégé',()=>{
  const s=hacheEtMateriaux();sousRoche(s);assert.ok(place(s,'feu',s.shelter,0).ok);
  marcher(s,s.rack,2.2);assert.equal(footInteraction(s).kind,'sailcloth');
  assert.equal(act(s),'voile');assert.equal(s.choice,null);
  const roof=structuredClone(s);
  // Use a clean apprentice without fire for the roof's remaining action.
  const novice=hacheEtMateriaux();marcher(novice,novice.rack,2.2);
  assert.ok(choose(novice,'toit').ok);assert.match(objective(novice),/Toile emportée/);assert.equal(novice.buildings.length,0);
  Object.assign(novice.player,novice.shelter);assert.ok(installSail(novice).ok);assert.equal(objective(novice),'Un feu à l’abri aide à tenir · 3 bois, 3 pierres');
  assert.ok(choose(roof,'treuil').ok);assert.equal(objective(roof),'Caisse en route · 12 s');
  avancer(roof,12.05);assert.equal(objective(roof),'Récupère la caisse au quai');
  assert.equal(footInteraction(roof).kind,'cargo');assert.ok(roof.condition.includes('a touché le quai'));
  assert.notEqual(act(roof),'voile');assert.equal(roof.cargo,'pris');
});

test('nuit et aube gardent leur priorité avec un foyer protégé et aucune toile',()=>{
  const s=hacheEtMateriaux();sousRoche(s);assert.ok(place(s,'feu',s.shelter,0).ok);
  jusqua(s,694.02);assert.match(objective(s),/^Aube dans/);
  jusqua(s,900.02);assert.equal(s.dawn,true);assert.equal(s.died,0);assert.equal(s.choice,null);
  assert.equal(objective(s),'Première aube · camp abrité');
});

test('la toile tendue loin du foyer ne fait pas déclarer la préparation achevée sous la pluie',()=>{
 const s=hacheEtMateriaux(true);marcher(s,s.rack,2.2);assert.ok(choose(s,'toit').ok);
 sousRoche(s);assert.ok(installSail(s).ok);
 const site=bouche(s,4.6);marcher(s,site,.43);assert.ok(place(s,'feu',site,0).ok);
 assert.deepEqual(warmth(s),{covered:false,fire:true});
 assert.equal(objective(s),'Foyer exposé · protège-le de la pluie');
 jusqua(s,610.025);assert.deepEqual(warmth(s),{covered:false,fire:false});
 assert.equal(objective(s),'Foyer exposé · protège-le de la pluie');
 // Paid roof actually covers the fire, not just another roof anywhere on the island.
 assert.ok(place(s,'toit',site,0).ok);assert.deepEqual(warmth(s),{covered:true,fire:true});
 assert.equal(objective(s),'Camp abrité · feu prêt pour la nuit');
});
