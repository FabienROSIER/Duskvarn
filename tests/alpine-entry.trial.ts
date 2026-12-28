import {expect,test,type Page} from '@playwright/test';
import {makeTrialCampRow,makeTrialMassifRow,makeTrialOrdinaryGate,makeTrialGouletArrivalRow,makeTrialDentReturnRow,makeTrialOrdinaryFieldRow,makeTrialMassifOrdinaryFieldRepo,makeTrialOrdinaryHearthRepo,makeTrialCapeRow,makeTrialOrdinaryCiteRepo} from './alpine-trial-fixture.ts';
import {MASSIF_SURFACE_SHA} from '../src/massif-surface-baked.ts';
import * as T from 'three';
import {readNativeDentSave,readNativeMassifChantierSave} from '../src/expedition-save.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {walkingHeight,constructionGround,islandToWorld} from '../src/world.ts';
import {ordinaryJournalSnapshot} from '../src/alpine-ordinary-actions.ts';
const dbName='duskvarn-lab-native-massif-chantier-v11',dentDb='duskvarn-lab-native-dent-v11';
async function row(page:Page,name:string,id:string){
 return page.evaluate(async({name,id})=>new Promise<any>((resolve,reject)=>{
  const req=indexedDB.open(name,1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains('carnets')){db.close();resolve(null);return;}
   const q=db.transaction('carnets','readonly').objectStore('carnets').get(id);q.onerror=()=>{db.close();reject(q.error);};q.onsuccess=()=>{db.close();resolve(q.result??null);};};
 }),{name,id});
}
test('actual ordinary north passage enters a canonical rendered Dent owner on mobile',async({browser},info)=>{
 const raw=makeTrialOrdinaryGate(),ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
  await page.addInitScript(({raw})=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},{raw});
  await page.goto('/?alpine-lab=1');await page.locator('#continue').tap();
  const entry=page.getByRole('button',{name:'Vers la Dent Blanche · expédition LAB'});await expect(entry).toBeVisible();await entry.tap();
  await expect(page.locator('#alpine-overlay')).toBeVisible();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');
  await expect(page.locator('#alpine-overlay [role=status]')).toContainText('Dent Blanche');
  await expect.poll(async()=>!!await row(page,dentDb,'dent-1')).toBe(true);
  await page.screenshot({path:info.outputPath('dent-entree-mobile.png')});
  const ordinary=await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'));
  await page.locator('#alpine-overlay').getByRole('button',{name:'Sauver et quitter'}).tap();await expect(page.locator('#alpine-resume')).toBeVisible();
  const saved=await row(page,dentDb,'dent-1');expect(saved).toBeTruthy();await page.setViewportSize({width:320,height:480});
  const resumeDent=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resumeDent).toBeEnabled();await resumeDent.tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');await expect(page.locator('#alpine-overlay [role=status]')).toContainText('Carnet alpin repris.');
  expect(await row(page,dentDb,'dent-1')).toEqual(saved);expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBe(ordinary);
  await page.keyboard.down('w');await page.waitForTimeout(330);await page.keyboard.up('w');await page.locator('#alpine-overlay').getByRole('button',{name:'Sauver',exact:true}).tap();
  await expect.poll(async()=>(await row(page,dentDb,'dent-1'))?.revision).toBe(saved.revision+1);
  const next=await row(page,dentDb,'dent-1');expect(next.backup).toBe(saved.primary);expect(next.primary).not.toBe(saved.primary);expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBe(ordinary);
  await page.screenshot({path:info.outputPath('dent-reprise-portrait.png')});expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
