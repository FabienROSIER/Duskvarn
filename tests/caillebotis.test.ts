import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,place,restore,serialize,step,warmth,canPlace} from '../src/world.ts';
test('le caillebotis II ralentit le froid sur ses lattes sans barrer ni abriter',()=>{
 const s=newWorld(118);const p={x:-9,z:17};
 s.bag={bois:8,pierre:2,fibre:0,baies:0};Object.assign(s.player,{x:-9,z:14.5});
 assert.equal(canPlace(s,'caillebotis',p,0).ok,false);
 assert.equal(s.bag.bois,8);s.atelier={...stock(s),bench2:true};
 assert.ok(place(s,'caillebotis',p,0).ok);
 assert.equal(s.bag.bois,5);assert.equal(s.bag.pierre,1);
 assert.equal(canPlace(s,'caillebotis',{x:-8,z:17},0).ok,false);
 const withDeck=restore(serialize(s))!;
 assert.deepEqual(withDeck.buildings,s.buildings);
 for(let i=0;i<50;i++)step(withDeck,1/60,{x:0,z:1});
 assert.ok(withDeck.player.z>16.2);
 Object.assign(withDeck.player,{...p,temp:55});withDeck.t=650;
 const wet=structuredClone(withDeck);wet.buildings=[];
 for(const a of [wet,withDeck]){assert.equal(warmth(a).covered,false);step(a,.1,{x:0,z:0});}
 assert.ok(wet.player.temp<withDeck.player.temp&&withDeck.player.temp<55);
 Object.assign(withDeck.player,{x:p.x-1.6,z:p.z,temp:55});
 Object.assign(wet.player,withDeck.player);
 step(wet,.1,{x:0,z:0});step(withDeck,.1,{x:0,z:0});
 assert.equal(withDeck.player.temp,wet.player.temp);
});
