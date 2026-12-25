# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview.spec.ts >> camp historique : vrai relief dans la même caméra, garde silhouette puis retour exact
- Location: experiments/alpine-overview-130/overview.spec.ts:14:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Object {
-   "axe": "none",
+   "axe": "base",
    "cape": "none",
    "pic": "none",
  }
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - strong [ref=e3]: Massif · Vue montagne LAB
    - generic [ref=e4]: Camp payé historique 317, aucune pose ajoutée.
  - main [ref=e5]:
    - status: Vue montagne active · tap pour revenir près
    - generic:
      - button "Vue montagne" [active] [pressed] [ref=e7]
      - button "Orienter à gauche" [ref=e8]
      - button "Orienter à droite" [ref=e9]
      - button "Revenir près" [ref=e10]
```

# Test source

```ts
  1  | import {test,expect,type Page} from '@playwright/test';
  2  | const read=(p:Page)=>p.evaluate(()=>(window as any).mountainDiagnostic.snapshot());
  3  | async function instrument(p:Page){await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext,ctx=new Set<any>();HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...args:any[]){const result=(original as any).apply(this,args);if((args[0]==='webgl'||args[0]==='webgl2')&&result)ctx.add(result);return result;};Object.defineProperty(window,'mountainContexts',{get:()=>ctx.size});});}
  4  | async function controls(p:Page,wide=false){
  5  |  const visible=async(role:string)=>{const b=p.getByRole('button',{name:role,exact:true});await expect(b).toBeVisible();const q=await b.boundingBox();expect(q).not.toBeNull();expect(q!.width).toBeGreaterThanOrEqual(44);expect(q!.height).toBeGreaterThanOrEqual(44);};
  6  |  await visible('Vue montagne');
  7  |  for(const [id,role] of [['#close','Revenir près'],['#west','Orienter à gauche'],['#east','Orienter à droite']]){
  8  |   const b=p.locator(id);await expect(b).toHaveCount(1);
  9  |   if(wide)await visible(role);else await expect(b).toBeHidden();
  10 |  }
  11 | }
