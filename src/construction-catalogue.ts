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
