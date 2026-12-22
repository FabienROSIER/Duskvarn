import {expect,test,type Page} from '@playwright/test';
import {premierAccostage} from './defile-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';
import {moulinSlot} from '../src/lab-moulin-app.ts';
import {moulinLinkClear,moulinView,readMoulinSession,MOULIN_COST} from '../src/lab-moulin-relais.ts';
import {boatPose,canPlace,choosePassage,dist,manage,place,serialize,stock,voyageStatus,type P} from '../src/world.ts';

const LAB=moulinSlot('1'),LEGACY='duskvarn-v1-1',BACKUP=LEGACY+'-backup';
function fixture(seed=42){
 const s=premierAccostage(seed);s.t=1120;s.bag={bois:120,pierre:100,fibre:80,baies:0};
 s.axe=true;s.atelier={...stock(s),planche:20,corde:15,cape:true,pic:false};Object.assign(s.player,{temp:100});
 const start={...s.player},grid:P[]=[];
 for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:start.x+dx,z:start.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{
  expect(place(s,kind,point,0).ok).toBe(true);return s.buildings.at(-1)!;
 };
 const saw=build('scierie',{x:start.x-.1,z:start.z-.9});
 const box=build('casier',grid.find(q=>dist(q,saw)<=3.5&&moulinLinkClear(s,saw,q)&&canPlace(s,'casier',q,0).ok)!);
 build('etabli',{x:start.x,z:start.z-3.3});
 expect(moulinLinkClear(s,saw,box)).toBe(true);expect(manage(s,saw.id,'improve').ok).toBe(true);
 expect(choosePassage(s,'chenal').ok).toBe(true);
 return s;
}
async function shell(p:Page,touch:boolean){
 const hit=async(selector:string)=>{
  const l=p.locator(selector);await expect(l).toBeEnabled();
  if(touch){
   await l.scrollIntoViewIfNeeded();
   const b=(await l.boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;
   expect(await l.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}),selector).toBe(true);
   await p.touchscreen.tap(x,y);
  }else await l.click();
  await waitInPlace(p,165);
 };
 const raw=()=>p.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(key)!;},LAB);
 const read=async()=>readMoulinSession(await raw())!;
 const camp=async()=>{if(!await p.locator('#workshop').isVisible())await hit('#craft');await hit('#workshop button:has-text("Camp")');};
 const open=async()=>{
  await p.goto('/?lab=moulin');await hit('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-scierie','blender');
 };
 const key=async(name:string,ms:number)=>{await p.keyboard.down(name);await waitInPlace(p,ms);await p.keyboard.up(name);await waitInPlace(p,190);};
 return {hit,raw,read,camp,open,key,p};
}
type Shell=Awaited<ReturnType<typeof shell>>;
async function seed(p:Page,raw:string,loadLab=true){
 const now=new Date('2026-12-22T13:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
 await p.addInitScript(({key,legacy,backup,raw,loadLab})=>{
  if(loadLab&&!localStorage.getItem(key))localStorage.setItem(key,raw);
  if(!localStorage.getItem(legacy))localStorage.setItem(legacy,raw);
  if(!localStorage.getItem(backup))localStorage.setItem(backup,raw);
 },{key:LAB,legacy:LEGACY,backup:BACKUP,raw,loadLab});
}
async function install(b:Shell){
 await expect(b.p.locator('#moulin-price')).toHaveText('Installation · 2 bois + 2 pierres + 2 planches + 1 corde');
 await b.hit('[data-moulin=install]');expect(JSON.parse(await b.raw()).version).not.toBe(120);
 await b.hit('[data-moulin=install]');expect(JSON.parse(await b.raw()).version).toBe(120);
 await expect(b.p.locator('#moulin-reserve')).toHaveText('Rack · 0 / 12 planches · Casier lié · 0 bois');
}
const turn=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x));
async function sail(b:Shell,target:'home'|'shoal',reload=false){
 await expect(b.p.locator('#gather')).toHaveAccessibleName(/Embarquer|Rembarquer/);await b.hit('#gather');
 let s=await b.read();expect(s.cloches.world.nav.mode).toBe('sailing');
 if(reload){
  const before=await b.raw(),native=readMoulinSession(before)!;
  await b.p.reload();expect(await b.raw()).toBe(before);
  await b.hit('#continue');s=await b.read();expect(s.cloches.world.nav.mode).toBe('sailing');
  expect(dist(boatPose(native.cloches.world),boatPose(s.cloches.world))).toBeLessThan(.45);
 }
 for(let i=0;i<38;i++){
  const w=s.cloches.world,v=voyageStatus(w),boat=boatPose(w),gap=dist(boat,v.target);
  if(v.action==='dock'){await expect(b.p.locator('#gather')).toHaveAccessibleName('Accoster');await b.hit('#gather');const landed=await b.read();expect(landed.cloches.world.region).toBe(target);expect(landed.cloches.world.nav.mode).toBe('moored');return landed;}
  if(v.action==='slow'){await waitInPlace(b.p,900);}
  else{
   const a=turn(Math.atan2(v.target.x-boat.x,v.target.z-boat.z)-boat.heading);
   if(Math.abs(a)>.14)await b.key(a>0?'ArrowLeft':'ArrowRight',Math.max(100,Math.round(Math.abs(a)/1.72*1000)));
   else{
    const d=Math.min(22,Math.max(1,gap-.7)),sec=d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55;
    await b.key('ArrowUp',Math.round(sec*1000));await waitInPlace(b.p,v.targetKind==='mouillage'?1400:350);
   }
  }
  s=await b.read();
 }
 throw Error('N’a pas rejoint '+target+' · '+JSON.stringify({boat:boatPose(s.cloches.world),v:voyageStatus(s.cloches.world)}));
}

