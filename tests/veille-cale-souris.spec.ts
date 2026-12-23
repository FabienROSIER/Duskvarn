import {expect,test,type Browser,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {restore} from '../src/world.ts';

const raw=readFileSync(new URL('./fixtures/veille-cale-apres-pluie.v5.json',import.meta.url),'utf8');
const key='duskvarn-v1-1';
const rain='Attendre la fin de la pluie';

async function boot(browser:Browser,touch:boolean,viewport={width:844,height:390}){
  const c=await browser.newContext({hasTouch:touch,isMobile:touch,viewport,reducedMotion:'reduce'});
  const p=await c.newPage(),time=new Date('2026-12-21T15:00:00Z');
  await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+850));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');
  const press=async(id:string)=>touch?p.locator(id).tap():p.locator(id).click();
  await expect(p.locator('#continue')).toBeEnabled();await press('#continue');
  await expect(p.locator('#watch')).toBeHidden(); // encore à terre, hors du vrai repli
  await p.clock.runFor(1140);
  await expect(p.locator('#notice')).toContainText('Tu reprends connaissance');
  await expect(p.locator('#watch')).toHaveText(rain);
  await expect(p.locator('#watch')).toBeVisible();
  await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers le Goulet noir');
  await press('#pause');
  const bytes=await storage(p);
  expect(read(bytes).died).toBe(1);
  expect(read(bytes).nav).toMatchObject({mode:'moored',dock:'home'});
  await p.reload();expect(await storage(p)).toEqual(bytes);
  await expect(p.locator('#continue')).toBeEnabled();await press('#continue');await p.clock.runFor(200);
  return {c,p,press};
}

const storage=(p:Page)=>p.evaluate(key=>[localStorage.getItem(key)!,localStorage.getItem(key+'-backup')],key);
const read=(pair:Awaited<ReturnType<typeof storage>>)=>restore(pair[0])!;
async function saved(p:Page){
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));return read(await storage(p));
}
async function hitboxes(p:Page){
  return p.evaluate(()=>{
    const measure=(id:string)=>{
      const el=document.querySelector<HTMLElement>(id)!,r=el.getBoundingClientRect();
      return {x:r.x,y:r.y,w:r.width,h:r.height};
    };
    const watch=measure('#watch'),boat=measure('#gather'),camera=measure('.cameras'),hint=measure('#hint');
    const overlap=(a:typeof watch,b:typeof watch)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*
      Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
    const corner={x:watch.x+watch.w-8,y:watch.y+watch.h-8};
    const target=document.elementFromPoint(corner.x,corner.y)?.closest('button')?.id;
    const boatTarget=document.elementFromPoint(boat.x+boat.w/2,boat.y+boat.h/2)?.closest('button')?.id;
    return {watch,corner,target,boatTarget,overBoat:overlap(watch,boat),overCamera:overlap(watch,camera),
      overHint:overlap(hint,boat)};
  });
}

test('au réveil sous la pluie, le bord d’Attendre ne clique pas Embarquer en paysage court à la souris',async({browser})=>{
  const {c,p}=await boot(browser,false);
  try{
    for(const viewport of [{width:761,height:390},{width:844,height:320},{width:844,height:390}]){
      await p.setViewportSize(viewport);
      const measured=await hitboxes(p);
      expect(measured.watch.w).toBeGreaterThanOrEqual(44);expect(measured.watch.h).toBeGreaterThanOrEqual(44);
      expect(measured.overBoat,'Attendre et Embarquer doivent être distincts').toBe(0);
      expect(measured.overCamera).toBe(0);
      await expect(p.locator('#hint')).toContainText('Embarquer vers le Goulet noir');
      expect(measured.overHint,'le départ reste lisible au-dessus des commandes').toBe(0);
      expect(measured.target).toBe('watch');expect(measured.boatTarget).toBe('gather');
    }
    const before=await saved(p),{corner}=await hitboxes(p);
    expect(before.carrelet?.caught).toBe(true);
    await p.mouse.click(corner.x,corner.y);
    await expect(p.locator('#watch')).toContainText('Interrompre');
    await p.clock.runFor(210);
    const during=await saved(p);
    expect(during.t-before.t).toBeGreaterThan(.60);
    expect(during.nav).toEqual(before.nav);
    expect(during.carrelet).toEqual(before.carrelet);
    // Le bateau reste un second geste volontaire, séparé du clic d’attente.
    await p.keyboard.press('t');
    await expect(p.locator('#watch')).toHaveText(rain);
    await p.locator('#gather').click();
    expect((await saved(p)).nav).toMatchObject({mode:'sailing',lastDock:'home'});
  }finally{await c.close();}
});

test('en tactile à la même cale, Attendre et Embarquer restent séparés',async({browser})=>{
  const {c,p}=await boot(browser,true);
  try{
    for(const viewport of [{width:844,height:390},{width:640,height:360},{width:320,height:480},{width:844,height:390}]){
      await p.setViewportSize(viewport);
      const measured=await hitboxes(p);
      expect(measured.overBoat).toBe(0);expect(measured.target).toBe('watch');expect(measured.boatTarget).toBe('gather');
    }
    const before=await saved(p);
    await p.locator('#watch').tap();
    await expect(p.locator('#watch')).toContainText('Interrompre');
    await p.clock.runFor(160);
    const during=await saved(p);
    expect(during.t-before.t).toBeGreaterThan(.48);
    expect(during.nav).toEqual(before.nav);
  }finally{await c.close();}
});
