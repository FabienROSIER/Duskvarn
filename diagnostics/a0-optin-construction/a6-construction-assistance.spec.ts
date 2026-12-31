import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../../src/world.ts';
import {frame} from '../../src/solides.ts';
import {hacheEtMateriaux,marcher,avancer} from '../../tests/premiere-nuit-fixture.ts';
import {inspectConstructionAssistance} from '../../src/construction-assistance.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';
import {encodeIdentityEnvelope,stageIdFor,parseIdentityEnvelope} from '../../src/adventure-identity.ts';
import {readIdentifiedClochesSession} from '../../src/cloches-session.ts';
const key='duskvarn-identity-v1-1',legacy='duskvarn-v1-2',wall={x:-28,z:27,a:Math.PI/4};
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
  test.setTimeout(120000);const s=fixture(),before=W.serialize(s),id=touch?'31111111-2222-4333-8444-555555555555':'41111111-2222-4333-8444-555555555555',identity={adventureId:id,stage:'ordinary',stageId:stageIdFor(id,'ordinary'),parent:null},raw=encodeIdentityEnvelope(identity,before);
  await page.addInitScript(({key,legacy,raw,payload})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',raw);localStorage.setItem(legacy,payload);localStorage.setItem(legacy+'-backup',payload);}}, {key,legacy,raw,payload:before});
  const readActive=async()=>{
   const p=await page.evaluate(({key,legacy})=>({raw:localStorage.getItem(key),legacy:localStorage.getItem(legacy),legacyBackup:localStorage.getItem(legacy+'-backup')}),{key,legacy});
   expect(p.legacy).toBe(before);expect(p.legacyBackup).toBe(before);
   const e=parseIdentityEnvelope(p.raw,'ordinary');expect(e.kind).toBe('identified');if(e.kind==='identified')expect(e.identity).toEqual(identity);
   return readIdentifiedClochesSession(p.raw!)!.world;
  };
  await page.goto('/?carnets=independants');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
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
  const stockBeforeDetails=(await readActive()).bag;await activate(summary,touch);await expect(details).toHaveAttribute('open','');await fullyReachableSummary(summary);await expect(details.locator('p')).toContainText('Ancrage : Mur n°');
  const shown=await details.locator('p').textContent();expect(shown).toContain('Ancrage :');expect((await readActive()).bag).toEqual(stockBeforeDetails);
  expect(JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!)).toEqual(selected);await activate(summary,touch);await expect(details).not.toHaveAttribute('open','');

  expect(selected.pose).not.toEqual(primary.pose);expect(selected.kind).toBe('scierie');expect(selected.parts).toBe(2);
  const input=JSON.parse((await status.getAttribute('data-assist-intent'))!);const native=inspectConstructionAssistance(s,'scierie',input.raw,input.angle,true,false);
  const selectedNative=native.alternatives.find(c=>JSON.stringify(c.resolution.pose)===JSON.stringify(selected.pose));expect(selectedNative).toBeTruthy();const ids=selectedNative!.resolution.anchor!.ids;expect(shown).toBe('Ancrage : '+ids.map(id=>W.buildingNames[s.buildings.find(b=>b.id===id)!.kind]+' n° '+id.slice(5)).join(', ')+'.');expect(W.canPlace(s,'scierie',selected.pose,selected.pose.a).ok).toBe(true);
  expect((await readActive()).bag).toEqual(s.bag);
  await activate(page.locator('#snap'),touch);await expect(page.locator('#snap')).toHaveText('Libre');await expect(next).toBeHidden();await expect(page.locator('#scene')).not.toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);
  await activate(page.locator('#snap'),touch);await expect(next).toBeVisible();await activate(next,touch);await expect(page.locator('#scene')).toHaveAttribute('data-construction-assist-preview',/"choice":"alternative"/);await expect(place).toBeEnabled();
  const exact=JSON.parse((await page.locator('#scene').getAttribute('data-construction-assist-preview'))!);await page.screenshot({path:info.outputPath('a6-assistance-choix.png')});
  expect(W.place(s,'scierie',exact.pose,exact.pose.a).ok).toBe(true);
  await activate(place,touch);await expect(page.locator('#build-panel')).toBeHidden();await expect(details).toBeHidden();await expect.poll(async()=>(await readActive()).serial).toBe(s.serial);
  const actual=await readActive();expect(actual.bag).toEqual(s.bag);expect(actual.buildings).toEqual(s.buildings);
 });
});

