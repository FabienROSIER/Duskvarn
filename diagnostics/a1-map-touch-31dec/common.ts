import {expect, type BrowserContext, type Page, type TestInfo} from '@playwright/test';
import type {alpineJournal} from '../../src/alpine-journal.ts';
type Chart=NonNullable<ReturnType<typeof alpineJournal>>;
export const standardDB='duskvarn-lab-native-massif-chantier-v11',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
export async function seedRows(page:Page, rows:readonly {name:string;row:any}[]){
 await page.goto('/?carnets=independants');await expect(page.locator('#intro')).toBeVisible();
 await page.evaluate(async rows=>{for(const {name,row} of rows)await new Promise<void>((resolve,reject)=>{
  const q=indexedDB.open(name,1);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});
  q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};
 });},rows);
 await page.reload();await expect(page.locator('#intro')).toBeVisible();
}
export async function physical(page:Page,name:string){
 return page.evaluate(async name=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing row db'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result);};t.onabort=()=>{db.close();reject(t.error);};};}),name);
}
export const overlay=(p:Page)=>p.locator('#alpine-overlay');
export const panel=(p:Page)=>overlay(p).getByRole('region',{name:'Carnet ordinaire'});
export async function openJournal(p:Page){await overlay(p).getByRole('button',{name:'Carnet',exact:true}).tap();await expect(panel(p).getByRole('img',{name:'Carte alpine · repères connus'})).toBeVisible();}
export async function closeJournal(p:Page){await panel(p).getByRole('button',{name:'Fermer',exact:true}).tap();await expect(panel(p)).toBeHidden();}
export async function assertUnknownMap(p:Page){
 await openJournal(p);
 try{await expect(panel(p).locator('[data-chart-pin]')).toHaveCount(1);await expect(panel(p).locator('[data-chart-pin="joueur"]')).toHaveCount(1);await expect(panel(p).locator('[data-journal-mark]')).toHaveCount(0);await expect(panel(p)).toContainText('Aucun autre repère découvert.');}finally{await closeJournal(p);}
}
/** True chart DOM only. The SVG CTM is the actual CSS-pixel size of authored units.
 * No screenshot heuristic, no forced button click; visual direct availability is
 * measured against the panel's real scroll clip and its sticky header.
 */
export async function measureMap(p:Page,info:TestInfo,known:Chart,read:()=>Promise<any>,prefix:string){
 const before=await read(),viewports=[{width:320,height:480},{width:844,height:390},{width:640,height:360}];const report:any[]=[];
 expect(known.atSea).toBe(false);expect(known.marks.some(m=>m.id==='canot')).toBe(true);expect(known.marks.some(m=>m.id==='refuge-2')).toBe(true);
 for(const viewport of viewports){
  await p.setViewportSize(viewport);
  await openJournal(p);
  try{
   const chart=panel(p).getByRole('img',{name:'Carte alpine · repères connus'});
   await expect(chart.locator('[data-chart-pin]')).toHaveCount(known.marks.length);
   for(const mark of known.marks){const pin=chart.locator('[data-chart-pin="'+mark.id+'"]');await expect(pin).toHaveAttribute('data-native-x',String(mark.x));await expect(pin).toHaveAttribute('data-native-y',String(mark.y));}
   await expect(chart.locator('[data-chart-heading]')).toHaveAttribute('data-chart-heading',String(known.heading));await expect(panel(p).locator('.alpine-chart-heading')).toHaveText('Toi · À pied · Cap '+known.headingLabel);
   const typography=await chart.evaluate(svg=>{
    const rect=svg.getBoundingClientRect();return [...svg.querySelectorAll<SVGTextElement>('text')].map(e=>{
     const m=e.getScreenCTM();if(!m)throw Error('missing real CTM');const b=e.getBBox(),p=(x:number,y:number)=>new DOMPoint(x,y).matrixTransform(m);const corners=[p(b.x,b.y),p(b.x+b.width,b.y),p(b.x,b.y+b.height),p(b.x+b.width,b.y+b.height)];
     const font=parseFloat(getComputedStyle(e).fontSize),scale=Math.hypot(m.a,m.b);return{text:e.textContent,authored:font,scale,cssPx:font*scale,inside:corners.every(q=>q.x>=rect.left-.5&&q.x<=rect.right+.5&&q.y>=rect.top-.5&&q.y<=rect.bottom+.5)};
    });
   });
   const selections:any[]=[];
   for(const id of ['canot','refuge-2']){
    const b=panel(p).locator('button[data-journal-mark="'+id+'"]'),pin=chart.locator('[data-chart-pin="'+id+'"]');
    await expect(b).toBeEnabled();await b.scrollIntoViewIfNeeded();
    const target=await b.evaluate(el=>{
     const r=el.getBoundingClientRect();return {w:r.width,h:r.height,hit:[[.25,.25],[.5,.5],[.75,.75]].every(([x,y])=>el.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y)))};
    });
    // Use real touchscreen gesture, not a synthetic dispatch or force click.
    await b.tap();await expect(b).toHaveAttribute('aria-pressed','true');await expect(pin).toHaveAttribute('data-selected','true');
    const chosen=known.marks.find(m=>m.id===id)!;const detail=panel(p).locator('.alpine-chart-selection');await expect(detail).toContainText(chosen.label);
    // Browser layout after native action, including sticky header occlusion.
    const visible=await panel(p).evaluate((panel,id)=>{
     const p=panel.getBoundingClientRect(),h=panel.querySelector('header')!.getBoundingClientRect();
     const clip={left:Math.max(p.left,0),right:Math.min(p.right,innerWidth),top:Math.max(p.top,h.bottom,0),bottom:Math.min(p.bottom,innerHeight)};
     const ratio=(e:Element)=>{const r=e.getBoundingClientRect();const area=r.width*r.height;if(!area)return 0;return Math.max(0,Math.min(r.right,clip.right)-Math.max(r.left,clip.left))*Math.max(0,Math.min(r.bottom,clip.bottom)-Math.max(r.top,clip.top))/area;};
     const pin=panel.querySelector('[data-chart-pin="'+id+'"]')!,detail=panel.querySelector('.alpine-chart-selection')!,button=panel.querySelector('button[data-journal-mark="'+id+'"]')!;
     const r=pin.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return {pinRatio:ratio(pin),detailRatio:ratio(detail),buttonRatio:ratio(button),pinCenterHit:!!hit&&pin.contains(hit),scrollTop:panel.scrollTop,scrollHeight:panel.scrollHeight,clientHeight:panel.clientHeight};
    },id);
    selections.push({id,target,visible});
    await p.screenshot({path:info.outputPath(prefix+'-'+viewport.width+'-'+id+'.png')});
   }
   let notesScroll:any=null;
   if(viewport.width>=640){
    // Touch the actual clipped narrative pane, not a direct scrollTop write.
    // The marker and heading should remain accessible after a real swipe.
    const notes=panel(p).locator('.alpine-journal-copy'),box=await notes.boundingBox();
    if(!box)throw Error('missing real landscape journal copy');
    const beforeScroll=await notes.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight}));
    const target={x:box.x+box.width/2,y:box.y+box.height-8,id:18};
    expect(await notes.evaluate((e,{x,y})=>e.contains(document.elementFromPoint(x,y)),target)).toBe(true);
    if(beforeScroll.total>beforeScroll.height+2){
     const cdp=await p.context().newCDPSession(p);
     try{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[target]});for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...target,y:target.y-(box.height-16)*i/5}]});}
     finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
     await expect.poll(()=>notes.evaluate(e=>e.scrollTop)).toBeGreaterThan(beforeScroll.top);
    }
    const afterScroll=await notes.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight}));
    const visibleAfter=await panel(p).evaluate(root=>{const pin=root.querySelector('[data-chart-pin][data-selected=true]')!,detail=root.querySelector('.alpine-chart-selection')!,r=pin.getBoundingClientRect(),h=detail.getBoundingClientRect(),p=root.getBoundingClientRect();return {pinCenter:pin.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),detailInside:h.top>=p.top&&h.bottom<=p.bottom};});
    notesScroll={before:beforeScroll,after:afterScroll,visibleAfter};expect(visibleAfter).toEqual({pinCenter:true,detailInside:true});
   }
   report.push({viewport,typography,selections,notesScroll});expect(await read()).toEqual(before);
  }finally{await closeJournal(p);}
 }
 console.log('[A1C-actual-alpine-chart]',JSON.stringify({prefix,report}));
 // These are objective minimum sizes from the existing readable interface
 // convention. Selection visibility is reported, not used as an arbitrary
 // threshold: a separately scrollable map may still be useful, human check.
 for(const item of report){for(const f of item.typography){expect.soft(f.cssPx,item.viewport.width+' SVG '+f.text+' in CSS px').toBeGreaterThanOrEqual(12);expect.soft(f.inside,item.viewport.width+' SVG '+f.text+' inside viewBox').toBe(true);}for(const s of item.selections){expect.soft(s.target.w).toBeGreaterThanOrEqual(44);expect.soft(s.target.h).toBeGreaterThanOrEqual(44);expect.soft(s.target.hit,'actual legend target before tap '+s.id).toBe(true);if(item.viewport.width>=640){expect.soft(s.visible.pinRatio,'selected landscape pin fully visible '+s.id).toBeGreaterThanOrEqual(.99);expect.soft(s.visible.detailRatio,'selected landscape detail fully visible '+s.id).toBeGreaterThanOrEqual(.99);expect.soft(s.visible.pinCenterHit,'selected landscape pin not occluded '+s.id).toBe(true);}}}
}
export async function touchControl(p:Page,c:BrowserContext){
 const cdp=await c.newCDPSession(p),stick=overlay(p).locator('.alpine-stick'),knob=stick.locator('.alpine-knob');await expect(stick).toBeVisible();
 const get=async()=>{const r=await stick.boundingBox();if(!r)throw Error('real stick bounds');return {x:r.x+r.width/2,y:r.y+r.height/2,r:Math.max(22,Math.min(r.width,r.height)*.34)};};
 const vector=()=>knob.evaluate(e=>{const m=new DOMMatrixReadOnly(getComputedStyle(e).transform);return {x:m.m41,y:m.m42};});
 let held=false;
 const start=async(dx:number,dy:number)=>{const b=await get();const point={x:b.x+b.r*dx,y:b.y+b.r*dy,id:17};expect(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('.alpine-stick'),point)).toBe(true);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x,y:b.y,id:17}]});held=true;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});return b;};
 const end=async()=>{if(!held)return;held=false;await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 return {start,end,vector,get,async dispose(){await end().catch(()=>{});await cdp.detach().catch(()=>{});}};
}
