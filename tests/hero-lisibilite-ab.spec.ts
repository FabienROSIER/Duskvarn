import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore,place,step,dist,isNight,isWet} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';

// Protocole A/B préparé, à exécuter sur chaque build exact dans le cloud. Pour
// l'ancien build 414e, greffer uniquement CE harnais, HERO_AB_PACK=heros-ameliorations.
// Aucun zoom, pas de déplacement/édition de sauvegarde après le premier démarrage.
const pack=process.env.HERO_AB_PACK??'heros-lisibilite';
if(!['heros-lisibilite','heros-ameliorations'].includes(pack))throw Error('HERO_AB_PACK inconnu');
const key='duskvarn-v1-1',view={width:844,height:390};
function fixture(){
 const s=newWorld(42);s.t=450;s.axe=true;s.atelier={...stock(s),planche:20,corde:20,pic:false,lame:false,cape:false,bench2:true};s.bag={bois:40,pierre:40,fibre:40,baies:0};
 expect(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok).toBe(true);
 return s;
}

test('A/B haches à la caméra normale : base/I/II acquis, même marche vers une vraie clairière',async({browser},info)=>{
 test.setTimeout(240000);
 const source=fixture(),raw=serialize(source),walk=restore(raw)!;
 // Vérification native préalable sur un carnet séparé : trajet est de 4.7 m
 // vers l'est, aucun nœud de ressource à moins de 3 m à l'arrivée.
 for(let i=0;i<60;i++)step(walk,1/60,{x:1,z:0});
 expect(walk.player.x-source.player.x).toBeCloseTo(4.7,4);expect(walk.player.z).toBeCloseTo(source.player.z,4);
 expect(walk.nodes.filter(n=>dist(n,walk.player)<3)).toHaveLength(0);
 const measures:{tier:string;x:number;z:number;a:number;t:number;packRequests:string[];pulses:number[]}[]=[];
 for(const tier of ['base','I','II'] as const){
  const context=await browser.newContext({viewport:view,deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),requests:string[]=[],errors:string[]=[];
   page.on('request',r=>{if(/\/assets\/heros-(?:ameliorations|lisibilite)-[^?]+\.glb/.test(r.url()))requests.push(r.url());});page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});await page.goto('/');
   await page.locator('#continue').tap();const scene=page.locator('#scene');
   // Pause native pendant les chargements ; cadence réelle, aucune horloge forcée.
   if(!await page.locator('#pause-panel').isVisible())await page.locator('#pause').tap({timeout:8000});
   await expect(page.locator('#pause-panel')).toBeVisible();await waitRefugeReady(page);
   for(const name of ['hero-upgrades','ateliers','bench','axe-model'])await expect(scene).toHaveAttribute('data-'+name,'blender',{timeout:14000});
   await expect(page.locator('#resume')).toBeEnabled({timeout:8000});
   await page.locator('#resume').tap({timeout:8000});await expect(page.locator('#pause-panel')).toBeHidden();
   // Tous les contextes reprennent le même temps, puis ouvrent le vrai carnet.
   const craft=page.locator('#craft');await expect(craft).toBeEnabled({timeout:8000});await craft.tap({timeout:8000});await expect(page.locator('#workshop')).toBeVisible();await page.getByRole('button',{name:'Établi',exact:true}).tap();
   if(tier!=='base'){const lame=page.locator('[data-recipe="lame"]');await expect(lame).toBeEnabled();await lame.tap();await expect(lame).toHaveText('Équipé');}
   if(tier==='II'){const axe2=page.locator('[data-recipe="axe2"]');await expect(axe2).toBeEnabled();await axe2.tap();await expect(axe2).toHaveText('Équipé');}
   await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-gesture','none');
   await expect(scene).toHaveAttribute('data-axe-version',tier==='base'?'base':tier==='I'?'Hache1':'Hache2');
   const input=await context.newCDPSession(page),box=(await page.locator('#joystick').boundingBox())!;
   const reach=Math.max(22,Math.min(box.width,box.height)*.34)+2;
   // Vraies impulsions tactiles vers l'est, puis Pause native pour lire la position
   // sauvée. La durée réelle est adaptée à la distance restante, jamais à une
   // écriture de position, ni à une horloge virtuellement accélérée.
   const pulses:number[]=[],targetX=source.player.x+4.7;
   let x=source.player.x;
   for(let i=0;i<12&&targetX-x>.1;i++){
    const ms=Math.max(40,Math.min(850,Math.floor((targetX-x-.04)/4.7*1000)));pulses.push(ms);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2+reach,y:box.y+box.height/2,id:1}]});
    try{await page.waitForTimeout(ms);}finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();
    const measured=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(measured.player.x).toBeGreaterThan(x);x=measured.player.x;
    await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
   }
   expect(Math.abs(x-targetX)).toBeLessThan(.18);
   await page.waitForTimeout(1200);await expect(scene).toHaveAttribute('data-gesture','none');
   // Caméra normale, aucun clic de zoom, image 1:1 native 844×390.
   await page.screenshot({path:info.outputPath(pack+'-'+tier+'-normal-est.png')});
   await page.locator('#pause').tap();const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(Math.abs(saved.player.x-targetX)).toBeLessThan(.18);expect(Math.abs(saved.player.z-source.player.z)).toBeLessThan(.12);expect(saved.player.a).toBeCloseTo(Math.PI/2,2);
   // Éclairage du renderer identique sur ce plateau : crépuscule seulement t≥507.
   expect(saved.t).toBeGreaterThanOrEqual(450);expect(saved.t).toBeLessThan(480);expect(isNight(saved.t)||isWet(saved.t)).toBe(false);
   expect(!!saved.atelier?.lame).toBe(tier!=='base');expect(!!saved.atelier?.axe2).toBe(tier==='II');
   expect(saved.nodes.filter(n=>dist(n,saved.player)<3)).toHaveLength(0);expect(requests.length).toBeGreaterThan(0);expect(requests.every(u=>u.includes('/assets/'+pack+'-'))).toBe(true);expect(errors).toEqual([]);
   const pos={tier,x:saved.player.x,z:saved.player.z,a:saved.player.a,t:saved.t,packRequests:requests,pulses};measures.push(pos);
   if(measures.length>1){const ref=measures[0];expect(Math.hypot(pos.x-ref.x,pos.z-ref.z)).toBeLessThan(.25);expect(Math.abs(pos.a-ref.a)).toBeLessThan(.01);expect(Math.abs(pos.t-ref.t)).toBeLessThan(8);}
  }finally{await context.close();}
 }
 await info.attach(pack+'-mesures-position-temps',{body:JSON.stringify(measures,null,2),contentType:'application/json'});
});
