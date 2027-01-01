import {expect,test,type Page} from '@playwright/test';
import {costs,firstNightPreparation,newWorld,objective,serialize,restore,toolsCost} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
async function hit(page:Page,selector:string){
 const el=page.locator(selector);await el.scrollIntoViewIfNeeded();await expect(el).toBeInViewport({ratio:1});
 const box=await el.boundingBox();expect(box).not.toBeNull();expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44);
 expect(await el.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
}
for(const [width,height] of [[320,480],[360,640],[844,390],[1280,720]])test(`nouveau Rivage: titre, plan et prix lisibles ${width}×${height}`,async({browser},info)=>{
 test.setTimeout(100000);const touch=width<1000,ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await ctx.newPage();const press=(selector:string)=>touch?page.locator(selector).tap():page.locator(selector).click();try{await page.goto('/');
 await expect(page.locator('.intro-copy')).toBeVisible();await expect(page.locator('.intro-copy')).toContainText('réchauffer');await expect(page.locator('#release-version')).toBeVisible();await hit(page,'#start');
 await press('#start');await expect(page.locator('#intro')).toBeHidden();await press('#build');
 const panel=page.locator('#build-panel'),jump=page.locator('#build-family-jump');await expect(panel).toBeVisible();
 if(width===360){
   const raw=await page.evaluate(k=>localStorage.getItem(k),key);expect(raw).not.toBeNull();
   const native=restore(raw!)!,fresh=newWorld(native.seed);expect(native.bag).toEqual(fresh.bag);expect(native.axe).toBe(false);expect(native.buildings).toEqual([]);expect(native.choice).toBeNull();expect(native.dawn).toBe(false);
   expect(firstNightPreparation(native)).toBe('voile');expect(objective(native)).toBe('La nuit sera froide. Un feu à l’abri aide à tenir.');
   expect(costs.feu).toEqual({bois:3,pierre:3,fibre:0,baies:0});expect(toolsCost).toEqual({bois:2,pierre:2,fibre:1,baies:0});
   const notice=page.locator('#notice');await expect(notice).toHaveText(objective(native)+' Une hache peut faciliter la récolte.');await expect(notice).toBeVisible();
   await expect.poll(()=>notice.evaluate(el=>{const r=el.getBoundingClientRect(),p=document.querySelector('#build-panel')!.getBoundingClientRect(),j=document.querySelector('#joystick')!.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);const within=[...range.getClientRects()].every(t=>t.left>=r.left-.5&&t.right<=r.right+.5&&t.top>=r.top-.5&&t.bottom<=r.bottom+.5);const separate=(a:DOMRect)=>r.right<=a.left+.5||r.left>=a.right-.5||r.bottom<=a.top+.5||r.top>=a.bottom-.5;return r.top>=0&&r.bottom<=innerHeight&&within&&separate(p)&&(!j.width||separate(j));})).toBe(true);
 }
 if(width===320){await expect(page.locator('#build-title')).toHaveText('Choisir un plan');await jump.selectOption('parois');}
 else{await expect(jump).toHaveValue('camp');const status=page.locator('#build-placement-status');await expect(status).toHaveAttribute('data-plan-name','Feu');await expect(status).toBeVisible();expect(await status.evaluate(n=>getComputedStyle(n,'::before').content)).toContain('Feu');await jump.selectOption('parois');}
 const wall=page.locator('[data-build=mur]');await press('[data-build=mur]');if(width===320)await press('#change-build-plan');
 await jump.selectOption('parois');await wall.scrollIntoViewIfNeeded();
 const metrics=await page.locator('[data-build=mur],[data-build=porte]').evaluateAll(nodes=>nodes.flatMap(n=>{const lum=(rgb:string)=>{const a=rgb.match(/[\d.]+/g)!.slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];};const cssBg=getComputedStyle(n).backgroundColor,bg=lum(cssBg),opaque=(cssBg.match(/[\d.]+/g)?.length===3||Number(cssBg.match(/[\d.]+/g)?.[3])===1);return [n,...n.querySelectorAll('[data-build-cost],[data-build-detail]:not([hidden])')].map(e=>{const s=getComputedStyle(e),l=lum(s.color);return {opaque,ratio:(Math.max(l,bg)+.05)/(Math.min(l,bg)+.05),size:parseFloat(s.fontSize)};});}));
 for(const m of metrics){expect(m.opaque).toBe(true);expect(m.ratio).toBeGreaterThanOrEqual(4.5);expect(m.size).toBeGreaterThanOrEqual(12);}
 await hit(page,'[data-build=mur]');if(width===320)await press('[data-build=mur]');await hit(page,'#place');await hit(page,'#cancel-build');
 await page.screenshot({path:info.outputPath('ui-'+width+'.png')});
 }finally{await ctx.close();}
});
test('WebGL absent: nouvelle partie explicitement désactivée, sans écriture de carnet',async({page})=>{
 await page.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:any[]){return type.startsWith('webgl')?null:(old as any).call(this,type,...args);} as typeof old;});
 await page.goto('/');await expect(page.locator('#start')).toBeDisabled();await expect(page.locator('#intro-feedback')).toContainText('WebGL');
 const bg=await page.locator('#start').evaluate(e=>getComputedStyle(e,'::before').backgroundColor);expect(bg).toBe('rgb(50, 64, 68)');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
});

test('premier geste au bois avant aube : quantité visible puis réellement débitée',async({browser})=>{
 test.setTimeout(80000);const ctx=await browser.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage();try{const s=newWorld(42),n=s.nodes.find(n=>n.id==='start-0')!;Object.assign(s.player,{x:n.x,z:n.z,stamina:100,temp:100});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
 await expect(page.locator('#hint')).toContainText('Ramasser du bois · 4 rest. · non renouvelable · +1/geste',{timeout:25000});
 await page.locator('#gather').tap();await expect(page.locator('#notice')).toContainText('+1 bois');
 const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(after.dawn).toBe(false);expect(after.bag.bois).toBe(1);expect(after.nodes.find(x=>x.id===n.id)?.left).toBe(3);
 await expect(page.locator('#hint')).toContainText('3 rest. · non renouvelable',{timeout:25000});
 }finally{await ctx.close();}
});
