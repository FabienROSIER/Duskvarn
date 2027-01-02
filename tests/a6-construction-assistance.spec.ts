import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {frame} from '../src/solides.ts';
import {hacheEtMateriaux,marcher,avancer} from './premiere-nuit-fixture.ts';
import {inspectConstructionAssistance} from '../src/construction-assistance.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',wall={x:-28,z:27,a:Math.PI/4};
const P=(x:number,z:number)=>{const v=frame(wall,wall.a).normal(x,z);return{x:wall.x+v.x,z:wall.z+v.z};};
function fixture(){
 const s=hacheEtMateriaux(true);
 for(const [kind,goal] of [['bois',14],['pierre',6],['fibre',6]] as const)while(s.bag[kind]<goal){let ok=false;for(const n of s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(a,s.player)-W.dist(b,s.player)).slice(0,15)){try{marcher(s,n,2.1);if(W.reach(s)?.id===n.id&&W.gather(s).ok){avancer(s,.1);ok=true;break;}}catch{}}expect(ok).toBe(true);}
 expect(W.place(s,'mur',wall,wall.a).ok).toBe(true);expect(W.place(s,'mur',P(-2.6,0),wall.a).ok).toBe(true);marcher(s,P(-1.3,-2.4),.18);return s;
}
async function projected(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176),focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return{x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
const activate=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
async function fullyReachableSummary(summary:Locator){
 await summary.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest'}));
 await expect.poll(async()=>summary.evaluate(e=>new Promise(resolve=>{
  const observer=new IntersectionObserver(([entry])=>{
   observer.disconnect();const r=e.getBoundingClientRect(),points=[[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2],[r.x+r.width/2,r.y+r.height/2]];
   resolve({ratio:entry.intersectionRatio,hit:points.every(([x,y])=>e.contains(document.elementFromPoint(x,y))),width:r.width>=44,height:r.height>=44});
  },{threshold:[0,1]});observer.observe(e);
 })),{timeout:8000,message:'Résumé entier, cinq points physiques et cible 44×44 après défilement explicite'}).toEqual({ratio:1,hit:true,width:true,height:true});
}
for(const [width,height,touch] of [[1280,720,false],[390,844,true]] as const)test.describe('A6 assistance '+width,()=>{
 test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 test('actual optional sawmill alternative, exact Blender preview, Libre unchanged and one paid placement',async({page},info)=>{
  test.setTimeout(120000);const s=fixture(),before=W.serialize(s);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:before});
  await page.goto('/');await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
  await activate(page.locator('#build'),touch);const saw=page.locator('[data-build="scierie"]');await saw.scrollIntoViewIfNeeded();await activate(saw,touch);
  await expect(page.locator('#snap')).toHaveText('Lié');await expect(page.locator('#scene')).toHaveAttribute('data-scierie-preview','blender',{timeout:30000});
  const point=await projected(page,s,P(-2.3,-1.4));expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,point)).toBe('scene');
  if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.move(point.x,point.y);
  const next=page.locator('#build-assist-next'),status=page.locator('#build-placement-status'),place=page.locator('#place');await expect(next).toBeVisible();
  await expect(next).toBeEnabled();const b=(await next.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#scene')).toHaveAttribute('data-construction-assist-preview',/"choice":"primary"/);const primary=JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!);
  const rootDetails=page.locator('#build-structure-details'),rootSummary=rootDetails.locator('summary');await expect(rootDetails).toBeVisible();await fullyReachableSummary(rootSummary);await activate(rootSummary,touch);await fullyReachableSummary(rootSummary);const initialIntent=JSON.parse((await status.getAttribute('data-assist-intent'))!);const primaryNative=inspectConstructionAssistance(s,'scierie',initialIntent.raw,initialIntent.angle,true,false).primary;expect(primaryNative.resolution.pose).toEqual(primary.pose);
  const primaryText='Ancrage : '+primaryNative.resolution.anchor!.ids.map(id=>W.buildingNames[s.buildings.find(b=>b.id===id)!.kind]+' n° '+id.slice(5)).join(', ')+'.';await expect(rootDetails.locator('p')).toHaveText(primaryText);await activate(rootSummary,touch);
  await activate(next,touch);await expect(status).toContainText('Ancrage alternatif');await expect(page.locator('#scene')).toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);await expect(place).toBeEnabled();
  const selected=JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!);
  const details=page.locator('#build-structure-details'),summary=details.locator('summary');await expect(details).toBeVisible();await expect(details).not.toHaveAttribute('open','');
  await fullyReachableSummary(summary);const detailRect=(await summary.boundingBox())!;expect(detailRect.width).toBeGreaterThanOrEqual(44);expect(detailRect.height).toBeGreaterThanOrEqual(44);
  const stockBeforeDetails=(await W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key)))!.bag;await activate(summary,touch);await expect(details).toHaveAttribute('open','');await fullyReachableSummary(summary);await expect(details.locator('p')).toContainText('Ancrage : Mur n°');
  const shown=await details.locator('p').textContent();expect(shown).toContain('Ancrage :');expect((await W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key)))!.bag).toEqual(stockBeforeDetails);
  expect(JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!)).toEqual(selected);await activate(summary,touch);await expect(details).not.toHaveAttribute('open','');

  expect(selected.pose).not.toEqual(primary.pose);expect(selected.kind).toBe('scierie');expect(selected.parts).toBe(2);
  const input=JSON.parse((await status.getAttribute('data-assist-intent'))!);const native=inspectConstructionAssistance(s,'scierie',input.raw,input.angle,true,false);
  const selectedNative=native.alternatives.find(c=>JSON.stringify(c.resolution.pose)===JSON.stringify(selected.pose));expect(selectedNative).toBeTruthy();const ids=selectedNative!.resolution.anchor!.ids;expect(shown).toBe('Ancrage : '+ids.map(id=>W.buildingNames[s.buildings.find(b=>b.id===id)!.kind]+' n° '+id.slice(5)).join(', ')+'.');expect(W.canPlace(s,'scierie',selected.pose,selected.pose.a).ok).toBe(true);
  expect((await W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key)))!.bag).toEqual(s.bag);
  await activate(page.locator('#snap'),touch);await expect(page.locator('#snap')).toHaveText('Libre');await expect(next).toBeHidden();await expect(page.locator('#scene')).not.toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);
  await activate(page.locator('#snap'),touch);await expect(next).toBeVisible();await activate(next,touch);await expect(page.locator('#scene')).toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);await expect(place).toBeEnabled();
  const exact=JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!);await page.screenshot({path:info.outputPath('a6-assistance-choix.png')});
  expect(W.place(s,'scierie',exact.pose,exact.pose.a).ok).toBe(true);
  await activate(place,touch);await expect(page.locator('#build-panel')).toBeHidden();await expect(details).toBeHidden();await expect.poll(async()=>W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!.serial).toBe(s.serial);
  const actual=W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(actual.bag).toEqual(s.bag);expect(actual.buildings).toEqual(s.buildings);
 });
});

