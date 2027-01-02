import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import * as g from '../src/world.ts';
import {readClochesSession,saveClochesSession,futureClochesSession} from '../src/cloches-session.ts';
import {arriverAuGoulet} from './cale-contrepoids-fixture.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {windowAssetBarrier,windowMountKey} from '../src/fenetre-display.ts';

// Promoted intact into default tests by the coordinator for art integration.
// Only the future Camp action names and field/token expectations are prospective.
// Native I, wall, bench, travel, attack, payments and save codecs are existing APIs.
const CAP_I='construction-window-wall.v1', CAP_II='construction-window-shutters.v1';
// Explicit proof output only after coordinator GO and successful native checks;
// pre-create a fresh directory. Never replace a previous proof file.
const proofFile=(name:string,raw:string)=>{if(process.env.II_PROOF_OUTPUT)writeFileSync(join(process.env.II_PROOF_OUTPUT,name),raw,{flag:'wx'});};
const UPGRADE='upgrade-window',OPEN='open-window',CLOSE='close-window';
type Action=typeof UPGRADE|typeof OPEN|typeof CLOSE;
type WindowII=g.Building&{windowShutters?:'open'|'closed'};
const actII=(s:g.State,id:string,action:Action)=>g.manage(s,id,action as Parameters<typeof g.manage>[2]);
const owner=(s:g.State,id:string)=>s.buildings.find(b=>b.id===id) as WindowII;
const stand=(s:g.State,p:g.P,a=0)=>{Object.assign(s.player,p,{a});g.discover(s);};
const materials=(s:g.State)=>{s.bag={bois:60,pierre:60,fibre:60,baies:0};s.atelier={...g.stock(s),planche:8,corde:5};};
const tick=(s:g.State,n:number)=>{for(let i=0;i<Math.round(n*60);i++)g.step(s,1/60,{x:0,z:0});};
const pose=(b:g.Building)=>({id:b.id,kind:b.kind,x:b.x,z:b.z,a:b.a});
function nearbyBench(s:g.State,p:g.P){
 if(s.buildings.some(b=>b.kind==='etabli'&&g.dist(b,p)<=3.5&&g.dist(b,s.player)<=3.5))return true;
 // Bounded search on generated ground. No planted fixture masquerading as a paid bench.
 for(const dx of [-2.8,-2.4,2.4,2.8])for(const dz of [-1,-.5,.5,1]){
  const q={x:p.x+dx,z:p.z+dz};
  if(g.dist(q,p)>3.5||g.dist(q,s.player)>3.5)continue;
  if(g.canPlace(s,'etabli',q,0).ok){assert.ok(g.place(s,'etabli',q,0).ok);return true;}
 }
 return false;
}
function windowCamp(){
 const s=g.newWorld(42);materials(s);
 const p={x:s.spawn.x,z:s.spawn.z+2.2};
 assert.ok(nearbyBench(s,p),'fixture: paid bench close to player and window');
 assert.ok(g.canPlace(s,'fenetre',p,0).ok);
 assert.ok(g.place(s,'fenetre',p,0).ok);
 return {s,p,id:s.buildings.at(-1)!.id};
}
function unchanged(s:g.State,id:string,action:Action){
 const bytes=g.serialize(s),result=actII(s,id,action);
 assert.equal(result.ok,false,result.why);assert.equal(g.serialize(s),bytes,'refusal may not consume materials, move or change state');
}
function upgrade(s:g.State,id:string){
 const b=owner(s,id),before=pose(b),bag={...s.bag},stock={...g.stock(s)},serial=s.serial,count=s.buildings.length;
 const result=actII(s,id,UPGRADE);assert.ok(result.ok,result.why);
 assert.equal(owner(s,id).windowShutters,'open');assert.deepEqual(pose(owner(s,id)),before);
 assert.deepEqual(s.bag,bag);assert.deepEqual(g.stock(s),{...stock,planche:stock.planche-2,corde:stock.corde-1});
 assert.equal(s.serial,serial);assert.equal(s.buildings.length,count);
 assert.equal(owner(s,id).braced,undefined);assert.equal(owner(s,id).improved,undefined);assert.equal(owner(s,id).doorOpen,undefined);
 return owner(s,id);
}
function toggle(s:g.State,id:string,action:typeof OPEN|typeof CLOSE){
 const before=pose(owner(s,id)),bag={...s.bag},stock={...g.stock(s)},serial=s.serial,mission=g.objective(s),foot=g.footInteraction(s);
 const result=actII(s,id,action);assert.ok(result.ok,result.why);
 assert.equal(owner(s,id).windowShutters,action===OPEN?'open':'closed');assert.deepEqual(pose(owner(s,id)),before);
 assert.deepEqual(s.bag,bag);assert.deepEqual(g.stock(s),stock);assert.equal(s.serial,serial);
 assert.equal(g.objective(s),mission);assert.deepEqual(g.footInteraction(s),foot);
}
test('II : upgrade unique et payant, sans nouvel ouvrage, gestes Camp explicites et gratuits',()=>{
 const {s,id}=windowCamp();
 unchanged(s,id,OPEN);unchanged(s,id,CLOSE);
 upgrade(s,id);unchanged(s,id,UPGRADE);
 toggle(s,id,CLOSE);unchanged(s,id,CLOSE);
 toggle(s,id,OPEN);unchanged(s,id,OPEN);
 assert.equal(g.manage(s,id,'brace').ok,false);
 assert.equal(g.manage(s,id,'improve').ok,false);
 assert.equal(g.manage(s,id,'collect').ok,false);
});
test('II : garde portée joueur/atelier, stock exact, ouvrage propriétaire et rive',()=>{
 const {s,p,id}=windowCamp();
 const wood=s.buildings.find(b=>b.kind==='etabli')!;
 unchanged(s,wood.id,UPGRADE);unchanged(s,'pose-999999',UPGRADE);
 const absent=structuredClone(s);absent.buildings=absent.buildings.filter(b=>b.kind!=='etabli');
 unchanged(absent,id,UPGRADE);
 const far=structuredClone(s);stand(far,{x:p.x,z:p.z-4});
 unchanged(far,id,UPGRADE);
 const short=structuredClone(s);short.atelier={...g.stock(short),planche:1,corde:5};unchanged(short,id,UPGRADE);
 short.atelier={...g.stock(short),planche:8,corde:0};unchanged(short,id,UPGRADE);
 // Same geometry deliberately tested on an invalid context, not a claim of native travel.
 const wrong=structuredClone(s);wrong.region='shoal';unchanged(wrong,id,UPGRADE);
 upgrade(s,id);const farII=structuredClone(s);stand(farII,{x:p.x,z:p.z-4});unchanged(farII,id,CLOSE);
 const other=structuredClone(s);other.region='shoal';unchanged(other,id,CLOSE);
 // Toggle does not require bench (unlike the paid upgrade).
 s.buildings=s.buildings.filter(b=>b.kind!=='etabli');toggle(s,id,CLOSE);toggle(s,id,OPEN);
});
test('II : remboursement exact ouvert ou fermé, sac/stock saturés, token du dernier II',()=>{
 for(const close of [false,true]){
  const {s,id}=windowCamp(),bagPaid={...s.bag},stockBefore={...g.stock(s)};
  upgrade(s,id);if(close)toggle(s,id,CLOSE);
  const b=owner(s,id);assert.deepEqual(g.salvage(s,b),{materials:g.costs.fenetre,planche:2,corde:1});
  for(const part of ['bag','atelier'] as const){
   const full=structuredClone(s);if(part==='bag')full.bag.bois=1_000_000;else full.atelier={...g.stock(full),planche:99};
   const bytes=g.serialize(full);assert.equal(g.manage(full,id,'remove').ok,false);assert.equal(g.serialize(full),bytes);
  }
  assert.ok(g.manage(s,id,'remove').ok);
  assert.deepEqual(s.bag,{...bagPaid,bois:bagPaid.bois+4,fibre:bagPaid.fibre+1});assert.deepEqual(g.stock(s),stockBefore);
  assert.equal((JSON.parse(g.serialize(s)).requires??[]).includes(CAP_II),false);
  const bytes=g.serialize(s);assert.equal(g.manage(s,id,'remove').ok,false);assert.equal(g.serialize(s),bytes);
 }
});
function windSite(phase:number,parallel=false,angle=parallel?Math.PI/2:0){
 const base=arriverAuGoulet();materials(base);base.t=Math.floor(base.t/900)*900+phase;
 const centre=base.shoal.lee,origin=g.worldPatelleSite(base).origin,a=angle;
 for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){
  const none=structuredClone(base),p={x:centre.x+dx,z:centre.z+dz};stand(none,{x:p.x,z:p.z+1.9});
  if(g.dist(none.player,origin)<=8||!nearbyBench(none,p))continue;
  if(g.warmth(none).covered||g.warmth(none).fire||g.shoalWindShelter(none)!==null||!g.canPlace(none,'fenetre',p,a).ok)continue;
  const mur=structuredClone(none);
  if(!g.place(mur,'mur',p,a).ok||g.shoalWindShelter(mur)!==(parallel?null:'mur'))continue;
  // Positive directional control on same site for non-parallel orientation.
  if(parallel){const cross=structuredClone(none);if(!g.place(cross,'mur',p,0).ok||g.shoalWindShelter(cross)!=='mur')continue;}
  const I=structuredClone(none);assert.ok(g.place(I,'fenetre',p,a).ok);
  return {none,mur,I,p,id:I.buildings.at(-1)!.id};
 }
 assert.fail('fixture à mesurer : actual terrain/bench/paid wall and native wind oracle');
}
for(const phase of [650,880])test('II : vent réel '+(phase===650?'pluie':'nuit sèche')+' — fermé égale mur, ouvert égale I et sol nu',()=>{
 const {none,mur,I,id,p}=windSite(phase),open=structuredClone(I);upgrade(open,id);
 const closed=structuredClone(open);toggle(closed,id,CLOSE);
 const visits=[none,mur,I,open,closed];for(const s of visits)Object.assign(s.player,{temp:15,hp:80});
 for(const s of [none,I,open])assert.equal(g.shoalWindShelter(s),null);
 assert.equal(g.shoalWindShelter(closed),'mur');assert.equal(g.shoalWindShelter(mur),'mur');
 for(const s of visits){assert.deepEqual(g.warmth(s),{covered:false,fire:false});tick(s,5);}
 for(const s of [I,open]){assert.equal(s.player.temp,none.player.temp);assert.equal(s.player.hp,none.player.hp);}
 assert.equal(closed.player.temp,mur.player.temp);assert.equal(closed.player.hp,mur.player.hp);
 assert.ok(closed.player.temp>open.player.temp);assert.ok(closed.player.hp>open.player.hp);
 assert.deepEqual(g.worldCableGuidance(closed),g.worldCableGuidance(open));
 // Reopening removes benefit, not a persistent shelter status.
 toggle(closed,id,OPEN);assert.equal(g.shoalWindShelter(closed),null);
 // Day dry and outside range never acquire wind benefit, even closed.
 toggle(closed,id,CLOSE);closed.t=Math.floor(closed.t/900)*900+300;assert.equal(g.shoalWindShelter(closed),null);
 closed.t=Math.floor(closed.t/900)*900+phase;stand(closed,{x:p.x,z:p.z+4.6});assert.equal(g.shoalWindShelter(closed),null);
});
test('II : écran fermé parallèle au vent, vrai témoin mur transversal positif',()=>{
 const {none,mur,I,id}=windSite(650,true);upgrade(I,id);toggle(I,id,CLOSE);
 for(const s of [none,mur,I]){assert.equal(g.shoalWindShelter(s),null);Object.assign(s.player,{temp:15,hp:80});tick(s,5);}
 assert.equal(I.player.temp,none.player.temp);assert.equal(I.player.hp,none.player.hp);
});
test('II : collision et attaque Fend-Sel restent celles de I dans les deux positions',()=>{
 const {s,p,id}=windowCamp();s.t=736;s.axe=true;s.enemySeen=true;
 const I=structuredClone(s);upgrade(s,id);const open=structuredClone(s),closed=structuredClone(s);toggle(closed,id,CLOSE);
 // Existing qualified I geometry witness: both directions, collision before the sill.
 for(const base of [I,open,closed])for(const side of [-1,1]){
  const trial=structuredClone(base);stand(trial,{x:p.x,z:p.z+side*1.65});
  for(let n=0;n<35;n++)g.step(trial,1/60,{x:0,z:-side},true);
  assert.ok((trial.player.z-p.z)*side>.4,'same full WALL collider, never traverse aperture');
 }
 for(const trial of [I,open,closed]){
  stand(trial,{x:p.x,z:p.z-.7},0);
  trial.enemy={x:p.x,z:p.z+1.55,a:Math.PI,hp:42,phase:'charge',timer:.67,spent:false};
  assert.equal(g.chargeWallCover(trial),false);
  assert.ok(g.attack(trial).ok);assert.equal(trial.enemy.hp,19);assert.equal(trial.enemy.phase,'fuite');
 }
});
function malformed(raw:string,f:(j:any)=>void){
 const j=JSON.parse(raw);f(j);assert.equal(readClochesSession(JSON.stringify(j)),null);
}
function checkTokens(raw:string,id:string){
 const j=JSON.parse(raw);
 assert.ok(j.requires.includes(CAP_I));assert.equal(j.requires.at(-1),CAP_II);
 const without=(j:any)=>j.requires=j.requires.filter((v:string)=>v!==CAP_II);
 malformed(raw,without);malformed(raw,j=>j.requires.push(CAP_II));malformed(raw,j=>j.requires.reverse());
 malformed(raw,j=>delete j.buildings.find((b:g.Building)=>b.id===id).windowShutters);
 for(const value of [true,false,'ajouré',0,null])malformed(raw,j=>j.buildings.find((b:g.Building)=>b.id===id).windowShutters=value);
 malformed(raw,j=>j.buildings.find((b:g.Building)=>b.id===id).doorOpen=true);
 malformed(raw,j=>j.buildings.find((b:g.Building)=>b.id===id).braced=true);
 malformed(raw,j=>j.buildings.find((b:g.Building)=>b.id===id).support={floors:['pose-1']});
}
test('II : carnet v6 strict, I et absence de II inchangés, ouverture/fermeture persistantes',()=>{
 const {s,id}=windowCamp(),old= g.serialize(s);
 assert.equal(g.serialize(g.restore(old)!),old);
 assert.equal((JSON.parse(old).requires??[]).includes(CAP_II),false);
 upgrade(s,id);
 for(const mode of ['open','closed'] as const){
  if(mode==='closed')toggle(s,id,CLOSE);
  const raw=g.serialize(s);assert.equal(JSON.parse(raw).version,6);checkTokens(raw,id);
  assert.equal(g.futureCarnet(raw),false);const resumed=g.restore(raw);assert.ok(resumed);
  assert.equal(owner(resumed,id).windowShutters,mode);assert.equal(g.serialize(resumed),raw);
  if(mode==='closed'){proofFile('v6-ii.json',raw);proofFile('v6-old.json',old);}
 }
});
function historicalII(file:string){
 const historical=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(historical);assert.ok(session);
 assert.equal(saveClochesSession(session),historical);
 // Codec fixture: temporarily use dry Rivage context explicitly, purchase
 // the real I and II via native APIs, then restore the archived excursion pose.
 // This is not a claim of gameplay sailing/placement during an excursion.
 const w=session.world,oldPlayer={...w.player},region=w.region,nav=structuredClone(w.nav);
 w.region='home';w.nav={mode:'moored',version:1,dock:'home'};materials(w);
 let found:{trial:g.State,id:string}|undefined;
 outer:for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){
  const trial=structuredClone(w),p={x:w.spawn.x+dx,z:w.spawn.z+dz};stand(trial,{x:p.x,z:p.z-2});
  if(!nearbyBench(trial,p)||!g.canPlace(trial,'fenetre',p,0).ok)continue;
  assert.ok(g.place(trial,'fenetre',p,0).ok);const id=trial.buildings.at(-1)!.id;
  found={trial,id};break outer;
 }
 assert.ok(found,'fixture: legal native Rivage purchase on archived seed');
 const {trial,id}=found;upgrade(trial,id);toggle(trial,id,CLOSE);
 trial.region=region;trial.nav=nav;trial.player=oldPlayer;
 const composite={...session,world:trial};
 return {historical,raw:saveClochesSession(composite),id};
}
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)
test('II : carnet annexe v'+version+' strict, capacité additive et vraie II achetée avant archivage',()=>{
 const {historical,raw,id}=historicalII(file),j=JSON.parse(raw);
 assert.equal(j.version,version);assert.equal(j.cloches.prior,6);checkTokens(raw,id);
 assert.deepEqual({...j.cloches,prior:JSON.parse(historical).cloches.prior},JSON.parse(historical).cloches);
 assert.equal(futureClochesSession(raw),false);const resumed=readClochesSession(raw);assert.ok(resumed);
 assert.equal(owner(resumed.world,id).windowShutters,'closed');assert.equal(saveClochesSession(resumed),raw);
 if(version===9)malformed(raw,j=>j.cloches.ferrage.walls.push(id));
 proofFile('v'+version+'-ii.json',raw);proofFile('v'+version+'-old.json',historical);
});

