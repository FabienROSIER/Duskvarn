import fixture from '../expedition-v11-store-e2/fixture.json';
import {readExpeditionSave,readNativeDentSave,saveExpedition} from '../../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {nativeDentPassage} from '../../src/expedition-dent.ts';
import {dist} from '../../src/world.ts';
import {createDentLabIndexedDriver,makeDentLabRepository,readDentLabCopies} from '../../src/expedition-dent-store.ts';
import {createExpeditionIndexedDriver,makeExpeditionRepository,readExpeditionCopies} from '../../src/expedition-store.ts';
function requireTrue(v:unknown){if(!v)throw Error('native gate not reached');}
export function gate(s:ExpeditionSession){const w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 requireTrue(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}requireTrue(reached);
 }
 requireTrue(nativeDentPassage(s));return saveExpedition(s);
}

export {fixture,readExpeditionSave,readNativeDentSave,saveExpedition,createDentLabIndexedDriver,makeDentLabRepository,readDentLabCopies,createExpeditionIndexedDriver,makeExpeditionRepository,readExpeditionCopies};
const key='duskvarn-v1-1';
export function originals(){return {raw:localStorage.getItem(key),backup:localStorage.getItem(key+'-backup')};}
export function seedLegacy(atGate=true){
 if(localStorage.getItem(key)!==null||localStorage.getItem(key+'-backup')!==null)throw Error('Source déjà présente');
 const r=readExpeditionSave(fixture.backup);if(r.kind!=='legacy')throw Error('fixture');
 localStorage.setItem(key,atGate?gate(r.session):fixture.raw);localStorage.setItem(key+'-backup',fixture.backup);
 return originals();
}
export const dent=()=>makeDentLabRepository(createDentLabIndexedDriver());
export const moulin=()=>makeExpeditionRepository(createExpeditionIndexedDriver());
export async function freshDent(){const original=seedLegacy();return dent().deriveLegacy('dent-a','1',localStorage,original,'primary',true,()=>true);}
export function next(raw:string,steer:number){const r=readNativeDentSave(raw);if(r.kind!=='composite')throw Error('reader');stepExpeditionSession(r.session,.25,{steer,throttle:.7});return saveExpedition(r.session);}
export async function rejects(op:()=>Promise<unknown>){try{await op();return false;}catch{return true;}}
export const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
