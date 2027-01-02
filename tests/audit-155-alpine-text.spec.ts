import {test,expect,type Page,type Locator} from '@playwright/test';
import {makeTrialMassifRow} from './alpine-trial-fixture.ts';
import {readNativeMassifChantierSave} from '../src/expedition-save.ts';
const dbName='duskvarn-lab-native-massif-chantier-v11';
const font=(l:Locator)=>l.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
async function tap(p:Page,l:Locator){
 await l.scrollIntoViewIfNeeded();
 const bounds=await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,inside:r.left>=-.5&&r.right<=innerWidth+.5&&r.top>=-.5&&r.bottom<=innerHeight+.5,hit:e.contains(h)};});
 expect(bounds.inside&&bounds.hit&&bounds.w>=44&&bounds.h>=44,await l.textContent()??'').toBe(true);
 await p.touchscreen.tap(bounds.x,bounds.y);
}
for(const viewport of [{width:320,height:480},{width:640,height:360}]){
 test('Massif texte agrandi '+viewport.width+' : carnet, choix et réparation payée',async({browser},info)=>{
  test.setTimeout(180000);const initial=await makeTrialMassifRow(),ctx=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage();
  const get=()=>page.evaluate(({name,id})=>new Promise<any>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('carnets','readonly').objectStore('carnets').get(id);r.onsuccess=()=>{db.close();resolve(r.result);};r.onerror=()=>reject(r.error);};}),{name:dbName,id:initial.id});
  try{
   await page.goto('/');await page.evaluate(({name,initial})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const s=q.result.createObjectStore('carnets',{keyPath:'id'});s.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').put(initial);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>reject(t.error);};}),{name:dbName,initial});await page.goto('/');
   const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();await resume.tap();
   const overlay=page.locator('#alpine-overlay'),status=overlay.getByRole('status'),repair=overlay.getByRole('button',{name:'Réparer · 3 bois'}),journal=overlay.getByRole('button',{name:'Carnet',exact:true}),save=overlay.getByRole('button',{name:'Sauver',exact:true}),panel=overlay.getByRole('region',{name:'Carnet ordinaire'});
   await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif');await expect(repair).toBeEnabled();
   const base=await Promise.all([status,repair,journal,save].map(font)),root=await font(page.locator('html'));
   await journal.tap();await expect(panel).toBeVisible();const baseLegend=await font(panel.locator('.alpine-chart-legend button').first());await panel.getByRole('button',{name:'Fermer',exact:true}).tap();
   await page.evaluate(px=>document.documentElement.style.fontSize=px*2+'px',root);await expect.poll(()=>font(page.locator('html'))).toBe(root*2);expect(page.viewportSize()).toEqual(viewport);
   const report=await overlay.evaluate(e=>{const boxes=[...e.querySelectorAll<HTMLElement>('.alpine-readout,.alpine-move,.alpine-cameras button,.alpine-commands button')].filter(n=>n.getClientRects().length);return boxes.map(n=>{const r=n.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {text:n.textContent,cls:n.className,x:r.x,y:r.y,w:r.width,h:r.height,font:getComputedStyle(n).fontSize,scrollHeight:n.scrollHeight,clientHeight:n.clientHeight,hit:n.contains(h),overlap:boxes.filter(q=>q!==n&&Math.min(q.getBoundingClientRect().right,r.right)>Math.max(q.getBoundingClientRect().left,r.left)+.5&&Math.min(q.getBoundingClientRect().bottom,r.bottom)>Math.max(q.getBoundingClientRect().top,r.top)+.5).map(q=>q.textContent)};});});
   console.log('alpine-200',JSON.stringify({viewport,base,report}));await page.screenshot({path:info.outputPath('alpine-200.png')});
   for(const [i,l] of [status,repair,journal,save].entries())expect.soft(await font(l)/base[i]!,await l.textContent()??'').toBeGreaterThanOrEqual(1.99);
   await tap(page,journal);await expect(panel).toBeVisible();await expect(panel).toContainText('Plancher incomplet : 3 bois rendent l’établi accessible.');
   const mark=panel.locator('.alpine-chart-legend button').first();expect.soft(await font(mark)/baseLegend).toBeGreaterThanOrEqual(1.99);await tap(page,mark);await expect(mark).toHaveAttribute('aria-pressed','true');
   await tap(page,panel.getByRole('button',{name:'Fermer',exact:true}));expect(await get()).toEqual(initial);
   await tap(page,repair);await expect.poll(async()=>(await get()).revision).toBe(initial.revision+1);
   const paid=await get(),before=readNativeMassifChantierSave(initial.primary),after=readNativeMassifChantierSave(paid.primary);if(before.kind!=='composite'||after.kind!=='composite')throw Error('save');
   expect(paid.backup).toBe(initial.primary);expect(after.session.cloches.world.bag.bois).toBe(before.session.cloches.world.bag.bois-3);expect(JSON.parse(paid.primary).modules.massifChantier.data.phase).toBe('restaure');
   await tap(page,save);await expect.poll(async()=>(await get()).revision).toBe(paid.revision+1);await page.reload();await expect(resume).toBeEnabled();await resume.tap();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif');await expect(repair).toBeHidden();
  }finally{await ctx.close();}
 });
}
