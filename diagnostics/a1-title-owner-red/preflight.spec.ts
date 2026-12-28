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
