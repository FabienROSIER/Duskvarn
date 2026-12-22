import assert from 'node:assert/strict';
import {journey,walkCloches} from './arpenteur-fixture.ts';
import {approachFoursPost} from './fours-fixture.ts';
import {forgeSites,forgeAction,forgeLearned,forgeView} from '../src/fours.ts';
export function fourSansPreparation(seed:number){
 const {session:s}=journey(seed),sites=forgeSites(seed);
 walkCloches(s,{x:sites.four.x,z:sites.latte.z-2},.8);
 approachFoursPost(s,'latte');approachFoursPost(s,'prepare');approachFoursPost(s,'heat');
 assert.equal(forgeView(s).work,null);assert.equal(forgeLearned(s),false);assert.equal(forgeAction(s)?.kind,'heat');
 return s;
}
