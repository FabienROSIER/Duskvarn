import {test,expect,type Page} from '@playwright/test';
import {returnedPair} from './fixture.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
const A='11111111-2222-4333-8444-555555555555',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function seed(page:Page,rows:any){await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await page.evaluate(async({rows,DENT,MASSIF})=>{for(const[name,row]of[[DENT,rows.dent],[MASSIF,rows.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await page.reload();await expect(page.locator('#intro')).toBeVisible();}
const row=(p:Page)=>p.locator('#carnets article[data-adventure-id="'+A+'"]');
async function borrowed(p:Page,land=true){await p.locator('#manage-saves').click();await expect(row(p).getByRole('button',{name:land?'Reprendre au Goulet':'Reprendre en mer',exact:true})).toBeEnabled({timeout:45000});await row(p).getByRole('button',{name:land?'Reprendre au Goulet':'Reprendre en mer',exact:true}).click();await expect(p.locator('#carnets')).toBeHidden({timeout:60000});
 await expect(p.locator('#intro')).toBeHidden({timeout:60000});await expect(p.locator('#alpine-overlay')).toBeHidden();await expect(p.locator('#gather')).toBeVisible();if(land){await expect(p.locator('#craft')).toBeVisible();await expect(p.locator('#build')).toBeVisible();}else{await expect(p.locator('#craft')).toBeHidden();await expect(p.locator('#build')).toBeHidden();}await expect(p.locator('body')).toHaveClass(/in-game/);expect(await p.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);}
const decode=(r:any)=>{const n=readIdentifiedMassifChantierSave(r.primary);expect(n.kind).toBe('composite');if(n.kind!=='composite')throw Error('decode');return n.session.cloches.world;};
for(const mobile of [false,true])test('actual compiled normal HUD borrow, gathering, crafting, building and save/reopen '+(mobile?'mobile':'PC'),async({browser})=>{
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
 if(mobile)await context.addInitScript(()=>{
  (window as any).__gatherStarts=[];
  window.addEventListener('touchstart',e=>{const b=e.target instanceof Element?e.target.closest<HTMLButtonElement>('#gather'):null;if(b)(window as any).__gatherStarts.push({trusted:e.isTrusted,primary:b.classList.contains('primary'),gatherDisabled:b.disabled,saveDisabled:(document.getElementById('save') as HTMLButtonElement|null)?.disabled});},{capture:true,passive:true});
 });
 const page=await context.newPage();const rows=await returnedPair(A);console.log('real native recorded return steps',rows.steps);
 try{await seed(page,rows);await borrowed(page);expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);
 await page.evaluate(()=>{const s=Storage.prototype,g=s.getItem,set=s.setItem,remove=s.removeItem;const slots=(k:string)=>/^duskvarn-(?:identity-)?(?:j6-lab-)?v[12]-[123](?:-backup)?$/.test(k);(window as any).__slotCalls=[];s.getItem=function(k){if(slots(k))(window as any).__slotCalls.push('read:'+k);return g.call(this,k);};s.setItem=function(k,v){if(slots(k))(window as any).__slotCalls.push('write:'+k);return set.call(this,k,v);};s.removeItem=function(k){if(slots(k))(window as any).__slotCalls.push('remove:'+k);return remove.call(this,k);};});
 const mobileGather=mobile?await context.newCDPSession(page):null;
 const gatherButton=page.locator('#gather');const gatherBox=mobile?await gatherButton.boundingBox():null;
 if(mobile){if(!gatherBox)throw Error('real native gather hit region');const prior=(await physical(page,MASSIF))[0].revision;
  // Synchronize to an actual passive commit + owner ACK before the first
  // trusted gesture. Do not retry a refused/missed tap or weaken payment.
  await expect.poll(async()=>(await physical(page,MASSIF))[0].revision,{timeout:45000}).toBeGreaterThan(prior);
  await expect(page.locator('#save')).toBeEnabled({timeout:30000});await expect(gatherButton).toHaveClass(/primary/,{timeout:30000});
 }
 const click=async(sel:string)=>{await expect(page.locator('#save')).toBeEnabled({timeout:30000});const b=page.locator(sel);
  if(mobile&&sel==='#gather'){
   if(!mobileGather||!gatherBox)throw Error('real mobile gather');
   const x=gatherBox.x+gatherBox.width/2,y=gatherBox.y+gatherBox.height/2;
   await expect(b).toHaveClass(/primary/,{timeout:30000});await expect(b).toBeEnabled();
   const hit=await page.evaluate(({x,y})=>{const b=document.getElementById('gather') as HTMLButtonElement;return {target:b.contains(document.elementFromPoint(x,y)),starts:(window as any).__gatherStarts.length};},{x,y});
   expect(hit.target).toBe(true);
   await mobileGather.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await mobileGather.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   const starts=await page.evaluate(()=>((window as any).__gatherStarts).slice());expect(starts.length).toBe(hit.starts+1);expect(starts.at(-1)).toEqual({trusted:true,primary:true,gatherDisabled:false,saveDisabled:false});
  }else if(mobile)await b.tap();else await b.click();
 };
 await click('#gather');await expect(page.locator('#inventory')).toContainText('Pierre 4');await expect.poll(async()=>decode((await physical(page,MASSIF))[0]).bag.pierre,{timeout:30000}).toBe(4);
 await click('#gather');await expect(page.locator('#inventory')).toContainText('Pierre 5');await expect.poll(async()=>decode((await physical(page,MASSIF))[0]).bag.pierre,{timeout:30000}).toBe(5);
 await click('#craft');await expect(page.locator('[data-recipe="axe"]')).toBeEnabled();await click('[data-recipe="axe"]');await expect(page.locator('[data-recipe="axe"]')).toContainText('Équipé',{timeout:30000});await expect.poll(async()=>decode((await physical(page,MASSIF))[0]).axe,{timeout:30000}).toBe(true);await click('#close-book');await expect(page.locator('#workshop')).toBeHidden();
 await click('#build');await expect(page.locator('#build-panel')).toBeVisible();await click('[data-build="feu"]');await click('#rotate');
 const status=page.locator('#build-placement-status');
 // The initial front of the survivor faces a basalt bank; use real mouse aim
 // / touch selection over visible ground, exactly as the game's normal builder.
 for(const yr of [.46,.40,.52,.34,.58,.28,.64]){if(await status.getAttribute('data-valid')==='true')break;for(const xr of [.50,.42,.58,.34,.66,.26,.74]){if(await status.getAttribute('data-valid')==='true')break;const {width,height}=page.viewportSize()!,x=Math.round(width*xr),y=Math.round(height*yr);if(!await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName==='CANVAS',{x,y}))continue;await expect(page.locator('#save')).toBeEnabled({timeout:30000});if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.move(x,y);await page.waitForTimeout(90);}}
 console.log('real builder placement',await status.textContent());await expect(status).toHaveAttribute('data-valid','true',{timeout:15000});await expect(page.locator('#place')).toBeEnabled();await click('#place');
 await expect.poll(async()=>decode((await physical(page,MASSIF))[0]).buildings.some(b=>b.kind==='feu'),{timeout:30000}).toBe(true);await expect(page.locator('#build-panel')).toBeHidden();
 const before=decode((await physical(page,MASSIF))[0]);
 let moved=false;
 for(const direction of [0,1,2,3]){
  // Physical commit may precede the owner ACK. Wait the real normal control
  // unlock before dispatching movement, and walk around obstacles if needed.
  await expect(page.locator('#save')).toBeEnabled({timeout:30000});await expect(page.locator('#pause')).toBeEnabled({timeout:30000});
  if(mobile){const box=(await page.locator('#joystick').boundingBox())!,cx=box.x+box.width/2,cy=box.y+box.height/2,cdp=await context.newCDPSession(page),dx=[25,0,-25,0][direction],dy=[0,25,0,-25][direction];await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+dx,y:cy+dy}]});await page.waitForTimeout(800);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{const key=['d','s','a','w'][direction];await page.keyboard.down(key);await page.waitForTimeout(1100);await page.keyboard.up(key);}
  await click('#pause');await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#save')).toBeEnabled({timeout:30000});await click('#save');await expect(page.locator('#pause-feedback')).toHaveText('Carnet Massif sauvegardé.',{timeout:30000});
  const after=decode((await physical(page,MASSIF))[0]);moved=after.t>before.t&&Math.hypot(after.player.x-before.player.x,after.player.z-before.player.z)>.1;
  console.log('actual normal movement',mobile?'touch':'keyboard',direction,{t:after.t-before.t,distance:Math.hypot(after.player.x-before.player.x,after.player.z-before.player.z)});
  if(moved)break;await click('#resume');await expect(page.locator('#pause-panel')).toBeHidden();
 }
 expect(moved).toBe(true);
 await expect(page.locator('#export')).toBeEnabled({timeout:30000});const dl=page.waitForEvent('download');await click('#export');expect((await dl).suggestedFilename()).toContain('massif');
 expect(await page.evaluate(()=>(window as any).__slotCalls)).toEqual([]);
 await click('#return-title');await expect(page.locator('#intro')).toBeVisible({timeout:45000});expect((await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')))).length).toBe(0);
 const saved=(await physical(page,MASSIF))[0],w=decode(saved);expect(saved.id).toBe(rows.massif.id);expect(w.axe).toBe(true);expect(w.buildings.some(b=>b.kind==='feu')).toBe(true);expect(w.bag).toMatchObject({bois:0,pierre:0,fibre:0});expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);
 await page.reload();await expect(page.locator('#intro')).toBeVisible();await borrowed(page);await click('#pause');await expect(page.locator('#return-title')).toBeEnabled({timeout:30000});await click('#return-title');await expect(page.locator('#intro')).toBeVisible({timeout:45000});expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);expect(decode((await physical(page,MASSIF))[0]).axe).toBe(true);
 }finally{await context.close();}
});

