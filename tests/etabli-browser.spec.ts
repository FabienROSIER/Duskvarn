import {expect,test} from '@playwright/test';
import {assemble,canPlace,newWorld,place,serialize} from '../src/world.ts';
import {createHash} from 'node:crypto';
const key='duskvarn-v1-1';

function fixture(){
  const s=newWorld(42);
  s.t=535;
  Object.assign(s.bag,{bois:26,pierre:20,fibre:16,baies:4});
  for(const id of ['axe','corde','planche'])if(!assemble(s,id).ok)throw Error(id);
  const poses=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;return {a,p:{x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)}};
  });
  const here=poses.find(v=>Math.hypot(s.player.x-v.p.x,s.player.z-v.p.z)<3.45&&canPlace(s,'etabli',v.p).ok);
  if(!here)throw Error('emplacement indisponible');
  s.player.a=here.a;
  return {s,here};
}
test('l’aperçu et le vrai établi partagent la silhouette, puis le pic survit à la reprise tactile',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const {s}=fixture();p.on('pageerror',e=>error.push(e.message));
    const pack=/\/assets\/ateliers-ameliorations-[^?]+\.glb(?:\?.*)?$/;let packRequests=0;
    p.on('request',request=>{if(pack.test(request.url()))packRequests++;});
    expect(s.buildings).toHaveLength(0);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await expect(p.locator('#opening-view')).toHaveAttribute('data-presented',/\d+/);
    await expect(p.locator('#continue')).toBeEnabled();
    expect(packRequests).toBe(0);await expect(p.locator('#scene')).toHaveAttribute('data-station-upgrades','attente');
    await p.locator('#continue').tap();
    await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();
    const canvas=p.locator('canvas');
    await expect(canvas).toHaveAttribute('data-bench-preview','blender',{timeout:14000});
    await p.screenshot({path:info.outputPath('etabli-avant-pose.png')});
    expect(packRequests).toBe(0);await expect(canvas).toHaveAttribute('data-station-upgrades','attente');
    await p.locator('#rotate').tap();const packResponse=p.waitForResponse(r=>pack.test(r.url())&&r.ok());await p.locator('#place').tap();
    const bytes=await (await packResponse).body();expect(bytes.length).toBe(818108);expect(createHash('sha256').update(bytes).digest('hex')).toBe('129289e317cd225755a77ab30b89e7edc2be20ed747efffe268e37b0e148f2b2');
    await expect(canvas).toHaveAttribute('data-station-upgrades','blender');expect(packRequests).toBe(1);
    await expect(canvas).toHaveAttribute('data-bench','blender');
    await expect(p.locator('#build-panel')).toBeHidden();
    await p.screenshot({path:info.outputPath('etabli-pose.png')});
    await p.locator('#craft').tap();
    await expect(p.locator('#station')).toContainText('Établi accessible');
    await p.getByRole('button',{name:'Établi',exact:true}).tap();
    await p.locator('[data-recipe=pic]').tap();expect(packRequests).toBe(1);
    await p.reload();await p.locator('#continue').tap();
    await expect(canvas).toHaveAttribute('data-bench','blender',{timeout:14000});
    await expect(canvas).toHaveAttribute('data-station-upgrades','blender');expect(packRequests).toBe(2);
    const save=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key);
    expect(save.atelier.pic).toBe(true);
    expect(save.buildings.filter((x:{kind:string})=>x.kind==='etabli')).toHaveLength(1);
    expect(error).toEqual([]);
  } finally {await c.close();}
});
test('une panne du GLB protège l’établi existant et le pic reste utilisable après réessai',async({page})=>{
  const {s,here}=fixture();
  expect(place(s,'etabli',here.p,0).ok).toBeTruthy();
  let refused=false;
  await page.route('**/etabli-*.glb',r=>{refused=true;return r.abort();});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').click();
  await expect.poll(()=>refused).toBeTruthy();
  await expect(page.locator('canvas')).toHaveAttribute('data-bench','indisponible');
  await expect(page.locator('#resume')).toBeDisabled();
  await expect(page.locator('#construction-model-warning')).toContainText('éviter un obstacle invisible');
  const before=await page.evaluate(k=>localStorage.getItem(k),key);
  await page.keyboard.press('f');await expect(page.locator('#workshop')).not.toBeVisible();
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(before);
  await page.unroute('**/etabli-*.glb');
  await page.locator('#retry-construction').click();
  await expect(page.locator('canvas')).toHaveAttribute('data-bench','blender',{timeout:14000});
  await page.locator('#resume').click();
  await page.locator('#craft').click();
  await expect(page.locator('#station')).toContainText('Établi accessible');
  await page.getByRole('button',{name:'Établi',exact:true}).click();
  await page.locator('[data-recipe=pic]').click();
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).atelier.pic,key)).toBe(true);
});
