import {waitRefugeReady} from './refuge-ready.ts';
import {waitFendReady} from './fend-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,warmth} from '../src/world.ts';

const key='duskvarn-v1-1';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
async function camp(page:Page,t:number){
  const s=newWorld(42);s.t=t;s.axe=true;Object.assign(s.player,s.shelter);
  s.buildings=[{id:'pose-1',kind:'feu',...s.shelter,a:0}];s.serial=1;
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');
  const now=Date.now();await page.clock.install({time:new Date(now)});await page.clock.pauseAt(new Date(now+2500));
  await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap({force:true});await page.clock.runFor(40);await waitRefugeReady(page,true);
  const cdp=await page.context().newCDPSession(page);
  const event=(type:string,touchPoints:{x:number,y:number}[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const advance=(ms:number)=>page.clock.runFor(ms);
  const press=async(id:string,x=0,y=0,ms=0)=>{
    const b=(await page.locator(id).boundingBox())!;
    await event('touchStart',[{x:b.x+b.width/2+x,y:b.y+b.height/2+y}]);
    if(ms)await advance(ms);
    await event('touchEnd',[]);await advance(90);
  };
  return {advance,press,cdp};
}
test('première nuit au feu : le Fend-Sel existe, le cap du treuil ne détourne plus du refuge',async({page},info)=>{
  test.setTimeout(110000);
  const {advance,press,cdp}=await camp(page,706.75);
  await advance(80);await waitFendReady(page,true);await advance(3320);
  const hint=page.locator('#hint'),objective=page.locator('#objective');
  await expect(objective).toContainText('Aube dans');
  await expect(hint).toContainText('Le feu tient le Fend-Sel à distance.');
  await expect(page.getByRole('button',{name:'Veiller près du feu'})).toBeVisible();
  const screenshot=async(name:string)=>{
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png'});
    await info.attach(name,{body:Buffer.from(data,'base64'),contentType:'image/png'});
  };
  await screenshot('feu et menace');
  await press('#pause');const encounter=await read(page);
  expect(encounter.enemySeen).toBe(true);
  expect(encounter.enemy).toMatchObject({phase:'traque',hp:42});
  expect(encounter.player.hp).toBe(100);expect(warmth(encounter).fire).toBe(true);
  await press('#resume');
  await expect(hint).not.toContainText('Treuil');
  await expect(hint.locator('.direction-mark')).toHaveCount(0);
  await press('#joystick',31,6.6,1190);
  await expect(hint).toHaveText('Fend-Sel en attaque');
  await advance(1320);
  await expect(page.locator('#notice')).toContainText('Tu es touché');
  await expect(hint).not.toContainText('Treuil');
  await screenshot('impact hors du feu');
  await press('#pause');const hit=await read(page);
  expect(hit.player.hp).toBe(80);expect(warmth(hit).fire).toBe(false);
});
test('la première aube reste annoncée au refuge et le repère des ruines revient à la sortie',async({page})=>{
  const {advance,press}=await camp(page,899);
  await advance(350);
  await expect(page.locator('#objective')).toContainText('Aube dans');
  await advance(950);
  await expect(page.locator('#objective')).toHaveText('Première aube · camp abrité');
  await expect(page.locator('#hint')).not.toContainText('Stèle');
  await expect(page.locator('#hint .direction-mark')).toHaveCount(0);
  await press('#joystick',0,29,885);
  await expect(page.locator('#objective')).toHaveText('Ruines · stèle brisée');
  await expect(page.locator('#hint')).toContainText('Stèle derrière le refuge');
  await expect(page.locator('#hint .direction-mark')).toHaveCount(0);
  await press('#pause');const s=await read(page);
  expect(s.dawn).toBe(true);expect(s.t).toBeGreaterThan(900);
  expect(s.enemy).toBeNull();expect(s.choice).toBeNull();
});
test('avant la nuit, un foyer déjà protégé ne renvoie pas vers la voile',async({page})=>{
  const {advance}=await camp(page,600);
  await advance(350);
  await expect(page.locator('#objective')).toHaveText('Camp abrité · feu prêt pour la nuit');
  await expect(page.locator('#hint')).not.toContainText('Treuil :');
  await expect(page.locator('#hint .direction-mark')).toHaveCount(0);
});
