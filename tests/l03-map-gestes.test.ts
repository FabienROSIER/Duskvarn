import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,islandToWorld,footInteraction,act,fixerClaie,serialize} from '../src/world.ts';
import {shoalSheet,mapRange} from '../src/carnet.ts';
import {coteCite,siteCite} from '../src/cite.ts';
import {aiguillesCoast,aiguillesService} from '../src/aiguilles.ts';
import {aulnaieInland,DIGUE_MANIVELLE,VEILLEMER_CORDAGE,VEILLEMER_CLAIE} from '../src/aulnaie.ts';
import {shoalRadius} from '../src/shoal.ts';
import {footActionGesture} from '../src/foot-action-gesture.ts';
function land(seed:number){const s=newWorld(seed);s.axe=s.dawn=s.shoalVisited=s.visits.ruins=true;s.t=1040;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};Object.assign(s.player,s.shoal.landing);return s;}
for(const seed of [42,233,317])test('L01 cadre natif sans révélation prématurée '+seed,()=>{
 const s=land(seed),first=shoalSheet(s)!;
 assert.deepEqual(first.frame,{left:0,top:0,width:200,height:128});
 assert.deepEqual(first.marks.map(m=>m.id),['joueur','ponton']);
 assert.equal(first.extendedCoast,undefined);
 let raw=serialize(s);
 shoalSheet(s);assert.equal(serialize(s),raw);
 for(const p of [{x:-15,z:34},{x:15,z:34},siteCite(seed).halle]){
   Object.assign(s.player,islandToWorld(seed,'shoal',p));
   raw=serialize(s);const sheet=shoalSheet(s)!;assert.equal(serialize(s),raw);
   const m=sheet.marks.find(m=>m.id==='joueur')!,f=sheet.frame;
   assert.deepEqual({x:m.x,y:m.y},{x:100+p.x*3,y:64+p.z*3});
   assert.ok(m.x-f.left>=8&&f.left+f.width-m.x>=8&&m.y-f.top>=8&&f.top+f.height-m.y>=8);
   assert.ok(sheet.extendedCoast?.length);
   assert.deepEqual(sheet.marks.map(m=>m.id),['joueur','ponton']);
   const ponton=sheet.marks[1];assert.equal(parseInt(mapRange(m,ponton,3)),Math.round(Math.hypot(m.x-ponton.x,m.y-ponton.y)/3));
 }
 s.aiguillesServiceOpen=true;s.aiguillesCitySeen=true;s.aulnaieDigue='mare';const m=shoalSheet(s)!;
 assert.ok(m.marks.some(m=>m.id==='cite'));assert.ok(m.marks.some(m=>m.id==='mare'));assert.ok(!m.marks.some(m=>m.id==='oseraie'));
 assert.equal(m.crossings.length,2);
 const points=[...m.extendedCoast!.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([,x,y])=>({x:(Number(x)-100)/3,z:(Number(y)-64)/3}));
 assert.ok(points.length>200);assert.ok(m.extendedCoast!.endsWith('Z'));
 // Vertices are bounded by the actual union shore, not an arbitrary outline.
 for(const p of points){
  const inset=Math.max(shoalRadius(seed,Math.atan2(p.z,p.x))-Math.hypot(p.x,p.z),aiguillesCoast(seed,p.x,p.z),coteCite(seed,p.x,p.z),aulnaieInland(seed,p.x,p.z));
  assert.ok(Math.abs(inset)<.34,`shore ${seed} ${JSON.stringify(p)} ${inset}`);
 }
 assert.ok(points.some(p=>p.x>43)&&points.some(p=>p.z>37));
});
for(const seed of [42,233,317])test('L02 véritables gestes locaux et observation sans manipulation '+seed,()=>{
 const s=land(seed);const a=aiguillesService(seed);
 for(const [kind,pos,visual] of [['service-aiguilles',a.lever,a.leverModel],['digue-aulnaie',DIGUE_MANIVELLE,DIGUE_MANIVELLE],['veillemer',VEILLEMER_CLAIE,VEILLEMER_CLAIE],['veillemer-ponton',VEILLEMER_CORDAGE,VEILLEMER_CORDAGE]] as const){
  const fresh=land(seed);Object.assign(fresh.player,islandToWorld(seed,'shoal',pos));const before=footInteraction(fresh);assert.equal(before.kind,kind);
  const result=act(fresh);if(kind==='veillemer'||kind==='veillemer-ponton'){assert.equal(result,'fixer-claie');assert.ok(fixerClaie(fresh,kind==='veillemer'?'passerelle':'ponton').ok);}else assert.equal(typeof result==='object'&&result.ok,true);
  assert.deepEqual(footActionGesture(fresh,before),{kind:'use',target:islandToWorld(seed,'shoal',visual)});
 }
 const city=siteCite(seed);s.aiguillesServiceOpen=true;s.aiguillesCitySeen=true;
 Object.assign(s.player,islandToWorld(seed,'shoal',city.halle));
 const treuil=footInteraction(s);assert.equal(treuil.kind,'cite-caisson');assert.equal(typeof act(s),'object');
 assert.equal(footActionGesture(s,treuil),null);
 for(const appui of ['ponton','terrasses'] as const){
  Object.assign(s.player,islandToWorld(seed,'shoal',city.appuis[appui]));
  const t=footInteraction(s);assert.equal(t.kind,'cite-caisson');assert.equal(act(s),'fixer-caisson');
  assert.equal(footActionGesture(s,t),null);
 }
 assert.equal(footActionGesture(s,{kind:'stele',label:'Lire',hint:''}),null);
 assert.equal(footActionGesture(s,{kind:'vestige',label:'Étudier',hint:''}),null);
 assert.equal(footActionGesture(s,{kind:'ville-aiguilles',label:'Observer',hint:''}),null);
});
