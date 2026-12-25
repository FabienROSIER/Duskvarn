/** Private development-mode DOM adapter; no new renderer or input loop. */
import type {Group} from 'three';
import {createJ6ScenePreviewLab,type J6SceneContext} from './construction-j6-scene-preview-lab.ts';
import {j6CatalogueCards} from './construction-j6-ui.ts';
import {constructionRetryUrl} from './construction-blender.ts';
import type {State} from './world.ts';
type Kind='D'|'L';
type Context=J6SceneContext&{bounds(root:Group):unknown};
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const ns='http://www.w3.org/2000/svg';
const cards=j6CatalogueCards().filter(c=>c.kind==='D'||c.kind==='L');
export function installJ6LabPanel(context:Context,canvas:HTMLCanvasElement,pick:(kind:Kind)=>void,changed:()=>void){
 const core=createJ6ScenePreviewLab(context,async (attempt,signal)=>{const response=await fetch(constructionRetryUrl(new URL('./assets/construction-j6-dl.glb',import.meta.url).href,attempt),{signal});if(!response.ok)throw Error('GLB J6 indisponible');return response.arrayBuffer();});
 const panel=get('build-panel'),grid=panel.querySelector('[data-build-family=structure] .build-family-grid')!,defs=document.querySelector('symbol#plan-j2-kit')!.parentElement!;
 const buttons:HTMLButtonElement[]=[];let kind:Kind|null=null,mode:'fixed'|'toe'='fixed',perimeter:'left'|'right'|undefined;
 for(const c of cards){
  const symbol=document.createElementNS(ns,'symbol'),path=document.createElementNS(ns,'path');symbol.id=c.icon.id;symbol.setAttribute('viewBox',c.icon.viewBox);path.setAttribute('d',c.icon.path);symbol.append(path);defs.append(symbol);
  const wrapper=document.createElement('div'),b=document.createElement('button'),svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');wrapper.className='build-card';b.type='button';b.id='j6-lab-'+c.kind.toLowerCase();b.setAttribute('aria-label',`${c.label} · aperçu LAB`);b.setAttribute('aria-pressed','false');svg.setAttribute('class','icon');svg.setAttribute('viewBox',c.icon.viewBox);svg.setAttribute('aria-hidden','true');use.setAttribute('href','#'+c.icon.id);svg.append(use);b.append(svg);const meta=document.createElement('span');meta.className='build-card-meta';meta.textContent='LAB · '+c.detail;b.append(meta,c.label);b.onclick=()=>pick(c.kind as Kind);wrapper.append(b);grid.append(wrapper);buttons.push(b);
 }
 const controls=document.createElement('div');controls.id='j6-lab-controls';controls.hidden=true;controls.className='floor-placement';
 function control(id:string,label:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.onclick=fn;controls.append(b);return b;}
 const foundation=control('j6-lab-foundation','Assise fixe',()=>{mode=mode==='fixed'?'toe':'fixed';foundation.textContent=mode==='fixed'?'Assise fixe':'Assise pied';changed();});
 const edge=control('j6-lab-perimeter','Périmètre : aucun',()=>{perimeter=perimeter===undefined?'left':perimeter==='left'?'right':undefined;edge.textContent='Périmètre : '+(perimeter==='left'?'gauche':perimeter==='right'?'droite':'aucun');changed();});
 const retry=control('j6-lab-retry','Réessayer',()=>{if(core.retry())changed();});retry.hidden=true;
 const facts=document.createElement('p');facts.id='j6-lab-facts';facts.className='build-help';facts.hidden=true;get('build-options').append(controls,facts);
 const style=document.createElement('style');style.textContent=`#build-panel[data-j6-lab-active=true] #build-help{display:none}#j6-lab-controls{flex-wrap:wrap}#j6-lab-controls button{min-height:44px;min-width:44px}#build-panel[data-j6-lab-active=true] .placement button{min-height:44px} @media(max-width:900px) and (max-height:520px){#build-panel[data-j6-lab-active=true] #build-compact-bar{display:flex;align-items:center;justify-content:space-between;gap:4px}#build-panel[data-j6-lab-active=true][data-catalogue=compact] #build-catalogue{display:none}#build-panel[data-j6-lab-active=true] #change-build-plan{min-height:44px;min-width:44px}#build-panel[data-j6-lab-active=true] #build-compact-bar .icon{width:22px;height:22px}#build-panel[data-j6-lab-active=true][data-catalogue=ouvert] :is(.placement,.build-status-row,#j6-lab-controls,#j6-lab-facts){display:none}}`;document.head.append(style);
 const set=(el:HTMLElement,value:string)=>{if(el.textContent!==value)el.textContent=value;};
 function reflect(browsing:boolean){if(!kind)return;const c=cards.find(c=>c.kind===kind)!;panel.dataset.j6LabActive='true';set(get('build-title'),browsing?'Choisir un plan':'Aperçu J6 LAB');set(get('build-selected-name'),c.label);get('build-selected-icon').setAttribute('href','#'+c.icon.id);controls.hidden=browsing;facts.hidden=browsing;edge.hidden=kind!=='L';for(const b of buttons)b.setAttribute('aria-pressed',String(b.id==='j6-lab-'+kind.toLowerCase()));}
 function decorate(){if(!kind)return;for(const id of ['survey-open','survey-align','use-build-crate','snap','build-anchor-status'])get(id).hidden=true;get('rotate').hidden=false;const place=get<HTMLButtonElement>('place');place.disabled=true;set(place,'Pose indisponible');place.classList.remove('primary');}
 function clearData(){delete canvas.dataset.j6LabStatus;delete canvas.dataset.j6LabBounds;delete canvas.dataset.j6LabKind;}
 function update(s:State,pose:{x:number;z:number;a:number},allowed:boolean,now:number){if(!kind)return;const v=core.refresh(s,{action:'new',kind,pose,mode,...(kind==='L'&&perimeter?{perimeter}:{})},allowed,now);canvas.dataset.j6LabStatus=v.status;canvas.dataset.j6LabKind=kind;const status=get('build-placement-status');set(status,v.reason);status.dataset.valid=String(v.status==='readonly');retry.hidden=v.status!=='unavailable';set(facts,[v.quote?.lines.map(l=>`${l.source} · ${l.label}`).join(' / '),v.facts?.modeLabel,v.facts?.perimeterLabel,v.facts?.caps.map(c=>c.label).join(' · '),v.facts?.connection].filter(Boolean).join(' · '));decorate();}
 function afterFrame(){const root=core.status().root;if(kind&&root?.parent===context.stage){const b=context.bounds(root);if(b)canvas.dataset.j6LabBounds=JSON.stringify(b);else delete canvas.dataset.j6LabBounds;}else delete canvas.dataset.j6LabBounds;}
 function leave(){kind=null;core.leave();delete panel.dataset.j6LabActive;controls.hidden=facts.hidden=true;for(const b of buttons)b.setAttribute('aria-pressed','false');clearData();}
 function select(next:Kind){leave();kind=next;mode='fixed';perimeter=undefined;foundation.textContent='Assise fixe';edge.textContent='Périmètre : aucun';retry.hidden=true;reflect(false);decorate();}
 function suspend(){if(kind){core.suspend();clearData();decorate();}}
 return Object.freeze({active:()=>kind!==null,select,leave,suspend,reflect,decorate,update,afterFrame});
}
export type J6LabPanel=ReturnType<typeof installJ6LabPanel>;
