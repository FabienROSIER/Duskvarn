import {chargeBeforeReceiver} from './cable-source-fixture.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,useCable,worldCableRoute,worldCableStatus} from '../src/world.ts';
import {installArrivalClock,pauseArrivalClock,stationCableArrival} from './stationary-arrival.ts';
const key='duskvarn-v1-1',asset='**/stations-cable-*.glb';
function seed(station:'upper'|'lower'){
  const s=newWorld(42);
  s.t=1109;s.dawn=true;s.axe=true;s.visits.ruins=true;s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
  const r=worldCableRoute(s);Object.assign(s.player,r.source);
  if(station==='lower'){if(!useCable(s,{kind:'rig'}).ok)throw Error('réserve indisponible');Object.assign(s.player,r.receiver);}
  return s;
}
async function resume(p:Page,raw:string){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
test('la manivelle et la poulie suivent un envoi réellement freiné, repris, reçu puis remonté',async({browser},info)=>{
  test.setTimeout(75000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');p.on('pageerror',e=>error.push(e.message));
    await installArrivalClock(p);await resume(p,serialize(chargeBeforeReceiver(seed('lower'),1)));
    await expect(p.locator('#cable-one')).toBeHidden();
    await expect(canvas).toHaveAttribute('data-stations-cable','blender',{timeout:14000});
    await p.locator('#camera-right').tap();
    await p.screenshot({path:info.outputPath('01-station-basse-repos-portrait.png')});
    await expect(canvas).toHaveAttribute('data-stations-motion','descente');
    await p.locator('#cable-brake').tap();await expect(canvas).toHaveAttribute('data-stations-motion','frein');
    const before=(await read(p)).cable;
    await p.screenshot({path:info.outputPath('02-station-basse-frein-portrait.png')});
    await p.locator('#pause').tap();
    const paused=(await read(p)).cable;
    expect(paused).toEqual(before);
    await p.reload();await p.locator('#continue').tap();
    await expect(canvas).toHaveAttribute('data-stations-motion','frein');
    expect((await read(p)).cable).toEqual(before);
    await pauseArrivalClock(p);await p.locator('#cable-resume').tap();
    const resumed=await read(p);
    const received=await stationCableArrival(p,'descente',resumed,async()=>{
      await expect(canvas).toHaveAttribute('data-stations-motion','descente');
    });
    await info.attach('temps-stations-descente',{body:JSON.stringify({duration:received.duration,before:received.before.cable,finished:received.delivered.t}),contentType:'application/json'});
    await p.clock.resume();
    await expect(p.locator('#cable-collect')).toBeVisible();
    await expect(canvas).toHaveAttribute('data-stations-motion','repos');
    await p.screenshot({path:info.outputPath('03-station-basse-reception-portrait.png')});
    await p.locator('#cable-collect').tap();
    await expect(canvas).toHaveAttribute('data-stations-motion','retour');
    expect((await read(p)).bag.pierre).toBe(1);
    expect(error).toEqual([]);
  }finally{await c.close();}
});
test('le montage attend les stations Blender ; le retry rend la commande et le mouvement réduit reste sans rotation',async({browser},info)=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),canvas=p.locator('canvas');const requests:string[]=[];
    await p.route(/stations-cable-.*\.glb/,r=>{requests.push(r.request().url());return requests.length===1?r.abort():r.continue();});
    await resume(p,serialize(seed('upper')));
    await expect.poll(()=>requests.length).toBe(1);
    await expect(canvas).toHaveAttribute('data-stations-cable','indisponible');
    await expect(p.locator('#cable-rig')).toBeDisabled();
    await p.locator('#cable-rig').evaluate(el=>el.dispatchEvent(new Event('click',{bubbles:true})));
    expect((await read(p)).cable).toBeUndefined();
    await p.locator('#pause').click();
    await expect(p.locator('#models-status')).toContainText('Stations du câble · indisponible');
    await p.locator('#retry-models').click();
    await expect(canvas).toHaveAttribute('data-stations-cable','blender');
    expect(requests).toHaveLength(2);expect(requests[0]).not.toBe(requests[1]);
    await p.locator('#resume').click();await p.locator('#cable-rig').click();
    expect((await read(p)).cable?.phase).toBe('pret');
    await p.locator('#camera-right').click();
    await p.screenshot({path:info.outputPath('04-station-haute-pc.png')});
  }finally{await c.close();}
  const low=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await low.newPage();
    await resume(p,serialize(chargeBeforeReceiver(seed('lower'),1)));
    await expect(p.locator('canvas')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});
    await expect(p.locator('#cable-one')).toBeHidden();
    expect((await read(p)).cable?.phase).toBe('descente');
    await expect(p.locator('canvas')).toHaveAttribute('data-tether-cable','blender');
    await expect(p.locator('canvas')).toHaveAttribute('data-tether-visible','oui');
    await expect(p.locator('canvas')).toHaveAttribute('data-stations-motion','repos');
    expect(worldCableStatus(await read(p)).enTrajet).toBe(1);
    await p.screenshot({path:info.outputPath('05-station-basse-paysage-reduit.png')});
  }finally{await low.close();}
});