test('genuine sealed Massif repair-ready row resumes in portrait, real purchase and reload',async({browser},info)=>{
 const initial=await makeTrialMassifRow(),ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
  await page.goto('/');
  // Only test setup: initialize a genuine native sealed row in the isolated
  // browser database using the same store schema as the actual repository.
  await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});
  await page.goto('/?alpine-lab=1');
  const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();await resume.tap();
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await expect(overlay).toBeVisible();await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  const repair=overlay.getByRole('button',{name:'Réparer · 3 bois'});await expect(repair).toBeEnabled();await repair.tap();
  await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);
  await expect(overlay.getByRole('status')).toContainText('Refuge réparé.');await expect(repair).toBeHidden();
  const paid=await row(page,dbName,initial.id);expect(paid.backup).toBe(initial.primary);expect(paid.origin).toBe(initial.origin);
  expect(JSON.parse(paid.primary).modules.massifChantier.data.phase).toBe('restaure');
  await expect(scene).toHaveAttribute('data-massif-surface',new RegExp('^'+MASSIF_SURFACE_SHA+':[1-9][0-9]*$'));
  const picture=await page.screenshot({path:info.outputPath('massif-refuge-repare-portrait.png')});
  const texture=await page.evaluate(async data=>{
   const b=await createImageBitmap(new Blob([new Uint8Array(data)],{type:'image/png'}));const canvas=document.createElement('canvas');canvas.width=b.width;canvas.height=b.height;const g=canvas.getContext('2d')!;g.drawImage(b,0,0);b.close();
   const w=120,h=205,p=g.getImageData(4,160,w,h).data,L=new Float32Array(w*h);for(let i=0;i<L.length;i++)L[i]=p[i*4]!*0.2126+p[i*4+1]!*0.7152+p[i*4+2]!*0.0722;
   const grads:number[]=[];let ss=0,n=0,mean=0;
   for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x,v=L[i]!;let blur=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)blur+=L[(y+dz)*w+x+dx]!;blur/=25;ss+=(v-blur)**2;mean+=v;n++;grads.push(Math.max(Math.abs(v-L[i+1]!),Math.abs(v-L[i+w]!)));}
   grads.sort((a,b)=>a-b);return {mean:mean/n,hf:Math.sqrt(ss/n),gradient:grads[Math.floor(grads.length*.95)]!};
  },Array.from(picture));
  console.log('Massif actual terrain screenshot metrics',JSON.stringify(texture));
  expect(texture.mean).toBeGreaterThan(188);expect(texture.mean).toBeLessThan(216);expect(texture.hf).toBeGreaterThanOrEqual(1.7);expect(texture.gradient).toBeGreaterThanOrEqual(1.5);
  // The actual single-lens panorama is deliberate, preserves player visibility,
  // and returns to the same close projection without changing saved progression.
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>scene.evaluate(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)];})).toEqual([844,390]);
  const mountain=overlay.getByRole('button',{name:'Vue montagne',exact:true});await expect(mountain).toBeEnabled();await mountain.tap();
  await expect(overlay.getByRole('button',{name:'Vue rapprochée',exact:true})).toHaveAttribute('aria-pressed','true');
  const wider=JSON.parse((await overlay.getAttribute('data-mountain-readout'))!);expect(wider.after.mode).toBe('overview');expect(wider.after.cameraId).toBe(wider.before.cameraId);expect(wider.after.halfY).toBeGreaterThanOrEqual(wider.before.halfY*1.15);expect(wider.after.body.inside).toBe(true);expect(wider.after.body.height).toBeGreaterThanOrEqual(28);
  await page.screenshot({path:info.outputPath('massif-vue-montagne-paysage.png')});
  await overlay.getByRole('button',{name:'Vue rapprochée',exact:true}).tap();await expect(mountain).toHaveAttribute('aria-pressed','false');
  const close=JSON.parse((await overlay.getAttribute('data-mountain-readout'))!);expect(close.after.cameraId).toBe(wider.after.cameraId);expect(close.after.halfY).toBeCloseTo(wider.before.halfY,5);expect((await row(page,dbName,initial.id)).primary).toBe(paid.primary);
  await page.setViewportSize({width:320,height:480});
  await overlay.getByRole('button',{name:'Sauver et quitter'}).tap();await expect(page.locator('#alpine-resume')).toBeVisible();
  await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(repair).toBeHidden();
  const resumed=await row(page,dbName,initial.id);expect(resumed.revision).toBeGreaterThanOrEqual(paid.revision);expect(JSON.parse(resumed.primary).modules.massifChantier.data.phase).toBe('restaure');
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

