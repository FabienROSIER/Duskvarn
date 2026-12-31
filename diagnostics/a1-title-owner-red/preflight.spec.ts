import {test,expect,type Page} from '@playwright/test';
import {returnedPair} from './fixture.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
const A='11111111-2222-4333-8444-555555555555',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function seed(page:Page,rows:any|any[]){await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await page.evaluate(async({rows,DENT,MASSIF})=>{for(const pair of (Array.isArray(rows)?rows:[rows]))for(const[name,row]of[[DENT,pair.dent],[MASSIF,pair.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await page.reload();await expect(page.locator('#intro')).toBeVisible();}

for(const viewport of [{width:320,height:480},{width:844,height:390}])test('A1A/B empty title has no floating panel and both imports in one manager '+viewport.width,async({browser},info)=>{
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true});
 const page=await context.newPage();
 try{
  await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#alpine-overlay')).toBeAttached({timeout:30000});
  await expect(page.locator('#start')).toBeVisible();await expect(page.locator('#start')).toHaveText('Nouvelle partie');
  expect(await page.locator('#intro .entry-actions .primary:visible').count()).toBe(1);
  const floating=await page.locator('#alpine-resume').isVisible();
  await page.screenshot({path:info.outputPath('empty-title-320x480.png')});
  await page.locator('#manage-saves').click();
  await expect(page.locator('#carnets')).toBeVisible();await expect(page.locator('#carnet-list [data-namespace="identified"]')).toHaveCount(3,{timeout:30000});
  const ordinaryImport=await page.locator('#carnets #carnet-import').count()===1,alpineImport=await page.locator('#carnets #alpine-import-pair').count()===1;
  await page.screenshot({path:info.outputPath('empty-manager-320x480.png')});
  console.log('actual blank title/manager',JSON.stringify({floating,ordinaryImport,alpineImport}));
  expect({floating,ordinaryImport,alpineImport}).toEqual({floating:false,ordinaryImport:true,alpineImport:true});
 }finally{await context.close();}
});

for(const mobile of [false,true])test('A1A/B genuine Massif row returned to Goulet advertises actual location before manager resume '+(mobile?'mobile':'PC'),async({browser},info)=>{
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
 const page=await context.newPage();
 try{
  const rows=await returnedPair(A);await seed(page,rows);
  await expect(page.locator('#continue')).toBeVisible({timeout:45000});await expect(page.locator('#continue')).toHaveText('Reprendre au Goulet');
  await page.locator('#manage-saves').click();await expect(page.locator('#carnets')).toBeVisible();const card=page.locator('[data-adventure-id="'+A+'"] .alpine-row').filter({has:page.getByRole('button',{name:'Reprendre au Goulet',exact:true})});
  const button=card.getByRole('button',{name:'Reprendre au Goulet',exact:true});
  await expect(button).toBeEnabled({timeout:45000});
  const beforeLabel=(await button.textContent())?.trim();
  const detail=card.locator(':scope > details'),summary=detail.locator('summary');
  await expect(card.locator(':scope > span')).toHaveText('Carnet Massif · Goulet noir');
  await expect(detail).not.toHaveAttribute('open','');await expect(summary).toHaveText('Détails du carnet');
  await summary.scrollIntoViewIfNeeded();const size=(await summary.boundingBox())!;expect(size.height).toBeGreaterThanOrEqual(44);expect(size.width).toBeGreaterThanOrEqual(44);
  if(mobile)await summary.tap();else await summary.press('Enter');await expect(detail).toHaveAttribute('open','');await expect(detail).toContainText(rows.massif.id+' · rév. '+rows.massif.revision);
  expect(await page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
  if(mobile)await summary.tap();else await summary.press('Enter');await expect(detail).not.toHaveAttribute('open','');
  expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);
  expect(sameIdentifiedPair((await physical(page,MASSIF))[0],rows.massif)).toBe(true);
  await page.screenshot({path:info.outputPath('qualified-title-prediction.png')});
  if(mobile)await button.tap();else await button.click();
  await expect(page.locator('#carnets')).toBeHidden({timeout:60000});await expect(page.locator('#intro')).toBeHidden({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();await expect(page.locator('#gather')).toBeVisible();await expect(page.locator('#craft')).toBeVisible();await expect(page.locator('#build')).toBeVisible();
  expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);
  const actual=(await physical(page,MASSIF))[0];const decoded=readIdentifiedMassifChantierSave(actual.primary);
  expect(decoded.kind).toBe('composite');if(decoded.kind!=='composite')throw Error('real native row');
  expect(actual.id).toBe(rows.massif.id);expect(decoded.session.dent?.trip).toBeUndefined();expect(decoded.session.massif?.trip).toBeUndefined();expect(decoded.session.cloches.world.region).toBe('shoal');expect(decoded.session.cloches.world.nav.mode).toBe('moored');
  await page.screenshot({path:info.outputPath('actual-native-goulet-normal-hud.png')});
  console.log('actual Massif identity row / native returned region / CTA',JSON.stringify({id:actual.id,region:decoded.session.cloches.world.region,beforeLabel,steps:rows.steps}));
  expect(beforeLabel).toBe('Reprendre au Goulet');
 }finally{await context.close();}
});

const B='99999999-2222-4333-8444-555555555555';
const cardFor=(p:Page,id:string)=>p.locator('#carnets article[data-adventure-id="'+id+'"]');
test('A1B same seed independent adventures group by attested UUID, with no arbitrary title resume or consultation writes',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 const page=await context.newPage();const a=await returnedPair(A),b=await returnedPair(B);
 try{
  await seed(page,[a,b]);await expect(page.locator('#manage-saves')).toHaveClass(/primary/,{timeout:45000});await expect(page.locator('#continue')).toBeHidden();
  const monitor=()=>page.evaluate(()=>{const put=IDBObjectStore.prototype.put,add=IDBObjectStore.prototype.add,write=Storage.prototype.setItem,remove=Storage.prototype.removeItem;(window as any).__writes=[];IDBObjectStore.prototype.put=function(...args:any[]){(window as any).__writes.push('put:'+this.transaction.db.name);return put.apply(this,args);};IDBObjectStore.prototype.add=function(...args:any[]){(window as any).__writes.push('add:'+this.transaction.db.name);return add.apply(this,args);};Storage.prototype.setItem=function(k,v){if(/^duskvarn-(?:identity-)?(?:j6-lab-)?v[12]-[123](?:-backup)?$/.test(k))(window as any).__writes.push('slot:'+k);return write.call(this,k,v);};Storage.prototype.removeItem=function(k){if(/^duskvarn-(?:identity-)?(?:j6-lab-)?v[12]-[123](?:-backup)?$/.test(k))(window as any).__writes.push('remove:'+k);return remove.call(this,k);};});await monitor();
  await page.locator('#manage-saves').click();await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(2,{timeout:45000});
  for(const id of [A,B]){await expect(cardFor(page,id).getByRole('button',{name:'Reprendre au Goulet',exact:true})).toBeEnabled();await cardFor(page,id).getByText('Voir les autres étapes',{exact:true}).click();await expect(cardFor(page,id)).toContainText('Dent Blanche');}
  await page.locator('#close-carnets').click();await expect(page.locator('#carnets')).toBeHidden();await page.locator('#manage-saves').click();await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(2,{timeout:45000});
  expect(await page.evaluate(()=>(window as any).__writes)).toEqual([]);
  const ds=await physical(page,DENT),ms=await physical(page,MASSIF);for(const original of [a,b]){expect(sameIdentifiedPair(ds.find(x=>x.id===original.dent.id),original.dent)).toBe(true);expect(sameIdentifiedPair(ms.find(x=>x.id===original.massif.id),original.massif)).toBe(true);}
 }finally{await context.close();}
});

test('A1B independent Dent copy confirmation reserves title gesture and does not activate or switch ordinary slot',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 const page=await context.newPage();const original=await returnedPair(A);
 try{
  await seed(page,original);await page.locator('#manage-saves').click();await expect(cardFor(page,A)).toBeVisible({timeout:45000});
  await cardFor(page,A).getByText('Voir les autres étapes',{exact:true}).click();
  const dent=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent Blanche'});const copy=dent.getByRole('button',{name:'Copier la version principale',exact:true});
  await expect(copy).toBeEnabled({timeout:45000});await copy.click();await expect(page.getByRole('button',{name:'Confirmer la copie indépendante',exact:true})).toBeEnabled();
  const source=page.locator('#identified-copy-detail'),summary=source.locator('summary');
  await expect(page.locator('#alpine-file-status')).toHaveText('Créer une aventure indépendante depuis la version principale de « Dent Blanche · Étape précédente » ? L’original et ses suites resteront intacts. Reprise distincte depuis le titre.');
  await expect(source).toBeVisible();await expect(source).not.toHaveAttribute('open','');await expect(summary).toHaveText('Détails du carnet à copier');
  const exactBefore=await physical(page,DENT),massifBefore=await physical(page,MASSIF);
  const reachable=async()=>{await summary.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest'}));await expect.poll(()=>summary.evaluate(e=>new Promise(resolve=>{const io=new IntersectionObserver(([entry])=>{io.disconnect();const r=e.getBoundingClientRect(),points=[[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2],[r.x+r.width/2,r.y+r.height/2]];resolve({ratio:entry.intersectionRatio,hit:points.every(([x,y])=>e.contains(document.elementFromPoint(x,y))),width:r.width>=44,height:r.height>=44});},{threshold:[0,1]});io.observe(e);}))).toEqual({ratio:1,hit:true,width:true,height:true});};
  await reachable();await summary.click();await reachable();await expect(source).toHaveAttribute('open','');await expect(source.locator('p')).toHaveText('Dent Blanche · '+original.dent.id+' · rév. '+original.dent.revision+' · Suite au Massif');
  expect(await physical(page,DENT)).toEqual(exactBefore);expect(await physical(page,MASSIF)).toEqual(massifBefore);await summary.click();await expect(source).not.toHaveAttribute('open','');


  await expect(page.locator('#carnets [data-status="free"] button').first()).toBeDisabled();expect((await physical(page,DENT)).length).toBe(1);
  await page.getByRole('button',{name:'Annuler la copie',exact:true}).click();await expect(page.locator('#carnets [data-status="free"] button').first()).toBeEnabled();expect((await physical(page,DENT)).length).toBe(1);
  await copy.click();await page.getByRole('button',{name:'Confirmer la copie indépendante',exact:true}).click();
  await expect.poll(async()=>(await physical(page,DENT)).length,{timeout:45000}).toBe(2);await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(2,{timeout:45000});await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#alpine-overlay')).toBeHidden();
  const ds=await physical(page,DENT);expect(sameIdentifiedPair(ds.find(x=>x.id===original.dent.id),original.dent)).toBe(true);expect(sameIdentifiedPair((await physical(page,MASSIF))[0],original.massif)).toBe(true);
  expect(await page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
 }finally{await context.close();}
});

test('A1B close manager during genuine pending Massif resume retires only that stale admission, then explicit resume works',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:720}});const page=await context.newPage();const original=await returnedPair(A);
 try{
  await seed(page,original);await page.locator('#manage-saves').click();await expect(cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true})).toBeEnabled({timeout:45000});
  await page.evaluate((name)=>{const native=IDBFactory.prototype.open;let held=false;(window as any).__a1Hold=false;IDBFactory.prototype.open=function(n:string,v?:number){const req=v===undefined?native.call(this,n):native.call(this,n,v);if(n===name&&!held){held=true;let fn:any;Object.defineProperty(req,'onsuccess',{configurable:true,get:()=>fn,set:x=>{fn=x;}});req.addEventListener('success',e=>{(window as any).__a1Hold=true;(window as any).__a1Release=()=>{IDBFactory.prototype.open=native;fn?.call(req,e);};},{once:true});}return req;};},MASSIF);
  await cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true}).click();
  await expect.poll(async()=>page.evaluate(()=>(window as any).__a1Hold),{timeout:30000}).toBe(true);
  await page.locator('#close-carnets').click();await expect(page.locator('#carnets')).toBeHidden();
  await page.evaluate(()=>(window as any).__a1Release());
  await expect(page.locator('#alpine-overlay')).toBeHidden({timeout:60000});await expect(page.locator('#intro')).toBeVisible();await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length),{timeout:30000}).toBe(0);
  expect(sameIdentifiedPair((await physical(page,DENT))[0],original.dent)).toBe(true);expect(sameIdentifiedPair((await physical(page,MASSIF))[0],original.massif)).toBe(true);
  await page.locator('#manage-saves').click();await expect(cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true})).toBeEnabled({timeout:45000});await cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true}).click();
  await expect(page.locator('#carnets')).toBeHidden({timeout:60000});await expect(page.locator('#intro')).toBeHidden();await expect(page.locator('#gather')).toBeVisible();await expect(page.locator('#alpine-overlay')).toBeHidden();
 }finally{await context.close();}
});

