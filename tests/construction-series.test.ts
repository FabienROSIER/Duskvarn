import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDeckSeries} from '../src/construction-series.ts';
import * as W from '../src/world.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {resolveJoint,type JointResolution} from '../src/jonctions.ts';

// The proven native triangle + square seam fixture, synthetic starting cash only.
// Purchase and time progression use the actual world, never a mocked buy method.
function fixture(){
 const s=W.newWorld(118),a=Math.PI/2;
 Object.assign(s.player,{x:-9,z:14.2,a:0});s.axe=true;s.bag={bois:24,pierre:8,fibre:0,baies:0};s.atelier={...W.stock(s),bench2:true};
 s.serial=2;s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10,z:17.3,a}];
 const session=clochesSession(s),series=createDeckSeries(),raw={x:-9.377746032555837,z:16.622253967444163};
 const resolved=resolveJoint(s,'caillebotis',raw,0);
 assert.equal(resolved.pose.angleSol,90);assert.deepEqual(resolved.anchor?.ids,['pose-1','pose-2']);assert.ok(W.canPlace(s,'caillebotis',resolved.pose,resolved.pose.a).ok);
 const raw2={x:-8.77062409946764,z:17.18623881554251};
 return {s,session,series,raw,resolved,raw2};
}
type Fixture=ReturnType<typeof fixture>;
function arm(f:Fixture){
 f.series.start(f.s,f.session);assert.ok(f.series.aim(f.s,f.session,f.raw,f.resolved));return f.series.current()!;
}
function actualPay(f:Fixture){
 const t=f.series.consume(f.s,f.session,resolveJoint(f.s,'caillebotis',f.raw,0));assert.ok(t);
 assert.ok(W.place(f.s,'caillebotis',f.resolved.pose,f.resolved.pose.a).ok);
 assert.equal(f.series.paid(t),true);return t;
}
test('série off par défaut, aucune visée ni consommation ni mutation du monde',()=>{
 const f=fixture(),before=W.serialize(f.s);
 assert.equal(f.series.active(),false);assert.equal(f.series.aim(f.s,f.session,f.raw,f.resolved),false);assert.equal(f.series.current(),undefined);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);
 f.series.start(f.s,f.session);assert.equal(f.series.active(),true);assert.equal(f.series.awaitingAim(),true);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);assert.equal(W.serialize(f.s),before);
});
test('une vraie intention exacte est gelée, consommable une fois, ne paie elle-même rien',()=>{
 const f=fixture(),before=W.serialize(f.s),t=arm(f);
 assert.notEqual(t.raw,f.raw);assert.notEqual(t.resolution.pose,f.resolved.pose);assert.notEqual(t.resolution.anchor?.ids,f.resolved.anchor?.ids);
 assert.deepEqual(t.resolution,f.resolved);assert.ok(Object.isFrozen(t)&&Object.isFrozen(t.raw)&&Object.isFrozen(t.resolution.pose)&&Object.isFrozen(t.resolution.anchor?.ids));
 assert.equal(f.series.awaitingAim(),false);assert.equal(f.series.consume(f.s,f.session,f.resolved),t);assert.equal(f.series.current(),undefined);assert.equal(f.series.awaitingAim(),true);
 assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);assert.equal(W.serialize(f.s),before);
});
test('même objet owner/session seulement, clone ou session remplacée révoquent le vrai ticket',()=>{
 for(const wrong of ['state','session'] as const){
  const f=fixture(),raw=W.serialize(f.s);arm(f);
  const owner=wrong==='state'?W.restore(raw)!:f.s,session=wrong==='session'?clochesSession(f.s):f.session;
  assert.equal(f.series.consume(owner,session,f.resolved),undefined);assert.equal(f.series.current(),undefined);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);
  assert.equal(f.series.aim(owner,session,f.raw,f.resolved),false);assert.equal(W.serialize(f.s),raw);
 }
});
test('la vraie simulation idle ne périme pas une visée stable ni ne facture un tick',()=>{
 const f=fixture(),t=arm(f),bag={...f.s.bag},serial=f.s.serial;
 W.step(f.s,0,{x:0,z:0});for(let i=0;i<12;i++)W.step(f.s,.25,{x:0,z:0});
 assert.deepEqual(resolveJoint(f.s,'caillebotis',f.raw,0),f.resolved);assert.equal(f.series.current(),t);
 assert.equal(f.series.consume(f.s,f.session,f.resolved),t);assert.equal(f.s.serial,serial);assert.deepEqual(f.s.bag,bag);
});
test('une mort réelle rend le ticket caduc même si les coordonnées de visée sont inchangées',()=>{
 const f=fixture();arm(f);f.s.player.hp=.01;f.s.player.temp=0;W.step(f.s,.25,{x:0,z:0});assert.equal(f.s.died,1);
 assert.equal(f.series.current(),undefined);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);assert.equal(f.series.aim(f.s,f.session,f.raw,f.resolved),false);
});
test('un achat natif concurrent incrémente serial et invalide une visée déjà émise',()=>{
 const f=fixture();arm(f);assert.ok(W.place(f.s,'caillebotis',f.resolved.pose,f.resolved.pose.a).ok);assert.equal(f.s.serial,3);
 assert.equal(f.series.current(),undefined);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);
});
test('recalcul de pose, angle de sol, identité/ordre d’ancre ou point différent révoque sans consommer',()=>{
 const changes:Array<(v:JointResolution)=>void>=[
  v=>{v.pose.x+=.001},v=>{v.pose.a+=.001},v=>{delete v.pose.angleSol},v=>{v.anchor!.ids.reverse()},v=>{v.anchor!.kind='paroi'},v=>{v.anchor!.point.z+=.001},v=>{delete v.anchor}
 ];
 for(const change of changes){const f=fixture(),before=W.serialize(f.s);arm(f);const v=structuredClone(f.resolved);change(v);
  assert.equal(f.series.consume(f.s,f.session,v),undefined);assert.equal(f.series.current(),undefined);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);assert.equal(W.serialize(f.s),before);}
});
test('les objets d’entrée peuvent changer après visée mais ne réécrivent ni raw ni ancre du ticket',()=>{
 const f=fixture(),t=arm(f),copy=structuredClone(f.resolved),raw={...f.raw};f.raw.x+=1;f.resolved.pose.x+=1;f.resolved.anchor!.ids.push('pose-999');
 assert.deepEqual(t.resolution,copy);assert.deepEqual(t.raw,raw);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);
});
test('échec natif / pièce non payée ne marque pas la dernière pose ni ne permet paid forgé',()=>{
 const f=fixture();const t=arm(f),copy={...t};
 assert.equal(f.series.paid(copy),false);assert.equal(f.series.paid(t),false);
 const taken=f.series.consume(f.s,f.session,f.resolved);assert.equal(taken,t);f.s.bag.bois=0;
 assert.equal(W.place(f.s,'caillebotis',f.resolved.pose,f.resolved.pose.a).ok,false);
 assert.equal(f.series.paid(t),false);assert.ok(f.series.aim(f.s,f.session,f.raw,f.resolved));assert.equal(f.s.serial,2);
});
test('un vrai achat enregistre raw/pose et ne permet ni rebond ancre ni double paiement du ticket',()=>{
 const f=fixture();arm(f);const t=actualPay(f);assert.equal(f.series.awaitingAim(),true);assert.equal(f.series.paid(t),false);assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);
 const next=resolveJoint(f.s,'caillebotis',f.raw2,0);assert.equal(next.pose.angleSol,undefined);assert.deepEqual(next.anchor?.ids,['pose-3']);
 // même raw mais un autre plan, ou raw différent mais même pose, restent interdits.
 assert.equal(f.series.aim(f.s,f.session,f.raw,next),false);
 assert.equal(f.series.aim(f.s,f.session,f.raw2,f.resolved),false);
 assert.equal(f.series.aim(f.s,f.session,{x:f.raw.x+.099,z:f.raw.z},next),false);
 assert.ok(f.series.aim(f.s,f.session,f.raw2,next));const p=f.series.consume(f.s,f.session,next);assert.ok(p);
 assert.ok(W.place(f.s,'caillebotis',next.pose,next.pose.a).ok);assert.equal(f.series.paid(p),true);
 assert.equal(f.s.serial,4);assert.deepEqual(f.s.bag,{bois:18,pierre:6,fibre:0,baies:0});assert.equal(f.s.buildings[2].angleSol,90);assert.equal(f.s.buildings[3].angleSol,undefined);
 assert.equal(f.series.consume(f.s,f.session,next),undefined);assert.equal(W.serialize(W.restore(W.serialize(f.s))!),W.serialize(f.s));
});
test('seuil de nouveau ciblage vérifié à .10m hors point déjà payé, reset de visée conserve ce garde',()=>{
 const f=fixture();arm(f);actualPay(f);const next=resolveJoint(f.s,'caillebotis',f.raw2,0);
 assert.equal(f.series.aim(f.s,f.session,{x:f.raw.x+.099,z:f.raw.z},next),false);assert.ok(f.series.aim(f.s,f.session,{x:f.raw.x+.101,z:f.raw.z},next));
 f.series.invalidateAim();assert.equal(f.series.current(),undefined);assert.equal(f.series.aim(f.s,f.session,f.raw,next),false);
});
test('stop/pause ou recommencement efface tout ticket et dernier point payé, y compris retour ABA',()=>{
 const f=fixture();arm(f);const t=actualPay(f),next=resolveJoint(f.s,'caillebotis',f.raw2,0);
 assert.ok(f.series.aim(f.s,f.session,f.raw2,next));const waiting=f.series.current()!;
 f.series.stop();assert.equal(f.series.active(),false);assert.equal(f.series.current(),undefined);assert.equal(f.series.paid(t),false);assert.equal(f.series.paid(waiting),false);assert.equal(f.series.consume(f.s,f.session,next),undefined);
 f.series.start(f.s,f.session);assert.equal(f.series.awaitingAim(),true);assert.equal(f.series.consume(f.s,f.session,next),undefined);assert.ok(f.series.aim(f.s,f.session,f.raw,next));
 assert.notEqual(f.series.current(),waiting);
});

