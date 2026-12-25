import {test,expect,type Page} from '@playwright/test';
const read=(p:Page)=>p.evaluate(()=>(window as any).mountainDiagnostic.snapshot());
async function instrument(p:Page){await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext,ctx=new Set<any>();HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...args:any[]){const result=(original as any).apply(this,args);if((args[0]==='webgl'||args[0]==='webgl2')&&result)ctx.add(result);return result;};Object.defineProperty(window,'mountainContexts',{get:()=>ctx.size});});}
async function controls(p:Page,wide=false){
 const visible=async(role:string)=>{const b=p.getByRole('button',{name:role,exact:true});await expect(b).toBeVisible();const q=await b.boundingBox();expect(q).not.toBeNull();expect(q!.width).toBeGreaterThanOrEqual(44);expect(q!.height).toBeGreaterThanOrEqual(44);};
 await visible('Vue montagne');
 for(const [id,role] of [['#close','Revenir près'],['#west','Orienter à gauche'],['#east','Orienter à droite']]){
  const b=p.locator(id);await expect(b).toHaveCount(1);
  if(wide)await visible(role);else await expect(b).toBeHidden();
 }
}
function unownedGear(a:any){
 expect(a.owned).toEqual({axe:false,pic:false,cape:false});expect(a.gear).toEqual({axe:'none',pic:'none',cape:'none'});expect(a.axeMode).toBe('none');
 expect(['none','base']).toContain(a.gearRegistry.axe);expect(a.gearRegistry.pic).toBe('none');expect(a.gearRegistry.cape).toBe('none');
 expect(a.visibleHeroMeshes.map((m:any)=>m.name)).toEqual(['Naufrage']);
 expect(a.axeNodes.every((m:any)=>!m.visible&&m.chain.some((n:any)=>!n.visible))).toBe(true);
 if(a.gearRegistry.axe==='base'){expect(a.axeNodes).toHaveLength(1);expect(a.axeNodes[0]).toMatchObject({name:'Hache_de_silex',triangles:464,visible:false});}
}
function same(a:any,b:any){expect(b.ready).toBe(true);expect(b.unchanged).toBe(true);expect(b.pose).toEqual(a.pose);expect(b.gear).toEqual(a.gear);expect(b.owned).toEqual(a.owned);unownedGear(a);unownedGear(b);expect(b.visibleHeroMeshes).toEqual(a.visibleHeroMeshes);expect(b.stateSha).toBe(a.stateSha);expect(b.stageMeshes).toBe(a.stageMeshes);expect(b.modelIds).toEqual(a.modelIds);expect(b.view.cameraId).toBe(a.view.cameraId);expect(b.canvas).toBe(1);expect(b.contexts).toBe(1);}
function closeSame(a:any,b:any){same(a,b);expect(b.view.mode).toBe('close');expect(b.view.projection).toEqual(a.view.projection);expect(b.view.inverse).toEqual(a.view.inverse);}
test('camp historique : vrai relief dans la même caméra, garde silhouette puis retour exact',async({page},info)=>{
 await instrument(page);await page.setViewportSize({width:1100,height:760});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/experiments/alpine-overview-130/?fixture=camp317');await expect(page.getByRole('status')).toContainText('Prêt',{timeout:45000});await controls(page);const a=await read(page);expect(a.view.mode).toBe('close');expect(a.unchanged).toBe(true);expect(a.contexts).toBe(1);expect(a.pose.atSea).toBe(false);expect(a.paidCamp).toBe(true);await page.screenshot({path:info.outputPath('camp-proche.png')});
 await page.getByRole('button',{name:'Vue montagne',exact:true}).click();await expect(page.getByRole('status')).toContainText('Vue montagne active');const b=await read(page);same(a,b);expect(b.view.mode).toBe('overview');expect(b.view.body.height).toBeGreaterThanOrEqual(28);expect(b.view.body.vertices).toBe(4914);expect(b.view.body.inside).toBe(true);expect(b.view.projection).not.toEqual(a.view.projection);expect(b.view.halfY).toBeGreaterThanOrEqual(a.view.halfY*1.15);expect(b.survey.max-b.survey.min).toBeGreaterThan((a.survey.max-a.survey.min)*1.5);expect(b.landmarks.some((m:any)=>m.inFrame&&m.unit==='PinRampant')).toBe(true);await controls(page,true);await page.screenshot({path:info.outputPath('camp-vue-montagne.png')});
 await page.setViewportSize({width:844,height:390});await expect.poll(async()=>(await read(page)).view.width).toBe(844);const compact=await read(page);same(a,compact);expect(['overview','refused']).toContain(compact.view.mode);if(compact.view.mode==='overview'){expect(compact.view.halfY).toBeLessThanOrEqual(14);expect(compact.view.body.height).toBeGreaterThanOrEqual(28);}
 await page.setViewportSize({width:1100,height:760});await page.keyboard.press('Escape');await expect.poll(async()=>(await read(page)).view.width).toBe(1100);const c=await read(page);closeSame(a,c);await controls(page);await page.screenshot({path:info.outputPath('camp-retour.png')});expect(errors).toEqual([]);await info.attach('receipt',{body:JSON.stringify({a,b,compact,c},null,2),contentType:'application/json'});
});
test.describe('Vue montagne tactile',()=>{test.use({hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('317 avant récolte native : modèles vivants, vue portrait, tap retour sans geste puis vrai pick',async({page},info)=>{
  await instrument(page);await page.setViewportSize({width:320,height:650});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/experiments/alpine-overview-130/?fixture=pre317');await expect(page.getByRole('status')).toContainText('Prêt',{timeout:45000});await controls(page);const a=await read(page);expect(a.walk.steps).toBe(1391);expect(a.resources).toEqual([6,5,5,3]);expect(a.modelIds.filter((m:any)=>['PinAlpin','GisementAlpin','FibreAlpine'].includes(m.unit))).toHaveLength(4);expect(a.view.mode).toBe('close');await page.screenshot({path:info.outputPath('combe-proche-320.png')});
  await page.getByRole('button',{name:'Vue montagne',exact:true}).tap();await expect(page.getByRole('status')).toContainText('Vue montagne active');const b=await read(page);same(a,b);expect(b.view.body.height).toBeGreaterThanOrEqual(28);expect(b.view.halfY).toBeLessThanOrEqual(17);expect(b.landmarks.filter((m:any)=>m.inFrame&&['PinAlpin','GisementAlpin','FibreAlpine'].includes(m.unit)).length).toBeGreaterThanOrEqual(2);await controls(page,true);await page.screenshot({path:info.outputPath('combe-montagne-320.png')});
  await page.getByRole('button',{name:'Orienter à droite',exact:true}).tap();const d=await read(page);same(a,d);expect(d.view.mode).toBe('overview');expect(d.view.inverse).not.toEqual(b.view.inverse);
  const rect=await page.locator('canvas').boundingBox();expect(rect).toBeTruthy();const x=rect!.x+rect!.width/2,y=rect!.y+rect!.height/2;await page.touchscreen.tap(x,y);const c=await read(page);closeSame(a,c);await controls(page);expect(c.pick).toBeNull();await page.touchscreen.tap(x,y);const picked=await read(page);closeSame(a,picked);expect(picked.pick).not.toBeNull();expect(picked.pickError).toBeLessThan(.35);expect(errors).toEqual([]);await info.attach('receipt',{body:JSON.stringify({a,b,d,c,picked},null,2),contentType:'application/json'});
 });
 test('42 avant récolte paysage 844×390 : silhouette validée ou refus explicite, exactement même vue au retour',async({page},info)=>{
  await instrument(page);await page.setViewportSize({width:844,height:390});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/experiments/alpine-overview-130/?fixture=pre42');await expect(page.getByRole('status')).toContainText('Prêt',{timeout:45000});await controls(page);const a=await read(page);expect(a.walk.steps).toBe(1487);expect(a.resources).toEqual([6,5,5,3]);await page.screenshot({path:info.outputPath('combe42-proche-844.png')});
  await page.getByRole('button',{name:'Vue montagne',exact:true}).tap();let b=await read(page);same(a,b);
  if(b.view.mode==='overview'){expect(b.view.halfY).toBeLessThanOrEqual(14);expect(b.view.body.height).toBeGreaterThanOrEqual(28);expect(b.view.halfY).toBeGreaterThanOrEqual(a.view.halfY*1.15);await controls(page,true);await page.getByRole('button',{name:'Revenir près',exact:true}).tap();}
  else{expect(b.view.mode).toBe('refused');await controls(page);await expect(page.getByRole('status')).toContainText('Écran trop petit');expect(b.view.projection).toEqual(a.view.projection);expect(b.view.inverse).toEqual(a.view.inverse);await page.keyboard.press('Escape');}
  await page.screenshot({path:info.outputPath('combe42-apres-garde-844.png')});const c=await read(page);closeSame(a,c);await controls(page);expect(errors).toEqual([]);await info.attach('receipt',{body:JSON.stringify({a,b,c},null,2),contentType:'application/json'});
 });
});
