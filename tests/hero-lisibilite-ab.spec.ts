import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore,place,step,dist} from '../src/world.ts';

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
 const measures:{tier:string;x:number;z:number;a:number;t:number;packRequests:string[]}[]=[];
 for(const tier of ['base','I','II'] as const){
  const context=await browser.newContext({viewport:view,deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),requests:string[]=[],errors:string[]=[];
   page.on('request',r=>{if(/\/assets\/heros-(?:ameliorations|lisibilite)-[^?]+\.glb/.test(r.url()))requests.push(r.url());});page.on('pageerror',e=>errors.push(e.message));
   const now=new Date('2026-12-24T05:30:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});await page.goto('/');
   await page.locator('#continue').tap();await page.clock.runFor(200);const scene=page.locator('#scene');
   await expect(scene).toHaveAttribute('data-hero-upgrades','blender',{timeout:14000});await expect(scene).toHaveAttribute('data-ateliers','blender',{timeout:14000});await page.clock.runFor(100);
   // Tous les contextes ouvrent le même carnet pendant l'arrêt natif du temps.
   await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();
   if(tier!=='base'){const lame=page.locator('[data-recipe="lame"]');await expect(lame).toBeEnabled();await lame.tap();await expect(lame).toHaveText('Équipé');}
   if(tier==='II'){const axe2=page.locator('[data-recipe="axe2"]');await expect(axe2).toBeEnabled();await axe2.tap();await expect(axe2).toHaveText('Équipé');}
   await page.locator('#close-book').tap();await page.clock.runFor(1300);
   await expect(scene).toHaveAttribute('data-axe-version',tier==='base'?'base':tier==='I'?'Hache1':'Hache2');
   const input=await context.newCDPSession(page),box=(await page.locator('#joystick').boundingBox())!;
   const reach=Math.max(22,Math.min(box.width,box.height)*.34)+2;
   await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2+reach,y:box.y+box.height/2,id:1}]});
   try{await page.clock.runFor(1000);}finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   await page.clock.runFor(1200);await expect(scene).toHaveAttribute('data-gesture','none');
   // Caméra normale, aucun clic de zoom, image 1:1 native 844×390.
   await page.screenshot({path:info.outputPath(pack+'-'+tier+'-normal-est.png')});
   await page.locator('#pause').tap();const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(saved.player.x-source.player.x).toBeGreaterThan(3);expect(Math.abs(saved.player.z-source.player.z)).toBeLessThan(.12);expect(saved.player.a).toBeCloseTo(Math.PI/2,2);
   expect(!!saved.atelier?.lame).toBe(tier!=='base');expect(!!saved.atelier?.axe2).toBe(tier==='II');
   expect(saved.nodes.filter(n=>dist(n,saved.player)<3)).toHaveLength(0);expect(requests.length).toBeGreaterThan(0);expect(requests.every(u=>u.includes('/assets/'+pack+'-'))).toBe(true);expect(errors).toEqual([]);
   const pos={tier,x:saved.player.x,z:saved.player.z,a:saved.player.a,t:saved.t,packRequests:requests};measures.push(pos);
   if(measures.length>1){const ref=measures[0];expect(Math.hypot(pos.x-ref.x,pos.z-ref.z)).toBeLessThan(.12);expect(Math.abs(pos.a-ref.a)).toBeLessThan(.01);expect(Math.abs(pos.t-ref.t)).toBeLessThan(.12);}
  }finally{await context.close();}
 }
 await info.attach(pack+'-mesures-position-temps',{body:JSON.stringify(measures,null,2),contentType:'application/json'});
});