> 12 | function same(a:any,b:any){expect(b.ready).toBe(true);expect(b.unchanged).toBe(true);expect(b.pose).toEqual(a.pose);expect(b.gear).toEqual(a.gear);expect(b.stateSha).toBe(a.stateSha);expect(b.stageMeshes).toBe(a.stageMeshes);expect(b.modelIds).toEqual(a.modelIds);expect(b.view.cameraId).toBe(a.view.cameraId);expect(b.canvas).toBe(1);expect(b.contexts).toBe(1);}
     |                                                                                                                                    ^ Error: expect(received).toEqual(expected) // deep equality
  13 | function closeSame(a:any,b:any){same(a,b);expect(b.view.mode).toBe('close');expect(b.view.projection).toEqual(a.view.projection);expect(b.view.inverse).toEqual(a.view.inverse);}
  14 | test('camp historique : vrai relief dans la même caméra, garde silhouette puis retour exact',async({page},info)=>{
  15 |  await instrument(page);await page.setViewportSize({width:1100,height:760});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  16 |  await page.goto('/experiments/alpine-overview-130/?fixture=camp317');await expect(page.getByRole('status')).toContainText('Prêt',{timeout:45000});await controls(page);const a=await read(page);expect(a.view.mode).toBe('close');expect(a.unchanged).toBe(true);expect(a.contexts).toBe(1);expect(a.pose.atSea).toBe(false);expect(a.paidCamp).toBe(true);await page.screenshot({path:info.outputPath('camp-proche.png')});
  17 |  await page.getByRole('button',{name:'Vue montagne',exact:true}).click();await expect(page.getByRole('status')).toContainText('Vue montagne active');const b=await read(page);same(a,b);expect(b.view.mode).toBe('overview');expect(b.view.body.height).toBeGreaterThanOrEqual(28);expect(b.view.body.vertices).toBe(4914);expect(b.view.body.inside).toBe(true);expect(b.view.projection).not.toEqual(a.view.projection);expect(b.view.halfY).toBeGreaterThanOrEqual(a.view.halfY*1.15);expect(b.survey.max-b.survey.min).toBeGreaterThan((a.survey.max-a.survey.min)*1.5);expect(b.landmarks.some((m:any)=>m.inFrame&&m.unit==='PinRampant')).toBe(true);await controls(page,true);await page.screenshot({path:info.outputPath('camp-vue-montagne.png')});
  18 |  await page.setViewportSize({width:844,height:390});await expect.poll(async()=>(await read(page)).view.width).toBe(844);const compact=await read(page);same(a,compact);expect(['overview','refused']).toContain(compact.view.mode);if(compact.view.mode==='overview'){expect(compact.view.halfY).toBeLessThanOrEqual(14);expect(compact.view.body.height).toBeGreaterThanOrEqual(28);}
  19 |  await page.setViewportSize({width:1100,height:760});await page.keyboard.press('Escape');await expect.poll(async()=>(await read(page)).view.width).toBe(1100);const c=await read(page);closeSame(a,c);await controls(page);await page.screenshot({path:info.outputPath('camp-retour.png')});expect(errors).toEqual([]);await info.attach('receipt',{body:JSON.stringify({a,b,compact,c},null,2),contentType:'application/json'});
  20 | });
  21 | test.describe('Vue montagne tactile',()=>{test.use({hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  22 |  test('317 avant récolte native : modèles vivants, vue portrait, tap retour sans geste puis vrai pick',async({page},info)=>{
  23 |   await instrument(page);await page.setViewportSize({width:320,height:650});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  24 |   await page.goto('/experiments/alpine-overview-130/?fixture=pre317');await expect(page.getByRole('status')).toContainText('Prêt',{timeout:45000});await controls(page);const a=await read(page);expect(a.walk.steps).toBe(1391);expect(a.resources).toEqual([6,5,5,3]);expect(a.modelIds.filter((m:any)=>['PinAlpin','GisementAlpin','FibreAlpine'].includes(m.unit))).toHaveLength(4);expect(a.view.mode).toBe('close');await page.screenshot({path:info.outputPath('combe-proche-320.png')});
  25 |   await page.getByRole('button',{name:'Vue montagne',exact:true}).tap();await expect(page.getByRole('status')).toContainText('Vue montagne active');const b=await read(page);same(a,b);expect(b.view.body.height).toBeGreaterThanOrEqual(28);expect(b.view.halfY).toBeLessThanOrEqual(17);expect(b.landmarks.filter((m:any)=>m.inFrame&&['PinAlpin','GisementAlpin','FibreAlpine'].includes(m.unit)).length).toBeGreaterThanOrEqual(2);await controls(page,true);await page.screenshot({path:info.outputPath('combe-montagne-320.png')});
  26 |   await page.getByRole('button',{name:'Orienter à droite',exact:true}).tap();const d=await read(page);same(a,d);expect(d.view.mode).toBe('overview');expect(d.view.inverse).not.toEqual(b.view.inverse);
  27 |   const rect=await page.locator('canvas').boundingBox();expect(rect).toBeTruthy();const x=rect!.x+rect!.width/2,y=rect!.y+rect!.height/2;await page.touchscreen.tap(x,y);const c=await read(page);closeSame(a,c);await controls(page);expect(c.pick).toBeNull();await page.touchscreen.tap(x,y);const picked=await read(page);closeSame(a,picked);expect(picked.pick).not.toBeNull();expect(picked.pickError).toBeLessThan(.35);expect(errors).toEqual([]);await info.attach('receipt',{body:JSON.stringify({a,b,d,c,picked},null,2),contentType:'application/json'});
  28 |  });
  29 |  test('42 avant récolte paysage 844×390 : silhouette validée ou refus explicite, exactement même vue au retour',async({page},info)=>{
  30 |   await instrument(page);await page.setViewportSize({width:844,height:390});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  31 |   await page.goto('/experiments/alpine-overview-130/?fixture=pre42');await expect(page.getByRole('status')).toContainText('Prêt',{timeout:45000});await controls(page);const a=await read(page);expect(a.walk.steps).toBe(1487);expect(a.resources).toEqual([6,5,5,3]);await page.screenshot({path:info.outputPath('combe42-proche-844.png')});
  32 |   await page.getByRole('button',{name:'Vue montagne',exact:true}).tap();let b=await read(page);same(a,b);
  33 |   if(b.view.mode==='overview'){expect(b.view.halfY).toBeLessThanOrEqual(14);expect(b.view.body.height).toBeGreaterThanOrEqual(28);expect(b.view.halfY).toBeGreaterThanOrEqual(a.view.halfY*1.15);await controls(page,true);await page.getByRole('button',{name:'Revenir près',exact:true}).tap();}
  34 |   else{expect(b.view.mode).toBe('refused');await controls(page);await expect(page.getByRole('status')).toContainText('Écran trop petit');expect(b.view.projection).toEqual(a.view.projection);expect(b.view.inverse).toEqual(a.view.inverse);await page.keyboard.press('Escape');}
  35 |   await page.screenshot({path:info.outputPath('combe42-apres-garde-844.png')});const c=await read(page);closeSame(a,c);await controls(page);expect(errors).toEqual([]);await info.attach('receipt',{body:JSON.stringify({a,b,c},null,2),contentType:'application/json'});
  36 |  });
  37 | });
  38 | 
```