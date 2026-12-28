import {test,expect,type Page} from '@playwright/test';
import {newWorld,stock,place,manage,serialize,restore,production,dist} from '../src/world.ts';
import {contour} from '../src/jonctions.ts';
import {frame,WALL} from '../src/solides.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',pack=/\/assets\/ateliers-ameliorations-[^?]+\.glb(?:\?.*)?$/,base=/\/assets\/scierie-[^?]+\.glb(?:\?.*)?$/;
function fixture(up:boolean){const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:50,pierre:50,fibre:50,baies:0};s.atelier={...stock(s),bench2:true,planche:3,corde:3};
 if(!place(s,'mur',{x:-9,z:17},Math.PI/4).ok||!place(s,'scierie',{x:-7.5,z:15},0).ok||up&&!manage(s,'pose-2','improve').ok)throw Error('fixture native invalide');return s;}
const saved=async(p:Page)=>restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function openCamp(p:Page){await p.locator('#craft').tap();await p.getByRole('button',{name:'Camp',exact:true}).tap();}
for(const up of [false,true])test(`Scierie ${up?'II 844 paysage':'I 320 portrait'} : vrai aperçu, liaison, reprise et débit`,async({browser},info)=>{
 test.setTimeout(210000);const viewport=up?{width:844,height:390}:{width:320,height:568},c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),s=fixture(up),errors:string[]=[];let attempts=0,retry='';p.on('pageerror',e=>errors.push(e.message));
  await p.route(up?pack:base,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();await waitRefugeReady(p);const scene=p.locator('#scene');
  if(!up){await expect(scene).toHaveAttribute('data-scierie','indisponible');await expect(p.locator('#resume')).toBeDisabled();expect((await saved(p)).buildings).toEqual(s.buildings);await p.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-scierie','blender',{timeout:30000});expect(attempts).toBe(2);expect(new URL(retry).searchParams.get('retry')).toBe('2');await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').tap();}
  await expect(scene).toHaveAttribute('data-scierie','blender',{timeout:30000});
  if(up)await expect(scene).toHaveAttribute('data-station-upgrades','indisponible');
  await openCamp(p);const action=p.locator('[data-move-building="pose-2"]'),visual=p.locator('[data-station-visual="pose-2"]');
  if(up){await expect(visual).toContainText('modèle I provisoire');await expect(action).toBeDisabled();expect((await saved(p)).buildings).toEqual(s.buildings);await p.locator('[data-station-retry="pose-2"]').tap();await expect(visual).toContainText('modèle II Blender monté',{timeout:30000});expect(attempts).toBe(2);expect(new URL(retry).searchParams.get('retry')).toBe('2');}
  else await expect(visual).toContainText('modèle I Blender monté');
  await expect(action).toBeEnabled();await action.tap();await expect(p.locator('#build-title')).toHaveText('Déplacer la scierie '+(up?'II':'I'));await expect(p.locator('#place')).toBeDisabled();await expect(p.locator('#build-panel .blueprints')).toBeHidden();await expect(p.locator('#use-build-crate')).toBeHidden();await expect(p.locator('#build-help-text')).not.toContainText('vise un auvent');
  const button=p.locator('#place'),status=p.locator('#build-placement-status');
  await p.locator('#rotate').tap();await expect(scene).toHaveAttribute('data-scierie-move-preview',up?'II':'I');await expect(button).toBeEnabled();await expect(status).toContainText('0 matériaux');
  // Only actual visible screen input, no test setter or injected native plan.
  async function scan(kind:'blocked'|'linked'){
   // II landscape only: fixture/camera terrain-ray audit found these points
   // strictly inside the ORIGINAL grid. Prioritise genuine physical touches,
   // retaining the original assertions, delay and deadline. No injected aim.
   if(up){
    const candidates=kind==='blocked'?[[433,177],[415,195],[433,195],[451,195],[397,213]]:[[415,231],[433,231],[397,249],[415,249],[433,249],[451,249],[415,267],[433,267]];
    for(const [x,y] of candidates){
     const hit=await p.evaluate(({x,y})=>{const node=document.elementFromPoint(x,y);return {id:node?.id??null,tag:node?.tagName??null};},{x,y});
     const before=await saved(p);const owner=before.buildings.find(b=>b.id==='pose-2');
     if(hit.id!=='scene'){console.log('guided-II',JSON.stringify({kind,x,y,hit,owner,skipped:true}));continue;}
     await p.touchscreen.tap(x,y);await p.waitForTimeout(100);
     const disabled=await button.isDisabled(),message=await status.textContent(),anchor=await p.locator('#build-anchor-status').getAttribute('data-anchor'),anchorLabel=await p.locator('#build-anchor-status').textContent(),receipt=await scene.getAttribute('data-scierie-move-preview'),level=await p.locator('#build-title').textContent();
     const after=await saved(p);console.log('guided-II',JSON.stringify({kind,x,y,hit,disabled,message,anchor,anchorLabel,receipt,level,owner,ownerAfter:after.buildings.find(b=>b.id==='pose-2'),seed:after.seed,serial:after.serial}));
     await p.screenshot({path:info.outputPath(`guided-II-${kind}-${x}-${y}.png`)});
     if(kind==='blocked'&&disabled&&/Emplacement occupé|Tu te tiens/.test(message??''))return {x,y};
     if(kind==='linked'&&!disabled&&anchor==='confirme'&&/paroi n° 1/.test(anchorLabel??''))return {x,y};
    }
    throw Error('Aucune vraie visée guidée '+kind+' trouvée');
   }
   // Portrait: four actual CI attempts reached these same original grid points
   // (34 blocked / 72 linked touches, without a missed hit-test). Try them
   // first, then retain every other cell in the original order as fallback.
   const priority:[number,number]=kind==='blocked'?[174,189]:[156,243],points:[number,number][]=[];
   for(let y=Math.round(viewport.height*.27);y<viewport.height*.75;y+=18)for(let x=Math.round(viewport.width*.15);x<viewport.width*.86;x+=18)points.push([x,y]);
   for(const [x,y] of [priority,...points.filter(([x,y])=>x!==priority[0]||y!==priority[1])]){
    if(!await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',{x,y}))continue;
    await p.touchscreen.tap(x,y);await p.waitForTimeout(100);
    if(kind==='blocked'&&await button.isDisabled()&&/Emplacement occupé|Tu te tiens/.test(await status.textContent()??''))return {x,y};
    if(kind==='linked'&&await button.isEnabled()&&await p.locator('#build-anchor-status').getAttribute('data-anchor')==='confirme'&&/paroi n° 1/.test(await p.locator('#build-anchor-status').textContent()??''))return {x,y};
   }throw Error('Aucune vraie visée '+kind+' trouvée');
  }
  await scan('blocked');await expect(button).toBeDisabled();expect((await saved(p)).buildings).toEqual(s.buildings);
  await p.locator('#snap').tap();await expect(p.locator('#snap')).toHaveText('Lié');await scan('linked');await expect(scene).toHaveAttribute('data-scierie-move-preview',up?'II':'I');await expect(button).toBeEnabled();
  const b=await button.boundingBox();expect(b!.height).toBeGreaterThanOrEqual(44);await p.screenshot({path:info.outputPath('scierie-deplacement.png')});expect((await saved(p)).buildings).toEqual(s.buildings);
  await button.tap();await expect(p.locator('#build-panel')).toBeHidden();const moved=await saved(p),machine=moved.buildings.find(b=>b.id==='pose-2')!;
  expect(machine).not.toEqual(s.buildings[1]);expect(machine.improved).toBe(s.buildings[1].improved);expect(moved.serial).toBe(s.serial);expect(moved.bag).toEqual(s.bag);expect(moved.atelier).toEqual(s.atelier);expect(dist(machine,moved.player)).toBeLessThanOrEqual(3.5);
  const wall=moved.buildings[0],f=frame(wall,wall.a),edge=contour(machine).map(q=>f.local(q).z);expect(Math.min(Math.abs(Math.max(...edge)-WALL.minZ),Math.abs(Math.min(...edge)-WALL.maxZ))).toBeLessThan(1e-7);
  await p.reload();await p.locator('#continue').tap();await waitRefugeReady(p);await expect(scene).toHaveAttribute('data-scierie','blender',{timeout:30000});await openCamp(p);
  await expect(visual).toContainText(up?'modèle II Blender monté':'modèle I Blender monté');expect((await saved(p)).buildings).toEqual(moved.buildings);
  await p.getByRole('button',{name:/3 bois → 3 planche/}).tap();await p.locator('[data-sawmill-confirm]').tap();await expect(action).toHaveCount(0);await p.locator('#close-book').tap();
  const started=await saved(p);expect(started.bag.bois).toBe(moved.bag.bois-3);expect(production(started.buildings.find(b=>b.id===machine.id)!,started.t)!.remaining).toBeGreaterThan(0);
  // Wait for real simulation time and ordinary periodic save; no clock or world setter.
  await expect.poll(async()=>{const w=await saved(p);return production(w.buildings.find(b=>b.id===machine.id)!,w.t)?.remaining??-1;},{timeout:90000,intervals:[1000]}).toBe(0);
  await openCamp(p);await expect(action).toHaveCount(0);await p.getByRole('button',{name:/Récupérer ×3/}).tap();
  const finished=await saved(p);expect(stock(finished).planche).toBe(stock(moved).planche+3);expect(finished.buildings.find(b=>b.id===machine.id)?.batch).toBeUndefined();await expect(action).toBeEnabled();expect(errors).toEqual([]);
 }finally{await c.close();}
});
