import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

const key='duskvarn-v1-1';
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
for(const plein of [true,false]){
 test('la vraie charge létale décrit le sac '+(plein?'après perte':'sans perte'),async({page},info)=>{
  test.setTimeout(110_000);
  const s=newWorld(42);s.t=706.75;s.axe=true;s.player.hp=18;s.choice='toit';
  s.bag=plein?{bois:12,pierre:7,fibre:6,baies:5}:{bois:3,pierre:2,fibre:3,baies:0};
  s.atelier={corde:1,planche:2,pic:true,lame:true,cape:false};
  s.visits.ruins=true;s.seen=['refuge','treuil','stèle'];
  s.buildings=[{id:'pose-1',kind:'toit',...s.shelter,a:0},{id:'pose-2',kind:'feu',...s.shelter,a:0},
    {id:'pose-3',kind:'casier',x:s.shelter.x-.7,z:s.shelter.z+2.7,a:0,crate:{bois:2,pierre:2,fibre:1}}];s.serial=3;
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');
  const now=Date.now();await page.clock.install({time:new Date(now)});await page.clock.pauseAt(new Date(now+2500));
  await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap({force:true});
  const cdp=await page.context().newCDPSession(page);
  const press=async(id:string)=>{
    const b=(await page.locator(id).boundingBox())!;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  await page.clock.runFor(40);await waitRefugeReady(page,true);await page.clock.runFor(4160);
  await expect(page.locator('#notice')).toContainText('ouvre sa carapace');
  await page.clock.runFor(1520);
  const notice=page.locator('#notice');
  await expect(notice).toContainText('Tu reprends connaissance.');
  const shot=await cdp.send('Page.captureScreenshot',{format:'png'});
  await info.attach('première mort '+(plein?'avec perte':'sans perte'),{body:Buffer.from(shot.data,'base64'),contentType:'image/png'});
  await expect(notice).toBeInViewport({ratio:1});
  await expect(page.locator('#craft')).toBeInViewport({ratio:1});
  await expect(notice).toContainText(plein?'Outils gardés, une partie du sac perdue.':'Sac et outils intacts.');
  await press('#pause');
  const dead=await read(),bag=plein?{bois:9,pierre:5,fibre:5,baies:4}:s.bag;
  expect(dead.died).toBe(1);expect(dead.enemy).toBeNull();expect(dead.enemySeen).toBe(true);
  expect(dead.bag).toEqual(bag);expect(dead.choice).toBe('toit');expect(dead.axe).toBe(true);
  expect(dead.atelier).toEqual(s.atelier);expect(dead.visits).toEqual(s.visits);
  expect(dead.buildings).toEqual(s.buildings);
  expect(dead.player).toMatchObject(s.shelter);
  await page.reload();await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap({force:true});await page.clock.runFor(40);await waitRefugeReady(page,true);
  const resumed=await read();
  expect(resumed.died).toBe(1);expect(resumed.bag).toEqual(bag);expect(resumed.axe).toBe(true);
  expect(resumed.atelier).toEqual(s.atelier);expect(resumed.buildings).toEqual(s.buildings);
 });
}
