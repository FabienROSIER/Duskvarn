/** Laboratory optional snow shoe. Relative game mass/drag, not certified real coefficients. */
import type {MassifSite} from './massif-terrain.ts';
import type {NavPoint as P} from './navigation.ts';
import {skidPoint,sledGrade,sledSupported} from './massif-sled.ts';
export type AnchorMethod='bois'|'fer';
export const ANCHOR_PROPERTIES={bois:{mass:.06,drag:.19},fer:{mass:.10,drag:.25}} as const;
export type AnchorContact={engaged:boolean;extraMu:number;reason:'ready'|'support'|'neige'|'course';contacts:{x:number;z:number;y:number;delta:number;snow:boolean;supported:boolean}[]};
/** Four actual contact samples behind runners. Art dimensions from this shape;
 * no guessed support on a surface absent from native snowAt/standable. */
export function anchorContact(f:MassifSite,p:P,heading:number,method:AnchorMethod):AnchorContact{
 if(!sledSupported(f,p,heading))return {engaged:false,extraMu:0,reason:'support',contacts:[]};
 const left=f.height(skidPoint(p,heading,-.45,-.32)),right=f.height(skidPoint(p,heading,-.45,.32));
 const rear=(left+right)/2,lateral=(right-left)/.64,grade=sledGrade(f,p,heading);
 const contacts=[-.84,-.60].flatMap(along=>[-.10,.10].map(cross=>{
   const q=skidPoint(p,heading,along,cross),y=f.height(q);
   const delta=y-(rear+(along+.45)*grade+cross*lateral);
   return {...q,y,delta,snow:f.snowAt?.(q)??y>=f.snowline,supported:f.standable(q)};
 }));
 const reason=contacts.some(q=>!q.supported)?'support':contacts.some(q=>!q.snow)?'neige':contacts.some(q=>!Number.isFinite(q.delta)||Math.abs(q.delta)>.14)?'course':'ready';
 const m=ANCHOR_PROPERTIES[method];
 return {engaged:reason==='ready',extraMu:reason==='ready'&&m?m.drag/(1+m.mass):0,reason,contacts};
}
