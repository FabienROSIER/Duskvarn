import {assemblyDetails} from './construction-diagnostic-presentation.ts';
import {materialQuantity} from './resource-gather.ts';
import {assemblyRampMarkers,type AssemblyFailure} from './construction-mezzanine-assembly.ts';
import {j6CatalogueCards,j6ReferenceLabel,j6RemovalLabel,j6LiveNotice} from './construction-j6-ui.ts';
import {atSea,readJ6OccupiedSupport,type State,type J6LiveTicket} from './world.ts';
import type {AuthorityIntent} from './construction-mezzanine-authority.ts';
import type {createJ6LiveRenderLab} from './construction-j6-live-render-lab.ts';
type CloseReason='cancel'|'paid'|'invalid';
type Ports={state():State;available():boolean;scope():object;controller():ReturnType<typeof createJ6LiveRenderLab>|undefined;aim(x:number,y:number):{x:number;z:number}|null;open():void;close(reason:CloseReason):void;reopen():void;save():boolean|Promise<boolean>;canvas:HTMLCanvasElement;lab:boolean;launchParent:HTMLElement;retry():Promise<boolean>};
const css=`
#j6-lab-panel{position:fixed;right:8px;bottom:8px;width:min(315px,68vw);max-height:62vh;overflow:hidden;display:flex;flex-direction:column;z-index:40;color:#f8ecd5;background:#1d3335f2;border:1px solid #aeb995;border-radius:10px;padding:8px;font-size:13px;touch-action:pan-y}
#j6-lab-panel[hidden],#j6-lab-open[hidden]{display:none}
#j6-lab-panel button,#j6-lab-panel select{min-width:44px;min-height:44px;background:#304b4d;color:#fff4d9;border:1px solid #aeb995;border-radius:7px;padding:4px}
#j6-lab-panel button:disabled{opacity:.45}
#j6-lab-panel button[aria-pressed=true]{border-color:#ffe7a4;background:#536348}
#j6-lab-panel .j6-row{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0}
#j6-lab-panel .j6-row button{flex:1}
#j6-lab-panel .j6-card{display:flex;align-items:center;gap:2px;justify-content:center;flex:1}
#j6-lab-panel .j6-card svg{width:24px;height:24px;flex-shrink:0}
#j6-lab-panel .j6-scroll{overflow:auto;min-height:0;touch-action:pan-y}
#j6-lab-panel [role=status]{flex-shrink:0;margin:3px 0;padding:2px 0}
body:has(#j6-lab-panel:not([hidden])) :is(#tools,#joystick,.cameras,.messages){visibility:hidden}
@media (max-width:500px){#j6-lab-panel .j6-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}#j6-lab-panel .j6-card{justify-content:flex-start;min-width:0}#j6-lab-panel .j6-card svg{width:20px;height:20px}}
#j6-lab-panel .j6-confirm{position:sticky;bottom:0;background:#1d3335;display:flex;gap:4px}
#j6-lab-panel .j6-confirm button{flex:1}
`;
const make=(tag:string)=>document.createElement(tag),button=(label:string,id:string)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.id=id;return b;};
export function createJ6LiveApp(p:Ports){
 const style=make('style');style.textContent=css;document.head.append(style);
 const launch=button('Mezzanine','j6-lab-open'),panel=make('section');panel.id='j6-lab-panel';panel.hidden=true;panel.setAttribute('aria-label',p.lab?'Construction mezzanine LAB':'Construction mezzanine');launch.hidden=true;
 // A real catalogue entry in Structure and floors. No synthetic Build kind or
 // fixed price is introduced; the selected native J6 element gives its quote.
 const launchCard=make('div');launchCard.className='build-card';launchCard.dataset.j6MenuCard='';launchCard.hidden=true;
 const launchIcon=document.createElementNS('http://www.w3.org/2000/svg','svg'),launchPath=document.createElementNS(launchIcon.namespaceURI,'path'),icon=j6CatalogueCards()[0]!.icon;
 launchIcon.setAttribute('class','icon');launchIcon.setAttribute('viewBox',icon.viewBox);launchIcon.setAttribute('aria-hidden','true');for(const [k,v] of Object.entries({d:icon.path,fill:'none',stroke:'currentColor','stroke-width':'1.55'}))launchPath.setAttribute(k,v);launchIcon.append(launchPath);
 const launchMeta=make('span');launchMeta.className='build-card-meta';launchMeta.textContent='Coût selon le terrain';launch.prepend(launchIcon,launchMeta);launchCard.append(launch);p.launchParent.append(launchCard);
 const title=make('strong');title.textContent=p.lab?'Mezzanine · mode LAB':'Mezzanine · structure en bois';title.tabIndex=-1;const status=make('p');status.setAttribute('role','status');
 const choices=make('div');choices.className='j6-row j6-cards';const cards=new Map<string,HTMLButtonElement>();
 for(const card of j6CatalogueCards()){const b=button(card.label,'j6-kind-'+card.kind.toLowerCase());b.className='j6-card';b.setAttribute('aria-pressed','false');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',card.icon.viewBox);svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');for(const [k,v] of Object.entries({d:card.icon.path,fill:'none',stroke:'currentColor','stroke-width':'1.55'}))path.setAttribute(k,v);svg.append(path);b.prepend(svg);choices.append(b);cards.set(card.kind,b);b.onclick=()=>{kind=card.kind;removeId='';invalidate();refresh();};}
 const ref=document.createElement('select');ref.id='j6-reference';ref.setAttribute('aria-label','Ouvrage');
 const modeButton=button('Pied','j6-datum-mode'),perimeterButton=button('Gauche','j6-perimeter'),rotate=button('Pivoter','j6-rotate'),quote=button('Préparer','j6-prepare'),remove=document.createElement('select');remove.id='j6-remove';remove.setAttribute('aria-label','Démonter un élément');
 const row=make('div');row.className='j6-row';row.append(ref,modeButton,perimeterButton,rotate);const row2=make('div');row2.className='j6-row';row2.append(remove,quote);
 const confirm=button('Poser ici','j6-confirm'),cancel=button('Retour aux plans','j6-cancel'),retry=button('Réessayer les modèles','j6-retry');const bottom=make('div');bottom.className='j6-confirm';bottom.append(confirm,cancel);
 const details=document.createElement('details'),detailSummary=make('summary'),detailText=make('p');details.className='structure-details';details.id='j6-structure-details';details.hidden=true;detailSummary.textContent='Détails des appuis';details.append(detailSummary,detailText);
 const scroll=make('div');scroll.className='j6-scroll';scroll.append(choices,row,row2,details);panel.append(title,scroll,status,retry,bottom);document.body.append(panel);
 let returnToPlans:{owner:State;scope:object}|undefined;
 let owner:State|undefined,scope:object|undefined,kind:'D'|'L'|'B'|'H'='D',angle=0,mode:'toe'|'fixed'='toe',perimeter:'left'|'right'='left',point:{x:number;z:number}|undefined,ticket:J6LiveTicket|undefined,selectedRef='',removeId='',notice='',pendingSave=false,saveInFlight=false,press:{id:number;x:number;y:number}|undefined;
 const active=()=>!panel.hidden;
 let structureFailure:AssemblyFailure|undefined;
 function invalidate(){p.controller()?.clearSelection();ticket=undefined;notice='';confirm.disabled=true;structureFailure=undefined;details.hidden=true;details.open=false;detailText.textContent='';}
 function close(reason:CloseReason='invalid'){
  if(reason==='cancel'&&!valid())reason='invalid';returnToPlans=reason==='cancel'?{owner:owner!,scope:scope!}:undefined;
  invalidate();panel.hidden=true;owner=undefined;scope=undefined;press=undefined;point=undefined;p.close(reason);refresh();
 }
 function valid(){return active()&&owner===p.state()&&scope===p.scope()&&!atSea(owner!)&&owner?.region==='home'&&!readJ6OccupiedSupport(owner!)&&!document.hidden;}
 function setOptions(el:HTMLSelectElement,items:Array<{value:string;label:string}>,selected:string){const stamp=JSON.stringify(items);if(el.dataset.items!==stamp){el.dataset.items=stamp;el.replaceChildren(...items.map(q=>{const o=document.createElement('option');o.value=q.value;o.textContent=q.label;return o;}));}el.value=selected;}
 function refresh(){
  const controller=p.controller(),s=p.state(),modelStatus=p.canvas.dataset.j6LabStatus,modelsReady=modelStatus==='ready'&&controller?.status()==='ready';
  launchCard.hidden=launch.hidden=active()||!p.available();launch.disabled=modelStatus==='loading';
  if(!active())return;
  if(!valid()){close();return;}
  const refs=s.j6?.version===2?s.j6.references:[];
  if(selectedRef&&!refs.some(v=>v.reference.id===selectedRef))selectedRef='';
  for(const [k,b] of cards){b.setAttribute('aria-pressed',String(k===kind&&!removeId));b.disabled=!!removeId||(!selectedRef&&(k==='B'||k==='H'));}
  setOptions(ref,[{value:'',label:'Nouvel ouvrage'},...refs.map(v=>({value:v.reference.id,label:j6ReferenceLabel(v.reference.id,v.members.map(m=>m.kind))}))],selectedRef);
  modeButton.hidden=perimeterButton.hidden=rotate.hidden=!!selectedRef||!!removeId;modeButton.textContent=mode==='toe'?'Pied':'Fixe';perimeterButton.textContent=perimeter==='left'?'Gauche':'Droite';rotate.textContent='Pivoter '+Math.round(angle*180/Math.PI)+'°';
  if(selectedRef&&!removeId&&kind==='L')perimeterButton.hidden=false;
  setOptions(remove,[{value:'',label:'Pas de démontage'},...refs.flatMap(v=>v.members.map(m=>({value:m.id,label:j6RemovalLabel(v.reference.id,m.kind)})))],removeId);
  retry.hidden=modelsReady||modelStatus==='loading';quote.disabled=pendingSave||!modelsReady||(!removeId&&!selectedRef&&!point);
  confirm.textContent=ticket?.direction==='refund'?'Démonter':'Poser ici';confirm.disabled=pendingSave||!ticket||!controller?.presented(s,ticket);
  const plan=ticket?.direction==='debit'?ticket.preview.plans.find(x=>x.refId===ticket!.refId)?.plan:undefined;const detail=assemblyDetails(plan,structureFailure).map(j6LiveNotice).join('\n');details.hidden=!detail||pendingSave;if(details.hidden)details.open=false;if(detailText.textContent!==detail)detailText.textContent=detail;
  if(pendingSave)status.textContent='Montage puis enregistrement…';else if(ticket){const cost=ticket.cost,plan=ticket.preview.plans.find(x=>x.refId===ticket!.refId)?.plan,ramp=plan&&ticket.direction==='debit'?assemblyRampMarkers(plan):undefined;status.textContent=(ticket.direction==='refund'?'Remboursés : ':'Coût : ')+(['bois','pierre','planche','corde'] as const).map(k=>materialQuantity(k,cost[k])).join(' · ')+' · '+(confirm.disabled?'rendu à attendre':'aperçu prêt')+(ramp?' · Pied, haut et sortie repérés.':'');}
  else status.textContent=!modelsReady?(modelStatus==='error'?'Modèles 3D indisponibles · réessaie sans débit.':'Chargement des deux modèles 3D…'):j6LiveNotice(notice)||(!selectedRef&&!removeId?'Vise le terrain. Choisis l’orientation puis Préparer.':'Préparer le raccord ou le démontage, puis confirmer.');
 }
 function intent():AuthorityIntent|undefined{if(removeId)return {action:'remove',memberId:removeId};if(selectedRef)return {action:'add',refId:selectedRef,kind,...(kind==='L'?{perimeter}:{})};if(point&&(kind==='D'||kind==='L'))return {action:'new',kind,pose:{...point,a:angle},mode,...(kind==='L'?{perimeter}:{})};}
 function prepare(){if(!valid()||pendingSave||p.canvas.dataset.j6LabStatus!=='ready')return;invalidate();const i=intent(),controller=p.controller();if(!i||!controller)return;const q=controller.prepare(owner!,i);if(q.ok)ticket=q.ticket;else {const diagnostic='diagnostic'in q?q.diagnostic as AssemblyFailure|undefined:undefined;structureFailure=diagnostic;notice=diagnostic?.why??q.why;}refresh();}
 launch.onclick=()=>{if(!p.available()||p.canvas.dataset.j6LabStatus==='loading')return;owner=p.state();scope=p.scope();point=undefined;ticket=undefined;selectedRef='';removeId='';kind='D';angle=0;p.open();panel.hidden=false;if(p.canvas.dataset.j6LabStatus==='waiting')void p.retry().then(()=>refresh());refresh();title.focus({preventScroll:true});};
 ref.onchange=()=>{selectedRef=ref.value;removeId='';point=undefined;if(!selectedRef&&(kind==='B'||kind==='H'))kind='D';invalidate();refresh();};
 remove.onchange=()=>{removeId=remove.value;invalidate();refresh();};
 modeButton.onclick=()=>{mode=mode==='toe'?'fixed':'toe';invalidate();refresh();};perimeterButton.onclick=()=>{perimeter=perimeter==='left'?'right':'left';invalidate();refresh();};rotate.onclick=()=>{angle=(angle+Math.PI/4)%(2*Math.PI);invalidate();refresh();};
 quote.onclick=prepare;retry.onclick=()=>{invalidate();void p.retry().then(()=>refresh());};cancel.onclick=()=>{if(!pendingSave)close('cancel');};
 confirm.onclick=()=>{if(!valid()||pendingSave||!ticket)return;const controller=p.controller();if(!controller?.ready(owner!,ticket))return;const r=controller.confirm(owner!,ticket);ticket=undefined;if(r.ok){pendingSave=true;notice=r.why;}else notice=r.why;refresh();};
 p.canvas.addEventListener('pointerdown',e=>{if(valid()&&!selectedRef&&!removeId&&!pendingSave&&e.isPrimary&&e.button===0){press={id:e.pointerId,x:e.clientX,y:e.clientY};e.stopImmediatePropagation();e.preventDefault();}},true);
 p.canvas.addEventListener('pointerup',e=>{if(!press||e.pointerId!==press.id)return;const a=press;press=undefined;e.stopImmediatePropagation();e.preventDefault();if(!valid()||Math.hypot(e.clientX-a.x,e.clientY-a.y)>8)return;const hit=p.aim(e.clientX,e.clientY);invalidate();if(hit)point={x:Math.round(hit.x*10)/10,z:Math.round(hit.z*10)/10};else point=undefined;refresh();},true);
 p.canvas.addEventListener('pointercancel',()=>{press=undefined;});window.addEventListener('blur',()=>{returnToPlans=undefined;if(active()&&!pendingSave)close();});document.addEventListener('visibilitychange',()=>{if(document.hidden){returnToPlans=undefined;if(active()&&!pendingSave)close();}});
 window.addEventListener('keydown',e=>{if(active()&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!pendingSave)close('cancel');}},true);
 return Object.freeze({active,close,frame(){
  if(pendingSave&&!saveInFlight&&p.controller()?.paidDrawn(p.state())){const paidOwner=owner,paidScope=scope;const finish=(ok:boolean)=>{saveInFlight=false;pendingSave=false;if(owner!==paidOwner||scope!==paidScope||p.state()!==paidOwner||p.scope()!==paidScope)return;if(ok)close('paid');else{notice='Carnet non enregistré · conserve cette partie et utilise Pause pour sauvegarder.';refresh();}};const result=p.save();if(typeof result==='boolean')finish(result);else{saveInFlight=true;void result.then(finish,()=>finish(false));}}
  // Revoking any quote also revokes the paid draw witness. Wait for the next
  // genuine paid frame, not a bypass of the existing construction guard.
  const back=returnToPlans;if(back){if(back.owner!==p.state()||back.scope!==p.scope()||document.hidden)returnToPlans=undefined;
    else if(!back.owner.j6||p.controller()?.paidDrawn(back.owner)){returnToPlans=undefined;p.reopen();refresh();if(!launch.hidden)launch.focus({preventScroll:true});}}
  refresh();
 }});
}
