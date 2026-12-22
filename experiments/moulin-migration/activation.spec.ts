import {readFile} from 'node:fs/promises';
import {expect,test,type Page} from '@playwright/test';
import {moulinMigrationFixture} from '../../tests/moulin-migration-fixture.ts';
import {waitInPlace} from '../../tests/stationary-clock.ts';
import {saveClochesSession} from '../../src/cloches-session.ts';
import {MOULIN_MIGRATION_DB,type MoulinRecord} from '../../src/moulin-store.ts';

const LAB='duskvarn-lab-migration-v9-1',ORDINARY='duskvarn-v1-1';
const initial=moulinMigrationFixture().s,legacy=saveClochesSession(initial),orig=[legacy+'\n','\n'+legacy];
async function seed(p:Page,bytesOnLoad=true){
 const now=new Date('2026-12-22T13:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
 await p.addInitScript(({key,normal,orig,legacy,load})=>{
  if(load&&localStorage.getItem(key)===null){localStorage.setItem(key,orig[0]);localStorage.setItem(key+'-backup',orig[1]);}
  if(localStorage.getItem(normal)===null){localStorage.setItem(normal,legacy);localStorage.setItem(normal+'-backup',legacy+'\n');}
 },{key:LAB,normal:ORDINARY,orig,legacy,load:bytesOnLoad});
}
const oldBytes=(p:Page)=>p.evaluate(({key,normal})=>[key,key+'-backup',normal,normal+'-backup'].map(k=>localStorage.getItem(k)),{key:LAB,normal:ORDINARY});
const rows=(p:Page)=>p.evaluate(dbName=>new Promise<MoulinRecord[]>((resolve,reject)=>{
 const q=indexedDB.open(dbName);
 q.onerror=()=>reject(q.error);
 q.onsuccess=()=>{
  const db=q.result,r=db.transaction('carnets').objectStore('carnets').getAll();
  r.onerror=()=>{db.close();reject(r.error);};r.onsuccess=()=>{db.close();resolve(r.result);};
 };
}),MOULIN_MIGRATION_DB);
async function hit(p:Page,sel:string){
 const l=p.locator(sel);await expect(l).toBeEnabled();await l.scrollIntoViewIfNeeded();
 const b=(await l.boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;
 expect(await l.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}),sel).toBe(true);
 await p.touchscreen.tap(x,y);await waitInPlace(p,165);
}
async function camp(p:Page){
 await hit(p,'#craft');await hit(p,'#workshop nav button:text-is("Camp")');
}
async function openMenu(p:Page){
 await hit(p,'#manage-saves');await expect(p.locator('#moulin-derives')).toContainText('Copies v10');
}
async function prepare(p:Page){
 await p.goto('/');await expect(p.locator('#lab-moulin-note')).toContainText('migration Moulin v10');
 await openMenu(p);await expect(p.locator('#moulin-derives')).toContainText('Aucune copie montée ou importée');
 await hit(p,'#close-carnets');await hit(p,'#continue');await camp(p);
 await hit(p,'[data-moulin=install]');await expect(p.locator('#moulin-confirm-info')).toContainText('reste');
}
test('320 tactile : import ancien exact, activation payée, deux copies v10, reprise et démontage',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await ctx.newPage();await seed(p,false);await p.goto('/');await openMenu(p);
 await p.locator('#carnet-import').setInputFiles({name:'original-v9.json',mimeType:'application/json',buffer:Buffer.from(orig[0])});
 await expect(p.locator('#carnet-message')).toContainText('Partie importée');
 await expect.poll(()=>oldBytes(p)).toEqual([orig[0],null,legacy,legacy+'\n']);
 await hit(p,'#close-carnets');await hit(p,'#continue');await camp(p);
 const install=p.locator('[data-moulin=install]');
 await expect(install).toHaveAccessibleName('Installer le moulin');
 await hit(p,'[data-moulin=install]');await expect(p.locator('#moulin-confirm-info')).toContainText('restent intacts');
 await expect(install).toHaveAccessibleDescription(/nouvelle sauvegarde.*coût.*d’origine.*secours/);
 await expect(p.locator('#moulin-confirm-info')).toBeVisible();
 expect(await rows(p)).toHaveLength(0);
 await hit(p,'[data-moulin=install]');
 await expect(p.locator('#workshop')).toBeHidden();
 await expect(p.locator('#scene')).toHaveAttribute('data-moulin-modele','blender');
 const derived=(await rows(p))[0];
 expect(JSON.parse(derived.primary)).toMatchObject({version:10,requires:['moulin-relais.v1'],prior:{version:9}});
 expect(derived.primary).toBe(derived.backup);expect(derived.revision).toBe(1);
 expect(JSON.parse(derived.primary).prior.bag.bois).toBe(initial.world.bag.bois-2);
 expect(await oldBytes(p)).toEqual([orig[0],null,legacy,legacy+'\n']);
 await hit(p,'#pause');await expect(p.locator('#slot-choice')).toBeHidden();
 await hit(p,'#return-title');await expect(p.locator('#intro')).toBeVisible();
 await openMenu(p);await p.screenshot({path:info.outputPath('original-et-copie-v10.png')});
 await hit(p,'#moulin-derives button:text-is("Reprendre la copie")');
 await camp(p);await expect(p.locator('#moulin-visual')).toHaveText('Moulin prêt.');await hit(p,'[data-moulin=uninstall]');
 await expect.poll(async()=>JSON.parse((await rows(p))[0].primary)).toMatchObject({version:10,moulin:null});
 expect(JSON.parse((await rows(p))[0].primary).prior.bag.bois).toBe(initial.world.bag.bois);
 expect(await oldBytes(p)).toEqual([orig[0],null,legacy,legacy+'\n']);
 }finally{await ctx.close();}
});

