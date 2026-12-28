import {ouvrageComparison,ouvrageMapPoint} from './carnet.ts';
import type {State,OuvrageChoice,ouvrageFacts} from './world.ts';
export const ouvrageLabels:Record<OuvrageChoice,string>={
 'cite-ponton':'Fixer au ponton — garder la passe et un nouvel accostage',
 'cite-terrasses':'Fixer aux terrasses — fermer la passe et dégager le terrain',
 'claie-passerelle':'Fixer la claie en passerelle (pas de ponton sud)',
 'claie-ponton':'Amarrer en ponton sud (pas de passerelle)'
};
export function ouvrageOptions(choice:OuvrageChoice):readonly OuvrageChoice[]{return choice.startsWith('cite-')?['cite-ponton','cite-terrasses']:['claie-passerelle','claie-ponton'];}
const ns='http://www.w3.org/2000/svg';
function keyItem(kind:string,label:string){const item=document.createElement('span'),dot=document.createElement('i');item.dataset.ouvrageKey=kind;dot.className='ouvrage-key-symbol '+kind;dot.setAttribute('aria-hidden','true');item.append(dot,label);return item;}
/** Update only the actual admission and landing marker; no map rebuild or focus loss. */
export function reflectOuvrageAdmission(container:HTMLElement,s:State,actual:OuvrageChoice,selected:OuvrageChoice,facts:ReturnType<typeof ouvrageFacts>){
 const admission=container.querySelector<HTMLElement>('[data-ouvrage-admission]');
 const reason=facts.blocked?'Sortie du futur ponton obstruée. Dégage-la avant de fixer.':selected!==actual?'Pour fixer ce choix, reviens à son autre appui physique.':'';
 if(admission){if(admission.textContent!==reason)admission.textContent=reason;admission.hidden=!reason;}
 const svg=container.querySelector<SVGSVGElement>('svg[data-ouvrage-map="after"]'),legend=container.querySelector<HTMLElement>('.ouvrage-key');
 if(!svg||!legend)return;
 let mark=svg.querySelector<SVGCircleElement>('[data-ouvrage-mark="landing"]'),key=legend.querySelector<HTMLElement>('[data-ouvrage-key="landing"]');
 if(!facts.landing){mark?.remove();key?.remove();return;}
 if(!mark){mark=document.createElementNS(ns,'circle');mark.dataset.ouvrageMark='landing';mark.setAttribute('class','ouvrage-mark landing');mark.setAttribute('r','4');svg.append(mark);}
 const point=ouvrageMapPoint(s,facts.landing);
 if(mark.getAttribute('cx')!==String(point.x))mark.setAttribute('cx',String(point.x));if(mark.getAttribute('cy')!==String(point.y))mark.setAttribute('cy',String(point.y));
 if(!key)legend.append(keyItem('landing','Sortie à pied'));
}

/** Consultation only, with no command or world authority. */
export function paintOuvrageComparison(container:HTMLElement,s:State,actual:OuvrageChoice,selected:OuvrageChoice,onSelect:(choice:OuvrageChoice)=>void){
 const comparison=ouvrageComparison(s,selected);container.replaceChildren();if(!comparison)return false;
 const {before,after,frame,boat,berth,landing,garden,facts}=comparison;
 const options=document.createElement('div');options.className='ouvrage-options';options.setAttribute('role','group');options.setAttribute('aria-label','Comparer les deux choix');
 for(const c of ouvrageOptions(actual)){
  const btn=document.createElement('button');btn.type='button';btn.dataset.ouvrageOption=c;
  btn.textContent=c==='cite-ponton'?'Ponton':c==='cite-terrasses'?'Terrasses':c==='claie-ponton'?'Ponton sud':'Passerelle';
  btn.setAttribute('aria-pressed',String(c===selected));btn.addEventListener('click',()=>onSelect(c));options.append(btn);
 }
 const maps=document.createElement('div');maps.className='ouvrage-maps';
 function card(sheet:typeof before,projected:boolean){
  const fig=document.createElement('figure'),caption=document.createElement('figcaption'),svg=document.createElementNS(ns,'svg');
  caption.textContent=projected?'Après (aperçu)':'Aujourd’hui';svg.dataset.ouvrageMap=projected?'after':'before';svg.setAttribute('role','img');svg.setAttribute('aria-label',caption.textContent);svg.setAttribute('viewBox',`${frame.left} ${frame.top} ${frame.width} ${frame.height}`);
  function path(d:string,cls:string){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('class',cls);svg.append(p);}
  path(sheet.extendedCoast??sheet.coast,'ouvrage-shore');for(const contour of [...sheet.contours,...sheet.extendedContours])path(contour,'ouvrage-contour');for(const cross of sheet.crossings)path(cross,'ouvrage-crossing');
  if(projected&&garden)path(garden,'ouvrage-garden');
  function marker(p:{x:number;y:number}|null,kind:string){if(!p)return;const q=document.createElementNS(ns,'circle');q.setAttribute('cx',String(p.x));q.setAttribute('cy',String(p.y));q.setAttribute('r',kind==='boat'?'5':'4');q.setAttribute('class','ouvrage-mark '+kind);q.dataset.ouvrageMark=kind;svg.append(q);}
  const player=sheet.marks.find(m=>m.id==='joueur');marker(player??null,'player');marker(boat,'boat');if(projected){marker(berth,'berth');marker(landing,'landing');}
  fig.append(caption,svg);maps.append(fig);
 }
 card(before,false);card(after,true);
 const legend=document.createElement('p');legend.className='ouvrage-key';
 function key(kind:string,label:string){legend.append(keyItem(kind,label));}
 key('player','Toi');if(boat)key('boat','Canot actuel');if(berth)key('berth','Futur amarrage');if(landing)key('landing','Sortie à pied');if(garden)key('garden','Jardins potentiellement constructibles');
 const boatInfo=document.createElement('p');boatInfo.dataset.ouvrageBoat='';boatInfo.textContent='Canot actuel : '+facts.boatLabel+'. Il ne bougera pas.';
 const consequences=document.createElement('p');consequences.dataset.ouvrageConsequences='';
 if(selected.startsWith('cite-'))consequences.textContent=selected==='cite-ponton'?'La passe restera ouverte. Nouvel accostage en canot. Le quai haut reste accessible à pied.':'La passe sera fermée. Les jardins des terrasses asséchées deviennent constructibles selon les règles de pose. Le quai haut reste accessible à pied.';
 else consequences.textContent=(selected==='claie-passerelle'?'Un passage sec vers les saules. Pas de ponton sud. ':'Un ponton sud pour accoster en canot. Pas de passerelle. ')+(s.aulnaieDigue==='oseraie'?'La digue relie actuellement les saules.':s.aulnaieDigue==='mare'?'La digue relie actuellement la mare.':'La digue n’est pas encore orientée.')+' Elle reste réversible.';
 const admission=document.createElement('p');admission.dataset.ouvrageAdmission='';admission.textContent=facts.blocked?'Sortie du futur ponton obstruée. Dégage-la avant de fixer.':selected!==actual?'Pour fixer ce choix, reviens à son autre appui physique.':'';admission.hidden=!admission.textContent;
 container.append(options,consequences,boatInfo,admission,maps,legend);
 return true;
}
