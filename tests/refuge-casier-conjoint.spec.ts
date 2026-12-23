import {expect,test,type Locator,type Route} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';

for(const mode of ['sain','volontaire','panne'] as const)test('reprise conjointe refuge et casier : '+mode+' sans avancer le carnet invisible',async({browser})=>{
  test.setTimeout(75000);
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try {
    const p=await c.newPage(),key='duskvarn-v1-1',s=newWorld(42);
    s.axe=s.dawn=s.shoalVisited=true;s.t=1550;s.region='home';s.nav={mode:'moored',version:1,dock:'home'};
    Object.assign(s.player,s.shelter);
    s.buildings.push({id:'pose-1',kind:'casier',x:s.shelter.x,z:s.shelter.z+2,a:0,crate:{bois:2,pierre:0,fibre:4}});
    s.serial=2;
    const raw=serialize(s);expect(restore(raw)?.buildings).toHaveLength(1);
    const date=new Date('2026-12-23T09:00:00Z');
    await p.clock.install({time:date});await p.clock.pauseAt(new Date(date.getTime()+1200));
    const requests=new Map<string,Route>(),retries:string[]=[],errors:string[]=[];
    p.on('pageerror',e=>errors.push(String(e)));
    await p.route(/\/(refuge-roche|casier)-[^?]+\.glb(?:\?.*)?$/,r=>{
      const url=new URL(r.request().url()),name=url.pathname.includes('refuge-roche')?'refuge':'casier';
      if(url.searchParams.has('retry')){retries.push(name);return r.continue();}
      requests.set(name,r);return;
    });
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await p.goto('/');
    const press=async(l:Locator)=>{
      const b=(await l.boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;
      expect(await l.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y})).toBe(true);
      await p.touchscreen.tap(x,y);await p.clock.runFor(120);
    };
    const view=p.locator('#scene');
    await expect(p.locator('#continue')).toBeEnabled();await press(p.locator('#continue'));await p.clock.runFor(180);
    await expect.poll(()=>requests.size).toBe(2);
    await expect(view).toHaveAttribute('data-refuge-roche','chargement');
    await expect(view).toHaveAttribute('data-casier','chargement');
    await expect(p.locator('#pause-panel')).toBeHidden();
    const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
    const before=await bytes(),old=restore(before[0]!)!;
    expect(old.t).toBe(s.t);
    await p.keyboard.down('w');await p.clock.runFor(700);await p.keyboard.up('w');
    expect(await bytes()).toEqual(before);
    if(mode==='volontaire'){
      await press(p.locator('#pause'));await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
    }
    const release=async(name:string)=>{
      const route=requests.get(name)!,response=p.waitForResponse(r=>r.url()===route.request().url());
      await route.continue();await response;
      if(name==='refuge')await waitRefugeReady(p,true);
      else await expect(view).toHaveAttribute('data-casier','blender',{timeout:15000});
    };
    if(mode==='panne'){
      // Une panne vraie pendant l'autre transport sain exige quand même Pause.
      await requests.get('casier')!.abort();await expect(view).toHaveAttribute('data-casier','indisponible');await p.clock.runFor(150);
      await expect(view).toHaveAttribute('data-refuge-roche','chargement');
      await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
      await expect(p.locator('#construction-model-warning')).toContainText('indisponible');
      expect(await bytes()).toEqual(before);
      await press(p.locator('#retry-construction'));await expect(view).toHaveAttribute('data-casier','blender',{timeout:15000});expect(retries).toEqual(['casier']);
      await p.clock.runFor(180);
      await expect(p.locator('#resume')).toBeDisabled();expect(await bytes()).toEqual(before);
      await release('refuge');
    }else{
      // Les deux ordres de montage sont réels, y compris le casier premier.
      const first=mode==='sain'?'refuge':'casier',second=first==='refuge'?'casier':'refuge';
      await release(first);
      await expect(view).toHaveAttribute(second==='refuge'?'data-refuge-roche':'data-casier','chargement');
      await p.clock.runFor(400);expect(await bytes()).toEqual(before);
      if(mode==='volontaire')await expect(p.locator('#pause-panel')).toBeVisible();else await expect(p.locator('#pause-panel')).toBeHidden();
      await release(second);expect(retries).toEqual([]);
    }
    // Frame-mounted real assets, not merely a network request: no native action until both are ready.
    await p.clock.runFor(180);
    if(mode!=='sain'){
      await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeEnabled();expect(await bytes()).toEqual(before);await press(p.locator('#resume'));
    }else await expect(p.locator('#pause-panel')).toBeHidden();
    await expect(p.locator('#craft')).toBeEnabled();
    await press(p.locator('#craft'));await press(p.getByRole('button',{name:'Camp',exact:true}));
    await expect(p.locator('.camp-card')).toContainText('Casier de repli');
    await press(p.getByRole('button',{name:'Retirer 1 bois'}));
    const after=restore((await bytes())[0]!)!;
    expect(after.bag.bois).toBe(1);expect(after.buildings[0].crate?.bois).toBe(1);
    expect(after.player.x).toBe(old.player.x);expect(after.player.z).toBe(old.player.z);expect(after.t).toBeGreaterThan(old.t);
    expect(errors).toEqual([]);
  } finally {await c.close();}
});
