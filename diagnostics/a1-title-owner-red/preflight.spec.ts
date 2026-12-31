import {test,expect,type Page} from '@playwright/test';
import {returnedPair} from './fixture.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
const A='11111111-2222-4333-8444-555555555555',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function seed(page:Page,rows:any|any[]){await page.goto('/?carnets=independants');await expect(page.locator('#intro')).toBeVisible();await page.evaluate(async({rows,DENT,MASSIF})=>{for(const pair of (Array.isArray(rows)?rows:[rows]))for(const[name,row]of[[DENT,pair.dent],[MASSIF,pair.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await page.reload();await expect(page.locator('#intro')).toBeVisible();}

for(const viewport of [{width:320,height:480},{width:844,height:390}])test('A1A/B empty title has no floating panel and both imports in one manager '+viewport.width,async({browser},info)=>{
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true});
 const page=await context.newPage();
 try{
  await page.goto('/?carnets=independants');await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#alpine-overlay')).toBeAttached({timeout:30000});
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

// Observe the native owner acknowledgement; never hold it, write it, or change time.
async function observeNormalOwnerAck(page:Page,name:string){
 await page.addInitScript(name=>{
  const w=window as any;w._normalOwnerAck=0;w._normalOwnerEvents=[];w._normalOwnerArmed=false;w._normalOwnerLastAck=0;
  const save=()=>document.getElementById('save') as HTMLButtonElement|null;
  const native=IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction=function(names,mode,options){const tx=native.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'&&save()?.disabled){tx.addEventListener('complete',()=>{w._normalOwnerAck++;w._normalOwnerLastAck=performance.now();},{once:true});}return tx;};
  for(const type of ['pointerdown','pointerup','click'])window.addEventListener(type,event=>{
   if(!w._normalOwnerArmed||!event.isTrusted)return;const e=event as PointerEvent,target=event.target as Element|null,hit=document.elementFromPoint(e.clientX,e.clientY);
   w._normalOwnerEvents.push({type,at:performance.now(),ack:w._normalOwnerAck,trusted:event.isTrusted,saveDisabled:save()?.disabled,target:target?.closest('button')?.id||target?.id,physical:hit?.closest('button')?.id||hit?.id,targetDisabled:!!(target?.closest('button') as HTMLButtonElement|null)?.disabled,placeDisabled:(document.getElementById('place') as HTMLButtonElement|null)?.disabled,buttons:e.buttons});
  },true);
 },name);
}
async function clickNormalOwnerAfterAck(page:Page,at:{x:number;y:number},target:'snap'|'scene'){
 // The affordance and coordinate were resolved before the next passive ACK.
 // Wait for real IDB completion in the actual owner's DB AND free native UI.
 // No actionability waits between the fresh sample and this single mouse click.
 const ready=await page.evaluate(({at,target})=>new Promise<any>((resolve,reject)=>{
  const w=window as any,baseline=w._normalOwnerAck,deadline=performance.now()+45000;
  function sample(){
   const save=document.getElementById('save') as HTMLButtonElement,button=document.getElementById(target==='snap'?'snap':'place') as HTMLButtonElement,hit=document.elementFromPoint(at.x,at.y),physical=hit?.closest('button')?.id||hit?.id;
   if(w._normalOwnerAck>baseline&&save&&!save.disabled&&button&&!button.disabled&&physical===target&&(target==='snap'?button.getAttribute('aria-pressed')==='true':document.getElementById('build-placement-status')?.dataset.valid==='true'&&document.getElementById('build-placement-status')?.textContent?.includes('Pose possible'))){
    w._normalOwnerEvents=[];w._normalOwnerArmed=true;resolve({ack:w._normalOwnerAck,baseline,at:performance.now(),completed:w._normalOwnerLastAck,physical,saveDisabled:save.disabled,buttonDisabled:button.disabled});return;
   }
   if(performance.now()>deadline){reject(Error('No genuine owner ACK with current physical affordance'));return;}
   requestAnimationFrame(sample);
  }sample();
 }),{at,target});
 expect(ready).toMatchObject({physical:target,saveDisabled:false,buttonDisabled:false});expect(ready.ack).toBeGreaterThan(ready.baseline);
 await page.mouse.click(at.x,at.y);
 const events=await page.evaluate(()=>{const w=window as any;w._normalOwnerArmed=false;return w._normalOwnerEvents;});
 console.log('[normal-owner-ack-click]',JSON.stringify({target,ready,events}));
 const downs=events.filter((e:any)=>e.type==='pointerdown');expect(downs).toHaveLength(1);
 expect(downs[0]).toMatchObject({ack:ready.ack,trusted:true,saveDisabled:false,target,physical:target,targetDisabled:false,buttons:1});
 if(target==='scene')expect(downs[0].placeDisabled).toBe(false);
}
async function clickNormalOwnerSnap(page:Page){
 const snap=page.locator('#snap');await expect(snap).toBeVisible();await expect(snap).toBeEnabled();
 const box=await snap.boundingBox();expect(box).not.toBeNull();const at={x:box!.x+box!.width/2,y:box!.y+box!.height/2};
 await page.mouse.move(at.x,at.y);await clickNormalOwnerAfterAck(page,at,'snap');
}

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
   await observeNormalOwnerAck(page,MASSIF);
  await page.addInitScript(name=>{
   const w=window as any;w._a0OrdinaryInput=[];
   const push=(v:any)=>{const entry={at:performance.now(),...v};w._a0OrdinaryInput.push(entry);if(w._a0OrdinaryInput.length>100)w._a0OrdinaryInput.shift();return entry;};
   for(const type of ['pointermove','pointerdown','pointerup','click'])window.addEventListener(type,event=>{const el=event.target as Element|null,button=el?.closest('button');if(event.isTrusted&&button){const p=event as PointerEvent;const row={event:type,id:button.id||button.getAttribute('data-build')||button.getAttribute('data-recipe'),disabled:(button as HTMLButtonElement).disabled,pressed:button.getAttribute('aria-pressed'),buttons:p.buttons,cancelled:false};const entry=push(row);setTimeout(()=>entry.cancelled=event.defaultPrevented,0);}},true);
   const native=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(names,mode,options){const tx=native.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'){push({event:'tx-open'});tx.addEventListener('complete',()=>push({event:'tx-complete'}),{once:true});}return tx;};
   const observe=()=>{const snap=document.getElementById('snap');if(!snap)return;new MutationObserver(records=>{for(const r of records)push({event:'snap-'+r.attributeName,disabled:(snap as HTMLButtonElement).disabled,pressed:snap.getAttribute('aria-pressed')});}).observe(snap,{attributes:true,attributeFilter:['disabled','aria-pressed']});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});else observe();
  },MASSIF);
  await seed(page,original);await page.evaluate(raw=>{localStorage.setItem('duskvarn-v1-1',raw);localStorage.setItem('duskvarn-v1-1-backup',raw);},historical);await page.reload();
  await page.locator('#manage-saves').click();const resume=cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();const scene=page.locator('#scene');
  const gather=page.locator('#gather');await expect(gather).toBeEnabled();await expect(gather).toHaveAccessibleName('Ramasser des pierres');await gather.click();await expect.poll(async()=>(await native()).cloches.world.bag.pierre).toBe(w.bag.pierre+1);const gathered=await native();expect(gathered.cloches.world.shoal.reserve.left).toBe(w.shoal.reserve.left-1);
  await page.locator('#craft').click();await expect(page.locator('#workshop')).toBeVisible();const axe=page.locator('[data-recipe="axe"]');await expect(axe).toBeEnabled();await axe.click();await expect.poll(async()=>(await native()).cloches.world.axe).toBe(true);await page.locator('#close-book').click();await expect(scene).toHaveAttribute('data-axe-version','base');const afterAxe=await native();expect(afterAxe.cloches.world.bag).toEqual({bois:w.bag.bois-2,pierre:w.bag.pierre-1,fibre:w.bag.fibre-1,baies:w.bag.baies});
  await page.locator('#build').click();const wall=page.locator('[data-build="mur"]');await expect(wall).toBeVisible();await wall.click();const snap=page.locator('#snap');if((await snap.textContent())?.includes('Lié'))await clickNormalOwnerSnap(page);await expect(snap).toContainText('Libre');await expect(scene).toHaveAttribute('data-mur','blender');
  const owner=afterAxe.cloches.world,p=owner.player,target={x:Math.round(p.x-3),z:Math.round(p.z)};expect(canPlace(owner,'mur',target).ok).toBe(true);
  const a=1280/720,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.93*.5,h=walkingHeight(owner,p.x,p.z),camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);camera.position.set(p.x,h+.39+Math.sin(.96)*62,p.z+Math.cos(.96)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const projected=new T.Vector3(target.x,constructionGround(owner,target.x,target.z),target.z).project(camera),x=(projected.x+1)/2*1280,yCss=(1-projected.y)/2*720;await page.mouse.move(x,yCss);await expect(page.locator('#place')).toBeEnabled();await expect(page.locator('#build-placement-status')).toContainText('Pose possible');expect((await native()).cloches.world.buildings.length).toBe(w.buildings.length);await page.screenshot({path:info.outputPath('identified-wall-preview.png')});
  await clickNormalOwnerAfterAck(page,{x,y:yCss},'scene');await expect.poll(async()=>(await native()).cloches.world.buildings.length).toBe(w.buildings.length+1);const built=await native(),b=built.cloches.world.buildings.find(o=>o.kind==='mur');expect(b).toBeTruthy();expect({x:b!.x,z:b!.z}).toEqual(target);expect(built.cloches.world.bag).toEqual({bois:afterAxe.cloches.world.bag.bois-3,pierre:afterAxe.cloches.world.bag.pierre,fibre:afterAxe.cloches.world.bag.fibre-1,baies:afterAxe.cloches.world.bag.baies});expect(built.massifCamp).toEqual(before.massifCamp);expect(built.cloches.world.died).toBe(w.died);
  await page.locator('#pause').click();await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#slots')).toBeDisabled();await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
  await page.locator('#manage-saves').click();await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(scene).toHaveAttribute('data-axe-version','base');const reloaded=await native();expect(reloaded.cloches.world.buildings).toEqual(built.cloches.world.buildings);expect(reloaded.cloches.world.bag).toEqual(built.cloches.world.bag);expect((await current()).id).toBe(original.massif.id);expect((await current()).origin).toBe(original.massif.origin);expect(sameIdentifiedPair((await physical(page,DENT))[0],original.dent)).toBe(true);expect(await page.evaluate(()=>[localStorage.getItem('duskvarn-v1-1'),localStorage.getItem('duskvarn-v1-1-backup')])).toEqual([historical,historical]);expect(errors).toEqual([]);await page.screenshot({path:info.outputPath('identified-wall-resumed.png')});
 }finally{console.log('[ordinary-native-input-timeline]',JSON.stringify(await page.evaluate(()=>(window as any)._a0OrdinaryInput).catch(()=>[])));await context.close();}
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
  await page.locator('#build').click();await page.locator('[data-build="mur"]').click();const snap=page.locator('#snap');await expect(snap).toBeVisible();await expect(snap).toHaveText('Lié');await expect(page.locator('#build-family-jump')).toBeEnabled();const placeWasDisabled=await page.locator('#place').isDisabled();await expect(snap).toHaveCSS('background-color','rgb(239, 190, 114)');
  await page.evaluate(()=>{(window as any)._a0HoldArm=true;});await expect.poll(async()=>page.evaluate(()=>(window as any)._a0Held),{timeout:45000,intervals:[50,100,200]}).toBe(true);
  let busyEvidence:{snapDisabled:boolean;gatherDisabled:boolean;familyDisabled:boolean;rotateDisabled:boolean;events:unknown[];text:string|null};
  try{const before=await page.evaluate(()=>({snapDisabled:(document.getElementById('snap') as HTMLButtonElement).disabled,gatherDisabled:(document.getElementById('gather') as HTMLButtonElement).disabled,familyDisabled:(document.getElementById('build-family-jump') as HTMLSelectElement).disabled,rotateDisabled:(document.getElementById('rotate') as HTMLButtonElement).disabled}));if(!before.snapDisabled){await snap.click({timeout:1500});await expect.poll(async()=>page.evaluate(()=>(window as any)._a0SnapEvents.length),{timeout:1000}).toBe(1);}await expect(snap).toHaveCSS('background-color','rgb(52, 68, 72)');await expect(snap).toHaveCSS('color','rgb(226, 215, 189)');await expect(snap).toHaveCSS('border-top-style','dashed');busyEvidence={...before,events:await page.evaluate(()=>(window as any)._a0SnapEvents),text:await snap.textContent()};console.log('[real-held-save-snap]',JSON.stringify(busyEvidence));}
  finally{await page.evaluate(()=>{(window as any)._a0Release?.();});}
  await expect(page.locator('#save')).toBeEnabled({timeout:15000});await expect(snap).toBeEnabled();await expect(page.locator('#build-family-jump')).toBeEnabled();expect(await page.locator('#place').isDisabled()).toBe(placeWasDisabled);await expect(snap).toHaveText('Lié');await expect(snap).toHaveCSS('background-color','rgb(239, 190, 114)');await snap.click();await expect(snap).toHaveText('Libre');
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
  await page.addInitScript(({legacy,original,backup})=>{if(!localStorage.getItem(legacy)){localStorage.setItem(legacy,original);localStorage.setItem(legacy+'-backup',backup);}},{legacy,original,backup});await page.route(url=>/\/construction-j6-bh(?:-[^/]+)?\.glb$/.test(url.pathname),r=>fail?r.abort():r.continue());await page.goto('/?carnets=independants');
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
  await seed(page,independent);await page.evaluate(async({LD,old})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(LD,1);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(old);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>reject(t.error);};}),{LD,old});await page.goto('/?v=historical-test&carnets=independants');
  const original=async()=>{expect(sameIdentifiedPair((await physical(page,DENT))[0],independent.dent)).toBe(true);expect(sameIdentifiedPair((await physical(page,MASSIF))[0],independent.massif)).toBe(true);};await original();expect((await physical(page,LD))[0]).toEqual(old);
  await gesture(page.locator('#manage-saves'));const card=page.locator('#carnets .alpine-row').filter({hasText:'Massif enneigé · Aventure historique séparée'});await expect(card.getByRole('button',{name:'Reprise indisponible',exact:true})).toBeDisabled({timeout:45000});await gesture(page.locator('#close-carnets'));
  const switchOld=page.getByRole('button',{name:'Jouer les anciens carnets',exact:true});await expect(switchOld).toBeVisible();const size=await switchOld.boundingBox();expect(size!.height).toBeGreaterThanOrEqual(44);expect(size!.width).toBeGreaterThanOrEqual(44);await gesture(switchOld);await expect.poll(()=>new URL(page.url()).searchParams.get('carnets')).toBe('historiques');expect(new URL(page.url()).searchParams.get('v')).toBe('historical-test');
  await original();expect((await physical(page,LD))[0]).toEqual(old);const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});const overlay=page.locator('#alpine-overlay'),status=overlay.getByRole('status');await expect(status).toContainText('Bois : 6 · renouvelable');await expect(page.getByRole('button',{name:'Aventures indépendantes',exact:true})).not.toBeVisible();
  const gather=overlay.getByRole('button',{name:'Récolter bois',exact:true});await expect(gather).toBeEnabled();await gesture(gather);await expect(status).toContainText('Bois : 5 · renouvelable');await gesture(overlay.getByRole('button',{name:'Sauver',exact:true}));await expect.poll(async()=>(await physical(page,LD))[0].revision).toBe(old.revision+1);const saved=(await physical(page,LD))[0],decoded=readNativeMassifChantierSave(saved.primary),before=readNativeMassifChantierSave(old.primary);expect(decoded.kind).toBe('composite');expect(before.kind).toBe('composite');if(decoded.kind!=='composite'||before.kind!=='composite')throw Error('legacy Massif');expect(decoded.session.cloches.world.bag.bois).toBe(before.session.cloches.world.bag.bois+1);expect(saved.backup).toBe(old.primary);await original();await page.screenshot({path:info.outputPath('historical-massif-played.png')});
  await gesture(overlay.getByRole('button',{name:'Sauver et quitter',exact:true}));await expect(page.locator('#intro')).toBeVisible({timeout:60000});const last=(await physical(page,LD))[0],back=page.getByRole('button',{name:'Aventures indépendantes',exact:true});await expect(back).toBeVisible();await gesture(back);await expect.poll(()=>new URL(page.url()).searchParams.get('carnets')).toBe('independants');expect(new URL(page.url()).searchParams.get('v')).toBe('historical-test');await original();expect((await physical(page,LD))[0]).toEqual(last);await gesture(page.locator('#manage-saves'));await expect(cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true})).toBeEnabled({timeout:45000});expect(error).toEqual([]);
 }finally{await ctx.close();}
});