// A production-mode compiled main, not the travel harness: after an actual
// native return from the Massif, take a stone, craft and equip the authored axe,
// pay for a wall, close and resume the same identity without touching archives.
test('identified returned Massif uses actual ordinary gather craft and build with durable same owner',async({browser},info)=>{
 const {readFileSync}=await import('node:fs'),T=await import('three'),{walkingHeight,constructionGround,canPlace}=await import('../../src/world.ts');
 const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:false,isMobile:false,reducedMotion:'reduce'}),page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const original=await returnedPair(A,'reserve-build'),historical=JSON.parse(readFileSync(new URL('../../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'))[0].backup;
 const decode=(raw:string)=>{const r=readIdentifiedMassifChantierSave(raw);expect(r.kind).toBe('composite');if(r.kind!=='composite')throw Error('Massif identity');return r.session;},before=decode(original.massif.primary),w=before.cloches.world;
 const current=async()=>{const all=await physical(page,MASSIF);expect(all).toHaveLength(1);return all[0];};const native=async()=>decode((await current()).primary);
 try{
  await seed(page,original);await page.evaluate(raw=>{localStorage.setItem('duskvarn-v1-1',raw);localStorage.setItem('duskvarn-v1-1-backup',raw);},historical);await page.reload();
  await page.locator('#manage-saves').click();const resume=cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();const scene=page.locator('#scene');
  const gather=page.locator('#gather');await expect(gather).toBeEnabled();await expect(gather).toHaveAccessibleName('Ramasser des pierres');await gather.click();await expect.poll(async()=>(await native()).cloches.world.bag.pierre).toBe(w.bag.pierre+1);const gathered=await native();expect(gathered.cloches.world.shoal.reserve.left).toBe(w.shoal.reserve.left-1);
  await page.locator('#craft').click();await expect(page.locator('#workshop')).toBeVisible();const axe=page.locator('[data-recipe="axe"]');await expect(axe).toBeEnabled();await axe.click();await expect.poll(async()=>(await native()).cloches.world.axe).toBe(true);await page.locator('#close-book').click();await expect(scene).toHaveAttribute('data-axe-version','base');const afterAxe=await native();expect(afterAxe.cloches.world.bag).toEqual({bois:w.bag.bois-2,pierre:w.bag.pierre-1,fibre:w.bag.fibre-1,baies:w.bag.baies});
  await page.locator('#build').click();const wall=page.locator('[data-build="mur"]');await expect(wall).toBeVisible();await wall.click();const snap=page.locator('#snap');if((await snap.textContent())?.includes('Lié'))await snap.click();await expect(snap).toContainText('Libre');await expect(scene).toHaveAttribute('data-mur','blender');
  const owner=afterAxe.cloches.world,p=owner.player,target={x:Math.round(p.x-3),z:Math.round(p.z)};expect(canPlace(owner,'mur',target).ok).toBe(true);
  const a=1280/720,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.93*.5,h=walkingHeight(owner,p.x,p.z),camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);camera.position.set(p.x,h+.39+Math.sin(.96)*62,p.z+Math.cos(.96)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const projected=new T.Vector3(target.x,constructionGround(owner,target.x,target.z),target.z).project(camera),x=(projected.x+1)/2*1280,yCss=(1-projected.y)/2*720;await page.mouse.move(x,yCss);await expect(page.locator('#place')).toBeEnabled();await expect(page.locator('#build-placement-status')).toContainText('Pose possible');expect((await native()).cloches.world.buildings.length).toBe(w.buildings.length);await page.screenshot({path:info.outputPath('identified-wall-preview.png')});
  await page.mouse.click(x,yCss);await expect.poll(async()=>(await native()).cloches.world.buildings.length).toBe(w.buildings.length+1);const built=await native(),b=built.cloches.world.buildings.find(o=>o.kind==='mur');expect(b).toBeTruthy();expect({x:b!.x,z:b!.z}).toEqual(target);expect(built.cloches.world.bag).toEqual({bois:afterAxe.cloches.world.bag.bois-3,pierre:afterAxe.cloches.world.bag.pierre,fibre:afterAxe.cloches.world.bag.fibre-1,baies:afterAxe.cloches.world.bag.baies});expect(built.massifCamp).toEqual(before.massifCamp);expect(built.cloches.world.died).toBe(w.died);
  await page.locator('#pause').click();await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#slots')).toBeDisabled();await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
  await page.locator('#manage-saves').click();await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(scene).toHaveAttribute('data-axe-version','base');const reloaded=await native();expect(reloaded.cloches.world.buildings).toEqual(built.cloches.world.buildings);expect(reloaded.cloches.world.bag).toEqual(built.cloches.world.bag);expect((await current()).id).toBe(original.massif.id);expect((await current()).origin).toBe(original.massif.origin);expect(sameIdentifiedPair((await physical(page,DENT))[0],original.dent)).toBe(true);expect(await page.evaluate(()=>[localStorage.getItem('duskvarn-v1-1'),localStorage.getItem('duskvarn-v1-1-backup')])).toEqual([historical,historical]);expect(errors).toEqual([]);await page.screenshot({path:info.outputPath('identified-wall-resumed.png')});
 }finally{await context.close();}
});

