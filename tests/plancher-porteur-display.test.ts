import test from 'node:test';
import assert from 'node:assert/strict';
import {floorRayHit,floorPreview,selectFloorPose} from '../src/construction-floor-display.ts';
import {atelierAssetBarrier} from '../src/ateliers-display.ts';
import {newWorld,stock,constructionGround,buildingBaseHeight} from '../src/world.ts';
import {floorSurface} from '../src/construction-support.ts';
function fixture(){
 const s=newWorld(42);s.atelier={...stock(s),bench2:true};
 for(let x=-25;x<=25;x+=.5)for(let z=-25;z<=25;z+=.5){
 const f={id:'pose-1',kind:'caillebotis' as const,x,z,a:Math.PI/4};
 if(floorSurface(f,(x,z)=>constructionGround(s,x,z))){s.buildings.push(f);Object.assign(s.player,{x,z:z-2});return {s,f};}
 }throw Error('floor');
}
test('preview shares exact anchor height, explicit selected square, linked/free',()=>{
 const {s,f}=fixture(),h=buildingBaseHeight(s,f)+.1124;
 const q=selectFloorPose(s,f.id,{x:f.x+.02,z:f.z-.02,a:0},true)!;
 assert.deepEqual(q,{x:f.x,z:f.z,a:f.a});
 const preview=floorPreview(s,f.id,q)!;assert.equal(preview.level,h);assert.equal(preview.ghostY,h+.028);
 assert.equal(floorPreview(s,'missing',q),null);
 assert.equal(floorRayHit(s,{x:f.x,y:h+10,z:f.z},{x:0,y:-1,z:0},20)?.id,f.id);
 assert.equal(floorRayHit(s,{x:f.x+2,y:h+10,z:f.z},{x:0,y:-1,z:0},20),null);
});
test('authentic pack gate applies to bearing floors only and never excursion',()=>{
 const {s,f}=fixture(),ready={bench:true,casier:true,pack:false,triangles:true};
 assert.equal(atelierAssetBarrier(s,ready,false),false);
 Object.assign(f,{floorBearing:true});
 assert.equal(atelierAssetBarrier(s,ready,false),true);
 assert.equal(atelierAssetBarrier(s,{...ready,pack:true},false),false);
 assert.equal(atelierAssetBarrier(s,ready,true),false);
 s.player.x+=10;assert.equal(atelierAssetBarrier(s,ready,false),false);
});