test('LAB120 en portrait : copie explicite, panne réelle, pose payée et reprise sans toucher aux anciens carnets',async({browser},info)=>{
 test.setTimeout(160000);
 const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await c.newPage(),start=fixture(),old=serialize(start),errors:string[]=[];
 p.on('pageerror',e=>errors.push(e.message));await seed(p,old,false);
 let attempts=0,retry='';
 await p.route(/\/moulin-relais-[^/]+\.glb(?:\?.*)?$/,route=>{
  if(++attempts===1)return route.abort();
  retry=route.request().url();return route.continue();
 });
 await p.goto('/');const b=await shell(p,true);await expect(p.locator('#continue')).toBeVisible();
 await Promise.all([p.waitForURL(/lab=moulin/),p.locator('#lab-moulin-entry').tap()]);await expect(p.locator('#lab-moulin-note')).toBeVisible();
 await expect(p.locator('#continue')).toBeHidden();
 await b.hit('#manage-saves');
 await p.locator('#carnet-import').setInputFiles({name:'copie.json',mimeType:'application/json',buffer:Buffer.from(old)});
 await expect(p.locator('#carnet-message')).toContainText('Partie importée');
 await b.hit('#carnet-list button:has-text("Reprendre")');await b.camp();
 await expect(p.locator('#moulin-status')).toContainText('aucun montage ni dépense');
 await expect(p.locator('[data-moulin=install]')).toBeDisabled();
 await expect(p.locator('#recipes button').filter({hasText:'3 bois → 3 planches'}).first()).toBeEnabled();
 expect(JSON.parse(await b.raw()).version).not.toBe(120);
 expect((await b.read()).cloches.world.bag).toEqual(start.bag);
 await b.hit('[data-moulin=retry]');
 await expect(p.locator('[data-moulin=install]')).toBeEnabled();
 expect(new URL(retry).searchParams.get('retry')).toBe('2');
 await install(b);
 const paid=await b.read();expect(paid.cloches.world.bag.bois).toBe(start.bag.bois-MOULIN_COST.bois);
 expect(stock(paid.cloches.world).planche).toBe(stock(start).planche-MOULIN_COST.planche);
 await b.hit('#close-book');await expect(p.locator('#scene')).toHaveAttribute('data-moulin-modele','blender');
 await expect(p.locator('#scene')).toHaveAttribute('data-moulin-rack','0');
 await p.screenshot({path:info.outputPath('moulin-320-pose.png')});
 await b.camp();await b.hit('[data-moulin=toggle]');await expect(p.locator('#moulin-status')).toHaveText('Moins de 3 bois dans le casier lié.');
 await b.hit('#close-book');await expect(p.locator('#scene')).toHaveAttribute('data-moulin-angle','0.00000');
 await b.hit('#pause');await b.hit('#return-title');await expect(p.locator('#lab-moulin-note')).toBeVisible();
 await b.hit('#continue');await b.camp();await expect(p.locator('#moulin-status')).toHaveText('Moins de 3 bois dans le casier lié.');
 expect(await p.evaluate(({key,backup})=>[localStorage.getItem(key),localStorage.getItem(backup)],{key:LEGACY,backup:BACKUP})).toEqual([old,old]);
 expect(errors).toEqual([]);
 }finally{await c.close();}
});

