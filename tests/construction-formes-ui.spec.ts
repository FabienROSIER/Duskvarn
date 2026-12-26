import {test,expect,type Page,type Locator} from '@playwright/test';
import {newWorld,stock,serialize,restore,discover,place,canPlace,placeJ2Kit,attachJ2Ramp,attachJ3Extension,type State} from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {j3MountKey} from '../src/construction-j3-render.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
async function boot(page:Page,s:State){await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);}
async function read(page:Page){return restore(await page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!},key))!;}
async function visible44(control:Locator){await expect(control).toBeVisible();const b=await control.boundingBox();expect(b!.width).toBeGreaterThanOrEqual(44);expect(b!.height).toBeGreaterThanOrEqual(44);const hit=await control.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});expect(hit).toBe(true);}
function corner(stocked:boolean){
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:stocked?8:1,pierre:2,fibre:0,baies:0};
 s.axe=true;s.atelier={...stock(s),bench2:true};s.serial=2;
 s.buildings=[{id:'pose-1',kind:'mur',x:-8.2,z:16.5,a:0},{id:'pose-2',kind:'mur',x:-9.5,z:17.8,a:Math.PI/2}];
 return s;
}
for(const [width,height,stocked] of [[320,480,true],[844,390,false]] as const)test.describe('formes actives '+width+'×'+height,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('angle réel choisi, pictogramme actif, retour Libre et cibles historiques intactes',async({page},info)=>{
  test.setTimeout(120000);
  const s=corner(stocked);await boot(page,s);const scene=page.locator('#scene'),deck=page.locator('#build-deck');
  await page.locator('#build').tap();await expect(deck).toHaveAttribute('aria-label','Caillebotis II');await deck.tap();
  await expect(scene).toHaveAttribute('data-caillebotis-triangles','blender',{timeout:30000});
  await expect(scene).toHaveAttribute('data-atelier-preview-variant','Caillebotis90');
  await expect(page.locator('#build-selected-name')).toHaveText('Caillebotis 90°');await expect(page.locator('#build-selected-icon')).toHaveAttribute('href','#plan-caillebotis90');
  await expect(deck).toHaveAttribute('aria-label','Caillebotis 90°');await expect(deck.locator('use')).toHaveAttribute('href','#plan-caillebotis90');
  await expect(deck.locator('svg')).toHaveAttribute('aria-hidden','true');await expect(deck).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#build-help-name')).toHaveText('Caillebotis 90°');await expect(page.locator('#build-help-text')).toHaveText(triangleHelp);
  const status=page.locator('#build-placement-status');
  if(stocked)await expect(status).toContainText('Angle 90°');else {await expect(status).toHaveText('Il faut 3 bois · 1 pierre');await expect(status).toHaveAttribute('data-valid','false');}
  await visible44(page.locator('#snap'));await visible44(page.locator('#rotate'));await visible44(page.locator('#place'));await visible44(page.locator('#pause'));
  if(width===320){
   const bar=page.locator('#build-compact-bar');
   await expect(page.locator('#build-catalogue')).toBeHidden();await visible44(page.locator('#change-build-plan'));
   const layout=await bar.evaluate(e=>{
    const word=e.querySelector('#build-selected-name')!,button=e.querySelector('#change-build-plan')!,wr=word.getBoundingClientRect(),br=button.getBoundingClientRect(),bar=e.getBoundingClientRect(),panel=document.getElementById('build-panel')!.getBoundingClientRect();
    return {overlap:wr.right>br.left+.5&&wr.bottom>br.top&&wr.top<br.bottom,wordOverflow:word.scrollWidth>word.clientWidth+1,barHeight:bar.height,panelTop:panel.top};
   });
   expect(layout.overlap).toBe(false);expect(layout.wordOverflow).toBe(false);expect(layout.barHeight).toBeLessThanOrEqual(46);expect(layout.panelTop).toBeGreaterThanOrEqual(240);await visibleWarning(page);
   await page.locator('#change-build-plan').tap();await expect(deck).toHaveAttribute('aria-label','Caillebotis II');await expect(deck.locator('use')).toHaveAttribute('href','#plan-caillebotis');await expect(page.locator('#build-help-text')).toHaveText(genericHelp);
   await page.locator('#change-build-plan').tap();await expect(page.locator('#build-selected-name')).toHaveText('Caillebotis 90°');await expect(page.locator('#build-help-text')).toHaveText(triangleHelp);await visibleWarning(page);
  }else{
   await expect(deck).toBeVisible();
   expect(await deck.evaluate(b=>b.scrollWidth<=b.clientWidth+1)).toBe(true);
   const p=(await page.locator('#pause').boundingBox())!,panel=(await page.locator('#build-panel').boundingBox())!;
   expect(Math.min(p.x+p.width,panel.x+panel.width)<=Math.max(p.x,panel.x)||Math.min(p.y+p.height,panel.y+panel.height)<=Math.max(p.y,panel.y)).toBe(true);
  }
  await page.screenshot({path:info.outputPath('angle-identite.png')});
  await page.locator('#snap').tap();
  await expect(page.locator('#build-selected-name')).toHaveText('Caillebotis');await expect(page.locator('#build-selected-icon')).toHaveAttribute('href','#plan-caillebotis');
  await expect(deck).toHaveAttribute('aria-label','Caillebotis II');await expect(deck.locator('use')).toHaveAttribute('href','#plan-caillebotis');await expect(page.locator('#build-help-text')).toHaveText(genericHelp);
  await page.locator('#snap').tap();await expect(page.locator('#build-selected-name')).toHaveText('Caillebotis 90°');await expect(page.locator('#build-help-text')).toHaveText(triangleHelp);
  if(stocked){await page.locator('#place').tap();await expect(page.locator('#build-panel')).toBeHidden();await expect.poll(async()=>{const p=await read(page);return [p.bag.bois,p.bag.pierre,p.buildings.at(-1)?.angleSol]}).toEqual([5,1,90]);}
  else {await page.locator('#place').tap();const p=await read(page);expect(p.bag).toEqual(s.bag);expect(p.buildings).toEqual(s.buildings);}
 });
});
function campFixture(){
 const s=newWorld(42),pose={x:-18.5,z:7.5,a:0};s.atelier={...stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:100,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);expect(placeJ2Kit(s,pose).ok).toBe(true);const id=s.j2!.kits[0].id;expect(attachJ2Ramp(s,id).ok).toBe(true);
 Object.assign(s.player,worldPoint(pose,1.35,.75));discover(s);expect(attachJ3Extension(s,id).ok).toBe(true);
 const specs=[[-38,3,45],[-38,6,73],[-35,6,90],[-35,3,135],[-32,6,undefined]] as const;
 for(const [x,z,angleSol] of specs){Object.assign(s.player,{x,z:z+2});discover(s);const p=angleSol===undefined?{x,z}:{x,z,angleSol};expect(canPlace(s,'caillebotis',p,0).ok).toBe(true);expect(place(s,'caillebotis',p,0).ok).toBe(true);}
 Object.assign(s.player,worldPoint(pose,1.35,.75));discover(s);
 expect(serialize(restore(serialize(s))!)).toBe(serialize(s));return s;
}
test.describe('formes possédées Camp 320×480',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('angles possédés exacts et terrasse composée puis palier après remboursement natif',async({page},info)=>{
  test.setTimeout(120000);const s=campFixture();await boot(page,s);
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-j3-mounted',j3MountKey(s),{timeout:30000});
  await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
  for(const [id,name,icon] of [['pose-3','Caillebotis 45°','caillebotis45'],['pose-4','Caillebotis 73°','caillebotis90'],['pose-5','Caillebotis 90°','caillebotis90'],['pose-6','Caillebotis 135°','caillebotis135'],['pose-7','Caillebotis','caillebotis']] as const){
   const card=page.locator('[data-camp-owner="'+id+'"]'),title=card.locator('strong').first();await expect(title).toContainText(name+' n° '+id.slice(5));await expect(title.locator('svg')).toHaveAttribute('aria-hidden','true');await expect(title.locator('use')).toHaveAttribute('href','#plan-'+icon);
  }
  const card=page.locator('.camp-card').filter({hasText:'Palier n° 1'}),title=card.locator('strong').first();
  await expect(title).toContainText('Terrasse · Palier n° 1');await expect(title.locator('use')).toHaveAttribute('href','#plan-j3-terrasse');await expect(card).toContainText('+72 cm');await expect(card).toContainText('Huit pilotis');
  await page.screenshot({path:info.outputPath('terrasse-camp.png')});
  await card.locator('summary').tap();const remove=card.locator('[data-remove-j3]');
  const recipes=page.locator('#recipes');expect(await recipes.evaluate(e=>e.scrollHeight>e.clientHeight&&getComputedStyle(e).overflowY==='auto')).toBe(true);
  await remove.scrollIntoViewIfNeeded();await visible44(remove);await page.screenshot({path:info.outputPath('terrasse-demontage-visible.png')});await remove.tap();await expect(remove).toContainText('Confirmer');await remove.tap();
  await expect(scene).toHaveAttribute('data-j2-rendus','4|1|1');await expect(title).toContainText('Palier n° 1 · +72 cm');await expect(title.locator('use')).toHaveAttribute('href','#plan-j2-kit');
  const after=await read(page);expect(after.j2!.kits[0].extension).toBeUndefined();expect(after.bag.bois).toBe(s.bag.bois+7);expect(after.bag.pierre).toBe(s.bag.pierre+3);expect(after.atelier!.planche).toBe(s.atelier!.planche+2);expect(after.atelier!.corde).toBe(s.atelier!.corde+1);
  expect(after.buildings).toEqual(s.buildings);await page.screenshot({path:info.outputPath('palier-camp.png')});
 });
});

