import {expect,test,type Page,type Route} from '@playwright/test';
import {assemble,newWorld,place,serialize,stock,restore} from '../src/world.ts';
const key='duskvarn-v1-1',pack=/\/assets\/heros-lisibilite-v2-[^?]+\.glb(?:\?.*)?$/,base=/\/assets\/(?:pic-carrier|cape-doublee)-[^?]+\.glb(?:\?.*)?$/;
const ids=['pic','pick2','cape','jacket2'] as const;
function fixture(ii:boolean){
 const s=newWorld(42);s.bag={bois:80,pierre:50,fibre:50,baies:0};
 expect(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok).toBe(true);
 const pay=(id:string)=>expect(assemble(s,id).ok,id).toBe(true);
 pay('axe');for(let i=0;i<12;i++)pay('planche');for(let i=0;i<10;i++)pay('corde');pay('bench2');pay('pic');pay('cape');
 if(ii){pay('pick2');pay('jacket2');}s.t=450;return s;
}
async function openBook(page:Page){await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();}
const button=(page:Page,id:string)=>page.locator('[data-recipe="'+id+'"]');
async function labels(page:Page,want:readonly string[],order:readonly number[]=[0,1,2,3]){
 for(const i of order){const id=ids[i];
  const b=button(page,id);await b.scrollIntoViewIfNeeded();await expect(b).toHaveText(want[i]);await expect(b).toBeInViewport({ratio:1});
  if(want[i].startsWith('Acquis')||want[i]==='Équipé'){
   await expect(b).toBeDisabled();
   // Les libellés historiques désactivés sont du texte, pas des cibles tactiles.
   expect(await b.evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);const box=el.getBoundingClientRect(),clip=el.closest('#recipes')!.getBoundingClientRect();return Array.from(range.getClientRects()).every(r=>r.left>=Math.max(box.left,clip.left)-1&&r.right<=Math.min(box.right,clip.right)+1&&r.top>=Math.max(box.top,clip.top)-1&&r.bottom<=Math.min(box.bottom,clip.bottom)+1);})).toBe(true);
  }else{const rect=(await b.boundingBox())!;expect(rect.width).toBeGreaterThanOrEqual(44);expect(rect.height).toBeGreaterThanOrEqual(44);}
  await expect(b.locator('xpath=ancestor::article').locator('svg use').first()).toHaveAttribute('href','#woodcut-'+id);
 }
}
async function resume(page:Page){await page.locator('#close-book').tap();await page.locator('#pause').tap();}
async function retry(page:Page){const b=page.locator('#retry-models');await expect(b).toBeVisible();await b.scrollIntoViewIfNeeded();await b.tap();}
const read=(page:Page)=>page.evaluate(k=>localStorage.getItem(k)!,key);

