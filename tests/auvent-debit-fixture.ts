import assert from 'node:assert/strict';
import type * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';

// Native fixture shared with the exact earlier reader proof. All structures
// are paid with original transactions, even at the 100 paid-part cap.
export function mixedCoveredCamp(api:typeof g,full=false){
 const s=api.newWorld(42),pose={x:-18.5,z:7.5,a:0};
 s.t=650;s.axe=true;s.atelier={...api.stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:100,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));api.discover(s);
 assert.ok(api.placeJ2Kit(s,pose).ok);const id=s.j2!.kits[0].id;assert.ok(api.attachJ2Ramp(s,id).ok);
 Object.assign(s.player,worldPoint(pose,1.35,.75));assert.ok(api.attachJ3Extension(s,id).ok);
 let p={x:-16.5,z:3.5};Object.assign(s.player,{x:p.x,z:p.z-2});
 assert.ok(api.place(s,'caillebotis',p,0).ok);assert.ok(api.place(s,'casier',p,0,false,false,{kind:'floor',ids:[s.buildings.at(-1)!.id]}).ok);
 const canopy={x:-26.5,z:21};Object.assign(s.player,{x:canopy.x,z:canopy.z+2.7});
 assert.ok(api.place(s,'auvent',canopy,0).ok);assert.ok(api.place(s,'scierie',{x:canopy.x,z:canopy.z-.45},0).ok);
 const saw=s.buildings.find(b=>b.kind==='scierie')!;assert.ok(api.manage(s,saw.id,'sciage').ok);
 const tri={x:-35,z:4,angleSol:90};Object.assign(s.player,{x:tri.x,z:tri.z-2});assert.ok(api.place(s,'caillebotis',tri,0).ok);
 if(full){
  s.bag={bois:1000,pierre:1000,fibre:100,baies:0};
  outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){
   if(s.buildings.length===97)break outer;
   p={x,z};if(api.constructionGround(s,x,z)<.5||api.dist(p,pose)<7||api.dist(p,s.rack)<5||api.dist(p,s.shelter)<5)continue;
   Object.assign(s.player,p);api.place(s,'feu',p,0);
  }
  assert.equal(s.buildings.length,97);
  Object.assign(s.player,s.rack);api.discover(s);const atCap=api.serialize(s);
  assert.equal(api.place(s,'feu',s.player,0).ok,false);assert.equal(api.serialize(s),atCap);
  const bag={...s.bag},stock={...api.stock(s)};assert.ok(api.choose(s,'toit').ok);if(typeof api.installSail==='function'){const at={...s.player};Object.assign(s.player,s.shelter);assert.ok(api.installSail(s).ok);Object.assign(s.player,at);}assert.deepEqual(s.bag,bag);assert.deepEqual(api.stock(s),stock);
 }
 return {s,saw};
}