const genericHelp='Plan Établi II. Lié : vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu. Carré sec et plat, appui valide : quitte-le puis active au Camp ou pose un casier (porteur sans surcoût).';
const triangleHelp='Ne porte pas de casier : carré seulement. Plan Établi II. En mode Lié, vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu.';

// Read the actual glyph rectangles, not merely CSS visibility of an offscreen
// span. No scroll/setter: the complete first sentence must be in the initial clip.
async function visibleWarning(page:Page){
 const warning='Ne porte pas de casier : carré seulement.';
 const evidence=await page.locator('#build-help-text').evaluate((e,phrase)=>{
  const text=e.firstChild,clip=e.closest<HTMLElement>('#build-options');
  if(!text||text.nodeType!==Node.TEXT_NODE||!text.textContent?.startsWith(phrase)||!clip)return {prefix:false,visible:false,scroll:999,overflow:''};
  const r=document.createRange();r.setStart(text,0);r.setEnd(text,phrase.length);
  const bounds=clip.getBoundingClientRect(),left=bounds.left+clip.clientLeft,top=bounds.top+clip.clientTop,right=left+clip.clientWidth,bottom=top+clip.clientHeight;
  const fragments=Array.from(r.getClientRects()).filter(b=>b.width>0&&b.height>0);
  const visible=fragments.length>0&&fragments.every(b=>b.left>=left-1&&b.right<=right+1&&b.top>=top-1&&b.bottom<=bottom+1&&e.contains(document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2)));
  return {prefix:true,visible,scroll:clip.scrollTop,overflow:getComputedStyle(clip).overflowY};
 },warning);
 expect(evidence.prefix).toBe(true);expect(evidence.overflow).toBe('auto');expect(evidence.scroll).toBeLessThanOrEqual(1);expect(evidence.visible).toBe(true);
}
