import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,stock,dist,place,canPlace,atSea,type P} from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession,interactClochesSession,poseClochesSession,presentationCloches} from '../src/cloches-session.ts';
import {readCarnet,saveKey} from '../src/carnets-accueil.ts';
import {premierAccostage} from './defile-fixture.ts';
import {fixtureAvantVeine,journey} from './arpenteur-fixture.ts';
import {fixtureEtapesFours} from './fours-fixture.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {moulinLinkClear,chargeMoulin,setMoulinEnabled,takeMoulinPlanks,uninstallMoulin,validMoulinMachine} from '../src/moulin.ts';
import {readExpeditionSave,saveExpedition,deriveMoulinCopy} from '../src/expedition-save.ts';
const idle={steer:0,throttle:0};
function paidFixture(){
 const w=premierAccostage(42);w.t=1120;w.bag={bois:40,pierre:35,fibre:26,baies:0};w.axe=true;w.atelier={...stock(w),planche:12,corde:9,cape:true};
 const o={...w.player},grid:P[]=[];for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:o.x+dx,z:o.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{assert.ok(place(w,kind,point,0).ok);return w.buildings.at(-1)!;};
 const saw=build('scierie',{x:o.x-.1,z:o.z-.9}),box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(w,saw,p)&&canPlace(w,'casier',p,0).ok)!);build('etabli',{x:o.x,z:o.z-3.3});
 return {raw:saveClochesSession(clochesSession(w)),saw:saw.id,box:box.id};
}
test('real old v1..9 bytes stay exact on read, with no synthetic upgrade',()=>{
 const examples=['v2-mer','v3-cable','v4-contrepoids'].map(n=>readFileSync(new URL('./fixtures/carnets-historiques/'+n+'.json',import.meta.url),'utf8'));
 const five=premierAccostage(42),six=newWorld(42);six.buildings.push({id:'pose-1',kind:'porte',x:six.spawn.x,z:six.spawn.z+3,a:0});six.serial=1;
 const seven=journey(42).session,eight=fixtureAvantVeine(42).session;assert.ok(interactClochesSession(eight).ok);
 const nine=fixtureEtapesFours(42).session;
 examples.push(...[clochesSession(newWorld(42)),clochesSession(five),clochesSession(six),seven,eight,nine].map(saveClochesSession));
 assert.deepEqual([...new Set(examples.map(x=>JSON.parse(x).version))].sort(),[1,2,3,4,5,6,7,8,9]);
 for(const raw of examples){const r=readExpeditionSave(raw);assert.equal(r.kind,'legacy');assert.ok(r.kind==='legacy');assert.equal(saveExpedition(r.session),raw);assert.equal(r.session.moulin,undefined);assert.equal(r.session.activated,undefined);}
});
test('paid explicit derivation and v11 reload; old primary/backup refuse without mutation',()=>{
 const {raw,saw,box}=paidFixture(),original=readClochesSession(raw)!;assert.equal(deriveMoulinCopy(raw,saw,box,false).ok,false);
 assert.equal(deriveMoulinCopy(raw,saw,'absent',true).ok,false);
 const made=deriveMoulinCopy(raw,saw,box,true);assert.ok(made.ok);const s=made.session,w=s.cloches.world;
 assert.equal(original.world.bag.bois-w.bag.bois,2);assert.equal(original.world.bag.pierre-w.bag.pierre,2);assert.equal(stock(original.world).planche-stock(w).planche,2);assert.equal(stock(original.world).corde-stock(w).corde,1);
 assert.equal(saveClochesSession(original),raw);const active=saveExpedition(s);assert.equal(JSON.parse(active).version,11);
 assert.equal(readClochesSession(active),null);const good=readExpeditionSave(active);assert.equal(good.kind,'composite');assert.ok(good.kind==='composite');assert.equal(saveExpedition(good.session),active);
 const key=saveKey('1'),old=globalThis.localStorage;
 for(const pair of [[raw,active],[active,raw]]){
  const mem=new Map([[key,pair[0]],[key+'-backup',pair[1]]]);Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null,setItem:(k:string,v:string)=>mem.set(k,v)}});
  const result=readCarnet('1',true);assert.ok(result.future);assert.equal(result.state,null);assert.equal(result.canRotate(raw),false);assert.deepEqual([...mem.values()],pair);
 }
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:old});
 const spaced='  '+raw+'\n';const oldRead=readExpeditionSave(spaced);assert.ok(oldRead.kind==='legacy');assert.equal(saveExpedition(oldRead.session),spaced);
 const preserved=JSON.parse(active);preserved.prior='  '+preserved.prior+'\n';
 const framed=JSON.stringify(preserved),framedRead=readExpeditionSave(framed);assert.ok(framedRead.kind==='composite');assert.equal(saveExpedition(framedRead.session),framed);
 assert.equal(deriveMoulinCopy(active,saw,box,true).ok,false);
 assert.equal(deriveMoulinCopy(raw.replace('{"version":','{"extra":true,"version":'),saw,box,true).ok,false);
 const j=JSON.parse(active);for(const mutate of [(a:any)=>a.modules.moulin.data.rack=9,(a:any)=>a.modules.moulin.data.crateId='other',(a:any)=>a.modules.moulin.schema=2,(a:any)=>a.prior=JSON.stringify(JSON.parse(a.prior).world??{}),(a:any)=>a.modules.moulin.data.world={}]){const a=JSON.parse(active);mutate(a);assert.equal(readExpeditionSave(JSON.stringify(a)).kind,'invalid');}
 j.requires.push('dent-nav.v1');assert.equal(readExpeditionSave(JSON.stringify(j)).kind,'future');
 for(const version of [10,101,102,103,104,105,120])assert.equal(readExpeditionSave(JSON.stringify({version,requires:['lab.v1']})).kind,'future');
});
test('one actual v11 world: travel to Cloches and back, pay and collect, reload away',()=>{
 const {raw,saw,box}=paidFixture(),made=deriveMoulinCopy(raw,saw,box,true);assert.ok(made.ok);let s=made.session;
 const w=()=>s.cloches.world,m=()=>s.moulin!;
 assert.ok(chargeMoulin(s,12).ok);assert.ok(setMoulinEnabled(s,true).ok);
 let ticks=0,elapsed=0;const start=w().t;
 function advance(dt:number,helm=idle,dir:P={x:0,z:0}){
  const t=w().t;stepExpeditionSession(s,dt,helm,dir);const d=w().t-t;
  assert.ok(Math.abs(d-dt)<1e-8);elapsed+=d;ticks++;
  assert.equal((w().buildings.find(b=>b.id===box)?.crate?.bois??0)+m().rack+m().issued+(m().job?3:0),12);assert.ok(validMoulinMachine(w(),m()));
 }
 function reload(){const raw=saveExpedition(s),r=readExpeditionSave(raw);assert.ok(r.kind==='composite');s=r.session;assert.equal(saveExpedition(s),raw);}
 function walk(q:P,gap=1.3){let stuck=0,shift=0,side=1;for(let i=0;i<1200;i++){const p=w().player,L=dist(p,q);if(L<=gap)return;if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}if(stuck===0&&i%20===0)shift*=.36;const a=shift+Math.atan2(q.x-p.x,q.z-p.z);advance(1/30,idle,{x:Math.sin(a),z:Math.cos(a)});stuck=dist(w().player,q)<L-.008?Math.max(0,stuck-1):stuck+1;}assert.fail('native walk blocked');}
 function row(q:P){for(let i=0;i<18000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));advance(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('native row blocked');}
 const dock=w().chart.docks.shoal,x=110,bypass={x:dock.berth.x-12,z:dock.berth.z},south={x:bypass.x,z:40},cap={x:x-3.1,z:54.9},berth={x,z:57.3};
 walk(dock.land);assert.ok(interactClochesSession(s.cloches).ok);for(const q of [bypass,south,{x,z:40},{x,z:46}])row(q);
 assert.equal(interactClochesSession(s.cloches).why,'Tu prends la passe.');reload();
 for(const q of [{x:x-4.1,z:48.2},cap,berth])row(q);assert.ok(interactClochesSession(s.cloches).ok);assert.ok(s.cloches.seen);assert.ok(presentationCloches(s.cloches));
 const before=saveExpedition(s);assert.equal(takeMoulinPlanks(s,1).ok,false);assert.equal(saveExpedition(s),before);
 for(let i=0;m().rack<12&&i<2000;i++)advance(.25);assert.equal(m().rack,12);reload();
 assert.ok(interactClochesSession(s.cloches).ok);for(const q of [cap,{x:x-4.1,z:52.35},{x,z:40},south,bypass,dock.berth])row(q);
 assert.ok(interactClochesSession(s.cloches).ok);assert.equal(w().region,'shoal');assert.equal(atSea(w()),false);reload();
 const building=w().buildings.find(b=>b.id===saw)!;walk(building,2.4);const planche=stock(w()).planche;assert.ok(takeMoulinPlanks(s,12).ok);assert.equal(stock(w()).planche-planche,12);
 assert.equal(m().rack,0);assert.equal(m().issued,12);assert.ok(Math.abs(w().t-start-elapsed)<1e-8);assert.ok(ticks>1000);reload();
 assert.ok(setMoulinEnabled(s,false).ok);const b={...w().bag,...stock(w())};assert.ok(uninstallMoulin(s).ok);
 assert.equal(w().bag.bois-b.bois,2);assert.equal(w().bag.pierre-b.pierre,2);assert.equal(stock(w()).planche-b.planche,2);assert.equal(stock(w()).corde-b.corde,1);
 assert.equal(JSON.parse(saveExpedition(s)).modules.moulin.data,null);reload();assert.equal(s.activated,true);assert.equal(s.moulin,undefined);
 console.log('v11 voyage:',ticks,'ticks,',elapsed,'seconds actual, 12 planks collected; paid dismantle preserved');

});
