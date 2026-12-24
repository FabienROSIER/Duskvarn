import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createConstructionCatalogue} from '../src/construction-catalogue.ts';
import {feedbackDuration} from '../src/feedback-window.ts';
test('catalogue initial ouvert, chaque sélection le réduit, changer/annuler le rouvre',()=>{
 const c=createConstructionCatalogue();
 assert.equal(c.expanded(),true);c.select();assert.equal(c.expanded(),false);
 c.toggle();assert.equal(c.expanded(),true);c.select();assert.equal(c.expanded(),false);
 c.toggle();c.toggle();assert.equal(c.expanded(),false);c.reset();assert.equal(c.expanded(),true);
});
test('le retour de construction garde la fenêtre de lecture existante 9–18 secondes',()=>{
 assert.equal(feedbackDuration('Emplacement occupé.'),9000);
 assert.equal(feedbackDuration(Array(100).fill('mot').join(' ')),18000);
});
