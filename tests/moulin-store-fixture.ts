import {makeStableMoulinRepository,type MoulinAtomicView,type MoulinRecord} from '../src/moulin-store.ts';
export {makeStableMoulinRepository};
export function atomicMemory(){
 let rows=new Map<string,MoulinRecord>(),tail=Promise.resolve(),fail=false;
 return {
  failCommit(){fail=true;},
  run<T>(write:boolean,fn:(v:MoulinAtomicView)=>Promise<T>):Promise<T>{
   const task=tail.then(async()=>{
    const draft=new Map([...rows].map(([id,r])=>[id,structuredClone(r)]));
    const result=await fn({
     get:async id=>draft.get(id),
     all:async()=>[...draft.values()],
     insert:async row=>{if(draft.has(row.id))throw Error('duplicata');draft.set(row.id,row);},
     put:async row=>{draft.set(row.id,row);},
     remove:async id=>{draft.delete(id);}
    });
    if(write){if(fail){fail=false;throw Error('échec du commit');}rows=draft;}
    return result;
   });
   tail=task.then(()=>{},()=>{});
   return task;
  }
 };
}
