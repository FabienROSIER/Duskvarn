/** Vary the tint and scale of existing baked Blender grass instances. Never
 * creates geometry or moves a plant; regional palettes stay deterministic. */
export function grassVisualStyle(seed:number,index:number,x:number,z:number,hash:(x:number,z:number,seed:number)=>number){
 const patch=hash(Math.floor(x/7),Math.floor(z/7),seed),local=hash(index,914,seed);
 return {scale:.62+.88*(.72*local+.28*patch),tint:(Math.floor(patch*8)+(hash(index,915,seed)<.16?1:0))%8};
}
