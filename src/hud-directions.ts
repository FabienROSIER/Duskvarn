const labels=['en haut','en haut à droite','à droite','en bas à droite','en bas','en bas à gauche','à gauche','en haut à gauche'];
export function screenOctant(dx:number,dz:number,azimuth:number):number{
 const c=Math.cos(azimuth),s=Math.sin(azimuth);
 const x=dx*c-dz*s,z=dx*s+dz*c;
 return (Math.round(Math.atan2(x,-z)/(Math.PI/4))+8)%8;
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