for(const mobile of [false,true])test('actual native retained return from normal HUD to Dent and live Goulet handoff '+(mobile?'mobile':'PC'),async({browser})=>{
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
 const page=await context.newPage();
 try{
  const atGate=await returnedPair(A,'dent-passage');await seed(page,atGate);await borrowed(page,false);
  await expect(page.locator('#gather')).toHaveAccessibleName('Vers la Dent Blanche',{timeout:30000});
  if(mobile)await page.locator('#gather').tap();else await page.locator('#gather').click();
  await expect(page.locator('#alpine-overlay')).toBeVisible({timeout:30000});
  await expect.poll(async()=>{const r=(await physical(page,MASSIF))[0];const n=readIdentifiedMassifChantierSave(r.primary);return n.kind==='composite'&&!!n.session.dent?.trip&&r.id===atGate.massif.id&&r.revision===atGate.massif.revision+1;},{timeout:30000}).toBe(true);
  await expect(page.locator('[data-alpine-action="pause"]')).toBeEnabled({timeout:45000});
  expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);
  expect(sameIdentifiedPair((await physical(page,DENT))[0],atGate.dent)).toBe(true);
  await page.locator('[data-alpine-action="quit"]').click();await expect(page.locator('#intro')).toBeVisible({timeout:45000});
 }finally{await context.close();}
 const live=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile});
 const p=await live.newPage();
 try{
  const before=await returnedPair(A,'approaching-goulet');await seed(p,before);await p.locator('#manage-saves').click();
  await expect(row(p).getByRole('button',{name:'Reprendre en mer',exact:true})).toBeEnabled({timeout:45000});await row(p).getByRole('button',{name:'Reprendre en mer',exact:true}).click();await expect(p.locator('#carnets')).toBeHidden({timeout:60000});
  await expect(p.getByRole('button',{name:'Retour au Goulet',exact:true})).toBeEnabled({timeout:45000});
  if(mobile)await p.getByRole('button',{name:'Retour au Goulet',exact:true}).tap();else await p.getByRole('button',{name:'Retour au Goulet',exact:true}).click();
  await expect(p.locator('#alpine-overlay')).toBeHidden({timeout:45000});await expect(p.locator('#gather')).toBeVisible();
  expect(await p.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);
  const after=(await physical(p,MASSIF))[0];expect(after.id).toBe(before.massif.id);expect(after.revision).toBe(before.massif.revision+1);expect(sameIdentifiedPair((await physical(p,DENT))[0],before.dent)).toBe(true);
  const dec=readIdentifiedMassifChantierSave(after.primary);expect(dec.kind).toBe('composite');if(dec.kind!=='composite')throw Error('real return');expect(dec.session.dent?.trip).toBeUndefined();expect(dec.session.cloches.world.region).toBe('shoal');
 }finally{await live.close();}
});

