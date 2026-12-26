import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindBuildTap} from '../src/construction-tap.ts';

function controls(){
 const target=new EventTarget(),aimed:Array<[number,number]>=[];let enabled=true;
 const clear=bindBuildTap(target as HTMLCanvasElement,()=>enabled,(x,y)=>aimed.push([x,y]),e=>e.pointerType==='mouse'&&e.button===0);
 const send=(type:string,pointerId:number,clientX:number,clientY:number,pointerType='mouse',button=0)=>target.dispatchEvent(Object.assign(new Event(type),{pointerId,clientX,clientY,pointerType,button}));
 return {send,aimed,clear,set enabled(value:boolean){enabled=value;}};
}
test('souris série opt-in : un clic gauche achevé vise une seule fois, hover et relâchement seul ignorés',()=>{
 const c=controls();c.send('pointermove',1,20,20);c.send('pointerup',1,20,20);c.send('pointerdown',1,20,20);c.send('pointermove',1,23,23);c.send('pointerup',1,23,23);c.send('pointerup',1,23,23);
 assert.deepEqual(c.aimed,[[23,23]]);
});
test('souris série : glissé, bouton droit/relâchement non autorisé, type touch et doublon multi-pointer ne visent pas',()=>{
 const c=controls();c.send('pointerdown',1,10,10);c.send('pointermove',1,40,40);c.send('pointermove',1,10,10);c.send('pointerup',1,10,10);
 c.send('pointerdown',2,10,10,'mouse',2);c.send('pointerup',2,10,10,'mouse',2);
 c.send('pointerdown',3,10,10);c.send('pointerup',3,10,10,'mouse',2);
 c.send('pointerdown',4,10,10,'touch');c.send('pointerup',4,10,10,'touch');
 c.send('pointerdown',5,10,10);c.send('pointerdown',6,20,20);c.send('pointerup',6,20,20);c.send('pointerup',5,10,10);
 assert.deepEqual(c.aimed,[]);c.send('pointerdown',7,15,15);c.send('pointerup',7,15,15);assert.deepEqual(c.aimed,[[15,15]]);
});
test('série : cancel/lostcapture et interruption de session ou pause effacent définitivement le clic en cours',()=>{
 const c=controls();for(const event of ['pointercancel','lostpointercapture']){c.send('pointerdown',1,10,10);c.send(event,1,10,10);c.send('pointerup',1,10,10);}
 c.send('pointerdown',2,10,10);c.clear();c.send('pointerup',2,10,10);
 c.enabled=false;c.send('pointerdown',3,10,10);c.enabled=true;c.send('pointerup',3,10,10);
 c.send('pointerdown',4,10,10);c.enabled=false;c.send('pointerup',4,10,10);c.enabled=true;c.send('pointerup',4,10,10);
 assert.deepEqual(c.aimed,[]);
});

// The classic mouseup handler can buy immediately; a press begun in series
// must not become an ordinary one after the panel is reset or cancelled.
test('un relâchement commencé en série reste exclu du chemin ordinaire après reset ou cancel',async()=>{
 const mod=await import('../src/construction-tap.ts') as typeof import('../src/construction-tap.ts')&{
  createSeriesPressGuard:()=>{down(id:number,series:boolean):void;blocksRelease(id:number):boolean;cancel(id:number):void}
 };
 assert.equal(typeof mod.createSeriesPressGuard,'function');
 const g=mod.createSeriesPressGuard();g.down(1,true);
 assert.equal(g.blocksRelease(1),true);g.cancel(1);assert.equal(g.blocksRelease(1),true);assert.equal(g.blocksRelease(1),true);
 assert.equal(g.blocksRelease(2),false);g.down(1,false);assert.equal(g.blocksRelease(1),false);
 g.down(1,true);g.down(2,true);assert.equal(g.blocksRelease(1),true);assert.equal(g.blocksRelease(2),true);
 g.down(1,false);assert.equal(g.blocksRelease(1),false);assert.equal(g.blocksRelease(2),true);
});
