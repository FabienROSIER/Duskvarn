import {floorContains,SQUARE_WALK_SURFACE,supportFor} from './construction-support.ts';
import {buildingBaseHeight,constructionGround,type State,type P} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import type {Pose} from './jonctions.ts';
type RayPoint=P&{y:number};
export function selectedSquare(s:State,id:string|null){
 return s.buildings.find(b=>b.id===id&&b.kind==='caillebotis'&&b.angleSol===undefined&&legacyBuildingShore(b)===s.region);
}
export function selectFloorPose(s:State,id:string|null,pose:Pose,linked:boolean):Pose|null{
 const f=selectedSquare(s,id);return f?linked?{x:f.x,z:f.z,a:f.a}:{x:pose.x,z:pose.z,a:pose.a}:null;
}
export function floorPreview(s:State,id:string|null,pose:Pose){
 const f=selectedSquare(s,id);if(!f)return null;
 const level=buildingBaseHeight(s,f)+SQUARE_WALK_SURFACE.y;
 const result=supportFor('casier',pose,s.buildings,(x,z)=>constructionGround(s,x,z),[f.id]);
 return {level,ghostY:level+.028,valid:result.ok,id:f.id};
}
export function floorRayHit(s:State,origin:RayPoint,direction:RayPoint,limit:number){
 if(direction.y>=-.01)return null;
 let best:{id:string;x:number;z:number;distance:number}|null=null;
 for(const f of s.buildings){
  if(!selectedSquare(s,f.id))continue;
  const y=buildingBaseHeight(s,f)+SQUARE_WALK_SURFACE.y;
  const distance=(y-origin.y)/direction.y;
  if(distance<0||distance>limit||best&&distance>=best.distance)continue;
  const x=origin.x+direction.x*distance,z=origin.z+direction.z*distance;
  if(floorContains(f,{x,z}))best={id:f.id,x,z,distance};
 }return best;
}
