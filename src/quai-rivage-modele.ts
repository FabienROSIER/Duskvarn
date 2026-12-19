import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

type V=[number,number,number];
type Point={x:number,z:number};
type Solid={at:V,scale:V,rotation:V};
const deck=['DeckA','DeckB','DeckC','DeckD'] as const;
const drift=['BorderA','BorderB'] as const;
export const quayTypes=[...deck,'Pile','Head',...drift,'Rib'] as const;
type PartName=typeof quayTypes[number];
type Beam={from:V,to:V,radius:number};
type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Parts=Record<PartName,Piece>;

export function quayLayout(rack:Point,terrain:(x:number,z:number)=>number){
  const y=terrain(rack.x,rack.z),yaw=Math.atan2(rack.x,rack.z);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const toY=(x:number,z:number)=>terrain(rack.x+c*x+s*z,rack.z-s*x+c*z)-y;
  const boards:(Solid&{part:typeof deck[number]})[]=[],piles:Beam[]=[],heads:Solid[]=[];
  const wreck:(Solid&{part:typeof drift[number]})[]=[],ribs:Beam[]=[];
  for(let h=0;h<23;h++){
    const z=-1.9+h*.43, edge=Math.max(toY(0,z),-y),yy=edge+(0-edge)*.68+.17;
    boards.push({part:deck[h%4],at:[(h%3-1)*.067,yy,z],scale:[2.89+(h%4)*.06,.17,.415],rotation:[.013,(h%3-1)*.012,0]});
    if(h%3===0)for(const x of [-1.23,1.23]){
      piles.push({from:[x,Math.min(toY(x,z)-.23,-y-.18),z],to:[x,yy+.40,z],radius:.128});
      heads.push({at:[x,yy+.35,z],scale:[.25,.083,.253],rotation:[0,0,0]});
    }
  }
  for(const sign of [-1,1])for(let i=1;i<=8;i++){
    const z=4+i*.40,x=3.0+sign*(.43+.64*Math.sin(i/9*Math.PI)),h=Math.min(-y+.42,toY(x,z)+.27);
    wreck.push({part:drift[i%2],at:[x,h,z],scale:[.198,.26,.50],rotation:[sign*.32,.47*Math.cos(i/9*Math.PI)*sign,-.22*sign]});
    if(i%3===0)ribs.push({from:[x,h,z],to:[3.0,h-.19,z-.36],radius:.065});
  }
  return {origin:[rack.x,y,rack.z] as V,yaw,boards,piles,heads,wreck,ribs};
}
type Layout=ReturnType<typeof quayLayout>;
const tri=(g:T.BufferGeometry)=>(g.index?.count??g.attributes.position.count)/3;
export function selectQuay(scene:T.Object3D):Parts|null{
  const parts:Partial<Parts>={};
  let valid=true;const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=quayTypes.find(x=>x===o.name),g=o.geometry as T.BufferGeometry,m=o.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!k||parts[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
      !(m instanceof T.MeshStandardMaterial)||!m.map||
      !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)){
      valid=false;return;
    }
    const count=tri(g);
    if(!Number.isInteger(count)||count<=0||count>66){valid=false;return;}
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    const size=max.clone().sub(min).toArray(),lower=min.toArray(),upper=max.toArray();
    // L'intervalle local de référence évite tout élargissement des pièces maritimes.
    valid=size.every((v,i)=>{
      const limit=k==='Pile'&&i!==1?.52001:.50001;
      return Number.isFinite(v)&&v>=.67&&lower[i]>=-limit&&upper[i]<=limit;
    });
    if(valid)parts[k]=o as Piece;
  });
  const a=parts.DeckA;
  if(!valid||!a||!quayTypes.every(k=>parts[k]?.material===a.material))return null;
  const p=parts as Parts,budget=deck.reduce((sum,k,i)=>sum+(i===3?5:6)*tri(p[k].geometry),0)
    +16*(tri(p.Pile.geometry)+tri(p.Head.geometry))+8*(tri(p.BorderA.geometry)+tri(p.BorderB.geometry))+4*tri(p.Rib.geometry);
  return budget<=3180?p:null;
}

export function buildQuay(model:Parts,l:Layout){
  const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),m=new T.Matrix4(),e=new T.Euler();
  const a=new T.Vector3(),d=new T.Vector3(),up=new T.Vector3(0,1,0);
  function copy(part:PartName){
    // Veiller à garder UV et normales ; Clay ne garde que les pigments de sommets.
    const original=model[part].geometry;
    const g=original.index?original.toNonIndexed():original.clone();
    for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')g.deleteAttribute(k);
    return g.applyMatrix4(m.compose(p,q,s));
  }
  function solid(part:PartName,{at,scale,rotation}:Solid){
    p.set(...at);q.setFromEuler(e.set(...rotation));s.set(...scale);
    return copy(part);
  }
  function beam(part:'Pile'|'Rib',{from,to,radius}:Beam){
    a.set(...from);d.set(...to).sub(a);p.copy(a).addScaledVector(d,.5);
    s.set(2*radius,d.length(),2*radius);q.setFromUnitVectors(up,d.normalize());
    return copy(part);
  }
  function group(pieces:T.BufferGeometry[]){
    const g=mergeGeometries(pieces);
    for(const part of pieces)part.dispose();
    g.computeBoundingSphere();
    return new T.Mesh(g,model.DeckA.material);
  }
  return [
    group([...l.boards.map(x=>solid(x.part,x)),...l.piles.map(x=>beam('Pile',x)),...l.heads.map(x=>solid('Head',x))]),
    group([...l.wreck.map(x=>solid(x.part,x)),...l.ribs.map(x=>beam('Rib',x))]),
  ] as const;
}
