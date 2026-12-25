import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {step,stepOffshoreClock,serialize,restore,isNight,dist,type State} from '../src/world.ts';

// These exact, synthetic old-reader fixtures were produced by the old .134
// native engine. The stale fixtures include a real boat crossing, paid roof,
// genuine time advance on the Goulet, save/reload and actual return to Rivage.
const hashes={
 'fend-ancien-nuit2-42.json':'0f37f7672b5746047840f43ff16e602865444f5e2a412abbecf810566bd5bba7',
 'fend-ancien-stale-nuit3-42.json':'aa18454fbfa95f8f6c0e23329ab45b7e3b06a61a0bf1ca671951779bcefaeb45',
 'fend-ancien-nuit2-233.json':'37ad607d18fc2cada8d743950801a9d34aa9480b7ae97d159d10d6826affb06a',
 'fend-ancien-stale-nuit3-233.json':'19fe179abcae8ceee56d9ceaf4f30746441d9f744d0ca3b318db79c53126de46',
 'fend-ancien-premiere-sans-marker.json':'8b2ae819c5663d60316e6ab160c589ee8a9c753d01cf481b3575534d72b8fcb2',
 'fend-ancien-nuit1-sans-marker.json':'2cb226c2f15bfd5e8174bb1890a263d531252216a9750a45a10bb4c74edfad3e',
} as const;
const STILL={x:0,z:0};
function old(file:keyof typeof hashes){
 const raw=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8');
 assert.equal(createHash('sha256').update(raw).digest('hex'),hashes[file]);
 const s=restore(raw)!;assert.ok(s);assert.equal(serialize(s),raw);
 return s;
}
const other=(s:State)=>JSON.stringify({bag:s.bag,atelier:s.atelier,buildings:s.buildings,region:s.region,nav:s.nav,cite:s.cite,serial:s.serial,died:s.died,hp:s.player.hp});
function atOffshoreTime(s:State,t:number){while(s.t<t-1e-8)stepOffshoreClock(s,Math.min(.25,t-s.t));}

for(const seed of [42,233] as const)test('ancien vrai retour nuit impaire : seule rencontre explicitement périmée au premier tick '+seed,()=>{
 const current=old(`fend-ancien-nuit2-${seed}.json`),s=old(`fend-ancien-stale-nuit3-${seed}.json`);
 assert.deepEqual(s.enemy,current.enemy);assert.ok(s.enemy&&s.dawn&&s.enemySeen);assert.equal(s.enemyNight,2);assert.equal(Math.floor(s.t/900),3);assert.equal(isNight(s.t),true);
 const before=other(s);step(s,.025,STILL);
 console.log('P1b old stale '+JSON.stringify({seed,t:s.t,live:!!s.enemy,night:s.enemyNight,seen:s.enemySeen,otherSame:other(s)===before}));
 assert.equal(other(s),before);assert.equal(s.enemyNight,2);assert.equal(s.enemySeen,true);assert.equal(s.enemy,null);
 // Ce nettoyage de l'ancien carnet ne mange pas la vraie rencontre admissible.
 atOffshoreTime(s,4335);assert.equal(s.enemy,null);step(s,.025,STILL);
 assert.equal(s.enemyNight,4);assert.equal(s.enemySeen,true);assert.ok(s.enemy);assert.equal(s.enemy.hp,42);assert.ok(dist(s.player,s.enemy)>10);assert.equal(other(s),before);
});
for(const seed of [42,233] as const)test('même nuit explicite : ne pas effacer la rencontre actuelle, même après reprise '+seed,()=>{
 const s=old(`fend-ancien-nuit2-${seed}.json`),enemy=s.enemy;
 assert.ok(enemy);assert.equal(s.enemyNight,Math.floor(s.t/900));
 const before=JSON.stringify(enemy);stepOffshoreClock(s,.025);
 assert.equal(s.enemy,enemy);assert.equal(JSON.stringify(s.enemy),before);
 step(s,.025,STILL);assert.equal(s.enemy,enemy);assert.equal(s.enemyNight,2);assert.equal(s.enemySeen,true);
});
for(const file of ['fend-ancien-premiere-sans-marker.json','fend-ancien-nuit1-sans-marker.json'] as const)test('ancien Fend-Sel sans marqueur nocturne : aucune devinette au tick '+file,()=>{
 const s=old(file),enemy=s.enemy;assert.ok(enemy);assert.equal(s.enemyNight,undefined);assert.equal(s.enemySeen,true);assert.equal(isNight(s.t),true);
 const before=JSON.stringify(enemy);stepOffshoreClock(s,.025);assert.equal(s.enemy,enemy);assert.equal(JSON.stringify(enemy),before);
 step(s,.025,STILL);assert.equal(s.enemy,enemy);assert.equal(s.enemyNight,undefined);assert.equal(s.enemySeen,true);
 // La vraie aube (P1) reste la seule échéance pour la rencontre sans marqueur.
 atOffshoreTime(s,(Math.floor(s.t/900)+1)*900+.1);assert.equal(s.enemy,null);assert.equal(s.enemyNight,undefined);assert.equal(s.enemySeen,true);
});
