import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,footInteraction,islandToWorld,newWorld,serialize,restore} from '../src/world.ts';
for(const seed of [42,233])for(const [choice,kind,x,z] of [['passerelle','veillemer',0,36.4],['ponton','veillemer-ponton',0,34.85]] as const)test('A5 permanent '+choice+' requires a fresh explicit confirmation '+seed,()=>{
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(s.player,islandToWorld(seed,'shoal',{x,z}));
 assert.equal(footInteraction(s).kind,kind);
 const before=serialize(s);
 const result=act(s);
 assert.equal(serialize(s),before,'first physical act is consultation, not a durable choice');
 assert.equal(result,'fixer-claie');
 assert.equal(serialize(restore(before)!),before);
});
