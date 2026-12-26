import {expect,test,type Page} from '@playwright/test';
import {makeTrialMassifRow,makeTrialOrdinaryGate} from './alpine-trial-fixture.ts';
import {MASSIF_SURFACE_SHA} from '../src/massif-surface-baked.ts';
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
