import type {Object3D} from 'three';

/** Queue a checked visual while the renderer keeps moving the one shared root. */
export function createHeroDisplay<T extends Object3D>(carrier:Object3D,fallback:readonly Object3D[]){
  let next:T|null=null, active:T|null=null, loading=false;
  return {
    async load(decode:()=>Promise<T>){
      if(loading||next||active)return;
      loading=true;
      try{next=await decode();}catch{next=null;}finally{loading=false;}
    },
    tick(safe:boolean){
      if(safe&&next){
        active=next;next=null;
        carrier.add(active);
        for(const node of fallback)node.visible=false;
      }
      return active;
    },
  };
}
