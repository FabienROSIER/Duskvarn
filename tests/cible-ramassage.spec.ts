import {expect,test,type Browser,type Page,type TestInfo} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {costs,footInteraction,gather,manage,newWorld,place,production,reach,restore,serialize} from '../src/world.ts';
import {avancer,marcher} from './premiere-nuit-fixture.ts';

const key='duskvarn-v1-1';
const clients=[
  {name:'tactile 320 × 480',width:320,height:480,touch:true},
  {name:'tactile 844 × 390',width:844,height:390,touch:true},
  {name:'clavier 1024 × 720',width:1024,height:720,touch:false},
] as const;
type Client=(typeof clients)[number];

/** Partie réellement préparée depuis la plage, sans hache, voile ou stèle. */
function carnet(){
  const s=newWorld(42);
  function cueillir(id:string,n:number){
    const node=s.nodes.find(v=>v.id===id)!;
    marcher(s,node,2.1);
    if(reach(s)?.id!==id)marcher(s,node,.65);
    for(let i=0;i<n;i++){
      expect(reach(s)?.id).toBe(id);
      expect(gather(s).ok).toBe(true);
      avancer(s,.1);
    }
  }
  cueillir('start-0',3);cueillir('start-3',2);cueillir('start-6',3);
  expect(place(s,'jardin',{x:s.player.x+1.6,z:s.player.z},0).ok).toBe(true);
  const bed=s.buildings[0];
  expect(manage(s,bed.id,'lin').ok).toBe(true);
  cueillir('start-5',1);marcher(s,bed,1.3);
  avancer(s,production(bed,s.t)!.remaining+.017);
  expect(s.bag).toEqual({bois:0,pierre:1,fibre:1,baies:0});
  return s;
}

async function jeu(browser:Browser,client:Client,path:string,fibresPleines=false){
  const c=await browser.newContext({viewport:{width:client.width,height:client.height},
    hasTouch:client.touch,isMobile:client.touch,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const anchor=new Date('2026-12-20T12:00:00Z');
    await p.clock.install({time:anchor});await p.clock.pauseAt(new Date(anchor.getTime()+1000));
    const fixture=carnet();
    if(fibresPleines)fixture.bag.fibre=1_000_000; // Seuil contrôlé, pas une partie neuve honnêtement jouée.
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},
      {key,raw:serialize(fixture)});
    await p.goto(path);await p.locator('#continue').click();await p.clock.runFor(250);
    const raw=()=>p.evaluate(key=>localStorage.getItem(key)!,key);
    const read=async()=>restore(await raw())!;
    const agir=async()=>{if(client.touch)await p.locator('#gather').tap();else await p.keyboard.press('e');
      await p.clock.runFor(130);};
    return {c,p,raw,read,agir,errors};
  }catch(error){await c.close();throw error;}
}

async function photo(p:Page,info:TestInfo,name:string){
  const client=await p.context().newCDPSession(p);
  try{
    const {data}=await client.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name),Buffer.from(data,'base64'));
  }finally{await client.detach();}
}

async function rectangles(p:Page){
  return p.evaluate(()=>{
    const rect=(css:string)=>{
      const e=document.querySelector<HTMLElement>(css)!;
      const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};
    };
    const buttons=['#gather','#attack','#craft','#build','#joystick','.cameras','#hint'];
    const boxes=Object.fromEntries(buttons.map(b=>[b,rect(b)]));
    const label=rect('#gather > span');
    const target=document.querySelector('#gather')!;
    const hit=target.contains(document.elementFromPoint(label.x+label.w/2,label.y+label.h/2));
    const visibleActions=buttons.slice(0,4).every(css=>{
      const {x,y,w,h}=boxes[css];
      return h>=44&&w>=44&&x>=0&&y>=0&&x+w<=innerWidth+.01&&y+h<=innerHeight+.01&&
        document.querySelector(css)!.contains(document.elementFromPoint(x+w/2,y+h/2));
    });
    return {boxes,label,hit,visibleActions};
  });
}

