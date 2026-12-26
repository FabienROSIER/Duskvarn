import type {State} from './world.ts';
type Building=State['buildings'][number];
type Kind='jardin'|'scierie';
/** Existing Blender studio references, not authority, price or placed meshes. */
export const productionComparisonCopy={
 jardin:{label:'Potager',alt:'Potager I : bac simple ; Potager II : treillis haut à croisillons.',url:new URL('../art/renforts-revision/comparatif-jardin.jpg',import.meta.url).href},
 scierie:{label:'Scierie',alt:'Scierie I : traverse haute simple ; Scierie II : joues charpentées et couronne renforcée, même lame.',url:new URL('../art/renforts-revision/comparatif-scierie.jpg',import.meta.url).href},
};
export function productionComparisonEligible(s:State,b:Building){
 return (b.kind==='jardin'||b.kind==='scierie')&&!b.improved&&s.buildings.includes(b);
}
export function appendProductionComparison(card:HTMLElement,b:Building,isCurrent:()=>boolean){
 if(b.kind!=='jardin'&&b.kind!=='scierie')return;
 const copy=productionComparisonCopy[b.kind as Kind];
 const toggle=document.createElement('button');toggle.type='button';toggle.dataset.productionCompare=b.id;
 // Reuse exact Mur presentation-only layout classes, including short landscape.
 const panel=document.createElement('section');panel.className='mur-compare-panel production-compare-panel';panel.id='production-compare-'+b.id;panel.hidden=true;
 const showLabel='Comparer '+copy.label+' I / II';
 toggle.textContent=showLabel;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);
 let figure:HTMLElement|undefined;
 toggle.onclick=()=>{
  if(!isCurrent()){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent=showLabel;return;}
  panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));toggle.textContent=panel.hidden?showLabel:'Replier le comparatif';
  if(!panel.hidden&&!figure){
   figure=document.createElement('figure');const img=document.createElement('img');
   img.alt=copy.alt;img.width=1040;img.height=540;img.loading='lazy';img.decoding='async';img.src=copy.url;
   const names=document.createElement('div');names.className='mur-compare-names';
   for(const name of [copy.label+' I',copy.label+' II']){const span=document.createElement('span');span.textContent=name;names.append(span);}
   const caption=document.createElement('figcaption');caption.textContent='Aperçus studio des vrais modèles Blender · pas un ouvrage posé ni une preuve de disponibilité.';
   figure.append(img,names,caption);panel.append(figure);
  }
 };
 card.append(toggle,panel);
}
