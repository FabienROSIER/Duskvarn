import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import * as W from '../src/world.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';
import {holdNativeTouch} from './native-touch-hold.ts';

const key='duskvarn-v1-1';
const read=async(page:Page)=>W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
function fixture(){
 const s=premierAccostage(42),w=(x:number,z:number)=>W.islandToWorld(42,'shoal',{x,z});
 s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...W.stock(s),bench2:true};
 for(const [x,z] of [[-19,2],[-10,2],[0,2],[10,0],[17,0],[19,0],[20.3,3]])marcher(s,w(x,z),.08);
 // Start facing the eastward passage; the real default plan points to the
 // measured old legal ground (178,0), targeted through the ordinary UI.
 s.player.a=Math.PI/2;
 const p={x:Math.round(s.player.x+2.8),z:Math.round(s.player.z)};
 expect(p.x).toBe(178);expect(Math.abs(p.z)).toBe(0);
 expect(W.footInteraction(s).kind).toBe('service-aiguilles');
 return s;
}
async function walk(page:Page,context:BrowserContext,p:W.P){
 const cdp=await context.newCDPSession(page);
 for(let i=0;i<5;i++){
  await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();const {player}=await read(page);
  await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
  const dx=p.x-player.x,dz=p.z-player.z,L=Math.hypot(dx,dz);if(L<.45)return;
  const b=(await page.locator('#joystick').boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2,r=Math.min(b.width,b.height)*.34;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+r*dx/L,y:y+r*dz/L}]});
  await holdNativeTouch(()=>waitInPlace(page,Math.round(L/4.7*1000)));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await waitInPlace(page,650);
 }
 throw Error('Geste natif hors d’atteinte '+JSON.stringify(p));
}

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('Aiguilles : refus de construire sur le tablier, puis vrai geste du levier et traversée tactile',async({page,context},info)=>{
 test.setTimeout(80000);
 const s=fixture(),raw=W.serialize(s),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const t=new Date('2026-12-26T08:00:00Z');await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));
 await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
 const scene=page.locator('#scene');for(const attr of ['data-goulet-gestes','data-aulnaie-ouvrages']){
  await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute(attr);},{timeout:12000}).toBe('blender');
 }
 await page.locator('#build').tap();await page.locator('[data-build=mur]').tap();
 await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute('data-mur-preview');},{timeout:12000}).toMatch(/blender|rivage/);
 const status=page.locator('#build-placement-status');await expect(status).toContainText('passage de service des Aiguilles');await expect(status).toHaveAttribute('data-valid','false');
 const place=page.locator('#place');await expect(place).toBeInViewport({ratio:1});await expect(place).not.toHaveClass(/primary/);
 const box=(await place.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
 await page.screenshot({path:info.outputPath('aiguilles-garde-portrait.png')});
 await place.tap();await expect(page.locator('#notice')).toContainText('passage de service des Aiguilles');
 expect((await read(page)).buildings).toEqual(s.buildings);expect((await read(page)).bag).toEqual(s.bag);
 await page.locator('#cancel-build').tap();const agir=page.locator('#gather');
 await expect(agir).toHaveAccessibleName('Abaisser le tablier du passage de service');await agir.tap();await waitInPlace(page,250);
 await expect(scene).toHaveAttribute('data-aiguilles-tablier','abaisse');
 const p=W.islandToWorld(42,'shoal',{x:31,z:3});await walk(page,context,p);
 await page.locator('#pause').tap();const saved=await read(page);expect(saved.aiguillesServiceOpen).toBe(true);expect(W.dist(saved.player,p)).toBeLessThan(.45);
 expect(saved.buildings).toEqual(s.buildings);expect(saved.bag).toEqual(s.bag);
 await page.reload();await page.locator('#continue').tap();await waitInPlace(page,200);
 await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute('data-aiguilles-tablier');},{timeout:12000}).toBe('abaisse');
 expect((await read(page)).bag).toEqual(s.bag);expect(errors).toEqual([]);
});