test('844 tactile : abort IDB réel et onglet obsolète n’effacent ni secours ni original',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await ctx.newPage();await seed(p);
 await p.addInitScript(dbName=>{
  const original=IDBDatabase.prototype.transaction,w=window as Window&{failNextMoulinCommit?:boolean};
  IDBDatabase.prototype.transaction=function(...args:Parameters<IDBDatabase['transaction']>){
   const tx=original.apply(this,args);
   if(this.name===dbName&&args[1]==='readwrite'&&w.failNextMoulinCommit){
    w.failNextMoulinCommit=false;queueMicrotask(()=>{try{tx.abort();}catch{}});
   }
   return tx;
  };
 },MOULIN_MIGRATION_DB);
 await prepare(p);
 await p.evaluate(()=>{(window as Window&{failNextMoulinCommit?:boolean}).failNextMoulinCommit=true;});
 await hit(p,'[data-moulin=install]');
 await expect(p.locator('#book-note')).toContainText('Copie non enregistrée');
 expect(await rows(p)).toHaveLength(0);
 expect(await oldBytes(p)).toEqual([...orig,legacy,legacy+'\n']);
 await hit(p,'[data-moulin=install]');await hit(p,'[data-moulin=install]');
 await expect(p.locator('#workshop')).toBeHidden();
 const other=await ctx.newPage();await seed(other);await other.goto('/');await openMenu(other);
 await hit(other,'#moulin-derives button:text-is("Reprendre la copie")');
 await camp(p);await hit(p,'[data-moulin=uninstall]');
 await expect.poll(async()=>JSON.parse((await rows(p))[0].primary).moulin).toBeNull();
 const saved=(await rows(p))[0];
 await hit(other,'#pause');await hit(other,'#save');
 await expect(other.locator('#save-conflict')).toBeVisible();
 expect((await rows(p))[0]).toEqual(saved);
 expect(await oldBytes(p)).toEqual([...orig,legacy,legacy+'\n']);
 }finally{await ctx.close();}
});

test('une lecture tardive du dérivé ne rouvre pas une partie après fermeture et reprise de l’original',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await ctx.newPage();await seed(p);
 await p.addInitScript(()=>{
  const get=IDBObjectStore.prototype.get,descriptor=Object.getOwnPropertyDescriptor(IDBRequest.prototype,'onsuccess')!;
  const w=window as Window&{holdDerivedGet?:boolean;releaseDerivedGet?:()=>void};
  IDBObjectStore.prototype.get=function(key:IDBValidKey|IDBKeyRange){
   const req=get.call(this,key);
   if(this.name==='carnets'&&w.holdDerivedGet){
    w.holdDerivedGet=false;
    Object.defineProperty(req,'onsuccess',{configurable:true,set(listener:(ev:Event)=>void){
     descriptor.set!.call(req,(ev:Event)=>{w.releaseDerivedGet=()=>listener.call(req,ev);});
    }});
   }
   return req;
  };
 });
 await prepare(p);await hit(p,'[data-moulin=install]');await expect(p.locator('#workshop')).toBeHidden();
 await hit(p,'#pause');await hit(p,'#return-title');await openMenu(p);
 await p.evaluate(()=>{(window as Window&{holdDerivedGet?:boolean}).holdDerivedGet=true;});
 await hit(p,'#moulin-derives button:text-is("Reprendre la copie")');
 await expect.poll(()=>p.evaluate(()=>!!(window as Window&{releaseDerivedGet?:()=>void}).releaseDerivedGet)).toBe(true);
 await hit(p,'#close-carnets');await hit(p,'#continue');
 await p.evaluate(()=>{(window as Window&{releaseDerivedGet?:()=>void}).releaseDerivedGet?.();});
 await waitInPlace(p,900);
 await expect(p.locator('#scene')).not.toHaveAttribute('data-moulin-modele','blender');
 await hit(p,'#pause');await expect(p.locator('#slot-choice')).toBeVisible();
 }finally{await ctx.close();}
});

