import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as w from '../src/world.ts';
import type {State} from '../src/world.ts';

type Cycle={id:string;resource:string;remaining:number;renewable:boolean;amount:number|null;staminaCost:number|null;gesturesToExhaust:number|null;regrowth:null|'none'|'unstarted'|'waiting'|'due';seconds:number|null;blockedBy:null|'player'|'building'|'both';label:string};
// RED on the old engine is a genuine absence of information for the same
// successful native target, not a module-load error.
const observe=(s:State):Cycle|null=>(w as unknown as {resourceCycleInfo?:(s:State)=>Cycle|null}).resourceCycleInfo?.(s)??null;
const hint=(s:State,base:string,enabled=true)=>(w as unknown as {resourceCycleHud?:(s:State,base:string,enabled:boolean)=>string}).resourceCycleHud?.(s,base,enabled)??base;
function paid(seed:number){
 const s=w.newWorld(seed);s.bag={bois:80,pierre:50,fibre:50,baies:0};
 assert.ok(w.place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok);
 const pay=(id:string)=>assert.ok(w.assemble(s,id).ok,id);
 pay('axe');for(let i=0;i<12;i++)pay('planche');for(let i=0;i<10;i++)pay('corde');pay('bench2');pay('lame');pay('axe2');pay('pic');pay('pick2');
 s.t=1100;s.dawn=true;s.visits.ruins=true;
 return s;
}
function stand(s:State,id:string){
 const node=s.nodes.find(n=>n.id===id)!;assert.ok(node);Object.assign(s.player,{x:node.x,z:node.z,stamina:100});
 assert.equal(w.reach(s),node);assert.equal(w.footInteraction(s).kind,'gather');return node;
}
function exhaust(s:State,id:string){
 const node=stand(s,id);while(node.left){s.player.stamina=100;assert.ok(w.gather(s).ok);}
 assert.equal(w.footInteraction(s).kind,'none');return node;
}
function until(s:State,t:number){while(s.t<t-1e-8)w.stepOffshoreClock(s,Math.min(.25,t-s.t));}
const pick=(x:Cycle|null)=>x&&({id:x.id,resource:x.resource,remaining:x.remaining,renewable:x.renewable,amount:x.amount,staminaCost:x.staminaCost,gesturesToExhaust:x.gesturesToExhaust,regrowth:x.regrowth,seconds:x.seconds,blockedBy:x.blockedBy,label:x.label});

for(const seed of [42,233])test('vrai rendement et non renouvelable/renouvelable, sans modifier cible ou geste natif '+seed,()=>{
 const raw=w.serialize(paid(seed));assert.equal(w.serialize(w.restore(raw)!),raw);
 const rows=seed===42?[['wild-7',true],['wild-0',false],['wild-2',true],['wild-51',false]] as const:
  [['wild-7',true],['wild-3',false],['wild-2',true],['wild-9',false]] as const;
 const witness:unknown[]=[];
 for(const [id,renewable] of rows){
  const s=w.restore(raw)!,n=stand(s,id),before=w.serialize(s),native=w.footInteraction(s),stock=s.bag[n.kind],info=observe(s),ui=hint(s,native.hint);
  assert.deepEqual(w.footInteraction(s),native);assert.equal(w.serialize(s),before);
  const r=w.gather(s);assert.ok(r.ok);const amount=s.bag[n.kind]-stock;
  witness.push({id,resource:n.kind,renewable,amount,remaining:n.max,info:pick(info),ui});
 }
 console.log('P2 true yield '+JSON.stringify({seed,witness}));
 for(const item of witness as {id:string;resource:string;renewable:boolean;amount:number;remaining:number;info:unknown;ui:string}[]){
  const amount=item.renewable?4:3,staminaCost=item.resource==='bois'?5:item.renewable?3:4,gesturesToExhaust=Math.ceil(item.remaining/amount),label=(item.renewable?'repousse':'non renouvelable')+' · +'+amount+'/geste · −'+staminaCost+' de souffle · '+gesturesToExhaust+' geste'+(gesturesToExhaust===1?'':'s');
  assert.equal(item.amount,amount);
  assert.deepEqual(item.info,{id:item.id,resource:item.resource,remaining:item.remaining,renewable:item.renewable,amount,staminaCost,gesturesToExhaust,regrowth:null,seconds:null,blockedBy:null,label});
  assert.ok(item.ui.endsWith(' · '+item.remaining+' rest. · '+label));
 }
});

