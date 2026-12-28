import {dist,quoteSawmill,nextProductionDuration,coveredSawing,type State,type Building,type SawmillAction,type SawmillPlan,type SawmillQuote} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import type {ClochesSession} from './cloches-session.ts';
import {previewSawmillSession,commitSawmillSession,clearSawmillSession,type SawmillPaymentAssets} from './scierie-session.ts';
export function sawmillQuoteText(q:SawmillQuote){const source=q.fromBag+' bois du sac'+(q.crateId?' + '+q.fromCrate+' bois du casier n°'+q.crateId.slice(5):'');return (q.collect?'Retirer 3 planches · puis ':'')+source+' → 3 planches · '+String(q.duration).replace('.',',')+' s'+(q.covered?' sous auvent':'');}
export function makeSawmillUI(c:{session:()=>ClochesSession;assets:(sawId:string,crateId?:string)=>SawmillPaymentAssets;guard:()=>string;completed:(r:{ok:boolean;why:string},sawId:string)=>void}){
 type Card={owner:ClochesSession;root:HTMLElement;refresh:()=>void;invalidate:()=>void;plan:()=>SawmillPlan|null};let cards:Card[]=[],active:Card|null=null;
 function clear(){if(active)clearSawmillSession(active.owner);active=null;for(const f of cards)f.invalidate();cards=[];}
 const button=(label:string)=>{const b=document.createElement('button');b.type='button';b.textContent=label;return b;};
 function attach(card:HTMLElement,s:State,b:Building,action:SawmillAction){
  const root=document.createElement('section');root.className='local-supply';root.dataset.sawmillPayment=b.id;card.append(root);
  const owner=c.session();let ticket:SawmillPlan|null=null,stale=false,lastRefusal='';const original=b.batch;
  const source=document.createElement('select'),label=document.createElement('label');source.dataset.sawmillSource=b.id;label.textContent='Appoint du casier';label.append(source);
  if(s.bag.bois<3){const none=document.createElement('option');none.value='';none.textContent='Choisir un casier';source.append(none);for(const box of s.buildings.filter(o=>o.kind==='casier'&&legacyBuildingShore(o)===s.region&&dist(s.player,o)<=3.5&&dist(b,o)<=3.5)){const option=document.createElement('option');option.value=box.id;option.textContent='Casier n°'+box.id.slice(5)+' · '+(box.crate?.bois??0)+' bois';source.append(option);}root.append(label);}
  const duration=nextProductionDuration(s,b,'sciage'),preview=button((action==='collect-restart'?'Retirer puis relancer · ':'')+'3 bois → 3 planches · '+String(duration).replace('.',',')+' s'+(coveredSawing(s,b)?' · sous auvent (−10%)':'')),status=document.createElement('p'),confirm=button('Confirmer le débit'),cancel=button('Annuler le devis');
  preview.dataset.sawmillPreview=b.id;confirm.dataset.sawmillConfirm=b.id;cancel.dataset.sawmillCancel=b.id;status.dataset.sawmillStatus=b.id;status.setAttribute('aria-live','polite');confirm.hidden=cancel.hidden=true;root.append(preview,status,confirm,cancel);
  const current=()=>cards.includes(entry)&&root.isConnected&&c.session()===owner&&owner.world===s&&s.buildings.includes(b)&&b.batch===original;
  function drop(invalidated=false){if(ticket){if(invalidated)stale=true;clearSawmillSession(owner);}ticket=null;confirm.hidden=cancel.hidden=true;if(active===entry)active=null;}
  const say=(text:string)=>{if(status.textContent!==text)status.textContent=text;};
  function refresh(){if(!current())return;const q=quoteSawmill(s,b.id,action,source.value||undefined);const a=c.assets(b.id,source.value||undefined),why=!q.ok?q.why:!a.saw?'Scierie en attente du modèle · Réessayer.':q.quote?.crateId&&(!a.crate||!a.floor)?'Casier ou appui en attente du modèle · Réessayer.':q.quote?.covered&&!a.canopy?'Auvent en attente du modèle.':'';if(ticket&&(!q.quote||why||JSON.stringify(ticket.quote)!==JSON.stringify(q.quote)))drop(true);
    if(!ticket){
     preview.disabled=!!why;
     const detail=why||(q.quote?sawmillQuoteText(q.quote):'Choisis et confirme le paiement.');
     // Keep the cancelled consent visible until a new explicit preview. The
     // current native/model refusal (if any) remains visible, never replaced.
     const previous=lastRefusal&&lastRefusal!==why?'Refus précédent : '+lastRefusal+' ':'';
     say((stale?'Devis annulé · reprends l’aperçu. ':'')+previous+detail);
    }else preview.disabled=true;}
  const entry:Card={owner,root,refresh,invalidate:()=>drop(true),plan:()=>ticket};cards.push(entry);
  source.onchange=()=>{drop(true);lastRefusal='';refresh();};
  preview.onclick=()=>{if(!current())return;const guard=c.guard();if(guard){lastRefusal=guard;refresh();return;}if(active&&active!==entry)active.invalidate();drop();const q=previewSawmillSession(owner,b.id,action,source.value||undefined,c.assets(b.id,source.value||undefined));if(!q.plan){lastRefusal=q.why;refresh();return;}stale=false;lastRefusal='';ticket=q.plan;active=entry;say(sawmillQuoteText(ticket.quote));confirm.hidden=cancel.hidden=false;preview.disabled=true;confirm.focus({preventScroll:true});};
  cancel.onclick=()=>{drop();stale=false;lastRefusal='';refresh();preview.focus({preventScroll:true});};
  confirm.onclick=()=>{if(!current()||active!==entry||!ticket)return;const guard=c.guard();if(guard){drop(true);lastRefusal=guard;refresh();return;}const p=ticket;ticket=null;active=null;confirm.hidden=cancel.hidden=true;const result=commitSawmillSession(owner,p,c.assets(b.id,source.value||undefined));if(result.ok)c.completed(result,b.id);else{stale=true;lastRefusal=result.why;refresh();preview.focus({preventScroll:true});}};
  refresh();
 }
 return {attach,clear,invalidate:()=>{for(const f of cards){f.invalidate();f.refresh();}},check:()=>{for(const f of cards)f.refresh();}};
}
