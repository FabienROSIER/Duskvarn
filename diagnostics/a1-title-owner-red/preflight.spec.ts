import {test,expect,type Page} from '@playwright/test';
import {returnedPair} from './fixture.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
const A='11111111-2222-4333-8444-555555555555',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function seed(page:Page,rows:any){await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await page.evaluate(async({rows,DENT,MASSIF})=>{for(const[name,row]of[[DENT,rows.dent],[MASSIF,rows.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await page.reload();await expect(page.locator('#intro')).toBeVisible();}

test('A1A/B RED: empty identified title has no floating panel and both imports in one manager',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true});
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

test('A1A RED: genuine Massif row returned to Goulet must advertise actual location before resume',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true});
 const page=await context.newPage();
 try{
  const rows=await returnedPair(A);await seed(page,rows);
  const row=page.locator('#alpine-resume .alpine-row').filter({hasText:'Massif enneigé · massif-'+A});
  const button=row.getByRole('button',{name:/^Reprendre/});
  await expect(button).toBeEnabled({timeout:45000});
  const beforeLabel=(await button.textContent())?.trim();
  expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);
  expect(sameIdentifiedPair((await physical(page,MASSIF))[0],rows.massif)).toBe(true);
  await page.screenshot({path:info.outputPath('qualified-title-prediction.png')});
  await button.click();
  await expect(page.locator('#intro')).toBeHidden({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();await expect(page.locator('#gather')).toBeVisible();await expect(page.locator('#craft')).toBeVisible();await expect(page.locator('#build')).toBeVisible();
  expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);
  const actual=(await physical(page,MASSIF))[0];const decoded=readIdentifiedMassifChantierSave(actual.primary);
  expect(decoded.kind).toBe('composite');if(decoded.kind!=='composite')throw Error('real native row');
  expect(actual.id).toBe(rows.massif.id);expect(decoded.session.dent?.trip).toBeUndefined();expect(decoded.session.massif?.trip).toBeUndefined();expect(decoded.session.cloches.world.region).toBe('shoal');expect(decoded.session.cloches.world.nav.mode).toBe('moored');
  await page.screenshot({path:info.outputPath('actual-native-goulet-normal-hud.png')});
  console.log('actual Massif identity row / native returned region / CTA',JSON.stringify({id:actual.id,region:decoded.session.cloches.world.region,beforeLabel,steps:rows.steps}));
  expect(beforeLabel).toBe('Reprendre au Goulet');
 }finally{await context.close();}
});