test('rendement restant réel, refus souffle/sac : aucune promesse de geste',()=>{
 const s=paid(42),n=stand(s,'wild-7');
 assert.ok(w.gather(s).ok);assert.equal(n.left,3);
 const before=w.serialize(s);assert.equal(observe(s)?.amount,3);assert.equal(w.serialize(s),before);
 s.player.stamina=0;const low=w.serialize(s),v=observe(s);assert.equal(v?.renewable,true);assert.equal(v?.amount,null);assert.equal(v?.label,'repousse');
 assert.equal(w.gather(s).ok,false);assert.equal(w.serialize(s),low);
 s.player.stamina=100;s.bag.bois=1_000_000;const full=w.serialize(s);assert.equal(observe(s)?.amount,null);assert.equal(w.gather(s).ok,false);assert.equal(w.serialize(s),full);
});

for(const seed of [42,233])test('vrai délai, joueur proche et vrai ouvrage payé bloquent la même repousse '+seed,()=>{
 // Independent paid living-tree branch: the action still gathers normally,
 // but the structure makes renewal impossible even before the deadline.
 const live=paid(seed),living=live.nodes.find(n=>n.id==='wild-7')!;
 const livePos=seed===42?{x:6.3168911703728154,z:45.66996490391555}:{x:-28.020228461851033,z:-29.401809271697118};
 const liveSite=seed===42?{x:7.3610850254453855,z:45.22125716327845}:{x:-27.020228461851033,z:-29.401809271697118};
 Object.assign(live.player,livePos);assert.equal(w.reach(live),living);assert.ok(w.place(live,'feu',liveSite,0).ok);const livingRaw=w.serialize(live);
 const first=observe(live);assert.equal(first?.blockedBy,'building');assert.equal(first?.label,'repousse bloquée · +4/geste · −5 de souffle · 2 gestes');assert.equal(w.serialize(live),livingRaw);
 while(living.left){live.player.stamina=100;assert.ok(w.gather(live).ok);}assert.equal(living.regrowAt,1400);assert.equal(w.footInteraction(live).kind,'none');
 const blockedRaw=w.serialize(live),waiting=observe(live);assert.equal(waiting?.regrowth,'waiting');assert.equal(waiting?.seconds,300);assert.equal(waiting?.blockedBy,'building');assert.equal(waiting?.label,'Bois · ouvrage bloque la repousse');assert.equal(w.serialize(live),blockedRaw);
 const paidFire=live.buildings.find(b=>b.kind==='feu')!;assert.ok(w.manage(live,paidFire.id,'remove').ok);assert.equal(observe(live)?.label,'Bois · repousse : 5 min jeu');until(live,1401);assert.equal(living.left,living.max);
 const s=paid(seed),n=exhaust(s,'wild-7');assert.equal(n.regrowAt,1400);
 const depleted=w.serialize(s);let info=observe(s);
 assert.equal(info?.regrowth,'waiting');assert.equal(info?.seconds,300);assert.equal(info?.label,'Bois · repousse : 5 min jeu');assert.equal(w.serialize(s),depleted);
 until(s,1401);assert.equal(n.left,0);info=observe(s);
 assert.equal(info?.regrowth,'due');assert.equal(info?.seconds,0);assert.equal(info?.blockedBy,'player');assert.equal(info?.label,'Bois · repousse : éloigne-toi');
 // Fixture positions from the actual dry site probe, then real paid ouvrage.
 const pos=seed===42?{x:6.3168911703728154,z:45.66996490391555}:{x:-28.020228461851033,z:-29.401809271697118};
 const q=seed===42?{x:7.3610850254453855,z:45.22125716327845}:{x:-27.020228461851033,z:-29.401809271697118};
 Object.assign(s.player,pos);assert.equal(w.footInteraction(s).kind,'none');assert.ok(w.place(s,'feu',q,0).ok);
 const staged=w.serialize(s);info=observe(s);assert.equal(info?.blockedBy,'building');assert.equal(info?.label,'Bois · ouvrage bloque la repousse');assert.equal(w.serialize(s),staged);
 until(s,1402.1);assert.equal(n.left,0);const fire=s.buildings.find(b=>b.kind==='feu')!;
 assert.ok(w.manage(s,fire.id,'remove').ok);until(s,1403.1);assert.equal(n.left,n.max);
 assert.equal(observe(s)?.amount,4);assert.equal(observe(s)?.regrowth,null);
 // A paid relocatable workshop must warn about a new blockage at its exact
 // destination and distinguish a resource freed by leaving the old position.
 for(const kind of ['etabli','scierie','casier'] as const){
  const moved=w.newWorld(seed);moved.bag={bois:100,pierre:100,fibre:100,baies:0};moved.t=1100;moved.dawn=true;moved.visits.ruins=true;
  const origin=seed===42?{x:10,z:45}:kind==='scierie'?{x:-25,z:-29}:{x:-25,z:-27};
  const dest=seed===42?{x:7,z:45}:kind==='scierie'?{x:-28,z:-29}:{x:-28,z:-28};
  const pos=seed===42?{x:8.361085025445385,z:47.22125716327845}:kind==='scierie'?{x:-26.020228461851033,z:-27.401809271697118}:{x:-27.11291333678268,z:-25.90851144750466};
  Object.assign(moved.player,pos);assert.ok(w.place(moved,kind,origin,0).ok);const b=moved.buildings[0],tree=moved.nodes.find(n=>n.id==='wild-7')!;assert.ok(w.dist(b,tree)>=4&&w.dist(dest,tree)<4);
  const beforeMove=w.serialize(moved),bag={...moved.bag},serial=moved.serial,plan=w.previewBuildingMove(moved,b.id,dest,0,false);assert.ok(plan.ok&&plan.plan,plan.why);assert.ok(plan.regrowth?.some(x=>x.id===tree.id));assert.ok(!plan.releasedRegrowth?.some(x=>x.id===tree.id));assert.equal(w.serialize(moved),beforeMove);
  assert.ok(w.commitBuildingMove(moved,plan.plan).ok);assert.equal(b.x,dest.x);assert.equal(b.z,dest.z);assert.equal(moved.serial,serial);assert.deepEqual(moved.bag,bag);
  const turned=w.previewBuildingMove(moved,b.id,dest,Math.PI/4,false);if(turned.ok){assert.ok(!turned.regrowth?.some(x=>x.id===tree.id));assert.ok(!turned.releasedRegrowth?.some(x=>x.id===tree.id));}
  if(seed===42&&kind==='etabli'){const other=w.restore(w.serialize(moved))!;assert.ok(w.place(other,'feu',{x:2,z:43},0).ok);const stillBlocked=w.previewBuildingMove(other,b.id,origin,0,false);assert.ok(stillBlocked.ok);assert.ok(!stillBlocked.releasedRegrowth?.some(x=>x.id===tree.id),'another actual paid structure still prevents renewal');}
  const back=w.previewBuildingMove(moved,b.id,origin,0,false);assert.ok(back.ok&&back.plan,back.why);assert.ok(back.releasedRegrowth?.some(x=>x.id===tree.id));assert.ok(!back.regrowth?.some(x=>x.id===tree.id));assert.ok(w.commitBuildingMove(moved,back.plan).ok);assert.equal(b.x,origin.x);assert.equal(b.z,origin.z);assert.deepEqual(moved.bag,bag);assert.equal(moved.serial,serial);
 }
});

