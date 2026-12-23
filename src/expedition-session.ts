/** Experimental native composite owner. No app, storage or automatic activation. */
import {step,type P} from './world.ts';
import {stepClochesSession,type ClochesSession} from './cloches-session.ts';
import {advanceMoulin,moulinSession,type MoulinSession} from './moulin.ts';
import {stepNativeDent,type DentModule} from './expedition-dent.ts';
import type {DentVoletModule,DentVoletStatus} from './dent-volet.ts';
import type {Helm} from './navigation.ts';

// One reference to the canonical native world. An optional machine owns only
// equipment/job state; it has no second inventory or clock.
export type ExpeditionSession=MoulinSession&{dent?:DentModule;dentVolet?:DentVoletModule};
export const expeditionSession=(core:ClochesSession):ExpeditionSession=>moulinSession(core);

export function stepExpeditionSession(s:ExpeditionSession,dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false,voletStatus?:DentVoletStatus){
 if(!Number.isFinite(dt)||dt<=0)return s;
 const core=s.cloches,w=core.world,before=w.t;
 // Same owning branch as the historical main loop; never run two steppers.
 if(s.dent?.trip)stepNativeDent(s,dt,helm,dir,voletStatus);
 else if(core.excursion||w.nav.mode==='sailing')stepClochesSession(core,dt,helm,dir);
 else step(w,dt,dir,sprint,helm);
 const elapsed=w.t-before;
 // No Date.now, catch-up, or service tick on load/paused/no elapsed time.
 if(s.moulin&&elapsed>0)advanceMoulin(s,elapsed,before+elapsed/2);
 return s;
}
