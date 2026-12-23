import {REFUGE,lineBlocked,type FootPoint} from './solides.ts';

const labels=['en haut','en haut à droite','à droite','en bas à droite','en bas','en bas à gauche','à gauche','en haut à gauche'];
export function screenOctant(dx:number,dz:number,azimuth:number):number{
 const c=Math.cos(azimuth),s=Math.sin(azimuth);
 const x=dx*c-dz*s,z=dx*s+dz*c;
 return (Math.round(Math.atan2(x,-z)/(Math.PI/4))+8)%8;
}

// The compass normally gives a bearing, not a path. Make one exception at the
// narrow mouth of the shelter when both that bearing and its displayed gesture
// go into the rock. Coordinates share the natural refuge's fixed +Z entrance.
export function steleBehindRefuge(player:FootPoint,shelter:FootPoint,stele:FootPoint,octant:number,azimuth:number):boolean{
 const x=player.x-shelter.x,z=player.z-shelter.z,mouth=1.5;
 if(Math.abs(x)>mouth||z<0||z>5.5)return false;
 const angle=octant*Math.PI/4-azimuth,east=Math.sin(angle),north=Math.cos(angle);
 if(north<=0||Math.abs(x+z*east/north)>mouth)return false;
 const start={x,z},target={x:stele.x-shelter.x,z:stele.z-shelter.z};
 const distance=Math.hypot(target.x-x,target.z-z);
 const shown={x:x+distance*east,z:z-distance*north};
 return REFUGE.some(h=>lineBlocked(h,start,target))&&REFUGE.some(h=>lineBlocked(h,start,shown));
}
export function octantLabel(index:number):string{return labels[index]??'';}
export function bearing(el:HTMLElement,value:string,octant:number|null){
 const stamp=value+'|'+octant;
 if(el.dataset.bearing===stamp)return;
 el.dataset.bearing=stamp;
 el.textContent=value;
 if(octant===null)return;
 const direction=octantLabel(octant);
 const symbol=document.createElement('span');
 symbol.className='direction-mark';
 symbol.setAttribute('role','img');
 symbol.setAttribute('aria-label',direction);
 const basis='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(basis,'svg');
 svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(basis,'path');
 path.setAttribute('d','M8 13V3M4 7l4-4 4 4');
 path.setAttribute('transform','rotate('+(octant*45)+' 8 8)');
 svg.append(path);symbol.append(svg);el.append(' ',symbol);
}

/** Une reprise remet le compteur à zéro : ne pas confondre avec l'ancienne frame. */
export function createHudFrameStamp(){
 let previous:number|undefined;
 return {reset(){previous=undefined;},take(tick:number){if(previous===tick)return false;previous=tick;return true;}};
}