test('standard build without identified flag ignores historical query and starts only original ordinary slot',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage();
 try{await page.goto('/?carnets=historiques&v=standard-test');await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#switch-carnet-mode')).toHaveCount(0);await expect(page.locator('#start')).toBeEnabled({timeout:45000});await page.locator('#start').click();await expect(page.locator('#hud')).toBeVisible();await expect.poll(()=>page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).not.toBeNull();expect(await page.evaluate(()=>['1','2','3'].some(n=>localStorage.getItem('duskvarn-identity-v1-'+n)!==null))).toBe(false);await expect(page.locator('#switch-carnet-mode')).toHaveCount(0);}
 finally{await ctx.close();}
});

// Unlike a seeded Alpine row, this starts in the actual native sea gate of an
// ordinary v1 carnet, makes an explicit independent copy and transfers that
// very owner into a *new* Dent adventure using the rendered public controls.
for(const mobile of [false,true])test('identified real ordinary to Dent cut owns new adventure and preserves source pair '+(mobile?'mobile':'PC'),async({browser},info)=>{
 const {makeTrialOrdinaryGate}=await import('../../tests/alpine-trial-fixture.ts'),{readIdentifiedCarnetBytes}=await import('../../src/carnets-accueil.ts'),{readIdentifiedDentSave}=await import('../../src/adventure-codec.ts'),{parseIdentityEnvelope,proofOfOrdinary}=await import('../../src/adventure-identity.ts');
 const raw=makeTrialOrdinaryGate(),oldKey='duskvarn-v1-1',newKey='duskvarn-identity-v1-1',ctx=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();const bytes=(key:string)=>page.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),key);
 try{
  await page.addInitScript(({oldKey,raw})=>{if(!localStorage.getItem(oldKey)){localStorage.setItem(oldKey,raw);localStorage.setItem(oldKey+'-backup',raw);}},{oldKey,raw});await page.goto('/?carnets=independants');await gesture(page.locator('#manage-saves'));const history=page.locator('#carnets [data-namespace="legacy"][data-slot="1"]'),copy=history.getByRole('button',{name:'Copier la version principale',exact:true});await expect(copy).toBeEnabled({timeout:45000});await gesture(copy);await gesture(page.getByRole('button',{name:'Créer la copie dans le carnet 1',exact:true}));await expect.poll(async()=>(await bytes(newKey)).raw,{timeout:45000}).not.toBeNull();const copied=readIdentifiedCarnetBytes(await bytes(newKey),{},true);expect(copied.identity).toBeTruthy();expect(copied.session?.world.nav.mode).toBe('sailing');const id=copied.identity!.adventureId;
  const card=cardFor(page,id),resume=card.getByRole('button',{name:/Reprendre/});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);await expect(page.locator('#hud')).toBeVisible({timeout:60000});const entry=page.getByRole('button',{name:'Vers la Dent Blanche',exact:true});await expect(entry).toBeEnabled({timeout:45000});await gesture(entry);const overlay=page.locator('#alpine-overlay');await expect(overlay).toBeVisible({timeout:60000});await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent',{timeout:60000});await expect(overlay.getByRole('status')).toContainText('Dent Blanche');await expect.poll(async()=>(await physical(page,DENT)).length).toBe(1);
  const row=(await physical(page,DENT))[0],parsed=parseIdentityEnvelope(row.primary,'dent');expect(parsed.kind).toBe('identified');if(parsed.kind!=='identified')throw Error('real Dent');expect(parsed.identity.adventureId).toBe(id);expect(parsed.identity.parent?.relation).toBe('dent');expect(parsed.identity.parent?.evidence).toEqual(await proofOfOrdinary(await bytes(newKey),'primary'));const native=readIdentifiedDentSave(row.primary);expect(native.kind).toBe('composite');if(native.kind!=='composite')throw Error('native Dent');expect(native.session.dent?.trip?.nav.mode).toBe('sailing');expect(await bytes(oldKey)).toEqual({raw,backup:raw});expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+id]);
  await page.screenshot({path:info.outputPath('identifie-vrai-passage-dent.png')});await gesture(overlay.getByRole('button',{name:'Sauver et quitter',exact:true}));await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);const saved=(await physical(page,DENT))[0],source=await bytes(newKey);await page.reload();await gesture(page.locator('#manage-saves'));const seaDent=cardFor(page,id).locator('.alpine-row').filter({hasText:'Dent Blanche'}).getByRole('button',{name:'Reprendre en mer',exact:true});await expect(seaDent).toBeEnabled({timeout:45000});await gesture(seaDent);await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent',{timeout:60000});expect(sameIdentifiedPair((await physical(page,DENT))[0],saved)).toBe(true);expect(await bytes(newKey)).toEqual(source);expect(await bytes(oldKey)).toEqual({raw,backup:raw});expect(error).toEqual([]);
 }finally{await ctx.close();}
});

