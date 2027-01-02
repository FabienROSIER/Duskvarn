import {expect,test,type Page} from '@playwright/test';
import {makeTrialFastAlpineRow,makeTrialBlockingCampRow,makeTrialResourceRow,makeTrialCampRow,makeTrialMassifRow,makeTrialOrdinaryGate,makeTrialGouletArrivalRow,makeTrialDentReturnRow,makeTrialOrdinaryFieldRow,makeTrialMassifOrdinaryFieldRepo,makeTrialOrdinaryHearthRepo,makeTrialCapeRow,makeTrialOrdinaryCiteRepo,makeTrialRecoveringCampRow} from './alpine-trial-fixture.ts';
import {MASSIF_SURFACE_SHA} from '../src/massif-surface-baked.ts';
import * as T from 'three';
import {readNativeDentSave,readNativeMassifChantierSave} from '../src/expedition-save.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {walkingHeight,constructionGround,islandToWorld} from '../src/world.ts';
import {ordinaryJournalSnapshot} from '../src/alpine-ordinary-actions.ts';
const dbName='duskvarn-lab-native-massif-chantier-v11',dentDb='duskvarn-lab-native-dent-v11';
// Same native active-route cases as the historical candidate, on the true standard URL.
const entryUrl='/',entryLabel='Vers la Dent Blanche';
test.describe.configure({timeout:180000,retries:0});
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
  await page.goto(entryUrl);await page.locator('#continue').tap();
  const entry=page.getByRole('button',{name:entryLabel});await expect(entry).toBeVisible();await entry.tap();
  await expect(page.locator('#alpine-overlay')).toBeVisible();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');
  await expect(page.locator('#alpine-overlay [role=status]')).toContainText('Dent Blanche');
  await expect.poll(async()=>!!await row(page,dentDb,'dent-1')).toBe(true);
  await page.screenshot({path:info.outputPath('dent-entree-mobile.png')});
  const ordinary=await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'));
  await page.locator('#alpine-overlay').getByRole('button',{name:'Sauver et quitter'}).tap();await expect(page.locator('#alpine-resume')).toBeVisible();
  const saved=await row(page,dentDb,'dent-1');expect(saved).toBeTruthy();await page.setViewportSize({width:320,height:480});
  const panel=page.locator('#alpine-resume'),resumeDent=panel.getByRole('button',{name:'Reprendre',exact:true});await expect(resumeDent).toBeEnabled();
  const card=panel.locator('.alpine-row').filter({has:page.getByRole('button',{name:'Reprendre',exact:true})});await expect(card.locator(':scope > span')).toHaveText('Dent Blanche · Prêt à reprendre');const detail=card.locator('details'),summary=detail.locator('summary');await expect(detail).not.toHaveAttribute('open','');await expect(summary).toHaveText('Détails du carnet');
  const reachable=async()=>{await summary.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest'}));await expect.poll(()=>summary.evaluate(e=>new Promise(resolve=>{const io=new IntersectionObserver(([entry])=>{io.disconnect();const r=e.getBoundingClientRect(),points=[[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2],[r.x+r.width/2,r.y+r.height/2]];resolve({ratio:entry.intersectionRatio,hit:points.every(([x,y])=>e.contains(document.elementFromPoint(x,y))),width:r.width>=44,height:r.height>=44});},{threshold:[0,1]});io.observe(e);}))).toEqual({ratio:1,hit:true,width:true,height:true});};
  await reachable();await summary.tap();await reachable();await expect(detail).toHaveAttribute('open','');await expect(detail).toContainText(saved.id+' · rév. '+saved.revision);expect(await row(page,dentDb,'dent-1')).toEqual(saved);await summary.tap();await expect(detail).not.toHaveAttribute('open','');
  await expect(panel.locator('#alpine-import-pair')).toBeVisible();await expect(card.getByRole('button',{name:'Exporter',exact:true})).toBeVisible();await resumeDent.tap();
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
  await page.goto(entryUrl);
  const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();await resume.tap();
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await expect(overlay).toBeVisible();await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  await expect(overlay.getByRole('button',{name:'Activer la Combe'})).toHaveCount(0);
  const journal=overlay.getByRole('button',{name:'Carnet',exact:true});await journal.tap();
  const panel=overlay.getByRole('region',{name:'Carnet ordinaire'});await expect(panel.getByRole('img',{name:'Carte alpine · repères connus'})).toBeVisible();await expect(panel).toContainText('Combe');await expect(panel).toContainText('Mouillage');await expect(panel).toContainText('Plancher incomplet : 3 bois rendent l’établi accessible.');await expect(panel).toContainText('Cape facultative : elle ralentit le refroidissement.');
  // The actual SVG CTM determines font size in on-screen CSS pixels;
  // the north and scale captions must remain readable after resizing.
  const readableChart=panel.getByRole('img',{name:'Carte alpine · repères connus'});
  for(const viewport of [{width:320,height:480},{width:844,height:390}]){
    await page.setViewportSize(viewport);
    const captions=await readableChart.locator('.alpine-chart-inscription').evaluateAll(elements=>elements.map(node=>{
      const e=node as SVGTextElement,m=e.getScreenCTM();if(!m)throw Error('chart CTM');
      const b=e.getBBox(),r=e.ownerSVGElement!.getBoundingClientRect();
      const points=[[b.x,b.y],[b.x+b.width,b.y+b.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m));
      return {text:e.textContent,px:parseFloat(getComputedStyle(e).fontSize)*Math.hypot(m.a,m.b),inside:points.every(q=>q.x>=r.left-.5&&q.x<=r.right+.5&&q.y>=r.top-.5&&q.y<=r.bottom+.5)};
    }));
    expect(captions.map(c=>c.text)).toEqual(expect.arrayContaining(['N','20 m']));
    for(const c of captions){expect(c.px,viewport.width+' map '+c.text+' actual CSS pixels').toBeGreaterThanOrEqual(12);expect(c.inside).toBe(true);}
    if(viewport.width===844)for(const id of ['canot','refuge-2']){
      const mark=panel.locator('button[data-journal-mark="'+id+'"]'),pin=readableChart.locator('[data-chart-pin="'+id+'"]');
      await mark.scrollIntoViewIfNeeded();await expect(mark).toBeEnabled();await mark.tap();
      await expect(mark).toHaveAttribute('aria-pressed','true');await expect(pin).toHaveAttribute('data-selected','true');
      const visibility=await panel.evaluate((root,id)=>{
        const p=root.getBoundingClientRect(),h=root.querySelector('header')!.getBoundingClientRect(),top=Math.max(p.top,h.bottom,0),bottom=Math.min(p.bottom,innerHeight),left=Math.max(p.left,0),right=Math.min(p.right,innerWidth);
        const ratio=(e:Element)=>{const r=e.getBoundingClientRect();return Math.max(0,Math.min(r.right,right)-Math.max(r.left,left))*Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top))/(r.width*r.height);};
        const pin=root.querySelector('[data-chart-pin="'+id+'"]')!,detail=root.querySelector('.alpine-chart-selection')!,r=pin.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {pin:ratio(pin),detail:ratio(detail),center:!!hit&&pin.contains(hit)};
      },id);
      expect(visibility.pin,id+' selected pin visible').toBeGreaterThanOrEqual(.99);expect(visibility.detail).toBeGreaterThanOrEqual(.99);expect(visibility.center).toBe(true);
    }
  }
  await page.setViewportSize({width:320,height:480});
  expect(await row(page,dbName,initial.id)).toEqual(initial);await panel.getByRole('button',{name:'Fermer',exact:true}).tap();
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
  const actionLayout=await overlay.evaluate(root=>{
    const buttons=[...root.querySelectorAll<HTMLButtonElement>('.alpine-cameras button,.alpine-commands button,.alpine-move button')].filter(b=>b.getClientRects().length);
    return buttons.map(b=>{const r=b.getBoundingClientRect();return {label:b.textContent,w:r.width,h:r.height,inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,hit:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overlap:buttons.some(q=>{if(q===b)return false;const a=q.getBoundingClientRect();return Math.min(r.right,a.right)>Math.max(r.left,a.left)+.5&&Math.min(r.bottom,a.bottom)>Math.max(r.top,a.top)+.5;})};});
  });
  for(const b of actionLayout){expect(b.w,b.label??'').toBeGreaterThanOrEqual(44);expect(b.h,b.label??'').toBeGreaterThanOrEqual(44);expect(b.inside,b.label??'').toBe(true);expect(b.hit,b.label??'').toBe(true);expect(b.overlap,b.label??'').toBe(false);}
  const mountain=overlay.getByRole('button',{name:'Vue montagne',exact:true});await expect(mountain).toBeEnabled();await mountain.tap();
  await expect(overlay.getByRole('button',{name:'Vue rapprochée',exact:true})).toHaveAttribute('aria-pressed','true');
  const wider=JSON.parse((await overlay.getAttribute('data-mountain-readout'))!);expect(wider.after.mode).toBe('overview');expect(wider.after.cameraId).toBe(wider.before.cameraId);expect(wider.after.halfY).toBeGreaterThanOrEqual(wider.before.halfY*1.15);expect(wider.after.body.inside).toBe(true);expect(wider.after.body.height).toBeGreaterThanOrEqual(28);
  await page.screenshot({path:info.outputPath('massif-vue-montagne-paysage.png')});
  await overlay.getByRole('button',{name:'Vue rapprochée',exact:true}).tap();await expect(mountain).toHaveAttribute('aria-pressed','false');
  const close=JSON.parse((await overlay.getAttribute('data-mountain-readout'))!);expect(close.after.cameraId).toBe(wider.after.cameraId);expect(close.after.halfY).toBeCloseTo(wider.before.halfY,5);expect((await row(page,dbName,initial.id)).primary).toBe(paid.primary);
  await page.setViewportSize({width:320,height:480});await journal.tap();await expect(panel).toContainText('Plancher réparé · établi accessible.');await expect(panel).not.toContainText('3 bois rendent l’établi');expect((await row(page,dbName,initial.id)).primary).toBe(paid.primary);await panel.getByRole('button',{name:'Fermer',exact:true}).tap();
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
  }),{name:dbName,initial});await page.goto(entryUrl);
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
  await gesture(pos);await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+2);await expect(overlay.getByRole('status')).toContainText('Foyer monté.');await expect(readout).toContainText('À pied · Au feu');await expect(readout).toContainText(/Chaleur \d+ [↑=]/);await expect(fire).toBeHidden();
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

