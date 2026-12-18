import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,choose,context,newWorld,objective,step} from '../src/world.ts';
test('la caisse annonce son trajet, ne donne aucun matériau avant arrivée et n’est livrée qu’une fois',()=>{
 const w=newWorld(42);
 w.axe=true;w.player={...w.player,...w.rack};w.t=600;
 assert.equal(choose(w,'treuil').ok,true);
 assert.match(objective(w),/Caisse en route.*12 s/);
 assert.match(context(w),/Treuil.*12 s/);
 assert.match(JSON.stringify(act(w)),/12 s/);
 assert.equal(w.bag.bois,0);
 w.t+=9.2;assert.match(context(w),/3 s/);
 for(let i=0;i<180;i++)step(w,1/60,{x:0,z:0});
 assert.equal(w.cargo,'livre');
 assert.match(context(w),/Ouvrir la caisse/);
 assert.match(objective(w),/récupère.*caisse/i);
 assert.ok(w.bag.bois===0&&w.bag.pierre===0);
 act(w);assert.equal(w.bag.bois,5);act(w);assert.equal(w.bag.bois,5);
});