import {regrowDelay} from '../src/resource-gather.ts';
import {J2,worldPoint as j2Point} from '../src/construction-elevation.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {assemblyRampMarkers} from '../src/construction-mezzanine-assembly.ts';
async function bootDiagnostic(page:Page,s:W.State,touch=false){
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});await page.goto('/');await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
 const pause=page.locator('#pause-panel');if(await pause.isVisible()){await expect(page.locator('#resume')).toBeEnabled({timeout:30000});await activate(page.locator('#resume'),touch);}
}
test('A6 mobile actual rock refusal draws the exact native obstacle and keeps ordinary refusal tappable',async({browser},info)=>{
 test.setTimeout(120000);const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
 try{
  const s=hacheEtMateriaux(true),n=s.nodes.find(n=>n.id==='wild-47')!;marcher(s,n,2.1);const before=W.serialize(s);
  await bootDiagnostic(p,s,true);await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();await expect(p.locator('#scene')).toHaveAttribute('data-bench-preview','blender',{timeout:30000});
  await expect(p.locator('#build-placement-status')).toContainText('Rocher sur l’emplacement.');await expect(p.locator('#scene')).toHaveAttribute('data-construction-clues',/wild-47/);const clues=JSON.parse((await p.locator('#scene').getAttribute('data-construction-clues'))!);
  const clue=clues.find((v:any)=>v.kind==='failure'&&v.entityId===n.id);expect(clue).toBeTruthy();
  // Node and Chromium may differ by one IEEE-754 ULP in deterministic terrain trig.
  // Preserve exact obstacle identity and machine-precision native coordinates.
  expect(clue.point.x).toBeCloseTo(n.x,12);expect(clue.point.z).toBeCloseTo(n.z,12);
  await expect(p.locator('#place')).toBeEnabled();await p.locator('#place').tap();await expect(p.locator('#build-panel')).toBeVisible();await p.screenshot({path:info.outputPath('a6-rocher-refuse.png')});await p.locator('#cancel-build').tap();await expect(p.locator('#scene')).not.toHaveAttribute('data-construction-clues',/wild-47/);
  const actual=W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;expect(actual.buildings).toEqual(s.buildings);expect(actual.bag).toEqual(s.bag);expect(actual.serial).toBe(s.serial);expect(before).toBe(W.serialize(s));
 }finally{await c.close();}
});
test('A6 actual renewable node receives drawn nonblocking prospective warning before paid fire',async({page},info)=>{
 test.setTimeout(120000);const s=W.newWorld(42);s.bag.bois=24;s.bag.pierre=24;const n=s.nodes.find(n=>n.kind==='baies'&&regrowDelay(n)>0)!;Object.assign(s.player,n);while(n.left){s.player.stamina=100;expect(W.gather(s).ok).toBe(true);}
 const target={x:Math.round(n.x),z:Math.round(n.z)};let valid=false;for(let d=0;d<360&&!valid;d+=10){const a=d*Math.PI/180,p={x:n.x+3*Math.cos(a),z:n.z+3*Math.sin(a)};if(W.constructionGround(s,p.x,p.z)<.36)continue;Object.assign(s.player,p);valid=W.canPlace(s,'feu',target,0).ok;}expect(valid).toBe(true);
 const expected=W.restore(W.serialize(s))!;expect(W.inspectConstruction(expected,'feu',target,0).regrowth.some(r=>r.id===n.id)).toBe(true);
 await bootDiagnostic(page,s);await page.locator('#build').click();await page.locator('[data-build=feu]').click();const at=await projected(page,s,target);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at)).toBe('scene');await page.mouse.move(at.x,at.y);
 await expect(page.locator('#build-placement-status')).toContainText('Repousse bloquée par cette pose');await expect(page.locator('#scene')).toHaveAttribute('data-construction-clues',new RegExp(n.id));
 const clue=JSON.parse((await page.locator('#scene').getAttribute('data-construction-clues'))!).find((q:any)=>q.entityId===n.id);expect(clue).toEqual({kind:'regrowth',entityId:n.id,point:{x:n.x,z:n.z}});
 await page.screenshot({path:info.outputPath('a6-repousse-avant.png')});await expect(page.locator('#place')).toBeEnabled();expect(W.place(expected,'feu',target,0).ok).toBe(true);await page.locator('#place').click();await expect.poll(async()=>W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!.serial).toBe(expected.serial);
 const actual=W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(actual.bag).toEqual(expected.bag);expect(actual.buildings).toEqual(expected.buildings);
});
test('A6 drawn J2 ramp preview marks actual native bottom, top and exit, cancellation does not pay',async({page},info)=>{
 test.setTimeout(120000);const s=W.newWorld(42),pose={x:-20,z:9,a:3*Math.PI/2};s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};stand(s,j2Point(pose,0,-2.65));expect(W.placeJ2Kit(s,pose).ok).toBe(true);const id=s.j2!.kits[0].id;
 const native=W.inspectJ2Ramp(s,id);expect(native.result.ok).toBe(true);await bootDiagnostic(page,s);await page.locator('#build').click();await page.locator('#build-j2-ramp').scrollIntoViewIfNeeded();await page.locator('#build-j2-ramp').click();
 await expect(page.locator('#scene')).toHaveAttribute('data-j2-preview','valide',{timeout:30000});await expect(page.locator('#build-placement-status')).toContainText('Pied, haut et sortie repérés');await expect(page.locator('#scene')).toHaveAttribute('data-construction-clues',/route/);
 const markers=JSON.parse((await page.locator('#scene').getAttribute('data-construction-clues'))!).filter((q:any)=>q.kind==='route').map((q:any)=>q.point);
 expect(markers).toEqual([native.ramp!.foot,native.ramp!.top,native.ramp!.exit]);await page.screenshot({path:info.outputPath('a6-rampe-j2.png')});await page.locator('#cancel-build').click();await expect(page.locator('#scene')).not.toHaveAttribute('data-construction-clues',/route/);
 const actual=W.restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(actual.bag).toEqual(s.bag);expect(actual.j2).toEqual(s.j2);
});
test('A6 J6 actual paid L and blocked B route reports native fire, then clear native route marks certified endpoints in separate save',async({browser},info)=>{
 test.setTimeout(180000);
 for(const block of [true,false]){
  const s=campJ6(42);for(let i=0;i<4;i++)expect(W.assemble(s,'planche').ok).toBe(true);stand(s,worldPoint(P42,-3.3,-6.42));const l=W.previewJ6LiveLab(s,{action:'new',kind:'L',pose:P42,mode:'toe',perimeter:'left'});if(!l.ok)throw Error(l.why);expect(W.commitJ6LiveLab(s,l.ticket).ok).toBe(true);
  let fireId:string|undefined;if(block){stand(s,worldPoint(P42,-3.7,-.8));expect(W.place(s,'feu',worldPoint(P42,-3.4,-1.82),P42.a).ok).toBe(true);fireId=s.buildings.at(-1)!.id;}
  stand(s,worldPoint(P42,-3,-1.82));const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),p=await ctx.newPage();
  try{
   await bootDiagnostic(p,s);await expect(p.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await expect(p.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');
   await p.locator('#build').click();await p.locator('#j6-lab-open').scrollIntoViewIfNeeded();await p.locator('#j6-lab-open').click();await p.locator('#j6-reference').selectOption(l.ticket.refId);await p.locator('#j6-kind-b').click();await p.locator('#j6-prepare').click();
   if(block){let diagnostic:import('../src/construction-mezzanine-assembly.ts').AssemblyFailure|undefined;const blocked=W.previewJ6LiveLab(s,{action:'add',refId:l.ticket.refId,kind:'B'},d=>{diagnostic=d;});expect(blocked.ok).toBe(false);expect(diagnostic).toMatchObject({cause:'legacy-route',why:'Accès historique non qualifié : feu',obstructionId:fireId});await expect(p.locator('#j6-lab-panel [role=status]')).toContainText('Le feu gêne l’accès à l’ouvrage. Dégage le passage.');await expect(p.locator('#j6-structure-details')).toBeVisible();await p.locator('#j6-structure-details summary').click();await expect(p.locator('#j6-structure-details p')).toContainText('Le feu gêne l’accès à l’ouvrage. Dégage le passage.');await expect(p.locator('#j6-confirm')).toBeDisabled();await expect(p.locator('#scene')).toHaveAttribute('data-j6-construction-clues',new RegExp(fireId!));}
   else{const q=W.previewJ6LiveLab(s,{action:'add',refId:l.ticket.refId,kind:'B'});if(!q.ok)throw Error(q.why);const native=assemblyRampMarkers(q.ticket.preview.plans.find(x=>x.refId===l.ticket.refId)!.plan)!;await expect(p.locator('#j6-lab-panel [role=status]')).toContainText('Pied, haut et sortie repérés');await expect(p.locator('#j6-confirm')).toBeEnabled();await expect(p.locator('#j6-structure-details')).toBeVisible();await p.locator('#j6-structure-details summary').click();await expect(p.locator('#j6-structure-details p')).toContainText('Pied, haut et sortie de rampe dégagés.');const plan=q.ticket.preview.plans.find(x=>x.refId===l.ticket.refId)!.plan;await expect(p.locator('#j6-structure-details p')).toContainText(plan.feet.length+' appuis de l’ouvrage repérés.');await expect(p.locator('#scene')).toHaveAttribute('data-j6-construction-clues',/route/);const marks=JSON.parse((await p.locator('#scene').getAttribute('data-j6-construction-clues'))!).filter((x:any)=>x.kind==='route').map((x:any)=>x.point);expect(marks).toEqual([native.foot,native.top,native.exit].map(x=>({x:x.x,z:x.z})));W.cancelJ6LiveLab(s,q.ticket);}
   await p.screenshot({path:info.outputPath(block?'a6-j6-sortie-refusee.png':'a6-j6-sortie-native.png')});await p.locator('#j6-cancel').click();const actual=W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key),{j6LiveLabCodec:true})!;expect(actual.bag).toEqual(s.bag);expect(actual.j6).toEqual(s.j6);expect(actual.serial).toBe(s.serial);
  }finally{await ctx.close();}
 }
});

