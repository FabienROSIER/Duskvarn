import {test} from 'node:test';import assert from 'node:assert/strict';
import {bindTouchAction} from '../src/action-tactile.ts';
test('transfer cancels an outstanding native touch press, later touch and keyboard click remain usable',()=>{
 const handlers=new Map<string,(event:any)=>void>();let actions=0;
 const button={disabled:false,contains:()=>true,addEventListener:(name:string,handler:(event:any)=>void)=>handlers.set(name,handler)} as unknown as HTMLButtonElement;
 const previous=Object.getOwnPropertyDescriptor(globalThis,'document');Object.defineProperty(globalThis,'document',{configurable:true,value:{elementFromPoint:()=>button}});
 const touch=(id:number)=>{const event={identifier:id,clientX:20,clientY:20};return {changedTouches:{item:()=>event,[Symbol.iterator]:function*(){yield event;}},cancelable:true,preventDefault:()=>{}};};
 try{const reset=bindTouchAction(button,()=>actions++);assert.equal(typeof reset,'function','transfer needs to retire native pending press');
  handlers.get('touchstart')!(touch(3));reset();handlers.get('touchend')!(touch(3));assert.equal(actions,0);
  handlers.get('touchstart')!(touch(8));handlers.get('touchend')!(touch(8));assert.equal(actions,1);handlers.get('click')!({});assert.equal(actions,2);
 }finally{if(previous)Object.defineProperty(globalThis,'document',previous);else Reflect.deleteProperty(globalThis,'document');}
});
