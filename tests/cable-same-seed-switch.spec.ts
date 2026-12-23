import {test,expect} from '@playwright/test';
import {newWorld,restore,serialize,step,useCable,worldCableRoute,worldCableStatus} from '../src/world.ts';
const key='duskvarn-v1-1',key2='duskvarn-v1-2';
test('deux carnets même graine : charge puis bac vide sans crédit ni cadre hérité',async({page},info)=>{
 test.setTimeout(50000);
 const loaded=newWorld(42);loaded.t=1109;loaded.dawn=loaded.shoalVisited=loaded.axe=loaded.visits.ruins=true;loaded.region='shoal';loaded.nav={mode:'moored',version:1,dock:'shoal'};
 const route=worldCableRoute(loaded);Object.assign(loaded.player,route.source);expect(useCable(loaded,{kind:'rig'}).ok).toBe(true);expect(useCable(loaded,{kind:'dispatch',amount:2}).ok).toBe(true);
 for(let i=0;i<Math.ceil((route.downSeconds+.1)*60);i++)step(loaded,1/60,{x:0,z:0});Object.assign(loaded.player,route.receiver);expect(loaded.cable).toEqual({phase:'reception',load:2});
 const empty=restore(serialize(loaded))!;expect(useCable(empty,{kind:'collect'}).ok).toBe(true);for(let i=0;i<Math.ceil((route.returnSeconds+.1)*60);i++)step(empty,1/60,{x:0,z:0});
 expect(worldCableStatus(empty).auQuai).toBe(0);expect(empty.bag.pierre).toBe(2);
 const raw1=serialize(restore(serialize(loaded))!),raw2=serialize(restore(serialize(empty))!);expect(serialize(restore(raw1)!)).toBe(raw1);expect(serialize(restore(raw2)!)).toBe(raw2);
 await page.addInitScript(({key,key2,raw1,raw2})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw1);localStorage.setItem(key+'-backup',raw1);localStorage.setItem(key2,raw2);localStorage.setItem(key2+'-backup',raw2);}},{key,key2,raw1,raw2});
 const now=new Date('2026-12-23T09:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();await page.clock.runFor(220);
 const scene=page.locator('#scene');for(const name of ['stations-cable','bac-cable','tether-cable'])await expect(scene).toHaveAttribute('data-'+name,'blender');
 await expect(scene).toHaveAttribute('data-bac-pierres','2');await page.locator('#pause').click();
 const bytes=()=>page.evaluate(([k,q])=>[localStorage.getItem(k),localStorage.getItem(k+'-backup'),localStorage.getItem(q),localStorage.getItem(q+'-backup')],[key,key2]);
 const snapshot=await bytes();expect(snapshot.slice(2)).toEqual([raw2,raw2]);
 const canvasState=()=>scene.evaluate(el=>{const d=(el as HTMLCanvasElement).dataset;return {seed:d.cableSeed,stones:d.bacPierres,visible:d.bacVisible,payload:d.bacCable,station:d.stationsCable,tether:d.tetherCable,collect:(document.getElementById('cable-collect') as HTMLButtonElement).hidden};});
 const oldCanvas=await canvasState();await page.locator('#slots').selectOption('2');const pending=await canvasState();
 expect(await bytes()).toEqual(snapshot);expect(pending.collect).toBe(true);await page.screenshot({path:info.outputPath('avant-frame.png')});
 await page.clock.runFor(16);const first=await canvasState();await page.screenshot({path:info.outputPath('premiere-frame.png')});
 console.log('SAME-SEED',JSON.stringify({oldCanvas,pending,first}));
 expect(first.stones).toBe('0');expect(first.collect).toBe(true);expect(await bytes()).toEqual(snapshot);
 // Before the first actual frame, the old dataset must not announce a loaded/ready cargo for the new carnet.
 expect(pending.stones==='0'||pending.payload!=='blender'||pending.seed!=='42').toBe(true);
});
