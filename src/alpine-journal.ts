import {atlasPath,atlasPoint,mapAzimuth,mapHeading} from './carnet.ts';
import {presentationNativeDent} from './expedition-dent.ts';
import {presentationNativeMassif} from './expedition-massif.ts';
import {combeGeometry,nativeChantierGeometry} from './expedition-massif-camp.ts';
import {stock} from './world.ts';
import type {ExpeditionSession} from './expedition-session.ts';
export function alpinePreparation(s:ExpeditionSession){
 const a=stock(s.cloches.world);
 return !a.cape&&(a.corde<2||s.cloches.world.bag.fibre<2)?'Si possible, emporte 2 cordes et 2 fibres pour fabriquer une cape à un établi ; les abris restent une autre possibilité.':'';
}
export function alpineJournal(s:ExpeditionSession){
 const m=presentationNativeMassif(s),d=m?null:presentationNativeDent(s),v=m??d;if(!v)return null;
 const seen=m?s.massif?.seen:s.dent?.seen,marks=[{id:'joueur',label:v.atSea?'Ton canot':'Toi',...atlasPoint(v.player)}];
 const add=(id:string,label:string,p:{x:number;z:number})=>marks.push({id,label,...atlasPoint(p)});
 const coasts:string[]=[],points=[atlasPoint(v.player)];
 if(seen){coasts.push(atlasPath(v.site.outline,true));points.push(...v.site.outline.map(atlasPoint));add('quai','Mouillage · accès à pied',v.site.dock.land);
 if(!v.atSea)add('canot','Canot amarré',v.boat);
 for(const [i,h] of v.site.shelters.entries())add('refuge-'+i,(m?'Abri du Massif ':'Refuge de la Dent ')+(i+1),h.center);
 if(d)add('passe-alpine','Passe alpine (en mer)',{x:d.site.center.x+28,z:-128});
 if(m&&s.massifCamp?.nodes)add('combe','Combe',combeGeometry(m.site).center);
 if(m&&s.massifChantier){const g=nativeChantierGeometry(s);if(g?.full.ramp)add('chantier','Ancien chantier',g.full.ramp.inner);}
 }
 const all=[...points,...marks],left=Math.min(...all.map(p=>p.x))-12,top=Math.min(...all.map(p=>p.y))-12,width=Math.max(50,Math.max(...all.map(p=>p.x))-left+12),height=Math.max(40,Math.max(...all.map(p=>p.y))-top+12);
 const guidance=m?'La Combe et les abris offrent une halte. Reviens au mouillage pour repartir.':'Le refuge protège du froid. Une passe alpine se trouve au nord-est de la Dent.';
 // The existing map reveals the workshop only after the actual landing.
 // Explain why it is useful and never turn the optional repair into an order.
 const a=stock(s.cloches.world),chantier=m&&seen?s.massifChantier:undefined;
 const plancher=chantier?(chantier.phase==='restaure'?'Plancher réparé · établi accessible.':a.cape?'Plancher incomplet · tu peux te passer de l’établi.':'Plancher incomplet : 3 bois rendent l’établi accessible.'):'';
 const cape=chantier?(a.cape?'Cape équipée.':'Cape facultative : elle ralentit le refroidissement. 2 cordes et 2 fibres (en stock : '+a.corde+'/2 cordes, '+s.cloches.world.bag.fibre+'/2 fibres).'):alpinePreparation(s);
 return {copy:[seen?guidance:'Cherche le mouillage de cette côte.',plancher,cape].filter(Boolean).join('\n'),coasts,marks,heading:mapAzimuth(v.player.a),headingLabel:mapHeading(v.player.a),atSea:v.atSea,viewBox:`${left} ${top} ${width} ${height}`};
}
