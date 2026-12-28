import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as w from '../src/world.ts';
import type {State} from '../src/world.ts';
import {planSelectedResourceGather} from '../src/resource-gather.ts';
import {marcher} from './premiere-nuit-fixture.ts';

// Real paid tools and deposits selected by the native reach code. No new action or arbitrary node writer.
function paid(seed:number,rank:'none'|'base'|'I'|'II'){
 const s=w.newWorld(seed);s.bag={bois:80,pierre:50,fibre:50,baies:0};
 if(rank!=='none'){
  assert.ok(w.place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok);
  const pay=(id:string)=>assert.ok(w.assemble(s,id).ok,id);
  pay('axe');if(rank==='I'||rank==='II'){for(let i=0;i<12;i++)pay('planche');for(let i=0;i<10;i++)pay('corde');pay('bench2');pay('lame');}
  if(rank==='II'){pay('axe2');pay('pic');pay('pick2');}
 }
 s.t=1100;s.dawn=true;s.visits.ruins=true;return s;
}
const effort=(s:State)=>(w.resourceCycleInfo(s) as (ReturnType<typeof w.resourceCycleInfo>&{staminaCost?:number|null}))?.staminaCost;
for(const seed of [42,233])test('T7a real selected deposit predicts exactly the paid tool effort and quantity '+seed,()=>{
 for(const rank of ['none','base','I','II'] as const){
  const s=paid(seed,rank);const n=s.nodes.find(n=>n.id==='wild-7')!;
  Object.assign(s.player,{x:n.x,z:n.z,stamina:100});assert.equal(w.reach(s),n);assert.equal(w.footInteraction(s).kind,'gather');
  const before=w.serialize(s),native=planSelectedResourceGather(s,n);assert.ok('n' in native);
  const info=w.resourceCycleInfo(s),hint=w.resourceCycleHud(s,w.footInteraction(s).hint,true);
  assert.equal(info?.amount,native.amount);assert.equal(effort(s),native.staminaCost);
  assert.ok(hint.includes(`+${native.amount}/geste · −${native.staminaCost} de souffle`));
  assert.equal(w.serialize(s),before);const start=s.bag.bois;const oldStamina=s.player.stamina;
  assert.ok(w.gather(s).ok);assert.equal(s.bag.bois-start,native.amount);assert.equal(oldStamina-s.player.stamina,native.staminaCost);
  assert.equal(native.staminaCost,rank==='none'?4:rank==='base'?7:rank==='I'?6:5);
  s.player.stamina=0;assert.equal(effort(s),null);const low=w.serialize(s);assert.equal(w.gather(s).ok,false);assert.equal(w.serialize(s),low);
  s.player.stamina=100;s.bag.bois=1_000_000;assert.equal(effort(s),null);const full=w.serialize(s);assert.equal(w.gather(s).ok,false);assert.equal(w.serialize(s),full);
 }
});