// Deliberately hold only the truthful IDB completion notification for an
// automatic Massif-owner save; the real write is not bypassed or replayed.
// A control which the global input barrier suppresses must not advertise that
// it is enabled. Record one real pointer click on the baseline if it does.
test('identified passive save must not advertise enabled construction liaison while its real input is blocked',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage();
 try{
  await page.addInitScript(name=>{const original=IDBDatabase.prototype.transaction,w=window as any;w._a0HoldArm=false;w._a0Held=false;w._a0SnapEvents=[];window.addEventListener('click',event=>{const el=event.target as Element|null;if(el?.closest('#snap'))setTimeout(()=>w._a0SnapEvents.push({prevented:event.defaultPrevented,pressed:document.querySelector('#snap')?.getAttribute('aria-pressed'),buildDisabled:(document.getElementById('build') as HTMLButtonElement)?.disabled}),0);},true);
   IDBDatabase.prototype.transaction=function(names,mode,options){const tx=original.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'&&w._a0HoldArm){w._a0HoldArm=false;let fn:any;Object.defineProperty(tx,'oncomplete',{configurable:true,get:()=>fn,set:v=>{fn=v;}});tx.addEventListener('complete',event=>{w._a0Held=true;w._a0Release=()=>{IDBDatabase.prototype.transaction=original;fn?.call(tx,event);};},{once:true});}return tx;};},MASSIF);
  const initial=await returnedPair(A,'reserve-build');await seed(page,initial);await page.locator('#manage-saves').click();const resume=cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});
  await page.locator('#build').click();await page.locator('[data-build="mur"]').click();const snap=page.locator('#snap');await expect(snap).toBeVisible();await expect(snap).toHaveText('Lié');await expect(page.locator('#build-family-jump')).toBeEnabled();const placeWasDisabled=await page.locator('#place').isDisabled();
  await page.evaluate(()=>{(window as any)._a0HoldArm=true;});await expect.poll(async()=>page.evaluate(()=>(window as any)._a0Held),{timeout:45000,intervals:[50,100,200]}).toBe(true);
  let busyEvidence:{snapDisabled:boolean;gatherDisabled:boolean;familyDisabled:boolean;rotateDisabled:boolean;events:unknown[];text:string|null};
  try{const before=await page.evaluate(()=>({snapDisabled:(document.getElementById('snap') as HTMLButtonElement).disabled,gatherDisabled:(document.getElementById('gather') as HTMLButtonElement).disabled,familyDisabled:(document.getElementById('build-family-jump') as HTMLSelectElement).disabled,rotateDisabled:(document.getElementById('rotate') as HTMLButtonElement).disabled}));if(!before.snapDisabled){await snap.click({timeout:1500});await expect.poll(async()=>page.evaluate(()=>(window as any)._a0SnapEvents.length),{timeout:1000}).toBe(1);}busyEvidence={...before,events:await page.evaluate(()=>(window as any)._a0SnapEvents),text:await snap.textContent()};console.log('[real-held-save-snap]',JSON.stringify(busyEvidence));}
  finally{await page.evaluate(()=>{(window as any)._a0Release?.();});}
  await expect(page.locator('#save')).toBeEnabled({timeout:15000});await expect(snap).toBeEnabled();await expect(page.locator('#build-family-jump')).toBeEnabled();expect(await page.locator('#place').isDisabled()).toBe(placeWasDisabled);await expect(snap).toHaveText('Lié');await snap.click();await expect(snap).toHaveText('Libre');
  expect(busyEvidence.gatherDisabled).toBe(true);expect(busyEvidence.snapDisabled,'visible liaison must reflect the same genuine save lock').toBe(true);expect(busyEvidence.familyDisabled).toBe(true);expect(busyEvidence.rotateDisabled).toBe(true);expect(busyEvidence.events).toEqual([]);
 }finally{await ctx.close();}
});

