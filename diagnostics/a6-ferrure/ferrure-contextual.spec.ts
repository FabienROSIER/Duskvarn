import {test,expect,type Page} from '@playwright/test';
import {fixtureMurFerrure,harvestFoursAtHome,sailFoursToGoulet} from '../../tests/fours-fixture.ts';
import {journey,returnRivage} from '../../tests/arpenteur-fixture.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
import {inspectConstruction,dist,step} from '../../src/world.ts';
import {inspectFerrureConstruction,ferrureStock,forgeLearned} from '../../src/fours.ts';
import {saveClochesSession,readClochesSession,type ClochesSession} from '../../src/cloches-session.ts';
import {encodeIdentityEnvelope,parseIdentityEnvelope,stageIdFor} from '../../src/adventure-identity.ts';
import {readIdentifiedClochesSession} from '../../src/cloches-session.ts';

const point={x:146,z:5};
const offer=/sabots.*(?:permet|possible)/i;
const angle=(n:number)=>n*Math.PI/4;
// Same exact geometric wall fixture, but an actual visit without learning/fabricating
// shoes, followed by real return, resource gathering and next sailing. No state setter.
function unlearned(){
 const s=returnRivage(journey(42));harvestFoursAtHome(s.world,'bois',3);harvestFoursAtHome(s.world,'fibre',1);sailFoursToGoulet(s);
 marcher(s.world,s.world.shoal.plateau,.6);marcher(s.world,{x:point.x-2,z:point.z-2.5},.25);
 for(let i=0;i<200;i++){const p=s.world.player,L=dist(p,point);if(L<=2.81)break;step(s.world,1/60,{x:(point.x-p.x)/L,z:(point.z-p.z)/L});}
 const p=s.world.player;expect({x:Math.round(p.x+Math.sin(p.a)*2.8),z:Math.round(p.z+Math.cos(p.a)*2.8)}).toEqual(point);
 expect(forgeLearned(s)).toBe(false);expect(ferrureStock(s)).toBe(0);
 return s;
}
const key='duskvarn-v1-1',active='duskvarn-identity-v1-1',legacy='duskvarn-v1-2';
async function boot(p:Page,s:ClochesSession,identified:boolean){
 const raw=saveClochesSession(s),id='a6111111-1111-4111-8111-111111111111', identity={adventureId:id,stage:'ordinary',stageId:stageIdFor(id,'ordinary'),parent:null};
 const storage=identified?encodeIdentityEnvelope(identity,raw):raw,storageKey=identified?active:key;
 await p.addInitScript(({storageKey,storage,legacy,raw,identified})=>{if(!localStorage.getItem(storageKey)){localStorage.setItem(storageKey,storage);localStorage.setItem(storageKey+'-backup',storage);if(identified){localStorage.setItem(legacy,raw);localStorage.setItem(legacy+'-backup',raw);}}},{storageKey,storage,legacy,raw,identified});
 await p.goto(identified?'/?carnets=independants':'/');await expect(p.locator('#continue')).toBeEnabled({timeout:45000});await p.locator('#continue').tap();
 // This is an existing genuine Fours native test entry path, without debug setter.
 await p.locator('#build').tap();await p.locator('[data-build="mur"]').tap();
 return async()=>{
  const v=await p.evaluate(({storageKey,legacy})=>({raw:localStorage.getItem(storageKey),legacy:localStorage.getItem(legacy),backup:localStorage.getItem(legacy+'-backup')}),{storageKey,legacy});
  if(identified){expect(v.legacy).toBe(raw);expect(v.backup).toBe(raw);const e=parseIdentityEnvelope(v.raw,'ordinary');expect(e.kind).toBe('identified');if(e.kind==='identified')expect(e.identity).toEqual(identity);return readIdentifiedClochesSession(v.raw!)!;}
  return readClochesSession(v.raw!)!;
 };
}
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
for(const identified of [false,true])test.describe(identified?'Carnets indépendants':'Carnet historique',()=>{
 test('A6 réel : une paire disponible est proposée uniquement au refus d’appui effectivement résolu ; choix et coût restent facultatifs',async({page},info)=>{
  test.setTimeout(120000);const s=fixtureMurFerrure(42).session;
  const ordinary=(n:number)=>inspectConstruction(s.world,'mur',point,angle(n)),metal=(n:number)=>inspectFerrureConstruction(s,point,angle(n));
  expect(ordinary(0).result.ok).toBe(true);expect(metal(0).result.why).toBe('Aucun sabot nécessaire ici.');
  expect(ordinary(1).failure?.cause).toBe('wall-foot');expect(metal(1).result.ok).toBe(true);
  expect(ordinary(2).failure?.cause).toBe('wall-foot');expect(metal(2).result.why).toBe('La course du sabot ne suffit pas.');
  expect(ordinary(3).failure?.cause).toBe('wall-foot');expect(metal(3).result.ok).toBe(true);expect(metal(3).kits).toBe(1);
  const read=await boot(page,s,identified),status=page.locator('#build-placement-status'),button=page.locator('#ferrure-toggle'),scene=page.locator('#scene');
  await expect(status).toHaveAttribute('data-valid','true');await expect(status).not.toContainText(offer);
  await expect(button).toHaveAccessibleName('Sabots · 1');await expect(button).toHaveAttribute('aria-pressed','false');
  await page.locator('#rotate').tap();await expect(status).toContainText(ordinary(1).result.why);await expect(status).toHaveAttribute('data-valid','false');
  await page.screenshot({path:info.outputPath('01-appui-reel-conseil.png')});
  // The status must tell the player that shoes may resolve THIS refusal: the generic
  // permanent button alone is deliberately outside this locator.
  await expect.soft(status).toContainText(offer,{timeout:2500});
  await expect(button).toHaveAttribute('aria-pressed','false');
  await page.locator('#rotate').tap();await expect(status).toContainText(ordinary(2).result.why);await expect(status).toHaveAttribute('data-valid','false');
  await expect(status).not.toContainText(offer);await expect(button).toHaveAttribute('aria-pressed','false');
  await page.locator('#rotate').tap();await expect(status).toContainText(ordinary(3).result.why);
  await expect.soft(status).toContainText(offer,{timeout:2500});
  await expect(button).toHaveAttribute('aria-pressed','false');
  const before=await read();expect(before.world.bag).toEqual(s.world.bag);expect(before.world.buildings).toEqual(s.world.buildings);expect(ferrureStock(before)).toBe(1);
  // Real explicit choice remains necessary and previews the certified native feet.
  await button.tap();await expect(button).toHaveAttribute('aria-pressed','true');await expect(scene).toHaveAttribute('data-ferrure-modele','blender',{timeout:30000});await expect(status).toHaveAttribute('data-valid','true');
  await expect(scene).toHaveAttribute('data-ferrure-preview',String(metal(3).feet!.length));await expect(status).not.toContainText(offer);
  await button.tap();await expect(button).toHaveAttribute('aria-pressed','false');await expect(status).toHaveAttribute('data-valid','false');
  await expect.soft(status).toContainText(offer,{timeout:2500});
  await page.locator('#cancel-build').tap();await expect(page.locator('#build-panel')).toBeHidden();
  const after=await read();expect(after.world.bag).toEqual(s.world.bag);expect(after.world.buildings).toEqual(s.world.buildings);expect(after.world.serial).toBe(s.world.serial);expect(ferrureStock(after)).toBe(1);
 });
 test('A6 réel : sans apprentissage ni paire, même refus géométrique, aucun conseil mensonger',async({page},info)=>{
  test.setTimeout(120000);const s=unlearned(),ordinary=inspectConstruction(s.world,'mur',point,angle(3)),metal=inspectFerrureConstruction(s,point,angle(3));
  expect(ordinary.failure?.cause).toBe('wall-foot');expect(metal.failure?.cause).toBe('capability');
  const read=await boot(page,s,identified),status=page.locator('#build-placement-status');
  for(let i=0;i<3;i++)await page.locator('#rotate').tap();await expect(status).toContainText(ordinary.result.why);await expect(status).toHaveAttribute('data-valid','false');
  await expect(status).not.toContainText(offer);await expect(page.locator('#ferrure-toggle')).toBeHidden();
  await page.screenshot({path:info.outputPath('02-appui-reel-sans-apprentissage.png')});
  await page.locator('#cancel-build').tap();const after=await read();expect(after.world.bag).toEqual(s.world.bag);expect(after.world.buildings).toEqual(s.world.buildings);expect(after.world.serial).toBe(s.world.serial);expect(forgeLearned(after)).toBe(false);
 });
});
