import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newWorld,place,serialize,manage} from '../src/world.ts';
import {murComparisonEligible,murComparisonCopy} from '../src/mur-comparison.ts';
test('comparaison Mur I seulement, propriétaire courant par identité, aucun paiement ni requête de modèle',()=>{
 const s=newWorld(42),p={x:s.player.x+3,z:s.player.z};Object.assign(s.bag,{bois:60,pierre:20,fibre:20});assert.ok(place(s,'etabli',{x:s.player.x+1,z:s.player.z-2},0).ok);assert.ok(place(s,'mur',p,0).ok);
 const b=s.buildings.at(-1)!,raw=serialize(s);
 assert.equal(murComparisonEligible(s,b),true);assert.equal(murComparisonEligible(s,{...b}),false);
 assert.equal(murComparisonEligible(s,{...b,kind:'porte'}),false);assert.equal(serialize(s),raw);
 // A paid native reinforcement closes the old preview; no price calculated here.
 s.atelier={...s.atelier,planche:5,corde:3,bench2:true};Object.assign(s.player,{x:p.x,z:p.z-1.1});
 const upgrade=manage(s,b.id,'brace');assert.ok(upgrade.ok,upgrade.why);assert.equal(murComparisonEligible(s,b),false);
 assert.match(murComparisonCopy.alt,/Mur I.*Mur II/);assert.match(murComparisonCopy.caption,/studio.*pas un ouvrage posé/i);
});
test('photo studio authentique exacte, ouverture volontaire, cohabite sans changement du bouton natif',()=>{
 const bytes=readFileSync(new URL('../art/renforts-revision/comparatif-mur.jpg',import.meta.url));
 assert.equal(bytes.length,83018);assert.equal(createHash('sha256').update(bytes).digest('hex'),'51471d74c262f6d97cab8b7f4fe46fd6f562db38a59c043aa961550112c1237b');
 const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),component=readFileSync(new URL('../src/mur-comparison.ts',import.meta.url),'utf8');
 assert.match(main,/button\('Renforcer · 2 planches \+ 1 corde','brace',!!why\);/);assert.match(main,/murComparisonEligible\(s,b\)/);
 assert.match(component,/toggle\.onclick/);assert.match(component,/img\.src=/);assert.match(component,/aria-expanded/);assert.doesNotMatch(component,/\.request\(|manage\(|\.disabled\s*=/);
});
