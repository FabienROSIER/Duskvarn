import {previewBuildingMove,commitBuildingMove,type State,type P,type BuildingMovePreview,type BuildingMovePlan} from './world.ts';

/** The displayed native plan is the only confirmable plan. No resnap on click. */
export function createMovePreview(){
 let shown:BuildingMovePreview|undefined;
 let generation=0;
 function show(world:State,id:string,point:P,a:number,linked:boolean,blockedReason=''){
   generation++;
   const preview=previewBuildingMove(world,id,point,a,linked);
   shown=blockedReason?{ok:false,why:blockedReason,pose:preview.pose,anchor:preview.anchor}:preview;
   return shown;
 }
 return {
   show, current:()=>shown,
   clear(){shown=undefined;generation++;},
   confirm(world:State,id:string,presented?:(plan:BuildingMovePlan)=>boolean){
     const plan=shown?.plan;
     shown=undefined;const stamp=++generation;
     if(plan?.id!==id)return {ok:false,why:'Aucun déplacement valide affiché.'};
     const kind=world.buildings.find(b=>b.id===id)?.kind;
     if(kind==='scierie'||kind==='casier'){
       // The renderer verifies its own exact current draw, never a new snap.
       try{if(!presented?.(plan)||generation!==stamp){shown=undefined;return {ok:false,why:kind==='casier'?'Attends l’aperçu 3D exact du casier.':'Attends l’aperçu 3D exact de la scierie.'};}}catch{shown=undefined;return {ok:false,why:kind==='casier'?'Aperçu de casier non vérifiable.':'Aperçu de scierie non vérifiable.'};}
     }
     return commitBuildingMove(world,plan);
   }
 };
}
