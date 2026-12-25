import {stock,type State} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
/** Recipe presentation only; upgrades remain the native global bench2 recipe. */
export const benchComparisonCopy={
 alt:'Établi I : plateau simple ; Établi II : butée arrière et renfort en X sous le plateau.',
 caption:'Aperçus studio des vrais modèles Blender · pas un ouvrage posé ni une preuve de disponibilité.',
};
/** Same historical shore ownership as the original bench plan shortcut. */
export function benchOnCurrentShore(s:State){return s.buildings.some(b=>b.kind==='etabli'&&legacyBuildingShore(b)===s.region);}
export function benchComparisonEligible(s:State,recipe:string){return recipe==='bench2'&&!stock(s).bench2&&benchOnCurrentShore(s);}
const studioUrl=new URL('../art/renforts-revision/comparatif-etabli.jpg',import.meta.url).href;
export function appendBenchComparison(card:HTMLElement,isCurrent:()=>boolean){
 const wrapper=document.createElement('div');wrapper.className='bench-compare';
 const toggle=document.createElement('button');toggle.type='button';toggle.dataset.benchCompare='bench2';
 const panel=document.createElement('section');panel.className='mur-compare-panel bench-compare-panel';panel.id='bench-compare-panel';panel.hidden=true;
 toggle.textContent='Comparer Établi I / II';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);
 let figure:HTMLElement|undefined;
 toggle.onclick=()=>{
  if(!isCurrent()){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='Comparer Établi I / II';return;}
  panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));toggle.textContent=panel.hidden?'Comparer Établi I / II':'Replier le comparatif';
  if(!panel.hidden&&!figure){
   figure=document.createElement('figure');const img=document.createElement('img');
   img.alt=benchComparisonCopy.alt;img.width=1040;img.height=540;img.loading='lazy';img.decoding='async';img.src=studioUrl;
   const names=document.createElement('div');names.className='mur-compare-names';
   for(const name of ['Établi I','Établi II']){const span=document.createElement('span');span.textContent=name;names.append(span);}
   const caption=document.createElement('figcaption');caption.textContent=benchComparisonCopy.caption;
   figure.append(img,names,caption);panel.append(figure);
  }
 };
 wrapper.append(toggle,panel);card.append(wrapper);
}
