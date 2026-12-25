// Native guided journeys from real first camp through actual missions; read-only audit, no renderer/browser claim.
import assert from 'node:assert/strict';import * as g from '../../src/world.ts';import {campSansHache} from '../../tests/cap-camp-fixture.ts';import {marcher,avancer,bouche,sousRoche,jusqua} from '../../tests/premiere-nuit-fixture.ts';
function collect(s,k,target){let tries=0;while(s.bag[k]<target&&tries++<200){let ok=false;for(const n of s.nodes.filter(n=>n.kind===k&&n.left>0).sort((a,b)=>g.dist(a,s.player)-g.dist(b,s.player)).slice(0,12)){try{marcher(s,n,2.1)}catch{continue}if(g.reach(s)?.kind!==k)continue;for(let i=0;i<5&&s.bag[k]<target&&g.reach(s)?.kind===k;i++){let r=g.gather(s);if(!r.ok){avancer(s,1);r=g.gather(s)}if(!r.ok)break;ok=true;avancer(s,.15)}if(ok)break}assert(ok,k)}assert(s.bag[k]>=target)}
function placeAround(s,kind,radii){for(const r of radii)for(let i=0;i<16;i++){const p={x:s.player.x+r*Math.cos(i*Math.PI/8),z:s.player.z+r*Math.sin(i*Math.PI/8)};for(const a of [0,Math.PI/4,Math.PI/2])if(g.canPlace(s,kind,p,a).ok){assert(g.place(s,kind,p,a).ok);return {...s.buildings.at(-1)}}}throw Error('no place '+kind)}
function beforeDawn(){const s=campSansHache(42);for(const [k,n] of [['bois',2],['pierre',2],['fibre',1]])collect(s,k,n);assert(g.assemble(s,'axe').ok);for(const[k,n] of [['bois',24],['pierre',6],['fibre',8]])collect(s,k,n);const bench=placeAround(s,'etabli',[2.5,3]);const win=placeAround(s,'fenetre',[2.4,3]);const old=g.serialize(s);assert.equal(g.serialize(g.restore(old)),old);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);assert.equal(g.act(s),'voile');const before={...s.bag};assert(g.choose(s,'toit').ok);assert.deepEqual(s.bag,before);return {s,win,bench,before};}
import {clochesSession,saveClochesSession,readClochesSession} from '../../src/cloches-session.ts';import {sailFoursToGoulet} from '../../tests/fours-fixture.ts';import {createHash} from 'node:crypto';import {PONTON_AULNAIE,VEILLEMER_CORDAGE} from '../../src/aulnaie.ts';
const sha=x=>createHash('sha256').update(x).digest('hex');
function withWindowGoulet(){const {s,win,before}=beforeDawn();for(const [x,z] of [[45,3],[35,4],[22,4],[8,15],[-3,18]])marcher(s,{x,z},1.6);sousRoche(s);jusqua(s,900.02);assert(s.dawn&&s.died===0);assert.equal(g.serialize(g.restore(g.serialize(s))),g.serialize(s));const session=clochesSession(s);sailFoursToGoulet(session);assert.equal(s.region,'shoal');assert.equal(s.died,0);assert.equal(s.buildings.find(b=>b.id===win.id)?.kind,'fenetre');return {s,session,win,old:saveClochesSession(session)}}
const go=(s,x,z,r=.22)=>marcher(s,g.islandToWorld(s.seed,'shoal',{x,z}),r);
function towardAulnaie(s){for(const [x,z] of [[-19,2],[-10,2],[0,2],[0,6],[0,11],[-1,17],[-1,24],[1,30],[1,33]])go(s,x,z)}
function realRow(s,dest){for(let i=0;i<3200;i++){const h=g.boatPose(s),dx=dest.x-h.x,dz=dest.z-h.z,length=Math.hypot(dx,dz);if(length<.95&&Math.abs(h.speed)<.35)return;const d0=Math.atan2(dx,dz)-h.heading,d=Math.atan2(Math.sin(d0),Math.cos(d0));g.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&length>.8?Math.min(.75,length*.48):0})}assert.fail('sea blocked')}
function protectedWindow(s,p,a,why){const raw=g.serialize(s);for(const kind of ['mur','porte','fenetre']){let r=g.canPlace(s,kind,p,a);assert.equal(r.why,why,kind+' '+JSON.stringify(r));assert.equal(r.ok,false);assert.equal(g.place(s,kind,p,a).ok,false);assert.equal(g.serialize(s),raw)}}

