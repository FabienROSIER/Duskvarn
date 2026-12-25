/** Pure projection/picking helpers for the explicitly selected DEV Massif view.
 * No simulation, assets, secondary camera, renderer or gameplay target. */
import * as T from 'three';
export const MOUNTAIN_MIN_ACTOR_PX=28;
const aimPx=29,minGain=1.15;
const valid=(...v:number[])=>v.every(Number.isFinite);
export function mountainRequestedY(width:number,height:number,nearY:number):number|null{
 if(!valid(width,height,nearY)||width<=0||height<=0||nearY<=0)return null;
 const y=width<height?17:height<450?14:24;
 return y>=nearY*minGain?y:null;
}
export function fitMountainSilhouette(nearY:number,y:number,bodyHeightPx:number):number|null{
 if(!valid(nearY,y,bodyHeightPx)||nearY<=0||y<=0||bodyHeightPx<=0)return null;
 const next=bodyHeightPx>=MOUNTAIN_MIN_ACTOR_PX?y:y*bodyHeightPx/aimPx;
 return next>=nearY*minGain?next:null;
}
export function applyMountainProjection(camera:T.OrthographicCamera,focus:T.Vector3,y:number,width:number,height:number,azimuth:number){
 if(!valid(y,width,height,azimuth,focus.x,focus.y,focus.z)||y<=0||width<=0||height<=0)return false;
 const a=width/height,pitch=.69,horizontal=Math.cos(pitch)*62;
 camera.left=-y*a;camera.right=y*a;camera.top=y;camera.bottom=-y;camera.updateProjectionMatrix();
 camera.position.set(focus.x+Math.sin(azimuth)*horizontal,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(azimuth)*horizontal);
 camera.lookAt(focus);camera.updateMatrixWorld(true);return true;
}
export function projectNaufrageBody(root:T.Object3D,camera:T.OrthographicCamera,width:number,height:number){
 if(!valid(width,height)||width<=0||height<=0||!root.visible)return null;
 let skin:T.SkinnedMesh|undefined,count=0;
 root.traverseVisible(o=>{if(o instanceof T.SkinnedMesh&&o.name==='Naufrage'){skin=o;count++;}});
 if(!skin||count!==1)return null;
 const mesh=skin as T.SkinnedMesh,vertices=mesh.geometry.getAttribute('position')?.count;
 // Fixed genuine skin topology; do not use gear/bounds to inflate silhouette.
 if(vertices!==4914)return null;
 root.updateWorldMatrix(true,true);
 const q=new T.Vector3();let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,inside=true;
 for(let i=0;i<vertices;i++){
  mesh.getVertexPosition(i,q).applyMatrix4(mesh.matrixWorld).project(camera);
  if(!valid(q.x,q.y,q.z))return null;
  minX=Math.min(minX,q.x);maxX=Math.max(maxX,q.x);minY=Math.min(minY,q.y);maxY=Math.max(maxY,q.y);
  if(Math.abs(q.x)>1||Math.abs(q.y)>1||Math.abs(q.z)>1)inside=false;
 }
 return {vertices,inside,height:(maxY-minY)*height/2,width:(maxX-minX)*width/2};
}
type Rect={left:number;top:number;width:number;height:number};
/** The real terrain mesh hit at actual CSS coordinates; no owner or commit API. */
export function pickMountainTerrain(terrain:T.Object3D,camera:T.OrthographicCamera,rect:Rect,clientX:number,clientY:number){
 if(terrain.name!=='massif-terrain-layer'||!terrain.visible||!valid(rect.left,rect.top,rect.width,rect.height,clientX,clientY)||rect.width<=0||rect.height<=0||clientX<rect.left||clientX>rect.left+rect.width||clientY<rect.top||clientY>rect.top+rect.height)return null;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);
 const hit=ray.intersectObject(terrain,true).find(h=>h.object instanceof T.Mesh&&h.object.visible);
 if(!hit)return null;return {x:hit.point.x,y:hit.point.y,z:hit.point.z};
}
