import {test,expect,type Page} from '@playwright/test';
import {atSea,dist,restore,serialize,worldCarreletStatus} from '../src/world.ts';
import {blocPorteAuQuai} from './cale-contrepoids-fixture.ts';
const key='duskvarn-v1-1';
const lift='#quay-lift',action='#gather';

test('le contrepoids déjà posé se reprend sans retirer Rembarquer à la cale',async({browser},info)=>{
  test.slow(); // Gestes tactiles, repeints WebGL et vraie fermeture de page.
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const start=blocPorteAuQuai(),bin=serialize(start),errors:string[]=[];
  const save=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  const now=new Date('2026-12-21T06:00:00Z');
  async function open(){
    const p=await c.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
    await p.goto('/');
    await p.locator('#continue').tap();await p.clock.runFor(180);await expect(p.locator('#scene')).toHaveAttribute('data-contrepoids-modele','blender');
    return p;
  }
  try{
    await c.addInitScript(({key,bin})=>{if(!localStorage.getItem(key))localStorage.setItem(key,bin);},{key,bin});
    let p=await open();
    await expect(p.locator(action)).toHaveAccessibleName('Poser le contrepoids sur sol stable');
    await expect(p.getByRole('button',{name:'Soulever le bloc',exact:true})).toHaveCount(0);
    await p.locator(action).tap();await p.clock.runFor(160);
    await expect(p.locator('#notice')).toHaveText('Contrepoids posé.');
    const dropped=await save(p),site=worldCarreletStatus(dropped)!;
    expect(site.phase).toBe('ground');
    expect(dist(dropped.player,site.blockAt!)).toBeLessThan(.01);
    expect(dist(site.blockAt!,dropped.chart.docks.shoal.land)+1.55).toBeLessThan(2.8);
    await expect(p.locator(action)).toHaveAccessibleName('Rembarquer vers le premier rivage');
    const oldButton=await p.locator(action).boundingBox();
    await p.close();p=await open();
    await expect(p.locator(action)).toHaveAccessibleName('Rembarquer vers le premier rivage');
    const regained=await save(p);
    expect(worldCarreletStatus(regained)?.blockAt).toEqual(site.blockAt);
    await expect(p.locator(lift)).toBeVisible({timeout:1600});
    await expect(p.locator(lift)).toHaveAccessibleName('Soulever le bloc');

    const input=await c.newCDPSession(p);
    const shot=async(name:string)=>{
      const {writeFile}=await import('node:fs/promises');
      await writeFile(info.outputPath(name),Buffer.from((await input.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
    };
    const reach=async()=>{
      await p.locator('#map-open').focus();
      for(let i=0;i<15;i++){
        await p.keyboard.press('Tab');
        if(await p.evaluate(()=>document.activeElement?.id==='quay-lift'))return;
      }
      throw Error('Le bouton Soulever n’est pas accessible par Tab.');
    };
    const intersects=(a:{x:number,y:number,width:number,height:number},b:{x:number,y:number,width:number,height:number})=>
      Math.min(a.x+a.width,b.x+b.width)>Math.max(a.x,b.x)&&Math.min(a.y+a.height,b.y+b.height)>Math.max(a.y,b.y);
    const noOverlap=async()=>{
      const b=(await p.locator(lift).boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.x).toBeGreaterThanOrEqual(0);expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x+b.width).toBeLessThanOrEqual(p.viewportSize()!.width);
      expect(b.y+b.height).toBeLessThanOrEqual(p.viewportSize()!.height);
      expect(await p.locator(lift).evaluate((e,q)=>e.contains(document.elementFromPoint(q.x,q.y)),{x:b.x+b.width/2,y:b.y+b.height/2})).toBe(true);
      for(const sel of ['#gather','#joystick','.cameras','#hud','#hint','#notice:not(:empty)','#voyage-expand','#voyage-bar','#cable-panel']){
        const q=await p.locator(sel).boundingBox();if(q)expect(intersects(b,q),sel+' intact').toBe(false);
      }
      const hint=await p.locator('#hint:not(:empty)').boundingBox();
      for(const sel of ['.cameras','#voyage-bar']){
        const q=await p.locator(sel).boundingBox();if(hint&&q)expect(intersects(hint,q),'Le conseil ne masque pas '+sel).toBe(false);
      }
    };
    await shot('01-deux-gestes-320x480.png');await noOverlap();
    expect(await p.locator(action).boundingBox()).toEqual(oldButton);
    await p.setViewportSize({width:844,height:390});await p.clock.runFor(160);
    await noOverlap();await shot('02-paysage.png');
    await p.setViewportSize({width:320,height:568});await p.clock.runFor(160);
    await noOverlap();
    await p.setViewportSize({width:390,height:844});await p.clock.runFor(160);
    await noOverlap();
    await p.setViewportSize({width:320,height:480});await p.clock.runFor(160);
    await expect(p.locator('#voyage-expand')).toBeVisible();
    await p.locator('#voyage-expand').tap();await p.clock.runFor(165);
    await expect(p.locator('#sail-lee')).toBeVisible();
    await noOverlap();await shot('04-passe-ouverte-320x480.png');
    await p.locator('#sail-lee').tap();await p.clock.runFor(150);
    await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await p.locator('#map-open').tap();await p.clock.runFor(150);
    await expect(p.locator('#map-panel')).toBeVisible();await expect(p.locator(lift)).toBeHidden();
    await p.locator('#map-close').tap();await p.clock.runFor(150);
    await expect(p.locator('#map-open')).toBeFocused();await expect(p.locator(lift)).toBeVisible();

    await reach();
    await p.keyboard.down('ArrowRight');await p.clock.runFor(850);await p.keyboard.up('ArrowRight');await p.clock.runFor(155);
    await expect(p.locator(lift)).toBeHidden();
    await expect(p.locator(action)).toBeFocused();
    await p.keyboard.down('ArrowLeft');await p.clock.runFor(850);await p.keyboard.up('ArrowLeft');await p.clock.runFor(155);
    await expect(p.locator(lift)).toBeVisible();
    await expect(p.locator(action)).toBeFocused();

    await reach();await p.keyboard.press('Enter');await p.clock.runFor(165);
    expect(worldCarreletStatus(await save(p))?.phase).toBe('held');
    await expect(p.locator(action)).toHaveAccessibleName('Poser le contrepoids sur sol stable');
    await expect(p.locator(action)).toBeFocused();await expect(p.locator(lift)).toBeHidden();

    await p.locator(action).tap();await p.clock.runFor(155);
    await reach();await p.keyboard.press('Space');await p.clock.runFor(155);
    expect(worldCarreletStatus(await save(p))?.phase).toBe('held');
    await expect(p.locator('#notice')).toHaveText('Tu portes le contrepoids.');

    await p.locator(action).tap();await p.clock.runFor(155);
    await p.locator(lift).tap();await p.clock.runFor(155);
    const touched=await save(p);
    expect(worldCarreletStatus(touched)?.phase).toBe('held');
    expect(atSea(touched)).toBe(false);
    await expect(p.locator('#scene')).toHaveAttribute('data-gesture','pickup');
    await shot('03-prise-tactile.png');

    // Choisir de laisser le bloc conserve E et le bouton principal sur la véritable cale.
    await p.locator(action).tap();await p.clock.runFor(155);
    const atQuay=worldCarreletStatus(await save(p))!.blockAt;
    await expect(p.locator(lift)).toBeVisible();await reach();
    await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await p.keyboard.press('e');await p.clock.runFor(155);
    const left=await save(p);
    expect(atSea(left)).toBe(true);expect(worldCarreletStatus(left)?.phase).toBe('ground');
    expect(worldCarreletStatus(left)?.blockAt).toEqual(atQuay);
    await expect(p.locator(lift)).toBeHidden();
    await expect(p.locator(action)).toHaveAccessibleName('Revenir au quai');
    await p.locator(action).tap();await p.clock.runFor(155);
    await expect(p.locator(action)).toHaveAccessibleName('Rembarquer vers le premier rivage');
    await expect(p.locator(lift)).toBeVisible();
    await p.locator(action).tap();await p.clock.runFor(155);
    expect(atSea(await save(p))).toBe(true);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
