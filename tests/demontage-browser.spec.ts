import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {choose,newWorld,place,canPlace,restore,serialize} from '../src/world.ts';

test('le carnet tactile distingue la voile gratuite et les matériaux réellement remboursés',async({browser},info)=>{
  test.setTimeout(45000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(42);
    Object.assign(s.player,s.rack);
    expect(chooseAndInstallSailFixture(s).ok).toBe(true);
    Object.assign(s.player,s.shelter);
    Object.assign(s.bag,{bois:12,pierre:12,fibre:4});
    const before={...s.bag},points=[];
    for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)
      points.push({x:s.player.x+dx,z:s.player.z+dz});
    const spot=points.find(q=>canPlace(s,'feu',q).ok)!;
    expect(place(s,'feu',spot,0).ok).toBe(true);
    const paid={...s.bag},key='duskvarn-v1-1';
    const load=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');
    await p.locator('#continue').tap();await waitRefugeReady(p);
    const camp=async()=>{
      await p.locator('#craft').tap();
      await p.getByRole('button',{name:'Camp',exact:true}).tap();
    };
    await camp();
    const roof=p.locator('.camp-card').filter({hasText:'Abri n° 1'});
    await roof.locator('summary').tap();
    await roof.getByRole('button',{name:'Démonter · aucun matériau rendu'}).tap();
    await expect(roof.getByRole('button',{name:'Confirmer · aucun matériau rendu'})).toBeVisible();
    await p.screenshot({path:info.outputPath('01-voile.png')});
    await roof.getByRole('button',{name:'Confirmer · aucun matériau rendu'}).tap();
    await expect(roof).toHaveCount(0);
    await expect.poll(async()=>(await load()).bag).toEqual(paid);
    const fire=p.locator('.camp-card').filter({hasText:'Foyer n° 2'});
    await fire.locator('summary').tap();
    await fire.getByRole('button',{name:/Démonter · récupérer 3 bois/}).tap();
    await expect(fire.getByRole('button',{name:/Confirmer · 3 bois.*3 pierre.*rendus/})).toBeVisible();
    await p.screenshot({path:info.outputPath('02-materiaux.png')});
    await fire.getByRole('button',{name:/Confirmer · 3 bois.*3 pierre.*rendus/}).tap();
    await expect.poll(async()=>(await load()).bag).toEqual(before);
    await p.reload();
    await p.locator('#continue').tap();await waitRefugeReady(p);
    expect((await load()).buildings).toEqual([]);
    expect((await load()).bag).toEqual(before);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
