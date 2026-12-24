import {costText,costs,type Build} from './world.ts';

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
 {id:'structure',label:'Structure et planchers',kinds:['caillebotis']},
 {id:'parois',label:'Parois et ouvertures',kinds:['mur','porte']},
 {id:'couverture',label:'Couvertures',kinds:['toit','auvent']},
 {id:'ateliers',label:'Ateliers',kinds:['etabli','scierie','jardin']},
 {id:'camp',label:'Réserves et confort',kinds:['casier','feu']},
] as const satisfies readonly {id:string;label:string;kinds:readonly Build[]}[];
type FamilyId=typeof families[number]['id'];
const detail:Record<Build,string>={caillebotis:'Plan Établi II',mur:'I · II au Camp',porte:'Établi à proximité',toit:'',auvent:'Plan Établi II',etabli:'I · II au carnet',scierie:'I · II au Camp',jardin:'I · II au Camp',casier:'Sol / plancher',feu:''};
/** Information de catalogue uniquement : ni contrôle d'éligibilité ni nouveau coût. */
export function planCard(kind:Build,bench2:boolean){
 const family=families.find(g=>(g.kinds as readonly Build[]).includes(kind))!;
 return {kind,family:family.id as FamilyId,cost:costText(costs[kind]),detail:kind==='etabli'&&bench2?'II':kind==='casier'&&!bench2?'Sol':detail[kind],unlocked:bench2||kind!=='caillebotis'&&kind!=='auvent'};
}
export function catalogueFamilies(bench2:boolean){
 return families.map(g=>({id:g.id,label:g.label,plans:g.kinds.map(kind=>planCard(kind,bench2)).filter(plan=>plan.unlocked)})).filter(g=>g.plans.length);
}
