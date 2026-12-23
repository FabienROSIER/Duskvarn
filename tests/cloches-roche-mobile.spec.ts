import {expect,test} from '@playwright/test';
import {trace233} from './fixtures/cloches-rock.ts';
import {saveClochesSession} from '../src/cloches-session.ts';
import {waitInPlace} from './stationary-clock.ts';

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('une rame vraiment bloquée masque le faux cap, puis le rend dès la sortie',async({page,context})=>{
 test.setTimeout(80000);
 const raw=saveClochesSession(trace233()),key='duskvarn-v1-1';
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-20T08:00:00Z');
 await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');
 await expect(page.locator('#continue')).toBeEnabled();const resume=(await page.locator('#continue').boundingBox())!;
 await page.touchscreen.tap(resume.x+resume.width/2,resume.y+resume.height/2);
 await waitInPlace(page,220);
 const hint=page.locator('#hint');
 await expect(hint).toContainText('Barre · mouillage');
 const cdp=await context.newCDPSession(page),box=(await page.locator('#joystick').boundingBox())!;
 const x=box.x+box.width/2,y=box.y+box.height/2,rx=box.width*.43,ry=box.height*.43;
 const push=async(dx:number,dy:number)=>{
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*rx,y:y+dy*ry}]});
 };
 const release=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await push(0,-1);await waitInPlace(page,600);
 await expect(hint).toHaveText('Roche · longe le bord');
 await expect(hint.locator('.direction-mark')).toHaveCount(0);
 await release();await waitInPlace(page,180);
 await expect(hint).toContainText('Barre · mouillage');
 await push(1,0);await waitInPlace(page,410);await release();
 await push(0,-1);await waitInPlace(page,550);
 await expect(hint).toContainText('Barre · mouillage');
 await release();
});
