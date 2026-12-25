import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act,footInteraction,newWorld,place,serialize,restore} from '../src/world.ts';
import {doorActionIcon,doorCampIdentity} from '../src/door-ui.ts';
test('true native opening and closing produce distinct icons and labels without debit',()=>{
 const s=newWorld(42),p={x:s.player.x+3,z:s.player.z};Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
 assert.ok(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok);assert.ok(place(s,'porte',p,0).ok);
 Object.assign(s.player,{x:p.x,z:p.z-1.1});const b=s.buildings.at(-1)!,bag={...s.bag};
 assert.equal(doorActionIcon(footInteraction(s)), '#act-door-open');assert.deepEqual(doorCampIdentity(b),{icon:'porte-fermee',label:'Porte fermée'});
 assert.ok(act(s).ok);assert.equal(doorActionIcon(footInteraction(s)),'#act-door-close');assert.deepEqual(doorCampIdentity(b),{icon:'porte-ouverte',label:'Porte ouverte'});
 assert.deepEqual(s.bag,bag);assert.deepEqual(doorCampIdentity(restore(serialize(s))!.buildings.at(-1)!),doorCampIdentity(b));
 assert.ok(act(s).ok);assert.equal(doorActionIcon(footInteraction(s)),'#act-door-open');assert.deepEqual(s.bag,bag);
 Object.assign(s.player,{x:p.x+20,z:p.z+20});assert.equal(doorActionIcon(footInteraction(s)),'#act-hand');assert.equal(doorActionIcon(null),'#act-hand');
 assert.equal(doorActionIcon({kind:'porte',building:b,label:'Fermer',hint:'Fermer la porte'}),'#act-hand');
});
test('four distinct SVGs, original catalogue plan and native HUD/Camp hook',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 const paths=['plan-porte-fermee','plan-porte-ouverte','act-door-open','act-door-close'].map(id=>html.match(new RegExp('<symbol id="'+id+'"[^>]*>(.+?)</symbol>'))?.[1]);
 assert.ok(paths.every(Boolean));assert.equal(new Set(paths).size,4);
 assert.match(html,/<button data-build="porte"[^>]*>.*?href="#plan-porte"/);
 assert.match(main,/doorActionIcon\(null\)/);assert.match(main,/doorActionIcon\(.*foot/);assert.match(main,/doorCampIdentity\(b\)/);
});
