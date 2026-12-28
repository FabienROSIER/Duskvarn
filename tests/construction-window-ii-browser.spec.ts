import {test,expect,type Page,type Locator} from '@playwright/test';
import {newWorld,place,canPlace,manage,stock,serialize,restore,buildingBaseHeight,salvageText} from '../src/world.ts';
import {windowMountKey} from '../src/fenetre-display.ts';
import {windowIIMountKey} from '../src/fenetre-ii-blender.ts';
import {readFileSync} from 'node:fs';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',asset=/\/assets\/mur-fenetre-ii-[^?]+\.glb(?:\?.*)?$/;
function camp(){
 const s=newWorld(42);s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...stock(s),planche:8,corde:5};
 const p={x:s.spawn.x,z:s.spawn.z+2.2};let bench=false;
 for(const dx of [-2.8,-2.4,2.4,2.8])for(const dz of [-1,-.5,.5,1]){
  if(bench)continue;const q={x:p.x+dx,z:p.z+dz};
  if(Math.hypot(dx,dz)<=3.5&&Math.hypot(q.x-s.player.x,q.z-s.player.z)<=3.5&&canPlace(s,'etabli',q,0).ok){expect(place(s,'etabli',q,0).ok).toBe(true);bench=true;}
 }
 expect(bench).toBe(true);expect(place(s,'fenetre',p,0).ok).toBe(true);const b=s.buildings.at(-1)!;return {s,b,id:b.id};
}
function upgraded(closed=false){
 const {s,id}=camp(),rawI=serialize(s);expect(manage(s,id,'upgrade-window').ok).toBe(true);
 if(closed)expect(manage(s,id,'close-window').ok).toBe(true);
 return {s,id,rawI,rawII:serialize(s)};
}
const read=async(page:Page,id='1')=>restore(await page.evaluate(k=>localStorage.getItem(k)!,'duskvarn-v1-'+id))!;
async function saves(page:Page,raw:string,backup?:string){
 await page.addInitScript(({key,raw,backup})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(backup&&!localStorage.getItem(key+'-backup'))localStorage.setItem(key+'-backup',backup);},{key,raw,backup});
}
async function hit(e:Locator){
 await e.scrollIntoViewIfNeeded();
 // One actual IntersectionObserver sample (including ancestor clipping), bounds and five
 // hit points in the same callback. No force-click, no weaker ratio or target size.
 try{await expect.poll(()=>e.evaluate(node=>new Promise(resolve=>{
  const observer=new IntersectionObserver(([entry])=>{
   observer.disconnect();const b=node.getBoundingClientRect();
   resolve({ratio:entry.intersectionRatio,wide:b.width>=44,tall:b.height>=44,hits:[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].map(([x,y])=>node.contains(document.elementFromPoint(b.left+x*b.width,b.top+y*b.height)))});
  },{threshold:[0,1]});observer.observe(node);
 }))).toEqual({ratio:1,wide:true,tall:true,hits:[true,true,true,true,true]});}catch(error){
  const geometry=await e.evaluate(node=>new Promise(resolve=>{
   const rect=(r:DOMRectReadOnly|null)=>r&&({x:r.x,y:r.y,width:r.width,height:r.height,top:r.top,bottom:r.bottom,left:r.left,right:r.right});
   const observer=new IntersectionObserver(([entry])=>{observer.disconnect();const parents=[];for(let p=node.parentElement;p;p=p.parentElement){const css=getComputedStyle(p);parents.push({tag:p.tagName,id:p.id,cls:p.className,rect:rect(p.getBoundingClientRect()),scrollTop:p.scrollTop,scrollHeight:p.scrollHeight,clientHeight:p.clientHeight,overflow:css.overflow,scrollPaddingBlock:css.scrollPaddingBlock,paddingBlock:css.paddingBlock});}
    resolve({text:node.textContent,ratio:entry.intersectionRatio,target:rect(entry.boundingClientRect),intersection:rect(entry.intersectionRect),root:rect(entry.rootBounds),parents,scrollMarginBlock:getComputedStyle(node).scrollMarginBlock,window:{w:innerWidth,h:innerHeight,dpr:devicePixelRatio},active:document.activeElement?.textContent?.slice(0,100)});
   },{threshold:[0,1]});observer.observe(node);
  }));console.log('WINDOW-II-CLIP '+JSON.stringify(geometry));throw error;
 }
}
async function exportRaw(page:Page,raw:string){
 const waiting=page.waitForEvent('download');await page.locator('#export').click();const d=await waiting;expect(readFileSync((await d.path())!,'utf8')).toBe(raw);
}
const owner=(page:Page,id:string)=>page.locator('.camp-card[data-camp-owner="'+id+'"]');
async function modelPose(page:Page,s:ReturnType<typeof newWorld>,id:string){
 const b=s.buildings.find(o=>o.id===id)!;const canvas=page.locator('#scene'),v=b.windowShutters;
 // Same four exact mounted witnesses, read atomically from the live canvas.
 await expect.poll(()=>canvas.evaluate(node=>({
  count:node.getAttribute('data-fenetre-i-i-rendus'),ii:node.getAttribute('data-fenetre-i-i-mounted'),
  all:node.getAttribute('data-fenetre-mounted'),poses:JSON.parse(node.getAttribute('data-fenetre-i-i-poses')??'[]')
 }))).toEqual({count:'1',ii:windowIIMountKey(s),all:windowMountKey(s),poses:[{id,x:b.x,y:buildingBaseHeight(s,b),z:b.z,a:b.a,windowShutters:v,leafX:v==='closed'?[.55,-.55]:[0,0]}]});
}
for(const [width,height,touch] of [[320,480,true],[844,390,true],[1280,720,false]] as const)test.describe(`Fenêtre II ${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
 test('vrai aperçu II, refus sans débit, amélioration unique, volets réversibles, reprise et remboursement',async({page},info)=>{
  // Desktop software-rendered full flow measured >120s twice; keep all local waits, mobile still 120s.
  test.setTimeout(width===1280?180000:120000);
  const {s,id,b}=camp(),originalStock={...stock(s)},canvas=page.locator('#scene'),act=(l:Locator)=>touch?l.tap():l.click();
  let fail=width===320;const requests:string[]=[];
  await page.route(asset,r=>{requests.push(r.request().url());return fail?r.abort():r.continue();});
  await saves(page,serialize(s));await page.goto('/');await act(page.locator('#continue'));await waitRefugeReady(page);
  await expect(canvas).toHaveAttribute('data-fenetre-mounted',windowMountKey(s),{timeout:20000});
  if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled();await act(page.locator('#resume'));}
  await act(page.locator('#craft'));await act(page.getByRole('button',{name:'Camp',exact:true}));
  const card=owner(page,id),preview=card.locator('[data-window-upgrade-preview]'),confirm=card.locator('[data-window-upgrade-confirm]'),panel=card.locator('[data-window-upgrade-panel]');
  await expect(card.locator('strong')).toContainText('Mur à fenêtre I');await expect(card.locator('strong use')).toHaveAttribute('href','#plan-fenetre');
  await hit(preview);await act(preview);await expect(panel).toBeVisible();
  if(fail){
   await expect(canvas).toHaveAttribute('data-fenetre-i-i','indisponible');await expect(confirm).toBeDisabled();
   await expect(panel.locator('[data-window-upgrade-status]')).toContainText('Aucun matériau débité');
   const denied=await read(page);expect(denied.buildings).toEqual(s.buildings);expect(stock(denied)).toEqual(originalStock);expect(denied.bag).toEqual(s.bag);
   fail=false;const retry=panel.locator('[data-window-upgrade-retry]');await hit(retry);await act(retry);
  }
  await expect(canvas).toHaveAttribute('data-fenetre-i-i','blender',{timeout:20000});
  await expect.poll(()=>panel.evaluate((node,owner)=>{
   const canvas=document.getElementById('scene')!;
   return {owner:canvas.getAttribute('data-fenetre-i-i-preview'),selected:node.getAttribute('data-window-upgrade-panel')===owner,
    state:node.getAttribute('data-state'),images:[...node.querySelectorAll('img')].map(img=>img.naturalWidth>0),
    old:canvas.getAttribute('data-fenetre-mounted'),count:canvas.getAttribute('data-fenetre-i-i-rendus')};
  },id)).toEqual({owner:id,selected:true,state:'valide',images:[true,true],old:windowMountKey(s),count:'0'});
  if(width===320)expect(requests.some(u=>new URL(u).searchParams.get('retry')==='2')).toBe(true);
  await page.screenshot({path:info.outputPath('fenetre-ii-preview.png')});
  await hit(confirm);await act(confirm);await expect(card.locator('strong')).toContainText('Mur à fenêtre II');
  await expect(card.locator('strong use')).toHaveAttribute('href','#plan-fenetre2');
  let now=await read(page);expect(now.buildings.find(o=>o.id===id)).toEqual({...b,windowShutters:'open'});
  expect(stock(now)).toEqual({...originalStock,planche:originalStock.planche-2,corde:originalStock.corde-1});expect(now.bag).toEqual(s.bag);expect(now.buildings.length).toBe(s.buildings.length);
  await modelPose(page,now,id);await expect(card.locator('[data-window-upgrade-preview]')).toHaveCount(0);
  await act(page.locator('#close-book'));await page.screenshot({path:info.outputPath('fenetre-ii-open.png')});
  await act(page.locator('#craft'));await expect(page.getByRole('button',{name:'Camp',exact:true})).toHaveAttribute('aria-pressed','true');const close=card.getByRole('button',{name:'Fermer les volets',exact:true});await hit(close);await act(close);
  now=await read(page);expect(now.buildings.find(o=>o.id===id)?.windowShutters).toBe('closed');expect(stock(now)).toEqual({...originalStock,planche:originalStock.planche-2,corde:originalStock.corde-1});
  await modelPose(page,now,id);await expect(card).toContainText('Volets fermés · coupe-vent du Goulet selon la position, sans protection de combat.');
  await act(page.locator('#close-book'));await page.screenshot({path:info.outputPath('fenetre-ii-closed.png')});
  await act(page.locator('#pause'));await act(page.locator('#save'));const before=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  await page.reload();await act(page.locator('#continue'));await expect(page.locator('#pause-panel')).toBeVisible();
  await modelPose(page,now,id);await expect(page.locator('#resume')).toBeEnabled();
  expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(before);
  await act(page.locator('#resume'));await act(page.locator('#craft'));await act(page.getByRole('button',{name:'Camp',exact:true}));
  const open=card.getByRole('button',{name:'Ouvrir les volets',exact:true});await hit(open);await act(open);now=await read(page);expect(now.buildings.find(o=>o.id===id)?.windowShutters).toBe('open');await modelPose(page,now,id);
  const materials=salvageText(now,now.buildings.find(o=>o.id===id)!);expect(materials).toContain('2 planches');expect(materials).toContain('1 corde');
  await act(card.locator('summary').filter({hasText:'Démontage'}));const remove=card.getByRole('button',{name:/Démonter/});await expect(remove).toContainText(materials);await act(remove);
  const final=card.getByRole('button',{name:/Confirmer/});await expect(final).toContainText(materials);await act(final);
  await expect(canvas).toHaveAttribute('data-fenetre-i-i-rendus','0');const refund=await read(page);expect(refund.buildings).toEqual(s.buildings.filter(o=>o.id!==id));expect(stock(refund)).toEqual(originalStock);expect(refund.bag).toEqual({...s.bag,bois:s.bag.bois+4,fibre:s.bag.fibre+1});
 });
});
test('II carnet absent : deux ordres de copies et import direct protégés, retry puis montage réel avant reprise/export',async({page},info)=>{
 test.setTimeout(120000);
 const {s,id,rawI,rawII}=upgraded(true),canvas=page.locator('#scene');let fail=true;
 await page.route(asset,r=>fail?r.abort():r.continue());await saves(page,rawII,rawI);
 await page.addInitScript(({rawI,rawII})=>{if(!localStorage.getItem('duskvarn-v1-2')){localStorage.setItem('duskvarn-v1-2',rawI);localStorage.setItem('duskvarn-v1-2-backup',rawII);}},{rawI,rawII});
 await page.goto('/');await expect(canvas).toHaveAttribute('data-fenetre-i-i','indisponible',{timeout:20000});
 await expect(page.locator('#continue')).toBeHidden();await expect(page.locator('#hero-entry-status')).toContainText('Mur à fenêtre II');
 const copies=()=>page.evaluate(()=>[1,2,3].flatMap(i=>[localStorage.getItem('duskvarn-v1-'+i),localStorage.getItem('duskvarn-v1-'+i+'-backup')]));
 const original=[rawII,rawI,rawI,rawII,null,null];expect(await copies()).toEqual(original);
 await page.locator('#manage-saves').click();await expect(page.locator('#carnet-list').getByRole('button',{name:'Reprendre'})).toHaveCount(0);
 await page.locator('#carnet-import').setInputFiles({name:'fenetre-ii.json',mimeType:'application/json',buffer:Buffer.from(rawII)});
 await expect(page.locator('#carnet-message')).toContainText('Aucun carnet n’a été écrit');expect(await copies()).toEqual(original);
 await page.locator('#close-carnets').click();await page.screenshot({path:info.outputPath('fenetre-ii-absent.png')});
 fail=false;await page.locator('#hero-entry-retry').click();await expect(canvas).toHaveAttribute('data-fenetre-i-i','blender',{timeout:20000});
 await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();await expect(page.locator('#pause-panel')).toBeVisible();
 await modelPose(page,s,id);await expect(page.locator('#resume')).toBeEnabled();expect(await copies()).toEqual(original);
 await exportRaw(page,rawII);expect(await copies()).toEqual(original);await page.screenshot({path:info.outputPath('fenetre-ii-remontee.png')});
});
test('II vrai secours sélectionné et import prêt : octets originaux jusqu’au montage et export exact',async({page},info)=>{
 test.setTimeout(120000);
 const {s,id,rawII}=upgraded(false),bad='{"broken":true}',canvas=page.locator('#scene');let release!:()=>void;
 const gate=new Promise<void>(r=>release=r);await page.route(asset,async r=>{await gate;await r.continue();});await saves(page,bad,rawII);await page.goto('/');
 const copies=(id:string)=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],'duskvarn-v1-'+id);
 await expect(canvas).toHaveAttribute('data-fenetre-i-i','chargement');await expect(page.locator('#continue')).toBeHidden();expect(await copies('1')).toEqual([bad,rawII]);
 release();await expect(canvas).toHaveAttribute('data-fenetre-i-i','blender',{timeout:20000});await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();
 await expect(page.locator('#pause-panel')).toBeVisible();await modelPose(page,s,id);await expect(page.locator('#resume')).toBeEnabled();expect(await copies('1')).toEqual([bad,rawII]);
 await exportRaw(page,rawII);expect(await copies('1')).toEqual([bad,rawII]);await page.screenshot({path:info.outputPath('fenetre-ii-secours.png')});
 await page.locator('#return-title').click();await page.locator('#manage-saves').click();
 await page.locator('#carnet-import').setInputFiles({name:'fenetre-ii-ready.json',mimeType:'application/json',buffer:Buffer.from(rawII)});
 await expect(page.locator('#carnet-message')).toContainText('Partie importée dans le carnet 2');expect(await copies('2')).toEqual([rawII,null]);
 const row=page.locator('#carnet-list section').filter({hasText:'Carnet 2'});await row.getByRole('button',{name:'Reprendre'}).click();
 await expect(page.locator('#pause-panel')).toBeVisible();await modelPose(page,s,id);await expect(page.locator('#resume')).toBeEnabled();
 expect(await copies('2')).toEqual([rawII,null]);await exportRaw(page,rawII);expect(await copies('2')).toEqual([rawII,null]);
 await page.screenshot({path:info.outputPath('fenetre-ii-import.png')});
});

const assetI=/\/assets\/mur-fenetre-i-[^?]+\.glb(?:\?.*)?$/;
for(const selected of ['primary','backup'] as const)test('II seul reste jouable quand I est refusé · '+selected,async({page})=>{
 test.setTimeout(120000);
 const {s,id,rawI,rawII}=upgraded(true),canvas=page.locator('#scene'),bad='{"broken":true}';
 const primary=selected==='primary'?rawII:bad,backup=rawII;
 let deniedI=0;
 await page.route(assetI,r=>{deniedI++;return r.abort();});
 await page.route(asset,r=>r.continue());
 await saves(page,primary,backup);
 // A distinct valid I-only slot really requests I. It is independently blocked;
 // neither of the chosen slot's copies owns I geometry.
 await page.addInitScript(rawI=>{if(!localStorage.getItem('duskvarn-v1-2'))localStorage.setItem('duskvarn-v1-2',rawI);},rawI);
 await page.goto('/');
 await expect(canvas).toHaveAttribute('data-fenetre','indisponible',{timeout:20000});
 expect(deniedI).toBeGreaterThan(0);
 await expect(canvas).toHaveAttribute('data-fenetre-i-i','blender',{timeout:20000});
 const copies=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup'),localStorage.getItem('duskvarn-v1-2')],key);
 expect(await copies()).toEqual([primary,backup,rawI]);
 await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();
 await expect(page.locator('#pause-panel')).toBeVisible();await modelPose(page,s,id);await expect(page.locator('#resume')).toBeEnabled();
 expect(await copies()).toEqual([primary,backup,rawI]);await exportRaw(page,rawII);expect(await copies()).toEqual([primary,backup,rawI]);
 await expect(page.locator('#models-status')).toContainText('Mur à fenêtre II · Blender');
 await expect(page.locator('#models-status')).not.toContainText('Mur à fenêtre I ·');
 await page.locator('#resume').click();await page.locator('#craft').click();await page.getByRole('button',{name:'Camp',exact:true}).click();
 const card=owner(page,id);await card.getByRole('button',{name:'Ouvrir les volets',exact:true}).click();
 const now=await read(page);expect(now.buildings.find(o=>o.id===id)?.windowShutters).toBe('open');expect(stock(now)).toEqual(stock(s));await modelPose(page,now,id);
 expect((await copies())[2]).toBe(rawI);
});

test('vraie I dans la copie de secours bloque encore II seul puis reprend le vrai modèle après retry',async({page})=>{
 test.setTimeout(120000);
 const {s,id,rawI,rawII}=upgraded(true),canvas=page.locator('#scene');let failI=true;const requests:string[]=[];
 await page.route(assetI,r=>{requests.push(r.request().url());return failI?r.abort():r.continue();});
 await page.route(asset,r=>r.continue());await saves(page,rawII,rawI);await page.goto('/');
 const copies=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
 await expect(canvas).toHaveAttribute('data-fenetre','indisponible',{timeout:20000});await expect(canvas).toHaveAttribute('data-fenetre-i-i','blender',{timeout:20000});
 await expect(page.locator('#continue')).toBeHidden();await expect(page.locator('#hero-entry-status')).toContainText('Mur à fenêtre I');
 expect(await copies()).toEqual([rawII,rawI]);await page.locator('#manage-saves').click();
 await expect(page.locator('#carnet-list').getByRole('button',{name:'Reprendre'})).toHaveCount(0);
 await expect(page.locator('#carnet-list').getByRole('button',{name:'Réessayer le Mur à fenêtre I',exact:true})).toBeVisible();
 await page.locator('#close-carnets').click();failI=false;await page.locator('#hero-entry-retry').click();
 await expect(canvas).toHaveAttribute('data-fenetre','blender',{timeout:20000});expect(requests.some(url=>new URL(url).searchParams.get('retry')==='2')).toBe(true);
 await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();await expect(page.locator('#pause-panel')).toBeVisible();await modelPose(page,s,id);await expect(page.locator('#resume')).toBeEnabled();
 await exportRaw(page,rawII);expect(await copies()).toEqual([rawII,rawI]);
});

test('II seul refusé malgré I prêt : aucune reprise ou écriture de substitution',async({page})=>{
 test.setTimeout(120000);
 const {rawI,rawII}=upgraded(false),canvas=page.locator('#scene');
 await page.route(assetI,r=>r.continue());await page.route(asset,r=>r.abort());await saves(page,rawII,rawII);
 await page.addInitScript(rawI=>{if(!localStorage.getItem('duskvarn-v1-2'))localStorage.setItem('duskvarn-v1-2',rawI);},rawI);await page.goto('/');
 await expect(canvas).toHaveAttribute('data-fenetre','blender',{timeout:20000});
 await expect(canvas).toHaveAttribute('data-fenetre-i-i','indisponible',{timeout:20000});
 await page.locator('#manage-saves').click();
 const row=page.locator('#carnet-list section').filter({hasText:'Carnet 1'});
 await expect(row.getByRole('button',{name:'Reprendre',exact:true})).toHaveCount(0);await expect(row).toContainText('Mur à fenêtre II');
 await expect(row.getByRole('button',{name:'Réessayer le Mur à fenêtre II',exact:true})).toBeVisible();
 expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([rawII,rawII]);
});
