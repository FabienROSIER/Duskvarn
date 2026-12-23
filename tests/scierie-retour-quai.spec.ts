import {waitFendReady} from './fend-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Browser} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {act,atSea,boatPose,dist,isWet,production,restore,serialize,step,stock,voyageStatus,type State} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1',generic='Canot au quai · traversée possible',reminder='Scierie · 3 planches prêtes';
const portrait={width:320,height:480},landscape={width:844,height:390};
type Option='sec'|'pluie'|'plein'|'alerte';
function returned(opt:Option='sec'){
  // Carnets de l'audit : aube, fabrication et lot réels ; la variante pluie a réellement refroidi en canot.
  const path='scierie-quai-'+(opt==='pluie'?'pluie':'sec')+'.v5.json';
  const s=restore(readFileSync(new URL('./fixtures/'+path,import.meta.url),'utf8'))!;
  expect(s.nav).toMatchObject({mode:'moored',dock:'home'});expect(s.axe||s.visits.ruins).toBe(false);
  const saw=s.buildings.find(b=>b.kind==='scierie')!;
  expect(production(saw,s.t)?.remaining).toBe(0);
  expect(dist(saw,s.player)).toBeCloseTo(3.405,3);
  if(opt==='plein')s.atelier={...stock(s),planche:97}; // Garde de capacité à la limite du stock réel.
  for(const shore of ['shoal','home']){
    expect(act(s)).toMatchObject({ok:true});
    let reached=false;
    for(let i=0;i<4600;i++){
      const v=voyageStatus(s),b=boatPose(s);
      if(v.action==='dock'){expect(v.destination).toBe(shore);reached=true;break;}
      const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);
      step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:
        Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
    }
    expect(reached).toBe(true);
    if(shore==='shoal')expect(act(s)).toMatchObject({ok:true}); // Le dernier Accoster sera un vrai toucher navigateur.
  }
  if(opt==='alerte'){
    // Épreuve de HUD isolée, pas un Fend-Sel attiré naturellement. L'alerte reste active sur le vrai retour.
    const arrival=s.chart.docks.home.land;
    s.t=1771;s.enemy={x:arrival.x-2.8,z:arrival.z+.7,a:Math.PI*.5,phase:'alerte',hp:42,timer:1.04,spent:false};
  }
  return s;
}
async function jouer(browser:Browser,s:State,viewport=portrait){
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage(),
    input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const at=new Date('2026-12-21T09:00:00Z');
  await p.clock.install({time:at});await p.clock.pauseAt(new Date(at.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  const hit=async(sel:string)=>{
    const l=p.locator(sel);await l.scrollIntoViewIfNeeded();
    const b=await l.boundingBox();expect(b,sel).not.toBeNull();
    const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
    expect(await l.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}),sel).toBe(true);
    await p.touchscreen.tap(x,y);await p.clock.runFor(190);
  };
  const walk=async(dx:number,dy:number,ms:number)=>{
    const j=(await p.locator('#joystick').boundingBox())!,x=j.x+j.width/2,y=j.y+j.height/2;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});
    await holdNativeTouch(()=>p.clock.runFor(ms));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.clock.runFor(185);
  };
  const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
  const cap=p.locator('#objective'),gather=p.locator('#gather'),hint=p.locator('#hint');
  await hit('#continue');if(s.enemy)await waitFendReady(p,true);await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await expect(cap).toContainText('En mer');
  await expect(gather).toHaveAccessibleName('Accoster');await hit('#gather');
  const landed=await read();
  expect(landed.nav).toMatchObject({mode:'moored',dock:'home'});expect(landed.region).toBe('home');
  expect(landed.shoalVisited).toBe(true);expect(atSea(landed)).toBe(false);
  return {c,p,read,hit,walk,cap,gather,hint,landed,errors};
}
async function sansChevauchement(b:Awaited<ReturnType<typeof jouer>>){
  const layout=await b.cap.evaluate(el=>{
    const a=el.getBoundingClientRect();
    const noOverlap=(q:string)=>{
      const x=document.querySelector<HTMLElement>(q)!;
      if(!x.checkVisibility())return true;
      const r=x.getBoundingClientRect();
      return a.right<=r.left||a.left>=r.right||a.bottom<=r.top||a.top>=r.bottom;
    };
    return {oneLine:a.height<=parseFloat(getComputedStyle(el).lineHeight)+1,
      noOverlap:['#gather','#quay-sail','#voyage-bar','#map-open','#pause','.cameras'].every(noOverlap)};
  });
  expect(layout).toEqual({oneLine:true,noOverlap:true});
}
test('retour à chaud en portrait : rappel puis vrai retrait à pied, sans embarquer ni doubler',async({browser},info)=>{
  test.slow();
  const b=await jouer(browser,returned());
  try{
    await expect(b.hint).toHaveText('Embarquer vers le Goulet noir');
    await expect(b.gather).toHaveAccessibleName('Embarquer vers le Goulet noir');
    await expect(b.p.locator('#voyage-info')).toHaveText('Sans pluie · large conseillé');
    await expect(b.p.locator('#quay-sail')).toBeVisible();
    await expect(b.p.locator('#scene')).toHaveAttribute('data-scierie','blender');
    await b.p.screenshot({path:info.outputPath('01-arrivee.png')});
    await expect(b.cap).toHaveText(reminder,{timeout:1300});await sansChevauchement(b);
    expect(stock(await b.read()).planche).toBe(0);
    await b.hit('#quay-sail');await expect(b.p.getByRole('dialog',{name:'Le toit ou le treuil'})).toBeVisible();
    await b.hit('#cancel-choice');await expect(b.cap).toHaveText(reminder);
    await b.hit('#build');await expect(b.p.locator('#build-panel')).toBeVisible();await expect(b.cap).not.toHaveText(reminder);
    await b.hit('#cancel-build');await expect(b.cap).toHaveText(reminder);
    await b.walk(0,-29,280);
    const far=await b.read();expect(dist(far.player,far.buildings.find(o=>o.kind==='scierie')!)).toBeGreaterThan(3.5);
    await expect(b.gather).toHaveAccessibleName('Embarquer vers le Goulet noir');await expect(b.cap).toHaveText(generic);
    await b.walk(0,29,280);await expect(b.cap).toHaveText(reminder);
    // Marcher avec le vrai joystick jusqu’au-delà de la voile, pas jusqu’à un libellé attendu.
    // Une durée fixe peut laisser le joueur à quelques centimètres du seuil en rendu logiciel.
    const rackDistance=(s:State)=>dist(s.player,s.rack);
    await b.walk(-30,0,960);
    let approach=await b.read();
    for(let i=0;i<5&&rackDistance(approach)<4.5;i++){
      await b.walk(-30,0,130);approach=await b.read();
    }
    expect(rackDistance(approach)).toBeGreaterThanOrEqual(4.5);
    expect(dist(approach.player,approach.buildings.find(o=>o.kind==='scierie')!)).toBeLessThan(3.5);
    await expect(b.gather).toHaveAccessibleName('Retirer 3 planches de la scierie');
    await expect(b.cap).toHaveText('Au Rivage · production prête');
    await b.p.screenshot({path:info.outputPath('02-retrait.png')});await b.hit('#gather');
    expect(stock(await b.read()).planche).toBe(3);
    await expect(b.p.locator('#notice')).toHaveText('Récolte · +3 planches');
    await expect(b.gather).not.toHaveAccessibleName('Retirer 3 planches de la scierie');
    await b.hit('#gather');const done=await b.read();
    expect(done.nav).toMatchObject({mode:'moored',dock:'home'});expect(done.region).toBe('home');
    expect(stock(done).planche).toBe(3);expect(done.buildings.find(x=>x.kind==='scierie')?.batch).toBeUndefined();
    expect(b.errors).toEqual([]);
  }finally{await b.c.close();}
});