test('A9 actual 320×480 : détails de rampe natifs facultatifs, commandes toujours atteignables',async({browser},info)=>{
 test.setTimeout(120000);const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
 try{
  const s=W.newWorld(42),pose={x:-20,z:9,a:3*Math.PI/2};s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};stand(s,j2Point(pose,0,-2.65));expect(W.placeJ2Kit(s,pose).ok).toBe(true);
  const native=W.inspectJ2Ramp(s,s.j2!.kits[0].id);expect(native.result.ok).toBe(true);
  await bootDiagnostic(p,s,true);await p.locator('#build').tap();await p.locator('#build-j2-ramp').scrollIntoViewIfNeeded();await p.locator('#build-j2-ramp').tap();
  await expect(p.locator('#scene')).toHaveAttribute('data-j2-preview','valide',{timeout:30000});const detail=p.locator('#build-structure-details'),summary=detail.locator('summary');await expect(detail).toBeVisible();await expect(detail).not.toHaveAttribute('open','');
  await fullyReachableSummary(summary);const box=(await summary.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  const status=await p.locator('#build-placement-status').textContent();await summary.tap();await expect(detail).toHaveAttribute('open','');await fullyReachableSummary(summary);await expect(detail.locator('p')).toHaveText(/4 appuis trouvés.\s*Pied, haut et sortie de rampe dégagés./);
  await detail.locator('p').scrollIntoViewIfNeeded();await p.screenshot({path:info.outputPath('a9-detail-rampe-320.png')});expect(await p.locator('#build-placement-status').textContent()).toBe(status);
  const actual=W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;expect(actual.bag).toEqual(s.bag);expect(actual.j2).toEqual(s.j2);expect(actual.serial).toBe(s.serial);
  await fullyReachableSummary(summary);await summary.tap();await expect(detail).not.toHaveAttribute('open','');await fullyReachableSummary(summary);
  for(const id of ['place','cancel-build']){const el=p.locator('#'+id),b=(await el.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);expect(b.y).toBeGreaterThanOrEqual(0);expect(b.y+b.height).toBeLessThanOrEqual(480);expect(await el.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);}
  await p.locator('#cancel-build').tap();await expect(detail).toBeHidden();await expect(detail).not.toHaveAttribute('open','');
 }finally{await c.close();}
});

