import {expect,test} from '@playwright/test';
import {makeTrialBorrowClochesRepo,makeTrialOrdinaryGate} from '../../tests/alpine-trial-fixture.ts';
import {PairBoundary,repos,historical as historicalDb,dentName} from '../../tests/identified-dent-mount-fixture.ts';
import {createIdentifiedDentCopyAdmission} from '../../src/adventure-dent-copy.ts';
import {readIdentifiedDentSave,saveIdentifiedExpedition} from '../../src/expedition-save.ts';
import {interactNativeDent} from '../../src/expedition-dent.ts';
import {interactClochesSession,poseClochesSession,clochesPassageDisponible} from '../../src/cloches-session.ts';
import {stepExpeditionSession} from '../../src/expedition-session.ts';
import {readIdentifiedDentPair,prepareIdentifiedDentRevision} from '../../src/adventure-pair-store.ts';
import {proofOfSealed,parseIdentityEnvelope} from '../../src/adventure-identity.ts';
const key='duskvarn-v1-1';
function native(raw:string){const read=readIdentifiedDentSave(raw);expect(read.kind).toBe('composite');if(read.kind!=='composite')throw Error('Carnet Dent identifié');return read.session;}
test('A4 production independent adventure resumes known northern atlas during unknown southern crossing, no new checkpoint',async({browser},info)=>{
 test.setTimeout(180000);
 const q=await makeTrialBorrowClochesRepo(),original=structuredClone(q.row);q.close();
 // Actual native paid/sealed expedition copy admission, using only the Node
 // mechanical DB fixture. Browser will requalify and mount the sealed result.
 const db=new PairBoundary();db.putFixture(historicalDb,[original]);const {dentRepo,massifRepo}=repos(db);
 const i=createIdentifiedDentCopyAdmission(dentRepo,massifRepo,db.factory,()=>({}),5000);expect(i).toBeTruthy();
 const offer=(await i!.offer({kind:'legacy',row:original})).find(x=>x.selected==='backup');expect(offer).toBeTruthy();
 const copied=await i!.copy(offer!,true,()=>true);expect(copied.kind).toBe('committed');if(copied.kind!=='committed')throw Error('Copie native');
 // The product permits copy of the active Dent return in the historical backup,
 // not the dormant excursion in its primary. Reproduce the remaining actual route
 // after that admitted copy; never manufacture a copy of the refused primary.
 const parsed=parseIdentityEnvelope(copied.row.primary,'dent');expect(parsed.kind).toBe('identified');if(parsed.kind!=='identified')throw Error('Identité native');
 expect(parsed.payload).toBe(original.backup);expect(parsed.identity.parent?.evidence).toEqual(await proofOfSealed(original,'backup'));
 const route=native(copied.row.primary),core=route.cloches,dock=core.world.chart.docks.shoal,bypass=dock.berth.x-12;
 expect(interactNativeDent(route).ok).toBe(true);expect(interactClochesSession(core).ok).toBe(true);
 for(const target of [{x:bypass,z:dock.berth.z},{x:bypass,z:40},{x:110,z:40},{x:110,z:46}]){
  let reached=false;for(let k=0;k<22000;k++){const pose=poseClochesSession(core),dx=target.x-pose.x,dz=target.z-pose.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(pose.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-pose.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(route,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}expect(reached).toBe(true);
 }
 expect(clochesPassageDisponible(core)).toBe(true);expect(interactClochesSession(core).ok).toBe(true);
 const revised=await prepareIdentifiedDentRevision(copied.row,saveIdentifiedExpedition(route),'production');expect(revised?.unchanged).toBe(false);if(!revised)throw Error('Révision native');
 const initial=revised.row;expect((await readIdentifiedDentPair(initial,'production')).kind).toBe('stable');
 const first=native(initial.primary);expect(first.dent?.seen).toBe(true);expect(first.cloches.seen).toBeUndefined();expect(first.cloches.excursion?.nav.mode).toBe('sailing');
 const historical=makeTrialOrdinaryGate(),c=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 const observe=(name:string,id:string)=>p.evaluate(async({name,id})=>new Promise<any>((resolve,reject)=>{
  const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('carnets','readonly').objectStore('carnets').get(id);r.onerror=()=>{db.close();reject(r.error);};r.onsuccess=()=>{db.close();resolve(r.result??null);};};
 }),{name,id});
 try{
  await p.goto('/');
  await p.evaluate(async({key,historical,rows})=>{
   localStorage.setItem(key,historical);localStorage.setItem(key+'-backup',historical);
   for(const {name,row} of rows)await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const o=q.result.createObjectStore('carnets',{keyPath:'id'});o.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(row);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};});
  },{key,historical,rows:[{name:historicalDb,row:original},{name:dentName,row:initial}]});
  await p.goto('/');await p.locator('#switch-carnet-mode').click();await expect(p).toHaveURL(/\?carnets=independants$/);
  const resume=p.locator('#continue');await expect(resume).toHaveText('Reprendre en mer',{timeout:45000});await expect(resume).toBeEnabled();await resume.click();
  await expect(p.locator('#hud')).toBeVisible();await expect(p.locator('#alpine-overlay')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-geste-cloches','ramer');await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:45000});
  const button=p.locator('#map-open');await expect(button).toBeEnabled({timeout:15000});
  const now=new Date();await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await p.waitForTimeout(500);const beforeMap=await observe(dentName,initial.id);await p.waitForTimeout(500);expect(await observe(dentName,initial.id)).toEqual(beforeMap);
  await button.click();const panel=p.locator('#map-panel'),svg=p.locator('#map-svg'),hint=p.locator('#map-exploration-hint');
  await expect(panel).toBeVisible();await expect(svg).toHaveAttribute('data-view','archipelago');await expect(hint).toContainText(/Dent Blanche.*nord du Goulet/);await expect(hint).not.toContainText(/Cloches|Fours/);
  await expect(svg.locator('[data-island=cloches]')).toHaveCount(0);await expect(svg.locator('[data-repere=joueur]')).toHaveCount(0);await expect(p.locator('#map-cloches-cap')).toBeHidden();
  await p.screenshot({path:info.outputPath('atlas-independant-nord-connu.png')});
  await p.waitForTimeout(500);const after=await observe(dentName,initial.id);expect(after).toEqual(beforeMap);expect((await readIdentifiedDentPair(after,'production')).kind).toBe('stable');
  const same=native(after.primary);expect(same.dent?.seen).toBe(true);expect(same.cloches.seen).toBeUndefined();expect(same.cloches.excursion?.nav.mode).toBe('sailing');expect(same.cloches.world.bag).toEqual(first.cloches.world.bag);
  expect(await observe(historicalDb,original.id)).toEqual(original);expect(await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([historical,historical]);
  await p.locator('#map-close').click();await expect(panel).toBeHidden();expect(errors).toEqual([]);
 }finally{await c.close();}
});
