import {test} from 'node:test';
import assert from 'node:assert/strict';
import {toggleLiaison} from '../src/construction-liaison.ts';
test('le clic Lié remet le mobilier en liaison après un alignement explicite à la craie',()=>{
 assert.deepEqual(toggleLiaison('etabli',true,false,false),{explicit:false,walls:false,furniture:true});
 assert.deepEqual(toggleLiaison('caillebotis',true,true,false),{explicit:false,walls:true,furniture:true});
});
test('le clic Lié remet uniquement les murs en liaison après un alignement à la craie',()=>{
 assert.deepEqual(toggleLiaison('mur',true,false,false),{explicit:false,walls:true,furniture:false});
 assert.deepEqual(toggleLiaison('porte',true,false,true),{explicit:false,walls:true,furniture:true});
});
test('les clics ordinaires conservent le choix de l’autre famille',()=>{
 assert.deepEqual(toggleLiaison('scierie',false,true,true),{explicit:false,walls:true,furniture:false});
 assert.deepEqual(toggleLiaison('jardin',false,false,false),{explicit:false,walls:false,furniture:true});
 assert.deepEqual(toggleLiaison('porte',false,true,false),{explicit:false,walls:false,furniture:false});
});
