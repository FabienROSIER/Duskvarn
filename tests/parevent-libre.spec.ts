import {test,expect} from '@playwright/test';
import {newWorld,restore,serialize,canPlace,warmth,underLee,worldPatelleSite,dist} from '../src/world.ts';
import {courantCoupe} from '../src/brise-vent.ts';
import {worldHeight} from '../src/world.ts';
const key='duskvarn-v1-1';
const portrait={viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'} as const;

test('le mur protège réellement au Goulet depuis une vraie pose tactile, avant étude, et après reprise',async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext(portrait),p=await c.newPage(),errors:string[]=[];
  p.on('pageerror',err=>errors.push(err.message));
  try{
    const s=newWorld(42);
    s.t=1559;s.region='shoal';s.shoalVisited=s.visits.ruins=s.dawn=s.axe=true;
    s.nav={version:1,mode:'moored',dock:'shoal'};s.bag.bois=3;s.bag.fibre=1;
    const site=worldPatelleSite(s),center=s.chart.centers.shoal,origin=s.chart.docks.shoal.land;
    let best:{x:number,z:number,d:number}|null=null;
    for(let i=-70;i<=70;i++)for(let j=-70;j<=70;j++){
      const point={x:center.x+i/4,z:center.z+j/4};Object.assign(s.player,point,{a:Math.PI,temp:18,hp:80});
      const w={x:Math.round(point.x),z:Math.round(point.z-2.8),a:0};
      if(underLee(s)||dist(point,site.origin)<8||!canPlace(s,'mur',w,0).ok||
         !courantCoupe(point,{x:0,z:-1},[w],v=>worldHeight(s.seed,v.x,v.z)))continue;
      const d=dist(point,origin);
      if(!best||d<best.d)best={...point,d};
    }
    expect(best).not.toBeNull();Object.assign(s.player,{x:best!.x,z:best!.z});
    const clock=new Date('2026-12-20T12:00:00Z');
    await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw!)},{key,raw:serialize(s)});
    const read=async()=>restore(await p.evaluate(key=>localStorage.getItem(key)!,key))!;
    await p.goto('/');await p.locator('#continue').tap();await p.clock.runFor(64);
    await expect(p.locator('#sheltered')).toBeHidden();
    await p.locator('#build').tap();
    await p.locator('[data-build=mur]').tap();
    await p.locator('#snap').tap();await expect(p.locator('#snap')).toHaveText('Libre');
    const status=p.locator('#build-placement-status');
    await expect(status).toHaveAttribute('data-valid','true');
    await p.screenshot({path:info.outputPath('01-mur-avant-etude.png')});
    await p.locator('#place').tap();await expect(p.locator('#build-panel')).toBeHidden();
    await p.locator('#pause').tap();
    const before=await read();
    expect(before.buildings.filter(b=>b.kind==='mur')).toHaveLength(1);
    expect(before.bag).toEqual({bois:0,pierre:0,fibre:0,baies:0});
    expect(before.shoalWindKnown).toBeUndefined();
    expect(warmth(before)).toEqual({covered:false,fire:false});
    await p.reload();await p.locator('#continue').tap();await p.clock.runFor(3950);
    await expect(p.locator('#sheltered')).toBeVisible();
    await expect(p.locator('#sheltered')).toHaveText('Vent freiné');
    await expect(p.locator('#hint')).toContainText('Froid :');
    await expect(p.locator('#vitals')).toContainText('Vent freiné');
    await expect(p.locator('#vitals')).not.toContainText('À l’abri de la pluie');
    await p.screenshot({path:info.outputPath('02-mur-reprise-et-froid.png')});
    await p.locator('#pause').tap();
    const after=await read(),elapsed=after.t-before.t;
    expect(elapsed).toBeGreaterThan(3.7);
    expect(after.player.temp).toBeCloseTo(before.player.temp-.68*elapsed,2);
    expect(after.player.hp).toBe(80);
    expect(after.shoalWindKnown).toBeUndefined();
    expect(after.buildings).toEqual(before.buildings);
    expect(errors).toEqual([]);
    console.log(JSON.stringify({x:after.player.x,z:after.player.z,elapsed,before:{temp:before.player.temp,hp:before.player.hp},after:{temp:after.player.temp,hp:after.player.hp}}));
  }finally{await c.close();}
});
