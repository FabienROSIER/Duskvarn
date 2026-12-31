import {test,expect,type Page} from '@playwright/test';
import {actualMassifDockGate} from '../../tests/identified-massif-travel-fixture.ts';
import {mountedMassifRuntime} from '../../tests/identified-massif-runtime-fixture.ts';
import {readIdentifiedMassifChantierSave,identityOf} from '../../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
import {alpineJournal} from '../../src/alpine-journal.ts';
import {DENT,MASSIF,seedRows,physical,overlay,assertUnknownMap,measureMap,touchControl} from './common.ts';
const A='11111111-2222-4333-8444-555555555555';
const lock=async(p:Page)=>p.evaluate(async()=>((await navigator.locks.query()).held??[]).filter(x=>x.name?.startsWith('duskvarn-identity:')).map(x=>x.name));
const massRow=async(p:Page)=>{const rows=await physical(p,MASSIF);expect(rows).toHaveLength(1);return rows[0];};
function decoded(row:any){const d=readIdentifiedMassifChantierSave(row.primary);expect(d.kind).toBe('composite');if(d.kind!=='composite')throw Error('sealed native Massif');return d.session;}
async function mount(p:Page,pair:{dent:any;massif:any}){
 await seedRows(p,[{name:DENT,row:pair.dent},{name:MASSIF,row:pair.massif}]);
 await p.locator('#manage-saves').tap();const card=p.locator('#carnets article[data-adventure-id="'+A+'"]');
 const resume=card.getByRole('button',{name:'Reprendre en mer',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.tap();
 await expect(p.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});await expect(overlay(p)).toBeVisible();await expect.poll(()=>lock(p)).toEqual(['duskvarn-identity:adventure:'+A]);
}
test('A1C identified actual Massif map unknown to discovered, two mobile layouts and native chart selection',async({browser},info)=>{
 test.setTimeout(180000);const f=await actualMassifDockGate();let pair:{dent:any;massif:any};try{const saved=await f.m.save();expect(saved.kind).toBe('saved');pair={dent:structuredClone(f.sourceRow),massif:structuredClone(f.m.row)};}finally{await f.close();}
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await mount(page,pair!);const accost=overlay(page).getByRole('button',{name:'Accoster au Massif',exact:true});await expect(accost).toBeEnabled();await assertUnknownMap(page);expect(sameIdentifiedPair(await massRow(page),pair!.massif)).toBe(true);
  await accost.tap();await expect.poll(async()=>(await massRow(page)).revision,{timeout:45000}).toBe(pair!.massif.revision+1);
  const landed=await massRow(page);expect(landed.backup).toBe(pair!.massif.primary);const chart=alpineJournal(decoded(landed));expect(chart).toBeTruthy();await measureMap(page,info,chart!,()=>massRow(page),'identified-map');
  expect(sameIdentifiedPair(await massRow(page),landed)).toBe(true);expect(sameIdentifiedPair((await physical(page,DENT))[0],pair!.dent)).toBe(true);expect(await lock(page)).toEqual(['duskvarn-identity:adventure:'+A]);expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
test('A1D identified native sea analog steering, pause, viewport rotation and resume same owner',async({browser},info)=>{
 test.setTimeout(180000);const f=await mountedMassifRuntime();let pair:{dent:any;massif:any};try{pair={dent:structuredClone(f.sourceRow),massif:structuredClone(f.m.row)};}finally{await f.close();}
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 let control:Awaited<ReturnType<typeof touchControl>>|undefined;
 const o=overlay(page),pause=o.getByRole('button',{name:'Pause',exact:true}),resume=o.getByRole('button',{name:'Reprendre',exact:true}),save=o.getByRole('button',{name:'Sauver',exact:true});
 const read=()=>massRow(page),pose=()=>page.locator('#scene').getAttribute('data-alpine-pose');
 const pauseAndSave=async()=>{await pause.tap();await expect(resume).toBeVisible();const frozen=await pose(),prior=await read();await save.tap();await expect(o.getByRole('status')).toContainText('Carnet alpin sauvegardé.',{timeout:45000});const row=await read();expect(row.id).toBe(pair!.massif.id);expect(row.origin).toBe(pair!.massif.origin);expect(row.revision).toBeGreaterThanOrEqual(prior.revision);if(row.revision>prior.revision){expect(row.revision).toBe(prior.revision+1);expect(row.backup).toBe(prior.primary);}expect(identityOf(decoded(row))?.adventureId).toBe(A);expect(await lock(page)).toEqual(['duskvarn-identity:adventure:'+A]);await page.waitForTimeout(260);expect(await pose()).toBe(frozen);expect(sameIdentifiedPair(await read(),row)).toBe(true);return row;};
 const nav=(row:any)=>{const e=decoded(row).massif?.trip?.nav;if(!e||e.mode!=='sailing')throw Error('not actual sailing');return e;};
 const delta=(to:number,from:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
 try{
  await mount(page,pair!);control=await touchControl(page,ctx);const initial=await pauseAndSave();
  // User's global ordinary preference is inherited. Four touches optional;
  // switching is explicitly via pause, without touching save rules.
  const pref=o.getByRole('button',{name:'Déplacement : manche',exact:true});await expect(pref).toBeEnabled();await pref.tap();await expect(o.locator('.alpine-move')).toHaveAttribute('data-touch-mode','buttons');await expect(o.locator('.alpine-stick')).toBeHidden();await o.getByRole('button',{name:'Déplacement : quatre touches',exact:true}).tap();await expect(o.locator('.alpine-move')).toHaveAttribute('data-touch-mode','stick');
  await resume.tap();await control.start(.09,0);await expect.poll(()=>control!.vector()).toEqual({x:0,y:0});await page.waitForTimeout(350);await control.end();const neutral=await pauseAndSave();expect(delta(nav(neutral).heading,nav(initial).heading)).toBeCloseTo(0,7);expect(decoded(neutral).cloches.world.t).toBeGreaterThan(decoded(initial).cloches.world.t);
  await resume.tap();const b=await control.start(.55,0);await expect.poll(async()=>{const v=await control!.vector();return v.x>0&&v.x<b.r&&Math.abs(v.y)<.01;}).toBe(true);await page.waitForTimeout(700);await control.end();await expect.poll(()=>control!.vector()).toEqual({x:0,y:0});const turned=await pauseAndSave();const turn=delta(nav(turned).heading,nav(neutral).heading);expect(turn).toBeLessThan(-.001);
  const dt=decoded(turned).cloches.world.t-decoded(neutral).cloches.world.t;expect(Math.abs(turn)).toBeLessThan(dt*1.72+.001);
  // Rotation is the actual viewport change during one held physical gesture.
  // Its owner must release capture and zero the knob before the finger lifts.
  await resume.tap();await control.start(-.55,0);await expect.poll(async()=>(await control!.vector()).x).toBeLessThan(0);await page.setViewportSize({width:844,height:390});await expect.poll(()=>control!.vector()).toEqual({x:0,y:0});await control.end();const rotated=await pauseAndSave();
  await resume.tap();const b2=await control.start(-.55,0);await expect.poll(async()=>{const v=await control!.vector();return v.x<0&&Math.abs(v.x)<b2.r;}).toBe(true);await page.waitForTimeout(700);await control.end();const final=await pauseAndSave();const opposite=delta(nav(final).heading,nav(rotated).heading);expect(opposite).toBeGreaterThan(.001);
  expect(sameIdentifiedPair((await physical(page,DENT))[0],pair!.dent)).toBe(true);expect(await lock(page)).toEqual(['duskvarn-identity:adventure:'+A]);expect(errors).toEqual([]);
  console.log('[A1D-native-touch]',JSON.stringify({neutralDelta:delta(nav(neutral).heading,nav(initial).heading),turn,dt,rotationDelta:delta(nav(rotated).heading,nav(turned).heading),opposite,revisions:[initial,neutral,turned,rotated,final].map(r=>r.revision),owner:final.id}));await page.screenshot({path:info.outputPath('identified-touch-resumed-landscape.png')});
 }finally{await control?.dispose();await ctx.close();}
});
