import {test,expect,type Locator} from '@playwright/test';import {paidCamp} from '../../tests/a3-sawmill-fixture.ts';import {encodeIdentityEnvelope,stageIdFor,parseIdentityEnvelope} from '../../src/adventure-identity.ts';import {readIdentifiedClochesSession} from '../../src/cloches-session.ts';import {restore,stock,production} from '../../src/world.ts';
const identified=process.env.A3_IDENTIFIED==='1',key=identified?'duskvarn-identity-v1-1':'duskvarn-v1-1',legacy='duskvarn-v1-2';
for(const closed of [false,true])test('A3 actual stale quote '+(closed?'mobile real model interruption':'PC source selection'),async({browser},info)=>{
 test.setTimeout(120000);
 const f=paidCamp(closed),id=closed?'11111111-2222-4333-8444-555555555555':'21111111-2222-4333-8444-555555555555',identity={adventureId:id,stage:'ordinary',stageId:stageIdFor(id,'ordinary'),parent:null},raw=identified?encodeIdentityEnvelope(identity,f.raw):f.raw;
 const ctx=await browser.newContext({viewport:closed?{width:320,height:568}:{width:960,height:640},hasTouch:closed,isMobile:closed,reducedMotion:'reduce'});try{const page=await ctx.newPage();const press=(c:Locator)=>closed?c.tap():c.click();
 await page.addInitScript(({key,legacy,raw,payload})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',raw);localStorage.setItem(legacy,payload);localStorage.setItem(legacy+'-backup',payload);}}, {key,legacy,raw,payload:f.raw});
 const bytes=()=>page.evaluate(({key,legacy})=>({raw:localStorage.getItem(key),backup:localStorage.getItem(key+'-backup'),legacy:localStorage.getItem(legacy),legacyBackup:localStorage.getItem(legacy+'-backup')}),{key,legacy});
 const state=(p:Awaited<ReturnType<typeof bytes>>)=>{expect(p.legacy).toBe(f.raw);expect(p.legacyBackup).toBe(f.raw);if(identified){const e=parseIdentityEnvelope(p.raw,'ordinary');expect(e.kind).toBe('identified');if(e.kind==='identified')expect(e.identity).toEqual(identity);return readIdentifiedClochesSession(p.raw!)!.world;}return restore(p.raw!)!;};
 await page.goto('/?carnets=independants');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await press(page.locator('#continue'));const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-scierie','blender',{timeout:45000});await expect(scene).toHaveAttribute('data-casier','blender',{timeout:45000});await expect(page.locator('#notice')).toBeHidden({timeout:45000});
 const camp=async()=>{await press(page.locator('#craft'));await press(page.getByRole('button',{name:'Camp',exact:true}));};await camp();const card=page.locator('[data-camp-owner=pose-1]'),source=card.locator('[data-sawmill-source]'),preview=card.locator('[data-sawmill-preview]'),confirm=card.locator('[data-sawmill-confirm]'),status=card.locator('[data-sawmill-status]');
 await source.selectOption('pose-2');if(closed){await expect(preview).toBeDisabled();await expect(status).toContainText('Aucun accès court libre');await press(page.locator('#close-book'));const door=page.locator('#gather');await expect(door).toHaveAccessibleName('Ouvrir la porte');await press(door);await expect.poll(async()=>!!state(await bytes()).buildings[3].doorOpen).toBe(true);await camp();await source.selectOption('pose-2');}
 await expect(preview).toBeEnabled({timeout:30000});const prior=await bytes();await press(preview);await expect(confirm).toBeVisible();expect(await bytes()).toEqual(prior);
 if(!closed){
  await source.selectOption('');await expect(confirm).toBeHidden();await expect(preview).toBeDisabled();await expect(status).toContainText('Il manque 2 bois dans le sac');expect(await bytes()).toEqual(prior);
  await source.selectOption('pose-2');await expect(preview).toBeEnabled();await expect(status).toContainText('1 bois du sac + 2 bois du casier n°2');await page.waitForTimeout(600);console.log('actual valid source after old consent revoked:',await status.textContent());
 }else{
  const loss=await page.evaluate(()=>{const canvas=document.getElementById('scene') as HTMLCanvasElement,gl=canvas.getContext('webgl2'),extension=gl?.getExtension('WEBGL_lose_context');if(!extension)return false;(window as any).__a3Loss={gl,extension};extension.loseContext();return true;});
  expect(loss).toBe(true);await expect.poll(()=>page.evaluate(()=>(window as any).__a3Loss.gl.isContextLost())).toBe(true);await expect(confirm).toBeHidden();await expect(preview).toBeDisabled();await expect(status).toContainText('Scierie en attente du modèle');expect(await bytes()).toEqual(prior);console.log('actual lost context with old consent revoked:',await status.textContent());
  await expect(status).toContainText('Devis annulé');
  await page.evaluate(()=>(window as any).__a3Loss.extension.restoreContext());await expect.poll(()=>page.evaluate(()=>(window as any).__a3Loss.gl.isContextLost()),{timeout:30000}).toBe(false);await expect(preview).toBeEnabled({timeout:30000});await expect(status).toContainText('1 bois du sac + 2 bois du casier n°2');await page.waitForTimeout(600);console.log('actual recovered context:',await status.textContent());
 }
 await expect(status).toContainText('Devis annulé · reprends l’aperçu.');await expect(confirm).toBeHidden();expect(await bytes()).toEqual(prior);await status.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('stale-quote-fresh-preview-required.png')});
 await press(preview);await expect(confirm).toBeVisible();await expect(status).not.toContainText('Devis annulé');expect(await bytes()).toEqual(prior);
 let paidFrom=prior;
 if(!closed){
  // Genuine native withdrawal via the camp UI while a new quote is pending.
  // The new card must not inherit consent for the now-changed bag/lot/source.
  await press(page.locator('#pose-2-bois-withdraw'));await expect.poll(async()=>state(await bytes()).bag.bois).toBe(2);paidFrom=await bytes();const moved=state(paidFrom);expect(moved.buildings[1].crate?.bois).toBe(4);expect(moved.buildings[0].batch).toEqual(state(prior).buildings[0].batch);expect(stock(moved).planche).toBe(0);
  await expect(confirm).toBeHidden();await expect(preview).toBeDisabled();await expect(status).toContainText('Il manque 1 bois dans le sac');
  await source.selectOption('pose-2');await expect(status).toContainText('2 bois du sac + 1 bois du casier n°2');await press(preview);await expect(confirm).toBeVisible();expect(await bytes()).toEqual(paidFrom);
 }
 await press(confirm);await expect.poll(async()=>state(await bytes()).bag.bois).toBe(0);const after=await bytes(),w=state(after);expect(w.buildings[1].crate?.bois).toBe(closed?2:3);expect(stock(w).planche).toBe(closed?0:3);expect(w.buildings[0].batch?.job).toBe('sciage');expect(production(w.buildings[0],w.t)?.remaining).toBe(45);expect(after.backup).toBe(paidFrom.raw);expect(w.serial).toBe(f.s.serial);
 }finally{await ctx.close();}
});
