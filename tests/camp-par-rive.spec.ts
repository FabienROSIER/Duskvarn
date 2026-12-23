import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

for(const region of ['home','shoal'] as const)test(`Camp sur ${region} : pas de distance trompeuse vers l’autre rive`,async({browser},info)=>{
  const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await context.newPage(),s=newWorld(42),key='duskvarn-v1-1';
    s.axe=s.dawn=s.shoalVisited=true;s.t=1550;s.region=region;s.nav={mode:'moored',version:1,dock:region};
    const a=s.shelter,b=s.shoal.reserve;
    Object.assign(s.player,region==='home'?a:b);
    s.buildings.push({id:'pose-1',kind:'casier',x:a.x,z:a.z+2,a:0,crate:{bois:2,pierre:0,fibre:4}},
      {id:'pose-2',kind:'casier',x:b.x+2,z:b.z,a:0,crate:{bois:0,pierre:3,fibre:0}});
    s.serial=3;
    const raw=serialize(s);
    expect(restore(raw)?.buildings).toHaveLength(2);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await p.goto('/');await p.locator('#continue').tap();
    // Attend les deux modèles réels ; le chargement sain ne doit pas voler Pause.
    if(region==='home')await waitRefugeReady(p);
    await expect(p.locator('#scene')).toHaveAttribute('data-casier','blender',{timeout:14000});
    await expect(p.locator('#pause-panel')).toBeHidden();
    await p.locator('#craft').tap();await p.getByRole('button',{name:'Camp',exact:true}).tap();
    const active=p.locator('.camp-card');
    await expect(active).toHaveCount(1);
    await expect(active).toContainText('Casier de repli n° '+(region==='home'?'1':'2'));
    await expect(active).toContainText('2,0 m');
    await expect(p.locator('#book-note')).toContainText('Relais des deux rives');
    const material=region==='home'?'bois':'pierre';
    await active.getByRole('button',{name:'Retirer 1 '+material}).tap();
    const after=restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
    expect(after.bag[material]).toBe(1);
    expect(after.buildings[region==='home'?1:0]).toEqual(restore(raw)!.buildings[region==='home'?1:0]);
    await p.screenshot({path:info.outputPath(region+'-camp.png')});
    await p.locator('#close-book').tap();await p.locator('#map-open').tap();
    await p.getByRole('button',{name:'Archipel',exact:true}).tap();
    await p.locator('#map-relays summary').tap();
    await expect(p.locator('#map-relays [data-relay=home]')).toContainText(region==='home'?'1 bois':'2 bois');
    await expect(p.locator('#map-relays [data-relay=shoal]')).toContainText(region==='shoal'?'2 pierres':'3 pierres');
  }finally{await context.close();}
});

test('un camp vide au Goulet indique où retrouver le casier du Rivage',async({browser},info)=>{
  const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await context.newPage(),s=newWorld(233);
    s.axe=s.dawn=s.shoalVisited=true;s.t=1550;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
    Object.assign(s.player,s.shoal.reserve);
    s.buildings.push({id:'pose-1',kind:'casier',x:s.shelter.x,z:s.shelter.z+2,a:0,crate:{bois:2,pierre:0,fibre:4}});
    s.serial=2;
    const raw=serialize(s);
    expect(restore(raw)?.buildings).toHaveLength(1);
    await p.addInitScript(raw=>localStorage.setItem('duskvarn-v1-1',raw),raw);
    await p.goto('/');await p.locator('#continue').tap();
    await p.locator('#craft').tap();await p.getByRole('button',{name:'Camp',exact:true}).tap();
    await expect(p.locator('.camp-card')).toHaveCount(0);
    await expect(p.locator('#recipes')).toContainText('Rien de construit sur cette rive');
    await expect(p.locator('#book-note')).toBeInViewport({ratio:1});
    await expect(p.locator('#book-note')).toContainText('Archipel → Relais des deux rives');
    await p.screenshot({path:info.outputPath('camp-vide-note.png')});
  }finally{await context.close();}
});