test('paysage : deux sorties natives, planches du rack consommées au vrai établi, aucun gain en pause',async({browser},info)=>{
 test.setTimeout(360000);
 const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});try{
 const p=await c.newPage(),start=fixture(233),old=serialize(start),errors:string[]=[];
 p.on('pageerror',e=>errors.push(e.message));await seed(p,old);
 const b=await shell(p,true);await b.open();await b.camp();await install(b);
 await b.hit('[data-moulin=toggle]');
 for(let cycle=0;cycle<2;cycle++){
  await b.hit('[data-moulin=charge]');await expect(p.locator('#moulin-reserve')).toContainText('Casier lié · 12 bois');
  await b.hit('#close-book');await waitInPlace(p,900);
  await expect(p.locator('#scene')).not.toHaveAttribute('data-moulin-angle','0.00000');
  const gone=await sail(b,'home',cycle===0);expect(moulinView(gone)!.energy).toBeGreaterThan(cycle*90);
  await b.camp();await expect(p.locator('[data-moulin=charge]')).toHaveCount(0);await b.hit('#close-book');
  const returned=await sail(b,'shoal');expect(moulinView(returned)!.rack).toBeGreaterThanOrEqual(3);
  await b.hit('#pause');const fuel=await b.read();await waitInPlace(p,2000);
  expect(moulinView(await b.read())!.energy).toBe(moulinView(fuel)!.energy);
  await b.hit('#resume');
  for(let i=0;i<14&&moulinView(await b.read())!.rack<12;i++)await waitInPlace(p,6000);
  await expect(p.locator('#scene')).toHaveAttribute('data-moulin-rack','12');
  await p.screenshot({path:info.outputPath('rack-12-sortie-'+cycle+'.png')});
  const before=await b.read(),rec=cycle===0?'bench2':'pic',cost=cycle===0?4:1;
  await b.hit('#craft');await b.hit('#workshop nav button:text-is("Établi")');
  await b.hit('[data-moulin-recipe='+rec+']');
  const used=await b.read();
  expect(stock(used.cloches.world).planche).toBe(stock(before.cloches.world).planche);
  expect(stock(used.cloches.world)[rec]).toBe(true);expect(moulinView(used)!.rack).toBe(12-cost);
  await b.camp();await b.hit('[data-moulin=take]');
  expect(moulinView(await b.read())!.rack).toBe(0);
 }
 const done=await b.read();expect(moulinView(done)).toMatchObject({rack:0,completed:8,issued:24,debited:24});
 expect(await p.evaluate(key=>localStorage.getItem(key),LEGACY)).toBe(old);
 expect(errors).toEqual([]);
 }finally{await c.close();}
});

for(const viewport of [{width:320,height:480},{width:844,height:390}])test('comparatif rack natif, même cadrage '+viewport.width,async({browser},info)=>{
 test.setTimeout(110000);
 const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await c.newPage(),start=fixture();
 await seed(p,serialize(start));const b=await shell(p,true);
 await b.open();await b.camp();await install(b);
 await p.screenshot({path:info.outputPath('panneau-vide.png')});
 await b.hit('#close-book');
 await b.hit('#camera-right');await b.hit('#camera-in');await b.hit('#camera-in');
 const scene=p.locator('#scene');
 await expect(scene).toHaveAttribute('data-moulin-rack','0');
 await p.screenshot({path:info.outputPath('rack-vide-meme-cadre.png')});
 const old=await b.read();await b.camp();
 await p.locator('#moulin-charge-size').selectOption('6');await b.hit('[data-moulin=charge]');
 await expect(p.locator('#moulin-reserve')).toHaveText('Rack · 0 / 12 planches · Casier lié · 6 bois');
 await p.screenshot({path:info.outputPath('panneau-charge-casier.png')});
 await b.hit('[data-moulin=toggle]');await b.hit('#close-book');
 for(let i=0;i<10&&moulinView(await b.read())!.rack<6;i++)await waitInPlace(p,5200);
 await expect(scene).toHaveAttribute('data-moulin-rack','6');
 await p.screenshot({path:info.outputPath('rack-six-meme-cadre.png')});
 await b.camp();await expect(p.locator('#moulin-reserve')).toHaveText('Rack · 6 / 12 planches · Casier lié · 0 bois');
 await expect(p.locator('#moulin-status')).toHaveText('Moins de 3 bois dans le casier lié.');
 await p.screenshot({path:info.outputPath('panneau-six.png')});
 const full=await b.read();
 expect(moulinView(full)).toMatchObject({rack:6,completed:2,debited:6,issued:0});
 expect(full.cloches.world.player).toMatchObject({x:old.cloches.world.player.x,z:old.cloches.world.player.z});
 expect(full.cloches.world.bag.bois).toBe(old.cloches.world.bag.bois-6);
 await b.hit('[data-moulin=take]');
 const received=await b.read();
 expect(moulinView(received)).toMatchObject({rack:0,completed:2,debited:6,issued:6});
 expect(stock(received.cloches.world).planche).toBe(stock(old.cloches.world).planche+6);
 }finally{await c.close();}
});