for(const [width,height,touch] of [[320,480,true],[844,390,false]] as const)test('Massif actual Combe camp: aim '+width+' and separate paid roof/fire',async({browser},info)=>{
 const initial=await makeTrialCampRow(),ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>touch?l.tap():l.click();
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});await page.goto('/?alpine-lab=1');
  const read=readNativeMassifChantierSave(initial.primary);expect(read.kind).toBe('composite');if(read.kind!=='composite')throw Error('fixture');const v=presentationNativeMassif(read.session)!,p=v.player,site=massifIsland(read.session.cloches.world.seed,read.session.massif!.profile),target=site.west[4]!;
  // Reconstruct the ordinary close camera from the actual sealed native position;
  // the user gesture still hits the real mounted terrain (no runtime setters).
  const a=width/height,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.5,h=v.height(p.x,p.z),camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);
  camera.position.set(p.x,h+.39+Math.sin(.785)*62,p.z+Math.cos(.785)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const projected=new T.Vector3(target.x,v.height(target.x,target.z),target.z).project(camera),x=(projected.x+1)/2*width,yCss=(1-projected.y)/2*height;
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await gesture(page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}));await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  const roof=overlay.getByRole('button',{name:'Construire toit',exact:true});await expect(roof).toBeEnabled();await gesture(roof);
  const pos=overlay.getByRole('button',{name:'Poser ici',exact:true});await expect(pos).toBeDisabled();
  const aim=async()=>{if(touch)await page.touchscreen.tap(x,yCss);else await page.mouse.click(x,yCss);};
  await aim();await expect(pos).toBeEnabled();await expect(overlay.getByRole('status')).toContainText('4 bois');await expect(overlay.getByRole('status')).toContainText('3 fibres');expect(await row(page,dbName,initial.id)).toEqual(initial);
  const readout=overlay.getByRole('status'),cameraPanel=overlay.locator('.alpine-cameras');
  await expect.poll(async()=>{const a=await readout.boundingBox(),b=await cameraPanel.boundingBox();return !!a&&!!b&&a.y+a.height<=b.y;}).toBe(true);
  for(const name of ['Poser ici','Pivoter','Annuler le camp']){const b=overlay.getByRole('button',{name,exact:true}),r=await b.boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);expect(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);}
  await expect(overlay.getByRole('button',{name:'Sauver',exact:true})).toBeHidden();
  await page.screenshot({path:info.outputPath('camp-viser-toit.png')});await gesture(pos);await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);
  await expect(overlay.getByRole('status')).toContainText('Toit monté.');const paid=await row(page,dbName,initial.id);expect(paid.backup).toBe(initial.primary);expect(JSON.parse(paid.primary).modules.massifCamp.data.roof).toBeTruthy();await expect(roof).toBeHidden();
  const fire=overlay.getByRole('button',{name:'Construire foyer',exact:true});await expect(fire).toBeEnabled();await gesture(fire);await aim();await expect(pos).toBeEnabled();await expect(overlay.getByRole('status')).toContainText('3 pierres');expect(await row(page,dbName,initial.id)).toEqual(paid);
  await gesture(pos);await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+2);await expect(overlay.getByRole('status')).toContainText('Foyer monté.');await expect(fire).toBeHidden();
  const final=await row(page,dbName,initial.id);expect(final.backup).toBe(paid.primary);const after=readNativeMassifChantierSave(final.primary);expect(after.kind).toBe('composite');if(after.kind!=='composite')throw Error('save');
  const bag=read.session.cloches.world.bag;expect(after.session.cloches.world.bag).toEqual({...bag,bois:bag.bois-7,pierre:bag.pierre-3,fibre:bag.fibre-3});expect(after.session.massifCamp?.roof).toBeTruthy();expect(after.session.massifCamp?.fire).toBeTruthy();
  await page.screenshot({path:info.outputPath('camp-toit-foyer-montes.png')});
  await gesture(overlay.getByRole('button',{name:'Sauver et quitter',exact:true}));const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();
  const exitRow=await row(page,dbName,initial.id),exitSave=readNativeMassifChantierSave(exitRow.primary);expect(exitSave.kind).toBe('composite');if(exitSave.kind!=='composite')throw Error('reprise camp');
  expect(exitSave.session.massifCamp?.roof).toEqual(after.session.massifCamp?.roof);expect(exitSave.session.massifCamp?.fire).toEqual(after.session.massifCamp?.fire);expect(exitSave.session.cloches.world.bag).toEqual(after.session.cloches.world.bag);
  await gesture(resume);await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(overlay.getByRole('status')).toContainText('Carnet alpin repris.');await expect(roof).toBeHidden();await expect(fire).toBeHidden();expect(await row(page,dbName,initial.id)).toEqual(exitRow);
  await page.screenshot({path:info.outputPath('camp-repris.png')});expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