test('real restored Massif Cape purchase refuses missing authored asset, then explicit retry equips and saves exactly once',async({browser},info)=>{
 test.setTimeout(150000);const initial=await makeTrialCapeRow(),ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];let requests=0,fail=true;
 page.on('pageerror',e=>errors.push(e.message));await page.route(u=>/(?:^|\/)cape-doublee(?:-[A-Za-z0-9_-]+)?\.glb$/.test(u.pathname),async route=>{requests++;if(fail)await route.abort('failed');else await route.continue();});
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});await page.goto(entryUrl);
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(scene).toHaveAttribute('data-alpine-gear',/"cape":"none"/i);
  const cape=overlay.getByRole('button',{name:'Cape · 2 cordes + 2 fibres',exact:true});await expect(cape).toBeEnabled();await cape.tap();await expect.poll(()=>requests).toBe(1);await expect(overlay.getByRole('status')).toContainText('Action refusée');await expect(cape).toBeEnabled();expect(await row(page,dbName,initial.id)).toEqual(initial);expect(JSON.parse((await scene.getAttribute('data-alpine-gear'))!).cape).toBe('none');
  fail=false;await cape.tap();await expect.poll(()=>requests).toBe(2);await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);await expect(overlay.getByRole('status')).toContainText('Cape fabriquée et équipée.');await expect(cape).toBeHidden();expect(JSON.parse((await scene.getAttribute('data-alpine-gear'))!).cape).toBe('base');
  const paid=await row(page,dbName,initial.id);expect(paid.backup).toBe(initial.primary);const native=readNativeMassifChantierSave(paid.primary);if(native.kind!=='composite')throw Error('Cape');expect(native.session.cloches.world.bag.fibre).toBe(0);expect(native.session.cloches.world.atelier?.corde).toBe(0);expect(native.session.cloches.world.atelier?.cape).toBe(true);expect(native.session.massifChantier?.phase).toBe('restaure');await page.screenshot({path:info.outputPath('cape-authentique-payee.png')});await overlay.getByRole('button',{name:'Carnet',exact:true}).tap();const journal=overlay.getByRole('region',{name:'Carnet ordinaire'});await expect(journal).toContainText('Cape équipée.');await expect(journal).not.toContainText('Cape facultative');expect((await row(page,dbName,initial.id)).primary).toBe(paid.primary);await journal.getByRole('button',{name:'Fermer',exact:true}).tap();
  await overlay.getByRole('button',{name:'Sauver et quitter',exact:true}).tap();await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(cape).toBeHidden();expect(JSON.parse((await scene.getAttribute('data-alpine-gear'))!).cape).toBe('base');await page.screenshot({path:info.outputPath('cape-authentique-reprise.png')});
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});


