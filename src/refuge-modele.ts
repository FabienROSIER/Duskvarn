import * as T from 'three';
type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Refuge={body:Piece;roof:Piece};
const roles={RefugeBody:'body',RefugeOverhang:'roof'} as const;

/** Scène uniquement : garde la coupure de caméra, distincte du rayon thermique dans world.ts. */
export function naturalLedgeVisible(distance:number){return distance>1.70;}
export function selectRefuge(scene:T.Object3D):Refuge|null{
  const parts:Partial<Refuge>={};let valid=true,cost=0;
  const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=Object.hasOwn(roles,o.name)?roles[o.name as keyof typeof roles]:undefined;
    const g=o.geometry as T.BufferGeometry, m=o.material, p=g.getAttribute('position');
    if(!k||parts[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
      !(m instanceof T.MeshStandardMaterial)||!m.map||!p||!g.hasAttribute('normal')||!g.hasAttribute('uv')||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)){
      valid=false;return;
    }
    const n=g.index?.count??p.count;
    cost+=n;
    if(n<3||n%3!==0||cost>3600){valid=false;return;}
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    const size=max.clone().sub(min);
    valid=[...min.toArray(),...max.toArray()].every(Number.isFinite)&&min.x>=-3.10&&max.x<=2.90&&min.z>=-3.10&&max.y<=2.85;
    if(k==='body'){
      valid=valid&&size.x>=4.8&&size.z>=2.4&&min.y>=-.48&&min.y<=-.18&&max.y>=2.30&&max.z<.02;
    }else{
      valid=valid&&size.x>=3.05&&size.z>=2.35&&min.y>=1.97&&min.y<=2.27&&max.y>=2.50&&min.z>=-2.36&&max.z>=.32&&max.z<=1.56;
      // Le tablier avant, seul espace ouvert aux pieds, évite de couvrir visuellement hors du disque abrité.
      for(let i=0;i<p.count&&valid;i++){
        const z=p.getZ(i);
        if(z>=0&&Math.hypot(p.getX(i),z)>1.575)valid=false;
      }
      // Un triangle peut franchir le plan de façade même si ses seuls sommets avant sont corrects.
      const idx=(i:number)=>g.index?.getX(i)??i;
      for(let i=0;i<n&&valid;i+=3)for(let j=0;j<3;j++){
        const a=idx(i+j),b=idx(i+(j+1)%3),u=p.getZ(a),v=p.getZ(b);
        if((u<0&&v>0||v<0&&u>0)&&Math.abs(p.getX(a)+(p.getX(b)-p.getX(a))*(-u/(v-u)))>1.575)valid=false;
      }
    }
    if(valid)parts[k]=o as Piece;
  });
  const {body,roof}=parts;
  return valid&&body&&roof&&body.material===roof.material?{body,roof}:null;
}