test('actual Dent arrival docks Goulet with same paid camp then resumes ordinary owner on mobile',async({browser},info)=>{
 test.setTimeout(150000);
 const initial=await makeTrialGouletArrivalRow(),ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
 await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
  const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
  q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
 }),{name:dbName,initial});await page.goto('/?alpine-lab=1');
 const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}),overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await resume.tap();await expect(scene).toHaveAttribute('data-alpine-frame','dent');
 const dock=overlay.getByRole('button',{name:'Accoster au Goulet',exact:true});await expect(dock).toBeEnabled();await dock.tap();
 await expect(scene).toHaveAttribute('data-alpine-frame','goulet');await expect(overlay.getByRole('status')).toContainText('Goulet noir');
 const landed=await row(page,dbName,initial.id);expect(landed.revision).toBe(initial.revision+1);expect(landed.backup).toBe(initial.primary);
 const before=readNativeMassifChantierSave(initial.primary),after=readNativeMassifChantierSave(landed.primary);expect(before.kind).toBe('composite');expect(after.kind).toBe('composite');if(before.kind!=='composite'||after.kind!=='composite')throw Error('native route');
 expect(after.session.dent?.trip).toBeUndefined();expect(after.session.massif?.trip).toBeUndefined();expect(after.session.cloches.world.region).toBe('shoal');expect(after.session.cloches.world.nav.mode).toBe('moored');
 expect(after.session.massifCamp).toEqual(before.session.massifCamp);expect(after.session.massifChantier).toEqual(before.session.massifChantier);expect(after.session.cloches.world.bag).toEqual(before.session.cloches.world.bag);
 await page.screenshot({path:info.outputPath('goulet-accoste.png')});await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).tap();await expect(resume).toBeEnabled();const exited=await row(page,dbName,initial.id);await page.setViewportSize({width:320,height:480});await resume.tap();
 await expect(scene).toHaveAttribute('data-alpine-frame','goulet');await expect(overlay.getByRole('status')).toContainText('Carnet alpin repris.');expect(await row(page,dbName,initial.id)).toEqual(exited);
 await page.screenshot({path:info.outputPath('goulet-repris.png')});
 const currentPass=after.session.cloches.world.passage,choice=overlay.getByRole('button',{name:currentPass==='large'?'Choisir le chenal':'Choisir le large',exact:true});await expect(choice).toBeEnabled();await choice.tap();await expect.poll(async()=>(await row(page,dbName,initial.id)).revision).toBe(exited.revision+1);
 const selected=await row(page,dbName,initial.id),nativeSelected=readNativeMassifChantierSave(selected.primary);expect(nativeSelected.kind).toBe('composite');if(nativeSelected.kind!=='composite')throw Error('passage');expect(nativeSelected.session.cloches.world.passage).not.toBe(currentPass);
 const launch=overlay.getByRole('button',{name:'Rembarquer',exact:true});await expect(launch).toBeEnabled();await launch.tap();await expect.poll(async()=>(await row(page,dbName,initial.id)).revision).toBe(selected.revision+1);await expect(overlay.getByRole('status')).toContainText('Goulet noir · Mer');
 const departed=await row(page,dbName,initial.id),nativeDeparted=readNativeMassifChantierSave(departed.primary);expect(nativeDeparted.kind).toBe('composite');if(nativeDeparted.kind!=='composite')throw Error('embarquement');expect(nativeDeparted.session.cloches.world.nav.mode).toBe('sailing');expect(nativeDeparted.session.massifCamp).toEqual(after.session.massifCamp);
 await page.keyboard.down('w');await page.waitForTimeout(330);await page.keyboard.up('w');await overlay.getByRole('button',{name:'Sauver',exact:true}).tap();await expect.poll(async()=>(await row(page,dbName,initial.id)).revision).toBe(departed.revision+1);
 expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

