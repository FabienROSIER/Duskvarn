import {expect,test,type Page,type Locator} from '@playwright/test';
import {newWorld,stock,place,transferCrate,serialize,restore,type State} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',asset=/\/assets\/caillebotis-porteur-[^?]+\.glb(?:\?.*)?$/;
function camp(withCrate=false){
 const s=newWorld(42);Object.assign(s.player,{x:-21,z:8.5});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:3};s.atelier={...stock(s),bench2:true};
 expect(place(s,'etabli',{x:-19,z:8.5},3*Math.PI/2).ok).toBe(true);expect(place(s,'caillebotis',{x:-21,z:6.5},0).ok).toBe(true);
 if(withCrate){const f=s.buildings[1];expect(place(s,'casier',f,0,false,false,{kind:'floor',ids:[f.id]}).ok).toBe(true);for(let i=0;i<3;i++)expect(transferCrate(s,'pose-3','bois','deposit').ok).toBe(true);s.bag.bois=1;}
 return s;
}
const raw=(p:Page)=>p.evaluate(k=>localStorage.getItem(k)!,key),read=async(p:Page)=>restore(await raw(p))!;
const tab=(p:Page,label:string)=>p.locator('#workshop').getByRole('button',{name:label,exact:true});
async function boot(p:Page,s:State){await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await p.goto('/');await p.locator('#continue').tap();await waitRefugeReady(p);await expect(p.locator('#scene')).toHaveAttribute('data-ateliers','blender',{timeout:14000});}
async function modelDisclosureReachable(summary:Locator){
 await summary.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest'}));
 await expect.poll(async()=>summary.evaluate(e=>new Promise(resolve=>{
  const io=new IntersectionObserver(([entry])=>{io.disconnect();const r=e.getBoundingClientRect(),points=[[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2],[r.x+r.width/2,r.y+r.height/2]];resolve({ratio:entry.intersectionRatio,hit:points.every(([x,y])=>e.contains(document.elementFromPoint(x,y))),width:r.width>=44,height:r.height>=44});},{threshold:[0,1]});io.observe(e);
 }))).toEqual({ratio:1,hit:true,width:true,height:true});
}
const floorCard=(p:Page)=>p.locator('[data-camp-owner=pose-2]');
async function openCamp(p:Page){await p.locator('#craft').tap();await tab(p,'Camp').tap();}
async function visual(p:Page,value:'sol'|'provisoire'|'porteur'){await expect(p.locator('#scene')).toHaveAttribute('data-floor-bearing-mounts',new RegExp(`pose-2.*${value}`),{timeout:14000});}
async function chooseJ5(p:Page){await tab(p,'Outils').tap();const a=p.locator('[data-local-supply="planche"]');await a.tap();await p.locator('#local-supply-planche-bench').selectOption('pose-1');await p.locator('#local-supply-planche-crate').selectOption('pose-3');await p.locator('#local-supply-planche-preview').tap();await expect(p.locator('#local-supply-planche-confirm')).toBeEnabled();await p.locator('#local-supply-planche-confirm').tap();}