const raw:Record<string,string>=JSON.parse(readFileSync(new URL('./fixtures/premier-poisson-etats.json',import.meta.url),'utf8'));
type FishPreview={why:string;gain:null|{health:number;stamina:number;mealSeconds:number};text:string};
const fishPreview=(s:State)=>(w as unknown as {carreletFishPreview?:(s:State)=>FishPreview}).carreletFishPreview?.(s)??null;
test('T7c native fish actual clipped gains, refresh not stacked, no phantom PV or effort',()=>{
 for(const [hp,stamina,meal,healthGain,staminaGain,mealSeconds] of [[100,40,0,0,22,55],[90,100,0,10,0,55],[100,100,0,0,0,55],[90,100,55,10,0,0],[100,100,55,0,0,0]]){
  const s=w.restore(raw.sainFoyer)!;assert.equal(w.warmth(s).fire,true);assert.ok(s.carrelet?.caught);
  // Controlled vital boundary of the same authentic native fish, not awarded fish or healing.
  Object.assign(s.player,{hp,stamina});s.meal=meal;
  const before=w.serialize(s),preview=fishPreview(s);assert.equal(w.serialize(s),before);assert.ok(preview);
  if(!healthGain&&!staminaGain&&!mealSeconds){assert.equal(preview.why,'Déjà rassasié et en forme');assert.equal(preview.gain,null);assert.equal(w.eatCarreletFish(s).ok,false);assert.equal(w.serialize(s),before);continue;}
  assert.equal(preview.why,'');assert.deepEqual(preview.gain,{health:healthGain,stamina:staminaGain,mealSeconds});
  assert.equal(preview.text.includes('+'+healthGain+' vie'),healthGain>0);assert.equal(preview.text.includes('+'+staminaGain+' souffle'),staminaGain>0);
  assert.equal(preview.text.includes('55 s'),mealSeconds>0);const result=w.eatCarreletFish(s);assert.ok(result.ok);
  assert.equal(s.player.hp-hp,healthGain);assert.equal(s.player.stamina-stamina,staminaGain);assert.equal(s.meal,55);assert.equal(s.carrelet?.caught,false);
  assert.equal(result.why,'Poisson braisé · '+preview.text+'.');assert.deepEqual(s.bag,w.restore(before)!.bag);
 }
});
test('T7c native cold roof not a hearth, fish refused, berry remains an alternative',()=>{
 const s=w.restore(raw.blesseSansFoyer)!;assert.equal(w.warmth(s).fire,false);assert.ok(s.carrelet?.caught);
 const before=w.serialize(s);const preview=fishPreview(s);assert.equal(preview?.why,'Foyer allumé requis');assert.equal(preview?.gain,null);assert.equal(w.serialize(s),before);
 assert.equal(w.eatCarreletFish(s).ok,false);assert.equal(w.serialize(s),before);
 // Same authentic camp visit: take the alternative by real movement and gather.
 const camp=w.restore(raw.sainFoyer)!,n=w.nodesOn(camp,camp.region).filter(n=>n.kind==='baies'&&n.left>0).sort((a,b)=>w.dist(a,camp.player)-w.dist(b,camp.player))[0];
 assert.ok(n);marcher(camp,n,2.1);assert.equal(w.reach(camp),n);assert.ok(w.gather(camp).ok);assert.ok(camp.bag.baies>0);
 const hp=camp.player.hp,stamina=camp.player.stamina;assert.ok(w.eat(camp).ok);assert.equal(camp.player.hp,hp);assert.equal(camp.player.stamina,Math.min(100,stamina+22));assert.equal(camp.meal,55);assert.equal(camp.carrelet?.caught,true);
});
test('T7c actual bank crosses approach -> pass -> away -> return without invented action',()=>{
 const s=w.restore(raw.banc)!;assert.equal(w.worldCarreletStatus(s)?.net.school,'sur-filet');
 assert.ok(w.useCarrelet(s,'raise-net').ok);assert.ok(w.releaseCarreletFish(s).ok);assert.ok(w.useCarrelet(s,'lower-net').ok);
 const phases:string[]=[];let previous='';for(let i=0;i<1200;i++){const phase=w.worldCarreletStatus(s)?.net.school??'';if(previous!==phase){phases.push(phase);previous=phase;}w.stepOffshoreClock(s,1/60);}
 // The actual clock uses netPeriod wrap; no arbitrary reset needed and no caught fish until real raise.
 assert.ok(phases.join(',').startsWith('approche,sur-filet,éloigné,approche'));assert.equal(s.carrelet?.caught,false);
});

test('T7b exact local mature paid lot blocked by capacity, not a remote promise; unchanged receipt',()=>{
 const s=w.restore(readFileSync(new URL('./fixtures/lot-retirable-stock-3014.v1.json',import.meta.url),'utf8'))!;
 const saw=s.buildings.find(b=>b.kind==='scierie')!,garden=s.buildings.find(b=>b.kind==='jardin')!;
 assert.ok(w.manage(s,garden.id,'collect').ok);assert.equal(w.stock(s).planche,97);assert.equal(w.production(saw,s.t)?.remaining,0);
 const foot=w.footInteraction(s);assert.ok(foot.kind==='production'&&!foot.canCollect&&foot.building===saw);
 const hud=w.resourceCycleHud;
 const before=w.serialize(s);assert.equal(hud(s,foot.hint,true),'3 planches prêtes · place insuffisante dans le stock');
 assert.equal(hud(s,foot.hint,false),foot.hint);assert.equal(hud(s,'Fend-Sel en attaque',true),'Fend-Sel en attaque');assert.equal(w.serialize(s),before);
 assert.deepEqual(w.act(s),{ok:false,why:'Utilise des planches pour libérer de la place.'});assert.equal(w.serialize(s),before);
 assert.ok(w.manage(s,garden.id,'improve').ok);assert.equal(w.stock(s).planche,95);
 const ready=w.footInteraction(s);assert.ok(ready.kind==='production'&&ready.canCollect);
 assert.equal(hud(s,ready.hint,true),ready.hint);assert.deepEqual(w.act(s),{ok:true,why:'Récolte · +3 planches'});assert.equal(w.stock(s).planche,98);
 const after=w.serialize(s);assert.equal(hud(s,foot.hint,true),foot.hint);assert.equal(w.serialize(s),after);
});

