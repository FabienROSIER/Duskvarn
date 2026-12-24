import {previewBuildingMove,commitBuildingMove,type State,type P,type BuildingMovePreview} from './world.ts';

/** The displayed native plan is the only confirmable plan. No resnap on click. */
export function createMovePreview(){
 let shown:BuildingMovePreview|undefined;
 function show(world:State,id:string,point:P,a:number,linked:boolean,blockedReason=''){
   const preview=previewBuildingMove(world,id,point,a,linked);
   shown=blockedReason?{ok:false,why:blockedReason,pose:preview.pose,anchor:preview.anchor}:preview;
   return shown;
 }
 return {
   show, current:()=>shown,
   clear(){shown=undefined;},
   confirm(world:State,id:string){
     const plan=shown?.plan;
     shown=undefined;
     return plan?.id===id?commitBuildingMove(world,plan):{ok:false,why:'Aucun déplacement valide affiché.'};
   }
 };
}