test('porteur 320×480 : activation gratuite, auto-casier même en panne optionnelle, vrai reçu et retry local',async({browser},info)=>{
 test.setTimeout(150000);const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
 try{let fail=true;const urls:string[]=[];await p.route(asset,r=>{urls.push(r.request().url());return fail?r.abort():r.continue();});const s=camp();await boot(p,s);await visual(p,'sol');expect(urls).toEqual([]);
 await openCamp(p);const card=floorCard(p),label=card.locator('[data-floor-bearing-visual="pose-2"]');await expect(card.locator('strong')).toContainText('Caillebotis n° 2');await expect(card.locator('strong use')).toHaveAttribute('href','#plan-caillebotis');await expect(label).toHaveAttribute('data-visual','sol');
 await card.getByRole('button',{name:'Activer comme plancher porteur',exact:true}).tap();await expect(p.locator('#scene')).toHaveAttribute('data-floor-bearing-model','indisponible',{timeout:14000});await visual(p,'provisoire');await expect(label).toHaveAttribute('data-visual','provisoire');await expect(label).toHaveText('Porteur actif · ancien modèle provisoire');const modelDetail=card.locator('details:has([data-floor-model-detail])'),modelSummary=modelDetail.locator('summary');await expect(modelDetail).not.toHaveAttribute('open','');await expect(modelDetail.locator('p')).toBeHidden();
 const disclosureBefore=await raw(p);await modelDisclosureReachable(modelSummary);await modelSummary.tap();await modelDisclosureReachable(modelSummary);await expect(modelDetail.locator('p')).toHaveText('Ancien modèle Blender provisoire.');await expect(modelDetail.locator('p')).toBeVisible();await modelSummary.tap();await expect(modelDetail).not.toHaveAttribute('open','');expect(await raw(p)).toBe(disclosureBefore);await expect(card.locator('strong use')).toHaveAttribute('href','#plan-caillebotis-porteur');const act=await read(p);expect(act.bag).toEqual(s.bag);expect(act.buildings[1].floorBearing).toBe(true);
 await card.getByRole('button',{name:'Déclasser le plancher',exact:true}).tap();await visual(p,'sol');expect((await read(p)).buildings).toEqual(s.buildings);
 // The ordinary native auto-casier placement remains possible with optional transport failed.
 await p.locator('#close-book').tap();await p.locator('#build').tap();await p.locator('[data-build=casier]').tap();await p.locator('#build-floor').tap();await expect(p.locator('#scene')).toHaveAttribute('data-floor-targets',/pose-2/);const points=JSON.parse((await p.locator('#scene').getAttribute('data-floor-targets'))!);const target=points.find((x:any)=>x.id==='pose-2').screen;
 if(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',target)){await p.touchscreen.tap(target.x,target.y);}else await p.locator('#floor-next').tap();
 await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');await p.locator('#place').tap();await visual(p,'provisoire');const placed=await read(p);expect(placed.bag).toEqual({...s.bag,bois:s.bag.bois-3,fibre:s.bag.fibre-1});expect(placed.buildings[1].floorBearing).toBe(true);expect(placed.buildings[2].support).toEqual({floors:['pose-2']});
 await openCamp(p);await expect(card.getByRole('button',{name:'Déclasser le plancher',exact:true})).toBeDisabled();const retry=card.getByRole('button',{name:'Recharger le porteur 3D',exact:true});await expect(retry).toBeVisible();const size=await retry.boundingBox();expect(size!.width).toBeGreaterThanOrEqual(44);expect(size!.height).toBeGreaterThanOrEqual(44);await p.screenshot({path:info.outputPath('porteur-provisoire.png')});fail=false;await retry.tap();await visual(p,'porteur');await expect(label).toHaveAttribute('data-visual','porteur');await expect(label).toHaveText('Porteur actif · modèle prêt');await expect(retry).toBeHidden();await modelDisclosureReachable(modelSummary);await modelSummary.tap();await expect(modelDetail.locator('p')).toHaveText('Modèle Blender prêt.');await modelSummary.tap();expect(urls.length).toBe(2);expect(new URL(urls[1]).searchParams.get('retry')).toBe('2');expect((await read(p)).buildings).toEqual(placed.buildings);expect((await read(p)).bag).toEqual(placed.bag);await p.screenshot({path:info.outputPath('porteur-authentique.png')});
 }finally{await c.close();}
});

test('porteur 844×390 : ancien vrai carnet, J5 sur base provisoire et nouveau vrai porteur, paiement exact sans global freeze',async({browser},info)=>{
 test.setTimeout(150000);const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
 try{const s=camp(true);let fail=true;const urls:string[]=[];await p.route(asset,r=>{urls.push(r.request().url());return fail?r.abort():r.continue();});await boot(p,s);await visual(p,'provisoire');await expect(p.locator('#scene')).toHaveAttribute('data-floor-bearing-model','indisponible');await expect(p.locator('#pause-panel')).toBeHidden();await expect(p.locator('#construction-model-warning')).toBeHidden();expect((await read(p)).buildings).toEqual(s.buildings);expect((await read(p)).bag).toEqual(s.bag);
 await openCamp(p);await chooseJ5(p);const first=await read(p);expect(first.bag.bois).toBe(0);expect(first.buildings[2].crate?.bois).toBe(2);expect(stock(first).planche).toBe(1);await tab(p,'Camp').tap();const card=floorCard(p),retry=card.getByRole('button',{name:'Recharger le porteur 3D',exact:true});fail=false;await retry.tap();await visual(p,'porteur');await expect(card.locator('[data-floor-bearing-visual="pose-2"]')).toHaveAttribute('data-visual','porteur');expect((await read(p)).buildings).toEqual(first.buildings);await chooseJ5(p);const second=await read(p);expect(second.bag.bois).toBe(0);expect(second.buildings[2].support).toEqual(s.buildings[2].support);expect(second.buildings[2].crate).toBeUndefined();expect(stock(second).planche).toBe(2);expect(urls.length).toBe(2);
 await p.locator('#close-book').tap();await p.screenshot({path:info.outputPath('porteur-casier-j5-paysage.png')});await p.locator('#pause').tap();await p.reload();await p.locator('#continue').tap();await visual(p,'porteur');expect((await read(p)).buildings).toEqual(second.buildings);expect(stock(await read(p)).planche).toBe(2);
 }finally{await c.close();}
});
