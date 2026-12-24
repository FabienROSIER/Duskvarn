import {expect,test,type Locator} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {restore} from '../src/world.ts';

const key='duskvarn-v1-1';
const cases=[{seed:42,touch:false,point:{x:148,z:5}},{seed:233,touch:true,point:{x:147,z:12}}] as const;
for(const {seed,touch,point} of cases)test('la palissade pivote ou refuse sans payer · '+(touch?'tactile 320×480':'clavier'),async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext(touch?{viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}:{
    viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(String(e)));
  const raw=readFileSync(new URL('./fixtures/appuis-palissade/'+seed+'-plage.json',import.meta.url),'utf8');
  try{
    const base=new Date('2026-12-21T11:00:00Z');
    await p.clock.install({time:base});await p.clock.pauseAt(new Date(base.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    const step=(ms:number)=>p.clock.runFor(ms);
    const act=async(l:Locator)=>{
      if(touch){
        const {x,y,width,height}=(await l.boundingBox())!,mid={x:x+width/2,y:y+height/2};
        expect(await l.evaluate((el,p)=>{const pick=document.elementFromPoint(p.x,p.y);return !!pick&&el.contains(pick);},mid)).toBe(true);
        await p.touchscreen.tap(mid.x,mid.y);
      }else{await l.focus();await expect(l).toBeFocused();await p.keyboard.press('Enter');}
      await step(190);
    };
    // La reprise est protégée par le chargement du Naufragé, pas par un délai fixe.
    const resume=async()=>{const button=p.locator('#continue');await expect(button).toBeVisible();await expect(button).toBeEnabled();await act(button);await expect(p.locator('#intro')).toBeHidden();};
    const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
    const press=async(key:string)=>{await p.keyboard.press(key);await step(190);};
    const panel=p.locator('#build-panel'),status=p.locator('#build-placement-status'),canvas=p.locator('#scene');
    const rotate=async()=>{if(touch)await act(p.locator('#rotate'));else await press('r');};
    const place=async()=>{if(touch)await act(p.locator('#place'));else await press('e');};
    await p.goto('/');await resume();
    await expect(canvas).toHaveAttribute('data-rivage','blender');
    const begin=await read();expect(begin.region).toBe('shoal');expect(begin.player.hp).toBe(100);expect(begin.buildings).toHaveLength(1);
    expect(begin.bag).toEqual({bois:9,pierre:3,fibre:5,baies:0});
    if(touch)await act(p.locator('#build'));else await press('b');
    const mur=p.locator('[data-build=mur]');
    if(touch){await expect(mur).toBeInViewport({ratio:1});await expect(p.locator('#build-options')).toHaveJSProperty('scrollTop',0);}
    await act(mur);
    if(touch){await expect(p.locator('#build-catalogue')).toBeHidden();await expect(p.locator('#build-selected-name')).toHaveText('Mur');}
    await expect(panel).toBeVisible();
    await expect(status).toHaveAttribute('data-valid','true');
    await step(800);await expect(canvas).toHaveAttribute('data-mur-preview','blender');
    await rotate();await rotate();
    await expect(status).toHaveAttribute('data-valid','false',{timeout:1500});
    await expect(status).toHaveText('Un pied du mur ne touche pas le sol');
    await p.screenshot({path:info.outputPath('01-mur-rouge-avant-depense.png')});
    await place();
    const refused=await read();
    expect(refused.bag).toEqual(begin.bag);expect(refused.buildings).toEqual(begin.buildings);
    await expect(p.locator('#notice')).toHaveText('Un pied du mur ne touche pas le sol');
    await rotate();await rotate();
    await expect(status).toHaveAttribute('data-valid','true');
    await place();
    const placed=await read();expect(placed.buildings[1]).toMatchObject({kind:'mur',...point,a:Math.PI});
    expect(placed.bag).toEqual({bois:6,pierre:3,fibre:4,baies:0});
    if(touch)await act(p.locator('#cancel-build'));else await press('Escape');
    await expect(panel).toBeHidden();
    await p.screenshot({path:info.outputPath('02-mur-appuye-apres-rotation.png')});
    await p.reload();await resume();const again=await read();
    expect(again.bag).toEqual(placed.bag);expect(again.buildings).toEqual(placed.buildings);
    expect(again.player.hp).toBe(100);expect(again.died).toBe(0);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
