import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('comparatif Mur paysage court : image, deux légendes et texte intégral dans le vrai scroll Camp',async({page},info)=>{
 test.setTimeout(90000);
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.axe=true;s.atelier={...stock(s),planche:20,corde:20};s.bag={bois:12,pierre:20,fibre:20,baies:6};
 s.buildings.push({id:'pose-1',kind:'mur',x:-9,z:17,a:0},{id:'pose-2',kind:'etabli',x:-11,z:15,a:0},{id:'pose-3',kind:'scierie',x:-7,z:15,a:0},{id:'pose-4',kind:'jardin',x:-9,z:12,a:0});s.serial=4;
 await page.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
 const toggle=page.locator('[data-mur-compare="pose-1"]'),panel=page.locator('#mur-compare-pose-1'),figure=panel.locator('figure');
 await toggle.scrollIntoViewIfNeeded();await toggle.tap();await expect(panel).toBeVisible();
 await expect.poll(()=>figure.locator('img').evaluate((im:HTMLImageElement)=>im.complete&&im.naturalWidth===1040&&im.naturalHeight===540)).toBe(true);
 await expect(figure.locator('.mur-compare-names')).toHaveText('Mur IMur II');await expect(figure.locator('figcaption')).toHaveText('Aperçus studio des vrais modèles Blender · pas un ouvrage posé ni une preuve de disponibilité.');
 await figure.scrollIntoViewIfNeeded();
 const result=await figure.evaluate(e=>{
  const list=e.closest('#recipes')!,clip=list.getBoundingClientRect(),box=e.getBoundingClientRect(),caption=e.querySelector('figcaption')!,range=document.createRange();range.selectNodeContents(caption);
  const text=Array.from(range.getClientRects()).map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom}));
  const bounds=(r:DOMRect)=>({x:r.left,y:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
  return {clip:bounds(clip),figure:bounds(box),text,overflow:getComputedStyle(list).overflowY,scrollable:list.scrollHeight>list.clientHeight,cap:getComputedStyle(e.parentElement!).maxWidth};
 });
 expect(result.overflow).toBe('auto');expect(result.scrollable).toBe(true);expect(result.cap).toBe('360px');expect(result.figure.width).toBeLessThanOrEqual(360);
 expect(result.figure.y).toBeGreaterThanOrEqual(result.clip.y);expect(result.figure.bottom).toBeLessThanOrEqual(result.clip.bottom);
 expect(result.figure.x).toBeGreaterThanOrEqual(result.clip.x);expect(result.figure.right).toBeLessThanOrEqual(result.clip.right);
 expect(result.text.length).toBeGreaterThan(0);for(const line of result.text){expect(line.top).toBeGreaterThanOrEqual(result.clip.y);expect(line.bottom).toBeLessThanOrEqual(result.clip.bottom);expect(line.left).toBeGreaterThanOrEqual(result.clip.x);expect(line.right).toBeLessThanOrEqual(result.clip.right);}
 await page.screenshot({path:info.outputPath('comparatif-complet-paysage.png')});test.info().annotations.push({type:'mesure',description:JSON.stringify(result)});
});