test('si un autre onglet change l’original après le préflight, le commit garde la copie mais ne bascule pas',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await ctx.newPage();await seed(p);
 await p.addInitScript(dbName=>{
  const txNative=IDBDatabase.prototype.transaction,descriptor=Object.getOwnPropertyDescriptor(IDBTransaction.prototype,'oncomplete')!;
  const w=window as Window&{holdDerivedCommit?:boolean;releaseDerivedCommit?:()=>void};
  IDBDatabase.prototype.transaction=function(...args:Parameters<IDBDatabase['transaction']>){
   const tx=txNative.apply(this,args);
   if(this.name===dbName&&args[1]==='readwrite'&&w.holdDerivedCommit){
    w.holdDerivedCommit=false;
    Object.defineProperty(tx,'oncomplete',{configurable:true,set(listener:(ev:Event)=>void){
     descriptor.set!.call(tx,(ev:Event)=>{w.releaseDerivedCommit=()=>listener.call(tx,ev);});
    }});
   }
   return tx;
  };
 },MOULIN_MIGRATION_DB);
 await prepare(p);
 await p.evaluate(()=>{(window as Window&{holdDerivedCommit?:boolean}).holdDerivedCommit=true;});
 await hit(p,'[data-moulin=install]');
 await expect.poll(()=>p.evaluate(()=>!!(window as Window&{releaseDerivedCommit?:()=>void}).releaseDerivedCommit)).toBe(true);
 const other=await ctx.newPage();await other.goto('/');
 const edited=orig[0]+' ';
 await other.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:LAB,raw:edited});
 await p.evaluate(()=>{(window as Window&{releaseDerivedCommit?:()=>void}).releaseDerivedCommit?.();});
 await expect(p.locator('#book-note')).toContainText('Copie v10 créée depuis l’instant confirmé');
 await expect(p.locator('#book-note')).toContainText('L’original a changé pendant l’attente');
 await expect(p.locator('#workshop')).toBeVisible();
 expect(await oldBytes(p)).toEqual([edited,orig[1],legacy,legacy+'\n']);
 expect(await rows(p)).toHaveLength(1);
 expect(JSON.parse((await rows(p))[0].primary).version).toBe(10);
 }finally{await ctx.close();}
});

