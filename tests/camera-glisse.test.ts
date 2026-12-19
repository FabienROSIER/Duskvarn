import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindOrbitDrag} from '../src/camera-glisse.ts';

function controls(width=320){
  const events=new EventTarget(); let available=true,angle=0;
  Object.assign(events,{clientWidth:width,setPointerCapture(){}});
  const clear=bindOrbitDrag(events as HTMLCanvasElement,()=>available,delta=>{angle+=delta;});
  function dispatch(type:string,id:number,x:number,y:number,pointerType='touch',button=0){
    const e=Object.assign(new Event(type,{cancelable:true}),{pointerId:id,clientX:x,clientY:y,pointerType,button});
    events.dispatchEvent(e);return e;
  }
  return {dispatch,clear,get angle(){return angle;},set enabled(value:boolean){available=value;}};
}
test('le geste horizontal suit le déplacement net sans élan après relâchement',()=>{
  const s=controls();s.dispatch('pointerdown',1,20,20);
  s.dispatch('pointermove',1,24,21);assert.equal(s.angle,0);
  s.dispatch('pointermove',1,100,21);assert.equal(s.angle,-Math.PI/4);
  s.dispatch('pointermove',1,60,21);assert.equal(s.angle,-Math.PI/8);
  s.dispatch('pointerup',1,60,21);s.dispatch('pointermove',1,200,21);assert.equal(s.angle,-Math.PI/8);
});
test('un geste vertical ou une tentative de pincement ne finit jamais en rotation',()=>{
  const s=controls();s.dispatch('pointerdown',1,20,20);s.dispatch('pointermove',1,20,40);s.dispatch('pointermove',1,90,42);s.dispatch('pointerup',1,90,42);
  s.dispatch('pointerdown',1,20,20);s.dispatch('pointerdown',2,45,20);s.dispatch('pointermove',1,5,20);
  s.dispatch('pointerup',2,45,20);s.dispatch('pointermove',1,105,20);s.dispatch('pointerup',1,105,20);
  assert.equal(s.angle,0);
  s.dispatch('pointerdown',3,20,20);s.dispatch('pointermove',3,100,20);assert.equal(s.angle,-Math.PI/4);
});
test('les gestes interrompus ne reprennent pas après menu, annulation ou perte de capture',()=>{
  const s=controls();for(const name of ['pointercancel','lostpointercapture']){
    s.dispatch('pointerdown',1,0,0);s.dispatch(name,1,0,0);s.dispatch('pointermove',1,80,0);
  }
  s.dispatch('pointerdown',1,0,0);s.clear();s.dispatch('pointermove',1,80,0);
  s.enabled=false;s.dispatch('pointerdown',1,0,0);s.enabled=true;s.dispatch('pointermove',1,80,0);
  assert.equal(s.angle,0);
});
