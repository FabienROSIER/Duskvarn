/** Pure UI projections; the griffe is never controlled by a visual fallback. */
import {anchorCost,previewInstallAnchor,previewRemoveAnchor,freinFerrageAppris,massifAnchorVisual} from './massif-frein.ts';
import {anchorContact,type AnchorMethod} from './massif-frein-geometry.ts';import {massifActiveSite,type MassifSession} from './massif.ts';import {sledGrade,type SledControl} from './massif-sled.ts';
export function anchorRecipeViews(s:MassifSession){
 if(!s.sled)return [];
 if(s.anchor){const r=previewRemoveAnchor(s);return [{kind:'remove' as const,method:s.anchor.method,ok:r.ok,why:r.why,price:r.ok?r.refund:anchorCost(s.anchor.method)}];}
 const methods:AnchorMethod[]=freinFerrageAppris(s)?['bois','fer']:['bois'];
 return methods.map(method=>{const r=previewInstallAnchor(s,method);return {kind:'install' as const,method,ok:r.ok,why:r.why,price:anchorCost(method)};});
}
export function anchorControl(s:MassifSession,ctl:SledControl,held:boolean,ready:boolean):SledControl{const {anchor:_anchor,...ordinary}=ctl;return ready&&s.anchor&&s.sled?.mode==='riding'&&held?{...ordinary,anchor:true}:ordinary;}
export function anchorFeedback(s:MassifSession,control:SledControl){
 if(!s.anchor||s.sled?.mode!=='riding')return null;const method=s.anchor.method,visual=massifAnchorVisual(s);
 if(control.brake&&control.anchor&&visual?.contact?.engaged){const f=massifActiveSite(s),p=s.sled.pose,snow=f.snowAt?.(p)??f.height(p)>=f.snowline,mu=(snow?.055:.43)+.48+visual.contact.extraMu,tooSteep=sledGrade(f,p,p.heading)<-mu;return {state:'engaged' as const,hint:'Griffe '+method+' · accroche neige'+(tooSteep?' · pente trop forte pour tenir immobile':'')};}
 if(!control.anchor)return {state:'stowed' as const,hint:'Griffe repliée'};
 if(!control.brake)return {state:'held' as const,hint:'Maintiens le frein avec la griffe'};
 const pose=s.sled.pose,r=anchorContact(massifActiveSite(s),pose,pose.heading,method);
 return {state:'held' as const,hint:r.reason==='neige'?'Griffe sans accroche · sol non enneigé':r.reason==='support'?'Griffe sans accroche · appui absent':r.reason==='course'?'Griffe sans accroche · course dépassée':'Griffe · prochain appui à confirmer'};
}
