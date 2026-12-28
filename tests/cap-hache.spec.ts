import {waitVestigesReady} from './vestiges-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

const key='duskvarn-v1-1';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
test.use({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
test('le conseil Feu passe du bois à la pierre après trois bois sans désactiver la récolte',async({page},info)=>{
  test.setTimeout(120000);
  await page.goto('/');
  await page.locator('#seed').fill('317');
  const now=Date.now();await page.clock.install({time:new Date(now)});await page.clock.pauseAt(new Date(now+2500));
  await expect(page.locator('#start')).toBeEnabled();await page.locator('#start').tap({force:true});await page.clock.runFor(450);
  const cdp=await page.context().newCDPSession(page);
  const event=(type:string,touchPoints:{x:number,y:number}[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const advance=(ms:number)=>page.clock.runFor(ms);
  const press=async(id:string,x=0,y=0,ms=0)=>{
    const b=(await page.locator(id).boundingBox())!;
    await event('touchStart',[{x:b.x+b.width/2+x,y:b.y+b.height/2+y}]);
    if(ms)await advance(ms);
    await event('touchEnd',[]);await advance(160);
  };
  await press('#joystick',-32,9.6,700);await press('#joystick',-32,0,500);await press('#joystick',-12.8,32,400);
  const act=page.getByRole('button',{name:'Ramasser du bois',exact:true});
  await expect(act).toBeEnabled();
  await press('#gather');expect((await read(page)).bag.bois).toBe(1);
  await expect(page.locator('#hint')).toHaveText('Ramasser du bois');
  await press('#gather');expect((await read(page)).bag).toMatchObject({bois:2,pierre:0,fibre:0});
  await expect(act).toBeEnabled();
  await expect(page.locator('#hint')).toHaveText('Ramasser du bois');
  await press('#gather');expect((await read(page)).bag).toMatchObject({bois:3,pierre:0,fibre:0});
  const screenshot=await cdp.send('Page.captureScreenshot',{format:'png'});
  await info.attach('bois suffisant, pierre manquante',{body:Buffer.from(screenshot.data,'base64'),contentType:'image/png'});
  await expect(page.locator('#hint')).toContainText('Cherche : pierre');
  await expect(page.locator('#hint .direction-mark')).toBeVisible();
  await press('#gather');expect((await read(page)).bag).toMatchObject({bois:4,pierre:0});
});

test('la fibre facultative garde son action même si un feu demanderait des pierres',async({page},info)=>{
  const s=newWorld(317);s.bag.bois=2;
  Object.assign(s.player,{x:-2.7143694408939947,z:8.214217827218434});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').tap();
  const act=page.getByRole('button',{name:'Cueillir des fibres',exact:true});
  await expect(page.locator('#hint')).toHaveText('Cueillir des fibres');
  await act.tap();
  expect((await read(page)).bag).toMatchObject({bois:2,pierre:0,fibre:1});
  await page.screenshot({path:info.outputPath('fibre-suffisante.png')});
  await expect(page.locator('#hint')).toHaveText('Cueillir des fibres');
  await expect(page.locator('.world-marker')).toBeHidden();
  await expect(act).toBeEnabled();
  await act.tap();expect((await read(page)).bag).toMatchObject({bois:2,pierre:0,fibre:2});
});

test('ni repère trompeur à portée concurrente, ni priorité sur une interaction avec la stèle',async({page})=>{
  const adjacent=newWorld(317);adjacent.bag.bois=2;adjacent.bag.fibre=1;
  Object.assign(adjacent.player,{x:-4.92,z:8.35});
  const ruins=newWorld(317);ruins.bag.bois=2;Object.assign(ruins.player,ruins.ruins);
  await page.addInitScript(({key,adjacent,ruins})=>{
    if(location.search||!localStorage.getItem(key))localStorage.setItem(key,location.search?ruins:adjacent);
  },{key,adjacent:serialize(adjacent),ruins:serialize(ruins)});
  await page.goto('/');await page.locator('#continue').tap();
  await expect(page.getByRole('button',{name:'Cueillir des fibres',exact:true})).toBeEnabled();
  await expect(page.locator('#hint')).toHaveText('Cueillir des fibres');
  await page.goto('/?stele');await page.locator('#continue').tap();await waitVestigesReady(page);
  await expect(page.getByRole('button',{name:'Lire la stèle brisée',exact:true})).toBeEnabled();
  await expect(page.locator('#hint')).toContainText('Lire la stèle brisée');
});