// Three occupied ordinary predecessors must not impose an arbitrary cap on
// independent Alpine routes; releasing a predecessor never deletes its suite.
// Seed only sealed, natively progressed fixtures in this isolated browser.
for(const mobile of [false,true])test('identified fourth Dent adventure and ordinary slot reuse preserve all three original suites '+(mobile?'mobile':'PC'),async({browser},info)=>{
 const {parseIdentityEnvelope}=await import('../../src/adventure-identity.ts'),{readIdentifiedCarnetBytes}=await import('../../src/carnets-accueil.ts');
 const C='77777777-2222-4333-8444-555555555555',ids=[A,B,C],source=await Promise.all(ids.map(id=>returnedPair(id,'reserve',true))),ctx=await browser.newContext({viewport:mobile?{width:320,height:480}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();
 const prefix='duskvarn-identity-v1-',legacy='duskvarn-v1-1';const physicalSlots=()=>page.evaluate(({prefix,legacy})=>[...['1','2','3'].flatMap(n=>[localStorage.getItem(prefix+n),localStorage.getItem(prefix+n+'-backup')]),localStorage.getItem(legacy),localStorage.getItem(legacy+'-backup')],{prefix,legacy});
 const originalSlots=source.flatMap(x=>[x.ordinary.raw,x.ordinary.backup]);
 try{
  const {readFileSync}=await import('node:fs'),old=JSON.parse(readFileSync(new URL('../../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'))[0].backup;
  await seed(page,source);await page.evaluate(({source,prefix,legacy,old})=>{source.forEach((v,i)=>{localStorage.setItem(prefix+(i+1),v.ordinary.raw);localStorage.setItem(prefix+(i+1)+'-backup',v.ordinary.backup);});localStorage.setItem(legacy,old);localStorage.setItem(legacy+'-backup',old);},{source,prefix,legacy,old});await page.reload();
  await gesture(page.locator('#manage-saves'));await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(3,{timeout:45000});await expect(page.locator('#carnets [data-status="successor"]')).toHaveCount(3);await expect(page.locator('#carnets [data-status="free"]')).toHaveCount(0);expect(await physicalSlots()).toEqual([...originalSlots,old,old]);
  const openHistory=async()=>{const d=cardFor(page,A).locator(':scope > details');if(await d.getAttribute('open')===null)await gesture(d.locator(':scope > summary'));};await openHistory();
  const dent=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent Blanche'});const copy=dent.getByRole('button',{name:'Copier la version principale',exact:true});await expect(copy).toBeEnabled({timeout:45000});await gesture(copy);await expect(page.getByRole('button',{name:'Confirmer la copie indépendante',exact:true})).toBeEnabled();await gesture(page.getByRole('button',{name:'Confirmer la copie indépendante',exact:true}));
  await expect.poll(async()=>(await physical(page,DENT)).length,{timeout:45000}).toBe(4);await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(4,{timeout:45000});await expect(page.locator('#carnets [data-status="free"]')).toHaveCount(0);
  const fourth=(await physical(page,DENT)).find(x=>!source.some(p=>p.dent.id===x.id));expect(fourth).toBeTruthy();const fourthParsed=parseIdentityEnvelope(fourth.primary,'dent');expect(fourthParsed.kind).toBe('identified');if(fourthParsed.kind!=='identified')throw Error('new Dent');expect(ids).not.toContain(fourthParsed.identity.adventureId);
  const verifyOriginalRoutes=async()=>{const d=await physical(page,DENT),m=await physical(page,MASSIF);expect(d).toHaveLength(4);expect(m).toHaveLength(3);for(const x of source){expect(sameIdentifiedPair(d.find(y=>y.id===x.dent.id),x.dent)).toBe(true);expect(sameIdentifiedPair(m.find(y=>y.id===x.massif.id),x.massif)).toBe(true);}expect(sameIdentifiedPair(d.find(y=>y.id===fourth.id),fourth)).toBe(true);};await verifyOriginalRoutes();expect(await physicalSlots()).toEqual([...originalSlots,old,old]);
  await openHistory();const ordinary=cardFor(page,A).locator('[data-namespace="identified"][data-slot="1"]');const del=ordinary.getByRole('button',{name:'Supprimer',exact:true});await expect(del).toBeEnabled();await gesture(del);await expect(page.getByRole('button',{name:'Confirmer la suppression',exact:true})).toBeVisible();await gesture(page.getByRole('button',{name:'Annuler',exact:true}));await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(4,{timeout:45000});expect(await physicalSlots()).toEqual([...originalSlots,old,old]);await verifyOriginalRoutes();
  await openHistory();await gesture(del);await gesture(page.getByRole('button',{name:'Confirmer la suppression',exact:true}));const free=page.locator('#carnets [data-status="free"][data-slot="1"]');await expect(free).toBeVisible({timeout:45000});expect(await physicalSlots()).toEqual([null,null,...originalSlots.slice(2),old,old]);await verifyOriginalRoutes();
  await page.screenshot({path:info.outputPath('four-adventures-one-free-slot.png')});const create=free.getByRole('button',{name:'Nouvelle partie',exact:true});await expect(create).toBeEnabled({timeout:45000});await gesture(create);await expect(page.locator('#intro')).toBeHidden({timeout:60000});await expect(page.locator('#hud')).toBeVisible();
  const initial=await physicalSlots();expect(initial.slice(2)).toEqual([...originalSlots.slice(2),old,old]);expect(initial[0]).toBeTruthy();expect(initial[1]).toBeTruthy();const decoded=readIdentifiedCarnetBytes({raw:initial[0],backup:initial[1]},{},true);expect(decoded.session?.world.seed).toBe(42);expect(decoded.identity).toBeTruthy();expect([...ids,fourthParsed.identity.adventureId]).not.toContain(decoded.identity!.adventureId);const newId=decoded.identity!.adventureId;
  await gesture(page.locator('#pause'));await expect(page.locator('#pause-panel')).toBeVisible();await gesture(page.locator('#return-title'));await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);await page.reload();await gesture(page.locator('#manage-saves'));await expect(page.locator('#carnets article[data-adventure-id]')).toHaveCount(5,{timeout:45000});await expect(cardFor(page,newId).getByRole('button',{name:'Reprendre au Rivage',exact:true})).toBeEnabled();await verifyOriginalRoutes();expect((await physicalSlots()).slice(2)).toEqual([...originalSlots.slice(2),old,old]);expect(error).toEqual([]);await page.screenshot({path:info.outputPath('five-independent-adventures.png')});
 }finally{await ctx.close();}
});

// A real historical public v2 paid J6 pair is not allowed to be silently
// migrated. Select the primary snapshot explicitly after both author assets
// qualify, then check the actual drawn assembly and all old bytes intact.
for(const mobile of [false,true])test('identified legacy paid mezzanine copy is explicit and preserves both original snapshots '+(mobile?'mobile':'PC'),async({browser},info)=>{
 const W=await import('../../src/world.ts'),{campJ6,P42,stand}=await import('../../tests/j6-codec-fixture.ts'),{worldPoint}=await import('../../src/construction-mezzanine.ts'),{readIdentifiedCarnetBytes}=await import('../../src/carnets-accueil.ts');
 const s=campJ6(42);for(let n=0;n<4;n++)expect(W.assemble(s,'planche').ok).toBe(true);let ref='';const poses={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;
 for(const k of ['D','L','B','H'] as const){stand(s,worldPoint(P42,poses[k][0],poses[k][1]));const q=W.previewJ6LiveLab(s,k==='D'?{action:'new',kind:k,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind:k,...(k==='L'?{perimeter:'left' as const}:{})});if(!q.ok)throw Error(q.why);ref=q.ticket.refId;expect(W.commitJ6LiveLab(s,q.ticket).ok).toBe(true);}
 stand(s,worldPoint(P42,-1.37,-2.05));const original=W.serialize(s),backup=W.serialize(campJ6(42)),legacy='duskvarn-v1-1',target='duskvarn-identity-v1-1',ctx=await browser.newContext({viewport:mobile?{width:320,height:480}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();let fail=mobile;
 const oldBytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],legacy),newBytes=()=>page.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),target);
 try{
  await page.addInitScript(({legacy,original,backup})=>{if(!localStorage.getItem(legacy)){localStorage.setItem(legacy,original);localStorage.setItem(legacy+'-backup',backup);}},{legacy,original,backup});await page.route(url=>/\/construction-j6-bh(?:-[^/]+)?\.glb$/.test(url.pathname),r=>fail?r.abort():r.continue());await page.goto('/');
  await expect(page.locator('#intro')).toBeVisible();await gesture(page.locator('#manage-saves'));const row=page.locator('#carnets [data-namespace="legacy"][data-slot="1"]'),retry=row.getByRole('button',{name:'Réessayer Mezzanine',exact:true});await expect(row).toBeVisible({timeout:45000});await expect(row).toContainText('Original historique en lecture seule');
  const copy=row.getByRole('button',{name:'Copier la version principale',exact:true});const requireBoth=page.locator('#scene');await expect(retry).toBeEnabled({timeout:45000});await expect(copy).toHaveCount(0);expect(await oldBytes()).toEqual([original,backup]);expect(await newBytes()).toEqual({raw:null,backup:null});await gesture(retry);
  if(mobile){await expect(requireBoth).toHaveAttribute('data-j6-lab-status','error',{timeout:60000});await expect(copy).toHaveCount(0);expect(await oldBytes()).toEqual([original,backup]);expect(await newBytes()).toEqual({raw:null,backup:null});fail=false;await gesture(retry);}
  await expect(requireBoth).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await expect(copy).toBeEnabled({timeout:45000});await page.screenshot({path:info.outputPath('migration-j6-ancienne-paire.png')});await gesture(copy);const cancel=page.getByRole('button',{name:'Annuler',exact:true});await expect(cancel).toBeVisible();await gesture(cancel);await expect(copy).toBeEnabled({timeout:45000});expect(await oldBytes()).toEqual([original,backup]);expect(await newBytes()).toEqual({raw:null,backup:null});
  await gesture(copy);const select=page.getByRole('button',{name:'Créer la copie dans le carnet 1',exact:true});await expect(select).toBeEnabled();await gesture(select);await expect.poll(async()=>(await newBytes()).raw,{timeout:45000}).not.toBeNull();await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#carnets')).toBeVisible();await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);const copied=readIdentifiedCarnetBytes(await newBytes(),{j6LiveLabCodec:true},true);expect(copied.identity).toBeTruthy();expect(await oldBytes()).toEqual([original,backup]);const mount=cardFor(page,copied.identity!.adventureId).getByRole('button',{name:'Reprendre au Rivage',exact:true});await expect(mount).toBeEnabled({timeout:45000});await gesture(mount);await expect(page.locator('#intro')).toBeHidden({timeout:60000});await expect(page.locator('#hud')).toBeVisible();await expect(requireBoth).toHaveAttribute('data-j6-paid-frame','true',{timeout:60000});
  const check=async()=>{const p=await newBytes();expect(p.raw).toBeTruthy();expect(p.backup).toBeTruthy();const r=readIdentifiedCarnetBytes(p,{j6LiveLabCodec:true},true);expect(r.identity?.parent?.relation).toBe('copy');expect(r.session).toBeTruthy();const n=r.session!.world;expect(n.j6?.references).toEqual(s.j6?.references);expect(n.bag).toEqual(s.bag);expect(n.buildings).toEqual(s.buildings);expect(W.stock(n)).toEqual(W.stock(s));expect(n.serial).toBe(s.serial);expect(await oldBytes()).toEqual([original,backup]);return r.identity!.adventureId;};const id=await check();await page.screenshot({path:info.outputPath('migration-j6-vraie-3d.png')});
  await gesture(page.locator('#pause'));await expect(page.locator('#pause-panel')).toBeVisible();await gesture(page.locator('#return-title'));await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);await page.reload();await expect(requireBoth).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await gesture(page.locator('#manage-saves'));const resume=cardFor(page,id).getByRole('button',{name:'Reprendre au Rivage',exact:true});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);await expect(requireBoth).toHaveAttribute('data-j6-paid-frame','true',{timeout:60000});expect(await check()).toBe(id);expect(error).toEqual([]);
 }finally{await ctx.close();}
});

