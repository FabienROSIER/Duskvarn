/** Reparent-specific contract: .130 native HUD/sole support and LAB gate/gather coexist.
 * No global setter, scene owner, new public command or simulated payment here. */
import assert from 'node:assert/strict';import {test} from 'node:test';import {readFileSync} from 'node:fs';import * as W from '../src/world.ts';import {worldPoint,planPlatform} from '../src/construction-elevation.ts';
const main=()=>readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
test('the actual Continue listener combines .130 passive resume notice with LAB lock; passive frame placement remains after the only ordinary frame gate',()=>{
 const s=main(),resume=s.split('\n').filter(l=>l.includes("$('continue').addEventListener('click'"));
 assert.equal(resume.length,1);assert.match(resume[0]!,/feedback\('Partie reprise, au moment exact de la sauvegarde\.',true,true\)/,'preserve public .130 passive resume notice');
 assert.match(resume[0]!,/\(\)=>\{if\(borrowedOrdinary\|\|transferGate\.locked\(\)\)return;sounds\.unlock\(\)/,'the real Continue entry must refuse frozen owner before unlock, read or begin');
 assert.match(s,/function feedback\(why:string,ok=true,passive=false,source\?:'fenetre-model'\)/);assert.match(s,/noticePlacement\.clear\(\);noticePassive=passive;noticeDirty=passive/);
 const frame=s.slice(s.indexOf('function frame(now:number)'));const lock=frame.indexOf('if(!borrowedOrdinary&&(transferGate.locked()||alpineTitleLock))'),step=frame.indexOf('while(lag>=SIM_DT)'),draw=frame.indexOf('else scene.draw(s,dt,rendered)'),passive=frame.indexOf('const passive=noticePassive');
 assert.ok(lock>=0&&step>lock&&draw>step&&passive>draw);assert.match(frame.slice(lock,step),/alpineApp\?\.frame\(dt\);\s*requestAnimationFrame\(frame\);return;/);assert.match(frame,/if\(hudDue\|\|noticeDirty\|\|poseStamp!==noticePoseStamp\)/);assert.match(frame,/noticePlacement\.place\(bounds,canvas,hint\.textContent/);assert.match(frame,/if\(noteTime&&now>noteTime\)\{noticePlacement\.clear\(\);noticePassive=false;/);
 assert.equal((s.match(/makeRenderer\(canvas(?:,[^\n]+)?\)/g)??[]).length,1);assert.match(frame,/if\(borrowedOrdinary\)stepExpeditionSession\(borrowedOrdinary.session,SIM_DT,helm,move,keys.has\('shift'\)\)/,'only actual borrowed owner can step canonical expedition');assert.doesNotMatch(s,/createExpeditionStaticStage|drawNativeMassif/,'ordinary main owns no independent alpine stage');
});
test('native J2 occupied sole plane from .130 still works with shared LAB gather rules, no saved visual state or arbitrary-node gather command',async()=>{
 const pose={x:-20,z:9,a:3*Math.PI/2},s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};s.axe=true;
 Object.assign(s.player,worldPoint(pose,0,-2.65));W.discover(s);assert.ok(W.placeJ2Kit(s,pose).ok);const id=s.j2!.kits[0]!.id;assert.ok(W.attachJ2Ramp(s,id).ok);assert.equal(W.visualFootSupport(s),undefined);
 const plan=planPlatform(pose,(x,z)=>W.constructionGround(s,x,z));assert.ok(plan.ok);const dir=worldPoint({...pose,x:0,z:0},0,1);for(let i=0;i<32;i++)W.step(s,1/60,dir);
 assert.equal(s.j2?.on?.part,'deck');const saved=W.serialize(s),support=W.visualFootSupport(s);assert.ok(support);assert.equal(support.part,'deck');assert.equal(support(pose.x,pose.z),plan.platform.top);assert.equal(W.serialize(s),saved,'read-only .130 visual sole');
 const rules=await import('../src/resource-gather.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('resource-gather.ts'))return null;throw e;});assert.ok(rules,'shared LAB gather policy required');
 assert.equal(typeof W.invalidateLocalSupply,'function');assert.equal('gatherResource' in W,false);const reached=W.reach(s);
 if(!reached){assert.equal(W.gather(s).ok,false);assert.equal(W.serialize(s),saved);}else {const q=rules.planSelectedResourceGather(s,reached);assert.ok('n'in q);assert.equal(W.serialize(s),saved);const before=s.bag[reached.kind],left=reached.left,stamina=s.player.stamina;assert.ok(W.gather(s).ok);assert.equal(s.bag[reached.kind],before+q.amount);assert.equal(reached.left,left-q.amount);assert.equal(s.player.stamina,stamina-q.staminaCost);}
 assert.equal(support(pose.x,pose.z),plan.platform.top,'gather must not alter occupied visual sole plane');const old=s.j2!.on;delete s.j2!.on;assert.equal(support(pose.x,pose.z),undefined,'obsolete visual callback cannot lift a different owner');s.j2!.on=old;
});
