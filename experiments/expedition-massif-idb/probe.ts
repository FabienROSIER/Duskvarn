import {fixture,gate,originals,equal,rejects,dent,moulin} from '../expedition-dent-idb/probe.ts';
import fixtures from '../dent-render-lab/fixtures.json';
import {readExpeditionSave,readNativeDentSave,readNativeMassifSave,saveExpedition} from '../../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../../src/expedition-session.ts';
import {interactNativeDent,poseNativeDent,presentationNativeDent} from '../../src/expedition-dent.ts';
import {nativeMassifPassage} from '../../src/expedition-massif.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {chargeMoulin,setMoulinEnabled} from '../../src/moulin.ts';
import {dist} from '../../src/world.ts';
import {createDentLabIndexedDriver,makeDentLabRepository,readDentLabCopies,type ExpeditionAtomicDriver,type ExpeditionRecord} from '../../src/expedition-dent-store.ts';
import {createMassifLabIndexedDriver,makeMassifLabRepository,readMassifLabCopies} from '../../src/expedition-massif-store.ts';
import {readExpeditionCopies} from '../../src/expedition-store.ts';
function must(value:unknown,message:string):asserts value{if(!value)throw Error(message);}
const idle={steer:0,throttle:0};
type Point={x:number;z:number};
function massifGate(s:ExpeditionSession){
 const d=dentIsland(s.cloches.world.seed),pose=()=>poseNativeDent(s)!;
 const row=(q:Point)=>{
  for(let i=0;i<22000;i++){const p=pose(),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;
   const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}throw Error('marine waypoint not reached');
 };
 const walk=(q:Point)=>{
  for(let i=0;i<10000;i++){const p=presentationNativeDent(s)!.player,L=dist(p,q);if(L<.11)return;stepExpeditionSession(s,1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}throw Error('land waypoint not reached');
 };
 row(d.dock.berth);must(interactNativeDent(s).ok,'Dent actual berth');
 for(const q of d.west.slice(1))walk(q);
 for(let i=0;s.cloches.world.player.temp<99.99&&i<1600;i++)stepExpeditionSession(s,.25,idle);
 must(s.cloches.world.player.temp>=96,'real refuge warmth');
 for(const q of d.east)walk(q);
 must(interactNativeDent(s).ok,'Dent re-embark');
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])row(q);
 must(nativeMassifPassage(s),'true Massif passage');must(s.cloches.world.died===0,'no death');
 return saveExpedition(s);
}
const key='duskvarn-v1-1';
export async function stage(seed:number){
 const source=dent();let row:ExpeditionRecord,moulinRow:Awaited<ReturnType<ReturnType<typeof moulin>['get']>>=null;
 if(seed===42){
  localStorage.setItem(key,fixture.raw);localStorage.setItem(key+'-backup',fixture.backup);
  const m=moulin(),g=await m.derive('moulin-a','1',localStorage,originals(),'primary',fixture.saw,fixture.box,true);
  const r=readExpeditionSave(g.primary);must(r.kind==='composite','Moulin');
  for(let i=0;i<4;i++)must(chargeMoulin(r.session,3).ok,'paid wood');must(setMoulinEnabled(r.session,true).ok,'Moulin on');
  moulinRow=await m.save(g,gate(r.session));row=await source.deriveMoulin('dent-a',moulinRow,m.get,true,()=>true);
 }else{
  const f=fixtures.find(f=>f.seed===seed);must(f,'seed');
  const r=readExpeditionSave(f.backup);must(r.kind==='legacy','legacy');
  localStorage.setItem(key,gate(r.session));localStorage.setItem(key+'-backup',f.backup);
  row=await source.deriveLegacy('dent-a','1',localStorage,originals(),'primary',true,()=>true);
 }
 const r=readNativeDentSave(row.primary);must(r.kind==='composite','Dent');
 const mounted=await source.save(row,massifGate(r.session));
 must(mounted.primary!==mounted.backup,'distinct actual pair');must((await readDentLabCopies(mounted)).kind==='stable','sealed Dent');
 return {mounted,old:originals(),moulinRow};
}
export function advanceDent(raw:string){const r=readNativeDentSave(raw);must(r.kind==='composite','Dent');stepExpeditionSession(r.session,.25,idle);must(nativeMassifPassage(r.session),'still at pass');return saveExpedition(r.session);}
export function advance(raw:string,steer:number){const r=readNativeMassifSave(raw);must(r.kind==='composite'&&r.session.massif,'Massif');stepExpeditionSession(r.session,.25,{steer,throttle:.7});return saveExpedition(r.session);}
export const massif=()=>makeMassifLabRepository(createMassifLabIndexedDriver());
export const aborted=(driver:ExpeditionAtomicDriver):ExpeditionAtomicDriver=>({run:(w,fn)=>driver.run(w,async v=>{const out=await fn(v);if(w)throw Error('abort after real request success');return out;})});
export {equal,rejects,originals,dent,moulin,createDentLabIndexedDriver,makeDentLabRepository,readDentLabCopies,readExpeditionCopies,readExpeditionSave,readNativeDentSave,readMassifLabCopies,createMassifLabIndexedDriver,makeMassifLabRepository};