test('T7d A6 prospective paid obstruction and A7 return share the exact renewable state rule',()=>{
 const s=paid(42,'II'),n=s.nodes.find(n=>n.id==='wild-7')!;Object.assign(s.player,{x:n.x,z:n.z,stamina:100});
 while(n.left){s.player.stamina=100;assert.ok(w.gather(s).ok);}assert.ok(n.regrowAt);
 const p={x:6.3168911703728154,z:45.66996490391555},q={x:7.3610850254453855,z:45.22125716327845};Object.assign(s.player,p);
 const before=w.serialize(s),control=w.restore(before)!;const preview=w.inspectConstruction(s,'feu',q,0);
 assert.ok(preview.result.ok);assert.ok(preview.regrowth.some(x=>x.id===n.id));assert.equal(w.serialize(s),before);
 assert.ok(w.place(s,'feu',q,0).ok);const fire=s.buildings.find(b=>b.kind==='feu')!;
 // Tick overdue on the same recorded deadline and persist/reopen the real paid obstacle.
 const due=n.regrowAt!+1;while(s.t<due)w.stepOffshoreClock(s,Math.min(.25,due-s.t));while(control.t<due)w.stepOffshoreClock(control,Math.min(.25,due-control.t));
 assert.equal(control.nodes.find(x=>x.id===n.id)!.left,n.max);assert.equal(n.left,0);
 const blocked=w.restore(w.serialize(s))!;
 assert.equal(w.resourceCycleInfo(blocked)?.blockedBy,'building');assert.equal(w.resourceCycleInfo(blocked)?.staminaCost,null);
 const rawBlocked=w.serialize(blocked);assert.equal(w.resourceCycleHud(blocked,w.footInteraction(blocked).hint,true),'Bois · ouvrage bloque la repousse');assert.equal(w.serialize(blocked),rawBlocked);
 assert.ok(w.manage(blocked,fire.id,'remove').ok);for(let i=0;i<5;i++)w.stepOffshoreClock(blocked,.25);
 assert.equal(blocked.nodes.find(x=>x.id===n.id)!.left,n.max);assert.equal(w.resourceCycleInfo(blocked)?.staminaCost,5);
});

test('T7c small continuous vital change and partially elapsed meal do not advertise +0 or stack durations',()=>{
 const s=w.restore(raw.sainFoyer)!;Object.assign(s.player,{hp:99.98,stamina:92.25});s.meal=17;
 const preview=fishPreview(s)!;assert.ok(preview.gain);assert.ok(Math.abs(preview.gain.health-.02)<1e-9);assert.equal(preview.gain.stamina,7.75);assert.equal(preview.gain.mealSeconds,55);
 assert.match(preview.text,/moins de 0,1 vie/);assert.match(preview.text,/≈\+7,8 souffle/);assert.match(preview.text,/portée à 55 s/);assert.doesNotMatch(preview.text,/\+0 vie|72 s/);
 const result=w.eatCarreletFish(s);assert.equal(result.why,'Poisson braisé · '+preview.text+'.');assert.equal(s.player.hp,100);assert.equal(s.player.stamina,100);assert.equal(s.meal,55);
});

test('T7a AR08 predicts only the actual gestures needed for the currently selected deposit and capacity',()=>{
 const getCount=(s:State)=>(w.resourceCycleInfo(s) as ReturnType<typeof w.resourceCycleInfo>&{gesturesToExhaust?:number|null})?.gesturesToExhaust;
 for(const [id,baseCount,iiCount] of [['wild-7',3,2],['wild-38',2,2]] as const)for(const [tier,count] of [['base',baseCount],['II',iiCount]] as const){
  const s=paid(42,tier),n=s.nodes.find(n=>n.id===id)!;Object.assign(s.player,{x:n.x,z:n.z,stamina:100});assert.equal(w.reach(s),n);
  const before=w.serialize(s),info=w.resourceCycleInfo(s);assert.equal(getCount(s),count);assert.ok(info?.label.includes(count+' gestes'));assert.equal(w.serialize(s),before);
  const one=w.restore(before)!;one.bag.bois=1_000_000-info!.amount!;assert.equal(w.resourceCycleInfo(one)?.amount,info!.amount);assert.equal(getCount(one),null);
  let actual=0;while(n.left){assert.ok(w.gather(s).ok);actual++;}assert.equal(actual,count);assert.equal(getCount(s),null);
 }
});
