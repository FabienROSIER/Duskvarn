/** Reconstructed Dent visual. Samples only the real native height and obstacle definitions. */
import * as T from 'three';
import type {dentIsland} from './dent-terrain.ts';
type Site=ReturnType<typeof dentIsland>;type Point={x:number;z:number};
const clamp=T.MathUtils.clamp;
export function makeDentVisual(f:Site){
 const group=new T.Group();group.name='dent-rebuild1';
 const seg=192,rings=72,xyz:number[]=[],rgb:number[]=[],indices:number[]=[];
 const beach=new T.Color('#939792'),grass=new T.Color('#788271'),stone=new T.Color('#778087'),snow=new T.Color('#e6f0f3'),vein=new T.Color('#a5bccd'),c=new T.Color();
 function vertex(x:number,z:number){const p={x,z},y=f.height(p),slope=Math.hypot(f.height({x:x+.18,z})-f.height({x:x-.18,z}),f.height({x,z:z+.18})-f.height({x,z:z-.18}))/.36;
  const noise=.5+.3*Math.sin(x*1.7+Math.sin(z*1.2))+.2*Math.cos(z*2.9+x*.6),grain=.5+.5*Math.sin(x*4.2+z*2.3)*Math.cos(z*4.4-x*1.7);
  c.copy(beach).lerp(grass,clamp((y-.45)/1.8,0,1));c.lerp(stone,clamp((slope-.24)*.95,0,.92));
  // Snow accumulates on gentler surfaces; exposed steeper rock remains readable. No navigation lane is painted.
  const snowCover=clamp((y-f.snowline+.16)/.78,0,1)*(1-clamp((slope-.52)*.64,0,.84));
  c.lerp(snow,snowCover).lerp(vein,snowCover*(noise*.22+grain*.08)).multiplyScalar(.87+.16*noise+.05*grain);
  xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);
 }
 vertex(f.center.x,f.center.z);
 for(let r=1;r<=rings;r++)for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,k=r/rings;vertex(f.center.x+f.rx*k*Math.cos(a),f.center.z+f.rz*k*Math.sin(a));}
 for(let i=0;i<seg;i++)indices.push(0,1+(i+1)%seg,1+i);
 for(let r=1;r<rings;r++)for(let i=0;i<seg;i++){const a=1+(r-1)*seg+i,b=1+(r-1)*seg+(i+1)%seg,c=a+seg,d=b+seg;indices.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 const relief=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.99}));relief.name='dent-relief-native';group.add(relief);
 const timber=new T.MeshStandardMaterial({color:0x66503c,roughness:.98}),wall=new T.MeshStandardMaterial({color:0x706052,roughness:.98}),trim=new T.MeshStandardMaterial({color:0x93724f,roughness:.93}),roofMat=new T.MeshStandardMaterial({color:0x48585b,roughness:.97,transparent:false});
 const rockMat=new T.MeshStandardMaterial({color:0x607079,flatShading:true,roughness:1});
 const box=(parent:T.Group,name:string,x:number,y:number,z:number,sx:number,sy:number,sz:number,mat:T.Material)=>{const ob=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);ob.name=name;ob.position.set(x,y,z);parent.add(ob);return ob;};
 // The three native blocked circles are marked by a clustered crown within the blocked footprint, never a new obstacle on walkable ground.
 for(const [i,r] of f.rocks.entries()){
  const p=f.at(r.x,r.z),verts:number[]=[],tri:number[]=[],n=24;
  for(const [ring,k] of [1,.67,.29].entries())for(let j=0;j<n;j++){const a=j*Math.PI*2/n,x=p.x+r.r*k*Math.cos(a),z=p.z+r.r*k*Math.sin(a),dy=[.035,.52,.71][ring]+(ring===0?0:Math.cos(j*2.4+i)*.15);verts.push(x,f.height({x,z})+dy,z);}
  const apex=verts.length/3;verts.push(p.x,f.height(p)+.68,p.z);
  for(let j=0;j<n;j++){const k=(j+1)%n;for(let ring=0;ring<2;ring++){const a=ring*n+j,b=ring*n+k,c=a+n,d=b+n;tri.push(a,c,b,b,c,d);}tri.push(2*n+j,apex,2*n+k);}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(tri);geom.computeVertexNormals();const rock=new T.Mesh(geom,rockMat);rock.name='dent-rock-'+i;group.add(rock);
 }
 const {shelter:s}=f, shelter=new T.Group();shelter.name='dent-shelter';group.add(shelter);
 const roofGeo=new T.BoxGeometry(2*s.halfX,.20,2*s.halfZ,2,1,1),rp=roofGeo.getAttribute('position');
 for(let i=0;i<rp.count;i++)if(rp.getY(i)>0)rp.setY(i,.10+.48*(1-Math.abs(rp.getX(i))/s.halfX));
 roofGeo.computeVertexNormals();const roof=new T.Mesh(roofGeo,roofMat);roof.name='dent-shelter-roof';roof.position.set(s.center.x,s.roofY+.10,s.center.z);shelter.add(roof);
 // No invisible wall across the southern entry, and no post on a native free passage.
 for(const [i,w] of s.walls.entries()){
  const points=[-1,0,1].flatMap(a=>[-1,0,1].map(b=>({x:w.x+a*w.hx,z:w.z+b*w.hz}))),bottom=Math.min(...points.map(p=>f.height(p)))-.15;
  const side=new T.Group();side.name='dent-shelter-wall-'+i;shelter.add(side);
  const h=s.roofY-bottom,n=Math.ceil(h/.36);
  for(let j=0;j<n;j++){const rowY=bottom+(j+.5)*h/n;box(side,'dent-shelter-plank',w.x,rowY,w.z,2*w.hx,h/n,2*w.hz,j%3===0?timber:wall);}
 }
 // Short pier/ramp ends before the real canot berth. The engine is authoritative about embark/disembark.
 const dock=new T.Group();dock.name='dent-dock';const {land,berth}=f.dock;dock.position.set(land.x,0,land.z);group.add(dock);
 const len=berth.z-land.z-1.6,n=Math.ceil(len/.48),start=f.height(land)+.12,end=.49;
 const deckAt=(z:number)=>Math.max(T.MathUtils.lerp(start,end,clamp(z/len,0,1)),...[-.825,0,.825].map(x=>f.height({x:land.x+x,z:land.z+z})+.12));
 for(let i=0;i<n;i++){const z0=len*i/n,z1=len*(i+1)/n,y0=deckAt(z0),y1=deckAt(z1),angle=-Math.atan2(y1-y0,z1-z0);const plank=box(dock,'dent-pier-plank',0,(y0+y1)/2-.08*Math.cos(angle),(z0+z1)/2-.08*Math.sin(angle),1.65,.16,Math.hypot(z1-z0,y1-y0)+.007,i%3===0?trim:timber);plank.rotation.x=angle;}
 for(const z of [.3,len*.48,len-.12])for(const x of [-.69,.69]){const top=deckAt(z),bottom=f.height({x:land.x+x,z:land.z+z})-.25;box(dock,'dent-pier-post',x,(bottom+top)/2,z,.17,Math.max(.15,top-bottom),.17,trim);}
 function sync(p:Point){const covered=f.exposure(p,'east').covered;roofMat.transparent=covered;roofMat.opacity=covered?.29:1;roofMat.depthWrite=!covered;}
 let disposed=false;
 function dispose(){if(disposed)return;disposed=true;const geoms=new Set<T.BufferGeometry>(),mats=new Set<T.Material>();group.traverse(o=>{if(o instanceof T.Mesh){geoms.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);}});geoms.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());group.removeFromParent();}
 return {group,relief,sync,dispose};
}