test('épuisé définitif distinct de non renouvelable avant récolte, et ancien timer absent ne démarre pas dans le HUD',()=>{
 const s=paid(42),finite=exhaust(s,'wild-0'),v=observe(s);assert.equal(finite.regrowAt,undefined);
 assert.equal(v?.renewable,false);assert.equal(v?.regrowth,'none');assert.equal(v?.label,'Bois épuisé définitivement');
 const old=paid(42),n=stand(old,'wild-7');n.left=0;assert.equal(n.regrowAt,undefined);
 const raw=w.serialize(old),r=w.restore(raw)!;assert.equal(w.serialize(r),raw);
 const info=observe(r);assert.equal(info?.regrowth,'unstarted');assert.equal(info?.seconds,null);assert.equal(info?.label,'Bois · repousse à venir');assert.equal(w.serialize(r),raw);
 until(r,1101.1);const after=observe(r);assert.equal(after?.regrowth,'waiting');assert.equal(after?.seconds,300);
});

test('ancienne sauvegarde 30 min acceptée et délai ramené à 5 min sans double récolte',()=>{
 const s=paid(42),n=exhaust(s,'wild-7');n.regrowAt=s.t+1800;
 const raw=w.serialize(s),back=w.restore(raw)!;assert.ok(back);assert.equal(w.serialize(back),raw);
 const restored=back.nodes.find(x=>x.id===n.id)!;assert.equal(restored.left,0);
 until(back,1101.1);assert.equal(restored.left,0);assert.ok(restored.regrowAt!<=1402);assert.ok(restored.regrowAt!>=1401);
 until(back,restored.regrowAt!-1);assert.equal(restored.left,0);
 const due=restored.regrowAt!;until(back,due+1);assert.equal(restored.left,0,'joueur trop proche');
 Object.assign(back.player,back.spawn);until(back,due+2);assert.equal(restored.left,restored.max);assert.equal(restored.regrowAt,undefined);
});
for(const seed of [42,233])test('basalte non renouvelable et priorité native porte/quai/mer/jardin '+seed,()=>{
 const s=paid(seed);s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,s.shoal.reserve);
 assert.equal(w.reach(s),s.shoal.reserve);const v=observe(s);assert.equal(v?.id,s.shoal.reserve.id);assert.equal(v?.renewable,false);assert.equal(v?.amount,3);
 const before=s.bag.pierre;assert.ok(w.gather(s).ok);assert.equal(s.bag.pierre-before,3);
 const q=paid(seed),n=stand(q,'wild-7');
 // Existing native door priority tested from explicit historical pose fixture.
 q.buildings.push({id:'pose-'+(++q.serial),kind:'porte',x:n.x+1,z:n.z,a:0});
 assert.equal(w.footInteraction(q).kind,'porte');assert.equal(observe(q),null);assert.equal(hint(q,w.footInteraction(q).hint),w.footInteraction(q).hint);
 const boat=paid(seed);Object.assign(boat.player,boat.rack);boat.shoalVisited=true;
 assert.equal(w.footInteraction(boat).kind,'boat');assert.equal(observe(boat),null);
 assert.ok((w.act(boat) as {ok:boolean}).ok);assert.ok(w.atSea(boat));assert.equal(observe(boat),null);
});

