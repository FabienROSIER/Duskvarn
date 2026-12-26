import {presentationCloches} from './cloches-session.ts';
/** A dormant expedition owns the same native ordinary world, not a second map.
 * No fabricated site, geometry or route. An active excursion remains excluded
 * until its actual presentation/commands are admitted by the same host. */
import {boatPose,atSea,walkingHeight,playerFootHeight,voyageStatus,footInteraction} from './world.ts';
import type {ExpeditionSession} from './expedition-session.ts';
export function presentationNativeAlpineOrdinary(s:ExpeditionSession){
 if(!s.dent||s.dent.trip||s.massif?.trip||s.cloches.excursion)return null;
 const w=s.cloches.world,v=voyageStatus(w),boat=boatPose(w),sea=atSea(w);
 const player={x:w.player.x,z:w.player.z,a:w.player.a},foot=sea?null:footInteraction(w);
 const y=(x:number,z:number)=>!sea&&x===player.x&&z===player.z?playerFootHeight(w):walkingHeight(w,x,z);
 return {ordinary:true as const,player,boat,atSea:sea,action:sea?['dock','return'].includes(v.action):foot?.kind!=='none',target:v.target,exposure:v.exposure,rockAhead:!!v.rockAhead,height:y,foot,voyage:v};
}

/** Existing excursion is also ordinary ownership. Admission uses its actual
 * projection; the reduced alpine command panel still cannot act on it. */
export function presentationNativeAlpineBorrowable(s:ExpeditionSession){
 const normal=presentationNativeAlpineOrdinary(s);if(normal)return normal;
 if(!s.dent||s.dent.trip||s.massif?.trip)return null;const excursion=presentationCloches(s.cloches);if(!excursion)return null;const voyage=voyageStatus(s.cloches.world);
 return {...excursion,ordinary:true as const,excursion:true as const,foot:null,voyage,exposure:voyage.exposure};
}