test('confirmation réentrante rejetée ne détruit pas le reçu authentique de la première transaction',()=>{
 const f=fixture();arm(f);
 const t=f.series.consume(f.s,f.session,f.resolved);assert.ok(t);
 assert.equal(f.series.consume(f.s,f.session,f.resolved),undefined);
 assert.equal(f.series.aim(f.s,f.session,f.raw2,f.resolved),false,'aucune nouvelle visée tant que la transaction consommée n’a pas rendu son résultat');
 assert.ok(W.place(f.s,'caillebotis',f.resolved.pose,f.resolved.pose.a).ok);
 assert.equal(f.series.paid({...t}),false);assert.equal(f.series.paid(t),true);
 assert.equal(f.series.paid(t),false);
 const next=resolveJoint(f.s,'caillebotis',f.raw2,0);assert.equal(f.series.aim(f.s,f.session,f.raw,next),false);assert.ok(f.series.aim(f.s,f.session,f.raw2,next));
});

test('refus terminal n’accepte jamais un faux reçu différé d’un achat natif ultérieur',()=>{
 const f=fixture();arm(f);const t=f.series.consume(f.s,f.session,f.resolved);assert.ok(t);
 assert.equal(f.series.paid(t),false,'aucun achat constaté');
 assert.ok(W.place(f.s,'caillebotis',f.resolved.pose,f.resolved.pose.a).ok);
 assert.equal(f.series.paid(t),false,'un achat ultérieur ne ressuscite pas le ticket consommé');
});