// Actual native approach saved through the repository; the browser performs
// every harvest against the existing canonical alpine owner, not a pose setter.
for(const [width,height,touch] of [[320,480,true],[844,390,false]] as const)test('Massif Combe resource readout '+width+' and honest regrowth after real harvest',async({browser},info)=>{
 const initial=await makeTrialResourceRow(),ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>touch?l.tap():l.click();
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});await page.goto(entryUrl);
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene'),readout=overlay.getByRole('status');await gesture(page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}));await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  const read=readNativeMassifChantierSave(initial.primary);expect(read.kind).toBe('composite');if(read.kind!=='composite')throw Error('fixture');
  const n=read.session.massifCamp!.nodes![0],bag=read.session.cloches.world.bag.bois;expect(n.left).toBe(6);
  await expect(readout).toContainText('Bois : 6 · renouvelable');await expect(readout).toContainText(/Chaleur \d+ ↓/);expect(await row(page,dbName,initial.id)).toEqual(initial);
  const layout=async()=>await expect.poll(async()=>{const a=await readout.boundingBox(),b=await overlay.locator('.alpine-cameras').boundingBox();return !!a&&!!b&&a.x>=0&&a.y>=0&&a.x+a.width<=width&&a.y+a.height<=b.y;}).toBe(true);
  await layout();await page.screenshot({path:info.outputPath('combe-resource-before.png')});
  const gather=overlay.getByRole('button',{name:'Récolter bois',exact:true});let remaining=6;
  for(let i=0;i<6&&remaining>0;i++){
   await expect(gather).toBeEnabled();await gesture(gather);
   await expect.poll(async()=>{const t=await readout.textContent();const m=t?.match(/Bois : (\d+) · renouvelable/);return m?Number(m[1]):t?.includes('Bois · repousse :')?0:remaining;}).toBeLessThan(remaining);
   const t=await readout.textContent(),m=t?.match(/Bois : (\d+) · renouvelable/);remaining=m?Number(m[1]):0;
  }
  expect(remaining).toBe(0);await expect(readout).toContainText('Bois · repousse : 5 min jeu');await expect(gather).toHaveCount(0);await layout();await page.screenshot({path:info.outputPath('combe-resource-depleted.png')});
  await gesture(overlay.getByRole('button',{name:'Sauver',exact:true}));await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);
  const saved=await row(page,dbName,initial.id),after=readNativeMassifChantierSave(saved.primary);expect(after.kind).toBe('composite');if(after.kind!=='composite')throw Error('save');
  expect(after.session.cloches.world.bag.bois).toBe(bag+6);const cut=after.session.massifCamp!.nodes![0];expect(cut.left).toBe(0);expect(cut.regrowAt!-after.session.cloches.world.t).toBeGreaterThan(240);expect(cut.regrowAt!-after.session.cloches.world.t).toBeLessThanOrEqual(300);expect(saved.backup).toBe(initial.primary);
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

