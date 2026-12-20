import {expect,test} from '@playwright/test';
import {newWorld,place,serialize,step,warmth,worldHeight} from '../src/world.ts';

test('le cap de repli guide sous un vrai toit, sans rétablir un ordre de prospection',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage(),s=newWorld(42);
    const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
    Object.assign(s,{t:1720,region:'shoal',axe:true,dawn:true,shoalVisited:true,nav:{version:1,dock:'shoal',mode:'moored'}});
    s.visits.ruins=true;
    const site={...s.shoal.plateau};
    Object.assign(s.player,site,{temp:28});
    s.bag={bois:7,pierre:3,fibre:3,baies:0};
    expect(place(s,'toit',site,0).ok).toBe(true);
    expect(place(s,'feu',site,0).ok).toBe(true);
    const axis=[{x:0,z:-7,key:'ArrowDown',label:'en bas'},{x:0,z:7,key:'ArrowUp',label:'en haut'},
      {x:-7,z:0,key:'ArrowRight',label:'à droite'},{x:7,z:0,key:'ArrowLeft',label:'à gauche'}].find(axis=>{
      const from={x:site.x+axis.x,z:site.z+axis.z};
      if(worldHeight(s.seed,from.x,from.z)<.36)return false;
      const probe=structuredClone(s);
      Object.assign(probe.player,from);
      for(let i=0;i<110;i++)step(probe,1/60,{x:-axis.x/7,z:-axis.z/7});
      return warmth(probe).covered&&warmth(probe).fire;
    });
    expect(axis).toBeDefined();
    Object.assign(s.player,{x:site.x+axis!.x,z:site.z+axis!.z});
    await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
    await p.goto('/');await p.locator('#continue').tap();
    const hint=p.locator('#hint'),objective=p.locator('#objective');
    await expect(objective).toHaveText('Goulet noir · exploration libre');
    await expect(hint).toContainText('Froid : halte sous toit · 7 m');
    await expect(hint.getByRole('img',{name:axis!.label,exact:true})).toBeVisible();
    await expect(p.locator('#time')).toContainText('Pluie');
    await p.screenshot({path:info.outputPath('01-cap-repli.png')});
    await p.keyboard.down(axis!.key);
    try { await expect(p.locator('#vitals')).toContainText('À l’abri de la pluie',{timeout:10_000}); }
    finally { await p.keyboard.up(axis!.key); }
    await expect(hint).not.toContainText('Froid : halte sous toit');
    await expect(hint.locator('svg')).toHaveCount(0);
    await expect(objective).toHaveText('Goulet noir · exploration libre');
    await expect(p.locator('#watch')).toHaveAccessibleName('Attendre la fin de la pluie');
    await p.screenshot({path:info.outputPath('02-abri-et-suite.png')});
    expect(errors).toEqual([]);
  } finally {await c.close();}
});