// A preserved historical Massif must not be a dead end: revisit the ordinary
// legacy runtime only by an explicit title navigation. A real harvest and save
// affect its old physical record, not the independent adventure.
for(const mobile of [false,true])test('identified explicit historical mode plays old Massif without touching independent identity '+(mobile?'mobile':'PC'),async({browser},info)=>{
 const {makeTrialResourceRow}=await import('../../tests/alpine-trial-fixture.ts'),{readNativeMassifChantierSave}=await import('../../src/expedition-save.ts');const old=await makeTrialResourceRow(),independent=await returnedPair(A),LD='duskvarn-lab-native-massif-chantier-v11',ctx=await browser.newContext({viewport:mobile?{width:320,height:480}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();
 try{
  await seed(page,independent);await page.evaluate(async({LD,old})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(LD,1);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(old);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>reject(t.error);};}),{LD,old});await page.goto('/?v=historical-test');
  const original=async()=>{expect(sameIdentifiedPair((await physical(page,DENT))[0],independent.dent)).toBe(true);expect(sameIdentifiedPair((await physical(page,MASSIF))[0],independent.massif)).toBe(true);};await original();expect((await physical(page,LD))[0]).toEqual(old);
  await gesture(page.locator('#manage-saves'));const card=page.locator('#carnets .alpine-row').filter({hasText:'Massif enneigé · Aventure historique séparée'});await expect(card.getByRole('button',{name:'Reprise indisponible',exact:true})).toBeDisabled({timeout:45000});await gesture(page.locator('#close-carnets'));
  const switchOld=page.getByRole('button',{name:'Jouer les anciens carnets',exact:true});await expect(switchOld).toBeVisible();const size=await switchOld.boundingBox();expect(size!.height).toBeGreaterThanOrEqual(44);expect(size!.width).toBeGreaterThanOrEqual(44);await gesture(switchOld);await expect.poll(()=>new URL(page.url()).searchParams.get('carnets')).toBe('historiques');expect(new URL(page.url()).searchParams.get('v')).toBe('historical-test');
  await original();expect((await physical(page,LD))[0]).toEqual(old);const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});const overlay=page.locator('#alpine-overlay'),status=overlay.getByRole('status');await expect(status).toContainText('Bois : 6 · renouvelable');await expect(page.getByRole('button',{name:'Aventures indépendantes',exact:true})).not.toBeVisible();
  const gather=overlay.getByRole('button',{name:'Récolter bois',exact:true});await expect(gather).toBeEnabled();await gesture(gather);await expect(status).toContainText('Bois : 5 · renouvelable');await gesture(overlay.getByRole('button',{name:'Sauver',exact:true}));await expect.poll(async()=>(await physical(page,LD))[0].revision).toBe(old.revision+1);const saved=(await physical(page,LD))[0],decoded=readNativeMassifChantierSave(saved.primary),before=readNativeMassifChantierSave(old.primary);expect(decoded.kind).toBe('composite');expect(before.kind).toBe('composite');if(decoded.kind!=='composite'||before.kind!=='composite')throw Error('legacy Massif');expect(decoded.session.cloches.world.bag.bois).toBe(before.session.cloches.world.bag.bois+1);expect(saved.backup).toBe(old.primary);await original();await page.screenshot({path:info.outputPath('historical-massif-played.png')});
  await gesture(overlay.getByRole('button',{name:'Sauver et quitter',exact:true}));await expect(page.locator('#intro')).toBeVisible({timeout:60000});const last=(await physical(page,LD))[0],back=page.getByRole('button',{name:'Aventures indépendantes',exact:true});await expect(back).toBeVisible();await gesture(back);await expect.poll(()=>new URL(page.url()).searchParams.has('carnets')).toBe(false);expect(new URL(page.url()).searchParams.get('v')).toBe('historical-test');await original();expect((await physical(page,LD))[0]).toEqual(last);await gesture(page.locator('#manage-saves'));await expect(cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true})).toBeEnabled({timeout:45000});expect(error).toEqual([]);
 }finally{await ctx.close();}
});

test('standard build without identified flag ignores historical query and starts only original ordinary slot',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage();
 try{await page.goto('/?carnets=historiques&v=standard-test');await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#switch-carnet-mode')).toHaveCount(0);await expect(page.locator('#start')).toBeEnabled({timeout:45000});await page.locator('#start').click();await expect(page.locator('#hud')).toBeVisible();await expect.poll(()=>page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).not.toBeNull();expect(await page.evaluate(()=>['1','2','3'].some(n=>localStorage.getItem('duskvarn-identity-v1-'+n)!==null))).toBe(false);await expect(page.locator('#switch-carnet-mode')).toHaveCount(0);}
 finally{await ctx.close();}
});
