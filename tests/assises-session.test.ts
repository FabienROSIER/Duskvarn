import {test} from 'node:test';
import assert from 'node:assert/strict';
import {massifIsland} from '../src/massif-terrain.ts';
import {previewAssise,withAssises} from '../src/assises-pente.ts';
import {newWorld,stock,assemble} from '../src/world.ts';
const f=massifIsland(317,'bifurque'),o=f.at(-60,-84),a=Math.PI/4,p=(x:number,z:number)=>({x:o.x+x*Math.cos(a)+z*Math.sin(a),z:o.z-x*Math.sin(a)+z*Math.cos(a)});
async function api(){const m=await import('../src/massif-assises.ts').catch(()=>undefined);assert.ok(m,'transactions et atelier alpin absents');return m;}
test('établi réellement supporté sur assise, refus de la même emprise sur slope et collision exacte',async()=>{
 const m=await api(),one=previewAssise(f,[],{...p(-1.1,0),a,kind:'bois',entry:'north'});assert.ok(one.ok);
 const two=previewAssise(f,[one.assise],{...p(1.1,0),a,kind:'bois',join:one.assise.id});assert.ok(two.ok);
 const site=withAssises(f,[one.assise,two.assise]),bench={...p(-1.1,-.25),a};
 assert.equal(m.benchGeometry(f,bench).ok,false);
 assert.ok(m.benchGeometry(site,bench).ok);
 assert.equal(m.withBench(site,bench).standable(bench),false);
 assert.ok(m.withBench(site,bench).standable(p(-1.1,.55)));
});
test('recette native de pic hors établi ne devient pas gratuite dans l’ancien monde',()=>{
 const w=newWorld(317);const before=JSON.stringify(stock(w));
 assert.equal(assemble(w,'pic').ok,false);
 assert.equal(JSON.stringify(stock(w)),before);
});
import {slopeProject,constructProject,naturalWorkshop,revisit} from './assises-journey-fixture.ts';
import {removeMassifBench,removeMassifAssise,previewRemoveMassifAssise,placeMassifAssise,assembleMassifBench,massifAssiseGeometry} from '../src/massif-assises.ts';
import {removeMassifCamp} from '../src/massif-camp.ts';
import {readMassifSession,saveMassifSession,presentationMassif,ASSISE_LAB_VERSION} from '../src/massif.ts';
import {walkMassif} from './massif-recovery-fixture.ts';
import {readClochesSession,readPlayableClochesSession} from '../src/cloches-session.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {readFileSync} from 'node:fs';
const witness=(name:string)=>readFileSync(new URL('../experiments/assises-pente/fixtures/'+name+'.json',import.meta.url),'utf8');
test('vrai chantier 317 : récoltes, premier module seul avec atelier, appuis communs, pic/feu et comparaison zone naturelle',()=>{
 const p=slopeProject(),r=constructProject(p),s=p.s;
 assert.equal(r.old,witness('avant'));assert.equal(r.single,witness('module-seul'));assert.equal(r.deck,witness('terrasse'));
 assert.equal(JSON.parse(r.single).version,ASSISE_LAB_VERSION);
 const one=readMassifSession(r.single)!;assert.ok(one.assises?.bench);assert.equal(one.assises.decks.length,1);assert.equal(stock(one.core.world).pic,true);assert.equal(one.camp,undefined);
 const before=readMassifSession(r.old)!,oldBag={...before.core.world.bag};
 const spent={bois:oldBag.bois-s.core.world.bag.bois,pierre:oldBag.pierre-s.core.world.bag.pierre,fibre:oldBag.fibre-s.core.world.bag.fibre};
 assert.deepEqual(spent,{bois:32,pierre:13,fibre:7}); // 24/5/5 + établi/feu 8/5/2 + recette 3 pierres.
 assert.equal(s.core.world.player.hp,100);assert.ok(r.heatAfter>r.heatBefore);
 assert.equal(assembleMassifBench(s,'pic').ok,false);
 assert.equal(saveMassifSession(s),r.deck);
 const current=presentationMassif(s)!;assert.ok(current.site.deckAt?.(current.player));assert.equal(current.site.height(current.player),s.assises!.decks[0].top);
 assert.ok(massifAssiseGeometry(s)!.every(g=>g.feet.every(q=>q.y===p.f.height(q))));
 const alt=naturalWorkshop(r.old,p);assert.equal(alt.raw,witness('zone-naturelle'));
 assert.equal(alt.candidate.d,9);assert.equal(alt.s.assises?.decks.length,0);assert.equal(stock(alt.s.core.world).pic,true);
 assert.equal(alt.s.core.world.player.hp,100);
 assert.deepEqual({bois:alt.bag.bois-s.core.world.bag.bois,pierre:alt.bag.pierre-s.core.world.bag.pierre,fibre:alt.bag.fibre-s.core.world.bag.fibre},{bois:24,pierre:5,fibre:5});
});
test('reprise réelle, blocages sous ouvrages/joueur et accès partagé, démontage rembourse exclusivement les pièces retirées',()=>{
 const p=slopeProject(),r=constructProject(p),s=p.s;
 const raw=r.deck;assert.equal(removeMassifAssise(s,r.first.assise.id).ok,false);assert.equal(saveMassifSession(s),raw);
 // True second departure/return through Dent and rewalk on the same board.
 const {next,out}=revisit(s,p);assert.equal(out,witness('retour-dent'));assert.equal(saveMassifSession(next),witness('revisite'));assert.equal(next.assises!.decks.length,2);assert.equal(stock(next.core.world).pic,true);assert.ok(next.assises?.bench);assert.ok(next.camp?.fire);
 assert.equal(next.core.world.player.hp,100);
 // Unité de refus (pas une pose du parcours): un pied valide en contrebas ne donne pas accès à l’établi en hauteur.
 const below=readMassifSession(raw)!,place=p.p(-1.1,-1.7),v=presentationMassif(below)!;
 assert.ok(v.site.standable(place));assert.ok(v.site.height(below.assises!.bench!)-v.site.height(place)>.35);
 below.massif!.trip!.foot=place;const belowRaw=saveMassifSession(below);
 const denied=assembleMassifBench(below,'lame');assert.equal(denied.ok,false);assert.match(denied.why,/niveau|établi du Massif/);assert.equal(saveMassifSession(below),belowRaw);
 const d=readMassifSession(raw)!;assert.ok(removeMassifBench(d).ok);assert.ok(removeMassifCamp(d,'feu').ok);
 assert.equal(removeMassifAssise(d,r.first.assise.id).ok,false); // player on deck, even after works removed.
 const entry=massifAssiseGeometry(d)![0].ramp!.approach;
 walkMassif(d,entry,.035);walkMassif(d,p.p(-1.1,2.8),.035);const snapshot=saveMassifSession(d);
 const access=previewRemoveMassifAssise(d,r.first.assise.id);assert.equal(access.ok,false);assert.match(access.why,/dernier accès/);assert.equal(saveMassifSession(d),snapshot);
 walkMassif(d,entry,.035);
 const second=removeMassifAssise(d,r.r2.assise.id);assert.ok(second.ok);assert.deepEqual(second.refund,r.r2.cost);
 const afterSecond=saveMassifSession(d);
 assert.equal(removeMassifAssise(d,r.r2.assise.id).ok,false);assert.equal(saveMassifSession(d),afterSecond);
 walkMassif(d,p.p(-1.1,2.8),.035);const first=removeMassifAssise(d,r.first.assise.id);assert.ok(first.ok,JSON.stringify(first));assert.deepEqual(first.refund,r.first.cost);
 assert.equal(d.assises,undefined);assert.equal(JSON.parse(saveMassifSession(d)).version,101);
 const refunded=saveMassifSession(d);assert.equal(removeMassifAssise(d,r.first.assise.id).ok,false);assert.equal(saveMassifSession(d),refunded);
 const original=readMassifSession(r.old)!;
 assert.equal(d.core.world.bag.bois,original.core.world.bag.bois);
 assert.equal(d.core.world.bag.fibre,original.core.world.bag.fibre);
 assert.equal(d.core.world.bag.pierre,original.core.world.bag.pierre-3); // the real paid pic remains.
 assert.equal(stock(d.core.world).pic,true);
});
test('v102 protège ancien lecteur et deux copies, refus du relief impossible et canonicalité v101',()=>{
 const p=slopeProject(),r=constructProject(p),raw=r.deck,old=r.old;
 assert.equal(readClochesSession(raw),null);assert.equal(readPlayableClochesSession(raw),null);
 assert.equal(saveMassifSession(readMassifSession(old)!),old);
 for(const edit of [(x:any)=>x.assises.decks[0].top+=4,(x:any)=>x.assises.decks[1].id=x.assises.decks[0].id,
  (x:any)=>{delete x.assises.decks[0].entry;},(x:any)=>x.assises.bench.x+=1000,
  (x:any)=>x.assises.decks[0].kind='fer',(x:any)=>x.requires.pop(),(x:any)=>x.assises.decks[0].hidden='x',(x:any)=>x.version=101,
  (x:any)=>{x.massif.trip.foot={x:x.assises.bench.x,z:x.assises.bench.z};}]){
  const bad=JSON.parse(raw);edit(bad);assert.equal(readMassifSession(JSON.stringify(bad)),null);
 }
 for(const [a,b] of [[old,raw],[raw,old]]){
  const key='duskvarn-v1-1',bytes=new Map([[key,a],[key+'-backup',b]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
  try{const item=readCarnet('1',true);assert.equal(item.future,true);assert.equal(item.selectedRaw,null);assert.equal(item.canRotate(a),false);assert.equal(bytes.get(key),a);assert.equal(bytes.get(key+'-backup'),b);}
  finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
 // Real existing independent version 101 saves remain byte-for-byte.
 for(const name of ['42-quai','317-quai','42-camp','317-camp']){
  const file=new URL('../experiments/massif-camp-recovery/fixtures/'+name+'.json',import.meta.url);
  const bytes=readFileSync(file,'utf8');assert.equal(saveMassifSession(readMassifSession(bytes)!),bytes);
 }
});
test('seconde graine 42 : vraie méthode petits dés maçonnés à coût différent, accès naturel et paiement/retrait uniques',()=>{
 const {s,f}=slopeProject(42),q=f.at(-20,80),a=Math.PI/2;
 walkMassif(s,f.at(0,122));walkMassif(s,f.at(-12,96));walkMassif(s,{x:q.x+2.5,z:q.z},.15);
 const raw=saveMassifSession(s),wood=previewAssise(f,[],{...q,a,kind:'bois'}),stone=previewAssise(f,[],{...q,a,kind:'pierre'});
 assert.ok(wood.ok&&stone.ok);assert.ok(stone.geometry.cost.bois<wood.geometry.cost.bois&&stone.geometry.cost.pierre>wood.geometry.cost.pierre);
 assert.deepEqual(stone.geometry.cost,{bois:5,pierre:9,fibre:1,baies:0});
 const before={...s.core.world.bag};
 const r=placeMassifAssise(s,{...q,a,kind:'pierre'});assert.ok(r.ok,JSON.stringify(r));
 assert.equal(s.core.world.bag.bois,before.bois-r.cost.bois);assert.equal(s.core.world.bag.pierre,before.pierre-r.cost.pierre);
 const site=presentationMassif(s)!.site,entries=[{x:q.x+1.6,z:q.z},{x:q.x-1.6,z:q.z},{x:q.x,z:q.z+1.8},{x:q.x,z:q.z-1.8}];
 const entry=entries.find(x=>{let prev=x;const n=40;for(let i=1;i<=n;i++){const y={x:x.x+(q.x-x.x)*i/n,z:x.z+(q.z-x.z)*i/n};if(!site.walkable(prev,y))return false;prev=y;}return true;});
 assert.ok(entry);
 walkMassif(s,entry,.03);walkMassif(s,q,.04);
 assert.ok(site.deckAt?.(presentationMassif(s)!.player));
 assert.equal(removeMassifAssise(s,r.assise.id).ok,false);
 walkMassif(s,entry,.03);
 const removed=removeMassifAssise(s,r.assise.id);assert.ok(removed.ok,JSON.stringify(removed));
 assert.deepEqual(removed.refund,r.cost);assert.deepEqual(s.core.world.bag,before);assert.equal(s.assises,undefined);
 assert.ok(readMassifSession(raw));assert.equal(JSON.parse(saveMassifSession(s)).version,101);
});
