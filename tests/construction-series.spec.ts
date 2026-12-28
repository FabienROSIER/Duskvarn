import {test,expect,type BrowserContext,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {resolveJoint,type JointResolution} from '../src/jonctions.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',rawPoints=[
 {x:-9.377746032555837,z:16.622253967444163},
 {x:-8.77062409946764,z:17.18623881554251},
 {x:-7.646324317381026,z:18.395391411371502},
 {x:-6.585664145601206,z:17.33473123959168},
 {x:-5.525003973821383,z:18.395391411371502},
 {x:-6.5856641456012035,z:19.456051583151325},
 {x:-7.646324317381024,z:20.516711754931148},
 {x:-8.706984489160845,z:19.456051583151325}
] as const;
function fixture(crate=false){
 // Existing synthetic old corner and acquired plan. Stance shifted to z19
 // (native route reproduced) to keep the same eight targets in the portrait scene.
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19,a:0});s.axe=true;s.bag={bois:24,pierre:8,fibre:10,baies:0};
 s.atelier={...W.stock(s),bench2:true};s.serial=2;
 s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10,z:17.3,a:Math.PI/2}];W.discover(s);
 if(crate){
  expect(W.place(s,'casier',{x:-12,z:17.25},0).ok).toBe(true);const b=s.buildings.at(-1)!;
  for(const [k,n] of [['bois',6],['pierre',2]] as const)for(let i=0;i<n;i++)expect(W.transferCrate(s,b.id,k,'deposit').ok).toBe(true);
  // The zero starter bag is declared, deposits above are genuine.
  s.bag={bois:0,pierre:0,fibre:0,baies:0};
 }
 return s;
}
async function boot(p:Page,s:W.State,touch:boolean){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
 await p.goto('/');await activate(p.locator('#continue'),touch);await waitRefugeReady(p);
 await expect(p.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:30000});
}
const activate=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
const read=async(p:Page)=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!; // never fake pagehide in series
const status=(p:Page)=>p.locator('#build-placement-status');
const series=(p:Page)=>p.locator('#build-series');
const panel=(p:Page)=>p.locator('#build-panel');
const place=(p:Page)=>p.locator('#place');
const scene=(p:Page)=>p.locator('#scene');
const anchor=(p:Page)=>p.locator('#build-anchor-status');
type Count={menu:number;toggle:number;aim:number;confirm:number;scrollChanges:number};
const count=():Count=>({menu:0,toggle:0,aim:0,confirm:0,scrollChanges:0});
async function open(p:Page,touch:boolean,c:Count){
 await activate(p.locator('#build'),touch);c.menu++;
 await activate(p.locator('#build-deck'),touch);c.menu++;
 await expect(series(p)).toHaveAttribute('aria-pressed','false');
 await expect(p.locator('#snap')).toHaveText('Lié');
}
async function switchOn(p:Page,touch:boolean,c:Count){
 const b=series(p),options=p.locator('#build-options');
 const initial=await options.evaluate(e=>e.scrollTop);await b.scrollIntoViewIfNeeded();
 if(await options.evaluate(e=>e.scrollTop)!==initial)c.scrollChanges++;
 const r=await b.boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);
 expect(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
 await activate(b,touch);c.toggle++;await expect(b).toHaveAttribute('aria-pressed','true');await waiting(p);
}
async function waiting(p:Page){
 await expect(status(p)).toContainText('Viser puis poser');await expect(place(p)).toBeDisabled();
 await expect(scene(p)).toHaveAttribute('data-atelier-preview-variant','aucun');await expect(anchor(p)).toBeHidden();
}
async function projected(p:Page,s:W.State,q:W.P){
 const box=(await scene(p).boundingBox())!,aspect=box.width/box.height,pitch=.96;
 const y=Math.max(20.7,Math.min(28.7,23.9+(1-aspect)*7.4))*.84*.93*.5,lift=box.width<590&&box.height>box.width?.29*y:0;
 const cam=new OrthographicCamera(-y*aspect,y*aspect,y-lift,-y-lift,.18,176);
 const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);
 cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);
 return {x:box.x+(pt.x+1)*box.width/2,y:box.y+(1-pt.y)*box.height/2};
}
async function realAim(p:Page,s:W.State,q:W.P,touch:boolean,c:Count,expected:JointResolution,valid:boolean){
 const at=await projected(p,s,q);
 expect(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at),'vraie cible de visée accessible sans traverser le panneau').toBe('scene');
 if(touch)await p.touchscreen.tap(at.x,at.y);else await p.mouse.click(at.x,at.y);
 c.aim++;
 await expect(anchor(p)).toContainText(expected.anchor!.ids.map(id=>'n° '+id.slice(5)).join(' + '));
 await expect(status(p)).toHaveAttribute('data-valid',String(valid));
 return at;
}
function expectExact(actual:W.State,expected:W.State){
 expect(actual.bag).toEqual(expected.bag);expect(actual.serial).toBe(expected.serial);expect(actual.buildings.length).toBe(expected.buildings.length);
 for(const [i,e] of expected.buildings.entries()){
  const a=actual.buildings[i];expect(a.id).toBe(e.id);expect(a.kind).toBe(e.kind);expect(a.x).toBeCloseTo(e.x,6);expect(a.z).toBeCloseTo(e.z,6);expect(a.a).toBeCloseTo(e.a,6);expect(a.angleSol).toBe(e.angleSol);expect(a.crate).toEqual(e.crate);
 }
}
async function confirm(p:Page,touch:boolean,c:Count){await activate(place(p),touch);c.confirm++;}
async function disabledClick(p:Page,touch=true){
 const b=await place(p).boundingBox();expect(b).not.toBeNull();const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
 if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
}
async function visibleControls(p:Page){
 for(const id of ['snap','rotate','place','cancel-build','pause']){
  const e=p.locator('#'+id),r=await e.boundingBox();expect(r).not.toBeNull();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);
  expect(await e.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));})).toBe(true);
 }
}
async function triangleWarning(p:Page){
 const text=p.locator('#build-help-text'),phrase='Ne porte pas de casier : carré seulement.';
 await expect(text).toContainText(phrase);
 expect(await text.evaluate((e,phrase)=>{const r=document.createRange();r.setStart(e.firstChild!,0);r.setEnd(e.firstChild!,phrase.length);const clip=e.closest('#build-options')!.getBoundingClientRect();const fragments=[...r.getClientRects()];return fragments.length>0&&fragments.every(b=>b.top>=clip.top-1&&b.bottom<=clip.bottom+1&&e.contains(document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2)));},phrase)).toBe(true);
}
async function expectedDeck(p:Page,resolved:JointResolution){
 await expect(scene(p)).toHaveAttribute('data-atelier-preview-variant',resolved.pose.angleSol===90?'Caillebotis90':'caillebotis');
}
async function eight(p:Page,touch:boolean,on:boolean,c:Count,info:{outputPath:(x:string)=>string}){
 const s=fixture(),expected=W.restore(W.serialize(s))!;
 await boot(p,s,touch);
 for(const [i,q] of rawPoints.entries()){
  if(!on||i===0){await open(p,touch,c);if(on)await switchOn(p,touch,c);}
  const resolved=resolveJoint(expected,'caillebotis',q,0);expect(W.canPlace(expected,'caillebotis',resolved.pose,resolved.pose.a).ok).toBe(true);
  const at=await realAim(p,s,q,touch,c,resolved,true);await expectedDeck(p,resolved);
  if(i===0&&on){await triangleWarning(p);await visibleControls(p);await p.screenshot({path:info.outputPath('serie-triangle90.png')});}
  expect(W.place(expected,'caillebotis',resolved.pose,resolved.pose.a).ok).toBe(true);
  await confirm(p,touch,c);
  // Actual outcome saves synchronously; no synthetic visibility/pagehide.
  await expect.poll(async()=>[(await read(p)).serial]).toEqual([expected.serial]);
  expectExact(await read(p),expected);
  if(on){
   await waiting(p);
   if(i===0){await disabledClick(p,touch);await p.keyboard.press('e');await p.keyboard.press('e');await p.touchscreen.tap(at.x,at.y);await waiting(p);expectExact(await read(p),expected);}
  }else await expect(panel(p)).toBeHidden();
 }
 expect(c.menu).toBe(on?2:16);expect(c.toggle).toBe(on?1:0);expect(c.aim).toBe(8);expect(c.confirm).toBe(8);
 console.log('Vrais actes délibérés observés (hors essais négatifs et scroll), '+(on?'série':'ponctuel'),JSON.stringify(c));
 expect(expected.bag.bois).toBe(0);expect(expected.bag.pierre).toBe(0);expect(expected.serial).toBe(10);
 if(on){const q={x:-10,z:19.5},r=resolveJoint(expected,'caillebotis',q,0);expect(W.canPlace(expected,'caillebotis',r.pose,r.pose.a).why).toMatch(/Il faut/);
  const negative=count();await realAim(p,s,q,touch,negative,r,false);await expect(status(p)).toContainText('Il faut');await p.keyboard.press('e');await waiting(p);expectExact(await read(p),expected);await activate(p.locator('#cancel-build'),touch);}
 await expect(panel(p)).toBeHidden();await p.reload();await activate(p.locator('#continue'),touch);
 await expect(scene(p)).toHaveAttribute('data-ateliers-rendus','0|0|0|0|8',{timeout:30000});expectExact(await read(p),expected);
 await p.screenshot({path:info.outputPath(on?'serie-eight.png':'default-eight.png')});
}
test.describe('320×480, même vrai plan de huit dalles',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('pose ponctuelle : huit vrais achats, panneau ferme et compte les gestes historiques',async({page},info)=>{test.setTimeout(180000);await eight(page,true,false,count(),info);});
 test('série opt-in : huit vrais achats, aucune dette du double tap et même carnet',async({page},info)=>{test.setTimeout(180000);await eight(page,true,true,count(),info);});
});
test.describe('844×390 série, modèle et stock',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('panne GLB triangle, reprise volontaire, Lié/Libre et deux vraies poses',async({page},info)=>{
  test.setTimeout(120000);const s=fixture(),expected=W.restore(W.serialize(s))!,c=count(),q=rawPoints[0],r=resolveJoint(expected,'caillebotis',q,0);
  let fail=true;const urls:string[]=[];await page.route(/\/assets\/caillebotis-triangles-[^?]+\.glb(?:\?.*)?$/,a=>{urls.push(a.request().url());return fail?a.abort():a.continue();});
  await boot(page,s,true);await open(page,true,c);await switchOn(page,true,c);await realAim(page,s,q,true,c,r,false);await expect(scene(page)).toHaveAttribute('data-caillebotis-triangles','indisponible',{timeout:30000});
  await expect(status(page)).toContainText('Modèle 3D indisponible');await page.keyboard.press('e');await waiting(page);expectExact(await read(page),expected);
  await page.locator('#pause').tap();await expect(panel(page)).toBeHidden();fail=false;await page.locator('#retry-models').tap();
  await expect(scene(page)).toHaveAttribute('data-caillebotis-triangles','blender',{timeout:30000});expect(urls.some(u=>new URL(u).searchParams.get('retry')==='2')).toBe(true);
  await page.locator('#resume').tap();await open(page,true,c);await switchOn(page,true,c);await realAim(page,s,q,true,c,r,true);
  await page.locator('#snap').tap();await waiting(page);await expect(page.locator('#snap')).toHaveText('Libre');
  await page.locator('#snap').tap();await waiting(page);await realAim(page,s,q,true,c,r,true);await expectedDeck(page,r);
  expect(W.place(expected,'caillebotis',r.pose,r.pose.a).ok).toBe(true);await confirm(page,true,c);await waiting(page);expectExact(await read(page),expected);
  const next=resolveJoint(expected,'caillebotis',rawPoints[1],0);
  await realAim(page,s,rawPoints[1],true,c,next,true);await expectedDeck(page,next);
  expect(W.place(expected,'caillebotis',next.pose,next.pose.a).ok).toBe(true);await confirm(page,true,c);await waiting(page);expectExact(await read(page),expected);
  await visibleControls(page);await page.screenshot({path:info.outputPath('serie-retry-844.png')});
  await page.locator('#cancel-build').tap();await expect(panel(page)).toBeHidden();
 });
 test('casier réel : opt-in pour la seule pièce courante, aucun prélèvement suivant implicite',async({page},info)=>{
  test.setTimeout(120000);const s=fixture(true),expected=W.restore(W.serialize(s))!,c=count();
  await boot(page,s,true);await open(page,true,c);await switchOn(page,true,c);
  for(const q of rawPoints.slice(0,2)){
   const r=resolveJoint(expected,'caillebotis',q,0);expect(W.canPlace(expected,'caillebotis',r.pose,r.pose.a).ok).toBe(false);expect(W.canPlace(expected,'caillebotis',r.pose,r.pose.a,true).ok).toBe(true);
   await realAim(page,s,q,true,c,r,false);await expect(page.locator('#use-build-crate')).toHaveAttribute('aria-pressed','false');
   await page.keyboard.press('e');await waiting(page);expectExact(await read(page),expected);
   await realAim(page,s,q,true,c,r,false);const use=page.locator('#use-build-crate');await expect(use).toBeVisible();await use.tap();await expect(use).toHaveAttribute('aria-pressed','true');await expect(status(page)).toHaveAttribute('data-valid','true');await expect(status(page)).toContainText('casier');
   expect(W.place(expected,'caillebotis',r.pose,r.pose.a,true).ok).toBe(true);await confirm(page,true,c);await waiting(page);expectExact(await read(page),expected);
   await expect(use).toHaveAttribute('aria-pressed','false');await expect(use).toBeHidden();
  }
  expect((await read(page)).buildings.find(b=>b.kind==='casier')!.crate).toBeUndefined();await page.screenshot({path:info.outputPath('serie-casier-unitaire.png')});
  await page.locator('#cancel-build').tap();await page.reload();await page.locator('#continue').tap();expectExact(await read(page),expected);
 });
});
test.describe('1280×720, vrai clic souris et clavier',()=>{
 test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});
 test('série : click-to-aim séparé de paiement, relâchement hérité et défaut historique',async({page},info)=>{
  test.setTimeout(120000);const s=fixture(),expected=W.restore(W.serialize(s))!,c=count();
  // Diagnostic observation only: capture the real pointer/key routing and DOM/native-save witnesses.
  await page.addInitScript(()=>{
   const w=window as Window&{seriesClickTrace?:unknown[];seriesClickState?:()=>unknown};const trace:unknown[]=[];
   const state=()=>{const el=(id:string)=>document.getElementById(id),canvas=el('scene'),status=el('build-placement-status'),button=el('place') as HTMLButtonElement|null;let save:unknown=null;try{const x=JSON.parse(localStorage.getItem('duskvarn-v1-1')??'null');save=x&&{serial:x.serial,bag:x.bag,buildings:x.buildings?.length};}catch{}return {t:performance.now(),panel:el('build-panel')?.hidden,series:el('build-series')?.getAttribute('aria-pressed'),status:status?.textContent,valid:status?.getAttribute('data-valid'),intent:status?.getAttribute('data-assist-intent'),preview:canvas?.getAttribute('data-construction-assist-preview'),variant:canvas?.getAttribute('data-atelier-preview-variant'),placeDisabled:button?.disabled,notice:el('notice')?.textContent,noticeHidden:el('notice')?.hidden,save};};
   const log=(e:Event,phase:string)=>{const p=e as PointerEvent,k=e as KeyboardEvent;trace.push({phase,event:e.type,target:(e.target as HTMLElement|null)?.id,trusted:e.isTrusted,x:p.clientX,y:p.clientY,button:p.button,pointerId:p.pointerId,key:k.key,hit:Number.isFinite(p.clientX)?document.elementFromPoint(p.clientX,p.clientY)?.id:null,...state()});if(trace.length>80)trace.shift();};
   for(const event of ['pointerdown','pointermove','pointerup','pointercancel','click','keydown','keyup']){window.addEventListener(event,e=>log(e,'capture'),true);window.addEventListener(event,e=>log(e,'bubble'));}
   w.seriesClickTrace=trace;w.seriesClickState=state;
  });
  await boot(page,s,false);await open(page,false,c);await switchOn(page,false,c);
  const q=rawPoints[0],r=resolveJoint(expected,'caillebotis',q,0),at=await projected(page,s,q);
  expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at)).toBe('scene');
  await page.mouse.move(at.x,at.y);await waiting(page);expectExact(await read(page),expected);
  await realAim(page,s,q,false,c,r,true);await expectedDeck(page,r);expectExact(await read(page),expected);
  await page.mouse.dblclick(at.x,at.y);expectExact(await read(page),expected);
  expect(W.place(expected,'caillebotis',r.pose,r.pose.a).ok).toBe(true);await page.keyboard.down('e');await page.keyboard.down('e');await page.keyboard.up('e');await waiting(page);expectExact(await read(page),expected);
  const q2=rawPoints[1],r2=resolveJoint(expected,'caillebotis',q2,0),at2=await projected(page,s,q2);await page.mouse.move(at2.x,at2.y);await waiting(page);
  await realAim(page,s,q2,false,c,r2,true);
  await place(page).focus();expect(W.place(expected,'caillebotis',r2.pose,r2.pose.a).ok).toBe(true);await page.keyboard.down('Enter');await page.keyboard.down('Enter');await page.keyboard.up('Enter');await waiting(page);expectExact(await read(page),expected);
  const q3=rawPoints[2],r3=resolveJoint(expected,'caillebotis',q3,0),at3=await projected(page,s,q3);
  // Real mouse held across Escape + keyboard B + select, old mouseup must never buy.
  await page.mouse.move(at3.x,at3.y);await page.mouse.down();await page.keyboard.press('Escape');await expect(panel(page)).toBeHidden();
  await page.keyboard.press('b');await page.locator('#build-deck').focus();await page.keyboard.press('Enter');await expect(series(page)).toHaveAttribute('aria-pressed','false');
  await page.mouse.up();expectExact(await read(page),expected);
  // Genuine new normal click still has the historical one-click placement.
  expect(W.place(expected,'caillebotis',r3.pose,r3.pose.a).ok).toBe(true);await page.mouse.click(at3.x,at3.y);
  try{await expect(panel(page)).toBeHidden();expectExact(await read(page),expected);}catch(e){console.log('SERIES-CLICK-TRACE '+JSON.stringify({at3,r3,expected:{serial:expected.serial,bag:expected.bag,buildings:expected.buildings},actual:await page.evaluate(()=>{const w=window as Window&{seriesClickTrace?:unknown[];seriesClickState?:()=>unknown};return {state:w.seriesClickState?.(),events:w.seriesClickTrace};})}));throw e;}

  await page.screenshot({path:info.outputPath('serie-pc-retour-ponctuel.png')});
 });
});
