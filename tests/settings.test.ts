import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_MIX,MIX_KEY,readMix,saveMix} from '../src/settings.ts';
const storage=()=>new Map<string,string>();
const store=(data:Map<string,string>)=>({
 getItem:(k:string)=>data.get(k)??null,
 setItem:(k:string,v:string)=>{data.set(k,v);},
});
test('Niveaux audio indépendants, zéro reste muet à la reprise',()=>{
 const mem=storage(),data=store(mem), levels={ambience:.24,effects:0,music:.51};
 assert.equal(saveMix(data,levels),true);
 assert.deepEqual(readMix(data),levels);
 assert.equal(mem.size,1);
});
test('Un réglage ancien ou corrompu ne contamine pas les autres niveaux',()=>{
 const mem=storage(),data=store(mem);
 mem.set(MIX_KEY,JSON.stringify({v:1,ambience:7,effects:"0",music:.2}));
 assert.deepEqual(readMix(data),{ambience:1,effects:DEFAULT_MIX.effects,music:.2});
 mem.set(MIX_KEY,'x');assert.deepEqual(readMix(data),DEFAULT_MIX);
 mem.set(MIX_KEY,JSON.stringify({v:2,music:.2}));assert.deepEqual(readMix(data),DEFAULT_MIX);
});
test('Le navigateur peut bloquer le stockage sans bloquer la partie',()=>{
 const data={getItem(){throw Error('bloqué');},setItem(){throw Error('bloqué');}};
 assert.deepEqual(readMix(data),DEFAULT_MIX);
 assert.equal(saveMix(data,{...DEFAULT_MIX,music:0}),false);
});
