import {test,expect,type Page} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {hacheEtMateriaux,marcher,avancer} from './premiere-nuit-fixture.ts';
import {frame,WALL} from '../src/solides.ts';
import {contour,resolveJoint,conflit} from '../src/jonctions.ts';
import {waitRefugeReady} from './refuge-ready.ts';

const key='duskvarn-v1-1',wall={x:-28,z:27,a:Math.PI/4};
const P=(x:number,z:number)=>{const v=frame(wall,wall.a).normal(x,z);return {x:wall.x+v.x,z:wall.z+v.z};};
const target=P(-1.3,-.705),yaw=-wall.a+Math.PI;
function fixture(move=false){
 const s=hacheEtMateriaux(true);
 for(const [kind,goal] of [['bois',14],['pierre',6],['fibre',6]] as const)while(s.bag[kind]<goal){
  let ok=false;for(const n of s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(a,s.player)-W.dist(b,s.player)).slice(0,15)){
   try{marcher(s,n,2.1);if(W.reach(s)?.id===n.id&&W.gather(s).ok){avancer(s,.1);ok=true;break;}}catch{}
  }expect(ok).toBe(true);
 }
 expect(s.bag).toEqual({bois:15,pierre:6,fibre:6,baies:0});
 expect(W.place(s,'mur',wall,wall.a).ok).toBe(true);expect(W.place(s,'mur',P(-2.6,0),wall.a).ok).toBe(true);
 marcher(s,P(-1.3,-2.4),.18);
 if(move)expect(W.place(s,'etabli',P(0,-1.5),yaw).ok).toBe(true);
 // Real native walk and orientation to the seam, no player setters.
 marcher(s,P(-1.3,-3.35),.12);const dx=target.x-s.player.x,dz=target.z-s.player.z,L=Math.hypot(dx,dz);W.step(s,1/30,{x:dx/L,z:dz/L});
 expect(s.player.hp).toBe(100);expect(s.died).toBe(0);expect(W.serialize(W.restore(W.serialize(s))!)).toBe(W.serialize(s));return s;
}
async function saved(p:Page){return W.restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!},key))!;}
async function boot(p:Page,s:W.State,touch:boolean){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
 await p.goto('/');await (touch?p.locator('#continue').tap():p.locator('#continue').click());await waitRefugeReady(p);
 await expect(p.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:30000});
}
// Independent projection of the actual camera's documented default construction
// view, then real mouse/touch interaction with the canvas. The game still casts
// the actual ray and resolves the native anchor; no state or runtime setter.
async function projected(p:Page,s:W.State,q:W.P){
 const box=(await p.locator('#scene').boundingBox())!,aspect=box.width/box.height,pitch=.96;
 const y=Math.max(20.7,Math.min(28.7,23.9+(1-aspect)*7.4))*.84*.93*.5,lift=box.width<590&&box.height>box.width?.29*y:0;
 const cam=new OrthographicCamera(-y*aspect,y*aspect,y-lift,-y-lift,.18,176);
 const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);
 cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);
 return {x:box.x+(pt.x+1)*box.width/2,y:box.y+(1-pt.y)*box.height/2};
}
async function sceneHit(p:Page,point:{x:number;y:number}){
 return p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',point);
}
async function aim(p:Page,s:W.State,touch:boolean){
 const point=await projected(p,s,target);const anchor=p.locator('#build-anchor-status');
 const offsets=[[0,0],[-4,0],[4,0],[0,-4],[0,4],[-8,0],[8,0],[0,-8],[0,8]];
 for(const [dx,dy] of offsets){const at={x:point.x+dx,y:point.y+dy};if(!await sceneHit(p,at))continue;
  if(touch)await p.touchscreen.tap(at.x,at.y);else await p.mouse.move(at.x,at.y);
  const label=await anchor.textContent();
  if(label?.includes('paroi n° 1 + n° 2')&&await p.locator('#build-placement-status').getAttribute('data-valid')==='true')return at;
 }
 throw Error('Couture visible ciblée sans ancre double : '+JSON.stringify({point,anchor:await anchor.textContent(),status:await p.locator('#build-placement-status').textContent()}));
}
async function confirmed(p:Page){
 await expect(p.locator('#build-anchor-status')).toHaveAttribute('data-anchor','confirme');
 await expect(p.locator('#build-anchor-status')).toContainText('paroi n° 1 + n° 2');
 await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
 await expect(p.locator('#scene')).toHaveAttribute('data-bench-preview','blender');
 await expect(p.locator('#place')).toBeEnabled();
}
function contact(s:W.State,after:W.State){
 const b=after.buildings.find(b=>b.kind==='etabli')!;
 expect(Math.abs(Math.sin(b.a-yaw))).toBeLessThan(1e-7);
 const local=frame(wall,wall.a).local(b);expect(Math.abs(local.x+1.3)).toBeLessThan(.5);
 for(const m of s.buildings.filter(b=>b.kind==='mur')){
  expect(conflit(b,m)).toBe(false);const gap=Math.min(...contour(b).map(p=>-frame(m,m.a).local(p).z))+WALL.minZ;expect(Math.abs(gap)).toBeLessThan(1e-7);
 }
 return b;
}
async function size(p:Page,id:string){
 const control=p.locator(id);await expect(control).toBeVisible();const r=(await control.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);
 expect(await control.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
}

test('couture Lié native : vraie visée tactile, pose payée, Libre rouge et vrai atelier 320×480',async({browser},info)=>{
 test.setTimeout(80000);const s=fixture(),c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
 try{
  await boot(p,s,true);await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();await expect(p.locator('#snap')).toHaveText('Lié');
  await confirmed(p); // actual default aim already confirms the native seam
  // Establish a distinct, actual aim over the avatar before targeting the seam.
  const away=await projected(p,s,s.player);expect(await sceneHit(p,away)).toBe(true);await p.touchscreen.tap(away.x,away.y);
  await expect(p.locator('#build-anchor-status')).not.toContainText('paroi n° 1 + n° 2');
  await aim(p,s,true);await confirmed(p);await size(p,'#snap');await size(p,'#rotate');await size(p,'#place');
  await p.locator('#snap').tap();await expect(p.locator('#snap')).toHaveText('Libre');await expect(p.locator('#build-placement-status')).toContainText('Emplacement occupé');await expect(p.locator('#build-anchor-status')).toBeHidden();
  await p.screenshot({path:info.outputPath('libre-rouge.png')});
  expect((await saved(p)).buildings).toEqual(s.buildings);expect((await saved(p)).bag).toEqual(s.bag);
  await p.locator('#snap').tap();await confirmed(p);await p.screenshot({path:info.outputPath('lie-couture.png')});
  await p.locator('#place').tap();await expect(p.locator('#build-panel')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0');
  const after=await saved(p),b=contact(s,after);expect(after.bag).toEqual({bois:s.bag.bois-5,pierre:s.bag.pierre-2,fibre:s.bag.fibre-2,baies:s.bag.baies});expect(after.buildings.length).toBe(3);
  await p.reload();await p.locator('#continue').tap();await expect(p.locator('#scene')).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0',{timeout:30000});expect((await saved(p)).buildings).toEqual(after.buildings);
  await p.locator('#craft').tap();const nav=p.locator('#workshop').getByRole('navigation',{name:'Familles de recettes'});
  await nav.getByRole('button',{name:'Outils',exact:true}).tap();for(const id of ['corde','planche']){const recipe=p.locator('[data-recipe="'+id+'"]');await expect(recipe).toBeEnabled();await recipe.tap();}
  await nav.getByRole('button',{name:'Établi',exact:true}).tap();await expect(p.locator('[data-recipe=pic]')).toBeEnabled();await p.locator('[data-recipe=pic]').tap();
  await expect(p.locator('[data-recipe=pic]')).toHaveText('Équipé');const final=await saved(p);expect(final.atelier?.pic).toBe(true);expect(final.buildings.at(-1)).toEqual(b);
  await p.screenshot({path:info.outputPath('atelier-reel-pic.png')});
 }finally{await c.close();}
});

test('couture Lié native : souris 844×390, déplacer établi payé, Libre refuse et reprise sans frais',async({browser},info)=>{
 test.setTimeout(80000);const s=fixture(true),c=await browser.newContext({viewport:{width:844,height:390},reducedMotion:'reduce'}),p=await c.newPage();
 try{
  await boot(p,s,false);await expect(p.locator('#scene')).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0');
  await p.locator('#craft').click();await p.getByRole('button',{name:'Camp',exact:true}).click();await p.locator('[data-move-building="pose-3"]').click();await expect(p.locator('#build-title')).toHaveText('Déplacer l’établi');await expect(p.locator('#snap')).toHaveText('Libre');
  // Bring the actual native move angle to raw 0 in Libre, not an injected setter.
  // Original a=135°; five real +45° rotations wrap to 0.
  for(let i=0;i<5;i++)await p.locator('#rotate').click();
  await p.locator('#snap').click();await expect(p.locator('#snap')).toHaveText('Lié');const at=await aim(p,s,false);await p.mouse.click(at.x,at.y);await confirmed(p);
  expect((await saved(p)).buildings).toEqual(s.buildings);await p.screenshot({path:info.outputPath('pc-deplacement-couture.png')});
  await p.locator('#snap').click();await expect(p.locator('#snap')).toHaveText('Libre');await expect(p.locator('#build-placement-status')).toContainText('Emplacement occupé');await expect(p.locator('#place')).toBeDisabled();
  await p.screenshot({path:info.outputPath('pc-libre-rouge.png')});await p.locator('#snap').click();await confirmed(p);await expect(p.locator('#build-placement-status')).toContainText('0 matériaux');
  await p.locator('#place').click();await expect(p.locator('#build-panel')).toBeHidden();const after=await saved(p),b=contact(s,after);expect(b.id).toBe('pose-3');expect(after.bag).toEqual(s.bag);expect(after.serial).toBe(s.serial);expect(after.atelier).toEqual(s.atelier);expect(after.buildings.length).toBe(3);
  await p.reload();await p.locator('#continue').click();await expect(p.locator('#scene')).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0',{timeout:30000});expect((await saved(p)).buildings).toEqual(after.buildings);
  await p.locator('#craft').click();await p.getByRole('button',{name:'Établi',exact:true}).click();await expect(p.locator('#station')).toHaveText('Établi accessible');await expect(p.locator('button[data-recipe=pic]')).toBeVisible();await p.screenshot({path:info.outputPath('pc-atelier-accessible.png')});
 }finally{await c.close();}
});
