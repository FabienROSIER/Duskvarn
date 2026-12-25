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
   await expect(act).toHaveAttribute('aria-label',label+' la porte');await expect(use).toHaveAttribute('href',icon);
   await expect(act.locator('svg')).toHaveAttribute('aria-hidden','true');await expect(act).toBeEnabled();
   const box=(await act.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
   expect(await act.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));})).toBe(true);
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
  await expect(scene).toHaveAttribute('data-portes','0|1');await action('Fermer','#act-door-close');expect((await read()).buildings.find(b=>b.id===door.id)?.doorOpen).toBe(true);
  expect((await read()).bag).toEqual(s.bag);await camp(true);
  await page.reload();await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-construction-bois','blender',{timeout:14000});
  await action('Fermer','#act-door-close');await act.focus();await act.press('Enter');
  await expect(scene).toHaveAttribute('data-portes','1|0');await action('Ouvrir','#act-door-open');expect((await read()).buildings.find(b=>b.id===door.id)?.doorOpen).toBeUndefined();
  expect((await read()).bag).toEqual(s.bag);await page.locator('#build').tap();
  await expect(use).toHaveAttribute('href','#act-hand');const plan=page.locator('[data-build=porte]');await plan.scrollIntoViewIfNeeded();await expect(plan.locator('use')).toHaveAttribute('href','#plan-porte');
  await page.locator('#cancel-build').tap();await action('Ouvrir','#act-door-open');
 });
});
