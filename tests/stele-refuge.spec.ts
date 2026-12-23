import {waitRefugeReady} from './refuge-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import assert from 'node:assert/strict';
import {test,expect} from '@playwright/test';
import {craft,dist,gather,newWorld,place,reach,restore,serialize,settledCampContext} from '../src/world.ts';
import {avancer,jusqua,marcher,sousRoche} from './premiere-nuit-fixture.ts';

const directions=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]] as const;
const key='duskvarn-v1-1';
function leverDuJour(seed:number){
  const s=newWorld(seed);
  const recolter=(id:string,n:number)=>{
    const node=s.nodes.find(v=>v.id===id)!;
    marcher(s,node,2.1);
    for(let i=0;i<n;i++){assert.equal(reach(s)?.id,id);assert.ok(gather(s).ok);avancer(s,.1);}
  };
  recolter('start-0',4);recolter('start-3',4);recolter('start-6',1);assert.ok(craft(s).ok);
  recolter('start-1',1);recolter('start-4',1);
  sousRoche(s);assert.ok(place(s,'feu',s.shelter,0).ok);jusqua(s,900.02);
  assert.ok(s.dawn&&settledCampContext(s)&&!s.visits.ruins&&!s.died);
  return s;
}

for(const [seed,side] of [[42,1],[233,-1],[317,1]] as const){
  test('Stèle '+seed+' : l’entrée ne donne plus la roche comme chemin ; le contournement garde son cap',async({browser},info)=>{
    test.slow(); // Émulation tactile et RAF en rendu logiciel.
    const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try{
      const p=await c.newPage(),input=await c.newCDPSession(p),s=leverDuJour(seed);
      const time=new Date('2026-12-20T13:00:00Z');
      await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
      const hint=p.locator('#hint'),arrow=hint.locator('.direction-mark');
      const read=async()=>restore(await p.evaluate(key=>localStorage.getItem(key)!,key))!;
      const move=async(x:number,z:number,ms:number)=>{
        const r=(await p.locator('#joystick').boundingBox())!,a={x:r.x+r.width/2,y:r.y+r.height/2};
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});
        await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+x*27,y:a.y+z*27}]});
        await holdNativeTouch(()=>p.clock.runFor(ms));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.clock.runFor(160);
      };
      await p.goto('/');await p.locator('#continue').tap();await p.clock.runFor(215);await waitRefugeReady(p,true);
      await expect(p.locator('#objective')).toContainText('camp abrité');
      await move(0,1,740);
      await p.screenshot({path:info.outputPath('01-bouche.png')});
      await expect(p.locator('#objective')).toContainText('stèle');
      await expect(hint).toHaveText('Stèle derrière le refuge',{timeout:1500});
      await expect(arrow).toHaveCount(0);

      if(seed===42){
        // À distance, le repère redevient un cap géographique, même si la roche est alignée.
        await move(0,1,1120);
        await expect(hint).toContainText('Stèle :');
        await expect(arrow).toHaveCount(1);
        await p.screenshot({path:info.outputPath('02-au-loin.png')});
        await move(0,-1,1120);
        await expect(hint).toHaveText('Stèle derrière le refuge');
        // Une rotation de 45° doit reconnaître le même obstacle, non la flèche vers le haut.
        await p.locator('#camera-right').tap();await p.clock.runFor(350);
        await expect(hint).toHaveText('Stèle derrière le refuge');
        await expect(arrow).toHaveCount(0);
        await p.locator('#camera-left').tap();await p.clock.runFor(350);
      }
      await move(side,0,1030);
      await expect(hint).toContainText('Stèle :');
      await expect(arrow).toHaveCount(1);
      await p.screenshot({path:info.outputPath('03-flanc.png')});
      const caps:number[]=[];
      for(let i=0;i<14;i++){
        if(await p.locator('#gather').getAttribute('aria-label')==='Lire la stèle brisée')break;
        const oct=+(await hint.getAttribute('data-bearing')??'').split('|').at(-1)!;
        expect(Number.isInteger(oct)&&oct>=0&&oct<8).toBeTruthy();
        expect((await hint.textContent())?.includes('Stèle :')).toBeTruthy();
        caps.push(oct);
        await move(...directions[oct],850);
      }
      expect(caps.length).toBeGreaterThan(0);
      await expect(p.locator('#gather')).toHaveAttribute('aria-label','Lire la stèle brisée');
      await p.screenshot({path:info.outputPath('04-lire.png')});
      await p.locator('#gather').tap();
      await p.locator('#pause').tap();
      const saved=await read();
      expect(saved.visits.ruins).toBe(true);
      expect(saved.player.hp).toBe(100);
      expect(saved.region).toBe('home');
      expect(saved.shoalVisited).toBe(false);
      expect(dist(saved.player,s.ruins)).toBeLessThan(3.3);
      console.log(JSON.stringify({seed,side,temps:saved.t-s.t,pv:saved.player.hp,distance:dist(saved.player,s.ruins),caps}));
    }finally{await c.close();}
  });
}
