import {expect,test,type Page,type Locator,type BrowserContext} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {newWorld,place,restore,serialize,canPlace,dist,costs,footInteraction,footActionReady,type State} from '../../src/world.ts';
import {holdNativeTouch} from '../../tests/native-touch-hold.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';
const key='duskvarn-v1-1',refusal='Laisse libre le battant de la porte.';
const door={x:-32,z:8,a:0},initial={x:-35.5,z:5.7,a:Math.PI/2},blocked={x:-33,z:6},free={x:-32,z:6};
const front=(s:State)=>({x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)});
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
function fixture(){
 const s=newWorld(42);Object.assign(s.player,{x:-32,z:10});s.bag={bois:100,pierre:100,fibre:100,baies:0};
 // Paid native placements; only the initial test position/facing is fixed before serializing.
 expect(place(s,'etabli',{x:-29.4,z:9.6},0).ok).toBe(true);expect(place(s,'porte',door,0).ok).toBe(true);
 Object.assign(s.player,initial);expect(front(s)).toEqual(blocked);expect(canPlace(s,'casier',blocked,0)).toEqual({ok:false,why:refusal});
 const raw=serialize(s);expect(serialize(restore(raw)!)).toBe(raw);return s;
}
function unchanged(before:State,after:State){
 expect(after.bag).toEqual(before.bag);expect(after.buildings).toEqual(before.buildings);expect(after.serial).toBe(before.serial);expect(after.atelier).toEqual(before.atelier);
}
async function tap(p:Page,l:Locator){await l.scrollIntoViewIfNeeded();await expect(l).toBeInViewport({ratio:1});await l.tap();await p.clock.runFor(120);}
async function mounted(p:Page,attribute:string,value='blender'){
 await expect.poll(async()=>{await p.clock.runFor(60);return p.locator('#scene').getAttribute(attribute);},{timeout:20000}).toBe(value);
}
async function boot(p:Page,raw:string){
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-26T09:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
 await p.goto('/');expect(await p.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);
 const scene=p.locator('#scene');await expect(scene).toHaveAttribute('data-construction-bois','blender',{timeout:20000});
 await expect(p.locator('#continue')).toBeEnabled();await tap(p,p.locator('#continue'));await waitRefugeReady(p,true);await p.clock.runFor(200);
 await mounted(p,'data-bench');if(restore(raw)!.buildings.some(b=>b.kind==='casier'))await mounted(p,'data-casier');
 if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled();await tap(p,p.locator('#resume'));}
 return {scene,errors};
}
async function chooseCasier(p:Page){
 await tap(p,p.locator('#build'));await expect(p.locator('#build-catalogue')).toBeVisible();await p.locator('#build-family-jump').selectOption('camp');
 const card=p.locator('[data-build="casier"]');await card.scrollIntoViewIfNeeded();
 console.log('CASIER_568 '+JSON.stringify(await p.evaluate(()=>['#build-panel','.builder-title','#build-compact-bar','#build-fire-summary','.build-family-nav','#build-options','[data-build=casier]','.build-status-row','.placement','#hud .readouts'].map(name=>{const el=document.querySelector<HTMLElement>(name)!,r=el.getBoundingClientRect();return {name,top:r.top,bottom:r.bottom,width:r.width,height:r.height,scrollTop:el.scrollTop,clientHeight:el.clientHeight,points:[[.25,.25],[.5,.5],[.75,.75]].map(([x,y])=>el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))};}))));
 await expect(card).toBeInViewport({ratio:1});
 const geometry=await card.evaluate(el=>{const r=el.getBoundingClientRect(),clip=document.querySelector('#build-options')!.getBoundingClientRect();return {w:r.width,h:r.height,clip:clip.height,hit:[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))};});
 expect(geometry.clip).toBeGreaterThanOrEqual(geometry.h+4);expect(geometry.w).toBeGreaterThanOrEqual(44);expect(geometry.h).toBeGreaterThanOrEqual(44);expect(geometry.hit).toBe(true);
 await expect(p.locator('#build-title')).toBeVisible();await expect(p.locator('#build-fire-summary')).toContainText('3 bois · 3 pierres');
 for(const id of ['cancel-build','build-family-jump','place','rotate']){const control=p.locator('#'+id);await expect(control).toBeInViewport({ratio:1});const b=(await control.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);}
 await tap(p,card);await expect(p.locator('#snap')).toBeVisible();
 if(await p.locator('#snap').getAttribute('aria-pressed')==='true')await tap(p,p.locator('#snap'));
 await expect(p.locator('#snap')).toHaveText('Libre');await mounted(p,'data-casier-preview');
}
async function realRight(p:Page,c:BrowserContext){
 const input=await c.newCDPSession(p),joy=p.locator('#joystick'),b=await joy.boundingBox();expect(b).not.toBeNull();
 const x=b!.x+b!.width/2+Math.min(b!.width,b!.height)*.34,y=b!.y+b!.height/2;
 expect(await p.evaluate(({x,y})=>document.querySelector('#joystick')?.contains(document.elementFromPoint(x,y)),{x,y})).toBe(true);
 await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 try{await holdNativeTouch(()=>p.clock.runFor(150));}
 finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 await p.clock.runFor(350);
}