// A real harvested Combe: the player sees lost renewal before paying, can
// cancel without changing the saved row, and may deliberately build anyway.
for(const [width,height,touch] of [[320,480,true],[844,390,false]] as const)test('Massif Combe construction regrowth warning '+width+' before any payment',async({browser},info)=>{
 const initial=await makeTrialBlockingCampRow(),ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>touch?l.tap():l.click();
 try{
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});await page.goto(entryUrl);
  const read=readNativeMassifChantierSave(initial.primary);expect(read.kind).toBe('composite');if(read.kind!=='composite')throw Error('fixture');
  const s=read.session,v=presentationNativeMassif(s)!,p=v.player,pin=s.massifCamp!.nodes![0],target={x:pin.x+3,z:pin.z+1};expect(pin.left).toBe(0);expect(s.massifCamp!.roof).toBeUndefined();
  const a=width/height,y=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.5,h=v.height(p.x,p.z),camera=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176);
  camera.position.set(p.x,h+.39+Math.sin(.785)*62,p.z+Math.cos(.785)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const projected=new T.Vector3(target.x,v.height(target.x,target.z),target.z).project(camera),x=(projected.x+1)/2*width,yCss=(1-projected.y)/2*height;
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene'),status=overlay.getByRole('status');await gesture(page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}));await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  const roof=overlay.getByRole('button',{name:'Construire toit',exact:true}),place=overlay.getByRole('button',{name:'Poser ici',exact:true}),cancel=overlay.getByRole('button',{name:'Annuler le camp',exact:true});
  const aim=async()=>{await gesture(roof);await expect(place).toBeDisabled();if(touch)await page.touchscreen.tap(x,yCss);else await page.mouse.click(x,yCss);await expect(place).toBeEnabled();await expect(status).toContainText('Empêche la repousse : bois, pierre, fibre.');await expect(status).toContainText('4 bois');await expect(status).toContainText('3 fibres');expect(await row(page,dbName,initial.id)).toEqual(initial);};
  await aim();await expect.poll(async()=>{const a=await status.boundingBox(),b=await overlay.locator('.alpine-cameras').boundingBox();return !!a&&!!b&&a.x+a.width<=width&&a.y+a.height<=b.y;}).toBe(true);
  for(const button of [place,cancel]){const r=await button.boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);expect(await button.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);}
  await page.screenshot({path:info.outputPath('combe-construction-avant-paiement.png')});await gesture(cancel);await expect(place).toBeHidden();await expect(status).not.toContainText('Empêche la repousse');expect(await row(page,dbName,initial.id)).toEqual(initial);
  await aim();await gesture(place);await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);await expect(status).toContainText('Toit monté.');
  const saved=await row(page,dbName,initial.id),after=readNativeMassifChantierSave(saved.primary);expect(after.kind).toBe('composite');if(after.kind!=='composite')throw Error('save');
  const bag=s.cloches.world.bag;expect(after.session.cloches.world.bag).toEqual({...bag,bois:bag.bois-4,fibre:bag.fibre-3});expect(after.session.massifCamp!.roof).toBeTruthy();expect(after.session.massifCamp!.nodes!.map(n=>n.left)).toEqual([0,0,0,0]);expect(saved.backup).toBe(initial.primary);
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

