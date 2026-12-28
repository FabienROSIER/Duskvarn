/** View-only coordination. No lease, storage writer, ticket or native owner
 * is created, released or authenticated here. Cancellation keeps a pending
 * view reservation until its exact asynchronous operation has cleaned up. */
import type {AlpineSelection,IdentifiedAlpineEntry} from './identified-alpine-controller.ts';
export type TitleUiOwner='ordinary'|'alpine';
export type TitleUiScope='manager'|'title';
declare const brand:unique symbol;
export type TitleUiReservation=Readonly<{[brand]:true}>;
export function createIdentifiedTitleUiGate(){
 let active:{token:TitleUiReservation;owner:TitleUiOwner;scope:TitleUiScope;cancelled:boolean}|null=null;
 const listeners=new Set<()=>void>();const notify=()=>{for(const f of listeners)try{f();}catch{}};
 const reserve=(owner:TitleUiOwner,scope:TitleUiScope):TitleUiReservation|null=>{
  if(active)return null;const token=Object.freeze({}) as TitleUiReservation;active={token,owner,scope,cancelled:false};notify();return token;
 };
 const current=(token:TitleUiReservation|null|undefined)=>!!token&&active?.token===token&&!active.cancelled;
 const release=(token:TitleUiReservation|null|undefined)=>{if(!token||active?.token!==token)return false;active=null;notify();return true;};
 const cancel=(token:TitleUiReservation|null|undefined)=>{if(!token||active?.token!==token)return false;active.cancelled=true;notify();return true;};
 const owned=(owner:TitleUiOwner,scope?:TitleUiScope)=>active?.owner===owner&&(scope===undefined||active.scope===scope);
 const permits=(owner:TitleUiOwner)=>!active||active.owner===owner&&!active.cancelled;
 const cancelView=(scope:TitleUiScope)=>{if(active?.scope===scope){active.cancelled=true;notify();}};
 return Object.freeze({reserve,current,release,cancel,owned,permits,cancelView,busy:()=>!!active,subscribe(f:()=>void){listeners.add(f);return ()=>listeners.delete(f);}});
}
export type IdentifiedTitleUiGate=ReturnType<typeof createIdentifiedTitleUiGate>;
export type AlpineTitleAdapter=Readonly<{
 read():Promise<readonly IdentifiedAlpineEntry[]|null>;
 row(entry:IdentifiedAlpineEntry,allowResume?:boolean):HTMLElement;
 reset():void;
 /** Joint manager read barrier only; never an admission/lease authority. */
 setManagerReading?(reading:boolean):void;
 resume(token:AlpineSelection,scope:TitleUiScope):boolean;
}>;
