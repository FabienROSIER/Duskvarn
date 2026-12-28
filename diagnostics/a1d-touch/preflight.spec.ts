import {test,expect,type Page} from '@playwright/test';
import {actualRepairRamp} from '../../tests/identified-massif-repair-fixture.ts';
import {actualCampPlacementReplat} from '../../tests/identified-massif-camp-placement-fixture.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
import {returnedPair} from './fixture.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
const MASSIF='duskvarn-identity-massif-v1',DENT='duskvarn-identity-dent-v1';
const button=(page:Page,action:string)=>page.locator('#alpine-overlay button[data-alpine-action="'+action+'"]');
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function realCheckpoint(kind:'repair'|'camp'){
 const f=kind==='repair'?await actualRepairRamp():await actualCampPlacementReplat();
 try{const closed=await f.m.close();if(closed.kind!=='closed')throw Error('genuine native final close');const row=f.db.names.get(MASSIF)!.rows[0],parent=f.db.names.get(DENT)!.rows[0];if(!sameIdentifiedPair(row,closed.row))throw Error('native durable row');return {row,parent};}finally{await f.close();}
}
async function resume(page:Page,kind:'repair'|'camp'){
 // A real native recorded sea start traverses the actual Massif route,
 // gathers resources and closes its real native owner before browser import.
 // No manufactured stock, player coordinates or state patches are used.
 const rows=await realCheckpoint(kind);
 await page.goto('/');await expect(page.locator('#intro')).toBeVisible();
 await page.evaluate(async({rows,DENT,MASSIF})=>{for(const [name,row] of [[DENT,rows.parent],[MASSIF,rows.row]] as const)await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{rows,DENT,MASSIF});
 await page.reload();await expect(page.locator('#intro')).toBeVisible();await page.locator('#manage-saves').click();await expect(page.locator('#carnets')).toBeVisible();const card=page.locator('#carnets .adventure-card[data-adventure-id]').filter({has:page.getByRole('button',{name:'Reprendre au Massif',exact:true})});const resume=card.getByRole('button',{name:'Reprendre au Massif',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:45000});await expect(button(page,'pause')).toBeEnabled({timeout:45000});return rows;
}
function native(row:any){const r=readIdentifiedMassifChantierSave(row.primary);expect(r.kind).toBe('composite');if(r.kind!=='composite')throw Error('durable native row refused');return r.session;}
async function finalRevision(page:Page,n:number){await expect.poll(async()=>{const rows=await physical(page,MASSIF);return rows[0]?.revision;},{timeout:45000}).toBe(n);await expect(button(page,'pause')).toBeEnabled({timeout:45000});return (await physical(page,MASSIF))[0];}
const pose=async(p:Page)=>JSON.parse((await p.locator('#scene').getAttribute('data-alpine-pose'))!);
const distance=(a:any,b:any)=>Math.hypot(a.x-b.x,a.z-b.z);
async function frames(p:Page,n=10){await p.evaluate(async n=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame);},n);}
async function stable(p:Page){await frames(p,4);const a=await pose(p);await frames(p,12);expect(distance(a,await pose(p))).toBeLessThan(.001);}
test('actual Massif land touch analog, rotation cancels held pointer, four-button preference and pause/journal',async({browser})=>{
 const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();
 try{const start=await resume(p,'camp');const stick=p.locator('.alpine-stick');await expect(stick).toBeVisible();expect((await pose(p)).atSea).toBe(false);
 const cdp=await c.newCDPSession(p);
 const touch=async(target:any,dx=0,dy=0)=>{const b=await target.boundingBox();expect(b).toBeTruthy();const x=b.x+b.width/2,y=b.y+b.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});if(dx||dy)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});};
 const end=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const a=await pose(p);await touch(stick,25,0);await frames(p,14);expect(distance(a,await pose(p))).toBeGreaterThan(.025);
 await p.setViewportSize({width:844,height:390});await stable(p);await end();await stable(p);
 await button(p,'pause').tap();const pref=button(p,'touch-preference');await expect(pref).toBeVisible();await pref.tap();await expect(pref).toHaveAttribute('aria-pressed','true');await button(p,'pause').tap();
 const up=button(p,'up');await expect(up).toBeVisible();await expect(stick).toBeHidden();const rect=await up.boundingBox();expect(rect!.width).toBeGreaterThanOrEqual(44);expect(rect!.height).toBeGreaterThanOrEqual(44);
 const b=await pose(p);await touch(up);await frames(p,16);await end();expect(distance(b,await pose(p))).toBeGreaterThan(.025);await stable(p);
 await button(p,'field-journal').tap();await expect(p.locator('.alpine-craft[aria-label="Carnet ordinaire"]')).toBeVisible();await stable(p);await button(p,'field-journal-close').tap();await stable(p);
 expect(sameIdentifiedPair((await physical(p,MASSIF))[0],start.row)).toBe(true);expect(sameIdentifiedPair((await physical(p,DENT))[0],start.parent)).toBe(true);
 expect(await p.evaluate(async()=> (await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).length)).toBe(1);
 }finally{await c.close();}
});
test('actual ordinary borrowed owner, keyboard movement and mobile preference and pause reset',async({browser})=>{
 const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();
 try{const rows=await returnedPair('11111111-2222-4333-8444-555555555555');await p.goto('/');await p.evaluate(async({rows,DENT,MASSIF})=>{for(const [name,row] of [[DENT,rows.dent],[MASSIF,rows.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await p.reload();await p.locator('#manage-saves').tap();await expect(p.locator('#carnets')).toBeVisible();const r=p.locator('#carnets .adventure-card[data-adventure-id="11111111-2222-4333-8444-555555555555"]');const resume=r.getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.tap();await expect(p.locator('#intro')).toBeHidden({timeout:45000});await expect(p.locator('#alpine-overlay')).toBeHidden();await expect(p.locator('#joystick')).toBeVisible();
 // The normal borrowed MAIN draws the ordinary scene, not the Alpine-pose attribute;
 // observe actual committed Massif native world after explicit pause/save.
 const nativePosition=async()=>native((await physical(p,MASSIF))[0]).cloches.world.player;
 await p.evaluate(()=>{const log:any[]=[];(window as any).__a1dPauseEvents=log;for(const type of ['touchstart','touchend','pointerdown','pointerup','click'])document.addEventListener(type,e=>{if(e.target instanceof Element&&e.target.closest('#pause'))log.push({type,at:performance.now(),disabled:(document.querySelector('#pause') as HTMLButtonElement).disabled,prevented:e.defaultPrevented});},true);});
 const cdp=await c.newCDPSession(p);
 const heldOwners=()=>p.evaluate(async()=> (await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name));
 const expectedOwners=await heldOwners();expect(expectedOwners).toEqual(['duskvarn-identity:adventure:11111111-2222-4333-8444-555555555555']);
 async function enabledAfterAck(){await expect(p.locator('#pause')).toBeEnabled({timeout:30000});await expect(p.locator('#save')).toBeEnabled({timeout:30000});expect(await heldOwners()).toEqual(expectedOwners);}
 // A real new passive revision, not a sampled enabled attribute immediately
 // before the scheduler's next 4s deadline. No fake clock or click retries.
 async function nextPassiveAck(){const before=(await physical(p,MASSIF))[0];await expect.poll(async()=>(await physical(p,MASSIF))[0].revision,{timeout:30000}).toBeGreaterThan(before.revision);await enabledAfterAck();}
 async function pauseSave(afterAck=false){if(!afterAck)await nextPassiveAck();await p.evaluate(()=>{(window as any).__a1dPauseEvents.length=0;});await p.locator('#pause').tap();console.log('actual fresh pause after passive ACK',await p.evaluate(()=> (window as any).__a1dPauseEvents));await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#save')).toBeEnabled({timeout:30000});await p.locator('#save').tap();await expect(p.locator('#pause-feedback')).toHaveText('Carnet Massif sauvegardé.',{timeout:30000});return nativePosition();}

 const resumeOrdinary=async()=>{await p.locator('#resume').tap();await expect(p.locator('#pause-panel')).toBeHidden();await expect(p.locator('#pause')).toBeEnabled({timeout:30000});};
 // Counterexample: a genuine competing read-only IDB transaction keeps the
 // actual passive write waiting, without replacing its writer or inserting
 // stock/positions. Observe the exact current physical row inside this hold.
 await test.step('actual busy pause touch is refused; one passive ACK then fresh pause',async()=>{
  const held=await p.evaluate(async({MASSIF,id})=>new Promise<any>((resolve,reject)=>{const q=indexedDB.open(MASSIF);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readonly'),store=tx.objectStore('carnets');let released=false,first=true;const done=new Promise<void>((res,rej)=>{tx.oncomplete=()=>{db.close();res()};tx.onabort=()=>{db.close();rej(tx.error)};});(window as any).__releasePauseReadHold=()=>{released=true;return done;};const read=()=>{const r=store.get(id);r.onerror=()=>reject(r.error);r.onsuccess=()=>{(window as any).__pauseReadHeldRow=r.result;if(first){first=false;resolve(r.result);}if(!released)read();};};read();};}),{MASSIF,id:rows.massif.id});
  try{
   await expect(p.locator('#pause')).toBeDisabled({timeout:30000});await expect(p.locator('#save')).toBeDisabled();await expect(p.locator('#pause-panel')).toBeHidden();
   const box=await p.locator('#pause').boundingBox();expect(box).toBeTruthy();const x=box!.x+box!.width/2,y=box!.y+box!.height/2;
   // Physical touch on the disabled existing target; no forced dispatch to a
   // product listener and no replay. Product's owner barrier must reject it.
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await expect(p.locator('#pause-panel')).toBeHidden();await expect(p.locator('#pause')).toBeDisabled();
   expect(sameIdentifiedPair(await p.evaluate(()=>(window as any).__pauseReadHeldRow),held)).toBe(true);
   expect(await heldOwners()).toEqual(expectedOwners);expect(sameIdentifiedPair((await physical(p,DENT))[0],rows.dent)).toBe(true);
   console.log('busy physical pause touch refused, row/owner unchanged',held.revision);
  }finally{await p.evaluate(()=>(window as any).__releasePauseReadHold());}
  await expect.poll(async()=>(await physical(p,MASSIF))[0].revision,{timeout:30000}).toBe(held.revision+1);
  await enabledAfterAck();console.log('real passive ACK after released competing read',held.revision+1);
  await pauseSave(true);await resumeOrdinary();
 });
 const a=await nativePosition();let b=a;
 for(const k of ['d','s','a','w']){await expect(p.locator('#pause')).toBeEnabled();await p.keyboard.down(k);await frames(p,25);await p.keyboard.up(k);b=await pauseSave();console.log('native ordinary keyboard '+k,distance(a,b));if(distance(a,b)>.025)break;await resumeOrdinary();}
 expect(distance(a,b)).toBeGreaterThan(.025);
 await p.locator('#touch-preference').tap();await expect(p.locator('#touch-preference')).toHaveAttribute('aria-pressed','true');await resumeOrdinary();await expect(p.locator('#joystick')).toBeHidden();
 let rotated=b;
 for(const direction of ['left','up','right','down']){const dir=p.locator('#ordinary-touch-group [data-direction='+direction+']');await expect(dir).toBeVisible();const box=(await dir.boundingBox())!;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await frames(p,24);await p.setViewportSize({width:844,height:390});await frames(p,10);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});rotated=await pauseSave();console.log('native ordinary touch '+direction,distance(b,rotated));if(distance(b,rotated)>.025)break;await p.setViewportSize({width:390,height:844});await resumeOrdinary();}
 expect(distance(b,rotated)).toBeGreaterThan(.025);
 await resumeOrdinary();await frames(p,24);const still=await pauseSave();expect(distance(rotated,still)).toBeLessThan(.001);expect(sameIdentifiedPair((await physical(p,DENT))[0],rows.dent)).toBe(true);
 expect(await p.evaluate(async()=> (await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).length)).toBe(1);
 }finally{await c.close();}
});
test('actual handoff at sea retires ordinary held touch; fresh Alpine input and same adventure',async({browser})=>{
 const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();
 try{const rows=await returnedPair('11111111-2222-4333-8444-555555555555','dent-passage');await p.goto('/');await p.evaluate(async({rows,DENT,MASSIF})=>{for(const [name,row] of [[DENT,rows.dent],[MASSIF,rows.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await p.reload();await p.locator('#manage-saves').tap();await expect(p.locator('#carnets')).toBeVisible();const r=p.locator('#carnets .adventure-card[data-adventure-id="11111111-2222-4333-8444-555555555555"]');const resume=r.getByRole('button',{name:'Reprendre en mer',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.tap();await expect(p.locator('#intro')).toBeHidden({timeout:45000});await expect(p.locator('#gather')).toHaveAccessibleName('Vers la Dent Blanche',{timeout:30000});
 const stick=p.locator('#joystick'),box=(await stick.boundingBox())!,cdp=await c.newCDPSession(p),x=box.x+box.width/2,y=box.y+box.height/2;
 await p.evaluate(()=>{const j=document.querySelector('#joystick')!;j.addEventListener('gotpointercapture',(e)=>j.setAttribute('data-test-pointer',String((e as PointerEvent).pointerId)));});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+1,y}]});await expect(stick).toHaveAttribute('data-test-pointer',/^[0-9]+$/);expect(await stick.evaluate(j=>j.hasPointerCapture(Number(j.getAttribute('data-test-pointer'))))).toBe(true); // near centre, no steering
 await p.keyboard.press('e');await expect(p.locator('#alpine-overlay')).toBeVisible({timeout:45000});await expect(button(p,'pause')).toBeEnabled({timeout:45000});expect((await pose(p)).atSea).toBe(true);await expect.poll(()=>stick.evaluate(j=>j.hasPointerCapture(Number(j.getAttribute('data-test-pointer'))))).toBe(false);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const before=await pose(p),alpine=p.locator('.alpine-stick'),b=(await alpine.boundingBox())!,ax=b.x+b.width/2,ay=b.y+b.height/2;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:ax,y:ay}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:ax,y:ay-27}]});await frames(p,25);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});expect(distance(before,await pose(p))).toBeGreaterThan(.025);
 await button(p,'pause').tap();await stable(p);expect(sameIdentifiedPair((await physical(p,DENT))[0],rows.dent)).toBe(true);expect((await physical(p,MASSIF))[0].revision).toBe(rows.massif.revision+1);expect(await p.evaluate(async()=> (await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).length)).toBe(1);
 }finally{await c.close();}
});
test('actual desktop Massif keyboard held across pause and resize requires fresh press',async({browser})=>{
 const c=await browser.newContext({viewport:{width:1280,height:720}});const p=await c.newPage();
 try{const start=await resume(p,'camp');const a=await pose(p);await p.keyboard.down('d');await frames(p,18);expect(distance(a,await pose(p))).toBeGreaterThan(.025);
 await p.keyboard.press('Escape');await expect(button(p,'pause')).toHaveText('Reprendre');await stable(p);await p.setViewportSize({width:1280,height:600});await p.keyboard.press('Escape');await stable(p);await p.keyboard.up('d');await stable(p);
 const b=await pose(p);await p.keyboard.down('d');await frames(p,14);await p.keyboard.up('d');expect(distance(b,await pose(p))).toBeGreaterThan(.025);await stable(p);expect(sameIdentifiedPair((await physical(p,MASSIF))[0],start.row)).toBe(true);expect(sameIdentifiedPair((await physical(p,DENT))[0],start.parent)).toBe(true);
 }finally{await c.close();}
});
