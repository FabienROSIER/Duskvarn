import {test} from 'node:test';
import assert from 'node:assert/strict';
import {feedbackDuration,rememberFeedback,type FeedbackEntry} from '../src/feedback-window.ts';
test('notice de jeu : temps de lecture minimum et prolongé pour une instruction longue, jamais infini',()=>{
 assert.equal(feedbackDuration('Bois · +1'),9000);
 assert.ok(feedbackDuration('Tu peux choisir de garder la paire pour certains murs ou restaurer cet abri puis allumer le foyer avec du bois.')>=12000);
 assert.equal(feedbackDuration('mot '.repeat(200)),18000);
});
test('les derniers messages restent relisibles, doublons consécutifs compactés, limite et ton conservés',()=>{
 let entries:FeedbackEntry[]=[];
 entries=rememberFeedback(entries,'Bois · +1',true);entries=rememberFeedback(entries,'Bois · +1',true);
 assert.equal(entries.length,1);
 entries=rememberFeedback(entries,'Le bois manque.',false);
 assert.deepEqual(entries,[{text:'Le bois manque.',ok:false},{text:'Bois · +1',ok:true}]);
 for(let i=0;i<12;i++)entries=rememberFeedback(entries,'Notice '+i,true);
 assert.equal(entries.length,8);assert.equal(entries[0].text,'Notice 11');assert.equal(entries.at(-1)?.text,'Notice 4');
});
