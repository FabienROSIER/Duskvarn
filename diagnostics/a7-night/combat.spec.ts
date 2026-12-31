import {expect,test,type Page,type BrowserContext} from '@playwright/test';
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {lisiereSite} from '../../src/bete-lisiere.ts';
import {campSansHache,matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,bouche,avancer,sousRoche} from '../../tests/premiere-nuit-fixture.ts';
import {waitFendReady} from '../../tests/fend-ready.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';
import {waitInPlace} from '../../tests/stationary-clock.ts';
const key='duskvarn-v1-1',still={x:0,z:0};
function patelle(seed:number){
 const s=matinSansHache(seed);marcher(s,bouche(s),.52);
 for(const [id,n] of [['start-1',4],['start-2',3],['start-4',3],['start-5',3]] as const){const node=s.nodes.find(v=>v.id===id)!;assert.ok(node);marcher(s,node,2.1);for(let i=0;i<n;i++){assert.equal(W.reach(s)?.id,id);assert.ok(W.gather(s).ok);avancer(s,.1);}}
 assert.deepEqual(s.bag,{bois:7,pierre:3,fibre:3,baies:0});sousRoche(s);
 marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 assert.equal(W.footInteraction(s).kind,'boat');assert.ok(W.choosePassage(s,'chenal').ok);const a=W.act(s);assert.ok(a!=='voile'&&a.ok);
 for(let i=0;i<4600;i++){const v=W.voyageStatus(s),b=W.boatPose(s)!;if(v.action==='dock'){const d=W.act(s);assert.ok(d!=='voile'&&d.ok);break;}const angle=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(angle),Math.cos(angle)),gap=W.dist(b,v.target);W.step(s,1/60,still,false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}
 assert.equal(s.region,'shoal');assert.equal(W.atSea(s),false);marcher(s,s.shoal.plateau,.2);
 for(const kind of ['toit','feu'] as const)assert.ok(W.place(s,kind,s.shoal.plateau,0).ok);
 assert.ok(W.warmth(s).fire);avancer(s,1620-s.t);assert.equal(s.player.hp,100);assert.equal(s.player.temp,100);
 const q=W.worldPatelleSite(s),entry={x:q.origin.x+Math.sin(q.guardHeading)*5.5,z:q.origin.z+Math.cos(q.guardHeading)*5.5};marcher(s,entry,.25);
 const front={x:q.origin.x+Math.sin(q.guardHeading)*2.65,z:q.origin.z+Math.cos(q.guardHeading)*2.65};marcher(s,front,.4);
 assert.ok(W.isNight(s.t)&&W.isWet(s.t));assert.equal(s.patelle?.phase,'redressement');assert.equal(s.player.hp,100);assert.equal(s.died,0);
 const raw=W.serialize(s),r=W.restore(raw)!;assert.equal(r.patelle,undefined);return {s:r,raw};
}
function lisiere(seed:number){const s=matinSansHache(seed);avancer(s,1620-s.t);marcher(s,bouche(s),.52);marcher(s,lisiereSite(s)!,1.3);assert.ok(W.isNight(s.t));assert.equal(W.activeLisiere(s),null);assert.equal(s.enemy,null);assert.equal(s.player.hp,100);assert.equal(s.died,0);return {s,raw:W.serialize(s)};}
function fend(seed:number){const s=campSansHache(seed);avancer(s,704-s.t);marcher(s,bouche(s,7),.4);for(let i=0;i<1200&&s.enemy?.phase!=='alerte';i++)W.step(s,1/60,still);assert.equal(s.enemy?.phase,'alerte');assert.equal(s.enemy?.timer,1.05);assert.equal(s.player.hp,100);assert.equal(s.died,0);assert(W.isNight(s.t));return {s,raw:W.serialize(s)};}
// This is the existing ordinary lifecycle checkpoint operation, not a game
// input or state setter. Its synthetic notification is expressly test-only.
async function snapshot(p:Page){return W.restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;}
async function boot(c:BrowserContext,raw:string){const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(String(e)));const now=new Date('2026-12-28T07:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});await p.goto('/');await p.locator('#continue').tap();await p.clock.runFor(32);return {p,errors};}
async function mute(p:Page){if(!await p.locator('#pause-panel').isVisible()){await p.locator('#pause').tap();await p.clock.runFor(30);}await expect(p.locator('#mute')).toBeVisible();await p.locator('#mute').tap();await expect(p.locator('#mute')).toHaveText('Son coupé');await expect(p.locator('#mute')).toHaveAttribute('aria-pressed','true');await p.clock.runFor(100);await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').tap();await waitInPlace(p,240);}
async function nextPhase(p:Page,attr:string,want:string){for(let i=0;i<35;i++){if(await p.locator('#scene').getAttribute(attr)===want)return;await waitInPlace(p,60);}throw Error('Phase native absente '+attr+'='+want);}
for(const [width,height,seed] of [[320,480,42],[844,390,233]] as const){
 test('A7 Patelle vraie nuit muette: annonce avant choc et récupération '+width,async({browser},info)=>{
  test.setTimeout(120000);const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{const native=patelle(seed),{p,errors}=await boot(c,native.raw),scene=p.locator('#scene'),hint=p.locator('#hint'),impact=p.locator('#combat-impact'),note=p.locator('#notice');
   await expect(scene).toHaveAttribute('data-patelle-modele','blender',{timeout:20000});
   // The vestige is marked ready only after a real rendered frame, not
   // just the GLB promise. While the native asset barrier is active, take
   // bounded observed frames with the existing virtual-clock harness.
   await expect.poll(async()=>{await p.clock.runFor(40);return scene.getAttribute('data-crete-vestige');},{timeout:20000}).toBe('blender');await mute(p);
   const before=await snapshot(p);expect(W.isNight(before.t)).toBe(true);expect(before.player.hp).toBe(100);expect(before.player.temp).toBeGreaterThan(80);expect(before.bag).toEqual(native.s.bag);
   await expect(scene).toHaveAttribute('data-patelle-phase','redressement');await expect(hint).toHaveText('Patelle : écarte-toi sur le côté');await expect(hint).toBeVisible();await expect(hint).toBeInViewport({ratio:1});await expect(hint.locator('.direction-mark')).toHaveCount(0);await expect(impact).toBeHidden();await p.screenshot({path:info.outputPath('patelle-01-avertissement-muet.png')});
   await nextPhase(p,'data-patelle-phase','souffle');await expect(impact).toHaveText('Tu es touché');await expect(impact).toBeVisible();await expect(impact).toBeInViewport({ratio:1});await expect(note).toContainText('Le souffle de la Patelle te percute');await expect(note).toBeInViewport({ratio:1});const hit=await snapshot(p);expect(hit.player.hp).toBe(86);expect(hit.bag).toEqual(before.bag);expect(hit.died).toBe(0);await p.screenshot({path:info.outputPath('patelle-02-impact-muet.png')});
   await nextPhase(p,'data-patelle-phase','recuperation');await waitInPlace(p,180);expect((await snapshot(p)).player.hp).toBe(86);await expect(hint).not.toHaveText('Patelle : écarte-toi sur le côté');await p.screenshot({path:info.outputPath('patelle-03-retour-calme.png')});expect(errors).toEqual([]);
  }finally{await c.close();}
 });
 test('A7 lisière diurne: vraie absence nocturne muette à portée de pince '+width,async({browser},info)=>{
  test.setTimeout(120000);const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{const native=lisiere(seed),{p,errors}=await boot(c,native.raw),scene=p.locator('#scene');await expect(scene).toHaveAttribute('data-lisiere','blender',{timeout:20000});await mute(p);const before=await snapshot(p);expect(W.dist(before.player,lisiereSite(before)!)).toBeLessThan(1.55);expect(W.isNight(before.t)).toBe(true);expect(W.activeLisiere(before)).toBeNull();
   await waitInPlace(p,2500);await expect(scene).toHaveAttribute('data-lisiere-visible','false');await expect(scene).toHaveAttribute('data-lisiere-alerte','0');await expect(scene).toHaveAttribute('data-lisiere-pince','0');await expect(p.locator('#combat-impact')).toBeHidden();const after=await snapshot(p);expect(after.t-before.t).toBeGreaterThan(2);expect(after.player.hp).toBe(100);expect(after.bag).toEqual(before.bag);expect(after.died).toBe(0);expect(after.enemy).toBeNull();await p.screenshot({path:info.outputPath('lisiere-nuit-absente.png')});expect(errors).toEqual([]);
  }finally{await c.close();}
 });
}
test('A7 Fend-Sel vraie première nuit muette: paysage tactile, annonce charge impact fuite',async({browser},info)=>{
 test.setTimeout(120000);const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{const native=fend(42),{p,errors}=await boot(c,native.raw);await waitFendReady(p,true);await waitRefugeReady(p,true);await mute(p);const hint=p.locator('#hint'),impact=p.locator('#combat-impact');await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','blender');const before=await snapshot(p);expect(before.enemy?.phase).toBe('alerte');expect(before.player.hp).toBe(100);await expect(hint).toHaveText('Fend-Sel en attaque');await expect(hint.getByRole('img')).toBeVisible();await expect(hint).toBeInViewport({ratio:1});await p.screenshot({path:info.outputPath('fend-01-alerte-muette.png')});
  const phase=async(want:NonNullable<W.State['enemy']>['phase'])=>{for(let i=0;i<35;i++){const s=await snapshot(p);if(s.enemy?.phase===want)return s;await waitInPlace(p,60);}throw Error('Phase Fend native absente '+want);};
  const charging=await phase('charge');expect(charging.enemy?.spent).toBe(false);await p.screenshot({path:info.outputPath('fend-02-charge-muette.png')});const fled=await phase('fuite');expect(fled.player.hp).toBe(80);expect(fled.enemy?.spent).toBe(true);expect(fled.enemy?.hp).toBe(42);expect(fled.died).toBe(0);expect(fled.bag).toEqual(before.bag);await expect(impact).toHaveText('Tu es touché');await expect(impact).toBeVisible();await expect(impact).toBeInViewport({ratio:1});await expect(p.locator('#notice')).toContainText('Le choc te coupe le souffle.');await waitInPlace(p,160);await expect(hint).not.toHaveText('Fend-Sel en attaque');await p.screenshot({path:info.outputPath('fend-03-fuite-muette.png')});expect(errors).toEqual([]);
 }finally{await c.close();}
});