// Real native Dent passage, no existing Massif record. Browser commits the
// first transfer; a failed author asset must never consume the source.
for(const mobile of [false,true])test('identified first Dent to Massif transfer preserves exact checkpoint and retries '+(mobile?'mobile':'PC'),async({browser},info)=>{
 test.setTimeout(180000);const {readIdentifiedDentSave}=await import('../../src/adventure-codec.ts'),{nativeMassifPassage}=await import('../../src/expedition-massif.ts'),{parseIdentityEnvelope,proofOfSealed}=await import('../../src/adventure-identity.ts');
 const {dent,ordinary}=await returnedPair(A,'reserve',true),before=readIdentifiedDentSave(dent.primary);if(before.kind!=='composite')throw Error('real native Dent passage');expect(nativeMassifPassage(before.session)).toBe(true);
 const ctx=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();
 try{
  await page.goto('/?carnets=independants');await page.evaluate(async({DENT,MASSIF,dent,ordinary})=>{localStorage.setItem('duskvarn-identity-v1-1',ordinary.raw);localStorage.setItem('duskvarn-identity-v1-1-backup',ordinary.backup);for(const name of[DENT,MASSIF])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');if(name===DENT)t.objectStore('carnets').add(dent);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{DENT,MASSIF,dent,ordinary});await page.reload();
  const slot=()=>page.evaluate(()=>({raw:localStorage.getItem('duskvarn-identity-v1-1'),backup:localStorage.getItem('duskvarn-identity-v1-1-backup')}));expect(await slot()).toEqual(ordinary);expect(await physical(page,MASSIF)).toEqual([]);
  await gesture(page.locator('#manage-saves'));const resume=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent Blanche'}).getByRole('button',{name:'Reprendre en mer',exact:true});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);const scene=page.locator('#scene'),overlay=page.locator('#alpine-overlay'),go=overlay.getByRole('button',{name:'Vers le Massif enneigé',exact:true});await expect(scene).toHaveAttribute('data-alpine-frame','dent',{timeout:60000});await expect(go).toBeEnabled({timeout:45000});
  if(mobile){let blocked=0;const match=(u:URL)=>/CombeAlpine(?:-[A-Za-z0-9_-]+)?\.glb$/i.test(u.pathname),route=async(r:any)=>{blocked++;await r.abort();};await page.route(match,route);await gesture(go);await expect(overlay.getByRole('status')).toContainText('Passage indisponible',{timeout:60000});expect(blocked).toBeGreaterThan(0);expect(await physical(page,MASSIF)).toEqual([]);await expect(scene).toHaveAttribute('data-alpine-frame','dent');await expect(go).toBeEnabled({timeout:45000});expect(await slot()).toEqual(ordinary);await page.unroute(match,route);}
  await gesture(go);await expect(scene).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});await expect.poll(async()=>(await physical(page,MASSIF)).length).toBe(1);const target=(await physical(page,MASSIF))[0],source=(await physical(page,DENT))[0],p=parseIdentityEnvelope(target.primary,'massif');if(p.kind!=='identified')throw Error('identified transfer');expect(p.identity.adventureId).toBe(A);expect(p.identity.parent?.relation).toBe('massif');expect(p.identity.parent?.stageId).toBe(dent.id);expect(p.identity.parent?.evidence).toEqual(await proofOfSealed(source,'primary'));const mass=readIdentifiedMassifChantierSave(target.primary);if(mass.kind!=='composite')throw Error('native Massif');expect(mass.session.massif?.trip?.nav.mode).toBe('sailing');expect(mass.session.massif?.seen).toBe(false);expect(mass.session.cloches.world.bag).toEqual(before.session.cloches.world.bag);expect(await slot()).toEqual(ordinary);expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);await page.screenshot({path:info.outputPath('identifie-premier-massif.png')});
  await gesture(overlay.getByRole('button',{name:'Sauver et quitter',exact:true}));await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);const saved=(await physical(page,MASSIF))[0];await page.reload();await gesture(page.locator('#manage-saves'));const again=cardFor(page,A).locator('.alpine-row').filter({hasText:'Massif'}).getByRole('button',{name:'Reprendre en mer',exact:true});await expect(again).toBeEnabled({timeout:45000});await gesture(again);await expect(scene).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});expect(sameIdentifiedPair((await physical(page,MASSIF))[0],saved)).toBe(true);expect(sameIdentifiedPair((await physical(page,DENT))[0],source)).toBe(true);expect(await slot()).toEqual(ordinary);expect(error).toEqual([]);
 }finally{await ctx.close();}
});

