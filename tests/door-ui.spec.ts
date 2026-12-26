import {test,expect} from '@playwright/test';
import {newWorld,place,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1';
for(const [width,height] of [[320,480],[844,390]])test.describe(`${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('porte : pictogramme du vrai état, action tactile et clavier, Camp et retour catalogue',async({page},info)=>{
  const s=newWorld(42),p={x:s.player.x+3,z:s.player.z};Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
  expect(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok).toBe(true);
  expect(place(s,'porte',p,0).ok).toBe(true);const door=s.buildings.at(-1)!;
  Object.assign(s.player,{x:p.x,z:p.z-1.1});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  await page.goto('/');await page.locator('#continue').tap();
  const scene=page.locator('#scene'),act=page.locator('#gather'),use=act.locator('use');
  await expect(scene).toHaveAttribute('data-construction-bois','blender',{timeout:14000});
  await expect(scene).toHaveAttribute('data-portes','1|0');
  const action=async(label:string,icon:string)=>{
   // Observer le même état du HUD en un aller-retour, sans agir ni modifier le DOM.
   await expect.poll(()=>page.evaluate(()=>{
    const buttons=document.querySelectorAll('#gather');
    const e=buttons.length===1?buttons[0]:null;
    if(!(e instanceof HTMLButtonElement))return {buttons:buttons.length};
    const svgs=e.querySelectorAll('svg'),uses=e.querySelectorAll('use');
    const svg=svgs.length===1?svgs[0]:null,u=uses.length===1?uses[0]:null;
    const b=e.getBoundingClientRect();
    return {buttons:buttons.length,svgs:svgs.length,uses:uses.length,
     label:e.getAttribute('aria-label'),href:u instanceof SVGUseElement?u.getAttribute('href'):null,
     svgHidden:svg instanceof SVGSVGElement?svg.getAttribute('aria-hidden'):null,
     size:b.width>=44&&b.height>=44,
     hit:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))};
   })).toEqual({buttons:1,svgs:1,uses:1,label:label+' la porte',href:icon,svgHidden:'true',size:true,hit:true});
   await expect(act).toBeEnabled();
  };
  const camp=async(open:boolean)=>{
   await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
   const card=page.locator(`[data-camp-owner="${door.id}"]`);await card.scrollIntoViewIfNeeded();
   await expect(card.locator('strong use')).toHaveAttribute('href',open?'#plan-porte-ouverte':'#plan-porte-fermee');
   await expect(card.locator('[data-door-state]')).toHaveText(open?'Porte ouverte':'Porte fermée');
   await page.screenshot({path:info.outputPath(open?'camp-ouverte.png':'camp-fermee.png')});await page.locator('#close-book').tap();
  };
  await action('Ouvrir','#act-door-open');await camp(false);await action('Ouvrir','#act-door-open');
  await page.screenshot({path:info.outputPath('action-ouvrir.png')});await act.tap();
  await expect(scene).toHaveAttribute('data-portes','0|1');await action('Fermer','#act-door-close');const opened=await read();expect(opened.buildings.find(b=>b.id===door.id)?.doorOpen).toBe(true);
  expect(opened.bag).toEqual(s.bag);await camp(true);
  await page.reload();await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-construction-bois','blender',{timeout:14000});
  await action('Fermer','#act-door-close');await act.focus();await act.press('Enter');
  await expect(scene).toHaveAttribute('data-portes','1|0');await action('Ouvrir','#act-door-open');const closed=await read();expect(closed.buildings.find(b=>b.id===door.id)?.doorOpen).toBeUndefined();
  expect(closed.bag).toEqual(s.bag);await page.locator('#build').tap();
  await expect(use).toHaveAttribute('href','#act-hand');const plan=page.locator('[data-build=porte]');await plan.scrollIntoViewIfNeeded();await expect(plan.locator('use')).toHaveAttribute('href','#plan-porte');
  await page.locator('#cancel-build').tap();await action('Ouvrir','#act-door-open');
 });
});
