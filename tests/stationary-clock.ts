import type {Page} from '@playwright/test';

type StationaryClockWindow=Window&{__restoreStationaryFrames?:()=>void};
export async function waitInPlace(p:Page,ms:number){
  await p.evaluate(()=>{
    // Keep the 1/60 s simulation steps, but draw fewer SwiftShader frames
    // during the stationary wait. 48 ms is below the game's 75 ms frame cap.
    const w=window as StationaryClockWindow;
    const request=w.requestAnimationFrame,cancel=w.cancelAnimationFrame;
    const pending=new Map<number,FrameRequestCallback>();
    w.requestAnimationFrame=callback=>{
      const id=w.setTimeout(()=>{pending.delete(id);callback(performance.now());},48);
      pending.set(id,callback);
      return id;
    };
    w.cancelAnimationFrame=id=>{
      if(pending.delete(id))w.clearTimeout(id);
      else cancel.call(w,id);
    };
    w.__restoreStationaryFrames=()=>{
      w.requestAnimationFrame=request;w.cancelAnimationFrame=cancel;
      for(const [id,callback] of pending){
        w.clearTimeout(id);
        request.call(w,callback);
      }
      pending.clear();
      delete w.__restoreStationaryFrames;
    };
  });
  try{await p.clock.runFor(ms);}
  finally{await p.evaluate(()=>(window as StationaryClockWindow).__restoreStationaryFrames?.());}
}
