import {atSea,dist,type State,type LocalSupplyPlan,type LocalSupplyPreview} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import type {ClochesSession} from './cloches-session.ts';
import {previewLocalSupplySession,commitLocalSupplySession,clearLocalSupplySession,type LocalSupplyAssets} from './approvisionnement-session.ts';
export type LocalRecipe='planche'|'corde';
const refused=(why:string)=>({ok:false,why});
export function localSupplySources(s:State){
 const near=atSea(s)?[]:s.buildings.filter(b=>legacyBuildingShore(b)===s.region&&dist(s.player,b)<=3.5&&/^pose-\d{1,7}$/.test(b.id)&&Number(b.id.slice(5))>=1&&Number(b.id.slice(5))<=s.serial&&s.buildings.filter(x=>x.id===b.id).length===1);
 return {benches:near.filter(b=>b.kind==='etabli'),crates:near.filter(b=>b.kind==='casier')};
}
const crateLabel=(id:string)=>'Casier n°'+id.slice(5);
const benchLabel=(id:string)=>'Établi n°'+id.slice(5);
const quantities=(q:Readonly<Record<string,number|undefined>>)=>Object.entries(q).map(([k,n])=>n+' '+k).join(' · ');
export function localSupplyText(p:LocalSupplyPlan){return quantities(p.fromBag)+' du sac + '+quantities(p.fromCrate)+' du '+crateLabel(p.crateId)+' → '+quantities(p.output)+' · '+benchLabel(p.benchId);}
/** Ticket remains private to one UI selection. Never refresh it implicitly. */
export function createLocalSupplyInteraction(){
 let owner:ClochesSession|null=null,ticket:LocalSupplyPlan|null=null;
 function clear(){if(owner)clearLocalSupplySession(owner);owner=null;ticket=null;}
 return {clear,plan:()=>ticket,owner:()=>owner,
  prepare(s:ClochesSession,id:LocalRecipe,benchId:string,crateId:string,ready:LocalSupplyAssets):LocalSupplyPreview{
   clear();if(!benchId||!crateId)return refused('Choisis un établi et un casier précis.');
   const q=previewLocalSupplySession(s,id,benchId,crateId,ready);if(q.plan){owner=s;ticket=q.plan;}return q;
  },
  confirm(s:ClochesSession,ready:LocalSupplyAssets){
   const p=ticket;if(!p)return refused('Aucun appoint préparé. Reprends l’aperçu.');
   const result=commitLocalSupplySession(s,p,ready);clear();return result;
  }
 };
}
export function makeLocalSupplyUI(context:{session:()=>ClochesSession;assets:(benchId:string,crateId:string)=>LocalSupplyAssets;guard:(id:LocalRecipe)=>string;completed:(result:{ok:boolean;why:string},id:LocalRecipe)=>void}){
 const interaction=createLocalSupplyInteraction();
 type Fields={toggle:HTMLButtonElement;panel:HTMLElement;bench:HTMLSelectElement;crate:HTMLSelectElement;preview:HTMLButtonElement;confirm:HTMLButtonElement;status:HTMLElement};
 let active:Fields|null=null;
 function clear(){interaction.clear();if(active){active.panel.hidden=true;active.toggle.setAttribute('aria-expanded','false');}active=null;}
 function invalidate(why:string){interaction.clear();if(active){active.confirm.disabled=true;active.status.textContent=why;}}
 const button=(label:string)=>{const b=document.createElement('button');b.type='button';b.textContent=label;return b;};
 function check(){const plan=interaction.plan();if(!plan)return;
  const reason=interaction.owner()!==context.session()?'Le carnet a changé. Reprends l’aperçu.':context.guard(plan.recipe);
  if(reason){invalidate(reason);return;}
  const ready=context.assets(plan.benchId,plan.crateId);
  if(!ready.bench||!ready.crate||!ready.floor)invalidate('Modèles du poste et du casier indisponibles. Reprends l’aperçu.');
 }
 function attach(card:HTMLElement,id:string,s:State){
  if(id!=='planche'&&id!=='corde')return;
  const sources=localSupplySources(s);if(!sources.benches.length||!sources.crates.length)return;
  const region=document.createElement('div'),panel=document.createElement('section'),toggle=button('Appoint du casier local');
  region.className='local-supply';toggle.dataset.localSupply=id;panel.id='local-supply-'+id;panel.hidden=true;panel.setAttribute('aria-label','Appoint du casier local · '+id);
  toggle.setAttribute('aria-controls',panel.id);toggle.setAttribute('aria-expanded','false');
  function select(kind:'bench'|'crate',label:string,items:State['buildings']){
   const row=document.createElement('label'),control=document.createElement('select'),name=document.createElement('span');name.textContent=label;control.id='local-supply-'+id+'-'+kind;
   const empty=document.createElement('option');empty.value='';empty.textContent='Choisir '+(kind==='bench'?'le poste':'le casier');empty.disabled=true;control.append(empty);
   for(const b of items){const option=document.createElement('option');option.value=b.id;option.textContent=(kind==='bench'?benchLabel(b.id):crateLabel(b.id))+' · '+dist(s.player,b).toFixed(1).replace('.',',')+' m';control.append(option);}
   control.value='';row.append(name,control);panel.append(row);return control;
  }
  const bench=select('bench','Poste de travail',sources.benches),crate=select('crate','Source locale',sources.crates);
  const preview=button('Préparer l’aperçu'),confirm=button('Confirmer'),cancel=button('Annuler'),status=document.createElement('p'),actions=document.createElement('div');
  preview.id='local-supply-'+id+'-preview';confirm.id='local-supply-'+id+'-confirm';cancel.id='local-supply-'+id+'-cancel';status.id='local-supply-'+id+'-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  preview.disabled=confirm.disabled=true;confirm.setAttribute('aria-describedby',status.id);actions.className='local-supply-actions';actions.append(confirm,cancel);panel.append(preview,status,actions);region.append(toggle,panel);card.append(region);
  const fields={toggle,panel,bench,crate,preview,confirm,status};
  const selectChanged=()=>{if(active!==fields)return;invalidate('Choisis les deux sources, puis prépare l’aperçu.');preview.disabled=!bench.value||!crate.value;};
  bench.onchange=crate.onchange=selectChanged;
  toggle.onclick=()=>{if(active===fields){clear();toggle.focus();return;}clear();active=fields;bench.value=crate.value='';preview.disabled=confirm.disabled=true;status.textContent='Choisis les deux sources, puis prépare l’aperçu.';panel.hidden=false;toggle.setAttribute('aria-expanded','true');bench.focus();};
  preview.onclick=()=>{if(active!==fields)return;invalidate('');const why=context.guard(id);if(why){invalidate(why);return;}
   const q=interaction.prepare(context.session(),id,bench.value,crate.value,context.assets(bench.value,crate.value));status.textContent=q.plan?localSupplyText(q.plan):q.why;confirm.disabled=!q.plan;if(q.plan)confirm.focus();};
  cancel.onclick=()=>{if(active===fields){clear();toggle.focus();}};
  confirm.onclick=()=>{if(active!==fields)return;const plan=interaction.plan(),why=context.guard(id);if(!plan||why){invalidate(why||'Aucun appoint préparé. Reprends l’aperçu.');return;}
   if(plan.recipe!==id||plan.benchId!==bench.value||plan.crateId!==crate.value){invalidate('La sélection a changé. Reprends l’aperçu.');return;}
   const result=interaction.confirm(context.session(),context.assets(plan.benchId,plan.crateId));confirm.disabled=true;status.textContent=result.why;if(result.ok){clear();context.completed(result,id);}else preview.focus();};
 }
 return {attach,clear,check,invalidate};
}