test('paysage au quai : une caisse réelle reste prioritaire, retrait ensuite dans Camp sans quitter la cale',async({browser},info)=>{
  test.slow();
  const b=await jouer(browser,returned(),landscape);
  try{
    await expect(b.cap).toHaveText(reminder,{timeout:1300});await sansChevauchement(b);
    await b.p.screenshot({path:info.outputPath('01-arrivee.png')});
    await expect(b.p.locator('#quay-sail')).toBeEnabled();await b.hit('#quay-sail');await b.hit('[data-choice="treuil"]');
    await expect(b.cap).toHaveText('Au quai · caisse en route');
    await expect(b.hint).toContainText('Treuil · arrivée');
    await waitInPlace(b.p,12200);
    await expect(b.cap).toHaveText('Au quai · caisse à ouvrir');
    await expect(b.gather).toHaveAccessibleName('Ouvrir la caisse du quai');
    await b.p.screenshot({path:info.outputPath('02-caisse-prioritaire.png')});await expect(b.gather).toBeEnabled();await b.hit('#gather');
    expect((await b.read()).cargo).toBe('pris');await expect(b.cap).toHaveText(reminder);
    await b.hit('#craft');await b.hit('#workshop button:has-text("Camp")');
    const take='#recipes article:has-text("Scierie") button:has-text("Débit · Récupérer ×3")';
    await expect(b.p.locator(take)).toBeVisible();await b.hit(take);
    await expect(b.p.locator('#book-note')).toHaveText('Récolte · +3 planches');await expect(b.p.locator(take)).toHaveCount(0);
    expect(stock(await b.read()).planche).toBe(3);await b.hit('#close-book');
    await expect(b.cap).toHaveText(generic);await expect(b.gather).toHaveAccessibleName('Embarquer vers le Goulet noir');
    const done=await b.read();expect(done.nav).toMatchObject({mode:'moored',dock:'home'});
    expect(done.player).toMatchObject(done.chart.docks.home.land);
    await b.p.reload();await b.hit('#continue');await expect(b.cap).toHaveText(generic);
    expect(stock(await b.read()).planche).toBe(3);expect(b.errors).toEqual([]);
  }finally{await b.c.close();}
});

