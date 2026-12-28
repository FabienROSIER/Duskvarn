import {buildHelp} from './construction-aide.ts';
import {costText,costs,j2CostText,type Build} from './world.ts';

/** Only presentation state. The responsive stylesheet decides where it is used. */
export function createConstructionCatalogue(){
 let expanded=true;
 return {
   expanded:()=>expanded,
   reset(){expanded=true;},
   select(){expanded=false;},
   toggle(){expanded=!expanded;}
 };
}


const families=[
 {id:'structure',label:'Structure et planchers',kinds:['caillebotis','j2-kit','j2-ramp','j2-extension']},
 {id:'parois',label:'Parois et ouvertures',kinds:['mur','porte','fenetre']},
 {id:'couverture',label:'Couvertures',kinds:['toit','auvent']},
 {id:'ateliers',label:'Ateliers',kinds:['etabli','scierie','jardin']},
 {id:'camp',label:'Réserves et confort',kinds:['casier','feu']},
] as const satisfies readonly {id:string;label:string;kinds:readonly CatalogueKind[]}[];
export type CatalogueKind=Build|'j2-kit'|'j2-ramp'|'j2-extension';
type FamilyId=typeof families[number]['id'];
const detail:Record<Build,string>={caillebotis:'Plan Établi II',mur:'I · II au Camp',porte:'Établi à proximité',fenetre:'Établi à proximité · baie non franchissable',toit:'',auvent:'Plan Établi II',etabli:'I · II au carnet',scierie:'I · II au Camp',jardin:'I · II au Camp',casier:'Sol / plancher',feu:''};
export function buildPlanIdentity(kind:Build,bench2:boolean){
 return {name:buildHelp[kind][0],icon:kind};
}
/** Information de catalogue uniquement : ni contrôle d'éligibilité ni nouveau coût. */
export function planCard(kind:CatalogueKind,bench2:boolean,j2Available=false,j3Available=false){
 const family=families.find(g=>(g.kinds as readonly CatalogueKind[]).includes(kind))!;
 if(kind==='j2-extension')return {kind,family:family.id as FamilyId,cost:j2CostText('kit'),detail:'Prolongement +1,50 m · 4 pilotis 60 cm',unlocked:bench2&&j2Available&&j3Available};
 if(kind==='j2-kit'||kind==='j2-ramp')return {kind,family:family.id as FamilyId,cost:j2CostText(kind==='j2-kit'?'kit':'ramp'),
   detail:kind==='j2-kit'?'Palier +72 cm · 4 pilotis 60 cm':'Palier sans rampe à ≤3,5 m',unlocked:bench2&&j2Available};
 return {kind,...buildPlanIdentity(kind,bench2),family:family.id as FamilyId,cost:kind==='feu'?firePrice():costText(costs[kind]),detail:kind==='etabli'&&bench2?'Plans II appris':kind==='casier'&&!bench2?'Sol':detail[kind],unlocked:bench2||kind!=='caillebotis'&&kind!=='auvent'};
}
export function catalogueFamilies(bench2:boolean,j2Available=false,j3Available=false){
 return families.map(g=>({id:g.id,label:g.label,plans:g.kinds.map(kind=>planCard(kind,bench2,j2Available,j3Available)).filter(plan=>plan.unlocked)})).filter(g=>g.plans.length);
}

/** The active fire price uses the actual native recipe, not duplicated amounts. */
export function firePrice(){const c=costs.feu;return c.bois+' bois · '+c.pierre+' '+(c.pierre===1?'pierre':'pierres');}
export function fireShortfall(missing:{bois:number;pierre:number}){return [missing.bois?missing.bois+' bois':'',missing.pierre?missing.pierre+' '+(missing.pierre===1?'pierre':'pierres'):''].filter(Boolean).join(' · ');}
