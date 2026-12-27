import {expect,type Page} from '@playwright/test';
import {restore,WINCH_SECONDS,worldCableRoute,worldCableStatus,type State} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1';
export async function installArrivalClock(p:Page){
  // Installer avant navigation, conserver les chargements et vrais gestes en temps réel.
  await p.clock.install({time:new Date('2026-12-22T08:00:00Z')});
}
export async function pauseArrivalClock(p:Page){
  await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+1000));
}
export async function nativeArrivalSnapshot(p:Page):Promise<State>{
  return restore(await p.evaluate(k=>{
    // Sauvegarde native du checkpoint, aucune écriture directe du monde.
    window.dispatchEvent(new Event('pagehide'));
    return localStorage.getItem(k)!;
  },key))!;
}
function stationary(prev:State,next:State){
  expect(next.player.x).toBe(prev.player.x);
  expect(next.player.z).toBe(prev.player.z);
  expect(next.chart.docks).toEqual(prev.chart.docks);
  expect(next.bag).toEqual(prev.bag);
}
function nearThreshold(elapsed:number,limit:number){
  expect(elapsed).toBeGreaterThan(limit-.35);
  expect(elapsed).toBeLessThan(limit);
}
function finishedNear(elapsed:number,limit:number){
  expect(elapsed).toBeGreaterThanOrEqual(limit);
  expect(elapsed).toBeLessThan(limit+.35);
}
/** Player is immobile, active, UI action already performed; caller has paused the virtual clock. */
export async function stationWinchArrival(p:Page,launch:State){
  expect(WINCH_SECONDS).toBe(12);
  await waitInPlace(p,220);
  const started=await nativeArrivalSnapshot(p);
  expect(started.launchAt).toBe(launch.launchAt);expect(started.cargo).toBe('enRoute');
  stationary(launch,started);
  const remaining=WINCH_SECONDS-(started.t-started.launchAt);
  expect(remaining).toBeGreaterThan(.4);
  await waitInPlace(p,Math.floor(remaining*1000)-150);
  const before=await nativeArrivalSnapshot(p);
  nearThreshold(before.t-before.launchAt,WINCH_SECONDS);
  expect(before.cargo).toBe('enRoute');
  expect(before.launchAt).toBe(launch.launchAt);
  stationary(started,before);
  await expect(p.locator('#hint')).toContainText('1 s');
  await waitInPlace(p,Math.ceil((WINCH_SECONDS-(before.t-before.launchAt))*1000)+220);
  const delivered=await nativeArrivalSnapshot(p);
  finishedNear(delivered.t-delivered.launchAt,WINCH_SECONDS);
  expect(delivered.cargo).toBe('livre');expect(delivered.launchAt).toBe(launch.launchAt);
  stationary(before,delivered);
  await expect(p.locator('#hint')).toContainText('Ouvrir la caisse');
  return {before,delivered};
}
const stock=(s:State)=>{
  const w=worldCableStatus(s);
  return [w.reserve,w.enTrajet,w.auQuai,w.dansSac];
};
export async function stationCableArrival(p:Page,phase:'descente'|'retour',resumed:State,onStarted?:()=>Promise<void>){
  await waitInPlace(p,220);
  const started=await nativeArrivalSnapshot(p);
  await onStarted?.();
  const c=started.cable,original=resumed.cable;
  if(c?.phase!==phase||original?.phase!==phase)throw Error('Trajet du bac attendu');
  expect(c.braked).toBe(false);expect(original.braked).toBe(false);
  stationary(resumed,started);expect(stock(started)).toEqual(stock(resumed));
  expect(c.elapsed-original.elapsed).toBeGreaterThan(.10);
  expect(c.elapsed-original.elapsed).toBeLessThan(.35);
  const route=worldCableRoute(started),duration=phase==='descente'?route.downSeconds:route.returnSeconds;
  const remaining=duration-c.elapsed;
  expect(remaining).toBeGreaterThan(.4);
  await waitInPlace(p,Math.floor(remaining*1000)-150);
  const before=await nativeArrivalSnapshot(p);
  const b=before.cable;
  if(b?.phase!==phase)throw Error('Bac livré trop tôt');
  nearThreshold(b.elapsed,duration);expect(b.braked).toBe(false);
  stationary(started,before);expect(stock(before)).toEqual(stock(started));
  await expect(p.locator('#cable-collect')).toBeHidden();
  await waitInPlace(p,Math.ceil((duration-b.elapsed)*1000)+220);
  const delivered=await nativeArrivalSnapshot(p);
  finishedNear(b.elapsed+delivered.t-before.t,duration);
  stationary(before,delivered);
  const prior=stock(before),next=stock(delivered);
  if(phase==='descente'){
    expect(delivered.cable).toEqual({phase:'reception',load:prior[1]});
    expect(next).toEqual([prior[0],0,prior[1],prior[3]]);
    await expect(p.locator('#cable-collect')).toBeVisible();
  }else{
    expect(delivered.cable).toEqual({phase:'pret'});
    expect(next).toEqual(prior);
    // Le joueur est resté au quai : après le retour du bac, seul le poste haut peut le recharger.
    const controls=worldCableStatus(delivered);
    expect(controls.station).toBe('receiver');
    expect(controls.actions).not.toContain('dispatch');
    expect(controls.maxDispatch).toBe(0);
    await expect(p.locator('#cable-one')).toBeHidden();
  }
  expect(next.reduce((a,b)=>a+b,0)).toBe(prior.reduce((a,b)=>a+b,0));
  return {before,delivered,duration};
}
