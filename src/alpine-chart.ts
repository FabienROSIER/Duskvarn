/** Read-only alpine chart. Real anchors stay in the native atlas coordinate
 * system; the numbered badges are a separate, screen-friendly layout. */
import {mapRange} from './carnet.ts';
import type {alpineJournal} from './alpine-journal.ts';
type Chart=NonNullable<ReturnType<typeof alpineJournal>>;
type Point={x:number;y:number};
const ns='http://www.w3.org/2000/svg';
const svg=(name:string,attrs:Record<string,string>)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
const pos=(p:Point)=>`${p.x} ${p.y}`;
export function renderAlpineChart(data:Chart){
 const root=document.createElement('section'),heading=document.createElement('p'),legend=document.createElement('div'),detail=document.createElement('p');
 root.className='alpine-chart-sheet';heading.className='alpine-chart-heading';heading.textContent=(data.atSea?'Ton canot · En mer':'Toi · À pied')+' · Cap '+data.headingLabel;
 legend.className='alpine-chart-legend';legend.setAttribute('aria-label','Choisir un repère connu');detail.className='alpine-chart-selection';detail.setAttribute('aria-live','polite');
 const e=svg('svg',{viewBox:'0 0 300 260',role:'img','aria-label':'Carte alpine · repères connus',class:'alpine-chart alpine-chart-readable'});
 const [left,top,width,height]=data.viewBox.split(' ').map(Number),scale=Math.min(254/width,208/height),tx=(300-width*scale)/2-left*scale,ty=30+(208-height*scale)/2-top*scale;
 const project=(p:Point):Point=>({x:tx+p.x*scale,y:ty+p.y*scale});
 const coast=svg('g',{transform:`translate(${tx} ${ty}) scale(${scale})`});
 for(const d of data.coasts)coast.append(svg('path',{d,fill:'#b1ac7f',stroke:'#69745e','stroke-width':'.8','vector-effect':'non-scaling-stroke'}));e.append(coast);
 const north=svg('g',{'data-chart-north':'true',transform:'translate(284 15)'}),n=svg('text',{x:'0',y:'-3','text-anchor':'middle',class:'alpine-chart-inscription'});n.textContent='N';north.append(n,svg('path',{d:'M0 0L4 10 0 7 -4 10Z',class:'alpine-chart-north'}));e.append(north);
 const me=data.marks[0],at=project(me),occupied:Point[]=[at],buttons=new Map<HTMLButtonElement,{mark:Chart['marks'][number];pin:SVGElement}>();
 const fits=(p:Point)=>p.x>=15&&p.x<=285&&p.y>=32&&p.y<=232&&occupied.every(q=>Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y))>=26);
 function locate(anchor:Point){
  const offsets=[{x:0,y:0}];for(const r of [30,48,67])for(const [x,y] of [[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[0,1],[1,0],[-1,0]])offsets.push({x:x*r,y:y*r});
  const near=offsets.map(p=>({x:anchor.x+p.x,y:anchor.y+p.y})).find(fits);if(near)return near;
  // Finite map (at most seven known points). The grid guarantees room even
  // when several true anchors coincide; pick the nearest free badge slot.
  const grid:Point[]=[];for(let y=32;y<=232;y+=28)for(let x=15;x<=285;x+=28)grid.push({x,y});
  return grid.filter(fits).sort((a,b)=>Math.hypot(a.x-anchor.x,a.y-anchor.y)-Math.hypot(b.x-anchor.x,b.y-anchor.y))[0]??anchor;
 }
 function pin(mark:Chart['marks'][number],p:Point){return svg('g',{'data-chart-pin':mark.id,'data-native-x':String(mark.x),'data-native-y':String(mark.y),transform:`translate(${pos(p)})`,'data-selected':'false'});}
 for(const [i,mark] of data.marks.slice(1).entries()){
  const anchor=project(mark),p=locate(anchor),g=pin(mark,p);occupied.push(p);
  if(p.x!==anchor.x||p.y!==anchor.y)e.append(svg('path',{d:`M${pos(anchor)}L${pos(p)}`,class:'alpine-chart-leader'}));
  e.append(svg('circle',{cx:String(anchor.x),cy:String(anchor.y),r:'1.5',class:'alpine-chart-anchor'}));
  g.append(mark.id==='canot'?svg('path',{d:'M0 -11L11 0 0 11 -11 0Z',class:'alpine-chart-badge'}):svg('circle',{r:'10',class:'alpine-chart-badge'}));
  const number=svg('text',{x:'0',y:'4','text-anchor':'middle',class:'alpine-chart-number'});number.textContent=String(i+1);g.append(number);e.append(g);
  const b=document.createElement('button'),badge=document.createElement('span'),label=document.createElement('span'),range=document.createElement('small');b.type='button';b.dataset.alpineAction='field-journal-select';b.dataset.journalMark=mark.id;b.setAttribute('aria-pressed','false');badge.className='alpine-chart-legend-badge';badge.textContent=String(i+1);label.textContent=mark.label;range.textContent=mapRange(me,mark,1);label.append(range);b.append(badge,label);legend.append(b);buttons.set(b,{mark,pin:g});
 }
 const you=pin(me,at);you.append(svg('circle',{r:'10',class:'alpine-chart-player'}),svg('path',{d:'M0 -8L5 5 0 3 -5 5Z',transform:`rotate(${data.heading})`,'data-chart-heading':String(data.heading),class:'alpine-chart-you'}));e.append(you);
 const scaleMetres=scale*20<=75?20:10,bar=scaleMetres*scale;const scaleText=svg('text',{x:'15',y:'254',class:'alpine-chart-inscription'});scaleText.textContent=scaleMetres+' m';e.append(svg('path',{d:`M15 241v4h${bar}v-4`,class:'alpine-chart-leader'}),scaleText);
 detail.textContent=buttons.size?'Choisis un repère pour connaître sa distance et son cap.':'Aucun autre repère découvert.';
 root.append(heading,e,detail);if(buttons.size)root.append(legend);
 function select(b:HTMLButtonElement){const chosen=buttons.get(b);if(!chosen||b.disabled||!root.contains(b))return false;for(const [other,{pin}] of buttons){other.setAttribute('aria-pressed',String(other===b));pin.setAttribute('data-selected',String(other===b));}detail.textContent=chosen.mark.label+' · '+mapRange(me,chosen.mark,1);b.focus({preventScroll:true});return true;}
 return {root,has:(b:HTMLButtonElement)=>buttons.has(b)&&root.contains(b)&&!b.disabled,select};
}
