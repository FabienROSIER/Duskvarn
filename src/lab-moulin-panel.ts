import {assembleFromMoulin,chargeMoulin,installMoulin,MOULIN_COST,moulinView,setMoulinEnabled,takeMoulinPlanks,uninstallMoulin,type MoulinSession} from './lab-moulin-relais.ts';
import {inspectMoulinInstall,maxMoulinCharge,moulinStatusText,rackRecipe} from './lab-moulin-app.ts';
import {dist,stock,type State} from './world.ts';
type ModelStatus='attente'|'chargement'|'erreur'|'blender';
type Result={ok:boolean;why:string};
type Building=State['buildings'][number];
export type MoulinPanelOptions={model:ModelStatus;retry:()=>void;apply:(op:()=>Result,action:string)=>void;fork?:(sawId:string,crateId:string)=>void;stable?:boolean};
export const moulinPrice=MOULIN_COST.bois+' bois + '+MOULIN_COST.pierre+' pierres + '+MOULIN_COST.planche+' planches + '+MOULIN_COST.corde+' corde';
export function drawMoulinCard(card:HTMLElement,m:MoulinSession,b:Building,{model,retry,apply,fork,stable}:MoulinPanelOptions){
 const w=m.cloches.world,v=moulinView(m),owned=m.moulin?.sawId===b.id;
 const section=document.createElement('section');section.className='moulin-card';section.setAttribute('aria-label','Moulin des relais');card.append(section);
 const title=document.createElement('h3');title.textContent='Moulin des relais · optionnel';section.append(title);
 const p=(text:string,id?:string)=>{const line=document.createElement('p');line.textContent=text;if(id)line.id=id;section.append(line);return line;};
 function button(action:string,label:string,callback:()=>void,disabled=false){
  const btn=document.createElement('button');btn.type='button';btn.dataset.moulin=action;btn.textContent=label;btn.disabled=disabled;btn.onclick=callback;section.append(btn);return btn;
 }
 if(owned&&v){
  p(model==='blender'?'Moulin prêt.':model==='erreur'?'Modèle du moulin indisponible. Les réglages et le stock sont conservés.':'Chargement du modèle du moulin…','moulin-visual');
  if(model==='erreur')button('retry','Réessayer le modèle',retry);
  p('Rack · '+v.rack+' / 12 planches · Casier lié · '+v.source+' bois','moulin-reserve');
  p(moulinStatusText(v.status,v.wind?.clearFraction??1,!!v.wind?.screen),'moulin-status');
  p('Lot de 3 · '+Math.floor(100*v.dose/v.duration)+' % · Le monde avance en jeu, pas dans ce menu ni hors ligne.','moulin-dose');
  button('toggle',v.enabled?'Arrêter la transmission':'Mettre en marche',()=>apply(()=>setMoulinEnabled(m,!v.enabled),'toggle'));
  const limit=maxMoulinCharge(m);
  if(limit){
   const quantity=document.createElement('select');quantity.id='moulin-charge-size';quantity.setAttribute('aria-label','Bois à déposer en une fois');
   for(const n of [...new Set([3,6,9,limit].filter(n=>n<=limit))]){
    const option=document.createElement('option');option.value=String(n);option.textContent=n+' bois';quantity.append(option);
   }
   quantity.value=String(limit);section.append(quantity);
   button('charge','Déposer au casier lié',()=>apply(()=>chargeMoulin(m,Number(quantity.value)),'charge'));
  }
  else p('Pour charger : approche le casier lié avec du bois et de la place.');
  const available=Math.min(v.rack,99-stock(w).planche);
  button('take','Retirer '+available+' planche'+(available>1?'s':'')+' du rack',()=>apply(()=>takeMoulinPlanks(m,available),'take'),!available);
  p('Scierie liée : le sciage manuel reste possible sur une autre scierie ou après démontage.');
  button('uninstall','Démonter · rendre '+moulinPrice,()=>apply(()=>uninstallMoulin(m),'uninstall'),v.enabled||v.rack>0||v.dose>0);
  return;
 }
 if(m.moulin){p('Une autre scierie porte déjà le moulin. Celle-ci reste manuelle.');return;}
 const offer=inspectMoulinInstall(m,b.id);
 p('Installation · '+moulinPrice,'moulin-price');
 p('Le lot reste à 3 bois → 3 planches. Le moulin enchaîne au vent tant que la vraie liaison et le rack le permettent.');
 if(!offer.candidates.length){p(offer.reason,'moulin-status');return;}
 const select=document.createElement('select');select.id='moulin-casier';select.setAttribute('aria-label','Casier à relier');section.append(select);
 for(const box of offer.candidates){
  const option=document.createElement('option');option.value=box.id;option.textContent='Casier n° '+box.id.slice(5)+' · '+dist(b,box).toFixed(1).replace('.',',')+' m';select.append(option);
 }
 if(model==='erreur'){p('Modèle du moulin indisponible : aucun montage ni dépense.','moulin-status');button('retry','Réessayer le modèle',retry);}
 else if(model!=='blender')p('Chargement du modèle du moulin…','moulin-status');
 const a=stock(w),funded=w.bag.bois>=MOULIN_COST.bois&&w.bag.pierre>=MOULIN_COST.pierre&&a.planche>=MOULIN_COST.planche&&a.corde>=MOULIN_COST.corde;
 if(!funded)p('Matériaux d’installation manquants.');
 const installLabel='Installer le moulin';
 const confirm=button('install',installLabel,()=>{
  if(confirm.dataset.confirm!=='yes'){
   confirm.dataset.confirm='yes';
   confirm.textContent='Confirmer · '+moulinPrice;
   const note=p(fork?'Une nouvelle sauvegarde contiendra le moulin et son coût. Le carnet d’origine et son secours restent intacts.':
     stable?'Le coût sera prélevé dans cette sauvegarde.':'Le coût sera prélevé dans cette sauvegarde de test. Les carnets ordinaires ne sont pas modifiés.','moulin-confirm-info');
   confirm.before(note);confirm.setAttribute('aria-describedby',note.id);
   return;
  }
  if(fork){fork(b.id,select.value);return;}
  apply(()=>{
   if(model!=='blender'||!inspectMoulinInstall(m,b.id).candidates.some(box=>box.id===select.value))
    return {ok:false,why:'Le modèle ou la liaison du casier n’est plus disponible.'};
   return installMoulin(m,b.id,select.value);
  },'install');
 },model!=='blender'||!funded);
 select.addEventListener('change',()=>{delete confirm.dataset.confirm;confirm.textContent=installLabel;confirm.removeAttribute('aria-describedby');section.querySelector('#moulin-confirm-info')?.remove();});
}
export function rackRecipeAction(m:MoulinSession,id:string,run:(op:()=>Result)=>void){
 const use=rackRecipe(m,id);
 if(!use)return null;
 const button=document.createElement('button');button.type='button';button.dataset.moulinRecipe=id;
 button.textContent='Fabriquer avec '+use+' planche'+(use>1?'s':'')+' du rack';
 button.onclick=()=>run(()=>assembleFromMoulin(m,id));
 return button;
}
