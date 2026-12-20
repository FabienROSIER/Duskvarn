import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,place,warmth,dist} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/refuge-roche-*.glb';
function seed(fire=false,wet=true){
  const s=newWorld(42);
  s.t=wet?656:228;
  Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+2.48,a:Math.PI,temp:67});
  if(fire){
    Object.assign(s.bag,{bois:8,pierre:8});
    const p={x:s.shelter.x+.82,z:s.shelter.z+1.04};
    if(!place(s,'feu',p,0).ok)throw Error('foyer indisponible');
  }
  return s;
}
async function resume(p:Page,raw:string){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const heat=async(p:Page)=>Number((await p.locator('#vitals').textContent())?.match(/Chaleur (\d+)/)?.[1]);
async function moveUntil(p:Page,k:string,covered:boolean){
  await p.keyboard.down(k);
  try{
    if(covered)await expect(p.locator('#vitals')).toContainText('À l’abri de la pluie',{timeout:4500});
    else await expect(p.locator('#vitals')).not.toContainText('À l’abri de la pluie',{timeout:4500});
  }finally{await p.keyboard.up(k);}
}
test('marche réellement sous le surplomb humide et en ressort sans changer la protection naturelle',async({page},info)=>{
  test.setTimeout(55000);
  await page.setViewportSize({width:1280,height:720});
  await resume(page,serialize(seed()));
  const canvas=page.locator('canvas');
  await expect(page.locator('#time')).toContainText('Pluie');
  await expect(page.locator('#vitals')).not.toContainText('À l’abri de la pluie');
  const outside=await heat(page);
  await expect.poll(()=>heat(page)).toBeLessThan(outside);
  await moveUntil(page,'w',true);
  const covered=await heat(page);
  await expect.poll(()=>heat(page)).toBeGreaterThan(covered);
  await page.locator('#pause').click();
  const inside=await read(page);
  expect(dist(inside.player,inside.shelter)).toBeLessThan(1.58);
  expect(warmth(inside)).toEqual({covered:true,fire:false});
  await page.locator('#resume').click();
  await expect(canvas).toHaveAttribute('data-refuge-roche','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-refuge-surplomb','masque');
  await page.screenshot({path:info.outputPath('01-refuge-pluie-a-couvert-pc.png')});
  await moveUntil(page,'s',false);
  await page.keyboard.down('s');await page.waitForTimeout(420);await page.keyboard.up('s');
  await expect(canvas).toHaveAttribute('data-refuge-surplomb','visible');
  await page.screenshot({path:info.outputPath('02-refuge-pluie-entree-pc.png')});
  await page.locator('#pause').click();
  expect(warmth(await read(page))).toEqual({covered:false,fire:false});
});
test('le foyer sous roche fonctionne en portrait même si le GLB refuse ; le retry ne crée pas de protection',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');let requests=0;
    p.on('pageerror',err=>error.push(err.message));
    await p.route(asset,r=>{requests++;return r.abort();});
    await resume(p,serialize(seed(true)));
    await expect.poll(()=>requests).toBe(1);
    await expect(canvas).toHaveAttribute('data-refuge-roche','secours');
    await expect(p.locator('#time')).toContainText('Pluie');
    const before=await heat(p);
    await expect.poll(()=>heat(p)).toBeGreaterThan(before);
    await p.locator('#pause').tap();
    const saved=await read(p);
    expect(warmth(saved)).toEqual({covered:false,fire:true});
    await expect(p.locator('#models-status')).toContainText('Refuge sous roche · secours');
    await p.unroute(asset);await p.locator('#retry-models').tap();
    await expect(canvas).toHaveAttribute('data-refuge-roche','blender',{timeout:14000});
    await expect(p.locator('#models-status')).toContainText('Refuge sous roche · Blender');
    expect(warmth(await read(p))).toEqual(warmth(saved));
    await p.locator('#resume').tap();
    await expect(p.locator('#vitals')).not.toContainText('À l’abri de la pluie');
    await p.screenshot({path:info.outputPath('03-refuge-feu-pluie-portrait.png')});
    expect(error).toEqual([]);
  }finally{await c.close();}
});
