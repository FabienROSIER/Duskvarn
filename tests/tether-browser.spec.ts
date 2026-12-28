import {chargeBeforeReceiver} from './cable-source-fixture.ts';
import {expect,test,type Page} from '@playwright/test';
import {assemble,newWorld,restore,serialize,step,useCable,useCarrelet,worldCarreletStatus,worldCableRoute,worldCableStatus,type State} from '../src/world.ts';
const key='duskvarn-v1-1';
function ready(){const s=newWorld(42);s.t=1109;s.dawn=s.shoalVisited=s.axe=s.visits.ruins=true;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};const r=worldCableRoute(s);Object.assign(s.player,r.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);Object.assign(s.player,r.receiver);return s;}
async function fixture(p:Page,s:State,backup?:string){await p.addInitScript(({key,raw,backup})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw);if(backup)localStorage.setItem(key+'-backup',backup);}},{key,raw:serialize(s),backup});await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await p.locator('#continue').click();}
const read=(p:Page)=>p.evaluate(k=>localStorage.getItem(k)!,key).then(restore).then(s=>s!);
const route=/\/cable-goulet-[^/?]+\.glb/;
test('la ligne physique absente refuse la vraie manœuvre puis les 18 segments Blender permettent envoi et frein',async({browser},info)=>{
 test.setTimeout(65000);const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
 try{const p=await c.newPage(),errors:string[]=[],requests:string[]=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.route(route,r=>{requests.push(r.request().url());return requests.length===1?r.abort():r.continue();});
  const initial=ready();Object.assign(initial.player,worldCableRoute(initial).source);await fixture(p,initial);const scene=p.locator('#scene'),one=p.locator('#cable-one');
  await expect(scene).toHaveAttribute('data-tether-cable','indisponible');await expect(scene).toHaveAttribute('data-tether-visible','non');
  await expect(scene).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(scene).toHaveAttribute('data-bac-cable','blender',{timeout:14000});
  await expect(scene).toHaveAttribute('data-bac-visible','non');await expect(one).toBeDisabled();
  await one.evaluate(el=>el.dispatchEvent(new Event('click',{bubbles:true})));expect(worldCableStatus(await read(p))).toMatchObject({reserve:4,enTrajet:0,auQuai:0,dansSac:0,phase:'pret'});
  await p.screenshot({path:info.outputPath('01-cable-absent.png')});
  await p.locator('#pause').tap();await expect(p.locator('#models-status')).toContainText('Câble physique · indisponible');await p.locator('#retry-models').tap();
  await expect(scene).toHaveAttribute('data-tether-cable','blender',{timeout:14000});await expect(scene).toHaveAttribute('data-tether-visible','oui');await expect(scene).toHaveAttribute('data-bac-visible','oui');
  expect(requests).toHaveLength(2);expect(requests[0]).not.toBe(requests[1]);await p.locator('#resume').tap();await one.tap();
  await expect(scene).toHaveAttribute('data-bac-pierres','1');await expect(p.locator('#cable-brake')).toBeHidden();
  const sent=await read(p);expect(sent.cable).toMatchObject({phase:'descente',load:1});
  // Isolated receiver fixture: the actual upper UI loaded this exact basket; a fresh context avoids an old pagehide re-saving the upper stance.
  Object.assign(sent.player,worldCableRoute(sent).receiver);const low=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{const receiver=await low.newPage();receiver.on('pageerror',e=>errors.push(String(e)));await fixture(receiver,sent);await expect(receiver.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});await receiver.locator('#cable-brake').tap();await expect(receiver.locator('#scene')).toHaveAttribute('data-stations-motion','frein');
    expect((await read(receiver)).cable).toMatchObject({phase:'descente',load:1,braked:true});await receiver.screenshot({path:info.outputPath('02-cable-blender-freine.png')});
  }finally{await low.close();}expect(errors).toEqual([]);
 }finally{await c.close();}
});
test('ancien transit local non freiné : panne du segment préserve les deux carnets puis reprend le vrai trajet',async({page})=>{
 test.setTimeout(65000);const s=ready(),backup=serialize(s);chargeBeforeReceiver(s,2);step(s,.1,{x:0,z:0});const raw=serialize(s);
 let requests=0;await page.route(route,r=>++requests===1?r.abort():r.continue());await fixture(page,s,backup);
 const scene=page.locator('#scene');await expect(page.locator('#cable-model-warning')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();
 const bytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));expect(await bytes()).toEqual([raw,backup]);
 await page.locator('#retry-models').click();await expect(scene).toHaveAttribute('data-tether-cable','blender',{timeout:14000});await expect(page.locator('#resume')).toBeEnabled();expect(await bytes()).toEqual([raw,backup]);
 await page.locator('#resume').click();await expect(scene).toHaveAttribute('data-tether-visible','oui');await expect(scene).toHaveAttribute('data-bac-pierres','2');
 await expect(page.locator('#cable-collect')).toBeVisible({timeout:38000});await page.locator('#cable-collect').click();expect((await read(page)).bag.pierre).toBe(2);await expect(page.locator('#cable-collect')).toBeHidden();
});


test('ancien contrepoids descendant : les trois modèles du câble prêts ne suffisent pas sans le bloc Blender',async({page})=>{
 test.setTimeout(65000);const s=ready(),backup=serialize(s),site=worldCarreletStatus(s)!.site,r=worldCableRoute(s);
 s.bag.fibre=2;expect(assemble(s,'corde').ok).toBe(true);Object.assign(s.player,site.block);expect(useCarrelet(s,'lift').ok).toBe(true);Object.assign(s.player,r.source);expect(useCarrelet(s,'dispatch').ok).toBe(true);step(s,.1,{x:0,z:0});Object.assign(s.player,r.receiver);
 const raw=serialize(s),requests:string[]=[];await page.route(/\/contrepoids-goulet-[^/?]+\.glb/,request=>{const url=request.request().url();requests.push(url);return new URL(url).searchParams.has('retry')?request.continue():request.abort();});
 await fixture(page,s,backup);const scene=page.locator('#scene'),warning=page.locator('#cable-model-warning');
 for(const name of ['stations-cable','bac-cable','tether-cable'])await expect(scene).toHaveAttribute('data-'+name,'blender',{timeout:14000});
 await expect(scene).toHaveAttribute('data-contrepoids-modele','indisponible');await expect(warning).toContainText('Modèle 3D du contrepoids indisponible');await expect(page.locator('#resume')).toBeDisabled();
 const bytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup'),localStorage.getItem('duskvarn-v1-2')],key);
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));expect(await bytes()).toEqual([raw,backup,null]);
 await page.locator('#slots').selectOption('2');await expect(page.locator('#slots')).toHaveValue('1');expect(await bytes()).toEqual([raw,backup,null]);
 await page.locator('#retry-models').click();await expect(scene).toHaveAttribute('data-contrepoids-modele','blender',{timeout:14000});await expect(page.locator('#resume')).toBeEnabled();expect(await bytes()).toEqual([raw,backup,null]);
 expect(requests.some(url=>!new URL(url).searchParams.has('retry'))).toBe(true);expect(requests.some(url=>new URL(url).searchParams.has('retry'))).toBe(true);
 await page.locator('#resume').click();await expect(scene).toHaveAttribute('data-contrepoids-phase','received',{timeout:38000});
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));expect(worldCarreletStatus(await read(page))!.phase).toBe('received');expect((await read(page)).bag).toEqual(s.bag);
});
