import {expect,test,type Page,type Locator} from '@playwright/test';
import {newWorld,stock,serialize,restore,costText,costs} from '../src/world.ts';
import {catalogueFamilies,firePrice} from '../src/construction-catalogue.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
function fixture(up:boolean){const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.axe=true;s.bag={bois:0,pierre:0,fibre:0,baies:0};s.atelier={...stock(s),...(up?{bench2:true as const}:{})};return s;}
async function start(page:Page,up:boolean,touch=false){const s=fixture(up);await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await page.goto('/');const resume=page.locator('#continue');if(touch)await resume.tap();else await resume.click();await waitRefugeReady(page);await expect(page.locator('#pause-panel')).toBeHidden();const build=page.locator('#build');if(touch)await build.tap();else await build.click();return s;}
const target=(page:Page,x:number,y:number)=>page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y});
async function size(button:Locator){const box=await button.boundingBox();expect(box).not.toBeNull();expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44);return box!;}
async function separate(a:Locator,b:Locator){const x=await a.boundingBox(),y=await b.boundingBox();expect(x).not.toBeNull();expect(y).not.toBeNull();expect(Math.min(x!.x+x!.width,y!.x+y!.width)-Math.max(x!.x,y!.x)<=0||Math.min(x!.y+x!.height,y!.y+y!.height)-Math.max(x!.y,y!.y)<=0).toBe(true);}
for(const viewport of [{width:320,height:480},{width:844,height:390},{width:1280,height:720}])test.describe(`${viewport.width}×${viewport.height} : catalogue par familles`,()=>{
 const touch=viewport.width<1000;test.use({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 test('plans appris, coûts natifs et navigation sans couvrir la visée',async({page},info)=>{
  test.setTimeout(120000);const before=await start(page,true,touch),panel=page.locator('#build-panel'),options=page.locator('#build-options'),catalogue=page.locator('#build-catalogue'),jump=page.locator('#build-family-jump');
  await expect(catalogue).toBeVisible();const expected=catalogueFamilies(true,true);await expect(catalogue.locator('[data-build-family]:not([hidden])')).toHaveCount(5);await expect(jump.locator('option')).toHaveCount(5);await expect(jump).toHaveValue('camp');await expect(catalogue.locator('[data-build=feu]')).toHaveAttribute('aria-pressed','true');
  // One read of the rendered DOM: all twelve cards are checked, avoiding dozens of
  // separate remote locator calls while software WebGL is rendering a PC frame.
  const rendered=await catalogue.evaluate(root=>Array.from(root.querySelectorAll<HTMLElement>('[data-build-family]:not([hidden])')).map(section=>{
   const title=section.querySelector('h3')!,heading=title.getBoundingClientRect();
   return {id:section.dataset.buildFamily,label:title.textContent,headingBottom:heading.bottom,cards:Array.from(section.querySelectorAll<HTMLElement>('[data-build-card]:not([hidden])')).map(card=>{
    const button=card.querySelector<HTMLButtonElement>('[data-build]')!,detail=button.querySelector<HTMLElement>('[data-build-detail]')!,box=button.getBoundingClientRect(),style=getComputedStyle(button),d=detail.getBoundingClientRect();
    return {kind:card.dataset.buildCard,buttonKind:button.dataset.build,visible:box.width>0&&box.height>0&&style.visibility!=='hidden',description:button.getAttribute('aria-describedby'),icon:button.querySelector('use')!.getAttribute('href'),cost:button.querySelector('[data-build-cost]')!.textContent,detail:detail.textContent,detailHidden:d.width===0||d.height===0||getComputedStyle(detail).visibility==='hidden',width:box.width,height:box.height,y:box.y};
   })};
  }));
  expect(rendered.map(f=>f.id)).toEqual(expected.map(f=>f.id));
  for(const family of expected){
   const section=rendered.find(f=>f.id===family.id)!;expect(section.label).toBe(family.label);expect(section.cards.map(c=>c.kind)).toEqual(family.plans.map(p=>p.kind));
   for(const plan of family.plans){
    const card=section.cards.find(c=>c.kind===plan.kind)!;expect(card.buttonKind).toBe(plan.kind);expect(card.visible).toBe(true);expect(card.description).toBe('build-card-meta-'+plan.kind);expect(card.icon).toBe('#plan-'+plan.kind);if(plan.kind==='etabli'){expect(card.icon).toBe('#plan-etabli');expect(card.detail).toBe('Plans II appris');}expect(card.cost).toBe(plan.cost);if(plan.kind!=='j2-kit'&&plan.kind!=='j2-ramp'&&plan.kind!=='j2-extension')expect(plan.cost).toBe(plan.kind==='feu'?firePrice():costText(costs[plan.kind]));expect(card.width).toBeGreaterThanOrEqual(44);expect(card.height).toBeGreaterThanOrEqual(44);expect(section.headingBottom).toBeLessThan(card.y);
    if(plan.detail)expect(card.detail).toBe(plan.kind==='j2-ramp'?'Approche un palier sans rampe (≤3,5 m)':plan.detail);else expect(card.detailHidden).toBe(true);
   }
  }
  await expect(catalogue.locator('[data-build]')).toHaveCount(14);await expect(catalogue.locator('[data-build]:not([hidden])')).toHaveCount(13);await expect(page.locator('#build-j2-extension')).toBeHidden();await expect(catalogue.locator('#build-j2-kit,#build-j2-ramp')).toHaveCount(2);await expect(page.locator('#build-j2-ramp')).toBeDisabled();
  const palette=await page.locator('#build-j2-ramp').evaluate(n=>{const lum=(rgb:string)=>{const a=rgb.match(/[\d.]+/g)!.slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];};const cssBg=getComputedStyle(n).backgroundColor,bg=lum(cssBg),opaque=(cssBg.match(/[\d.]+/g)?.length===3||Number(cssBg.match(/[\d.]+/g)?.[3])===1);return [n,...n.querySelectorAll('[data-build-cost],[data-build-detail]:not([hidden])')].map(e=>{const s=getComputedStyle(e),l=lum(s.color);return {opaque,ratio:(Math.max(l,bg)+.05)/(Math.min(l,bg)+.05),size:parseFloat(s.fontSize)};});});
  for(const m of palette){expect(m.opaque).toBe(true);expect(m.ratio).toBeGreaterThanOrEqual(4.5);expect(m.size).toBeGreaterThanOrEqual(12);}
await expect(catalogue.locator('#j2-next')).toHaveCount(0);await size(jump);
  const old=await panel.boundingBox();const scrollable=await options.evaluate(el=>el.scrollHeight>el.clientHeight);
  if(touch)await jump.selectOption('camp');else{await jump.focus();await jump.press('End');}
  await expect(jump).toHaveValue('camp');if(scrollable)await expect.poll(()=>options.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  const newBox=await panel.boundingBox();expect(newBox!.y).toBeCloseTo(old!.y,0);expect(newBox!.height).toBeCloseTo(old!.height,0);
  if(touch)await separate(panel,page.locator('#joystick'));
  const aim=viewport.width===320?{x:160,y:200}:{x:viewport.width/2,y:viewport.height/2};expect(await target(page,aim.x,aim.y)).toBe('scene');
  await page.screenshot({path:info.outputPath('familles-camp-'+viewport.width+'.png')});
  const mur=catalogue.locator('[data-build="mur"]');if(touch)await mur.tap();else{await mur.focus();await mur.press('Enter');}
  await expect(mur).toHaveAttribute('aria-pressed','true');await expect(page.locator('#build-help-name')).toHaveText('Mur');
  if(viewport.width===320){await expect(catalogue).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Mur');await expect(page.locator('#change-build-plan')).toHaveText('Changer de plan');await size(page.locator('#change-build-plan'));}
  else await expect(catalogue).toBeVisible();
  for(const id of ['snap','rotate','place','cancel-build']){const el=page.locator('#'+id);await expect(el).toBeInViewport({ratio:1});await size(el);}
  await expect(page.locator('#build-placement-status')).toContainText('Il faut');await expect(page.locator('#place')).not.toHaveClass(/primary/);
  if(touch)await page.locator('#place').tap();else await page.locator('#place').click();await expect(page.locator('#notice')).toBeVisible();
  if(viewport.width===320)await expect.poll(async()=>{const p=await panel.boundingBox(),n=await page.locator('#notice').boundingBox();return p&&n?Math.round(p.y-n.y-n.height):-100;}).toBeGreaterThanOrEqual(2);
  expect(await target(page,aim.x,aim.y)).toBe('scene');await page.screenshot({path:info.outputPath('familles-refus-'+viewport.width+'.png')});
  const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(saved.bag).toEqual(before.bag);expect(saved.buildings).toEqual(before.buildings);
  if(viewport.width===320){await page.locator('#change-build-plan').tap();await expect(catalogue).toBeVisible();await expect(jump).toHaveValue('structure');await expect(mur).toHaveAttribute('aria-pressed','true');await expect.poll(()=>options.evaluate(el=>el.scrollTop)).toBe(0);}
  if(touch)await page.locator('#cancel-build').tap();else await page.keyboard.press('Escape');await expect(panel).toBeHidden();
 });
});
test('avant Établi II : huit vrais plans, pas de section ni option vide, pas de palier fictif',async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width:844,height:390});await start(page,false);const catalogue=page.locator('#build-catalogue');
 await expect(catalogue.locator('[data-build-family]:not([hidden])')).toHaveCount(4);await expect(catalogue.locator('[data-build]:not([hidden])')).toHaveCount(9);
 await expect(catalogue.locator('[data-build-family=structure]')).toBeHidden();await expect(page.locator('#build-family-jump option')).toHaveCount(4);await expect(page.locator('#build-family-jump')).toHaveValue('camp');await expect(page.locator('#build-family-jump option[value=structure]')).toHaveCount(0);
 await expect(page.locator('#build-deck')).toBeHidden();await expect(page.locator('#build-auvent')).toBeHidden();await expect(catalogue.locator('#build-j2-kit,#build-j2-ramp')).toHaveCount(2);await expect(page.locator('#build-j2-kit')).toBeHidden();await expect(page.locator('#build-j2-ramp')).toBeHidden();await expect(page.locator('#build-j2-extension')).toBeHidden();await expect(catalogue.locator('[data-build=etabli] [data-build-detail]')).toHaveText('I · II au carnet');await expect(catalogue.locator('[data-build=etabli]')).toHaveAccessibleName('Établi');await expect(catalogue.locator('[data-build=etabli] use')).toHaveAttribute('href','#plan-etabli');await expect(catalogue.locator('[data-build=casier] [data-build-detail]')).toHaveText('Sol');
});
