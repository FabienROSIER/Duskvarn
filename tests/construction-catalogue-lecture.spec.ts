import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {restore,costText,costs} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
const raw=readFileSync(new URL('./fixtures/pic-planche-etabli.v1.json',import.meta.url),'utf8');
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
test('portrait court : une vraie carte entière avant tout défilement, sur le carnet acquis seed42',async({page},info)=>{
 test.setTimeout(90000);
 const source=restore(raw)!;expect(source.seed).toBe(42);expect(source.axe).toBe(true);expect(!!source.atelier?.bench2).toBe(false);
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
 await expect(page.locator('#pause-panel')).toBeHidden();await page.locator('#build').tap();
 const panel=page.locator('#build-panel'),options=page.locator('#build-options'),catalogue=page.locator('#build-catalogue'),select=page.locator('#build-family-jump');
 await expect(catalogue).toBeVisible();await expect(select).toHaveValue('camp');await expect(catalogue.locator('[data-build]')).toHaveCount(14);await expect(catalogue.locator('[data-build]:not([hidden])')).toHaveCount(9);await expect(catalogue.locator('#build-j2-kit')).toBeHidden();await expect(catalogue.locator('#build-j2-ramp')).toBeHidden();await expect(catalogue.locator('#build-j2-extension')).toBeHidden();
 const measure=()=>page.evaluate(()=>{
  const bbox=(el:Element)=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
  const clip=document.querySelector('#build-options')!,c=bbox(clip),panel=bbox(document.querySelector('#build-panel')!),joystick=bbox(document.querySelector('#joystick')!),jump=bbox(document.querySelector('#build-family-jump')!);
  const cards=[...document.querySelectorAll<HTMLButtonElement>('#build-catalogue [data-build]:not([hidden])')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const b=bbox(e),inner=[...e.querySelectorAll('svg,[data-build-cost]')].map(bbox);const name=document.createRange();name.selectNode(e.lastChild!);for(const r of name.getClientRects())inner.push({x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom});const points=[[b.x+2,b.y+2],[b.right-2,b.y+2],[b.x+2,b.bottom-2],[b.right-2,b.bottom-2]];const visible=b.x>=c.x-1&&b.right<=c.right+1&&b.y>=c.y-1&&b.bottom<=c.bottom+1&&points.every(([x,y])=>e.contains(document.elementFromPoint(x,y)))&&inner.every(r=>r.y>=c.y-1&&r.bottom<=c.bottom+1&&r.x>=c.x-1&&r.right<=c.right+1);return {kind:e.dataset.build,b,inner,visible};});
  const jumpNode=document.querySelector('#build-family-jump')!;
  const jumpHit=[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>jumpNode.contains(document.elementFromPoint(jump.x+x*jump.w,jump.y+y*jump.h)));
  return {clip:c,panel,joystick,jump,jumpHit,scrollTop:clip.scrollTop,scrollHeight:clip.scrollHeight,clientHeight:clip.clientHeight,scene:document.elementFromPoint(160,200)?.id,cards};
 });
 const opened=await measure();console.log(JSON.stringify({opened}));await page.screenshot({path:info.outputPath('catalogue-320-initial.png')});
 expect(opened.scrollTop).toBeGreaterThan(0);await expect(page.locator('#build-fire-summary')).toContainText('3 bois · 3 pierres');expect(opened.cards.some(card=>card.visible&&card.b.h>=44&&card.b.w>=44)).toBe(true);
 // The same select now sits above the fire scrollport instead of covering cards.
 expect(opened.jump.h).toBeGreaterThanOrEqual(44);expect(opened.jump.w).toBeGreaterThanOrEqual(44);
 expect(opened.jump.y).toBeGreaterThanOrEqual(opened.panel.y);expect(opened.jump.bottom).toBeLessThanOrEqual(opened.clip.y);expect(opened.jumpHit).toBe(true);
 await expect(select).toHaveAccessibleName('Aller à une famille de plans');
 await expect(page.locator('#build-title')).toBeVisible();
 const close=page.locator('#cancel-build');await expect(close).toBeInViewport({ratio:1});
 expect(await close.evaluate(el=>{const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44&&[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)));})).toBe(true);
 const originalJump=await select.elementHandle();expect(originalJump).not.toBeNull();
 expect(opened.scene).toBe('scene');expect(opened.panel.x).toBeGreaterThanOrEqual(opened.joystick.right);
 await expect(page.locator('#build-title')).toHaveText('Choisir un plan');await expect(page.locator('#place')).toBeHidden();await expect(page.locator('#rotate')).toBeHidden();await expect(page.locator('#build-placement-status')).toBeHidden();
 expect(opened.scrollHeight).toBeGreaterThan(opened.clientHeight);await expect(page.locator('#scene')).toHaveAttribute('data-foyer-preview','aucun');
 await page.touchscreen.tap(160,200);await page.mouse.click(160,200);await page.keyboard.press('r');await expect(page.locator('#scene')).toHaveAttribute('data-foyer-preview','aucun');
 await select.selectOption('camp');await expect.poll(async()=>{const m=await measure();return m.cards.some(c=>c.kind==='feu'&&c.visible);}).toBe(true);
 await page.locator('#change-build-plan').tap();await expect(catalogue).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Feu');await expect(page.locator('#place')).toBeVisible();
 await page.locator('#change-build-plan').tap();await expect(catalogue).toBeVisible();await expect(select).toHaveValue('camp');
 expect(await select.evaluate((node,initial)=>node===initial,originalJump!)).toBe(true);
 await select.selectOption('parois');const mur=catalogue.locator('[data-build=mur]');await expect(mur.locator('[data-build-cost]')).toHaveText(costText(costs.mur));await mur.tap();
 await expect(catalogue).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Mur');await expect(page.locator('#build-title')).toHaveText('Bâtir au sol');const compact=await panel.boundingBox();expect(compact!.height).toBeLessThan(opened.panel.h);
 for(const id of ['snap','rotate','place','cancel-build','change-build-plan']){const el=page.locator('#'+id);await expect(el).toBeInViewport({ratio:1});const r=await el.boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);}
 await page.screenshot({path:info.outputPath('catalogue-320-selected.png')});
 await page.locator('#change-build-plan').tap();const reopened=await measure();expect(reopened.scrollTop).toBe(0);expect(reopened.cards.some(card=>card.visible)).toBe(true);await expect(mur).toHaveAttribute('aria-pressed','true');expect(await select.evaluate((node,initial)=>node===initial,originalJump!)).toBe(true);
 await mur.focus();await mur.press('Enter');await expect(catalogue).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Mur');await expect(page.locator('#change-build-plan')).toBeFocused();await page.keyboard.press('Escape');await expect(panel).toBeHidden();await expect(page.locator('#build')).toBeFocused();await page.locator('#pause').tap();const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(saved.bag).toEqual(source.bag);expect(saved.buildings).toEqual(source.buildings);
});
