import {expect,test,type Page} from '@playwright/test';
import {newWorld,place,transferCrate,previewBuildingMove,serialize,restore} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',asset=/\/assets\/casier-[^?]+\.glb(?:\?.*)?$/;
function fixture(loaded:boolean){
 // Declared synthetic starter supply/stance, paid construction and deposit native.
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:60,pierre:20,fibre:20,baies:0};
 expect(place(s,'mur',{x:-9,z:17},Math.PI/4).ok).toBe(true);expect(place(s,'casier',loaded?{x:-7.5,z:15}:{x:-9.8,z:15.5},0).ok).toBe(true);
 if(loaded)for(const [k,n] of [['bois',5],['pierre',4],['fibre',3]] as const)for(let i=0;i<n;i++)expect(transferCrate(s,'pose-2',k,'deposit').ok).toBe(true);
 return s;
}
const saved=async(p:Page)=>restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function openCamp(p:Page){await p.locator('#craft').tap();await p.getByRole('button',{name:'Camp',exact:true}).tap();}
async function openMove(p:Page,loaded:boolean){
 await openCamp(p);const card=p.locator('.camp-card').filter({hasText:'Casier de repli'}),move=p.locator('[data-move-building="pose-2"]');
 await expect(card).toContainText((loaded?'12':'0')+' / 12 matériaux gardés');await expect(card).toContainText('Stock conservé');await expect(move).toBeEnabled();await move.scrollIntoViewIfNeeded();
 const size=await move.boundingBox();expect(size!.width).toBeGreaterThanOrEqual(44);expect(size!.height).toBeGreaterThanOrEqual(44);await move.tap();
 await expect(p.locator('#build-title')).toHaveText('Déplacer le casier');await expect(p.locator('#build-help-text')).toContainText('Stock conservé');
 await expect(p.locator('#floor-placement')).toBeHidden();await expect(p.locator('#use-build-crate')).toBeHidden();await expect(p.locator('#build-panel .blueprints')).toBeHidden();
 await expect(p.locator('#snap')).toHaveText('Libre');await expect(p.locator('#place')).toBeDisabled();
}
for(const loaded of [true,false])test(`casier ${loaded?'chargé 320 portrait':'vide 844 paysage'} : reçu GLB exact, refus, pose et carnet conservés`,async({browser},info)=>{
 test.setTimeout(120000);const c=await browser.newContext({viewport:loaded?{width:320,height:568}:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),s=fixture(loaded),box=s.buildings[1],errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));const scene=p.locator('#scene');
  const expected=previewBuildingMove(s,box.id,box,loaded?Math.PI/4:0,!loaded);expect(expected.ok).toBe(true);expect(expected.plan).toBeDefined();if(!loaded)expect(expected.anchor?.ids).toEqual(['pose-1']);
  let attempts=0,retry='';if(loaded)await p.route(asset,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();await waitRefugeReady(p);
  if(loaded){
   await expect(scene).toHaveAttribute('data-casier','indisponible');await expect(p.locator('#resume')).toBeDisabled();expect((await saved(p)).buildings).toEqual(s.buildings);expect((await saved(p)).bag).toEqual(s.bag);
   await p.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-casier','blender',{timeout:30000});expect(attempts).toBe(2);expect(new URL(retry).searchParams.get('retry')).toBe('2');await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').tap();
  }
  await expect(scene).toHaveAttribute('data-casier','blender',{timeout:30000});await openMove(p,loaded);
  // Initial same pose is a true native refusal, not a clickable fake green.
  await expect(p.locator('#build-placement-status')).toContainText('La pose reste inchangée');await p.keyboard.press('e');expect((await saved(p)).buildings).toEqual(s.buildings);expect((await saved(p)).bag).toEqual(s.bag);
  if(loaded)await p.locator('#rotate').tap();else await p.locator('#snap').tap();
  const placeButton=p.locator('#place'),status=p.locator('#build-placement-status');await expect(scene).toHaveAttribute('data-casier-move-preview','blender',{timeout:14000});await expect(scene).toHaveAttribute('data-casier-preview','blender');await expect(placeButton).toBeEnabled();await expect(status).toContainText('0 matériaux · Stock conservé');
  if(!loaded){await expect(p.locator('#snap')).toHaveText('Lié');await expect(p.locator('#build-anchor-status')).toHaveAttribute('data-anchor','confirme');await expect(p.locator('#build-anchor-status')).toContainText('paroi n° 1');}
  await p.screenshot({path:info.outputPath('casier-deplacement-apercu.png')});expect((await saved(p)).buildings).toEqual(s.buildings);
  await p.locator('#cancel-build').tap();await expect(p.locator('#build-panel')).toBeHidden();await expect(scene).not.toHaveAttribute('data-casier-move-preview',/.+/);expect((await saved(p)).buildings).toEqual(s.buildings);
  await openMove(p,loaded);if(loaded)await p.locator('#rotate').tap();else await p.locator('#snap').tap();
  await expect(scene).toHaveAttribute('data-casier-move-preview','blender');await expect(placeButton).toBeEnabled();await placeButton.tap();await expect(p.locator('#build-panel')).toBeHidden();
  const moved=await saved(p);expect(moved.buildings).toEqual([s.buildings[0],{...box,...expected.plan!.pose}]);expect(moved.bag).toEqual(s.bag);expect(moved.serial).toBe(s.serial);expect(moved.atelier).toEqual(s.atelier);
  await p.reload();await p.locator('#continue').tap();await waitRefugeReady(p);await expect(scene).toHaveAttribute('data-casier','blender',{timeout:30000});expect((await saved(p)).buildings).toEqual(moved.buildings);
  await openCamp(p);const card=p.locator('.camp-card').filter({hasText:'Casier de repli'});await expect(card).toContainText((loaded?'12':'0')+' / 12 matériaux gardés');
  // Ordinary storage is still usable at the actual new pose, exactly once per tap.
  if(loaded){await card.getByRole('button',{name:'Retirer 1 bois',exact:true}).tap();await expect(card).toContainText('11 / 12');await card.getByRole('button',{name:'Déposer 1 bois',exact:true}).tap();await expect(card).toContainText('12 / 12');}
  else{await card.getByRole('button',{name:'Déposer 1 pierre',exact:true}).tap();await expect(card).toContainText('1 / 12');await card.getByRole('button',{name:'Retirer 1 pierre',exact:true}).tap();await expect(card).toContainText('0 / 12');}
  expect((await saved(p)).buildings).toEqual(moved.buildings);expect((await saved(p)).bag).toEqual(s.bag);expect(errors).toEqual([]);
 }finally{await c.close();}
});
