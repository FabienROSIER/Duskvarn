import {test,expect,type Page,type Locator} from '@playwright/test';
import * as W from '../src/world.ts';
import {windowMountKey} from '../src/fenetre-display.ts';
const key='duskvarn-v1-1';
// Only the initial pose and budget are synthetic. Every fixture building is
// paid via the public native command; the obstructed approach is real movement.
function fixture(kind:'porte'|'fenetre'|'mur',up=false){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:0};s.atelier={...W.stock(s),planche:6,corde:4};s.axe=true;W.discover(s);
 expect(W.place(s,'etabli',kind==='porte'?{x:-11.6,z:19.1}:{x:-11,z:19.5},0).ok).toBe(true);
 expect(W.place(s,kind,{x:-9,z:kind==='porte'?17.4:kind==='mur'?16.7:17},0).ok).toBe(true);const target=s.buildings.at(-1)!;
 if(up)expect(W.manage(s,target.id,'upgrade-window').ok).toBe(true);
 expect(W.place(s,'mur',{x:-9,z:18.5},0).ok).toBe(true);const wall=s.buildings.at(-1)!;
 for(let i=0;i<60;i++)W.step(s,1/60,{x:0,z:-1});expect(s.player.z).toBeGreaterThan(19);
 const raw=W.serialize(s);const restored=W.restore(raw);expect(restored).not.toBeNull();expect(W.serialize(restored!)).toBe(raw);
 return {s,target,wall};
}
const read=async(p:Page)=>W.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){
 await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();const b=(await l.boundingBox())!;
 expect(await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);})).toBe(true);
 await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
}
async function boot(p:Page,s:W.State){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
 await p.goto('/');await expect(p.locator('#continue')).toBeVisible({timeout:45000});await expect(p.locator('#continue')).toBeEnabled({timeout:45000});await tap(p,p.locator('#continue'));
 await expect(p.locator('#scene')).toHaveAttribute('data-rivage','blender',{timeout:45000});
 await expect(p.locator('#scene')).toHaveAttribute('data-construction-bois','blender',{timeout:45000});
}
const owner=(p:Page,id:string)=>p.locator('[data-camp-owner="'+id+'"]');
async function openCamp(p:Page){await tap(p,p.locator('#craft'));await tap(p,p.getByRole('button',{name:'Camp',exact:true}));}
async function clearWall(p:Page,wall:W.Building){
 const card=owner(p,wall.id);await tap(p,card.getByText('Démontage',{exact:true}));await tap(p,card.getByRole('button',{name:/Démonter/}));await tap(p,card.getByRole('button',{name:/Confirmer/}));
 await expect.poll(async()=>(await read(p)).buildings.some(b=>b.id===wall.id)).toBe(false);
}
test.describe('porte cachée portrait',()=>{test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('une paroi masque la porte : vrai geste refusé, accès après démontage',async({page},info)=>{
  test.setTimeout(120000);const {s,target,wall}=fixture('porte');await boot(page,s);const canvas=page.locator('#scene'),act=page.locator('#gather');
  await expect(canvas).toHaveAttribute('data-portes','1|0');await expect(page.locator('#hint')).toContainText('Une paroi bloque la porte.');await expect(act).not.toHaveClass(/\bprimary\b/);
  await tap(page,act);await expect(page.locator('#notice')).toContainText('Une paroi bloque la porte.');expect((await read(page)).buildings).toEqual(s.buildings);
  await page.screenshot({path:info.outputPath('porte-bloquee.png')});await openCamp(page);await clearWall(page,wall);await tap(page,page.locator('#close-book'));
  await expect(act).toHaveAccessibleName('Ouvrir la porte');await tap(page,act);await expect(canvas).toHaveAttribute('data-portes','0|1');
  expect((await read(page)).buildings.find(b=>b.id===target.id)?.doorOpen).toBe(true);
  await page.reload();await tap(page,page.locator('#continue'));await expect(canvas).toHaveAttribute('data-portes','0|1');await expect(act).toHaveAccessibleName('Fermer la porte');
  await tap(page,act);await expect(canvas).toHaveAttribute('data-portes','1|0');
 });
});
for(const up of [false,true])test.describe(up?'volets II cachés':'fenêtre I cachée',()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('volets : un autre mur bloque le geste, rétablissement après accès',async({page},info)=>{
  test.setTimeout(120000);const {s,target,wall}=fixture('fenetre',up);await boot(page,s);const canvas=page.locator('#scene');
  await expect(canvas).toHaveAttribute('data-fenetre-mounted',windowMountKey(s),{timeout:45000});
  if(up)await expect(canvas).toHaveAttribute('data-fenetre-i-i-rendus','1',{timeout:45000});
  // The actual guarded window-model entry opens Pause on first resume.
  if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled({timeout:45000});await tap(page,page.locator('#resume'));}
  await openCamp(page);const card=owner(page,target.id),preview=card.locator('[data-window-upgrade-preview]'),close=card.getByRole('button',{name:'Fermer les volets',exact:true});
  await expect(card).toContainText('Une paroi bloque la fenêtre.');await expect(up?close:preview).toBeDisabled();
  expect((await read(page)).atelier).toEqual(s.atelier);
  await page.screenshot({path:info.outputPath('fenetre-bloquee.png')});
  await clearWall(page,wall);
  if(!up){
   await expect(preview).toBeEnabled();await tap(page,preview);const confirm=card.locator('[data-window-upgrade-confirm]');
   await expect(confirm).toBeEnabled({timeout:45000});await tap(page,confirm);await expect(canvas).toHaveAttribute('data-fenetre-i-i-rendus','1',{timeout:45000});
  }
  await expect(close).toBeEnabled();await tap(page,close);const final=await read(page);
  expect(final.buildings.find(b=>b.id===target.id)?.windowShutters).toBe('closed');
  expect(final.atelier).toEqual({...s.atelier,planche:s.atelier!.planche-(up?0:2),corde:s.atelier!.corde-(up?0:1)});
  await tap(page,page.locator('#close-book'));await page.reload();await tap(page,page.locator('#continue'));await expect(canvas).toHaveAttribute('data-fenetre-i-i-rendus','1',{timeout:45000});
  expect((await read(page)).buildings.find(b=>b.id===target.id)?.windowShutters).toBe('closed');
  await page.screenshot({path:info.outputPath('volets-fermes.png')});
 });
});

