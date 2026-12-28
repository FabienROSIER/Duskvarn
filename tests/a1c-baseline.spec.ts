import {test,expect,type Page} from '@playwright/test';
import {actualRepairRamp} from '../tests/identified-massif-repair-fixture.ts';
import {actualMassifDockGate} from '../tests/identified-massif-travel-fixture.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition} from '../src/adventure-codec.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {alpineJournal} from '../src/alpine-journal.ts';
import {atlasPoint,mapAzimuth} from '../src/carnet.ts';
const DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
test.setTimeout(240000);
async function readRows(page:Page,name:string){return page.evaluate(async name=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
for(const mode of ['sea','land'] as const)test('A1c baseline genuine '+mode+' native chart and layout (observation only)',async({page},info)=>{
 const f=await (mode==='sea'?actualMassifDockGate():actualRepairRamp());
 let rows:any,proof:any;
 try{const s=f.m.session,v=presentationNativeMassif(s)!,raw=saveIdentifiedExpedition(s),map=alpineJournal(s)!;
  expect(saveIdentifiedExpedition(s)).toBe(raw);
  proof={player:v.player,boat:v.boat,atSea:v.atSea,seen:s.massif?.seen,azimuth:mapAzimuth(v.player.a),boatMark:atlasPoint(v.boat),map};
  expect(v.atSea).toBe(mode==='sea');expect(proof.seen).toBe(mode==='land');
  const closed=await f.m.close();expect(closed.kind).toBe('closed');if(closed.kind!=='closed')throw Error('close');
  rows={row:closed.row,parent:f.db.names.get(f.dentDBName)!.rows[0]};
 }finally{await f.close()}
 await page.goto('/');await expect(page.locator('#intro')).toBeVisible();
 await page.evaluate(async({rows,DENT,MASSIF})=>{for(const [name,row] of [[DENT,rows.parent],[MASSIF,rows.row]] as const)await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{rows,DENT,MASSIF});
 await page.reload();const card=page.locator('#alpine-resume .alpine-row').filter({hasText:'Massif enneigé · massif-'});await expect(card.getByRole('button',{name:'Reprendre',exact:true})).toBeEnabled({timeout:45000});await card.getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:45000});
 const overlay=page.locator('#alpine-overlay');await overlay.getByRole('button',{name:'Carnet',exact:true}).tap();const panel=overlay.getByRole('region',{name:'Carnet ordinaire'});const chart=panel.getByRole('img',{name:'Carte alpine · repères connus'});await expect(chart).toBeVisible();
 const observations=[];
 for(const [width,height] of [[320,568],[320,480],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(300);
  const metrics=await panel.evaluate(root=>{const c=root.querySelector<SVGSVGElement>('.alpine-chart')!,r=c.getBoundingClientRect(),p=root.getBoundingClientRect();const box=(e:Element)=>{const a=e.getBoundingClientRect();return {x:a.x,y:a.y,w:a.width,h:a.height};};const labels=[...c.querySelectorAll('text')].map((e,i)=>({i,label:e.textContent,...box(e)})),markers=[...c.querySelectorAll('circle')].map(box);
  const overlaps=(a:{x:number;y:number;w:number;h:number},b:{x:number;y:number;w:number;h:number})=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.5&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.5;
  return {viewport:[innerWidth,innerHeight],chart:box(c),panel:box(root),scrollHeight:root.scrollHeight,clientHeight:root.clientHeight,labels,markers,overlapLabels:labels.flatMap((a,i)=>labels.slice(i+1).filter(b=>overlaps(a,b)).map(b=>[a.label,b.label])),overlapOtherMarkers:labels.flatMap((a,i)=>markers.flatMap((b,j)=>i!==j&&overlaps(a,b)?[[a.label,j]]:[])),outside:labels.filter(a=>a.x<r.left-.5||a.x+a.w>r.right+.5||a.y<r.top-.5||a.y+a.h>r.bottom+.5).map(a=>a.label),visiblePanelAtViewport:p.top>=0&&p.bottom<=innerHeight,selectionControls:root.querySelectorAll('button:not([data-alpine-action="field-journal-close"]),[role="option"],[aria-selected]').length};});
  observations.push(metrics);await page.screenshot({path:info.outputPath(mode+'-'+width+'x'+height+'.png')});
 }
 // Current redraw replaces exact DOM node even when idle; this is a measurement, not a product hook.
 const replaced=await chart.evaluate(async el=>{await new Promise(r=>setTimeout(r,200));return !el.isConnected;});
 console.log('A1c baseline',JSON.stringify({proof,observations,replaced}));
 await info.attach('A1c-baseline.json',{body:JSON.stringify({proof,observations,replaced},null,2),contentType:'application/json'});
 expect(sameIdentifiedPair((await readRows(page,MASSIF))[0],rows.row)).toBe(true);
 expect(sameIdentifiedPair((await readRows(page,DENT))[0],rows.parent)).toBe(true);
 await panel.getByRole('button',{name:'Fermer',exact:true}).tap();await expect(panel).toBeHidden();
});