test.describe('Battant et nouvelle pose tactile 320×568',()=>{
 test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 test('le casier refusé dans le battant préserve le stock, vrai déplacement court puis pose à deux mètres de la porte',async({page,context},info)=>{
  test.setTimeout(80000);const s=fixture(),{scene,errors}=await boot(page,serialize(s));await expect(scene).toHaveAttribute('data-portes','1|0');
  await chooseCasier(page);const status=page.locator('#build-placement-status'),confirm=page.locator('#place');
  await expect(status).toHaveAttribute('data-valid','false');await expect(status).toHaveText(refusal);await expect(confirm).toBeEnabled();
  await page.screenshot({path:info.outputPath('01-battant-refus.png')});await tap(page,confirm);await expect(page.locator('#notice')).toContainText(refusal);await expect(page.locator('#build-panel')).toBeVisible();
  unchanged(s,await read(page));
  await tap(page,page.locator('#cancel-build'));await expect(page.locator('#build-panel')).toBeHidden();await realRight(page,context);
  await tap(page,page.locator('#pause'));await expect(page.locator('#resume')).toBeVisible();const moved=await read(page);unchanged(s,moved);
  expect(moved.player.x).toBeGreaterThan(s.player.x+.12);expect(front(moved)).toEqual(free);expect(dist(free,door)).toBe(2);expect(canPlace(moved,'casier',free,0).ok).toBe(true);
  await tap(page,page.locator('#resume'));await chooseCasier(page);await expect(status).toHaveAttribute('data-valid','true');await expect(status).toHaveText('3 bois · 1 fibre · Pose possible');
  unchanged(s,await read(page));await page.screenshot({path:info.outputPath('02-casier-libre.png')});await tap(page,confirm);await expect(page.locator('#build-panel')).toBeHidden();
  const paid=await read(page);expect(paid.buildings).toEqual([...s.buildings,{id:'pose-3',kind:'casier',...free,a:0}]);expect(paid.serial).toBe(s.serial+1);expect(paid.bag).toEqual({...s.bag,bois:s.bag.bois-costs.casier.bois,fibre:s.bag.fibre-costs.casier.fibre});
  await page.screenshot({path:info.outputPath('03-casier-paye.png')});await page.reload();await tap(page,page.locator('#continue'));await waitRefugeReady(page,true);await mounted(page,'data-casier');unchanged(paid,await read(page));expect(errors).toEqual([]);
 });
});

test.describe('Ancien battant et casier conflictuel 844×390',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 test('ancien carnet payé V6 : fermeture et réouverture réelles, retirer et démonter sans nouvelle dépense',async({page},info)=>{
  test.setTimeout(80000);const raw=readFileSync(new URL('../../tests/fixtures/porte-battant-casier-legacy.v6.json',import.meta.url),'utf8'),s=restore(raw)!;expect(serialize(s)).toBe(raw);
  expect(s.buildings.find(o=>o.id==='pose-2')?.doorOpen).toBe(true);expect(footInteraction(s).kind).toBe('porte');expect(footActionReady(s,footInteraction(s))).toBe(true);
  const {scene,errors}=await boot(page,raw),act=page.locator('#gather');await expect(scene).toHaveAttribute('data-portes','0|1');await expect(scene).toHaveAttribute('data-casier','blender');
  await expect(act).toHaveAccessibleName('Fermer la porte');await expect(act.locator('use')).toHaveAttribute('href','#act-door-close');await page.screenshot({path:info.outputPath('01-ancien-ouvert.png')});
  await tap(page,act);await expect(scene).toHaveAttribute('data-portes','1|0');await expect(act).toHaveAccessibleName('Ouvrir la porte');await expect(act.locator('use')).toHaveAttribute('href','#act-door-open');
  const closed=await read(page);expect(closed.bag).toEqual(s.bag);expect(closed.serial).toBe(s.serial);expect(closed.buildings.find(o=>o.id==='pose-2')?.doorOpen).toBeUndefined();
  await tap(page,act);await expect(scene).toHaveAttribute('data-portes','0|1');await expect(act).toHaveAccessibleName('Fermer la porte');unchanged(s,await read(page));
  await tap(page,page.locator('#craft'));await tap(page,page.getByRole('button',{name:'Camp',exact:true}));const card=page.locator('[data-camp-owner="pose-3"]');await expect(card).toBeVisible();
  await tap(page,card.getByRole('button',{name:'Déposer 1 bois',exact:true}));await expect(card).toContainText('1 / 12 matériaux gardés');expect((await read(page)).bag.bois).toBe(s.bag.bois-1);
  await tap(page,card.getByRole('button',{name:'Retirer 1 bois',exact:true}));await expect(card).toContainText('0 / 12 matériaux gardés');unchanged(s,await read(page));
  await page.screenshot({path:info.outputPath('02-retrait-casier.png')});await tap(page,card.locator('summary').filter({hasText:'Démontage'}));await tap(page,card.getByRole('button',{name:/Démonter/}));await tap(page,card.getByRole('button',{name:/Confirmer/}));
  await expect(card).toHaveCount(0);const removed=await read(page);expect(removed.buildings).toEqual(s.buildings.filter(b=>b.id!=='pose-3'));expect(removed.serial).toBe(s.serial);expect(removed.bag).toEqual({...s.bag,bois:s.bag.bois+costs.casier.bois,fibre:s.bag.fibre+costs.casier.fibre});
  await tap(page,page.locator('#close-book'));await expect(scene).toHaveAttribute('data-portes','0|1');await page.screenshot({path:info.outputPath('03-porte-degagee.png')});
  await page.reload();await tap(page,page.locator('#continue'));await waitRefugeReady(page,true);await mounted(page,'data-portes','0|1');unchanged(removed,await read(page));expect(errors).toEqual([]);
 });
});