test('actual normal UI lost Massif save ACK freezes and offers recovery without false success',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true});
 const page=await context.newPage();const rows=await returnedPair(A);
 try{
  await seed(page,rows);await borrowed(page);
  await page.evaluate((name)=>{const tx=IDBDatabase.prototype.transaction,save=Storage.prototype.setItem;let seen=false;(window as any).__lost={physical:0,writes:0};IDBDatabase.prototype.transaction=function(names,mode,options){const t=tx.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'&&!seen){seen=true;t.addEventListener('complete',()=>((window as any).__lost.physical++),{once:true});Object.defineProperty(t,'oncomplete',{configurable:true,get:()=>null,set:()=>{}});}return t;};Storage.prototype.setItem=function(k,v){if(/^duskvarn-(?:identity-)?(?:j6-lab-)?v[12]-[123](?:-backup)?$/.test(k))(window as any).__lost.writes++;return save.call(this,k,v);};},MASSIF);
  await page.locator('#gather').click();
  await expect(page.locator('#save-conflict')).toBeVisible({timeout:45000});await expect(page.locator('#save')).toBeDisabled();await expect(page.locator('#pause-feedback')).toHaveText('Sauvegarde non confirmée · carnet Massif conservé.');
  const after=(await physical(page,MASSIF))[0];expect(after.revision).toBe(rows.massif.revision+1);expect(after.backup).toBe(rows.massif.primary);expect(decode(after).bag.pierre).toBe(4);expect(await page.evaluate(()=>(window as any).__lost)).toEqual({physical:1,writes:0});
  await page.locator('#return-title').click();await expect(page.locator('#return-title')).toContainText('Confirmer');await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible({timeout:45000});expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);
 }finally{await context.close();}
});
