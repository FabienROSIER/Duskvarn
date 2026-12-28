/** A7 preparation only. Exact product493d928. No product import is mutated.
 * Controlled declared starting stocks for comparative tests are NOT campaign
 * progression evidence; all subsequent purchases/actions/time are native. */
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as W from '../../src/world.ts';import {planSelectedResourceGather,regrowDelay} from '../../src/resource-gather.ts';import {marcher,avancer} from '../../tests/premiere-nuit-fixture.ts';
const still={x:0,z:0};const out=(kind:string,rows:unknown)=>console.log(kind+' '+JSON.stringify(rows));
const near=(a:number,b:number)=>Math.abs(a-b)<.000001;
const materials=(s:W.State)=>({bois:s.bag.bois,pierre:s.bag.pierre,fibre:s.bag.fibre,baies:s.bag.baies,planche:W.stock(s).planche,corde:W.stock(s).corde});
function delta(before:ReturnType<typeof materials>,after:ReturnType<typeof materials>){return Object.fromEntries(Object.keys(before).map(k=>[k,before[k as keyof typeof before]-after[k as keyof typeof after]]));}
function toolCamp(seed:number,tier:'hands'|'base'|'I'|'II',kind:'axe'|'pic',campGoal?:W.P){
 const s=W.newWorld(seed);s.bag={bois:80,pierre:50,fibre:50,baies:0};const before=materials(s),started=s.t;if(campGoal)marcher(s,campGoal,.4);const setupWalk=s.t-started,home={...s.player};
 assert.ok(W.place(s,'etabli',{x:home.x-2,z:home.z},0).ok);
 const pay=(r:string)=>{const q=W.assemble(s,r);assert.ok(q.ok,r+': '+q.why);};
 if(tier!=='hands'){
  pay('axe');if(kind==='pic'||tier==='I'||tier==='II'){for(let i=0;i<(tier==='II'?7:1);i++)pay('planche');for(let i=0;i<(tier==='II'?4:1);i++)pay('corde');}
  if(kind==='pic')pay('pic');if(kind==='axe'&&(tier==='I'||tier==='II'))pay('lame');
  if(tier==='II'){pay('bench2');pay(kind==='axe'?'axe2':'pick2');}
 }
 return {s,home,payment:delta(before,materials(s)),setupWalk};
}
const routes=[];
for(const [seed,id,kind] of [[42,'wild-7','axe'],[42,'wild-38','axe'],[42,'wild-0','axe'],[42,'wild-5','pic'],[42,'wild-9','pic'],[29039,'wild-7','axe'],[29039,'wild-14','axe']] as const){
 for(const tier of (kind==='pic'?['hands','base','II']:['hands','base','I','II']) as ('hands'|'base'|'I'|'II')[]){const {s,home,payment}=toolCamp(seed,tier,kind),n=s.nodes.find(n=>n.id===id)!;const start=s.t,initial=n.left,raw=W.serialize(s);let steps=0,effort=0,outbound=0,gatherTime=0,returnTime=0,minStamina=s.player.stamina,reason='';
 try{marcher(s,n,2.1);outbound=s.t-start;while(n.left){assert.equal(W.reach(s),n,'wrong native target');const plan=planSelectedResourceGather(s,n);if(!('n'in plan))throw Error(plan.why);const before=s.player.stamina;const r=W.gather(s);assert.ok(r.ok,r.why);assert.ok(near(before-s.player.stamina,plan.staminaCost));steps++;effort+=plan.staminaCost;minStamina=Math.min(minStamina,s.player.stamina);avancer(s,.15);assert.equal(s.died,0);}gatherTime=s.t-start-outbound;marcher(s,home,.55);returnTime=s.t-start-outbound-gatherTime;assert.equal(s.died,0);}
 catch(e){reason=String(e);}
 routes.push({seed,id,kind,tier,initial,renewal:regrowDelay(n),payment,steps,effort,outbound:+outbound.toFixed(3),gatherTime:+gatherTime.toFixed(3),returnTime:+returnTime.toFixed(3),elapsed:+(s.t-start).toFixed(3),minStamina:+minStamina.toFixed(2),endStamina:+s.player.stamina.toFixed(2),endHp:s.player.hp,endDist:+W.dist(s.player,home).toFixed(2),left:n.left,reason,initialBytes:raw.length});
 }}
