import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

const key='duskvarn-v1-1',tree='wild-31';
const raw=async(p:Page)=>p.evaluate(key=>localStorage.getItem(key)!,key);
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
async function start(page:Page,stamina:number){
  const s=newWorld(317),node=s.nodes.find(n=>n.id===tree)!;
  Object.assign(s.player,{x:node.x-1.6,z:node.z,a:Math.PI/2,stamina});
  s.t=525;s.axe=true;
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  // Geler l’horloge avant que le jeu ne planifie sa première image.
  // Une image native en attente pouvait ajouter des pas et rendre le second coup possible.
  const now=Date.now();await page.clock.install({time:new Date(now)});await page.clock.pauseAt(new Date(now+2500));
  await page.goto('/');
  await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap({force:true});
  const cdp=await page.context().newCDPSession(page);
  const press=async(id:string)=>{
    const b=(await page.locator(id).boundingBox())!;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  return {press,cdp};
}
test('deux coupes tactiles : le refus n’efface pas le premier lot au rechargement',async({page},info)=>{
  test.setTimeout(60_000);
  const {press,cdp}=await start(page,11.8);
  await page.clock.runFor(120);
  await expect(page.getByRole('button',{name:'Couper le bois',exact:true})).toBeEnabled();
  await press('#gather');
  const first=restore(await raw(page));
  expect(first?.bag.bois).toBe(3);expect(first?.nodes.find(n=>n.id===tree)?.left).toBe(4);
  expect(first?.player.stamina).toBeLessThan(7);
  await page.clock.runFor(120);
  await press('#gather');
  const shot=await cdp.send('Page.captureScreenshot',{format:'png'});
  await info.attach('second coup et souffle',{body:Buffer.from(shot.data,'base64'),contentType:'image/png'});
  await expect(page.locator('#notice')).toHaveText('Reprends ton souffle.');
  await expect(page.locator('#pack-bois')).toHaveText('3');
  expect(restore(await raw(page))?.bag.bois).toBe(3);
  await press('#pause');await page.reload();await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap({force:true});
  const resumed=restore(await raw(page));
  expect(resumed?.bag.bois).toBe(3);expect(resumed?.nodes.find(n=>n.id===tree)?.left).toBe(4);
});

test('à 7 de souffle exact, la coupe et la reprise conservent le bois et zéro souffle',async({page})=>{
  const {press}=await start(page,7);
  expect(restore(await raw(page))?.player.stamina).toBe(7);
  await press('#gather');
  const cut=restore(await raw(page));
  expect(cut?.bag.bois).toBe(3);expect(cut?.player.stamina).toBe(0);
  await press('#pause');await page.reload();await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap({force:true});
  const resumed=restore(await raw(page));
  expect(resumed?.bag.bois).toBe(3);expect(resumed?.player.stamina).toBe(0);
});
