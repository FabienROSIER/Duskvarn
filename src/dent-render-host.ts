/** LAB scene lifetime: prepare offstage for model gate, attach only on actual Dent presentation. */
import type {Object3D} from 'three';
import {makeDentScene} from './dent-render-lab.ts';
export function makeDentRenderHost(stage:Object3D,factory=makeDentScene){
 let scene:ReturnType<typeof makeDentScene>|undefined,dead=false;
 function release(){scene?.dispose();scene=undefined;}
 function prepare(seed:number){
  if(dead)throw Error('Rendu Dent fermé.');
  if(scene&&scene.status().seed!==seed)release();
  return scene??=factory(seed);
 }
 return {prepare,show(seed:number){const next=scene;if(dead||!next||next.status().seed!==seed)return null;if(next.group.parent!==stage)stage.add(next.group);return next;},
  hide(){scene?.group.removeFromParent();},release,dispose(){dead=true;release();}};
}
