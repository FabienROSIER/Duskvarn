import {test,expect} from '@playwright/test';import {newWorld,place,serialize} from '../../src/world.ts';import {waitRefugeReady} from '../../tests/refuge-ready.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
test('real Fenêtre I scrollport size at failed physical target',async({page},info)=>{
 const s=newWorld(42);Object.assign(s.player,{a:0});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:0};
 expect(place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok).toBe(true);
 await page.route(/\/assets\/mur-fenetre-i-[^?]+\.glb(?:\?.*)?$/,r=>r.abort());
 await page.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
 await expect(page.locator('#scene')).toHaveAttribute('data-bench','blender',{timeout:14000});
 if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}
 await page.locator('#build').tap();await page.locator('#build-family-jump').selectOption('parois');
 const card=page.getByRole('button',{name:'Mur à fenêtre I',exact:true});await card.scrollIntoViewIfNeeded();
 const data=await page.evaluate(async()=>{await new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));const names=['#build-panel','.builder-title','#build-title','#build-compact-bar','.build-family-nav','#build-options','[data-build=fenetre]','#hud .readouts'];return names.map(name=>{const el=document.querySelector<HTMLElement>(name)!,r=el.getBoundingClientRect();return {name,top:r.top,bottom:r.bottom,width:r.width,height:r.height,scrollTop:el.scrollTop,clientHeight:el.clientHeight,points:[[.25,.25],[.5,.5],[.75,.75]].map(([x,y])=>el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))};});});
 console.log('WINDOW_GEOMETRY '+JSON.stringify(data));await page.screenshot({path:info.outputPath('window-portrait-geometry.png')});
});
