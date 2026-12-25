// Ne jamais confondre les octets lus par cet onglet et la dernière partie
// actuellement au disque : elle a pu progresser ailleurs ou être supprimée.
type Store=Pick<Storage,'getItem'|'setItem'>;
export type SlotBytes={raw:string|null,backup:string|null};
export const emptySlot=():SlotBytes=>({raw:null,backup:null});
export const slotBytes=(store:Store,key:string):SlotBytes=>({raw:store.getItem(key),backup:store.getItem(key+'-backup')});
export function slotWriter(key:string,initial:SlotBytes){
  let remembered={...initial},stale=false,ack=false;
  function changed(store:Store){
    if(!stale){
      const current=slotBytes(store,key);
      stale=current.raw!==remembered.raw||current.backup!==remembered.backup;
    }
    return stale;
  }
  return {changed,
  /** Snapshot only after a successful write/no-op, still matching both real copies.
   * This does not grant permission to rotate a protected backup or derive another capability. */
  acknowledged(store:Pick<Storage,'getItem'>):SlotBytes|null{
    if(!ack||stale)return null;
    try{
      return store.getItem(key)===remembered.raw&&store.getItem(key+'-backup')===remembered.backup?{...remembered}:null;
    }catch{return null;}
  },
  write(store:Store,next:string,valid:(raw:string)=>boolean){
    ack=false;
    if(changed(store))return false;
    if(remembered.raw===next){ack=true;return true;}
    if(remembered.raw&&remembered.backup!==remembered.raw&&valid(remembered.raw)){
      store.setItem(key+'-backup',remembered.raw);
      remembered.backup=remembered.raw;
    }
    store.setItem(key,next);remembered.raw=next;ack=true;return true;
  }};
}
