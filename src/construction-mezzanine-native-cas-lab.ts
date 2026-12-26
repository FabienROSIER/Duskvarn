/** LAB first-placement CAS adapter to actual native State, without a write.
 * Model ports remain separately trusted and abstract; no real GLB claim. */
import {createJ6CasLab,type CasPorts} from './construction-mezzanine-cas-lab.ts';
import {type AuthorityIntent} from './construction-mezzanine-authority.ts';
import {readJ6NativeLabEpoch,readJ6NativeLabSnapshot,type State} from './world.ts';

export function createJ6NativeReadOnlyCasLab(assets:Pick<CasPorts<State>,'requirements'|'registry'>){
 const revisions=new WeakMap<object,number>();
 let latest=0;
 const read:CasPorts<State>['read']=(owner,epoch)=>{
  const witness=readJ6NativeLabEpoch(owner);
  let revision=revisions.get(witness);
  if(revision===undefined){
   if(latest===Number.MAX_SAFE_INTEGER)return;
   revision=++latest;revisions.set(witness,revision);
  }
  const input=readJ6NativeLabSnapshot(owner,epoch,revision);
  return readJ6NativeLabEpoch(owner)===witness?input:undefined;
 };
 const cas=createJ6CasLab<State>({read,requirements:assets.requirements,registry:assets.registry});
 return Object.freeze({bind:cas.bind,cancel:cas.cancel,
  preview(owner:State,intent:AuthorityIntent){
   if(!intent||intent.action!=='new'||!['D','L'].includes(intent.kind)){
    cas.cancel(owner);return {ok:false as const,why:'Première assise D/L LAB seulement.'};
   }
   return cas.preview(owner,intent);
  },
  confirm:cas.confirm
 });
}
