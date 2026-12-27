import {expect,test} from '@playwright/test';
import {makeTrialArrivalRow} from './alpine-trial-fixture.ts';
import {readNativeMassifChantierSave} from '../src/expedition-save.ts';
test('Massif : vrai accostage tactile, Combe sans activation, carnet durable',async({browser},info)=>{
 test.setTimeout(180000);const initial=await makeTrialArrivalRow(),name='duskvarn-lab-native-massif-chantier-v11';
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage();
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const get=()=>page.evaluate(({name,id})=>new Promise<any>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('carnets','readonly').objectStore('carnets').get(id);r.onsuccess=()=>{db.close();resolve(r.result);};r.onerror=()=>reject(r.error);};}),{name,id:initial.id});
 try{
 await page.goto('/');await page.evaluate(({name,initial})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const s=q.result.createObjectStore('carnets',{keyPath:'id'});s.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').put(initial);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>reject(t.error);};}),{name,initial});
 await page.goto('/');await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();
 const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-alpine-frame','massif');
 const accost=overlay.getByRole('button',{name:'Accoster',exact:true});await expect(accost).toBeEnabled();
 let abort=true;await page.route(u=>/CombeAlpine(?:-[A-Za-z0-9_-]+)?\.glb$/i.test(u.pathname),r=>abort?r.abort():r.continue());
 await accost.tap();await expect(overlay.getByRole('status')).toContainText('Action refusée');expect(await get()).toEqual(initial);
 abort=false;await accost.tap();await expect.poll(async()=>(await get()).revision).toBe(initial.revision+1);
 const landed=await get();expect(landed.backup).toBe(initial.primary);const read=readNativeMassifChantierSave(landed.primary);if(read.kind!=='composite')throw Error('carte invalide');
 expect(read.session.massifCamp?.nodes?.map(n=>n.left)).toEqual([6,5,5,3]);await expect(overlay.getByRole('button',{name:'Activer la Combe'})).toHaveCount(0);
 const repair=overlay.getByRole('button',{name:/Réparer · 3 bois/});await expect(repair).toBeDisabled();await expect(repair).toContainText('rampe');
 await page.setViewportSize({width:320,height:568});await overlay.getByRole('button',{name:'Carnet',exact:true}).tap();await expect(overlay.getByRole('img',{name:'Carte alpine · repères connus'})).toBeVisible();await expect(overlay.getByRole('region',{name:'Carnet ordinaire'})).toContainText('Combe');
 expect(await get()).toEqual(landed);await page.screenshot({path:info.outputPath('combe-carnet-portrait.png')});await overlay.getByRole('button',{name:'Fermer',exact:true}).tap();await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).tap();await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');const resumed=readNativeMassifChantierSave((await get()).primary);if(resumed.kind!=='composite')throw Error('reprise');expect(resumed.session.massifCamp!.nodes!.map(n=>n.left)).toEqual([6,5,5,3]);expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