test('HUD pure : seul contexte local calme dès le départ, jamais remplacement de tutoriel ou de guide prioritaire',()=>{
 const s=paid(42);stand(s,'wild-7');const f=w.footInteraction(s),raw=w.serialize(s);
 assert.equal(hint(s,f.hint),f.hint+' · 7 rest. · repousse · +4/geste · −5 de souffle · 2 gestes');
 for(const h of ['Stèle derrière le refuge','Fend-Sel en attaque','Froid : refuge sous roche','Cherche : pierre','Ouvrir la caisse du quai'])assert.equal(hint(s,h),h);
 assert.equal(hint(s,f.hint,false),f.hint);assert.equal(w.serialize(s),raw);
 s.dawn=false;assert.equal(hint(s,f.hint),f.hint+' · 7 rest. · repousse · +4/geste · −5 de souffle · 2 gestes');
 for(const h of ['Fend-Sel en attaque','Cherche : pierre'])assert.equal(hint(s,h),h);
 assert.equal(hint(s,f.hint,false),f.hint);
});

for(const seed of [42,233])test('vraie récolte potager prête prioritaire malgré pin vidé voisin '+seed,()=>{
 const s=w.newWorld(seed);s.bag={bois:80,pierre:50,fibre:50,baies:0};assert.ok(w.craft(s).ok);s.t=1100;s.dawn=true;s.visits.ruins=true;
 const n=exhaust(s,'wild-7'),q={x:n.x+2.8,z:n.z};assert.ok(w.place(s,'jardin',q,0).ok);
 assert.ok(w.manage(s,s.buildings[0].id,'lin').ok);until(s,1176);
 const f=w.footInteraction(s);assert.equal(f.kind,'production');assert.equal(f.hint,'Récolter 5 fibres au potager');
 const raw=w.serialize(s);assert.equal(observe(s),null);assert.equal(hint(s,f.hint),f.hint);assert.equal(w.serialize(s),raw);
});

for(const seed of [42,233])test('fibre et baie vraiment renouvelables, délai 900 secondes du monde '+seed,()=>{
 for(const [id,label] of [['start-5','Fibre'],['start-7','Baie']] as const){
  const s=paid(seed),n=stand(s,id);assert.equal(observe(s)?.amount,1);assert.equal(observe(s)?.renewable,true);
  while(n.left){s.player.stamina=100;assert.ok(w.gather(s).ok);}
  assert.equal(n.regrowAt,2000);assert.equal(observe(s)?.seconds,900);assert.equal(observe(s)?.label,label+' · repousse : 15 min jeu');
  until(s,2001);assert.equal(n.left,0);assert.equal(observe(s)?.blockedBy,'player');assert.equal(observe(s)?.seconds,0);
 }
});

