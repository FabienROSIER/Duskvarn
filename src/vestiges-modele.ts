import * as T from 'three';
type Point={x:number;z:number};
const envelopes={Ashlar:.5,Lintel:.5,Slab:.5,SplitRock:.93417233,Cap:.85065079,Chip:.85065079} as const;
type Kind=keyof typeof envelopes;
type Shape=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Triple=[number,number,number];
type Stamp={kind:Kind; tint:number; pos:Triple; scale:Triple; rotation:Triple; fleck?:number};
export type Vestiges={parts:Record<Kind,Shape>;material:T.MeshStandardMaterial};

/** Les 42 positions et tailles historiques : ne pas déplacer la stèle ni redessiner le site. */
export function vestigePlacements(seed:number,ruin:Point,at:(p:Point,x?:number,z?:number)=>number,
   hash:(x:number,y:number,seed:number)=>number):Stamp[]{
 const result:Stamp[]=[];
 const add=(kind:Kind,tint:number,pos:Triple,scale:Triple,rotation:Triple,fleck?:number)=>{
   result.push({kind,tint,pos,scale,rotation,fleck});
 };
 for(let i=0;i<6;i++){
   const a=-.77+i*.38,x=Math.cos(a)*3.65,z=-1.16+Math.sin(a)*2.25;
   add('SplitRock',0x7d8074,[ruin.x+x,at(ruin,x,z)+.17,ruin.z+z],[.68,.39,.45],[.2,a,-.13],.24);
 }
 for(const sign of [-1,1]){
   const x=sign*1.46, z=-1.65+(sign>0 ? .43: 0), h=at(ruin,x,z);
   for(let i=0;i<(sign===-1?6:4);i++){
     const shift=(i%2===0 ? -.07 : .06)*sign;
     add('Ashlar',[0x777e70,0xa9a48d,0x8c9383][i%3],[ruin.x+x+shift+i*.027,h+.28+i*.485,ruin.z+z+shift],
       [.84-i*.043,.50,.71-i*.047],[i*.014,sign*(i%3)*.10,sign*.028],.23);
   }
 }
 add('Lintel',0x939789,[ruin.x-.67,at(ruin,-.61,-1.71)+3.18,ruin.z-1.77],[1.44,.37,.75],[.084,.026,-.14]);
 add('Cap',0xb1ac95,[ruin.x-.57,at(ruin,-.61,-1.71)+3.31,ruin.z-1.80],[.81,.21,.39],[-.25,.25,-.11],.16);
 for(let i=0;i<7;i++){
   const x=hash(i,8,seed)*6-3,z=1+hash(i,98,seed)*1.2;
   add('Slab',0x9ca08d,[ruin.x+x,at(ruin,x,z)+.02,ruin.z+z],[.78,.12,.47],[.03,hash(i,86,seed)-.5,.015]);
 }
 for(let i=0;i<17;i++){
   const a=hash(i+3,99,seed)*Math.PI*2,r=2.8+hash(i,622,seed)*2.1;
   const x=Math.cos(a)*r,z=Math.sin(a)*r;
   add('Chip',i%3===0?0xbab59c:0x848f84,[ruin.x+x,at(ruin,x,z)+.040,ruin.z+z],
     [.31+hash(i,77,seed)*.39,.13,.23],[.34,a,.18]);
 }
 return result;
}

export function selectVestiges(scene:T.Object3D):Vestiges|null{
 const parts:Partial<Record<Kind,Shape>>={};let material:T.MeshStandardMaterial|undefined,ok=true;
 const id=new T.Matrix4().elements;
 scene.updateWorldMatrix(true,true);
 scene.traverse(o=>{
   if(!(o instanceof T.Mesh)||!ok)return;
   const type=o.name as Kind,m=o.material,g=o.geometry,{position,normal,uv}=g.attributes;
   if(!Object.hasOwn(envelopes,type)||parts[type]||o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||
      !(m instanceof T.MeshStandardMaterial)||!m.map||(material&&m!==material)||
      !position||!normal||!uv||uv.count!==position.count||normal.count!==position.count||g.groups.length>1||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-id[i])>1e-5)){
     ok=false;return;
   }
   const count=g.index?.count??position.count;
   g.computeBoundingBox();const b=g.boundingBox!,r=envelopes[type];
   if(count<3||count%3!==0||count>360||b.min.toArray().some((v:number)=>!Number.isFinite(v)||Math.abs(v+r)>.00025)||
      b.max.toArray().some((v:number)=>!Number.isFinite(v)||Math.abs(v-r)>.00025)){ok=false;return;}
   parts[type]=o as Shape;material=m;
 });
 return ok&&material&&Object.keys(parts).length===Object.keys(envelopes).length?
   {parts:parts as Vestiges['parts'],material}:null;
}

export function mergeVestiges(model:Vestiges, stamps:Stamp[]){
 const p:number[]=[],n:number[]=[],uv:number[]=[],color:number[]=[];
 const matrix=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler();
 const pos=new T.Vector3(),sc=new T.Vector3(),point=new T.Vector3(),normalPoint=new T.Vector3(),tone=new T.Color(),white=new T.Color(1,1,1);
 for(const stamp of stamps){
   const g=model.parts[stamp.kind].geometry,idx=g.index,a=g.attributes;
   matrix.compose(pos.fromArray(stamp.pos),q.setFromEuler(e.set(...stamp.rotation)),sc.fromArray(stamp.scale));
   normal.getNormalMatrix(matrix);
   tone.setHex(stamp.tint).lerp(white,.72);
   for(let i=0;i<(idx?.count??a.position.count);i++){
     const k=idx?idx.getX(i):i;
     point.fromBufferAttribute(a.position,k).applyMatrix4(matrix);
     normalPoint.fromBufferAttribute(a.normal,k).applyMatrix3(normal).normalize();
     p.push(point.x,point.y,point.z);n.push(normalPoint.x,normalPoint.y,normalPoint.z);
     uv.push(a.uv.getX(k),a.uv.getY(k));color.push(tone.r,tone.g,tone.b);
   }
 }
 const g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',color,3]] as const)
   g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