test.describe('Carnet 320×480 tactile',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('II payé, vraies versions I provisoires jusqu’au retry du pack complet',async({page},info)=>{
  test.setTimeout(80000);const s=fixture(true),raw=serialize(s);const urls:URL[]=[];let held:Route|undefined;
  await page.route(pack,r=>{const url=new URL(r.request().url());urls.push(url);if(url.searchParams.get('retry'))return r.continue();held=r;});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const scene=page.locator('#scene');await page.goto('/');await page.locator('#continue').tap();
  await expect(scene).toHaveAttribute('data-hero-upgrades','indisponible',{timeout:15000});
  await expect(scene).toHaveAttribute('data-pic-version','base');await expect(scene).toHaveAttribute('data-cape-version','base');
  await openBook(page);await labels(page,['Acquis','Acquis · I provisoire','Acquis','Acquis · I provisoire']);await page.screenshot({path:info.outputPath('veste-I-provisoire-carnet.png')});
  await resume(page);const paused=await read(page);await retry(page);await expect(scene).toHaveAttribute('data-hero-upgrades','blender');
  await expect(scene).toHaveAttribute('data-pic-version','Pic');await expect(scene).toHaveAttribute('data-cape-version','Veste');
  if(held)await held.continue();expect(urls.length).toBe(2);expect(urls[1].searchParams.get('retry')).toBe('2');
  expect(await read(page)).toBe(paused);await page.locator('#resume').tap();await openBook(page);
  await labels(page,['Acquis','Équipé','Acquis','Équipé']);await page.screenshot({path:info.outputPath('veste-II-montee-carnet.png')});
  const saved=restore(await read(page))!;expect(saved.atelier).toEqual(s.atelier);expect(saved.bag).toEqual(s.bag);
 });
});
// Les deux tranches 844 sont indépendantes, mais leurs octets d'entrée sont les mêmes.
async function rawI(){
 const {createHash}=await import('node:crypto');
 const raw=serialize(fixture(false));
 expect(createHash('sha256').update(raw).digest('hex')).toBe('983384b834d4b96b9dcc090a629155a70c0b926dc5d41c762ea00690928fa5ec');
 expect(serialize(restore(raw)!)).toBe(raw);
 return raw;
}
test.describe('Carnet 844×390 tactile',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('Pic/Cape I acquis sans modèle, vraies reprises I et carnet préservé',async({page},info)=>{
  test.setTimeout(80000);const raw=await rawI(),urls:URL[]=[];
  await page.route(base,r=>{const url=new URL(r.request().url());urls.push(url);return url.searchParams.get('retry')?r.continue():r.abort();});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const scene=page.locator('#scene');await page.goto('/');expect(await read(page)).toBe(raw);await page.locator('#continue').tap();
  await expect(scene).toHaveAttribute('data-hero-upgrades','blender');await expect(scene).toHaveAttribute('data-pic-model-status','indisponible',{timeout:15000});await expect(scene).toHaveAttribute('data-cape-model-status','indisponible',{timeout:15000});
  await openBook(page);await labels(page,['Acquis · indisponible','Fabriquer','Acquis · indisponible','Fabriquer'],[0,2,1,3]);await page.screenshot({path:info.outputPath('I-acquis-sans-modele.png')});
  await resume(page);const paused=await read(page);await retry(page);await expect(scene).toHaveAttribute('data-pic-version','base');await expect(scene).toHaveAttribute('data-cape-version','base');expect(await read(page)).toBe(paused);
  expect(urls.length).toBe(4);expect(urls.filter(u=>u.searchParams.get('retry')==='2')).toHaveLength(2);
  await page.locator('#resume').tap();await openBook(page);await labels(page,['Équipé','Fabriquer','Équipé','Fabriquer'],[0,2,1,3]);await page.screenshot({path:info.outputPath('I-reessaye-et-monte.png')});
  await page.locator('#close-book').tap();await page.locator('#pause').tap();
  const expected=restore(raw)!,saved=restore(await read(page))!;
  expect(saved.atelier).toEqual(expected.atelier);expect(saved.bag).toEqual(expected.bag);expect(saved.buildings).toEqual(expected.buildings);
 });
 test('mêmes octets fixture I : vrais achats Pic/Veste II, anciens Acquis et carnet exact',async({page},info)=>{
  test.setTimeout(80000);const raw=await rawI();
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const scene=page.locator('#scene');await page.goto('/');expect(await read(page)).toBe(raw);await page.locator('#continue').tap();
  await expect(scene).toHaveAttribute('data-hero-upgrades','blender');await expect(scene).toHaveAttribute('data-pic-version','base');await expect(scene).toHaveAttribute('data-cape-version','base');
  await openBook(page);await labels(page,['Équipé','Fabriquer','Équipé','Fabriquer'],[0,2,1,3]);
  for(const id of ['pick2','jacket2']){const b=button(page,id);await b.scrollIntoViewIfNeeded();await expect(b).toBeEnabled();await b.tap();await expect(b).toHaveText('Équipé');}
  await expect(scene).toHaveAttribute('data-pic-version','Pic');await expect(scene).toHaveAttribute('data-cape-version','Veste');
  await labels(page,['Acquis','Équipé','Acquis','Équipé'],[0,2,1,3]);await page.screenshot({path:info.outputPath('II-paye-et-monte-carnet.png')});
  await page.locator('#close-book').tap();await page.locator('#pause').tap();
  const expected=restore(raw)!;expect(assemble(expected,'pick2').ok).toBe(true);expect(assemble(expected,'jacket2').ok).toBe(true);
  const saved=restore(await read(page))!;expect(saved.atelier).toEqual(expected.atelier);expect(saved.bag).toEqual(expected.bag);expect(saved.buildings).toEqual(expected.buildings);
 });
});