test('basalte épuisé définitivement, accord grammatical et lieu du Goulet conservé',()=>{
 const s=paid(42);s.region='shoal';s.shoalVisited=true;s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,s.shoal.reserve,{stamina:100});
 while(s.shoal.reserve.left)assert.ok(w.gather(s).ok);
 assert.equal(s.shoal.reserve.regrowAt,undefined);assert.equal(w.footInteraction(s).kind,'none');
 const raw=w.serialize(s);assert.equal(observe(s)?.label,'Pierre épuisée définitivement');
 assert.equal(hint(s,'À pied sur le Goulet'),'À pied sur le Goulet · Pierre épuisée définitivement');
 assert.equal(hint(s,'Halle · par la corniche ou le pont de service'),'Halle · par la corniche ou le pont de service');assert.equal(w.serialize(s),raw);
});

for(const seed of [42,233])test('premier contact frais : stock local avant aube, aucun détour ni mutation de consultation '+seed,()=>{
 const s=w.newWorld(seed),n=stand(s,'start-0');assert.equal(s.dawn,false);assert.equal(n.left,4);
 const f=w.footInteraction(s),raw=w.serialize(s);
 assert.equal(hint(s,f.hint),f.hint+' · 4 rest. · non renouvelable · +1/geste · −4 de souffle · 4 gestes');assert.equal(w.serialize(s),raw);
 assert.equal(hint(s,'Cherche : pierre'),'Cherche : pierre');assert.equal(hint(s,f.hint,false),f.hint);
 assert.ok(w.gather(s).ok);assert.equal(s.bag.bois,1);assert.equal(n.left,3);
 assert.equal(hint(s,f.hint),f.hint+' · 3 rest. · non renouvelable · +1/geste · −4 de souffle · 3 gestes');
});

// A155-02 : an actually paid closed wall crosses the direct harvest line.
// A nearby resource should not be harvestable through the constructed wall;
// dismantling restores the original interaction without changing the deposit.
test('récolte locale : un mur payé intercepte le geste, son démontage libère le bois',()=>{
 for(const seed of [42,233]){
  const s=w.newWorld(seed),n=s.nodes.find(n=>n.id==='start-0')!;
  Object.assign(s.player,{x:n.x,z:n.z-2.4});s.bag={bois:20,pierre:20,fibre:20,baies:0};
  assert.equal(w.reach(s),n);assert.equal(w.footInteraction(s).kind,'gather');
  assert.ok(w.place(s,'mur',{x:n.x,z:n.z-1.2},0).ok);assert.equal(s.bag.bois,17);
  const raw=w.serialize(s),back=w.restore(raw)!;assert.ok(back);const wood=back.nodes.find(n=>n.id==='start-0')!;
  assert.equal(wood.left,4);assert.equal(w.reach(back),undefined,'la cible ne doit plus être annoncée comme récoltable');
  assert.notEqual(w.footInteraction(back).kind,'gather');assert.equal(w.resourceCycleInfo(back),null);
  const blocked=w.serialize(back);assert.equal(w.gather(back).ok,false);assert.equal(w.serialize(back),blocked);
  assert.ok(w.manage(back,back.buildings[0].id,'remove').ok);assert.equal(w.reach(back),wood);
  const bag=back.bag.bois;assert.ok(w.gather(back).ok);assert.equal(back.bag.bois,bag+1);assert.equal(wood.left,3);
 }
});

test('récolte locale : la porte fermée intercepte, son vrai battant ouvert libère la ligne centrale',()=>{
 for(const seed of [42,233]){
  const s=w.newWorld(seed),n=s.nodes.find(n=>n.id==='start-0')!;
  Object.assign(s.player,{x:n.x,z:n.z-2.4});s.bag={bois:40,pierre:20,fibre:20,baies:0};
  assert.ok(w.place(s,'etabli',{x:s.player.x+2,z:s.player.z},0).ok);
  assert.ok(w.place(s,'porte',{x:n.x,z:n.z-1.2},0).ok);
  const raw=w.serialize(s);assert.equal(w.footInteraction(s).kind,'porte');
  assert.equal(w.reach(s),undefined);assert.equal(w.gather(s).ok,false);assert.equal(w.serialize(s),raw);
  assert.ok(w.act(s).ok);assert.equal(s.buildings[1].doorOpen,true);
  assert.equal(w.reach(s),n);const before=s.bag.bois;assert.ok(w.gather(s).ok);assert.equal(s.bag.bois,before+1);assert.equal(n.left,3);
 }
});