test('Dent only actual return docks, resumes same row and normal launch without Massif',async({browser},info)=>{
 test.setTimeout(150000);const initial=await makeTrialDentReturnRow(),ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dentDb,initial});await page.goto('/?alpine-lab=1');
  const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}),overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await resume.tap();await expect(scene).toHaveAttribute('data-alpine-frame','dent');
  const dock=overlay.getByRole('button',{name:'Accoster au Goulet',exact:true});await expect(dock).toBeEnabled();await dock.tap();await expect(scene).toHaveAttribute('data-alpine-frame','goulet');await expect(overlay.getByRole('status')).toContainText('Goulet noir · À pied');
  const landed=await row(page,dentDb,initial.id);expect(landed.revision).toBe(initial.revision+1);expect(landed.backup).toBe(initial.primary);expect(landed.origin).toBe(initial.origin);
  const after=readNativeDentSave(landed.primary),before=readNativeDentSave(initial.primary);expect(after.kind).toBe('composite');expect(before.kind).toBe('composite');if(after.kind!=='composite'||before.kind!=='composite')throw Error('native Dent');
  expect(after.session.dent?.trip).toBeUndefined();expect(after.session.dent?.seen).toBe(true);expect(after.session.massif).toBeUndefined();expect(after.session.cloches.world.bag).toEqual(before.session.cloches.world.bag);expect(after.session.cloches.world.nav.mode).toBe('moored');
  await page.screenshot({path:info.outputPath('dent-only-goulet.png')});await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).tap();await expect(resume).toBeEnabled();const exited=await row(page,dentDb,initial.id);await resume.tap();await expect(scene).toHaveAttribute('data-alpine-frame','goulet');await expect(overlay.getByRole('status')).toContainText('Carnet alpin repris.');expect(await row(page,dentDb,initial.id)).toEqual(exited);
  const old=after.session.cloches.world.passage,choice=old==='large'?'chenal':'large',select=overlay.getByRole('button',{name:choice==='large'?'Choisir le large':'Choisir le chenal',exact:true});await expect(select).toBeEnabled();await select.tap();await expect.poll(async()=>(await row(page,dentDb,initial.id))?.revision).toBe(exited.revision+1);
  const chosen=await row(page,dentDb,initial.id),nativeChoice=readNativeDentSave(chosen.primary);if(nativeChoice.kind!=='composite')throw Error('native pass');expect(nativeChoice.session.cloches.world.passage).toBe(choice);
  const embark=overlay.getByRole('button',{name:'Rembarquer',exact:true});await expect(embark).toBeEnabled();await embark.tap();await expect(overlay.getByRole('status')).toContainText('Goulet noir · Mer');const sailed=await row(page,dentDb,initial.id);expect(sailed.revision).toBe(chosen.revision+1);expect(sailed.backup).toBe(chosen.primary);
  const nativeSailed=readNativeDentSave(sailed.primary);if(nativeSailed.kind!=='composite')throw Error('native sailed');expect(nativeSailed.session.cloches.world.nav.mode).toBe('sailing');expect(nativeSailed.session.massif).toBeUndefined();
  await page.screenshot({path:info.outputPath('dent-only-mer.png')});expect(await row(page,dbName,initial.id)).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