for(const entry of [{opt:'pluie',size:portrait},{opt:'plein',size:landscape},{opt:'alerte',size:portrait}] as const)
test('aucun rappel quand la priorité est '+entry.opt,async({browser},info)=>{
  const b=await jouer(browser,returned(entry.opt),entry.size);
  try{
    await expect(b.cap).toHaveText(generic);
    await expect(b.gather).toHaveAccessibleName('Embarquer vers le Goulet noir');
    if(entry.opt==='pluie'){
      expect(isWet(b.landed.t)).toBe(true);expect(b.landed.player.temp).toBeLessThanOrEqual(35);
      await expect(b.hint).toHaveText('Froid : mets-toi à l’abri de la pluie');
      await expect(b.p.locator('#voyage-info')).toHaveText('Pluie forte · chenal conseillé');
    }
    if(entry.opt==='alerte'){
      expect(b.landed.enemy?.phase).toBe('alerte');expect(b.landed.player.temp).toBeGreaterThan(35);
      await expect(b.hint).toHaveText('Fend-Sel en attaque');
    }
    if(entry.opt==='plein'){
      expect(stock(await b.read()).planche).toBe(97);
      await b.hit('#craft');await b.hit('#workshop button:has-text("Camp")');
      await b.hit('#recipes article:has-text("Scierie") button:has-text("Débit · Récupérer ×3")');
      await expect(b.p.locator('#book-note')).toHaveText('Utilise des planches pour libérer de la place.');
      const kept=await b.read();expect(stock(kept).planche).toBe(97);
      expect(kept.buildings.find(x=>x.kind==='scierie')?.batch?.job).toBe('sciage');
      await b.hit('#close-book');
    }
    await b.p.screenshot({path:info.outputPath('aucun-rappel-'+entry.opt+'.png')});
    expect(b.errors).toEqual([]);
  }finally{await b.c.close();}
});