test('le contrôle série appartient au scrollport du plan, pas à la rangée de confirmation',async()=>{
 const {readFileSync}=await import('node:fs');const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const start=html.indexOf('id="build-options"'),end=html.indexOf('class="build-status-row"',start),button=html.indexOf('id="build-series"');
 assert.ok(button>start&&button<end,'bouton série absent ou hors scrollport');
 assert.match(html.slice(button,html.indexOf('</button>',button)),/aria-pressed="false"/);
});
test('les deux voies de rendu et confirmation consultent le même état série et ne contournent pas le reçu',async()=>{
 const {readFileSync}=await import('node:fs');const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 assert.match(main,/createDeckSeries\(\)/);
 const apply=main.slice(main.indexOf('function applyBuild(){'),main.indexOf('function labelPoint('));
 assert.match(apply,/deckSeries\.active\(\).*applySeriesBuild\(\)/s);
 const series=main.slice(main.indexOf('function applySeriesBuild(){'),main.indexOf('function applyBuild(){'));
 assert.ok(series.indexOf('deckSeries.consume(')>=0&&series.indexOf('deckSeries.consume(')<series.indexOf("place(s,'caillebotis'"));
 assert.ok(series.indexOf("place(s,'caillebotis'")<series.indexOf('deckSeries.paid('));
 const render=main.slice(main.indexOf('function renderGhost('),main.indexOf('function syncSawmillMoveUI('));
 const hud=main.slice(main.indexOf('function hud(){'),main.indexOf('const stopOrbit='));
 assert.match(render,/seriesResolution\(\)/);assert.match(hud,/seriesResolution\(\)/);assert.match(hud,/showSeriesWaiting\(\)/);
});