// Returning from the Dent must not require an expedition to the Massif.
// Genuine native sailing fixture reaches the Goulet berth; the click is the
// normal user action, not an injected position or a synthetic owner.
for(const mobile of [false,true])test('identified Dent-only may dock Goulet without creating Massif '+(mobile?'mobile':'PC'),async({browser},info)=>{
 const {makeTrialDentReturnRow,makeTrialOrdinaryGate}=await import('../../tests/alpine-trial-fixture.ts'),{nativeDentDockTarget}=await import('../../src/expedition-dent.ts'),{readNativeDentSave}=await import('../../src/expedition-save.ts'),{readIdentifiedDentSave}=await import('../../src/adventure-codec.ts'),{encodeIdentityEnvelope,proofOfOrdinary,stageIdFor}=await import('../../src/adventure-identity.ts'),{prepareIdentifiedDentGenesis}=await import('../../src/adventure-pair-store.ts');
 const legacy=await makeTrialDentReturnRow(),native=readNativeDentSave(legacy.primary);if(native.kind!=='composite')throw Error('real native Dent only');expect(nativeDentDockTarget(native.session)).toBe('goulet');expect(native.session.massif).toBeUndefined();const raw=encodeIdentityEnvelope({adventureId:A,stage:'ordinary',stageId:stageIdFor(A,'ordinary'),parent:null},makeTrialOrdinaryGate()),ordinary={raw,backup:raw};
 const dent=await prepareIdentifiedDentGenesis(encodeIdentityEnvelope({adventureId:A,stage:'dent',stageId:stageIdFor(A,'dent'),parent:{relation:'dent',adventureId:A,stageId:stageIdFor(A,'ordinary'),evidence:await proofOfOrdinary(ordinary,'primary')}},legacy.primary),'production');expect(dent).toBeTruthy();
 const ctx=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();
 try{
  await page.goto('/?carnets=independants');await page.evaluate(async({DENT,MASSIF,dent,ordinary})=>{localStorage.setItem('duskvarn-identity-v1-1',ordinary.raw);localStorage.setItem('duskvarn-identity-v1-1-backup',ordinary.backup);for(const name of[DENT,MASSIF])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');if(name===DENT)t.objectStore('carnets').add(dent);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{DENT,MASSIF,dent,ordinary});await page.reload();
  await gesture(page.locator('#manage-saves'));const resume=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent Blanche'}).getByRole('button',{name:'Reprendre en mer',exact:true});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent',{timeout:60000});
  const overlay=page.locator('#alpine-overlay'),dock=overlay.locator('[data-alpine-action="act"]');await expect(dock).toBeVisible();console.log('real Dent-only dock action',JSON.stringify({name:await dock.textContent(),enabled:await dock.isEnabled(),row:(await physical(page,DENT))[0].id,massifCount:(await physical(page,MASSIF)).length}));await page.screenshot({path:info.outputPath('dent-only-goulet-return.png')});
  await expect(dock).toBeEnabled({timeout:10000});await expect(dock).toHaveText('Retour au Goulet');await gesture(dock);await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(overlay).toBeHidden();expect(await physical(page,MASSIF)).toEqual([]);const after=readIdentifiedDentSave((await physical(page,DENT))[0].primary);if(after.kind!=='composite')throw Error('native Dent after return');expect(after.session.cloches.world.region).toBe('shoal');expect(after.session.dent?.trip).toBeUndefined();expect(after.session.massif).toBeUndefined();expect(await page.evaluate(()=>({raw:localStorage.getItem('duskvarn-identity-v1-1'),backup:localStorage.getItem('duskvarn-identity-v1-1-backup')}))).toEqual(ordinary);await gesture(page.locator('#pause'));await gesture(page.locator('#return-title'));await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);const saved=(await physical(page,DENT))[0];await page.reload();await gesture(page.locator('#manage-saves'));const returned=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent'}).getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(returned).toBeEnabled({timeout:45000});await gesture(returned);await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(overlay).toBeHidden();expect(sameIdentifiedPair((await physical(page,DENT))[0],saved)).toBe(true);expect(await physical(page,MASSIF)).toEqual([]);expect(await page.evaluate(()=>({raw:localStorage.getItem('duskvarn-identity-v1-1'),backup:localStorage.getItem('duskvarn-identity-v1-1-backup')}))).toEqual(ordinary);expect(error).toEqual([]);
 }finally{await ctx.close();}
});

