import type {State} from './world.ts';
type Building=State['buildings'][number];
/** Studio reference only, independent of purchase or transport authority. */
export const murComparisonCopy={
 alt:'Mur I : traverse diagonale simple ; Mur II : renfort en X et ligature centrale.',
 caption:'Aperçus studio des vrais modèles Blender · pas un ouvrage posé ni une preuve de disponibilité.',
};
export function murComparisonEligible(s:State,b:Building){
 return b.kind==='mur'&&!b.braced&&s.buildings.includes(b);
}
const studioUrl=new URL('../art/renforts-revision/comparatif-mur.jpg',import.meta.url).href;
export function appendMurComparison(card:HTMLElement,b:Building,isCurrent:()=>boolean){
 const toggle=document.createElement('button');toggle.type='button';toggle.dataset.murCompare=b.id;
 const panel=document.createElement('section');panel.className='mur-compare-panel';panel.id='mur-compare-'+b.id;panel.hidden=true;
 toggle.textContent='Comparer Mur I / II';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);
 let figure:HTMLElement|undefined;
 toggle.onclick=()=>{
  if(!isCurrent()){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='Comparer Mur I / II';return;}
  panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));toggle.textContent=panel.hidden?'Comparer Mur I / II':'Replier le comparatif';
  if(!panel.hidden&&!figure){
   figure=document.createElement('figure');const img=document.createElement('img');
   img.alt=murComparisonCopy.alt;img.width=1040;img.height=540;img.loading='lazy';img.decoding='async';
   // No <img src> until the user opens this disclosure; no model request here.
   img.src=studioUrl;
   const names=document.createElement('div');names.className='mur-compare-names';
   for(const name of ['Mur I','Mur II']){const span=document.createElement('span');span.textContent=name;names.append(span);}
   const caption=document.createElement('figcaption');caption.textContent=murComparisonCopy.caption;
   figure.append(img,names,caption);panel.append(figure);
  }
 };
 card.append(toggle,panel);
}
