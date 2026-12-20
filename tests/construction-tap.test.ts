import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindBuildTap} from '../src/construction-tap.ts';

function controls(){
  const target=new EventTarget(),placed:Array<[number,number]>=[];
  let enabled=true;
  const clear=bindBuildTap(target as HTMLCanvasElement,()=>enabled,(x,y)=>placed.push([x,y]));
  const send=(type:string,pointerId:number,clientX:number,clientY:number,pointerType='touch')=>
    target.dispatchEvent(Object.assign(new Event(type),{pointerId,clientX,clientY,pointerType}));
  return {send,placed,clear,set enabled(value:boolean){enabled=value;}};
}
test('une pression ou un petit tremblement vise au relâchement, jamais la souris',()=>{
  const {send,placed}=controls();
  send('pointerdown',1,20,20);send('pointermove',1,24,24);send('pointerup',1,23,23);
  send('pointerdown',2,20,20,'mouse');send('pointerup',2,20,20,'mouse');
  assert.deepEqual(placed,[[23,23]]);
});
test('un glissement aller-retour ou deux doigts sur le terrain ne redésignent rien',()=>{
  const {send,placed}=controls();
  send('pointerdown',1,20,20);send('pointermove',1,50,20);send('pointerup',1,20,20);
  send('pointerdown',2,20,20);send('pointerup',2,31,20);
  send('pointerdown',3,20,20);send('pointerdown',4,30,30);send('pointerup',4,30,30);send('pointerup',3,20,20);
  assert.deepEqual(placed,[]);
  send('pointerdown',5,5,5);send('pointerup',5,5,5);
  assert.deepEqual(placed,[[5,5]]);
});
test('un doigt relâché après annulation, pause ou changement de mode ne redésigne rien',()=>{
  const c=controls();
  for(const name of ['pointercancel','lostpointercapture']){
    c.send('pointerdown',1,10,10);c.send(name,1,10,10);c.send('pointerup',1,10,10);
  }
  c.send('pointerdown',2,10,10);c.clear();c.send('pointerup',2,10,10);
  c.enabled=false;c.send('pointerdown',3,10,10);c.enabled=true;c.send('pointerup',3,10,10);
  c.send('pointerdown',4,10,10);c.enabled=false;c.send('pointerup',4,10,10);
  assert.deepEqual(c.placed,[]);
});