function auditAulnaie(){

const {s,old}=withWindowGoulet();console.log(JSON.stringify({checkpoint:'first_dock',stock:s.bag,source:sha(old),choice:s.choice,dawn:s.dawn,hp:s.player.hp,died:s.died}));
towardAulnaie(s);go(s,1,29);
const w=(x,z)=>g.islandToWorld(42,'shoal',{x,z});
assert(g.place(s,'etabli',w(3,28),0).ok);
const before={...s.bag};const window=w(4,30),a=Math.PI/2;
assert(g.place(s,'fenetre',window,a).ok);assert.equal(s.bag.bois,before.bois-4);assert.equal(s.bag.fibre,before.fibre-1);
const newWindowId=s.buildings.at(-1).id;
go(s,1,33);const central=g.serialize(s);assert.equal(g.serialize(g.restore(central)),central);
const pont=g.restore(central);assert(g.act(pont).ok&&pont.aulnaieDigue==='oseraie');go(pont,VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z,.12);assert(g.act(pont).ok&&pont.veillemerPonton);go(pont,1,34);go(pont,-15,34);assert(g.place(pont,'etabli',w(-15,32),0).ok);
protectedWindow(pont,w(-15,33.5),0,'Laisse la sortie du ponton de l’Aulnaie dégagée.');
go(pont,1,34);go(pont,1,30);go(pont,-1,24);go(pont,-1,17);go(pont,0,11);marcher(pont,pont.chart.docks.shoal.land,.65);assert(g.act(pont).ok&&g.atSea(pont));
for(const p of [w(-38,1),w(-38,40),w(PONTON_AULNAIE.berth.x,PONTON_AULNAIE.berth.z)])realRow(pont,p);
assert.equal(g.voyageStatus(pont).action,'dock');assert(g.act(pont).ok&&pont.aulnaieDocked);const docked=g.serialize(pont);assert.equal(g.serialize(g.restore(docked)),docked);go(pont,-15,34);go(pont,-15,36.4);assert(g.act(pont).ok&&g.atSea(pont));
for(const p of [w(-38,40),w(-38,1),pont.chart.docks.shoal.berth])realRow(pont,p);assert(g.act(pont).ok&&!pont.aulnaieDocked);assert.equal(pont.player.hp,100);assert.equal(pont.died,0);assert(pont.buildings.some(b=>b.id===newWindowId));
console.log(JSON.stringify({pass:true,source:sha(old),paidWindow:{x:4,z:30,a},mission:pont.veillemerPonton,refusal:true,dockedSha:sha(docked),returnSha:sha(g.serialize(pont)),flags:{choice:pont.choice,dawn:pont.dawn,died:pont.died,hp:pont.player.hp}}));
const cl=g.restore(central);assert(g.act(cl).ok&&cl.aulnaieDigue==='oseraie');assert(g.act(cl).ok&&cl.aulnaieDigue==='mare');for(const [x,z] of [[1,34],[15,34],[1,34],[0,36.4]])go(cl,x,z);assert.equal(g.footInteraction(cl).kind,'veillemer');assert(g.act(cl).ok&&cl.veillemerPassage);
for(const [x,z] of [[-15,36.4],[-15,33],[-15,36.4],[0,36.4],[1,34],[1,30]])go(cl,x,z);assert.equal(cl.player.hp,100);assert.equal(cl.died,0);assert(cl.buildings.some(b=>b.id===newWindowId));const clRaw=g.serialize(cl);assert.equal(g.serialize(g.restore(clRaw)),clRaw);console.log(JSON.stringify({pass:true,claie:true,digue:'mare',windowPreserved:true,raw:sha(clRaw),hp:cl.player.hp,died:cl.died}));

}
function auditCite(){

const {s,old}=withWindowGoulet();const w=(x,z)=>g.islandToWorld(42,'shoal',{x,z});
for(const [x,z] of [[-19,2],[-10,2],[0,2],[10,0],[17,0],[19,0],[21,0],[21,3]])go(s,x,z);
assert.equal(g.footInteraction(s).kind,'service-aiguilles');assert(g.act(s).ok);
for(const [x,z] of [[36.8,3],[36.8,8.5],[34,8.5]])go(s,x,z);
assert.equal(g.footInteraction(s).kind,'cite-caisson');
const raw=g.serialize(s);const terrace=g.restore(raw),pont=g.restore(raw);
assert.equal(g.place(terrace,'fenetre',w(37,13.4),0).ok,false);assert.equal(g.serialize(terrace),raw);
assert(g.act(terrace).ok);go(terrace,42,8.5);assert(g.act(terrace).ok);assert.equal(g.act(terrace),'fixer-caisson');const stock={...terrace.bag};assert(g.fixerCaisson(terrace,'terrasses').ok);assert.deepEqual(terrace.bag,stock);
go(terrace,39,8.5);go(terrace,39,13.7);
const bench=w(39.7,14.4);assert(g.place(terrace,'etabli',bench,0).ok);
const garden=w(37,13.7),quay=w(41,8.5);protectedWindow(terrace,quay,0,'Laisse libres le chantier et le quai haut.');
for(const k of ['mur','porte','fenetre'])assert(g.canPlace(terrace,k,garden,0).ok,k);
const b={...terrace.bag};assert(g.place(terrace,'fenetre',garden,0).ok);const win2=terrace.buildings.at(-1);assert.equal(terrace.bag.bois,b.bois-4);assert.equal(terrace.bag.fibre,b.fibre-1);
const placed=g.serialize(terrace);assert.equal(g.serialize(g.restore(placed)),placed);for(const k of ['mur','porte']){assert.equal(g.place(terrace,k,garden,0).ok,false);assert.equal(g.serialize(terrace),placed)}
for(const [x,z] of [[39,8.5],[41,8.5],[41,0]])go(terrace,x,z);
assert.equal(terrace.player.hp,100);assert.equal(terrace.died,0);assert(terrace.buildings.some(b=>b.id===win2.id));console.log(JSON.stringify({pass:true,branch:'terrasses',initial:sha(raw),paidWindow:win2,save:sha(placed),exit:sha(g.serialize(terrace)),hp:terrace.player.hp,died:terrace.died,mission:terrace.cite}));
assert(g.act(pont).ok);go(pont,37.1,8.5);assert(g.act(pont).ok);assert.equal(g.act(pont),'fixer-caisson');assert(g.fixerCaisson(pont,'ponton').ok);
const rejected=g.serialize(pont);assert.equal(g.place(pont,'fenetre',garden,0).ok,false);assert.equal(g.serialize(pont),rejected);
for(const [x,z] of [[41,8.5],[36.8,8.5],[36.8,3],[21,3],[21,0],[19,0],[17,0],[10,0],[0,2],[-10,2],[-19,2]])go(pont,x,z);marcher(pont,pont.chart.docks.shoal.land,.65);assert(g.act(pont).ok&&g.atSea(pont));
for(const [x,z] of [[-39,0],[-39,-28],[49,-28],[49,13.3],[41,13.3]])realRow(pont,w(x,z));

assert.equal(g.voyageStatus(pont).action,'dock');assert(g.act(pont).ok&&pont.cite.auPonton);
const docked=g.serialize(pont);assert.equal(g.serialize(g.restore(docked)),docked);go(pont,41,8.5);go(pont,41,0);go(pont,41,8.5);go(pont,41,10.5);assert(g.act(pont).ok&&g.atSea(pont));assert.equal(pont.player.hp,100);assert.equal(pont.died,0);
console.log(JSON.stringify({pass:true,branch:'ponton',initial:sha(raw),docked:sha(docked),depart:sha(g.serialize(pont)),hp:pont.player.hp,died:pont.died,choice:pont.cite,homeWindow:pont.buildings.some(b=>b.kind==='fenetre'&&b.x<110)}));

}
auditAulnaie();auditCite();
