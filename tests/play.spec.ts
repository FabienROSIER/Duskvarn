import {installAtRefuge} from './sail-browser-fixture.ts';
import {waitFendReady} from './fend-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,serialize,canPlace,restore,type State} from '../src/world.ts';
import {installArrivalClock,pauseArrivalClock,stationWinchArrival} from './stationary-arrival.ts';
const key='duskvarn-v1-1';
const read=(page:Page)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)??'null'),key);
async function fixture(page:Page,s:State){await page.addInitScript(({k,raw})=>{if(!localStorage.getItem(k))localStorage.setItem(k,raw);},{k:key,raw:serialize(s)});}
async function resume(page:Page){await page.goto('/');await page.locator('#continue').click();await expect(page.locator('#intro')).toBeHidden();}
async function save(page:Page){await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#notice')).toContainText('enregistrée');await expect(page.locator('#pause-feedback')).toBeVisible();}
function errors(page:Page){const e:string[]=[];page.on('pageerror',err=>e.push(err.message));return e;}
function ready(s:State){Object.assign(s.bag,{bois:14,pierre:8,fibre:4});s.axe=true;return s;}

test('vrai départ PC, déplacement au clavier, sauvegarde puis réouverture',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:1366,height:768}});
  let page=await ctx.newPage();const e=errors(page);
  await page.goto('/');await page.locator('#seed').fill('42');await page.locator('#start').click();
  await expect(page.locator('#objective')).toContainText('La nuit sera froide. Un feu à l’abri aide à tenir.');
  const first=(await read(page)).player;
  await page.keyboard.down('d');await page.waitForTimeout(1000);await page.keyboard.up('d');
  await save(page);const w=await read(page);
  expect(Math.hypot(w.player.x-first.x,w.player.z-first.z)).toBeGreaterThan(0.7);
  await page.locator('#resume').click();
  await expect(page.locator('canvas[data-rivage="blender"]')).toBeVisible();
  await page.screenshot({path:info.outputPath('bureau-jour.png')});
  await save(page);
  const closed=(await read(page)).t;
  await page.close();page=await ctx.newPage();await page.goto('/');
  await expect(page.locator('#continue')).toBeVisible();
  expect((await read(page)).t).toBe(closed);await page.locator('#continue').click();
  await expect(page.locator('#intro')).toBeHidden();
  expect(e).toEqual([]);await ctx.close();
});
test('tactile portrait : récolte, fabrication et vraie pose sauvegardée',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(),e=errors(page),s=newWorld(42);
  const wood=s.nodes.find(n=>n.kind==='bois')!;
  s.player.x=wood.x;s.player.z=wood.z;Object.assign(s.bag,{bois:8,pierre:7,fibre:4});
  // Orientation de départ avec emplacement réellement constructible à 2,8 m.
  for(let i=0;i<8;i++){const a=i*Math.PI/4,p={x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)};if(canPlace(s,'feu',p).ok){s.player.a=a;break;}}
  await fixture(page,s);await resume(page);
  await page.locator('#gather').tap();await expect(page.locator('#inventory')).toContainText('Bois 9');
  await page.locator('#craft').tap();
  await page.locator('[data-recipe="axe"]').tap();
  await page.locator('#close-book').tap();
  await expect(page.locator('#inventory')).toContainText('Hache');
  await page.locator('#build').tap();await expect(page.locator('#build-panel')).toBeVisible();
  await page.locator('#rotate').tap();await page.locator('#place').tap();
  await expect(page.locator('#build-panel')).toBeHidden();
  const after=await read(page);expect(after.buildings[0].kind).toBe('feu');expect(after.bag.bois).toBe(4);
  expect(await page.locator('#joystick').isVisible()).toBeTruthy();expect(e).toEqual([]);
  await page.screenshot({path:info.outputPath('portrait-jour.png')});
  const box=await page.locator('#joystick').boundingBox();expect(box).not.toBeNull();
  const cdp=await ctx.newCDPSession(page), x=box!.x+box!.width/2+27, y=box!.y+box!.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await page.waitForTimeout(800);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await save(page);
  const moved=(await read(page)).player;
  expect(Math.hypot(moved.x-after.player.x,moved.z-after.player.z)).toBeGreaterThan(0.35);
  await ctx.close();
});
test('tactile paysage : la caisse arrive réellement et se collecte une fois',async({browser},info)=>{
  test.setTimeout(75_000);
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(), e=errors(page),s=ready(newWorld(42));
  s.player={...s.player,...s.rack};s.t=598;
  await installArrivalClock(page);
  await fixture(page,s);await resume(page);
  await page.locator('#gather').tap();await expect(page.locator('#choice-panel')).toBeVisible();
  await pauseArrivalClock(page);
  await page.locator('[data-choice="treuil"]').tap();await expect(page.locator('#choice-panel')).toBeHidden();
  let w=await read(page);expect(w.cargo).toBe('enRoute');expect(w.bag.bois).toBe(14);
  const launched=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  const arrived=await stationWinchArrival(page,launched);
  await info.attach('temps-treuil-paysage',{body:JSON.stringify({launchAt:launched.launchAt,before:arrived.before.t,delivered:arrived.delivered.t}),contentType:'application/json'});
  await page.locator('#gather').tap();w=await read(page);expect(w.cargo).toBe('pris');expect(w.bag).toEqual({...launched.bag,bois:19,pierre:11,fibre:6});
  await page.locator('#gather').tap();expect((await read(page)).cargo).toBe('pris');expect((await read(page)).bag).toEqual(w.bag);
  await page.clock.resume();
  expect(e).toEqual([]);await page.screenshot({path:info.outputPath('paysage-treuil.png')});await ctx.close();
});
test('bifurcation réelle : le toit existe, la nuit passe sous abri',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  let page=await ctx.newPage(),s=ready(newWorld(21));
  s.player={...s.player,...s.rack};s.t=698;
  await fixture(page,s);await resume(page);
  await page.locator('#gather').tap();await page.locator('[data-choice="toit"]').tap();
  const pending=restore(JSON.stringify(await read(page)))!;expect(pending.sailCarried).toBe(true);expect(pending.buildings).toEqual([]);
  const w1=await installAtRefuge(page,pending,true);expect(w1.buildings.find((b:{kind:string})=>b.kind==='toit')).toBeTruthy();expect(w1.cargo).toBe('absent');
  await page.screenshot({path:info.outputPath('paysage-nuit.png')});
  await page.close();page=await ctx.newPage();
  await page.addInitScript(k=>{const w=JSON.parse(localStorage.getItem(k)!);w.t=899.6;Object.assign(w.player,{x:w.buildings[0].x,z:w.buildings[0].z,temp:60});localStorage.setItem(k,JSON.stringify(w));},key);
  await resume(page);
  // L’aube n’est pas le cap local : la stèle peut déjà être visible depuis le toit.
  await expect(page.locator('#notice')).toHaveText('Le jour se lève. Le canot peut partir.');
  await expect(page.locator('#vitals')).toContainText('À couvert');
  await save(page);
  const morning=await read(page);
  expect(morning).toMatchObject({dawn:true,died:0,visits:{ruins:false},choice:'toit',cargo:'absent'});
  expect(morning.t).toBeGreaterThanOrEqual(900);
  expect(morning.buildings).toEqual(w1.buildings);
  await ctx.close();
});
test('le Fend-Sel est combattable, les erreurs de l’écran titre sont visibles',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(),error=errors(page),s=ready(newWorld(42));
  s.t=752;s.player.a=0;
  s.enemy={x:s.player.x,z:s.player.z+2.2,a:Math.PI,hp:42,phase:'traque',timer:0,spent:false};
  s.enemySeen=true;
  await fixture(page,s);await page.goto('/');
  await page.locator('#seed').fill('-1');await page.locator('#start').tap();
  await expect(page.locator('#intro-feedback')).toBeVisible();
  await expect(page.locator('#intro-feedback')).toContainText('nombre entier');
  await page.locator('#continue').tap();await waitFendReady(page);
  await expect(page.locator('#notice')).toContainText('carapace');
  await page.locator('#attack').tap();
  await expect(page.locator('#notice')).toContainText('repoussé');
  expect((await read(page)).enemy.hp).toBe(19);
  await page.screenshot({path:info.outputPath('Fend-Sel.png')});expect(error).toEqual([]);await ctx.close();
});
test('carte tactile : repères découverts seulement, pause et reprise conservées',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  let page=await ctx.newPage(),w=newWorld(42);
  w.player={...w.player,...w.rack};
  await fixture(page,w);await resume(page);
  await page.locator('#map-open').tap();
  const map=page.getByRole('dialog',{name:'Carte du rivage'});
  await expect(map).toBeVisible();
  await expect(map.locator('[data-repere="joueur"]')).toHaveCount(1);
  await expect(map.getByText('Toi',{exact:true})).toBeVisible();
  await expect(map.getByText('N',{exact:true})).toBeVisible();
  await expect(map.locator('[data-repere="treuil"]')).toHaveCount(1);
  await expect(map.locator('[data-repere="stèle"]')).toHaveCount(0);
  const close=map.getByRole('button',{name:'Fermer'});
  await expect(close).toBeFocused();
  const before=(await read(page)).t;
  await page.waitForTimeout(1000);
  await page.screenshot({path:info.outputPath('carte-portrait.png')});
  // Les deux clics sont dans la même tâche DOM : aucun pas du jeu ne peut
  // s'intercaler quand la carte est fermée, même sur un runner chargé.
  await page.evaluate(()=>{
    document.getElementById('map-close')!.click();
    document.getElementById('map-open')!.click();
  });
  expect((await read(page)).t).toBe(before);
  await close.tap();
  await expect(map).toBeHidden();
  await page.locator('#map-open').tap();
  await expect(map).toBeVisible();
  await page.close();
  page=await ctx.newPage();
  await resume(page);await page.locator('#map-open').tap();
  await expect(page.locator('#map-svg [data-repere="treuil"]')).toHaveCount(1);
  await ctx.close();
});