for(const v of [{stage:'dent',viewport:{width:320,height:480}},{stage:'massif',viewport:{width:844,height:390}}] as const)
test('vrai mouillage alpin : ralentir puis accoster '+v.stage,async({browser})=>{
 const initial=await makeTrialFastAlpineRow(v.stage),name=v.stage==='dent'?dentDb:dbName,ctx=await browser.newContext({viewport:v.viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage();
 try{
  await page.goto('/');
  await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
    const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
    q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name,initial});
  await page.goto(entryUrl);
  const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});
  await expect(resume).toBeEnabled();
  const now=new Date('2027-01-01T21:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  await resume.tap();
  const scene=page.locator('#scene'),overlay=page.locator('#alpine-overlay'),readout=overlay.locator('[role=status]');
  await expect.poll(async()=>{await page.clock.runFor(16);return scene.getAttribute('data-alpine-frame');},{timeout:45000}).toBe(v.stage);
  await page.clock.runFor(32);
  await expect(readout).toContainText('Ralentis pour accoster');
  const action=overlay.getByRole('button',{name:'Accoster',exact:true});
  await expect(action).toBeDisabled();
  await page.clock.runFor(1250);
  await expect(readout).not.toContainText('Ralentis pour accoster');await expect(action).toBeEnabled();
  await action.tap();
  // Massif arrival is a durable transition: detached asset preparation,
  // CAS and re-admission may each need future clock ticks after real I/O.
  // Keep the controlled clock moving until the actual owner appears;
  // never rely on a fixed 190 ms slice followed by a frozen fake clock.
  await expect.poll(async()=>{await page.clock.runFor(100);return readout.textContent();},{timeout:45000}).toContain('À pied');
  const saveButton=overlay.getByRole('button',{name:'Sauver',exact:true});
  await expect.poll(async()=>{await page.clock.runFor(16);return saveButton.isEnabled();},{timeout:15000}).toBe(true);
  if(v.stage==='massif'){
    const arrived=await row(page,name,initial.id);
    expect(arrived.revision).toBe(initial.revision+1);expect(arrived.backup).toBe(initial.primary);
    const decoded=readNativeMassifChantierSave(arrived.primary);
    expect(decoded.kind).toBe('composite');
    if(decoded.kind!=='composite')throw Error('Arrivée Massif non qualifiée');
    expect(decoded.session.massif?.trip?.nav.mode).toBe('moored');expect(decoded.session.massifCamp?.nodes).toBeTruthy();
  }
  await saveButton.tap();
  await expect.poll(async()=>(await row(page,name,initial.id))?.revision).toBeGreaterThan(initial.revision);
  const saved=await row(page,name,initial.id),reader=v.stage==='dent'?readNativeDentSave:readNativeMassifChantierSave;
  const before=reader(initial.primary),after=reader(saved.primary);
  expect(before.kind).toBe('composite');expect(after.kind).toBe('composite');
  if(before.kind!=='composite'||after.kind!=='composite')throw Error('Carnet alpin illisible');
  expect(after.session.cloches.world.bag).toEqual(before.session.cloches.world.bag);expect(after.session.cloches.world.died).toBe(0);
  expect(v.stage==='dent'?after.session.dent?.trip?.nav.mode:after.session.massif?.trip?.nav.mode).toBe('moored');
 }finally{await ctx.close();}
});