out('TOOLS_ACTUAL_ROUTE',routes);
const campComparison=[];for(const tier of ['base','II'] as const)for(const site of ['spawn','near-pin'] as const){try{const {s,home,payment,setupWalk}=toolCamp(42,tier,'axe',site==='near-pin'?{x:1,z:39}:undefined);const n=s.nodes.find(n=>n.id==='wild-7')!,initial=s.t;let effort=0,steps=0;marcher(s,n,2.1);while(n.left){assert.equal(W.reach(s),n);const q=planSelectedResourceGather(s,n);assert.ok('n'in q);assert.ok(W.gather(s).ok);effort+=q.staminaCost;steps++;avancer(s,.15);}marcher(s,home,.55);campComparison.push({tier,site,home:{x:home.x,z:home.z},setupWalk,roundTrip:+(s.t-initial).toFixed(3),effort,steps,payment,endStamina:s.player.stamina,died:s.died,buildingDistance:W.dist(n,s.buildings[0])});}catch(e){campComparison.push({tier,site,error:String(e)});}}out('CAMPS_ACTUAL',campComparison);
function paidProduction(seed:42|118,tier:1|2,covered:boolean,dual:boolean){
 const s=W.newWorld(seed);s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...W.stock(s),bench2:true,planche:20,corde:20};
 const c=seed===42?{x:-21,z:8.5}:{x:-9,z:19.8};Object.assign(s.player,c);const before=materials(s),saws:W.Building[]=[];
 const add=(kind:W.Build,p:W.P,a:number)=>{const r=W.place(s,kind,p,a);assert.ok(r.ok,kind+': '+r.why);return s.buildings.at(-1)!;};
 if(covered){const a=seed===42?{x:-21,z:6.5}:{x:-9,z:17};add('auvent',a,0);saws.push(add('scierie',{x:a.x,z:a.z-.45},0));}else{saws.push(add('scierie',{x:c.x+1.5,z:c.z+.2},3*Math.PI/2));if(dual)saws.push(add('scierie',{x:c.x-1.5,z:c.z+.2},Math.PI/2));}
 if(tier===2)for(const saw of saws)assert.ok(W.manage(s,saw.id,'improve').ok);
 const prep=delta(before,materials(s)),initial=materials(s),start=s.t;
 return {s,saws,prep,initial,start};
}
function study(seed:42|118,tier:1|2,covered:boolean,scenario:'single'|'manual'|'parallel'){
 const {s,saws,prep,initial,start}=paidProduction(seed,tier,covered,scenario==='parallel');const steps:number[]=[];const launch=(b:W.Building)=>{const q=W.previewSawmill(s,b.id,'launch');assert.ok(q.plan,q.why);assert.ok(W.commitSawmill(s,q.plan).ok);steps.push(s.t-start);};for(const saw of saws)launch(saw);
 const rows=[];for(const t of [15,30,45,90]){while(s.t<start+t-1e-8){W.step(s,Math.min(.25,start+t-s.t),still);if(scenario==='manual'&&steps.length===1&&W.production(saws[0],s.t)?.remaining===0){const q=W.previewSawmill(s,saws[0].id,'collect-restart');assert.ok(q.plan,q.why);assert.ok(W.commitSawmill(s,q.plan).ok);steps.push(s.t-start);}}
 const ready=saws.reduce((n,b)=>n+(W.production(b,s.t)?.remaining===0?3:0),0),collected=W.stock(s).planche-initial.planche;
 rows.push({t,ready,collected,total:ready+collected,woodPaid:initial.bois-s.bag.bois,batches:saws.map(b=>({remaining:W.production(b,s.t)?.remaining??null,covered:!!b.batch?.covered})),died:s.died});}
 return {seed,tier,covered,scenario,prep,steps,rows};
}
const productionRows=[];for(const seed of [42,118] as const)for(const tier of [1,2] as const)for(const [covered,scenario] of [[false,'single'],[false,'manual'],[false,'parallel'],[true,'single'],[true,'manual']] as const){try{productionRows.push(study(seed,tier,covered,scenario));}catch(e){productionRows.push({seed,tier,covered,scenario,error:String(e)});}}
out('PRODUCTION_ACTUAL',productionRows);
import {sailRelais} from '../../tests/relais-lots-fixture.ts';
const fishRaw:Record<string,string>=JSON.parse(readFileSync(new URL('../../tests/fixtures/premier-poisson-etats.json',import.meta.url),'utf8'));
const fishVitals=(s:W.State)=>({hp:+s.player.hp.toFixed(2),stamina:+s.player.stamina.toFixed(2),temp:+s.player.temp.toFixed(2),meal:+s.meal.toFixed(2),died:s.died,fish:!!s.carrelet?.caught,bag:{...s.bag}});
const fishRows=[];for(const name of ['sainFoyer','blesseFoyer']){const s=W.restore(fishRaw[name])!;assert.equal(W.serialize(s),fishRaw[name]);const before=fishVitals(s),camp={...s.player},region=s.region,first=W.eatCarreletFish(s);assert.ok(first.ok,first.why);const after=fishVitals(s),snapshot=W.serialize(s);
 for(const choice of ['rest','berry','fish'] as const){const w=W.restore(snapshot)!,t=w.t,stages:unknown[]=[];let error='';try{
 if(choice==='rest'){avancer(w,55);stages.push({label:'55 s au foyer',state:fishVitals(w)});}
 if(choice==='berry'){const n=W.nodesOn(w,w.region).filter(n=>n.kind==='baies'&&n.left>0).sort((a,b)=>W.dist(a,w.player)-W.dist(b,w.player))[0];if(!n)throw Error('Aucune baie active de cette rive');marcher(w,n,2.1);assert.equal(W.reach(w),n);assert.ok(W.gather(w).ok);assert.ok(W.eat(w).ok);stages.push({label:'baie récoltée et mangée',id:n.id,state:fishVitals(w),elapsed:w.t-t});marcher(w,camp,.55);}
 if(choice==='fish'){
  if(w.player.temp<95)while(w.player.temp<95&&w.t-t<20)W.step(w,.25,still);
  stages.push({label:'départ',state:fishVitals(w),elapsed:w.t-t});
  if(region==='home')sailRelais(w,'shoal');assert.equal(w.region,'shoal');const site=W.worldCarreletStatus(w)!.site;
  marcher(w,site.block,2);marcher(w,site.lever,1.6);const lower=W.useCarrelet(w,'lower-net');assert.ok(lower.ok,lower.why);
  const wait=w.t;while(W.worldCarreletStatus(w)?.net.school!=='sur-filet'&&w.t-wait<12)W.step(w,1/60,still);
  assert.equal(W.worldCarreletStatus(w)?.net.school,'sur-filet');const raise=W.useCarrelet(w,'raise-net');assert.ok(raise.ok&&w.carrelet?.caught,raise.why);stages.push({label:'deuxième poisson capturé',wait:+(w.t-wait).toFixed(3),elapsed:w.t-t,state:fishVitals(w)});
  marcher(w,site.block,2);if(region==='home')sailRelais(w,'home');marcher(w,camp,.65);assert.ok(W.warmth(w).fire);const returned=fishVitals(w),r=W.eatCarreletFish(w);stages.push({label:'retour au foyer / consommation',before:returned,result:r,state:fishVitals(w)});
 }
 }catch(e){error=String(e);}fishRows.push({camp:name,region,choice,first:{before,after,result:first.why},elapsed:+(w.t-t).toFixed(3),end:fishVitals(w),stages,error});}}