test('II : refuge et vraie voile toit/treuil restent indépendants de la fermeture des volets',()=>{
 const s=g.newWorld(42),h=s.shelter;materials(s);s.axe=true;s.t=550;
 // Exact paid I refuge side from qualified construction-window-wall-carnet.
 stand(s,{x:h.x,z:h.z+3});assert.ok(g.place(s,'etabli',{x:h.x+2.7,z:h.z+3.1},0).ok);
 const p={x:h.x-1.65,z:h.z+.3},a=Math.PI/2;assert.ok(g.place(s,'fenetre',p,a).ok);
 const id=s.buildings.at(-1)!.id;stand(s,{x:h.x,z:h.z+2.4});
 // A second bench must not obstruct the known native hearth or opening.
 let found:g.State|undefined;
 for(const dx of [-2.8,-2.4,2.4,2.8])for(const dz of [-1,-.5,.5,1]){
  const test=structuredClone(s),q={x:p.x+dx,z:p.z+dz};
  if(g.dist(q,p)>3.5||g.dist(q,test.player)>3.5||!g.canPlace(test,'etabli',q,0).ok)continue;
  assert.ok(g.place(test,'etabli',q,0).ok);
  const control=structuredClone(test);if(!g.place(control,'feu',h,0).ok)continue;
  found=test;break;
 }
 assert.ok(found,'fixture: native paid upgrade bench preserves native hearth placement');
 const I=structuredClone(found),II=structuredClone(found);upgrade(II,id);const shut=structuredClone(II);toggle(shut,id,CLOSE);
 for(const trial of [I,II,shut]){
  stand(trial,{x:h.x,z:h.z+2.4});
  for(let n=0;n<18;n++)g.step(trial,1/60,{x:0,z:-1});
  assert.equal(g.warmth(trial).covered,true);
  stand(trial,{x:h.x,z:h.z+2.4});assert.ok(g.place(trial,'feu',h,0).ok);
  stand(trial,trial.rack);assert.equal(g.footInteraction(trial).kind,'sailcloth');
 }
 for(const kind of ['toit','treuil'] as const){
  const reference=structuredClone(I),open=structuredClone(II),closed=structuredClone(shut);
  const bag={...closed.bag},result=g.choose(reference,kind);assert.ok(result.ok,result.why);
  for(const trial of [open,closed]){
   assert.deepEqual(g.choose(trial,kind),result);assert.deepEqual(trial.bag,bag);
   assert.equal(g.objective(trial),g.objective(reference));
   assert.deepEqual(g.sailRoofPreparation(trial),g.sailRoofPreparation(reference));
   assert.equal(g.firstNightPreparation(trial),g.firstNightPreparation(reference));
   assert.equal(trial.cargo,reference.cargo);
   if(kind==='toit'){assert.equal(trial.sailCarried,true);const saved={...trial.player};Object.assign(trial.player,trial.shelter);assert.ok(g.installSail(trial).ok);Object.assign(trial.player,saved);}
  }
 }
});
test('II : vrai casier porté, une fenêtre latérale acquise reste non franchissable, dernière approche préservée',()=>{
 const s=g.newWorld(42),p={x:-21,z:6.5};materials(s);s.atelier={...g.stock(s),bench2:true};
 stand(s,{x:p.x+2.4,z:p.z+2.4});
 assert.ok(g.place(s,'caillebotis',p,0).ok);
 assert.ok(g.place(s,'casier',p,0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 assert.ok(g.transferCrate(s,'pose-2','bois','deposit').ok);
 // Same generated casier geometry. Select whichever side admits a real
 // mixed window/wall enclosure (I has stricter corner overlap than mur/mur).
 const east={x:p.x+1.3,z:p.z};let found:{s:g.State,id:string,actor:g.P}|undefined;
 outer:for(const side of [0,1,2])for(const d1 of [1.3,1.4,1.5,1.6,1.7,1.8])for(const d2 of [1.3,1.4,1.5,1.6,1.7,1.8])for(const d3 of [1.3,1.4,1.5,1.6,1.7,1.8]){
  const trial=structuredClone(s),walls=[{x:p.x,z:p.z+d1,a:0},{x:p.x,z:p.z-d2,a:0},{x:p.x-d3,z:p.z,a:Math.PI/2}];
  const first=walls[side],others=walls.filter((_,i)=>i!==side);
  if(others.some(other=>!g.place(trial,'mur',other,other.a).ok))continue;
  const actor=side===0?{x:p.x+1.8,z:p.z+2.6}:side===1?{x:p.x+1.8,z:p.z-2.6}:{x:p.x-2.6,z:p.z+1.8};
  stand(trial,actor);
  if(!nearbyBench(trial,first)||!g.place(trial,'fenetre',first,first.a).ok)continue;
  const id=trial.buildings.at(-1)!.id,control=structuredClone(trial);
  stand(control,{x:p.x+2.4,z:p.z+2.4});
  if(g.canPlace(control,'mur',east,Math.PI/2).why!=='Laisse un accès praticable au casier.')continue;
  stand(control,{x:p.x+2,z:p.z});if(!g.withdrawCrate(control,'pose-2').ok)continue;
  found={s:trial,id,actor};break outer;
 }
 assert.ok(found,'fixture: actual legal mixed wall/window preserves one approach and rejects closure');
 const {s:arranged,id,actor}=found;upgrade(arranged,id);
 for(const mode of [OPEN,CLOSE] as const){
  const trial=structuredClone(arranged);stand(trial,actor);if(mode===CLOSE)toggle(trial,id,CLOSE);
  stand(trial,{x:p.x+2.4,z:p.z+2.4});const bytes=g.serialize(trial);
  assert.deepEqual(g.canPlace(trial,'mur',east,Math.PI/2),{ok:false,why:'Laisse un accès praticable au casier.'});
  assert.equal(g.place(trial,'mur',east,Math.PI/2).ok,false);assert.equal(g.serialize(trial),bytes);
  stand(trial,{x:p.x+2,z:p.z});assert.ok(g.withdrawCrate(trial,'pose-2').ok);
 }
});
test('II : le Goulet reste accessible, vrai Rembarquer avant/après fermeture sans ajout de commande mission',()=>{
 const s=arriverAuGoulet();materials(s);const dock=s.chart.docks.shoal.land;
 // Seek a legal paid window near the native landing, outside exclusion; do not guess a safe coordinate.
 let found:{trial:g.State,id:string}|undefined;
 outer:for(let dx=-6;dx<=6;dx+=.5)for(let dz=-6;dz<=6;dz+=.5){
  const trial=structuredClone(s),p={x:dock.x+dx,z:dock.z+dz};
  if(g.dist(p,dock)<3.36||g.dist(p,dock)>6)continue;
  stand(trial,{x:p.x,z:p.z+1.9});
  if(!nearbyBench(trial,p)||!g.canPlace(trial,'fenetre',p,0).ok)continue;
  assert.ok(g.place(trial,'fenetre',p,0).ok);
  const id=trial.buildings.at(-1)!.id;
  const probe=structuredClone(trial);stand(probe,dock);
  if(g.footInteraction(probe).label!=='Rembarquer')continue;
  const depart=g.act(probe);if(depart==='voile'||!depart.ok||!g.atSea(probe))continue;
  found={trial,id};break outer;
 }
 assert.ok(found,'fixture: paid window and actual alternative landing still usable');
 const {trial,id}=found,I=structuredClone(trial);upgrade(trial,id);
 const open=structuredClone(trial),closed=structuredClone(trial);toggle(closed,id,CLOSE);
 for(const item of [I,open,closed]){
  stand(item,dock);assert.equal(g.footInteraction(item).label,'Rembarquer');
  const depart=g.act(item);assert.ok(depart!=='voile'&&depart.ok);assert.ok(g.atSea(item));
  if(item!==I){const bytes=g.serialize(item);assert.equal(actII(item,id,OPEN).ok,false);assert.equal(actII(item,id,CLOSE).ok,false);assert.equal(g.serialize(item),bytes);}
 }
});

test('II : seuil incidence natif 0,58, vrais murs payés des deux côtés de la limite angulaire',()=>{
 const threshold=Math.acos(.58),sites=[-1,1].flatMap(sign=>[
  {blocked:false,site:windSite(650,false,sign*(threshold-.02))},
  {blocked:true,site:windSite(650,true,sign*(threshold+.02))}
 ]);
 // Resolve ALL four positive/negative native control fixtures before future upgrade.
 for(const {blocked,site:{none,mur,I,id}} of sites){
  assert.equal(g.shoalWindShelter(none),null);
  assert.equal(g.shoalWindShelter(mur),blocked?null:'mur');
  assert.equal(g.shoalWindShelter(I),null);
  upgrade(I,id);toggle(I,id,CLOSE);
  assert.equal(g.shoalWindShelter(I),g.shoalWindShelter(mur));
 }
});
test('II : relief existant et vrai feu/toit prioritaires, fermé ne fabrique pas un abri',()=>{
 const {none,mur,I,id}=windSite(650);
 // Derive a real fire+roof fixture near player on generated terrain before any II action.
 let sheltered:g.State|undefined;
 outer:for(const dx of [-1.6,-1,.8,1.6])for(const dz of [.8,1.3,1.8]){
  const trial=structuredClone(I),p={x:trial.player.x+dx,z:trial.player.z+dz};
  if(!g.canPlace(trial,'feu',p,0).ok||!g.place(trial,'feu',p,0).ok)continue;
  if(!g.canPlace(trial,'toit',p,0).ok||!g.place(trial,'toit',p,0).ok)continue;
  if(g.warmth(trial).fire&&g.warmth(trial).covered){sheltered=trial;break outer;}
 }
 assert.ok(sheltered,'fixture: real paid fire and roof on generated Goulet');
 const relief=structuredClone(none);stand(relief,relief.shoal.lee);
 assert.equal(g.shoalWindShelter(relief),'relief');assert.equal(g.shoalWindShelter(mur),'mur');
 assert.deepEqual(g.warmth(sheltered),{covered:true,fire:true});
 assert.equal(g.shoalWindShelter(sheltered),null);
 upgrade(sheltered,id);toggle(sheltered,id,CLOSE);
 assert.deepEqual(g.warmth(sheltered),{covered:true,fire:true});assert.equal(g.shoalWindShelter(sheltered),null);
 // Route to actual relief with same owned II; geometry not changed.
 stand(sheltered,sheltered.shoal.lee);
 assert.equal(g.shoalWindShelter(sheltered),g.warmth(sheltered).covered||g.warmth(sheltered).fire?null:'relief');
});

test('II LAB : garde modèle temporaire, I jouable mais II jamais reprise avec un modèle I',()=>{
 const {s,id}=windowCamp(),old=g.serialize(s);upgrade(s,id);const openKey=windowMountKey(s);toggle(s,id,CLOSE);
 const raw=g.serialize(s),closedKey=windowMountKey(s);assert.notEqual(closedKey,openKey);
 assert.equal(windowAssetBarrier(s,true,closedKey,false),true);
 assert.equal(windowAssetBarrier(s,true,closedKey,true),true);
 const I=g.restore(old)!;assert.equal(windowAssetBarrier(I,true,windowMountKey(I),false),false);
 const key='duskvarn-v1-1';
 for(const [primary,backup] of [[raw,old],[old,raw]]){
  const mem=new Map([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null}});
  try{
   for(const options of [{},{guardedEntry:true,modelReady:true}]){
    const entry=readCarnet('1',true,options);assert.equal(entry.future,true);assert.equal(entry.state,null);assert.equal(entry.session,null);assert.equal(entry.selectedRaw,null);
    assert.equal(entry.canRotate(old),false);assert.equal(entry.canRotate(raw),false);
    assert.equal(mem.get(key),primary);assert.equal(mem.get(key+'-backup'),backup);
   }
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});
test('II : retrait dernière II laisse la capacité I si une autre fenêtre payée existe',()=>{
 const {s,id,p}=windowCamp();let second:g.Building|undefined;
 outer:for(let x=-3;x<=3;x+=.5)for(let z=-3;z<=3;z+=.5){
  const q={x:p.x+x,z:p.z+z};
  if(g.dist(p,q)<2||!g.canPlace(s,'fenetre',q,0).ok)continue;
  assert.ok(g.place(s,'fenetre',q,0).ok);second=s.buildings.at(-1)!;break outer;
 }
 assert.ok(second,'native second I paid separately');upgrade(s,id);assert.ok(g.manage(s,id,'remove').ok);
 const raw=g.serialize(s);assert.deepEqual(JSON.parse(raw).requires,[CAP_I]);assert.ok(g.restore(raw));
 assert.equal(owner(s,second.id).windowShutters,undefined);
});

test('II : modèle I absent, II seul authentique avec clé exacte ou dormant, aucune substitution',()=>{
 const {s,id}=windowCamp();upgrade(s,id);toggle(s,id,CLOSE);
 const raw=g.serialize(s),key=windowMountKey(s);
 assert.deepEqual(JSON.parse(raw).requires,[CAP_I,CAP_II]);
 assert.equal(windowAssetBarrier(s,false,key,false,true),false);
 assert.equal(windowAssetBarrier(s,false,undefined,false,true),true);
 assert.equal(windowAssetBarrier(s,false,key,false,false),true);
 assert.equal(windowAssetBarrier(s,false,undefined,true,true),false);
 assert.equal(windowAssetBarrier(s,true,undefined,true,false),true);
 assert.equal(g.serialize(s),raw);
});

test('II : lecteur intégré II seul indépendant, deux copies et lecteur historique conservés',()=>{
 const {s,id}=windowCamp(),rawI=g.serialize(s);upgrade(s,id);const rawII=g.serialize(s);
 const key='duskvarn-v1-1',options={guardedEntry:true,modelReady:false,shuttersReady:true};
 for(const [primary,backup,selected] of [[rawII,rawII,rawII],['{"broken":true}',rawII,rawII],[rawII,null,rawII]] as const){
  const mem=new Map<string,string|null>([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null}});
  try{
   const integrated=readCarnet('1',true,options);assert.equal(integrated.future,false);assert.equal(integrated.windowModelBlocked,false);
   assert.equal(integrated.selectedRaw,selected);assert.equal(integrated.canRotate(rawII),true);assert.equal(integrated.canRotate(rawI),false);
   for(const reader of [{},{guardedEntry:true,modelReady:true,shuttersReady:false}]){
    const old=readCarnet('1',true,reader);assert.equal(old.future,true);assert.equal(old.selectedRaw,null);assert.equal(old.canRotate(rawII),false);
   }
   assert.equal(mem.get(key),primary);assert.equal(mem.get(key+'-backup'),backup);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});

test('II : vraie I dans une copie ou dans le monde, futur et malformé restent protégés',()=>{
 const {s,id,p}=windowCamp(),rawI=g.serialize(s);upgrade(s,id);const rawII=g.serialize(s);
 let second:g.Building|undefined;
 outer:for(let x=-3;x<=3;x+=.5)for(let z=-3;z<=3;z+=.5){
  const q={x:p.x+x,z:p.z+z};
  if(g.dist(p,q)<2||!g.canPlace(s,'fenetre',q,0).ok)continue;
  assert.ok(g.place(s,'fenetre',q,0).ok);second=s.buildings.at(-1)!;break outer;
 }
 assert.ok(second);const mixed=g.serialize(s),mount=windowMountKey(s);
 assert.equal(windowAssetBarrier(s,false,mount,false,true),true);
 assert.equal(windowAssetBarrier(s,true,mount,false,true),false);
 const malformed=JSON.stringify({...JSON.parse(rawII),buildings:null});
 const future=JSON.stringify({...JSON.parse(rawII),requires:[CAP_I,CAP_II,'unknown.future.v1']});
 const key='duskvarn-v1-1',options={guardedEntry:true,modelReady:false,shuttersReady:true};
 for(const [primary,backup] of [[rawII,rawI],[rawI,rawII],[mixed,rawII],[rawII,mixed],[rawII,malformed],[future,rawII]]){
  const mem=new Map([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null}});
  try{
   const entry=readCarnet('1',true,options);assert.equal(entry.future,true);assert.equal(entry.selectedRaw,null);assert.equal(entry.canRotate(rawII),false);
   assert.equal(mem.get(key),primary);assert.equal(mem.get(key+'-backup'),backup);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});

function screenedParoi(kind:'fenetre'|'mur',upgradeFirst=false){
 const s=g.newWorld(118);stand(s,{x:-9,z:19.8});materials(s);s.axe=true;
 assert.ok(g.place(s,'etabli',{x:-11,z:19.5},0).ok);
 assert.ok(g.place(s,kind,{x:-9,z:kind==='mur'?16.7:17},0).ok);
 const b=s.buildings.at(-1)!;
 if(upgradeFirst)upgrade(s,b.id);
 assert.ok(g.place(s,'mur',{x:-9,z:18.5},0).ok);const wall=s.buildings.at(-1)!;
 for(let i=0;i<60;i++)g.step(s,1/60,{x:0,z:-1});
 assert.ok(s.player.z>19&&g.dist(s.player,b)<3.5);
 return {s,b,wall};
}
test('fenêtre I réellement derrière mur distinct : amélioration refusée sans débit puis possible après accès',()=>{
 const {s,b,wall}=screenedParoi('fenetre');const raw=g.serialize(s);
 assert.match(g.windowShuttersUpgradeBlocker(s,b.id)??'',/paroi/);
 unchanged(s,b.id,UPGRADE);assert.equal(g.serialize(s),raw);
 assert.ok(g.manage(s,wall.id,'remove').ok);upgrade(s,b.id);
 assert.equal(g.serialize(g.restore(g.serialize(s))!),g.serialize(s));
});
test('fenêtre II derrière mur distinct : volets ne se manipulent plus à travers, aucun coût ni changement',()=>{
 const {s,b,wall}=screenedParoi('fenetre',true);const raw=g.serialize(s);
 unchanged(s,b.id,CLOSE);assert.equal(g.serialize(s),raw);assert.equal(b.windowShutters,'open');
 assert.ok(g.manage(s,wall.id,'remove').ok);toggle(s,b.id,CLOSE);toggle(s,b.id,OPEN);
 assert.equal(g.serialize(g.restore(g.serialize(s))!),g.serialize(s));
});
test('mur derrière mur distinct : renfort payé refusé à travers, propriétaire exact après accès',()=>{
 const {s,b,wall}=screenedParoi('mur');const raw=g.serialize(s);
 assert.match(g.wallBraceBlocker(s,b.id)??'',/paroi/);
 const result=g.manage(s,b.id,'brace');assert.equal(result.ok,false,result.why);assert.equal(g.serialize(s),raw);
 assert.ok(g.manage(s,wall.id,'remove').ok);const stockBefore={...g.stock(s)};assert.ok(g.manage(s,b.id,'brace').ok);
 assert.equal(b.braced,true);assert.deepEqual(g.stock(s),{...stockBefore,planche:stockBefore.planche-2,corde:stockBefore.corde-1});
 assert.equal(g.serialize(g.restore(g.serialize(s))!),g.serialize(s));
});