test('rollback .109 récupérée et échanges v10 réels par accueil et Pause',async({browser},info)=>{
 test.skip(process.env.DUSK_ROLLBACK_109!=='1','Servir les octets Pages .109 récupérés sous /ancien dans le build éphémère.');
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await ctx.newPage();await seed(p);
 await prepare(p);await hit(p,'[data-moulin=install]');await expect(p.locator('#workshop')).toBeHidden();
 await hit(p,'#pause');
 const file=async(sel:string)=>{
  const waiting=p.waitForEvent('download');await hit(p,sel);const download=await waiting;
  return readFile((await download.path())!);
 };
 const pauseExport=await file('#export');
 expect(JSON.parse(pauseExport.toString())).toMatchObject({version:10,requires:['moulin-relais.v1']});
 await hit(p,'#return-title');await openMenu(p);
 const titleExport=await file('#moulin-derives button:text-is("Exporter principal")');
 expect(JSON.parse(titleExport.toString())).toMatchObject({version:10,requires:['moulin-relais.v1']});
 await p.locator('#carnet-import').setInputFiles({name:'depuis-pause.json',mimeType:'application/json',buffer:pauseExport});
 await expect(p.locator('#carnet-message')).toContainText('Partie importée');
 await expect.poll(async()=> (await rows(p)).filter(row=>!row.origin).map(row=>row.primary)).toContain(pauseExport.toString());
 await hit(p,'#moulin-derives button:text-is("Reprendre la copie") >> nth=0');await hit(p,'#pause');
 await p.locator('#import').setInputFiles({name:'depuis-accueil.json',mimeType:'application/json',buffer:titleExport});
 await expect(p.locator('#pause-panel')).toBeHidden();
 await expect(p.locator('#notice')).toContainText('moulin v10');
 const migrated=await rows(p);
 expect(migrated).toHaveLength(3);
 expect(migrated.filter(row=>!row.origin).map(row=>row.backup)).toContain(titleExport.toString());
 const originals=await oldBytes(p);
 expect(originals).toEqual([...orig,legacy,legacy+'\n']);
 expect((await (await p.request.get('/ancien/build.txt')).text()).trim()).toBe('5790b0e10410ea46fd4b43748f8eefaedaeed46d');
 await p.goto('/ancien/index.html');
 await expect(p.locator('#release-version')).toContainText('0.1.109');
 await expect(p.locator('#continue')).toBeVisible();
 await hit(p,'#manage-saves');
 await p.locator('#carnet-import').setInputFiles({name:'moulin-public-v10.json',mimeType:'application/json',buffer:titleExport});
 await expect(p.locator('#carnet-message')).toContainText('version plus récente');
 expect(await oldBytes(p)).toEqual(originals);
 expect(await rows(p)).toEqual(migrated);
 await p.screenshot({path:info.outputPath('109-refuse-export-v10.png')});
 await hit(p,'#close-carnets');await expect(p.locator('#continue')).toBeVisible();
 await hit(p,'#continue');await hit(p,'#pause');
 const beforeOldPause=await oldBytes(p);
 await p.locator('#import').setInputFiles({name:'moulin-public-v10-pause.json',mimeType:'application/json',buffer:pauseExport});
 await expect(p.locator('#pause-feedback')).toContainText('version plus récente');
 expect(await oldBytes(p)).toEqual(beforeOldPause);
 expect(await rows(p)).toEqual(migrated);
 await p.goto('/');await openMenu(p);await expect(p.locator('#moulin-derives button:text-is("Reprendre la copie")')).toHaveCount(3);
 expect(await rows(p)).toEqual(migrated);
 }finally{await ctx.close();}
});

test('320 tactile : fermer la carte au bas des stocks après un vrai balayage',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
 const p=await ctx.newPage();await seed(p);await p.goto('/');await openMenu(p);
 await expect(p.locator('#moulin-derives')).toContainText('Aucune copie montée ou importée');
 expect(await rows(p)).toHaveLength(0);await hit(p,'#close-carnets');await hit(p,'#continue');
 const close=p.locator('#map-close'), summary=p.locator('#map-relays summary');
 const scroll=p.locator('#map-panel [data-chart-scroll]');
 await hit(p,'#map-open');await expect(close).toBeFocused();
 await hit(p,'#map-view');const before=await oldBytes(p);
 await expect(scroll).toHaveCount(1);await hit(p,'#map-relays summary');
 await expect(summary.locator('..')).toHaveAttribute('open','');
 const stats=()=>scroll.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight}));
 const start=await stats();expect(start.total-start.height).toBeGreaterThan(10);
 const cdp=await ctx.newCDPSession(p);
 const swipe=async()=>{
  const r=(await scroll.boundingBox())!,x=r.x+r.width*.73,y=r.y+r.height*.89;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=12;i++){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-r.height*.76*i/12}]});
   await p.waitForTimeout(22);
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(260);
 };
 // hit() above made the section toggle reachable; begin a real swipe from the top.
 await scroll.evaluate(el=>el.scrollTo(0,0));await swipe();await swipe();
 const bottom=await stats();expect(bottom.top).toBeGreaterThan(10);
 expect(bottom.top+bottom.height).toBeGreaterThanOrEqual(bottom.total-2);
 const foot=p.locator('#map-relays > p');await expect(foot).toBeInViewport({ratio:1});
 await expect(p.locator('[data-relay=shoal]')).toContainText('Casier');
 await expect(close).toBeInViewport({ratio:1});
 const button=(await close.boundingBox())!;expect(button.height).toBeGreaterThanOrEqual(44);
 expect(button.y+button.height).toBeLessThan((await foot.boundingBox())!.y);
 await p.screenshot({path:info.outputPath('carte-stocks-fermer-320.png')});
 // No scrollIntoViewIfNeeded here: the close target must already be tappable.
 await p.touchscreen.tap(button.x+button.width/2,button.y+button.height/2);
 await expect(p.locator('#map-panel')).toBeHidden();await expect(p.locator('#map-open')).toBeFocused();
 expect(await oldBytes(p)).toEqual(before);expect(await rows(p)).toHaveLength(0);
 }finally{await ctx.close();}
});
