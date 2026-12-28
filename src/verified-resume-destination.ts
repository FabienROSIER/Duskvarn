/** Resume text is an observation of an already-qualified native session,
 * never an authority, a stage-id inference or a new reader. */
import {presentationNativeMassif} from './expedition-massif.ts';
import {presentationNativeDent} from './expedition-dent.ts';
import {presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {presentationCloches,nomsExcursion,type ClochesSession} from './cloches-session.ts';
import {voyageStatus} from './world.ts';
import type {ExpeditionSession} from './expedition-session.ts';
export type ResumeDestination='rivage'|'goulet'|'dent'|'massif'|'cloches'|'sea';
export const resumeLabels:Readonly<Record<ResumeDestination,string>>=Object.freeze({
 rivage:'Reprendre au Rivage',goulet:'Reprendre au Goulet',dent:'Reprendre la Dent Blanche',massif:'Reprendre au Massif',cloches:'Reprendre aux Cloches creuses',sea:'Reprendre en mer'
});
export const destinationNames:Readonly<Record<ResumeDestination,string>>=Object.freeze({rivage:'Rivage',goulet:'Goulet noir',dent:'Dent Blanche',massif:'Massif enneigé',cloches:'Cloches creuses',sea:'En mer'});
export function ordinaryResumeDestination(s:ClochesSession):ResumeDestination|null{
 if(s.excursion){const p=presentationCloches(s);return !p?null:p.atSea?'sea':s.seen&&nomsExcursion(s)?'cloches':null;}
 const w=s.world;if(voyageStatus(w).atSea)return 'sea';return w.region==='home'?'rivage':w.region==='shoal'?'goulet':null;
}
export function alpineResumeDestination(s:ExpeditionSession):ResumeDestination|null{
 if(s.massif?.trip){const p=presentationNativeMassif(s);return p?p.atSea?'sea':'massif':null;}
 if(s.dent?.trip){const p=presentationNativeDent(s);return p?p.atSea?'sea':'dent':null;}
 return presentationNativeAlpineBorrowable(s)?ordinaryResumeDestination(s.cloches):null;
}
