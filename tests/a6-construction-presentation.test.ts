import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
const presentation=async()=>{const m=await import('../src/construction-diagnostic-presentation.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('construction-diagnostic-presentation.ts'))return null;throw e;});assert.ok(m,'A6 construction diagnostic presentation');return m;};
test('A6 readable placement diagnostics project only actual refused point/entity; no fictional marker for missing support',async()=>{
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:24,pierre:8,fibre:0,baies:0};s.atelier={...W.stock(s),bench2:true};assert.ok(W.place(s,'caillebotis',{x:-9,z:16},0).ok);
 const m=await presentation(),missing=W.inspectConstruction(s,'casier',{x:-9,z:16},0,false,false,{kind:'floor',ids:['missing']});
 assert.deepEqual(m.constructionClues(s,missing),[]);assert.equal(m.constructionNotice(missing),missing.result.why);
 const collision=W.inspectConstruction(s,'caillebotis',{x:-9,z:16},0);
 const clues=m.constructionClues(s,collision);assert.deepEqual(clues,[{kind:'failure',point:{x:-9,z:16},entityId:'pose-1'}]);assert.equal(m.constructionNotice(collision),collision.result.why);
});
test('A6 regrowth warning text and marker come only from the native prospective facts',async()=>{
 const s=W.newWorld(42);s.bag.bois=24;s.bag.pierre=24;const n=s.nodes.find(n=>n.kind==='baies')!;Object.assign(s.player,n);while(n.left){s.player.stamina=100;assert.ok(W.gather(s).ok);}
 for(let d=0;d<360;d+=10){const a=d*Math.PI/180,p={x:n.x+3*Math.cos(a),z:n.z+3*Math.sin(a)};if(W.constructionGround(s,p.x,p.z)<.36)continue;Object.assign(s.player,p);if(W.canPlace(s,'feu',n,0).ok)break;}
 const native=W.inspectConstruction(s,'feu',n,0),m=await presentation();assert.ok(native.result.ok);
 assert.match(m.constructionNotice(native),/repousse/i);assert.ok(m.constructionClues(s,native).some(c=>c.kind==='regrowth'&&c.entityId===n.id&&c.point.x===n.x&&c.point.z===n.z));
 assert.ok(W.place(s,'feu',n,0).ok);const next=W.inspectConstruction(s,'feu',{x:n.x+1.9,z:n.z},0);assert.ok(!m.constructionClues(s,next).some(c=>c.entityId===n.id&&c.kind==='regrowth'));
});

import {fixtureMurFerrure} from './fours-fixture.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {inspectFerrureConstruction} from '../src/fours.ts';
test('A6 conseil de sabots uniquement pour le vrai refus d’appui résolu à la même pose et sans mutation',async()=>{
 const m=await presentation();
 const q=fixtureMurFerrure(42),s=readClochesSession(q.raw)!,before=saveClochesSession(s);
 const ordinary=(a:number)=>W.inspectConstruction(s.world,'mur',q.point,a);
 const advice=(a:number)=>m.wallFerrureAdvice(s,ordinary(a),q.point,a,false);
 assert.equal(ordinary(q.orientation).failure?.cause,'wall-foot');
 assert.equal(inspectFerrureConstruction(s,q.point,q.orientation).result.ok,true);
 assert.equal(advice(q.orientation),'Des sabots permettent cette pose.');
 assert.equal(ordinary(0).result.ok,true);assert.equal(advice(0),'');
 assert.equal(ordinary(Math.PI/2).failure?.cause,'wall-foot');
 assert.equal(inspectFerrureConstruction(s,q.point,Math.PI/2).result.ok,false);assert.equal(advice(Math.PI/2),'');
 assert.equal(saveClochesSession(s),before);
 // No kit even at the suitable geometric pose: capability remains native.
 const empty=readClochesSession(q.raw)!;empty.ferrage!.kits=0;
 assert.equal(m.wallFerrureAdvice(empty,W.inspectConstruction(empty.world,'mur',q.point,q.orientation),q.point,q.orientation,false),'');
});
