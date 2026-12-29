import * as T from 'three';
import type {State} from './world.ts';

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x));

// Remember the actual combat object. A withdrawal at dawn unlinks a living
// enemy, whereas a killing blow reduces its HP before unlinking it.
export function defeatMotion(root:T.Group,warning?:T.Object3D){
  let previous:State['enemy']|'shell'=null,world:State|undefined,time=-1;
  const origin=new T.Vector3(),rotation=new T.Euler();
  const materials=new Map<T.Material,{opacity:number;transparent:boolean;depthWrite:boolean}>();
  function reset(){
    if(time>=0){
      root.position.copy(origin);root.rotation.copy(rotation);
      for(const [m,values] of materials){Object.assign(m,values);m.needsUpdate=true;}
      materials.clear();time=-1;
    }
    previous=null;
  }
  return (s:State,dt:number,hidden:boolean,reduced:boolean)=>{
    if(world!==s||hidden){reset();world=s;if(hidden)return;}
    // The Patelle replaces its immutable combat record on defeat.
    const shell=!warning;
    const living=shell?s.patelle?.phase!=='vaincue':s.enemy&&s.enemy.hp>0;
    if(living){
      reset();previous=shell?'shell':s.enemy;return;
    }
    if(time<0){
      if(!previous||(previous!=='shell'&&previous.hp>0)){previous=null;return;}
      origin.copy(root.position);rotation.copy(root.rotation);time=0;
      root.traverse(o=>{
        if(!(o instanceof T.Mesh)||o===warning)return;
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          if(!materials.has(m))materials.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});
        }
      });
    }
    time+=dt;
    const fall=reduced?0:clamp(time/.54);
    const alpha=1-smooth(reduced?time/.32:(time-.64)/.76);
    if(alpha<=0){reset();return;}
    root.visible=true;
    root.rotation.copy(rotation);
    root.rotateZ(shell?.37*Math.sin(fall*Math.PI):1.36*smooth(fall)+.12*Math.sin(fall*Math.PI*3)*fall);
    root.position.y=origin.y+(shell?.08:.42)*smooth(fall)+.15*Math.sin(Math.PI*fall);
    if(alpha<1)for(const [m,values] of materials){
      if(!m.transparent){m.transparent=true;m.needsUpdate=true;}
      m.depthWrite=false;m.opacity=values.opacity*alpha;
    }
  };
}

// Instanced fragments use the same local origin as the harvested mesh.
export function rockChips(){
  const mesh=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),
    new T.MeshStandardMaterial({color:0x9ca6ad,flatShading:true}),48);
  mesh.frustumCulled=false;mesh.visible=false;
  const piece=new T.Object3D();
  return {mesh,
    begin(){mesh.count=0;mesh.visible=false;},
    burst(x:number,y:number,z:number,t:number){
      mesh.visible=true;
      for(let j=0;j<8&&mesh.count<48;j++){
        const a=j*2.4,r=.14+t*(.56+.21*(j%4)),u=clamp(t*1.35);
        const scale=(.09+.035*(j%4))*(1-smooth((t-.58)/.42));
        piece.position.set(x+r*Math.sin(a),y+scale+(.62+.16*(j%3))*4*u*(1-u)+.28*(1-u),z+r*Math.cos(a));
        piece.rotation.set(a+t*6,t*5,a);piece.scale.set(scale,scale*.72,scale*1.27);
        piece.updateMatrix();mesh.setMatrixAt(mesh.count++,piece.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();}
  };
}