out('FISH_SECOND_ACTUAL',fishRows);
const edgeFish=[];for(const [hp,stamina,meal] of [[100,40,0],[90,100,0],[100,100,55],[100,100,0],[90,100,55]] as const){const s=W.restore(fishRaw.sainFoyer)!;s.player.hp=hp;s.player.stamina=stamina;s.meal=meal;const before=fishVitals(s),raw=W.serialize(s),reason=W.carreletFishBlocker(s),r=W.eatCarreletFish(s);if(!r.ok)assert.equal(W.serialize(s),raw);edgeFish.push({before,reason,result:r,after:fishVitals(s)});}out('FISH_EDGE',edgeFish);
// True world clock for resource timers; no timer or stock assigned after
// actual harvest. Boundary positions are declared isolated fixtures to
// distinguish strict inequality, not a claim of movement/pathfinding.
const renewalRows=[];for(const id of ['wild-5','wild-9']){const {s}=toolCamp(42,'II','pic'),n=s.nodes.find(n=>n.id===id)!;marcher(s,n,2.1);assert.equal(W.reach(s),n);const raw=W.serialize(s),active=W.resourceCycleInfo(s),plan=planSelectedResourceGather(s,n);assert.equal(W.serialize(s),raw);while(n.left){assert.equal(W.reach(s),n);assert.ok(W.gather(s).ok);avancer(s,.15);}const depleted=W.resourceCycleInfo(s),snapshot=W.serialize(s);const row:any={id,active,plan:'n'in plan?{amount:plan.amount,staminaCost:plan.staminaCost}:plan,depleted,regrowAt:n.regrowAt??null,playerEdges:[],structureEdges:[]};
 const until=(w:W.State,t:number)=>{while(w.t<t-1e-8)W.stepOffshoreClock(w,Math.min(.25,t-w.t));};
 for(const d of [1.99,2,2.01]){const w=W.restore(snapshot)!,node=w.nodes.find(n=>n.id===id)!;Object.assign(w.player,{x:node.x+d,z:node.z});until(w,(node.regrowAt??w.t+2700)+1.1);row.playerEdges.push({distance:W.dist(w.player,node),left:node.left,info:W.resourceCycleInfo(w)});}
 if(n.regrowAt!==undefined)for(const d of [3.99,4,4.01]){let result:any=null;for(const dir of [[1,0],[-1,0],[0,1],[0,-1]] as const){const w=W.restore(snapshot)!,node=w.nodes.find(n=>n.id===id)!,p={x:node.x+dir[0]*d,z:node.z+dir[1]*d};Object.assign(w.player,{x:node.x+dir[0]*2.1,z:node.z+dir[1]*2.1});const r=W.place(w,'feu',p,0);if(!r.ok)continue;const fire=w.buildings.at(-1)!;until(w,node.regrowAt!+1.1);result={distance:W.dist(node,fire),left:node.left,info:W.resourceCycleInfo(w)};if(node.left===0){assert.ok(W.manage(w,fire.id,'remove').ok);until(w,w.t+1.1);result.afterRemove=node.left;}break;}row.structureEdges.push(result??{distance:d,error:'Aucun axe sec constructible'});}
 renewalRows.push(row);
}out('RENEWAL_BOUNDARIES',renewalRows);
