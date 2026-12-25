/** Identité de forme : seul le modèle de base rendu et l'angle réellement
 * résolu/possédé sont représentés. Aucun coût, droit de pose ou état muté. */
export function triangleBaseAngle(angle:unknown):45|90|135|undefined{
 if(typeof angle!=='number'||!Number.isInteger(angle)||angle<40||angle>140)return;
 return angle<=67?45:angle<=112?90:135;
}
export function deckIdentity(angle?:unknown){
 const base=triangleBaseAngle(angle);
 if(base===undefined)return {icon:'caillebotis',name:'Caillebotis',catalogueName:'Caillebotis II'};
 const name='Caillebotis '+angle+'°';
 return {icon:'caillebotis'+base,name,catalogueName:name};
}
/** A compact catalogue being browsed shows a plan, not an actual resolved preview. */
export function activeDeckIdentity(mode:unknown,angle?:unknown,browsing=false){
 return deckIdentity(mode==='caillebotis'&&!browsing?angle:undefined);
}
export function j2CampIdentity(k:{id:string;ramp?:boolean;extension?:{id:string}}){
 const parent='Palier n° '+k.id.slice(5);
 return k.extension?{icon:'j3-terrasse',title:'Terrasse · '+parent,detail:'Huit pilotis · Terrasse 1,50 × 3 m · +72 cm · Rampe reliée'}:
   {icon:'j2-kit',title:parent+' · +72 cm',detail:k.ramp?'Quatre pilotis · Rampe reliée':'Quatre pilotis · Rampe à relier'};
}
