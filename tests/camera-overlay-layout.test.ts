import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {snapshotCameraOverlays} from './camera-overlay-layout.ts';

function layout(){
 const box={x:5,y:20,width:50,height:44};
 const position={x:15,y:25,width:20,height:30};
 let fading=true;
 const element=(rect:typeof box,shows:()=>boolean,id:string,css='visible')=>({
  id,css,getBoundingClientRect:()=>shows()?rect:{x:0,y:0,width:0,height:0},
  boundingBox:()=>shows()?rect:null
 });
 const notice=element(position,()=>fading,'notice');
 const nearby=element({x:98,y:50,width:44,height:36},()=>true,'hint');
 const hidden=element(position,()=>true,'hidden','hidden');
 const doc={querySelectorAll:()=>[notice,nearby,hidden],defaultView:{getComputedStyle:(e:typeof notice)=>({visibility:e.css})}};
 const arrow={...element(box,()=>true,'camera-left'),ownerDocument:doc} as unknown as Element;
 return {arrow,notice,expire:()=>{fading=false;}};
}
test('une notice expirée entre le comptage Playwright et la box n’est pas assimilée à un rectangle',async()=>{
 const x=layout(),selected=[x.notice]; // :visible a capturé la notice au comptage
 await Promise.resolve().then(x.expire); // la même notice est restée dans le DOM mais a été masquée
 assert.throws(()=>selected[0].boundingBox()!.x,TypeError); // ancienne hypothèse à la ligne 50
 const now=snapshotCameraOverlays(x.arrow);
 assert.deepEqual(now.overlays.map(o=>o.id),['hint']);
});
test('le même relevé conserve exactement une notice encore visible qui chevauche la flèche',()=>{
 const x=layout(),now=snapshotCameraOverlays(x.arrow);
 assert.deepEqual(now.arrow,{x:5,y:20,width:50,height:44});
 assert.deepEqual(now.overlays[0],{id:'notice',x:15,y:25,width:20,height:30});
 const a=now.arrow,b=now.overlays[0];
 assert.equal(a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height,true);
 assert.deepEqual(now.overlays.map(o=>o.id),['notice','hint']);
});
