import test from 'node:test';
import assert from 'node:assert/strict';
import {combeJourney} from './massif-combe-journey-fixture.ts';
import {walkMassif} from './massif-recovery-fixture.ts';
import {massifBaseSite,presentationMassif,stepMassifSession,readMassifSession,saveMassifSession,type MassifSession} from '../src/massif.ts';
import {combeGeometry,combeNodes,reachCombe} from '../src/massif-combe.ts';
import {placeMassifCamp,removeMassifCamp} from '../src/massif-camp.ts';
import {enableHeatStone,extractHeatStone,beginHeatCharge,heatStonePresentation,HEAT_STONE_CAP} from '../src/massif-pierre.ts';
const idle={steer:0,throttle:0};
for(const seed of [42,317])test('LAB pierre: actual mining and charge '+seed,()=>{
 const j=combeJourney(seed,false),raw=j.quai,s=readMassifSession(raw)!;assert.equal(saveMassifSession(s),raw);
 assert.equal(extractHeatStone(s).ok,false);assert.ok(enableHeatStone(s).ok);assert.equal(enableHeatStone(s).ok,false);
 const encoded=saveMassifSession(s);assert.equal(JSON.parse(encoded).version,106);
 assert.equal(saveMassifSession(readMassifSession(encoded)!),encoded);
 const f=massifBaseSite(s),g=combeGeometry(f),n=combeNodes(s).find(n=>n.kind==='pierre')!;
 assert.equal(extractHeatStone(s).ok,false);assert.equal(heatStonePresentation(s)?.source?.id,n.id);
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0]])walkMassif(s,q);
 assert.ok(placeMassifCamp(s,'toit',g.camp,0).ok);assert.ok(placeMassifCamp(s,'feu',g.camp).ok);
 // Actual west-side approach to existing stone: no foot mutations.
 for(const q of [{x:g.center.x-3.5,z:g.center.z+8},{x:n.x-1.8,z:n.z+.2}])walkMassif(s,q,.05);
 assert.equal(reachCombe(s)?.id,n.id);
 const before={left:n.left,bag:s.core.world.bag.pierre,stamina:s.core.world.player.stamina};
 assert.ok(extractHeatStone(s).ok);assert.equal(extractHeatStone(s).ok,false);
 assert.equal(n.left,before.left-3);assert.equal(s.core.world.bag.pierre,before.bag+2);
 assert.equal(s.core.world.player.stamina,before.stamina-4);
 assert.equal(heatStonePresentation(s)?.source,null);assert.equal(s.heatStone?.kind,'carried');
 // No charge while moving or by cold source. Move outside first, begin must fail.
 assert.equal(s.heatStone?.kind==='carried'&&s.heatStone.heat,0);
 for(const q of [{x:g.center.x-3.5,z:g.center.z+8},{x:g.camp.x,z:g.camp.z+6}])walkMassif(s,q,.05);
 assert.equal(beginHeatCharge(s).ok,false);
 walkMassif(s,g.approaches[0],.05);
 assert.ok(presentationMassif(s)?.exposure.fire);assert.ok(beginHeatCharge(s).ok);
 const t=s.core.world.t,chargeBefore=s.core.world.player.temp;
 for(let i=0;i<12;i++)stepMassifSession(s,.25,idle);
 assert.ok(s.heatStone?.kind==='carried'&&Math.abs(s.heatStone.heat-HEAT_STONE_CAP)<1e-12);
 assert.ok(Math.abs(s.core.world.t-t-3)<1e-6);
 assert.ok(s.core.world.player.temp<=Math.min(100,chargeBefore+42));
 const charged=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(charged)!),charged);
 const invalid=JSON.parse(charged);invalid.heatStone.heat=19;assert.equal(readMassifSession(JSON.stringify(invalid)),null);
 const q=f.west[4];walkMassif(s,{x:g.center.x+4,z:g.center.z+8},.05);walkMassif(s,q);
 assert.ok(s.heatStone?.kind==='carried'&&s.heatStone.heat<HEAT_STONE_CAP&&!s.heatStone.charging);
});
function pathWet(s:MassifSession,seed:number,refuge=false){
 const p=presentationMassif(s)!.player,f=massifBaseSite(s),g=combeGeometry(f),w=s.core.world,start={t:w.t,died:w.died};
 let min=100,minHp=100,distance=0,failed=false;
 const off={x:g.center.x+4,z:g.center.z+8};
 function tick(d:{x:number;z:number}){
  const a=presentationMassif(s)!.player;stepMassifSession(s,1/60,idle,d);const b=presentationMassif(s)!.player;
  min=Math.min(min,w.player.temp);minHp=Math.min(minHp,w.player.hp);
  if(w.died!==start.died)throw Error('death');distance+=Math.hypot(a.x-b.x,a.z-b.z);
 }
 function walk(q:{x:number;z:number}){
  for(let i=0;i<15000;i++){const p=presentationMassif(s)!.player,dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.11)return;tick({x:dx/L,z:dz/L});}
  throw Error('blocked');
 }
 try{
  for(const q of [off,f.west[4],f.west[3],f.west[2],f.west[1],f.west[0],...(seed===317?[f.at(-20,-70),f.at(0,-70),f.at(20,-70),f.east[0]]:[]),...f.east.slice(1),...f.west.slice(4).reverse(),off,{x:p.x,z:p.z}]){
   if(refuge&&q===f.east[2]){const r=f.shelters[1],detour={x:r.approach.x-3,z:r.approach.z+3};walk(detour);walk(r.approach);walk(r.center);while(w.player.temp<99.99)tick({x:0,z:0});walk(r.approach);walk(detour);}
   walk(q);
  }
 }catch(e){if(String(e)!=='Error: death')throw e;failed=true;}
 return {failed,min,minHp,distance,seconds:w.t-start.t,endHp:w.player.hp,endTemp:w.player.temp,died:w.died-start.died};
}
for(const seed of [42,317])test('LAB pierre: utile en circuit pluie sans imposer ni traîneau ni refuge '+seed,()=>{
 const j=combeJourney(seed,false),s=readMassifSession(j.quai)!;assert.ok(enableHeatStone(s).ok);
 const f=massifBaseSite(s),g=combeGeometry(f),n=combeNodes(s).find(n=>n.kind==='pierre')!;
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0]])walkMassif(s,q);
 assert.ok(placeMassifCamp(s,'toit',g.camp,0).ok);assert.ok(placeMassifCamp(s,'feu',g.camp).ok);
 for(const q of [{x:g.center.x-3.5,z:g.center.z+8},{x:n.x-1.8,z:n.z+.2}])walkMassif(s,q,.05);
 assert.ok(extractHeatStone(s).ok);for(const q of [{x:g.center.x-3.5,z:g.center.z+8},g.approaches[0]])walkMassif(s,q,.05);
 while(s.core.world.t<1511)stepMassifSession(s,.25,idle);
 const raw=saveMassifSession(s),a=readMassifSession(raw)!,b=readMassifSession(raw)!,c=readMassifSession(raw)!;
 assert.ok(beginHeatCharge(a).ok);
 for(let i=0;i<12;i++){stepMassifSession(a,.25,idle);stepMassifSession(b,.25,idle);stepMassifSession(c,.25,idle);}
 assert.equal(a.core.world.t,b.core.world.t);assert.equal(a.core.world.player.temp,b.core.world.player.temp);assert.ok(a.heatStone?.kind==='carried'&&Math.abs(a.heatStone.heat-18)<1e-12);
 const warm=pathWet(a,seed),cold=pathWet(b,seed),refuge=pathWet(c,seed,true);
 assert.equal(warm.failed,false);assert.equal(refuge.failed,false);assert.equal(refuge.minHp,100);
 assert.ok(warm.endHp>cold.endHp||cold.failed);assert.ok(warm.seconds<refuge.seconds);
 assert.equal(a.heatStone?.kind==='carried'&&a.heatStone.heat,0);
 if(seed===42)assert.equal(warm.minHp,100);else assert.equal(cold.died,1);
 console.log(JSON.stringify({seed,warm,cold,refuge}));
});
test('LAB pierre: bilan thermique, démontage, mort, aucune recharge cachée',()=>{
 const s=readMassifSession(combeJourney(42,false).work.camp)!;
 // Controlled unit setup (unlike two actual extraction/route tests above).
 s.heatStone={kind:'carried',heat:0,charging:false};s.core.world.player.temp=50;
 const baseline=readMassifSession(saveMassifSession(s))!;
 assert.ok(beginHeatCharge(s).ok);for(let i=0;i<4;i++){stepMassifSession(s,.25,idle);stepMassifSession(baseline,.25,idle);}
 assert.equal(s.heatStone.kind,'carried');assert.ok(Math.abs(s.heatStone.heat-6)<1e-12);
 assert.ok(Math.abs(s.core.world.player.temp+s.heatStone.heat-baseline.core.world.player.temp)<1e-10);
 assert.equal(s.core.world.t,baseline.core.world.t);
 // HP reaches 0 from a native tick (forced initial HP only in this isolated test).
 const dismantled=readMassifSession(saveMassifSession(s))!;assert.ok(removeMassifCamp(dismantled,'feu').ok);assert.ok(dismantled.heatStone?.kind==='carried'&&!dismantled.heatStone.charging);assert.equal(saveMassifSession(readMassifSession(saveMassifSession(dismantled))!),saveMassifSession(dismantled));
 // A cold exposed location reached through the actual unobstructed approach.
 const f=massifBaseSite(s),g=combeGeometry(f);walkMassif(s,{x:g.center.x+4,z:g.center.z+8});walkMassif(s,f.west[4]);
 s.core.world.player.hp=0;const before=s.core.world.died;
 stepMassifSession(s,1/60,idle);assert.equal(s.core.world.died,before+1);assert.equal(s.heatStone.heat,0);assert.equal(s.heatStone.charging,false);
 assert.equal(saveMassifSession(readMassifSession(saveMassifSession(s))!),saveMassifSession(s));
});
