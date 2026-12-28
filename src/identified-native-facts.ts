/** Bounded-to-one-call private-use observation for identified, frozen native
 * state. Not a codec, not an ACK, not authorization. A caller must first
 * qualify exact native bytes and still verify all live capabilities / refs.
 * The whole reachable plain-data graph is examined, including facts omitted
 * from a canonical save (terrain/chart/nodes), without calling data getters,
 * JSON.toJSON or mutating/freezing any gameplay object. Unsupported graphs
 * return null: callers retain the original full native qualification path. */
type Property=Readonly<{key:PropertyKey;descriptor:PropertyDescriptor}>;
type Fact=Readonly<{ref:object;prototype:object|null;extensible:boolean;properties:readonly Property[]}>;
function observe(ref:object):Fact{
 const properties=Reflect.ownKeys(ref).map(key=>({key,descriptor:Object.getOwnPropertyDescriptor(ref,key)!}));
 return {ref,prototype:Object.getPrototypeOf(ref),extensible:Object.isExtensible(ref),properties};
}
function descriptorEqual(a:PropertyDescriptor,b:PropertyDescriptor){
 return a.configurable===b.configurable&&a.enumerable===b.enumerable&&('value'in a)===('value'in b)&&('value'in a?Object.is(a.value,b.value)&&a.writable===b.writable:a.get===b.get&&a.set===b.set);
}
function current(f:Fact){
 if(Object.getPrototypeOf(f.ref)!==f.prototype||Object.isExtensible(f.ref)!==f.extensible)return false;
 const keys=Reflect.ownKeys(f.ref);return keys.length===f.properties.length&&f.properties.every(({key,descriptor},i)=>{
  const actual=key===keys[i]&&Object.getOwnPropertyDescriptor(f.ref,key);return !!actual&&descriptorEqual(descriptor,actual);
 });
}
export function captureFrozenNativeFacts(root:object):(()=>boolean)|null{
 try{
  const seen=new Set<object>(),facts:Fact[]=[],prototypes=[observe(Object.prototype),observe(Array.prototype)];
  function capture(value:unknown):boolean{
   if(typeof value==='function')return false;if(value===null||typeof value!=='object')return true;
   if(seen.has(value))return true;seen.add(value);
   const f=observe(value);if(f.prototype!==Object.prototype&&f.prototype!==Array.prototype&&f.prototype!==null)return false;
   facts.push(f);return f.properties.every(({descriptor})=>'value'in descriptor&&capture(descriptor.value));
  }
  if(!capture(root))return null;
  const exact=()=>{try{return prototypes.every(current)&&facts.every(current);}catch{return false;}};
  return exact()?exact:null;
 }catch{return null;}
}
