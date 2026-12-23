import {waitRefugeReady} from './refuge-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {matinAuCamp,matinSansHache} from './cap-camp-fixture.ts';
import {restore,serialize,warmth} from '../src/world.ts';

const key='duskvarn-v1-1';
for(const mode of ['sans-lire','lu','sans-hache'] as const){
  const lire=mode==='lu';
  test('le camp ne dirige plus vers '+(lire?'le canot':'la stèle')+' ('+mode+') : sortir, revenir, fermer, reprendre',async({browser},info)=>{
    const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try{
      const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
      p.on('pageerror',e=>errors.push(e.message));
      const raw=serialize(mode==='sans-hache'?matinSansHache():matinAuCamp(lire));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
      const time=new Date('2026-12-20T14:00:00Z');
      await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1000));
      await p.goto('/');
      const tap=async(sel:string)=>{
        const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
        await p.touchscreen.tap(b!.x+b!.width/2,b!.y+b!.height/2);
      };
      const hud=p.locator('#objective'),hint=p.locator('#hint');
      const camp=async()=>{
        await expect(hud).toHaveText('Première aube · camp abrité');
        await expect(hint).not.toContainText(/Stèle|Canot :/);
        await expect(hint.locator('[role="img"]')).toHaveCount(0);
        await expect(p.locator('.world-marker')).toBeHidden();
        await expect(p.locator('#vitals')).toContainText('À couvert');
      };
      const shot=async(name:string)=>{
        const {writeFile}=await import('node:fs/promises');
        await writeFile(info.outputPath(name),Buffer.from((await input.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
      };
      const move=async(direction:number,ms:number)=>{
        const r=(await p.locator('#joystick').boundingBox())!,a={x:r.x+r.width/2,y:r.y+r.height/2};
        const touch=(type:'touchStart'|'touchMove'|'touchEnd',points:{x:number;y:number}[])=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points});
        await touch('touchStart',[a]);await touch('touchMove',[{x:a.x,y:a.y+29*direction}]);
        await holdNativeTouch(()=>p.clock.runFor(ms));await touch('touchEnd',[]);await p.clock.runFor(90);
      };
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(250);await waitRefugeReady(p,true);
      await camp();await shot('01-camp.png');
      await move(1,740);
      await expect(hud).toHaveText(lire?'Première aube · rivage libre':'Ruines · stèle brisée');
      if(lire)await expect(hint).not.toContainText(/Canot :|Stèle/);
      else await expect(hint).toContainText('Stèle derrière le refuge');
      await expect(hint.locator('[role="img"]')).toHaveCount(0);
      await shot('02-sortie.png');
      await move(-1,720);
      await camp();
      await tap('#map-open');
      await expect(p.getByRole('heading',{name:'Carte du rivage'})).toBeVisible();
      await tap('#map-close');await p.clock.runFor(100);
      await camp();
      await tap('#pause');
      const saved=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
      expect(saved.visits.ruins).toBe(lire);
      expect(saved.shoalVisited).toBe(false);expect(saved.axe).toBe(mode!=='sans-hache');expect(warmth(saved)).toEqual({covered:true,fire:true});
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(240);await waitRefugeReady(p,true);
      await camp();await shot('03-carnet-repris.png');
      expect(errors).toEqual([]);
    }finally{await c.close();}
  });
}
