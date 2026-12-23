import {blenderSkiffFixture} from './skiff-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Mesh} from 'three';
import {animateSkiff} from '../src/skiff-visual.ts';
test('une coque lisible, compacte et orientée vers +Z',()=>{
 const s=blenderSkiffFixture();
 const bounds=new Box3().setFromObject(s.rooflessHull);
 assert.ok(bounds.max.z-bounds.min.z>3.1&&bounds.max.z-bounds.min.z<4.2);
 assert.ok(bounds.max.x-bounds.min.x>1.3&&bounds.max.x-bounds.min.x<1.9);
 assert.ok(bounds.max.y>.5&&bounds.min.y<0);
 let parts=0,tris=0;
 s.group.traverse(o=>{if(o instanceof Mesh){parts++;tris+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3;}});
 assert.ok(parts<=4&&tris<1400);
});
test('les avirons s’animent vraiment, le mouvement réduit reste fixe',()=>{
 const s=blenderSkiffFixture();
 const p=()=>[...s.oars.map(o=>o.rotation.toArray().slice(0,3)),s.group.rotation.x,s.group.rotation.z,s.group.position.y];
 animateSkiff(s,2,4,0,false);const a=p();
 animateSkiff(s,3,4,0,false);assert.notDeepEqual(p(),a);
 animateSkiff(s,2,4,0,true);const b=p();
 animateSkiff(s,3,4,0,true);assert.deepEqual(p(),b);
});