for(const [kind,width,height,touch] of [['mur',1280,720,false],['porte',390,844,true],['fenetre',1280,720,false]] as const)test.describe('ancrage de '+kind,()=>{test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 test('A6 vraie extrémité alternative après refus de la première',async({page},info)=>{
  test.setTimeout(150000);const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:100,pierre:100,fibre:100,baies:0};expect(W.place(s,'etabli',{x:-7.5,z:20},0).ok).toBe(true);expect(W.place(s,'mur',{x:-12,z:15},0).ok).toBe(true);expect(W.place(s,'mur',{x:-15,z:kind==='porte'?18:17},0).ok).toBe(true);
  const a=3*Math.PI/4,raw=kind==='porte'?{x:-12.141923881554252,z:16.44192388155425}:{x:-12.258076118445748,z:16.008076118445747},good=kind==='porte'?{x:-12.78076118445749,z:17.080761184457486}:{x:-11.619238815542511,z:15.919238815542512},bad=W.resolveWallJoint(s,raw,a);expect(W.canPlace(s,kind,bad.pose,a).ok).toBe(false);expect(W.canPlace(s,kind,good,a).ok).toBe(true);
  const expected=W.restore(W.serialize(s))!,before=await (async()=>W.serialize(s))();await bootDiagnostic(page,s,touch);await activate(page.locator('#build'),touch);const plan=page.locator(`[data-build="${kind}"]`);await plan.scrollIntoViewIfNeeded();await activate(plan,touch);await expect(page.locator('#snap')).toHaveText('Lié');
  for(let i=0;i<3;i++)await activate(page.locator('#rotate'),touch);
  const status=page.locator('#build-placement-status'),next=page.locator('#build-assist-next'),place=page.locator('#place'),at=await projected(page,s,raw);let matched=false;
  for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,-2],[0,2],[-4,0],[4,0],[0,-4],[0,4],[-6,0],[6,0],[0,-6],[0,6]]){
    const x=at.x+dx,y=at.y+dy;if(!await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',{x,y}))continue;
    if(touch)await page.touchscreen.tap(x,y);else await page.mouse.move(x,y);await page.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const input=JSON.parse((await status.getAttribute('data-assist-intent'))!);if(input.angle!==a||W.dist(input.raw,good)>=.94)continue;const q=W.resolveWallJoint(s,input.raw,a);if(W.dist(q.pose,bad.pose)<1e-8){matched=true;console.log('[a6-paroi-aim]',JSON.stringify({kind,x,y,input,q,good}));break;}
  }
  expect(matched,'véritable visée dans les deux rayons de liaison').toBe(true);await expect(status).toHaveAttribute('data-valid','false');await expect(status).toContainText('Emplacement occupé');expect(W.serialize(s)).toBe(before);
  await expect(next).toBeVisible();await next.scrollIntoViewIfNeeded();const box=(await next.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  await activate(next,touch);await expect(page.locator('#scene')).toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);await expect(status).toContainText('Ancrage alternatif');await expect(place).toBeEnabled();
  const exact=JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!);expect(exact.kind).toBe(kind);expect(W.dist(exact.pose,good)).toBeLessThan(1e-8);const saved=()=>page.evaluate(k=>localStorage.getItem(k)!,key).then(W.restore);expect((await saved())!.bag).toEqual(s.bag);await page.screenshot({path:info.outputPath('paroi-ancrage-alternatif.png')});
  expect(W.place(expected,kind,exact.pose,exact.pose.a).ok).toBe(true);await activate(place,touch);await expect.poll(async()=>(await saved())!.serial).toBe(expected.serial);expect((await saved())!.bag).toEqual(expected.bag);expect((await saved())!.buildings).toEqual(expected.buildings);
  if(await page.locator('#build-panel').isVisible())await activate(page.locator('#cancel-build'),touch);await page.reload();await activate(page.locator('#continue'),touch);expect((await saved())!.buildings).toEqual(expected.buildings);
 });
});
