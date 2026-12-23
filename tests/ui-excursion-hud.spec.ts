import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {hacheEtMateriaux} from './premiere-nuit-fixture.ts';
import {readClochesSession,saveClochesSession,stepClochesSession} from '../src/cloches-session.ts';
import {isNight,serialize} from '../src/world.ts';
import {forgeWarmth} from '../src/fours.ts';

const night=readClochesSession(readFileSync(new URL('./fixtures/fours-abri-neutre.v9.json',import.meta.url),'utf8'))!;
if(!night||night.world.axe||!forgeWarmth(night).covered)throw Error('Authentic covered no-axe fixture required');
for(let i=0;i<4000&&!isNight(night.world.t);i++)stepClochesSession(night,.25,{steer:0,throttle:0});
if(!isNight(night.world.t)||night.world.died||night.world.player.hp!==100)throw Error('Real night must be reached without death');
const rawNight=saveClochesSession(night);
const day=hacheEtMateriaux();
if(!day.axe||isNight(day.t))throw Error('Native axe in daylight required');
const rawDay=serialize(day);
for(const viewport of [{width:320,height:480},{width:844,height:390}]){
 test.describe(`${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('HUD réel : reprendre une excursion sans hache de nuit après un carnet avec hache de jour',async({page},info)=>{
   test.setTimeout(150000);
   const key='duskvarn-v1-';
   await page.addInitScript(({key,rawDay,rawNight})=>{
    if(localStorage.getItem('ui-excursion-fixture'))return;
    localStorage.setItem('ui-excursion-fixture','1');
    for(const [n,raw] of [[1,rawDay],[2,rawNight]] as const){
     localStorage.setItem(key+n,raw);localStorage.setItem(key+n+'-backup',raw);
    }
   },{key,rawDay,rawNight});
   await page.goto('/');
   const resumeSlot=async(n:number)=>{
    await page.locator('#manage-saves').tap();
    await page.locator('#carnet-list section').nth(n-1).getByRole('button',{name:'Reprendre',exact:true}).tap();
    await expect(page.locator('#intro')).toBeHidden({timeout:30000});
   };
   const title=async()=>{
    await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();
    await page.locator('#return-title').tap();await expect(page.locator('#intro')).toBeVisible();
   };
   await resumeSlot(1);
   await expect(page.locator('#pack-axe')).toBeVisible();await expect(page.locator('#inventory')).toContainText('Hache');
   await expect(page.locator('#hud')).not.toHaveClass(/\bnight\b/);
   await title();await resumeSlot(2);
   await expect(page.locator('#objective')).toContainText('Cloches creuses');await expect(page.locator('#inventory')).not.toContainText('Hache');
   await expect(page.locator('#time')).toContainText('Nuit');
   await expect(page.locator('#pack-axe')).toBeHidden();await expect(page.locator('#hud')).toHaveClass(/\bnight\b/);
   await page.screenshot({path:info.outputPath('nuit-sans-hache.png')});
   await title();await resumeSlot(1);
   await expect(page.locator('#pack-axe')).toBeVisible();await expect(page.locator('#hud')).not.toHaveClass(/\bnight\b/);
   await page.screenshot({path:info.outputPath('jour-hache.png')});
  });
 });
}