for(const [mode,width,height,touch] of [['dent',320,480,true],['massif',844,390,false]] as const)test('ordinary '+mode+' native gathering, rope and attack on the same returned owner',async({browser},info)=>{
 test.setTimeout(150000);
 let initial; if(mode==='dent')initial=await makeTrialOrdinaryFieldRow();else{const q=await makeTrialMassifOrdinaryFieldRepo();try{initial=structuredClone(q.row);}finally{q.close();}}
 const name=mode==='dent'?dentDb:dbName,ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));const gesture=(l:ReturnType<Page['locator']>)=>touch?l.tap():l.click();
 const read=(raw:string)=>{const r=mode==='dent'?readNativeDentSave(raw):readNativeMassifChantierSave(raw);if(r.kind!=='composite')throw Error('native owner');return r.session;};
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name,initial});await page.goto('/?alpine-lab=1');
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await gesture(page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}));await expect(scene).toHaveAttribute('data-alpine-frame','rivage');
  const pre=read(initial.primary),bag=pre.cloches.world.bag,rope=pre.cloches.world.atelier?.corde??0,act=overlay.getByRole('button',{name:'Cueillir',exact:true});
  const journalButton=overlay.getByRole('button',{name:'Carnet',exact:true});await expect(journalButton).toBeEnabled();await gesture(journalButton);const journal=overlay.getByRole('region',{name:'Carnet ordinaire'}),nativeJournal=ordinaryJournalSnapshot(pre)!;await expect(journal).toBeVisible();await expect(journal).toContainText(nativeJournal.objective);await expect(journal).toContainText(nativeJournal.context);await expect(journal.getByRole('img',{name:'Carte locale · repères connus'})).toBeVisible();expect(await row(page,name,initial.id)).toEqual(initial);await page.screenshot({path:info.outputPath('carnet-ordinaire-'+mode+'.png')});await gesture(journal.getByRole('button',{name:'Fermer',exact:true}));await expect(journal).toBeHidden();
  for(let i=1;i<=2;i++){await expect(act).toBeEnabled();await gesture(act);await expect.poll(async()=>(await row(page,name,initial.id))?.revision).toBe(initial.revision+i);const gathered=read((await row(page,name,initial.id)).primary);expect(gathered.cloches.world.bag.fibre).toBe(bag.fibre+i);}
  const gatherRow=await row(page,name,initial.id);await gesture(overlay.getByRole('button',{name:'Fabriquer',exact:true}));const panel=overlay.getByRole('region',{name:'Fabrication ordinaire'});await expect(panel).toBeVisible();const recipe=panel.getByRole('button',{name:'Fabriquer Corde tressée',exact:true});await expect(recipe).toBeEnabled();await expect(recipe.locator('xpath=..')).toContainText('fibre '+(bag.fibre+2)+'/2');
  const rect=await recipe.boundingBox();expect(rect!.width).toBeGreaterThanOrEqual(44);expect(rect!.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:info.outputPath('fabrication-prix-'+mode+'.png')});await gesture(recipe);await expect.poll(async()=>(await row(page,name,initial.id))?.revision).toBe(initial.revision+3);
  const paid=await row(page,name,initial.id),nativePaid=read(paid.primary);expect(paid.backup).toBe(gatherRow.primary);expect(paid.origin).toBe(initial.origin);expect(nativePaid.cloches.world.bag.fibre).toBe(bag.fibre);expect(nativePaid.cloches.world.atelier?.corde).toBe(rope+1);expect(nativePaid.massifCamp).toEqual(pre.massifCamp);if(bag.fibre<2)await expect(recipe).toBeDisabled();
  await gesture(panel.getByRole('button',{name:'Fermer',exact:true}));await expect(panel).toBeHidden();const hit=overlay.getByRole('button',{name:'Frapper',exact:true});await expect(hit).toBeEnabled();await gesture(hit);await expect.poll(async()=>(await row(page,name,initial.id))?.revision).toBe(initial.revision+4);
  const fought=await row(page,name,initial.id),fightNative=read(fought.primary);expect(fought.backup).toBe(paid.primary);expect(fightNative.cloches.world.player.stamina).toBeLessThan(95);expect(fightNative.massifCamp).toEqual(pre.massifCamp);expect(fightNative.cloches.world.atelier?.corde).toBe(rope+1);await page.screenshot({path:info.outputPath('combat-revenu-'+mode+'.png')});
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

