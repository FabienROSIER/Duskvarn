// Ne jamais confondre les octets lus par cet onglet et la dernière partie
// actuellement au disque : elle a pu progresser ailleurs ou être supprimée.
type Store=Pick<Storage,'getItem'|'setItem'>;
export type SlotBytes={raw:string|null,backup:string|null};
export class InvalidSnapshotError extends Error {}
export const emptySlot=():SlotBytes=>({raw:null,backup:null});
export const slotBytes=(store:Store,key:string):SlotBytes=>({raw:store.getItem(key),backup:store.getItem(key+'-backup')});
export function slotWriter(key:string,initial:SlotBytes){
  let remembered={...initial},stale=false,ack=false,generation=0;
  function changed(store:Store){
    if(!stale){
      const current=slotBytes(store,key);
      stale=current.raw!==remembered.raw||current.backup!==remembered.backup;
    }
    return stale;
  }
  return {changed,
  /** Transient checkpoint receipt generation, including successful no-ops.
   * Never advances on reads, stale writers or partially failed writes. */
  ackGeneration:()=>generation,
  /** Snapshot only after a successful write/no-op, still matching both real copies.
   * This does not grant permission to rotate a protected backup or derive another capability. */
  acknowledged(store:Pick<Storage,'getItem'>):SlotBytes|null{
    if(!ack||stale)return null;
    try{
      return store.getItem(key)===remembered.raw&&store.getItem(key+'-backup')===remembered.backup?{...remembered}:null;
    }catch{return null;}
  },
  write(store:Store,next:string,canRotate:(raw:string)=>boolean,validNext:(raw:string)=>boolean){
    ack=false;
    if(changed(store))return false;
    // The rotation permission protects a historical backup; it cannot tell
    // whether the new serialized state is readable. Validate before even a no-op ACK.
    if(typeof validNext!=='function'||!validNext(next))throw new InvalidSnapshotError('Sauvegarde invalide : les copies précédentes restent intactes.');
    if(remembered.raw===next){ack=true;generation++;return true;}
    if(remembered.raw&&remembered.backup!==remembered.raw&&canRotate(remembered.raw)){
      store.setItem(key+'-backup',remembered.raw);
      remembered.backup=remembered.raw;
    }
    store.setItem(key,next);remembered.raw=next;ack=true;generation++;return true;
  }};
}
