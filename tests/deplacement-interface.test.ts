import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,place,serialize,restore} from '../src/world.ts';
import {createMovePreview} from '../src/deplacement-interface.ts';
function camp(){
 const s=newWorld(118);
 Object.assign(s.player,{x:-9,z:14.3});s.bag={bois:50,pierre:50,fibre:50,baies:0};s.atelier={...stock(s),bench2:true};
 assert.ok(place(s,'mur',{x:-9,z:17},Math.PI/4).ok);
 assert.ok(place(s,'etabli',{x:-7.5,z:15},0).ok);
 const b=s.buildings[1];s.bag={bois:0,pierre:0,fibre:0,baies:0};
 return {s,b};
}
test('le dernier aperçu natif seulement peut confirmer, sans deuxième accrochage ni frais',()=>{
 const {s,b}=camp(),ui=createMovePreview(),before=serialize(s);
 const preview=ui.show(s,b.id,{x:-8.6,z:16.55},0,true);
 assert.ok(preview.plan);assert.equal(serialize(s),before);
 const expected={...preview.plan.pose};assert.ok(ui.confirm(s,b.id).ok);
 assert.deepEqual({x:b.x,z:b.z,a:b.a},expected);
 const after=serialize(s);assert.equal(ui.confirm(s,b.id).ok,false);assert.equal(serialize(s),after);
});
test('annulation, modèle indisponible, changement de carnet et ID erroné effacent le plan',()=>{
 const {s,b}=camp(),ui=createMovePreview(),before=serialize(s);
 const show=()=>ui.show(s,b.id,b,Math.PI/2,false);
 assert.ok(show().plan);ui.clear();assert.equal(ui.confirm(s,b.id).ok,false);
 assert.ok(show().plan);assert.equal(ui.show(s,b.id,b,Math.PI/2,false,'Modèle indisponible').ok,false);
 assert.equal(ui.confirm(s,b.id).ok,false);
 assert.ok(show().plan);assert.equal(ui.confirm(s,'pose-999').ok,false);
 assert.ok(show().plan);const resumed=restore(before)!;assert.equal(ui.confirm(resumed,b.id).ok,false);
 assert.equal(serialize(s),before);assert.equal(serialize(resumed),before);
});