test('ordinary live Blender hearth preview, real canvas aim and single paid pose in returned Dent carnet',async({browser},info)=>{
 test.setTimeout(150000);const q=await makeTrialOrdinaryHearthRepo(),initial=structuredClone(q.row),target=q.target;q.close();const width=844,height=390,ctx=await browser.newContext({viewport:{width,height},hasTouch:false,isMobile:false,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dentDb,initial});await page.goto('/?alpine-lab=1');
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).click();await expect(scene).toHaveAttribute('data-alpine-frame','rivage');const read=readNativeDentSave(initial.primary);if(read.kind!=='composite')throw Error('native');const w=read.session.cloches.world,p=w.player,h=walkingHeight(w,p.x,p.z),a=width/height,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.5,camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);
  camera.position.set(p.x,h+.39+Math.sin(.785)*62,p.z+Math.cos(.785)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const projection=new T.Vector3(target.x,constructionGround(w,target.x,target.z),target.z).project(camera),x=(projection.x+1)/2*width,yCss=(1-projection.y)/2*height;
  const build=overlay.getByRole('button',{name:'Construire foyer',exact:true});await expect(build).toBeEnabled();await build.click();const place=overlay.getByRole('button',{name:'Poser ici',exact:true});await expect(place).toBeDisabled();
  await page.mouse.click(x,yCss);await expect(scene).toHaveAttribute('data-foyer','blender');if(!await place.isEnabled())await page.mouse.click(x,yCss);await expect(scene).toHaveAttribute('data-foyer-preview','blender');await expect(place).toBeEnabled();await expect(overlay.getByRole('status')).toContainText('3 bois');await expect(overlay.getByRole('status')).toContainText('3 pierres');expect(await row(page,dentDb,initial.id)).toEqual(initial);
  await overlay.getByRole('button',{name:'Pivoter',exact:true}).click();await expect(place).toBeDisabled();await page.mouse.click(x,yCss);await expect(place).toBeEnabled();await page.screenshot({path:info.outputPath('foyer-ordinaire-apercu.png')});await place.click();await expect(overlay.getByRole('status')).toContainText('Foyer monté.');
  const paid=await row(page,dentDb,initial.id);expect(paid.revision).toBe(initial.revision+1);expect(paid.backup).toBe(initial.primary);const native=readNativeDentSave(paid.primary);if(native.kind!=='composite')throw Error('post');const after=native.session.cloches.world;expect(after.bag.bois).toBe(w.bag.bois-3);expect(after.bag.pierre).toBe(w.bag.pierre-3);expect(after.serial).toBe(w.serial+1);const fire=after.buildings.find(b=>b.id==='pose-'+after.serial)!;expect(fire.kind).toBe('feu');expect(fire.x).toBeCloseTo(target.x,1);expect(fire.z).toBeCloseTo(target.z,1);expect(fire.a).toBeCloseTo(Math.PI/4,5);await expect(scene).toHaveAttribute('data-foyer','blender');await page.screenshot({path:info.outputPath('foyer-ordinaire-pose.png')});
  await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).click();await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).click();await expect(scene).toHaveAttribute('data-alpine-frame','rivage');const resumed=readNativeDentSave((await row(page,dentDb,initial.id)).primary);if(resumed.kind!=='composite')throw Error('resume');expect(resumed.session.cloches.world.buildings.find(b=>b.id===fire.id)).toEqual(fire);expect(resumed.session.cloches.world.bag).toEqual(after.bag);await expect(scene).toHaveAttribute('data-foyer','blender');expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

test('real restored Massif Cape purchase refuses missing authored asset, then explicit retry equips and saves exactly once',async({browser},info)=>{
 test.setTimeout(150000);const initial=await makeTrialCapeRow(),ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];let requests=0,fail=true;
 page.on('pageerror',e=>errors.push(e.message));await page.route(u=>/(?:^|\/)cape-doublee(?:-[A-Za-z0-9_-]+)?\.glb$/.test(u.pathname),async route=>{requests++;if(fail)await route.abort('failed');else await route.continue();});
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});await page.goto('/?alpine-lab=1');
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(scene).toHaveAttribute('data-alpine-gear',/"cape":"none"/i);
  const cape=overlay.getByRole('button',{name:'Cape · 2 cordes + 2 fibres',exact:true});await expect(cape).toBeEnabled();await cape.tap();await expect.poll(()=>requests).toBe(1);await expect(overlay.getByRole('status')).toContainText('Action refusée');await expect(cape).toBeEnabled();expect(await row(page,dbName,initial.id)).toEqual(initial);expect(JSON.parse((await scene.getAttribute('data-alpine-gear'))!).cape).toBe('none');
  fail=false;await cape.tap();await expect.poll(()=>requests).toBe(2);await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);await expect(overlay.getByRole('status')).toContainText('Cape fabriquée et équipée.');await expect(cape).toBeHidden();expect(JSON.parse((await scene.getAttribute('data-alpine-gear'))!).cape).toBe('base');
  const paid=await row(page,dbName,initial.id);expect(paid.backup).toBe(initial.primary);const native=readNativeMassifChantierSave(paid.primary);if(native.kind!=='composite')throw Error('Cape');expect(native.session.cloches.world.bag.fibre).toBe(0);expect(native.session.cloches.world.atelier?.corde).toBe(0);expect(native.session.cloches.world.atelier?.cape).toBe(true);expect(native.session.massifChantier?.phase).toBe('restaure');await page.screenshot({path:info.outputPath('cape-authentique-payee.png')});
  await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).tap();await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(cape).toBeHidden();expect(JSON.parse((await scene.getAttribute('data-alpine-gear'))!).cape).toBe('base');await page.screenshot({path:info.outputPath('cape-authentique-reprise.png')});
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

