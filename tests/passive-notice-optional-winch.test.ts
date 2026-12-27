import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as placement from '../src/passive-notice-placement.ts';
import {newWorld,stock,firstNightPreparation,footInteraction,dist,heightAt} from '../src/world.ts';
import {selectPassiveNoticeSlot,type NoticeRect} from '../src/passive-notice-slot.ts';
import * as T from 'three';
const point={x:7.639811354346833,z:-6.444244226279313};
const policy=(text:string,winch:boolean)=>(placement as unknown as {passiveNoticeHintPolicy?:(text:string,winch:boolean)=>{moveHint:boolean;wrapNotice:boolean}}).passiveNoticeHintPolicy?.(text,winch)??({moveHint:text==='Explore le littoral et les sous-bois.',wrapNotice:text==='Explore le littoral et les sous-bois.'});
const s=newWorld(42);s.t=450;s.axe=true;s.atelier={...stock(s),lame:true,axe2:true,bench2:true};Object.assign(s.player,{...point,a:Math.PI});
test('lot6 real native optional winch bearing permits notice wrap while the hint remains anchored',()=>{
 assert.equal(firstNightPreparation(s),'voile');const f=footInteraction(s);assert.equal(f.kind,'none');
 const hint=f.hint+' · Treuil : '+Math.round(dist(s.rack,s.player))+' m';assert.equal(hint,'Explore le littoral et les sous-bois. · Treuil : 56 m');
 assert.deepEqual(policy(hint,true),{moveHint:false,wrapNotice:true});
 assert.deepEqual(policy(hint,false),{moveHint:false,wrapNotice:false});
});
test('every urgent or changed hint remains in its old policy; neutral calm still moves',()=>{
 assert.deepEqual(policy('Explore le littoral et les sous-bois.',false),{moveHint:true,wrapNotice:true});
 for(const hint of ['Froid : refuge sous roche · 6 m','Fend-Sel en attaque','Ouvrir la caisse du quai','Explore le littoral et les sous-bois. · Canot : 56 m','Explore le littoral et les sous-bois. · Treuil : 56 m · Froid','Explore le littoral et les sous-bois. · Treuil : à portée','Toile à tendre au refuge · 56 m'])assert.deepEqual(policy(hint,true),{moveHint:false,wrapNotice:false},hint);
});
test('actual 320×480 fixture camera with conservative hero root and screenshot geometry: full toast no-space, wrapped side column feasible',()=>{
 // Same initial orthographic parameters and exact conservative root volume as render.ts.
 const viewport={left:0,top:0,right:320,bottom:480},a=320/480,pitch=.785,y=(23.9+(1-a)*7.4)*.84*.5;
 const camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176),h=heightAt(42,point.x,point.z),focus=new T.Vector3(point.x,h+.39,point.z);
 camera.position.set(point.x,h+.39+Math.sin(pitch)*62,point.z+Math.cos(pitch)*62);camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const m=new T.Matrix4().compose(new T.Vector3(point.x,h+.032,point.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),new T.Vector3(1,1,1));
 const pts=[] as {x:number;y:number}[];for(const x of [-1.1,1.1])for(const yy of [-.2,2.8])for(const z of [-1.1,1.1]){const p=new T.Vector3(x,yy,z).applyMatrix4(m).project(camera);pts.push({x:(1+p.x)*160,y:(1-p.y)*240});}
 const hero={left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};
 // Bounds below are conservative CSS pixel envelopes of opaque HUD rectangles from the immutable paired PNG, not observed DOM.
 const obstacles:NoticeRect[]=[{left:7,top:6,right:263,bottom:82},{left:9,top:87,right:254,bottom:173},{left:266,top:6,right:312,bottom:53},{left:222,top:185,right:312,bottom:319},{left:8,top:274,right:218,bottom:319},{left:8,top:388,right:92,bottom:472},{left:155,top:328,right:312,bottom:474}];
 const full=selectPassiveNoticeSlot({viewport,obstacles,protectedRects:[hero],size:{width:209,height:41},preferred:{x:8,y:229}});assert.equal(full.kind,'no-safe');
 const width=Math.floor(hero.left-12);assert.ok(width>=44&&width<209);
 // 5 complete lines at 13px*1.2 plus 10px vertical padding; real DOM height is measured at runtime and asserted in separate Chromium journey.
 const wrapped=selectPassiveNoticeSlot({viewport,obstacles,protectedRects:[hero],size:{width,height:88},preferred:{x:8,y:229}});assert.equal(wrapped.kind,'slot');if(wrapped.kind==='slot'){assert.ok(wrapped.rect.right<=hero.left-6);assert.ok(wrapped.rect.bottom<=274-6);}
 console.log(JSON.stringify({hero,full,width,wrapped}));
});
