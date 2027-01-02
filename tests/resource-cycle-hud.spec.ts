import {expect,test,type Page} from '@playwright/test';
import {strict as assert} from 'node:assert';
import {assemble,act,footInteraction,gather,manage,newWorld,place,reach,restore,serialize,stepOffshoreClock,stock,type State} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
function paid(seed:number){
 const s=newWorld(seed);s.bag={bois:80,pierre:50,fibre:50,baies:0}; // fixture budget only; all upgrades are paid natively.
 assert.ok(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok);
 const pay=(id:string)=>assert.ok(assemble(s,id).ok,id);
 pay('axe');for(let i=0;i<12;i++)pay('planche');for(let i=0;i<10;i++)pay('corde');pay('bench2');pay('lame');pay('axe2');pay('pic');pay('pick2');
 s.t=1100;s.dawn=true;s.visits.ruins=true;return s;
}
function stand(s:State,id:string){
 const n=s.nodes.find(n=>n.id===id)!;assert.ok(n);Object.assign(s.player,{x:n.x,z:n.z,stamina:100,temp:100});
 assert.equal(reach(s),n);assert.equal(footInteraction(s).kind,'gather');return n;
}
function exhaust(s:State,id:string){const n=stand(s,id);while(n.left){s.player.stamina=100;assert.ok(gather(s).ok);}return n;}
function until(s:State,t:number){while(s.t<t-1e-8)stepOffshoreClock(s,Math.min(.25,t-s.t));}
async function start(page:Page,s:State,refugeInRange=true){
 const raw=serialize(s);
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').tap();await expect(page.locator('#intro')).toBeHidden();
 if(refugeInRange)await waitRefugeReady(page);
 else{
  assert.ok(s.region==='home'&&Math.hypot(s.player.x-s.shelter.x,s.player.z-s.shelter.z)>=38);
  await expect(page.locator('#scene')).toHaveAttribute('data-refuge-transport','attente');
  await expect(page.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:14000});
 }
 await expect(page.locator('#scene')).toHaveAttribute('data-hero-upgrades','blender',{timeout:14000});
 await expect(page.locator('#scene')).toHaveAttribute('data-axe-version','Hache2');
 await expect(page.locator('#scene')).toHaveAttribute('data-pic-version','Pic');
 if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}
 await expect(page.locator('#pause-panel')).toBeHidden();
}
async function read(page:Page){const s=restore(await page.evaluate(k=>localStorage.getItem(k)!,key));expect(s).not.toBeNull();return s!;}
async function layout(page:Page){
 const hint=page.locator('#hint');await expect(hint).toBeVisible();await expect(hint).toBeInViewport({ratio:1});
 const result=await hint.evaluate(el=>{
  const r=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);
  const text=Array.from(range.getClientRects()).every(b=>b.width>0&&b.height>0&&b.left>=r.left-.5&&b.right<=r.right+.5&&b.top>=r.top-.5&&b.bottom<=r.bottom+.5);
  const controls=['#gather','#attack','#craft','#build','#joystick','#pause'];
  const targets=controls.map(id=>{const o=document.querySelector(id)!,b=o.getBoundingClientRect();return {id,w:b.width,h:b.height,inside:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,hit:o.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),overlap:Math.min(r.right,b.right)-Math.max(r.left,b.left)>.01&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>.01};});
  return {text,targets};
 });
 expect(result.text).toBe(true);
 for(const t of result.targets){expect(t.id&&t.w>=44&&t.h>=44&&t.inside&&t.hit,t.id).toBeTruthy();expect(t.overlap,t.id).toBe(false);}
}

for(const [seed,viewport,id,base,expected,resource,delta] of [
 [42,{width:320,height:480},'wild-7','Couper le bois','Couper le bois · 7 rest. · repousse · +4/geste · −5 de souffle · 2 gestes','bois',4],
 [233,{width:844,height:390},'wild-9','Miner la pierre','Miner la pierre · 5 rest. · non renouvelable · +3/geste · −4 de souffle · 2 gestes','pierre',3],
] as const)test.describe('Repousse cible réelle '+viewport.width+'×'+viewport.height,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('vrai rendement II, même nom et bouton Agir, paiement inchangé',async({page},info)=>{
  test.setTimeout(80000);
  const s=paid(seed),n=stand(s,id);assert.equal(footInteraction(s).hint,base);
  const before=s.bag[resource],left=n.left,other=stock(s);
  await start(page,s);
  const gatherButton=page.locator('#gather');await expect(gatherButton).toHaveAccessibleName(base);
  await expect(page.locator('#hint')).toHaveText(expected,{timeout:25000});await expect(gatherButton).toBeEnabled();await expect(gatherButton).toHaveClass(/\bprimary\b/);
  await layout(page);await page.screenshot({path:info.outputPath('cycle-visible.png')});
  await gatherButton.tap();await expect(page.locator('#notice')).toContainText('+'+delta+' '+resource);
  const after=await read(page);expect(after.bag[resource]).toBe(before+delta);expect(after.nodes.find(x=>x.id===id)?.left).toBe(left-delta);
  expect(after.buildings).toEqual(s.buildings);expect(stock(after)).toEqual(other);
 });
});

