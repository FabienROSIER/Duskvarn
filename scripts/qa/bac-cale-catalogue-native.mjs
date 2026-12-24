/** CPU-only diagnostic mirror of the common .127/.128 renderer ray math, not a browser test.
 * argv[2]: independent export of exact .127 140f875 TypeScript source tree. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from 'three';
import * as now from '../../src/world.ts';
const oldRoot=process.argv[2];if(!oldRoot)throw Error('Dossier TypeScript .127 exact 140f875 requis.');
const old=await import(pathToFileURL(resolve(oldRoot,'src/world.ts')).href);
const raw=readFileSync(new URL('../../tests/fixtures/bac-halte-233.v5.json',import.meta.url),'utf8').trim();
const inside={x:136,z:6},outside={x:137,z:6};
// Source common camera: fixed 320×480 canvas, reduced motion, initial azimuth0,
// zoomFactor .84, build fit .93, pitch .96, focus player feet+.39.
function rayAt(W,s,cx,cy){
 const p=s.player,w=320,h=480,a=w/h,pitch=.96,spread=.84*.93,clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const y=clamp(23.9+(1-a)*7.4,20.7,28.7)*spread*.5,lift=.29*y,focus=new T.Vector3(p.x,W.walkingHeight(s,p.x,p.z)+.39,p.z);
 const lens=new T.OrthographicCamera(-y*a,y*a,y-lift,-y-lift,.18,176);
 lens.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);lens.lookAt(focus);lens.updateMatrixWorld(true);lens.updateProjectionMatrix();
 const cast=new T.Raycaster();cast.setFromCamera(new T.Vector2(2*cx/w-1,1-2*cy/h),lens);
 const {origin:o,direction:d}=cast.ray,start=Math.max(0,(22-o.y)/d.y),end=(.024-o.y)/d.y+.04;
 const height=(x,z)=>W.constructionGround(s,x,z),alt=r=>o.y+d.y*r-Math.max(.024,height(o.x+d.x*r,o.z+d.z*r));
 for(let f=start;f<=end+1.24;f+=1.24){const p=Math.min(f,end);if(alt(p)>.003)continue;
  let lo=Math.max(0,p-1.24),hi=p;for(let i=0;i<11;i++){const m=(lo+hi)*.5;if(alt(m)>0)lo=m;else hi=m;}
  const x=o.x+d.x*hi,z=o.z+d.z*hi;return height(x,z)<.30?null:{x,z};}
 return null;
}
function ledger(W,s){const c=W.worldCableStatus(s);return{phase:c.phase,auQuai:c.auQuai,dansSac:c.dansSac};}
for(const [name,W] of [['140f .127',old],['8a .128',now]]){
 const s=W.restore(raw);assert.ok(s);assert.equal(W.serialize(s),raw);
 const p=s.player,front={x:Math.round(p.x+Math.sin(p.a)*2.8),z:Math.round(p.z+Math.cos(p.a)*2.8)};
 assert.deepEqual(front,{x:132,z:4});assert.deepEqual(W.canPlace(s,'feu',front),{ok:false,why:'Sol trop près de l’eau'});
 for(const [x,y,expected] of [[215,196,outside],[192,198,inside]]){
  const hit=rayAt(W,s,x,y);assert.ok(hit);assert.deepEqual({x:Math.round(hit.x),z:Math.round(hit.z)},expected);
  console.log(name,'ray mirror',x,y,'→',hit,'→',expected);
 }
 const r=W.worldCableRoute(s).receiver;assert.ok(W.dist(outside,r)>3.5&&W.dist(inside,r)<3.5);
 assert.equal(W.constructionFromCable(s,'feu',outside),0);assert.deepEqual(W.canPlace(s,'feu',outside),{ok:false,why:'Il faut 3 bois · 3 pierre'});
 assert.equal(W.constructionFromCable(s,'feu',inside),3);assert.equal(W.canPlace(s,'feu',inside).ok,true);
 assert.match(W.place(s,'feu',inside,0).why,/Pierres prises dans le bac/);assert.deepEqual(ledger(W,s),{phase:'reception',auQuai:1,dansSac:0});
 assert.ok(W.useCable(s,{kind:'collect'}).ok);assert.deepEqual(ledger(W,s),{phase:'retour',auQuai:0,dansSac:1});
 assert.equal(W.footInteraction(s).hint,'Rembarquer vers le premier rivage');
 const t=W.restore(raw);assert.ok(W.place(t,'jardin',{x:132,z:7},0).ok);assert.deepEqual(ledger(W,t),{phase:'reception',auQuai:3,dansSac:0});
 assert.equal(W.constructionFromCable(t,'feu',inside),3);assert.ok(W.place(t,'feu',inside,0).ok);assert.deepEqual(ledger(W,t),{phase:'retour',auQuai:0,dansSac:0});
 assert.equal(W.footInteraction(t).hint,'Rembarquer vers le premier rivage');
 console.log(name,'front refusal, exterior price, interior payment, last load and real embark hint exact');
}