// Prepared from actual route and actual paid resource gathering (existing
// standard public fixture); ordinary borrowed Dent must expose full gameplay.
async function seedDentOnly(page:Page,rawDent:string){
 const {makeTrialOrdinaryGate}=await import('../../tests/alpine-trial-fixture.ts'),{encodeIdentityEnvelope,proofOfOrdinary,stageIdFor}=await import('../../src/adventure-identity.ts'),{prepareIdentifiedDentGenesis}=await import('../../src/adventure-pair-store.ts');
 const raw=encodeIdentityEnvelope({adventureId:A,stage:'ordinary',stageId:stageIdFor(A,'ordinary'),parent:null},makeTrialOrdinaryGate()),ordinary={raw,backup:raw};
 const dent=await prepareIdentifiedDentGenesis(encodeIdentityEnvelope({adventureId:A,stage:'dent',stageId:stageIdFor(A,'dent'),parent:{relation:'dent',adventureId:A,stageId:stageIdFor(A,'ordinary'),evidence:await proofOfOrdinary(ordinary,'primary')}},rawDent),'production');expect(dent).toBeTruthy();
 await page.goto('/?carnets=independants');await page.evaluate(async({DENT,MASSIF,dent,ordinary})=>{localStorage.setItem('duskvarn-identity-v1-1',ordinary.raw);localStorage.setItem('duskvarn-identity-v1-1-backup',ordinary.backup);for(const name of[DENT,MASSIF])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');if(name===DENT)t.objectStore('carnets').add(dent);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{DENT,MASSIF,dent,ordinary});await page.reload();
 const unchanged=async()=>{expect(await physical(page,MASSIF)).toEqual([]);expect(await page.evaluate(()=>({raw:localStorage.getItem('duskvarn-identity-v1-1'),backup:localStorage.getItem('duskvarn-identity-v1-1-backup')}))).toEqual(ordinary);};return {dent:dent!,ordinary,unchanged};
}
test('identified dormant Dent owns actual ordinary axe wall and save resume without Massif',async({browser},info)=>{
 test.setTimeout(180000);const {makeTrialBorrowFullUiRepo}=await import('../../tests/alpine-trial-fixture.ts'),{readIdentifiedDentSave}=await import('../../src/adventure-codec.ts'),{walkingHeight,constructionGround}=await import('../../src/world.ts'),T=await import('three');const q=await makeTrialBorrowFullUiRepo(),raw=q.row.primary,target=q.target;q.close();
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const get=async()=>{const rows=await physical(page,DENT);expect(rows).toHaveLength(1);return rows[0];};const world=(raw:string)=>{const r=readIdentifiedDentSave(raw);if(r.kind!=='composite')throw Error('native Dent');expect(r.session.massif).toBeUndefined();return r.session.cloches.world;};
 try{await observeNormalOwnerAck(page,DENT);const source=await seedDentOnly(page,raw),before=world(source.dent.primary);await page.locator('#manage-saves').click();const resume=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent'}).getByRole('button',{name:'Reprendre au Rivage',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();const scene=page.locator('#scene');await page.locator('#craft').click();const axe=page.locator('[data-recipe="axe"]');await expect(axe).toBeEnabled();await axe.click();await expect.poll(async()=>world((await get()).primary).axe).toBe(true);await page.locator('#close-book').click();await expect(scene).toHaveAttribute('data-axe-version','base');const afterAxe=world((await get()).primary);expect(afterAxe.bag.bois).toBe(before.bag.bois-2);expect(afterAxe.bag.pierre).toBe(before.bag.pierre-2);expect(afterAxe.bag.fibre).toBe(before.bag.fibre-1);
 await expect(page.locator('#gather')).toBeEnabled();await page.locator('#gather').click();await expect.poll(async()=>world((await get()).primary).bag.bois).toBe(afterAxe.bag.bois+2);
 await page.locator('#build').click();await page.locator('[data-build="mur"]').click();const snap=page.locator('#snap');await expect(snap).toBeEnabled();if((await snap.textContent())?.includes('Lié'))await clickNormalOwnerSnap(page);await expect(snap).toContainText('Libre');const owner=world((await get()).primary),p=owner.player,h=walkingHeight(owner,p.x,p.z),width=1280,height=720,a=width/height,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.93*.5,camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);camera.position.set(p.x,h+.39+Math.sin(.96)*62,p.z+Math.cos(.96)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);const projected=new T.Vector3(target.x,constructionGround(owner,target.x,target.z),target.z).project(camera),x=(projected.x+1)/2*width,yCss=(1-projected.y)/2*height;await page.mouse.move(x,yCss);await expect(page.locator('#place')).toBeEnabled();await expect(page.locator('#build-placement-status')).toContainText('Pose possible');await clickNormalOwnerAfterAck(page,{x,y:yCss},'scene');await expect.poll(async()=>world((await get()).primary).buildings.length).toBe(before.buildings.length+1);const built=world((await get()).primary);expect(built.bag.bois).toBe(0);expect(built.bag.fibre).toBe(before.bag.fibre-2);expect(built.serial).toBe(before.serial+1);await source.unchanged();await page.screenshot({path:info.outputPath('dent-only-full-ordinary-game.png')});
 await page.locator('#pause').click();await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);const saved=await get();await page.reload();await page.locator('#manage-saves').click();await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});expect(sameIdentifiedPair(await get(),saved)).toBe(true);expect(world((await get()).primary).buildings).toEqual(built.buildings);expect(world((await get()).primary).bag).toEqual(built.bag);await source.unchanged();expect(error).toEqual([]);
 }finally{await ctx.close();}
});
for(const mobile of [false,true])test('identified dormant Dent reentry from physical ordinary sea gate '+(mobile?'mobile':'PC'),async({browser},info)=>{
 test.setTimeout(180000);const {makeTrialBorrowReentryRow}=await import('../../tests/alpine-trial-fixture.ts'),{readIdentifiedDentSave}=await import('../../src/adventure-codec.ts');const initial=await makeTrialBorrowReentryRow(),ctx=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>mobile?l.tap():l.click();
 try{const source=await seedDentOnly(page,initial.primary);await gesture(page.locator('#manage-saves'));const resume=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent'}).getByRole('button',{name:'Reprendre en mer',exact:true});await expect(resume).toBeEnabled({timeout:45000});await gesture(resume);await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();const passage=page.getByRole('button',{name:'Vers la Dent Blanche',exact:true});await expect(passage).toBeEnabled({timeout:45000});const before=(await physical(page,DENT))[0],old=readIdentifiedDentSave(before.primary);if(old.kind!=='composite')throw Error('source');await gesture(passage);await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent',{timeout:60000});await expect(page.locator('#alpine-overlay')).toBeVisible();const after=(await physical(page,DENT))[0],native=readIdentifiedDentSave(after.primary);if(native.kind!=='composite')throw Error('target');expect(after.id).toBe(before.id);expect(after.origin).toBe(before.origin);expect(after.revision).toBeGreaterThan(before.revision);expect(native.session.dent?.trip?.nav.mode).toBe('sailing');expect(native.session.dent?.seen).toBe(true);expect(native.session.massif).toBeUndefined();expect(native.session.cloches.world.bag).toEqual(old.session.cloches.world.bag);expect(native.session.cloches.world.buildings).toEqual(old.session.cloches.world.buildings);expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);await source.unchanged();await page.screenshot({path:info.outputPath('dent-only-reentry.png')});expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

// A true enabled mouse press begins BEFORE a naturally due passive save.
// Observe actual RAF time (same capped delta as the game) and hold only the
// native IDB completion notification. No clock/state setter or fake gesture.
test('identified passive autosave cannot swallow a real construction pointer press',async({browser})=>{
 test.setTimeout(180000);const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage();
 try{
  await page.addInitScript(name=>{
   const w=window as any,raf=window.requestAnimationFrame.bind(window),txNative=IDBDatabase.prototype.transaction;
   w._a0GestureArm=false;w._a0GestureHeld=false;w._a0Frames=0;w._a0FrameLast=undefined;w._a0WatchFrames=false;w._a0GestureEvents=[];
   w._a0StartFrames=()=>{w._a0Frames=0;w._a0FrameLast=undefined;w._a0WatchFrames=true;};
   const saveDisabled=()=>(document.getElementById('save') as HTMLButtonElement)?.disabled;
   window.requestAnimationFrame=function(cb){return raf(now=>{
    if(w._a0WatchFrames&&now!==w._a0FrameLast){
     if(!saveDisabled()){if(w._a0FrameLast!==undefined)w._a0Frames+=Math.min(.075,Math.max(0,(now-w._a0FrameLast)/1000));w._a0FrameLast=now;}
     else w._a0FrameLast=undefined; // The first free game frame after ACK has dt=0.
    }
    cb(now);
   });};
   for(const type of ['pointerdown','pointerup','click'])window.addEventListener(type,event=>{const el=event.target as Element|null;if(event.isTrusted&&el?.closest('#snap')){const p=event as PointerEvent;const record={type,frame:w._a0Frames,disabled:(document.getElementById('snap') as HTMLButtonElement).disabled,pressed:document.querySelector('#snap')?.getAttribute('aria-pressed'),buttons:p.buttons,physical:!!document.elementFromPoint(p.clientX,p.clientY)?.closest('#snap'),prevented:false};w._a0GestureEvents.push(record);setTimeout(()=>record.prevented=event.defaultPrevented,0);}},true);
   IDBDatabase.prototype.transaction=function(names,mode,options){const tx=txNative.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'&&w._a0GestureArm){w._a0GestureArm=false;let fn:any;Object.defineProperty(tx,'oncomplete',{configurable:true,get:()=>fn,set:v=>{fn=v;}});tx.addEventListener('complete',event=>{w._a0GestureHeld=true;w._a0GestureRelease=()=>{w._a0GestureHeld=false;fn?.call(tx,event);};},{once:true});}return tx;};
  },MASSIF);
  const initial=await returnedPair(A,'reserve-build');await seed(page,initial);await page.locator('#manage-saves').click();const resume=cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});
  // Prepare the actual construction panel BEFORE the synchronising ACK, so
  // runner actionability delays cannot consume the next four-second interval.
  await page.locator('#build').click();await page.locator('[data-build="mur"]').click();const snap=page.locator('#snap');await expect(snap).toBeVisible();await expect(snap).toHaveText('Lié');await expect(snap).toBeEnabled();
  const box=(await snap.boundingBox())!;const centre={x:box.x+box.width/2,y:box.y+box.height/2};await page.mouse.move(centre.x,centre.y);
  await page.evaluate(()=>{(window as any)._a0GestureArm=true;});await expect.poll(async()=>page.evaluate(()=>(window as any)._a0GestureHeld),{timeout:45000}).toBe(true);
  const startInterval=()=>page.evaluate(()=>{const w=window as any;w._a0StartFrames();w._a0GestureEvents=[];w._a0GestureRelease();w._a0GestureArm=true;});
  // Observe from before the genuine acknowledgement, not from a later poll.
  await startInterval();
  const beginPress=async(pressed:string)=>{
   // This single page-side wait and snapshot avoid a second locator's
   // actionability round-trip immediately before the passive deadline.
   const ready=await page.evaluate(({x,y})=>new Promise<any>(resolve=>{const w=window as any;function sample(){const snap=document.getElementById('snap') as HTMLButtonElement;if(w._a0Frames>=2.55||w._a0GestureHeld)resolve({frame:w._a0Frames,disabled:snap.disabled,pressed:snap.getAttribute('aria-pressed'),physical:!!document.elementFromPoint(x,y)?.closest('#snap'),held:w._a0GestureHeld});else requestAnimationFrame(sample);}sample();}),centre);
   expect(ready).toMatchObject({disabled:false,pressed,physical:true,held:false});expect(ready.frame).toBeLessThan(3.2);
   await page.mouse.down();const began=await page.evaluate(()=>(window as any)._a0GestureEvents.at(-1));expect(began).toMatchObject({type:'pointerdown',disabled:false,pressed,buttons:1,physical:true});expect(began.frame).toBeLessThan(4);return began;
  };
  const began=await beginPress('true');
  // Drop the genuine press after crossing the next observed deadline OR after
  // the baseline actually disables its target. Wait in-page to avoid the
  // test runner's polling latency; hold remains within the existing grace.
  const whileDown=await page.evaluate(()=>new Promise<any>(resolve=>{const w=window as any;function sample(){const snap=document.getElementById('snap') as HTMLButtonElement;if(snap.disabled||w._a0Frames>=4.13)resolve({held:w._a0GestureHeld,disabled:snap.disabled,frame:w._a0Frames});else requestAnimationFrame(sample);}sample();}));
  await page.mouse.up();
  const afterRelease=await page.evaluate(()=>({text:document.querySelector('#snap')?.textContent,events:(window as any)._a0GestureEvents}));
  console.log('[real-snap-gesture-crossing-v2]',JSON.stringify({began,whileDown,afterRelease}));
  // A genuine save must still occur after the native click, not be skipped.
  await expect.poll(async()=>page.evaluate(()=>(window as any)._a0GestureHeld),{timeout:30000}).toBe(true);
  await page.evaluate(()=>{(window as any)._a0GestureRelease();});await expect(page.locator('#save')).toBeEnabled({timeout:15000});
  expect(whileDown.disabled,'passive save must not disable the actually held native command before its click').toBe(false);expect(whileDown.held).toBe(false);expect(whileDown.frame).toBeGreaterThanOrEqual(4.13);
  expect(afterRelease.events.some((e:any)=>e.type==='click'&&!e.disabled&&e.physical)).toBe(true);
  await expect(snap).toHaveText('Libre');
 }finally{await page.evaluate(()=>{(window as any)._a0GestureRelease?.();}).catch(()=>{});await ctx.close();}
});

