import assert from 'node:assert/strict';import {test} from 'node:test';
import {newWorld,step,stock,dist,place,canPlace,atSea,type P} from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession,stepClochesSession,interactClochesSession} from '../src/cloches-session.ts';
import {premierAccostage} from './defile-fixture.ts';
import {journey} from './arpenteur-fixture.ts';
import {stepExpeditionSession,expeditionSession} from '../src/expedition-session.ts';
import {moulinLinkClear,moulinInstallBlocker,installMoulin,chargeMoulin,setMoulinEnabled,takeMoulinPlanks,uninstallMoulin,validMoulinMachine,moulinView} from '../src/moulin.ts';
const idle={steer:0,throttle:0},zero={x:0,z:0};
function compareLegacy(core:ReturnType<typeof clochesSession>){
 const raw=saveClochesSession(core),a=readClochesSession(raw)!,b=expeditionSession(readClochesSession(raw)!);
 // Baseline and candidate start from the same real legacy reader. Seed317's native read discovers refuge on initial canonicalization; not introduced by owner.
 assert.ok(a&&b.cloches);assert.equal(saveClochesSession(a),saveClochesSession(b.cloches));
 for(let i=0;i<80;i++){
  const dt=[1/60,.25,.5,0,-1,NaN][i%6],dir={x:Math.cos(i/3),z:Math.sin(i/3)},helm={steer:Math.sin(i),throttle:i%2?.3:0},sprint=i%3===0;
  if(a.excursion||a.world.nav.mode==='sailing')stepClochesSession(a,dt,helm,dir);else step(a.world,dt,dir,sprint,helm);
  stepExpeditionSession(b,dt,helm,dir,sprint);
  assert.equal(saveClochesSession(b.cloches),saveClochesSession(a),'same native bytes at every frame');
 }
}
test('owner native legacy bytes land/sprint, sea, Cloches: seeds 42/317',()=>{
 for(const seed of [42,317]){
  compareLegacy(clochesSession(newWorld(seed)));
  const c=clochesSession(premierAccostage(seed));assert.ok(interactClochesSession(c).ok);assert.ok(atSea(c.world));compareLegacy(c);
  const a=journey(seed).session;assert.ok(a.excursion);compareLegacy(a);
 }
});
// Same paid fixture as migration proof, initial supplies expressly synthetic; all later costs and ticks native.
function paid(){
 const w=premierAccostage(42);w.t=1120;w.bag={bois:40,pierre:35,fibre:26,baies:0};w.axe=true;w.atelier={...stock(w),planche:12,corde:9,cape:true};
 const o={...w.player},grid:P[]=[];for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:o.x+dx,z:o.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{assert.equal(place(w,kind,point,0).ok,true);return w.buildings.at(-1)!;};
 const saw=build('scierie',{x:o.x-.1,z:o.z-.9}),box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(w,saw,p)&&canPlace(w,'casier',p,0).ok)!);build('etabli',{x:o.x,z:o.z-3.3});
 const s=expeditionSession(clochesSession(w)),before={...w.bag,...stock(w)};
 assert.equal(moulinInstallBlocker(s,saw.id,box.id,true),'');
 assert.ok(installMoulin(s,saw.id,box.id).ok);
 assert.equal(before.bois-w.bag.bois,2);assert.equal(before.pierre-w.bag.pierre,2);assert.equal(before.planche-stock(w).planche,2);assert.equal(before.corde-stock(w).corde,1);
 return {s,w,saw,box};
}
test('single owner native moulin: exact clock, pause/refus, rack ledger',()=>{
 const {s,w,box}=paid();assert.ok(chargeMoulin(s,12).ok);assert.ok(setMoulinEnabled(s,true).ok);
 const t=w.t;for(const dt of [0,-1,NaN,Infinity]){stepExpeditionSession(s,dt,idle);assert.equal(w.t,t);assert.equal(moulinView(s)!.debited,0);}
 const at=()=>{const v=moulinView(s)!;return (box.crate?.bois??0)+v.rack+v.issued+(s.moulin?.job?3:0);};
 let requested=0;for(let i=0;i<1200;i++){const dt=i%2?.25:1/60;stepExpeditionSession(s,dt,idle);requested+=dt;assert.ok(Math.abs(w.t-t-requested)<1e-8);assert.equal(at(),12);assert.ok(validMoulinMachine(w,s.moulin));}
 assert.ok(s.moulin!.completed>=3);for(let i=0;s.moulin!.completed<4&&i<4000;i++)stepExpeditionSession(s,.25,idle);
 assert.equal(s.moulin!.rack,12);assert.equal(at(),12);const before=stock(w).planche;
 assert.ok(takeMoulinPlanks(s,12).ok);assert.equal(stock(w).planche-before,12);assert.equal(at(),12);
 assert.ok(setMoulinEnabled(s,false).ok);assert.ok(uninstallMoulin(s).ok);assert.equal(s.activated,true);assert.equal(s.moulin,undefined);
});
test('native molino while actual sea; no remote rack or extra clock',()=>{
 const {s,w,box}=paid();assert.ok(chargeMoulin(s,12).ok);assert.ok(setMoulinEnabled(s,true).ok);
 assert.ok(interactClochesSession(s.cloches).ok);assert.ok(atSea(w));const start=w.t,bag={...w.bag},raw=JSON.stringify(s.moulin);
 assert.equal(takeMoulinPlanks(s,1).ok,false);assert.equal(JSON.stringify(s.moulin),raw);
 for(let i=0;i<240;i++)stepExpeditionSession(s,.25,idle);
 assert.equal(w.t-start,60);assert.ok(s.moulin!.completed>=1);assert.deepEqual(w.bag,bag);
 assert.equal((box.crate?.bois??0)+s.moulin!.rack+s.moulin!.issued+(s.moulin!.job?3:0),12);
});