for(const [kind,viewport] of [['porte',{width:320,height:568}],['fenetre',{width:844,height:390}],['mur',{width:320,height:568}]] as const){
 test.describe('démontage '+kind,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('démontage caché : refus explicite puis récupération exacte',async({page},info)=>{
  test.setTimeout(120000);const {s,target,wall}=fixture(kind);await boot(page,s);const canvas=page.locator('#scene');
  if(kind==='porte')await expect(canvas).toHaveAttribute('data-portes','1|0');if(kind==='fenetre')await expect(canvas).toHaveAttribute('data-fenetre-mounted',windowMountKey(s),{timeout:45000});
  if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled({timeout:45000});await tap(page,page.locator('#resume'));}
  await openCamp(page);const card=owner(page,target.id),remove=card.getByRole('button',{name:/Démonter/});await tap(page,card.getByText('Démontage',{exact:true}));
  await expect(remove).toBeDisabled();await expect(card.locator('details').filter({has:page.getByRole('button',{name:/Démonter/})}).getByText(/Une paroi bloque/)).toBeVisible();expect((await read(page)).buildings).toEqual(s.buildings);expect((await read(page)).bag).toEqual(s.bag);
  await page.screenshot({path:info.outputPath('demontage-bloque.png')});await clearWall(page,wall);
  await tap(page,card.getByText('Démontage',{exact:true}));await expect(remove).toBeEnabled();const before=await read(page);await tap(page,remove);await tap(page,card.getByRole('button',{name:/Confirmer/}));
  await expect.poll(async()=>(await read(page)).buildings.some(b=>b.id===target.id)).toBe(false);const after=await read(page);expect(after.bag.bois).toBe(before.bag.bois+W.costs[kind].bois);expect(after.bag.fibre).toBe(before.bag.fibre+W.costs[kind].fibre);expect(after.serial).toBe(before.serial);expect(after.buildings).toEqual(before.buildings.filter(b=>b.id!==target.id));
  await tap(page,page.locator('#close-book'));await page.reload();await tap(page,page.locator('#continue'));expect((await read(page)).buildings).toEqual(after.buildings);expect((await read(page)).bag).toEqual(after.bag);
 });});
}
