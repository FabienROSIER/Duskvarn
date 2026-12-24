import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore,place,assemble,step,dist,isNight,isWet} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';

// Protocole A/B préparé, à exécuter sur chaque build exact dans le cloud. Pour
// l'ancien build .132 94526c72, greffer uniquement CE harnais, HERO_AB_PACK=heros-ameliorations.
// Aucun zoom, pas de déplacement/édition de sauvegarde après le premier démarrage.
const pack=process.env.HERO_AB_PACK??'heros-lisibilite';
if(!['heros-lisibilite','heros-ameliorations'].includes(pack))throw Error('HERO_AB_PACK inconnu');
const key='duskvarn-v1-1',view={width:844,height:390};
function fixture(){
 const s=newWorld(42);s.t=450;s.atelier={...stock(s),planche:20,corde:20,pic:false,lame:false,cape:false};s.bag={bois:40,pierre:40,fibre:40,baies:0};
 expect(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok).toBe(true);expect(assemble(s,'bench2').ok).toBe(true);expect(s.axe).toBe(false);
 return s;
}

test('A/B haches à la caméra normale : base/I/II acquis, même marche vers une vraie clairière',async({browser},info)=>{
 test.setTimeout(240000);
 const source=fixture(),raw=serialize(source),walk=restore(raw)!;
 // Vérification native préalable sur un carnet séparé : trajet est de 4.7 m
 // vers l'est, aucun nœud de ressource à moins de 3 m à l'arrivée.
 for(let i=0;i<60;i++)step(walk,1/60,{x:1,z:0});
 expect(walk.player.x-source.player.x).toBeCloseTo(4.7,4);expect(walk.player.z).toBeCloseTo(source.player.z,4);
 expect(walk.nodes.filter(n=>dist(n,walk.player)<3.3)).toHaveLength(0);
 type Pulse={ms:number;amplitude:number;dir:number;before:number;after:number;a:number;t:number};
 const measures:{tier:string;x:number;z:number;a:number;t:number;packRequests:string[];pulses:Pulse[];bag:unknown;atelier:unknown}[]=[];
 for(const tier of ['base','I','II'] as const){
  const paid=restore(raw)!;for(const id of tier==='base'?['axe']:tier==='I'?['axe','lame']:['axe','lame','axe2'])expect(assemble(paid,id).ok).toBe(true);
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
   await expect(scene).toHaveAttribute('data-axe-version','none');
   // Tous les contextes reprennent le même temps, puis ouvrent le vrai carnet.
   const craft=page.locator('#craft');await expect(craft).toBeEnabled({timeout:8000});await craft.tap({timeout:8000});await expect(page.locator('#workshop')).toBeVisible();
   await page.getByRole('button',{name:'Outils',exact:true}).tap();const axe=page.locator('[data-recipe="axe"]');await expect(axe).toBeEnabled();await axe.tap();await expect(axe).toHaveText('Équipé');
   await page.getByRole('button',{name:'Établi',exact:true}).tap();
   if(tier!=='base'){const lame=page.locator('[data-recipe="lame"]');await expect(lame).toBeEnabled();await lame.tap();await expect(lame).toHaveText('Équipé');}
   if(tier==='II'){const axe2=page.locator('[data-recipe="axe2"]');await expect(axe2).toBeEnabled();await axe2.tap();await expect(axe2).toHaveText('Équipé');}
   await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-gesture','none');
   await expect(scene).toHaveAttribute('data-axe-version',tier==='base'?'base':tier==='I'?'Hache1':'Hache2');
   const input=await context.newCDPSession(page),box=(await page.locator('#joystick').boundingBox())!;
   const radius=Math.max(22,Math.min(box.width,box.height)*.34);
   // Vraies impulsions tactiles bornées ; la latence CDP et les frames ont
   // déjà fait dépasser la cible avec une seule impulsion 850ms. Le joueur
   // ralentit près du point, peut reculer, puis finit réellement vers l'est.
   const pulses:Pulse[]=[],targetX=source.player.x+4.7,deadline=Date.now()+90000;
   // Read the genuine paid state via native Pause BEFORE the walk, no injected snapshot.
   await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();
   const start=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(start.axe).toBe(true);expect(start.bag).toEqual(paid.bag);expect(start.atelier).toEqual(paid.atelier);
   expect(Math.hypot(start.player.x-source.player.x,start.player.z-source.player.z)).toBeLessThan(.02);
   let x=start.player.x,a=start.player.a;await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
   const east=()=>Math.abs(a-Math.PI/2)<.01;
   for(let i=0;i<30&&Date.now()<deadline&&!(Math.abs(x-targetX)<.14&&east());i++){
    const dir=x>targetX+.08||(!east()&&x>=targetX-.08)?-1:1;
    const goal=dir===-1?targetX-.25:targetX,remaining=Math.abs(goal-x);
    // Stick natif : zone morte .125, puis amplitude continue. La durée réelle
    // (350/150ms) n'est pas le temps de simulation ; les retours du vrai carnet
    // mesurent le résultat et la prochaine impulsion s'adapte.
    const amplitude=Math.max(.055,Math.min(.6,remaining/(4.7*1.6))),ms=remaining>.7?350:150;
    const reach=radius*(.125+.875*amplitude);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2+dir*reach,y:box.y+box.height/2,id:1}]});
    try{await page.waitForTimeout(ms);}finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();
    const measured=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    const pulse={ms,amplitude,dir,before:x,after:measured.player.x,a:measured.player.a,t:measured.t};pulses.push(pulse);console.log(JSON.stringify({tier,pulse}));
    expect(Math.abs(measured.player.z-source.player.z)).toBeLessThan(.12);expect((pulse.after-pulse.before)*dir).toBeGreaterThanOrEqual(-.001);
    x=measured.player.x;a=measured.player.a;
    await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
   }
   expect(Math.abs(x-targetX)).toBeLessThan(.18);expect(east()).toBe(true);
   await page.waitForTimeout(1200);await expect(scene).toHaveAttribute('data-gesture','none');
   // Freeze no motion with the actual Pause and compare the true save both sides of the capture.
   await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();const before=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(Math.abs(before.player.x-targetX)).toBeLessThan(.18);expect(Math.abs(before.player.z-source.player.z)).toBeLessThan(.12);expect(before.player.a).toBeCloseTo(Math.PI/2,2);
   expect(before.nodes.filter(n=>dist(n,before.player)<3)).toHaveLength(0);expect(before.buildings.filter(b=>dist(b,before.player)<3)).toHaveLength(0);
   await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();await expect(scene).toHaveAttribute('data-gesture','none');
   // Caméra normale, aucun clic de zoom, image 1:1 native 844×390.
   await page.screenshot({path:info.outputPath(pack+'-'+tier+'-normal-est.png')});
   await page.locator('#pause').tap();const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(Math.abs(saved.player.x-targetX)).toBeLessThan(.18);expect(Math.abs(saved.player.z-source.player.z)).toBeLessThan(.12);expect(saved.player.a).toBeCloseTo(Math.PI/2,2);
   // Éclairage du renderer identique sur ce plateau : crépuscule seulement t≥507.
   expect(saved.t).toBeGreaterThanOrEqual(450);expect(saved.t).toBeLessThan(480);expect(isNight(saved.t)||isWet(saved.t)).toBe(false);
   expect(saved.axe).toBe(true);expect(saved.bag).toEqual(paid.bag);expect(saved.atelier).toEqual(paid.atelier);expect(!!saved.atelier?.lame).toBe(tier!=='base');expect(!!saved.atelier?.axe2).toBe(tier==='II');
   expect(Math.hypot(saved.player.x-before.player.x,saved.player.z-before.player.z)).toBeLessThan(.01);expect(Math.abs(saved.player.a-before.player.a)).toBeLessThan(.01);
   expect(saved.nodes.filter(n=>dist(n,saved.player)<3)).toHaveLength(0);expect(saved.buildings.filter(b=>dist(b,saved.player)<3)).toHaveLength(0);expect(requests.length).toBeGreaterThan(0);expect(requests.every(u=>u.includes('/assets/'+pack+'-'))).toBe(true);expect(errors).toEqual([]);
   const pos={tier,x:saved.player.x,z:saved.player.z,a:saved.player.a,t:saved.t,packRequests:requests,pulses,bag:saved.bag,atelier:saved.atelier};measures.push(pos);console.log(JSON.stringify({capture:pack,...pos}));
   if(measures.length>1){const ref=measures[0];expect(Math.hypot(pos.x-ref.x,pos.z-ref.z)).toBeLessThan(.25);expect(Math.abs(pos.a-ref.a)).toBeLessThan(.01);expect(Math.abs(pos.t-ref.t)).toBeLessThan(8);}
   await info.attach(pack+'-'+tier+'-mesure-effective',{body:JSON.stringify(pos,null,2),contentType:'application/json'});
  }finally{await context.close();}
 }
 await info.attach(pack+'-mesures-position-temps',{body:JSON.stringify(measures,null,2),contentType:'application/json'});
});
