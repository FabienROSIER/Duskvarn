import {performance} from 'node:perf_hooks';
import {setTimeout as wallDelay} from 'node:timers/promises';

// Playwright's paused page clock only controls JavaScript and simulation,
// not Chromium's native gesture timing. A purely virtual joystick hold
// may be seen as an instantaneous flick, suppressing the next genuine tap.
// Keep the intended virtual game duration and a minimum real hold before
// touchEnd; the page clock remains paused during any remaining wall delay.
export async function holdNativeTouch(advanceSimulation:()=>Promise<void>){
  const start=performance.now();
  await advanceSimulation();
  const remaining=180-(performance.now()-start);
  if(remaining>0)await wallDelay(Math.ceil(remaining));
}