test.describe('Repousse locale et geste prioritaire 320×480',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('vrai potager mûr prioritaire puis repousse locale sans masquer Agir',async({page},info)=>{
  test.setTimeout(80000);const s=paid(42),n=exhaust(s,'wild-7'),q={x:n.x+2.8,z:n.z};
  assert.ok(place(s,'jardin',q,0).ok);const jardin=s.buildings.find(b=>b.kind==='jardin')!;
  assert.ok(manage(s,jardin.id,'lin').ok);until(s,1176);
  assert.equal(footInteraction(s).kind,'production');const blocked=restore(serialize(s))!;until(blocked,n.regrowAt!+1);assert.equal(blocked.nodes.find(x=>x.id===n.id)?.left,0,'le potager payé bloque vraiment la repousse');await start(page,s);
  await expect(page.locator('#gather')).toHaveAccessibleName('Récolter 5 fibres au potager');
  await expect(page.locator('#hint')).toHaveText('Récolter 5 fibres au potager');await layout(page);
  await page.locator('#gather').tap();await expect(page.locator('#notice')).toContainText('Récolte');expect((await read(page)).bag.fibre).toBe(s.bag.fibre+5);
  await expect(page.locator('#gather')).toHaveAccessibleName('Agir');await expect(page.locator('#hint')).toHaveText('Bois · ouvrage bloque la repousse',{timeout:25000});
  await layout(page);await page.screenshot({path:info.outputPath('repousse-attente.png')});expect((await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(0);
 });
});

test.describe('Repousse bloquée 844×390',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('vrai mur payé conserve le site, pas de promesse de terrain libre ou de récolte',async({page},info)=>{
  test.setTimeout(80000);const s=paid(233),n=exhaust(s,'wild-7');
  Object.assign(s.player,{x:-28.020228461851033,z:-29.401809271697118});assert.ok(place(s,'mur',{x:-27.020228461851033,z:-29.401809271697118},Math.PI/4).ok);
  until(s,1401);assert.equal(n.left,0);assert.equal(footInteraction(s).kind,'none');
  await start(page,s,false);await expect(page.locator('#gather')).toHaveAccessibleName('Agir');await expect(page.locator('#gather')).not.toHaveClass(/\bprimary\b/);
  await expect(page.locator('#hint')).toHaveText('Bois · ouvrage bloque la repousse',{timeout:25000});
  await layout(page);await page.screenshot({path:info.outputPath('repousse-ouvrage.png')});
  await page.locator('#pause').tap();const after=await read(page);expect(after.bag).toEqual(s.bag);expect(after.buildings).toEqual(s.buildings);
  expect(after.nodes.find(x=>x.id===n.id)?.left).toBe(0);
 });
});

// The obstruction is not merely an expired countdown: a real paid building
// prevents renewal of a still-harvestable pine, including during the wait.
for(const [seed,viewport,pos,site] of [
 [42,{width:320,height:480},{x:6.3168911703728154,z:45.66996490391555},{x:7.3610850254453855,z:45.22125716327845}],
 [233,{width:844,height:390},{x:-28.020228461851033,z:-29.401809271697118},{x:-27.020228461851033,z:-29.401809271697118}],
] as const)test.describe('Repousse déjà bloquée '+viewport.width+'×'+viewport.height,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('pin vivant récoltable et blocage avant échéance après deux vrais gestes',async({page},info)=>{
  test.setTimeout(80000);const s=paid(seed),n=s.nodes.find(n=>n.id==='wild-7')!;Object.assign(s.player,pos,{stamina:100,temp:100});assert.equal(reach(s),n);assert.ok(place(s,'mur',site,Math.PI/4).ok);assert.equal(footInteraction(s).kind,'gather');
  const before=s.bag.bois,left=n.left;assert.equal(left,7);await start(page,s,Math.hypot(s.player.x-s.shelter.x,s.player.z-s.shelter.z)<38);
  const action=page.locator('#gather'),hint=page.locator('#hint');await expect(action).toHaveAccessibleName('Couper le bois');await expect(hint).toHaveText('Couper le bois · 7 rest. · repousse bloquée · +4/geste · −5 de souffle · 2 gestes',{timeout:25000});await layout(page);await page.screenshot({path:info.outputPath('pin-vivant-repousse-bloquee.png')});
  await expect(action).toBeEnabled();await action.tap();await expect.poll(async()=>(await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(3);await expect(page.locator('#notice')).toContainText('+4 bois');await expect(page.locator('#notice')).toBeHidden({timeout:20000});await expect(hint).toHaveText(/3 rest\. · repousse bloquée/);
  await expect(action).toBeEnabled();await action.tap();await expect.poll(async()=>(await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(0);await expect(action).toHaveAccessibleName('Agir');await expect(page.locator('#notice')).toContainText('+3 bois');await expect(page.locator('#notice')).toBeHidden({timeout:20000});await expect(hint).toHaveText('Bois · ouvrage bloque la repousse');await layout(page);await page.screenshot({path:info.outputPath('pin-epuise-avant-echeance.png')});
  const saved=await read(page),cut=saved.nodes.find(n=>n.id==='wild-7')!;expect(saved.bag.bois).toBe(before+7);expect(cut.regrowAt!-saved.t).toBeGreaterThan(240);expect(cut.regrowAt!-saved.t).toBeLessThanOrEqual(300);expect(saved.buildings).toEqual(s.buildings);
 });
});