test('returned native Dent completes actual Cité caisson via same owner trial, cancel, confirm and reload',async({browser},info)=>{
 test.setTimeout(150000);const q=await makeTrialOrdinaryCiteRepo(),initial=structuredClone(q.row),site=q.site;q.close();const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:false,isMobile:false,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dentDb,initial});await page.goto('/?alpine-lab=1');
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).click();await expect(scene).toHaveAttribute('data-alpine-frame','goulet');await expect(scene).toHaveAttribute('data-cite-ouvrage','blender');await expect(scene).toHaveAttribute('data-halle-cite','blender');
  const before=readNativeDentSave(initial.primary);if(before.kind!=='composite')throw Error('native');const bag=before.session.cloches.world.bag,buildings=before.session.cloches.world.buildings,goal=islandToWorld(before.session.cloches.world.seed,'shoal',site.appuis.terrasses);
  const take=overlay.getByRole('button',{name:'Examiner',exact:true});await expect(take).toBeEnabled();await take.click();await expect(overlay.getByRole('status')).toContainText('Deux appuis :');
  await page.keyboard.down('d');try{await expect.poll(async()=>JSON.parse((await scene.getAttribute('data-alpine-pose'))!).x,{timeout:35000,intervals:[50,100,150]}).toBeGreaterThan(goal.x-.8);}finally{await page.keyboard.up('d');}
  const move=overlay.getByRole('button',{name:'Aperçu',exact:true});await expect(move).toBeEnabled();await move.click();await expect(scene).toHaveAttribute('data-cite-caisson','essai-terrasses');
  const confirmation=overlay.getByRole('region',{name:'Confirmation de la Cité'});await expect(confirmation).toBeVisible();await expect(confirmation).toContainText('Choix définitif, sans matériaux.');await page.screenshot({path:info.outputPath('cite-confirmer-essai.png')});
  const provisional=readNativeDentSave((await row(page,dentDb,initial.id)).primary);if(provisional.kind!=='composite')throw Error('provisional');expect(provisional.session.cloches.world.cite).toBeUndefined();expect(provisional.session.cloches.world.bag).toEqual(bag);
  await confirmation.getByRole('button',{name:'Revenir au chantier',exact:true}).click();await expect(confirmation).toBeHidden();await expect(scene).toHaveAttribute('data-cite-caisson','flottant');await move.click();await expect(confirmation).toBeVisible();
  // Simulate the browser's visibility interruption without pretending to navigate the game.
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect(confirmation).toBeHidden();await expect(scene).toHaveAttribute('data-cite-caisson','flottant');
  await overlay.getByRole('button',{name:'Reprendre',exact:true}).click();await move.click();await expect(confirmation).toBeVisible();await confirmation.getByRole('button',{name:'Fixer le caisson',exact:true}).click();await expect(confirmation).toBeHidden();await expect(scene).toHaveAttribute('data-cite-caisson','terrasses');await expect(overlay.getByRole('status')).toContainText('Chapitre de la Cité accompli');
  const paid=readNativeDentSave((await row(page,dentDb,initial.id)).primary);if(paid.kind!=='composite')throw Error('paid');expect(paid.session.cloches.world.cite?.ouvrage).toBe('terrasses');expect(paid.session.cloches.world.bag).toEqual(bag);expect(paid.session.cloches.world.buildings).toEqual(buildings);await page.screenshot({path:info.outputPath('cite-terrasses-terminees.png')});
  await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).click();await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).click();await expect(scene).toHaveAttribute('data-alpine-frame','goulet');await expect(scene).toHaveAttribute('data-cite-caisson','terrasses');const resumed=readNativeDentSave((await row(page,dentDb,initial.id)).primary);if(resumed.kind!=='composite')throw Error('resume');expect(resumed.session.cloches.world.cite?.ouvrage).toBe('terrasses');expect(resumed.session.cloches.world.bag).toEqual(bag);expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
