import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campFilterGroup,campFilterOptions,campFilterMatches,type CampFilter} from '../src/camp-filter.ts';
import type {Build} from '../src/world.ts';
const kinds:Build[]=['jardin','scierie','etabli','feu','mur','porte','fenetre','toit','casier','caillebotis','auvent'];
test('chaque plan a une famille de recherche, sans exclure les pilotis ni les ouvrages améliorés',()=>{
 assert.deepEqual(kinds.map(campFilterGroup),['work','work','work','cover','walls','walls','walls','cover','storage','cover','cover']);
 assert.equal(campFilterGroup('pilotis'),'pilotis');for(const k of [...kinds,'pilotis'] as const)assert.equal(campFilterMatches('all',k),true);
 assert.deepEqual(kinds.filter(k=>campFilterMatches('work',k)),['jardin','scierie','etabli']);
});
test('filtre réservé aux grands camps, compte exact et aucune famille vide initiale',()=>{
 assert.deepEqual(campFilterOptions(['etabli','casier','scierie'],'all'),[]);
 assert.deepEqual(campFilterOptions(Array(12).fill('mur'),'all'),[]);
 assert.deepEqual(campFilterOptions([...kinds,'pilotis','pilotis'],'all'),[
  {id:'all',count:13,label:'Tous (13)'},{id:'work',count:3,label:'Ateliers (3)'},{id:'storage',count:1,label:'Rangement (1)'},{id:'walls',count:3,label:'Parois (3)'},{id:'cover',count:4,label:'Sols et abris (4)'},{id:'pilotis',count:2,label:'Pilotis (2)'}]);
});
test('si le dernier résultat disparaît, le filtre choisi demeure explicitement vide; retour à tous possible',()=>{
 const filter:CampFilter='work';const choices=campFilterOptions([...Array<Build>(11).fill('mur'),'toit'],filter);assert.deepEqual(choices.find(o=>o.id===filter),{id:'work',count:0,label:'Ateliers (0)'});assert.equal(choices[0].count,12);
});
