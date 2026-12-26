import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {planBenchAssises} from '../src/etabli-assises-v3.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',pose={x:-28,z:-10,a:5*Math.PI/4};
function fixture(paid=false,levelII=false){const s=W.newWorld(233);s.bag={bois:100,pierre:100,fibre:80,baies:0};s.player.x=pose.x+2.6;s.player.z=pose.z;expect(W.craft(s).ok).toBe(true);
 if(paid){expect(W.place(s,'etabli',pose,pose.a).ok).toBe(true);if(levelII){for(let i=0;i<4;i++)expect(W.assemble(s,'planche').ok).toBe(true);for(let i=0;i<2;i++)expect(W.assemble(s,'corde').ok).toBe(true);expect(W.assemble(s,'bench2').ok).toBe(true);}}
 return s;}
const act=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
const read=async(p:Page)=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
async function boot(p:Page,s:W.State,touch:boolean){await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});await p.goto('/');await act(p.locator('#continue'),touch);await waitRefugeReady(p);const menu=p.locator('#pause-panel');if(await menu.isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30000});await act(p.locator('#resume'),touch);}await expect(menu).toBeHidden();}
async function project(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176);const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return {x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
function supportCount(s:W.State,b:W.Building){const q=planBenchAssises(b,W.buildingBaseHeight(s,b),(x,z)=>W.constructionGround(s,x,z));if(!q.ok)throw Error(q.why);return q.feet.reduce((n,f)=>n+1+Number(f.lengthIndex!==null),0);}
test.describe('assises Établi sur terrain incliné, vrai PC',()=>{test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});test('aperçu terrain puis vrai paiement, appuis Blender réels et rechargement',async({page},info)=>{
 test.setTimeout(120000);const s=fixture();await boot(page,s,false);await page.locator('#build').click();await page.locator('[data-build="etabli"]').click();
 for(let i=0;i<5;i++)await page.locator('#rotate').click();
 const at=await project(page,s,pose);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at)).toBe('scene');await page.mouse.move(at.x,at.y);
 const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-bench-assises','blender',{timeout:30000});await expect(scene).toHaveAttribute('data-bench-assises-preview',/\[/);await expect(page.locator('#place')).toBeEnabled();await page.screenshot({path:info.outputPath('assises-preview.png')});
 const before=await read(page);expect(before.buildings.length).toBe(0);
 await page.locator('#place').click();await expect.poll(async()=> (await read(page)).serial).toBe(before.serial+1);
 const actual=await read(page);expect(actual.bag.bois).toBe(before.bag.bois-5);const bench=actual.buildings.find(b=>b.kind==='etabli')!;expect(bench.x).toBeCloseTo(pose.x,1);expect(bench.z).toBeCloseTo(pose.z,1);
 const expected=[{id:bench.id,count:supportCount(actual,bench)}];expect(expected[0].count).toBeGreaterThan(0);await expect(scene).toHaveAttribute('data-bench-assises-counts',JSON.stringify(expected));await page.screenshot({path:info.outputPath('assises-placed.png')});
 await page.reload();await act(page.locator('#continue'),false);await waitRefugeReady(page);await expect(scene).toHaveAttribute('data-bench-assises-counts',JSON.stringify(expected));expect((await read(page)).buildings).toEqual(actual.buildings);
});});
for(const [width,height,levelII] of [[320,480,false],[844,390,true]] as const)test.describe('assises mobile '+width,()=>{test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('ancien carnet natif payé, quatre pieds authored et stock inchangé',async({page},info)=>{
 const s=fixture(true,levelII),b=s.buildings[0],expected=[{id:b.id,count:supportCount(s,b)}];expect(expected[0].count).toBeGreaterThan(0);await boot(page,s,true);const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-bench-assises','blender',{timeout:30000});await expect(scene).toHaveAttribute('data-bench-assises-counts',JSON.stringify(expected));await page.screenshot({path:info.outputPath('assises-mobile.png')});const actual=await read(page);expect(actual.bag).toEqual(s.bag);expect(actual.buildings).toEqual(s.buildings);
});});