test('Massif : vrai foyer payé après défaite, la vie remonte et la reprise conserve le soin',async({browser},info)=>{
 const initial=await makeTrialRecoveringCampRow(),ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  const read=readNativeMassifChantierSave(initial.primary);expect(read.kind).toBe('composite');if(read.kind!=='composite')throw Error('fixture');
  const w=read.session.cloches.world;expect(w.died).toBe(1);expect(w.player.hp).toBeLessThan(90);expect(presentationNativeMassif(read.session)!.thermalRate).toBe(14);
  await page.goto('/');await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});await page.goto(entryUrl);
  const overlay=page.locator('#alpine-overlay'),status=overlay.getByRole('status'),scene=page.locator('#scene'),resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});
  await expect(resume).toBeEnabled();await resume.tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(status).toContainText('À pied · Au feu');
  const displayed=async()=>Number((await status.textContent())?.match(/Vie (\d+)/)?.[1]??0);
  await expect.poll(displayed,{timeout:30000}).toBeGreaterThanOrEqual(Math.round(w.player.hp)+2);
  await page.screenshot({path:info.outputPath('feu-soin-massif.png')});
  await overlay.getByRole('button',{name:'Sauver',exact:true}).tap();await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);
  const saved=await row(page,dbName,initial.id),stored=readNativeMassifChantierSave(saved.primary);expect(stored.kind).toBe('composite');if(stored.kind!=='composite')throw Error('save');
  expect(saved.backup).toBe(initial.primary);expect(stored.session.cloches.world.player.hp).toBeGreaterThan(w.player.hp+1);
  expect(stored.session.cloches.world.died).toBe(1);expect(stored.session.cloches.world.bag).toEqual(w.bag);expect(stored.session.massifCamp?.roof).toEqual(read.session.massifCamp?.roof);expect(stored.session.massifCamp?.fire).toEqual(read.session.massifCamp?.fire);
  await page.reload();await expect(resume).toBeEnabled();await resume.tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(status).toContainText('À pied · Au feu');
  await expect.poll(displayed).toBeGreaterThanOrEqual(Math.round(stored.session.cloches.world.player.hp));expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
