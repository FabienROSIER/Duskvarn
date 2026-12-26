import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../src/atelier.css',import.meta.url),'utf8');
test('comparatif Mur seul : cap portrait historique et vrai cap paysage court, sans réduction de police',()=>{
 assert.match(css,/\.mur-compare-panel\{max-width:440px;/);
 assert.match(css,/@media\s*\(orientation:\s*landscape\)\s*and\s*\(max-height:\s*420px\)\s*\{\s*\.mur-compare-panel\s*\{\s*max-width:\s*360px;?\s*\}\s*\.mur-compare-panel figure\s*\{\s*padding-bottom:\s*4px;?\s*\}\s*\}/);
});