// A new real press is admitted during the already overdue quiet window.
// The clock is observed only; it is never advanced artificially. The
// pointer enters the control before the due frame, then holds across cap.
// Observe actual RAF time (same capped delta as the game) and hold only the
// native IDB completion notification. No clock/state setter or fake gesture.
test('identified overdue quiet cap must not swallow a freshly admitted physical press',async({browser})=>{
 test.setTimeout(180000);const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage();
 try{
  await page.addInitScript(name=>{
   const w=window as any,raf=window.requestAnimationFrame.bind(window),txNative=IDBDatabase.prototype.transaction;
   w._a0GestureArm=false;w._a0GestureHeld=false;w._a0Frames=0;w._a0FrameLast=undefined;w._a0WatchFrames=false;w._a0GestureEvents=[];w._a0FirstDueWall=undefined;
   w._a0StartFrames=()=>{w._a0FirstDueWall=undefined;w._a0Frames=0;w._a0FrameLast=undefined;w._a0WatchFrames=true;};
   const saveDisabled=()=>(document.getElementById('save') as HTMLButtonElement)?.disabled;
   window.requestAnimationFrame=function(cb){return raf(now=>{
    if(w._a0WatchFrames&&now!==w._a0FrameLast){
     if(!saveDisabled()){if(w._a0FrameLast!==undefined)w._a0Frames+=Math.min(.075,Math.max(0,(now-w._a0FrameLast)/1000));w._a0FrameLast=now;if(w._a0Frames>4&&w._a0FirstDueWall===undefined)w._a0FirstDueWall=performance.now();}
     else w._a0FrameLast=undefined; // The first free game frame after ACK has dt=0.
    }
    cb(now);
   });};
   for(const type of ['pointerdown','pointerup','click'])window.addEventListener(type,event=>{const el=event.target as Element|null;if(event.isTrusted&&el?.closest('#snap')){const p=event as PointerEvent;const record={type,frame:w._a0Frames,wall:performance.now(),due:w._a0FirstDueWall,disabled:(document.getElementById('snap') as HTMLButtonElement).disabled,pressed:document.querySelector('#snap')?.getAttribute('aria-pressed'),buttons:p.buttons,physical:!!document.elementFromPoint(p.clientX,p.clientY)?.closest('#snap'),prevented:false};w._a0GestureEvents.push(record);setTimeout(()=>record.prevented=event.defaultPrevented,0);}},true);
   IDBDatabase.prototype.transaction=function(names,mode,options){const tx=txNative.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'&&w._a0GestureArm){w._a0GestureArm=false;let fn:any;Object.defineProperty(tx,'oncomplete',{configurable:true,get:()=>fn,set:v=>{fn=v;}});tx.addEventListener('complete',event=>{w._a0GestureHeld=true;w._a0GestureRelease=()=>{w._a0GestureHeld=false;fn?.call(tx,event);};},{once:true});}return tx;};
  },MASSIF);
  const initial=await returnedPair(A,'reserve-build');await seed(page,initial);await page.locator('#manage-saves').click();const resume=cardFor(page,A).getByRole('button',{name:'Reprendre au Goulet',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});
  // Prepare the actual construction panel BEFORE the synchronising ACK, so
  // runner actionability delays cannot consume the next four-second interval.
  await page.locator('#build').click();await page.locator('[data-build="mur"]').click();const snap=page.locator('#snap');await expect(snap).toBeVisible();await expect(snap).toHaveText('Lié');await expect(snap).toBeEnabled();
  const box=(await snap.boundingBox())!;const centre={x:box.x+box.width/2,y:box.y+box.height/2};await page.mouse.move(centre.x,centre.y);
  await page.evaluate(()=>{(window as any)._a0GestureArm=true;});await expect.poll(async()=>page.evaluate(()=>(window as any)._a0GestureHeld),{timeout:45000}).toBe(true);
  const startInterval=()=>page.evaluate(()=>{const w=window as any;w._a0StartFrames();w._a0GestureEvents=[];w._a0GestureRelease();w._a0GestureArm=true;});
  // Observe from before the genuine acknowledgement, not from a later poll.
  await startInterval();
  // Keep the genuine pointer moving by two CSS pixels within the same
  // enabled control from the near-overdue frame until the *first* due frame
  // is observed. On a slow software renderer a single early move can age
  // out of the 1500ms quiet window before the press actually arrives.
  // This is a setup correction: no clock/time/state mutation and no retry
  // of a swallowed press. The old gate must still cut a known held press
  // at the exact 1200ms absolute deadline.
  await page.evaluate(()=>new Promise<void>(resolve=>{const w=window as any;function sample(){if(w._a0Frames>=3.3)resolve();else requestAnimationFrame(sample);}sample();}));
  let ready:any,x=centre.x+2;
  for(let n=0;n<40;n++){
   await page.mouse.move(x,centre.y);x=x===centre.x+2?centre.x-2:centre.x+2;
   ready=await page.evaluate(({x,y})=>{const w=window as any,snap=document.getElementById('snap') as HTMLButtonElement;return {frame:w._a0Frames,elapsed:performance.now()-w._a0FirstDueWall,due:w._a0FirstDueWall!==undefined,disabled:snap.disabled,pressed:snap.getAttribute('aria-pressed'),physical:!!document.elementFromPoint(x,y)?.closest('#snap'),held:w._a0GestureHeld};},centre);
   expect(ready).toMatchObject({disabled:false,pressed:'true',physical:true,held:false});if(ready.due)break;
  }
  expect(ready.due,'the real first overdue frame must be observed before an admitted physical press').toBe(true);expect(ready.elapsed).toBeLessThan(800);
  await page.mouse.down();const began=await page.evaluate(()=>(window as any)._a0GestureEvents.at(-1));console.log('[real-snap-quiet-cap-v4-setup]',JSON.stringify({ready,began}));expect(began).toMatchObject({type:'pointerdown',disabled:false,pressed:'true',buttons:1,physical:true});expect(began.wall-began.due).toBeGreaterThanOrEqual(0);expect(began.wall-began.due).toBeLessThan(1200);
  const whileDown=await page.evaluate(()=>new Promise<any>(resolve=>{const w=window as any;function sample(){const snap=document.getElementById('snap') as HTMLButtonElement;const elapsed=performance.now()-w._a0FirstDueWall;if(snap.disabled||elapsed>=1270)resolve({held:w._a0GestureHeld,disabled:snap.disabled,frame:w._a0Frames,elapsed});else requestAnimationFrame(sample);}sample();}));
  await page.mouse.up();
  const afterRelease=await page.evaluate(()=>({text:document.querySelector('#snap')?.textContent,events:(window as any)._a0GestureEvents}));
  console.log('[real-snap-quiet-cap-v4]',JSON.stringify({ready,began,whileDown,afterRelease}));
  // A genuine save must still occur after the native click, not be skipped.
  await expect.poll(async()=>page.evaluate(()=>(window as any)._a0GestureHeld),{timeout:30000}).toBe(true);
  await page.evaluate(()=>{(window as any)._a0GestureRelease();});await expect(page.locator('#save')).toBeEnabled({timeout:15000});
  expect(whileDown.disabled,'passive save must not disable the actually held native command before its click').toBe(false);expect(whileDown.held).toBe(false);expect(whileDown.elapsed).toBeGreaterThanOrEqual(1270);
  expect(afterRelease.events.some((e:any)=>e.type==='click'&&!e.disabled&&e.physical)).toBe(true);
  await expect(snap).toHaveText('Libre');
 }finally{await page.evaluate(()=>{(window as any)._a0GestureRelease?.();}).catch(()=>{});await ctx.close();}
});

// Causal browser diagnostic only (append to exact preflight.spec.ts).
test('diagnostic Dent actual construction aim precedes first passive overdue frame',async({browser},info)=>{
 test.setTimeout(180000);const {makeTrialBorrowFullUiRepo}=await import('../../tests/alpine-trial-fixture.ts'),{readIdentifiedDentSave}=await import('../../src/adventure-codec.ts'),{walkingHeight,constructionGround}=await import('../../src/world.ts'),T=await import('three');const q=await makeTrialBorrowFullUiRepo(),raw=q.row.primary,target=q.target;q.close();
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const get=async()=>{const rows=await physical(page,DENT);expect(rows).toHaveLength(1);return rows[0];};const world=(raw:string)=>{const r=readIdentifiedDentSave(raw);if(r.kind!=='composite')throw Error('native Dent');expect(r.session.massif).toBeUndefined();return r.session.cloches.world;};
 try{
  await page.addInitScript(name=>{
   const w=window as any,raf=window.requestAnimationFrame.bind(window),txNative=IDBDatabase.prototype.transaction;
   w._aimArm=false;w._aimHeld=false;w._aimWatch=false;w._aimFrames=0;w._aimLast=undefined;w._aimDue=undefined;w._aimEvents=[];
   const disabled=()=>!!(document.getElementById('save') as HTMLButtonElement)?.disabled;
   w._aimStart=()=>{w._aimFrames=0;w._aimLast=undefined;w._aimDue=undefined;w._aimEvents=[];w._aimWatch=true;};
   window.requestAnimationFrame=function(cb){return raf(now=>{
    if(w._aimWatch&&now!==w._aimLast&&!disabled()){
     if(w._aimLast!==undefined)w._aimFrames+=Math.min(.075,Math.max(0,(now-w._aimLast)/1000));
     w._aimLast=now;if(w._aimFrames>4&&w._aimDue===undefined)w._aimDue=performance.now();
    }else if(disabled())w._aimLast=undefined;
    cb(now);
   });};
   for(const type of ['pointermove','pointerdown','pointerup','click'])window.addEventListener(type,e=>{
    if(!e.isTrusted||!w._aimWatch)return;const p=e as PointerEvent;
    w._aimEvents.push({type,wall:performance.now(),frame:w._aimFrames,due:w._aimDue,saveDisabled:disabled(),target:(e.target as Element)?.id,physical:document.elementFromPoint(p.clientX,p.clientY)?.id,placeDisabled:!!(document.getElementById('place') as HTMLButtonElement)?.disabled,x:p.clientX,y:p.clientY,buttons:p.buttons});
   },true);
   IDBDatabase.prototype.transaction=function(names,mode,options){const tx=txNative.call(this,names,mode,options);if(this.name===name&&mode==='readwrite'&&w._aimArm){w._aimArm=false;let fn:any;Object.defineProperty(tx,'oncomplete',{configurable:true,get:()=>fn,set:v=>{fn=v;}});tx.addEventListener('complete',event=>{w._aimHeld=true;w._aimRelease=()=>{w._aimHeld=false;fn?.call(tx,event);};},{once:true});}return tx;};
  },DENT);
  const source=await seedDentOnly(page,raw),before=world(source.dent.primary);await page.locator('#manage-saves').click();const resume=cardFor(page,A).locator('.alpine-row').filter({hasText:'Dent'}).getByRole('button',{name:'Reprendre au Rivage',exact:true});await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();const scene=page.locator('#scene');await page.locator('#craft').click();const axe=page.locator('[data-recipe="axe"]');await expect(axe).toBeEnabled();await axe.click();await expect.poll(async()=>world((await get()).primary).axe).toBe(true);await page.locator('#close-book').click();await expect(scene).toHaveAttribute('data-axe-version','base');const afterAxe=world((await get()).primary);expect(afterAxe.bag.bois).toBe(before.bag.bois-2);expect(afterAxe.bag.pierre).toBe(before.bag.pierre-2);expect(afterAxe.bag.fibre).toBe(before.bag.fibre-1);
 await expect(page.locator('#gather')).toBeEnabled();await page.locator('#gather').click();await expect.poll(async()=>world((await get()).primary).bag.bois).toBe(afterAxe.bag.bois+2);
 await page.locator('#build').click();await page.locator('[data-build="mur"]').click();const snap=page.locator('#snap');await expect(snap).toBeEnabled();if((await snap.textContent())?.includes('Lié'))await snap.click();await expect(snap).toContainText('Libre');const owner=world((await get()).primary),p=owner.player,h=walkingHeight(owner,p.x,p.z),width=1280,height=720,a=width/height,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.93*.5,camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);camera.position.set(p.x,h+.39+Math.sin(.96)*62,p.z+Math.cos(.96)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);const projected=new T.Vector3(target.x,constructionGround(owner,target.x,target.z),target.z).project(camera),x=(projected.x+1)/2*width,yCss=(1-projected.y)/2*height;await page.mouse.move(x-3,yCss);
  // Synchronise on a genuine Dent passive save completion; no clock or state advanced.
  await page.evaluate(()=>{(window as any)._aimArm=true;});await expect.poll(async()=>page.evaluate(()=>(window as any)._aimHeld),{timeout:45000}).toBe(true);
  await page.evaluate(()=>{const w=window as any;w._aimStart();w._aimRelease();w._aimArm=true;});
  await expect.poll(async()=>page.evaluate(()=>(window as any)._aimFrames),{timeout:45000,intervals:[10,20,30]}).toBeGreaterThanOrEqual(3.45);
  // Actual aim, not a synthetic event; trusted pointermove must occur before first overdue.
  await page.mouse.move(x,yCss);
  const aim=await page.evaluate(()=>{const w=window as any;return w._aimEvents.filter((e:any)=>e.type==='pointermove').at(-1);});
  expect(aim).toMatchObject({type:'pointermove',saveDisabled:false,target:'scene',physical:'scene'});expect(aim.frame).toBeLessThan(4);
  const due=await page.evaluate(()=>new Promise<any>(resolve=>{const w=window as any;function sample(){if(w._aimDue!==undefined){requestAnimationFrame(()=>resolve({due:w._aimDue,wall:performance.now(),frame:w._aimFrames,blocked:(document.getElementById('save') as HTMLButtonElement).disabled,held:w._aimHeld,placeDisabled:(document.getElementById('place') as HTMLButtonElement).disabled,status:document.getElementById('build-placement-status')?.textContent}));}else requestAnimationFrame(sample);}sample();}));
  console.log('[dent-real-aim-overdue]',JSON.stringify({aim,due}));
  expect(due.due-aim.wall).toBeLessThan(1500);expect(due.wall-due.due).toBeLessThan(1200);
  expect(due.blocked,'fresh real construction aim must postpone passive reservation within bounded quiet grace').toBe(false);
  expect(due.status).toContain('Pose possible');expect(due.placeDisabled).toBe(false);
  await page.mouse.click(x,yCss);
  const events=await page.evaluate(()=>(window as any)._aimEvents.slice(-6));console.log('[dent-real-aim-click]',JSON.stringify(events));
  expect(events.some((e:any)=>e.type==='pointerdown'&&!e.saveDisabled&&e.target==='scene'&&e.physical==='scene'&&e.wall-due.due<1200)).toBe(true);
  // The user's actual placement calls save; allow its genuine completion.
  await expect.poll(async()=>page.evaluate(()=>(window as any)._aimHeld),{timeout:45000}).toBe(true);
  await page.evaluate(()=>{(window as any)._aimRelease();});await expect.poll(async()=>world((await get()).primary).buildings.length).toBe(before.buildings.length+1);const built=world((await get()).primary);expect(built.bag.bois).toBe(0);expect(built.bag.fibre).toBe(before.bag.fibre-2);expect(built.serial).toBe(before.serial+1);await source.unchanged();await page.screenshot({path:info.outputPath('dent-only-full-ordinary-game.png')});
 await page.locator('#pause').click();await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect.poll(async()=>page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);const saved=await get();await page.reload();await page.locator('#manage-saves').click();await expect(resume).toBeEnabled({timeout:45000});await resume.click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});expect(sameIdentifiedPair(await get(),saved)).toBe(true);expect(world((await get()).primary).buildings).toEqual(built.buildings);expect(world((await get()).primary).bag).toEqual(built.bag);await source.unchanged();expect(error).toEqual([]);
 }finally{await page.evaluate(()=>{(window as any)._aimRelease?.();}).catch(()=>{});await ctx.close();}
});