test.describe('Cible du ramassage et priorité du feu libre',()=>{
  for(const client of clients)test(client.name,async({browser},info)=>{
    const {c,p,raw,read,agir,errors}=await jeu(browser,client,'/');
    try{
      const g=p.locator('#gather'),hint=p.locator('#hint');
      await expect(g).toHaveAccessibleName('Ramasser des pierres');
      await expect(hint).toHaveText('Ramasser des pierres');
      await expect(g.locator('span')).toHaveText('Ramasser');
      const initial=await read(),stone=reach(initial)!;expect(stone.kind).toBe('pierre');expect(initial.bag.pierre).toBe(1);
      await agir();
      const one=await read(),local=reach(one)!;
      expect(one.bag).toEqual({bois:0,pierre:2,fibre:1,baies:0});
      expect(costs.feu.pierre).toBe(3);expect(one.bag.pierre).toBeLessThan(costs.feu.pierre);
      expect(local.id).toBe(stone.id);expect(local.left).toBe(stone.left-1);
      expect(footInteraction(one)).toMatchObject({kind:'gather',label:'Ramasser',hint:'Ramasser des pierres'});
      // The free fire option still needs this stone: do not redirect the
      // ready local action to a mandatory axe or a different resource.
      await expect(hint).toHaveText('Ramasser des pierres');
      await expect(hint.locator('.direction-mark')).toHaveCount(0);
      await expect(g).toHaveAccessibleName('Ramasser des pierres');
      const target=await g.locator('span').innerText();
      const layout=await rectangles(p);
      await writeFile(info.outputPath('01-carnet.json'),await raw());
      await writeFile(info.outputPath('02-geometrie.json'),JSON.stringify({target,...layout},null,2));
      await photo(p,info,'03-pierre-priorite-locale.png');

      await agir();
      expect((await read()).bag).toEqual({bois:0,pierre:3,fibre:1,baies:0});
      await expect(g.locator('span')).toHaveText('Récolter');
      await expect(hint).toHaveText('Récolter 5 fibres au potager');
      await expect(hint.locator('.direction-mark')).toHaveCount(0);
      await writeFile(info.outputPath('04-carnet.json'),await raw());
      await photo(p,info,'05-potager-accessible.png');
      if(client.touch)await p.locator('#craft').tap();else await p.keyboard.press('f');
      await p.getByRole('button',{name:'Camp',exact:true}).click();
      await p.getByRole('button',{name:'Lin · Récupérer ×5',exact:true}).click();
      await expect(p.locator('#book-note')).toContainText('+5 fibres');
      const done=await read();
      expect(done.bag).toEqual({bois:0,pierre:3,fibre:6,baies:0});
      expect(done.buildings[0].batch).toBeUndefined();
      expect(done.axe).toBe(false);expect(done.visits.ruins).toBe(false);expect(done.shoalVisited).toBe(false);
      await writeFile(info.outputPath('06-carnet.json'),await raw());
      expect(errors).toEqual([]);

      // La cible locale est nommée dans le hint et l'accessibilité ; le bouton compact garde son vrai verbe.
      expect(target).toBe('Ramasser');
      expect(layout.hit&&layout.visibleActions).toBe(true);
      const gBox=layout.boxes['#gather'];
      for(const id of ['#attack','#craft','#build','#joystick','.cameras','#hint']){
        const a=layout.boxes[id];
        if(a.w===0||a.h===0)continue;
        expect(Math.min(gBox.x+gBox.w,a.x+a.w)-Math.max(gBox.x,a.x)<=.01||
          Math.min(gBox.y+gBox.h,a.y+a.h)-Math.max(gBox.y,a.y)<=.01,id).toBe(true);
      }
      expect(layout.label.x).toBeGreaterThanOrEqual(gBox.x);
      expect(layout.label.x+layout.label.w).toBeLessThanOrEqual(gBox.x+gBox.w);
      expect(layout.label.y+layout.label.h).toBeLessThanOrEqual(gBox.y+gBox.h);
    }finally{await c.close();}
  });

  test('un potager plein ne prend pas la place de la pierre',async({browser})=>{
    const {c,p,read,agir}=await jeu(browser,clients[0],'/',true);
    try{
      const initial=await read(),stone=reach(initial)!;
      await agir();
      const one=await read(),local=reach(one)!;
      expect(one.bag.pierre).toBe(2);expect(one.bag.pierre).toBeLessThan(costs.feu.pierre);
      expect(local.id).toBe(stone.id);expect(local.left).toBe(stone.left-1);
      expect(footInteraction(one)).toMatchObject({kind:'gather',hint:'Ramasser des pierres'});
      await expect(p.locator('#hint')).toHaveText('Ramasser des pierres');
      await expect(p.locator('#hint .direction-mark')).toHaveCount(0);
      await expect(p.locator('#gather')).toHaveAccessibleName('Ramasser des pierres');
      await agir();
      await agir();
      await expect(p.locator('#notice')).toHaveText('Sac plein.');
      const after=await read();
      expect(after.bag).toEqual({bois:0,pierre:3,fibre:1_000_000,baies:0});
      expect(after.buildings[0].batch?.job).toBe('lin');
    }finally{await c.close();}
  });
});
