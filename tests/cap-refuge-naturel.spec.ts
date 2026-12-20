import {expect,test} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {newWorld,serialize} from '../src/world.ts';

test('repli post-treuil à pied : retour du cap dehors et priorité à la première nuit',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),input=await c.newCDPSession(p);
    const s=newWorld(77);s.t=692;s.axe=true;s.choice='treuil';s.cargo='pris';s.launchAt=634.55;s.seen=['refuge'];
    s.bag={bois:7,pierre:5,fibre:3,baies:0};
    s.buildings=[{id:'pose-1',kind:'feu',x:s.shelter.x,z:s.shelter.z+2.25,a:0}];s.serial=1;
    Object.assign(s.player,{x:s.shelter.x+.09,z:s.shelter.z+2.30,temp:33});
    const key='duskvarn-v1-1',base=new Date('2026-12-20T03:00:00Z');
    await p.clock.install({time:base});await p.clock.pauseAt(new Date(base.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');
    const touch=async(sel:string,dy=0,ms=0)=>{
      const b=(await p.locator(sel).boundingBox())!;
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2+dy}]});
      if(ms)await p.clock.runFor(ms);
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(120);
    };
    const screen=async(name:string)=>{
      const {data}=await input.send('Page.captureScreenshot',{format:'png'});
      await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
    };
    const cap=p.locator('#objective'),cover=p.locator('#sheltered');
    await touch('#continue');await expect(cover).toBeHidden();
    await expect(cap).toContainText('gagne le refuge sous roche');
    await touch('#joystick',-29,345);await expect(cover).toBeVisible();
    await screen('01-sous-roche');
    await expect(cap).toHaveText('À l’abri sous roche · reprends des forces',{timeout:2400});
    await touch('#joystick',29,345);await expect(cover).toBeHidden();
    await expect(cap).toContainText('gagne le refuge sous roche');
    await touch('#joystick',-29,345);await expect(cover).toBeVisible();
    await p.clock.runFor(1250);
    await expect(cap).toContainText('Tiens jusqu’à l’aube');
    await screen('02-priorite-nuit');
    // Apparition et attaque du monde, sans ajouter le Fend-Sel au carnet.
    await p.clock.runFor(13200);
    await expect(p.locator('#notice')).toContainText('Le Fend-Sel se montre.');
    await touch('#joystick',29,600);
    const hint=p.locator('#hint');
    for(let i=0;i<38&&!/Fend-Sel en attaque/.test(await hint.innerText());i++)await p.clock.runFor(280);
    await expect(hint).toContainText('Fend-Sel en attaque');
    await expect(cap).toContainText('Tiens jusqu’à l’aube');
    await screen('03-priorite-alerte');
  }finally{await c.close();}
});
