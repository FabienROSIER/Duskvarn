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
for(const mode of ['sea','land'] as const)test('T1c '+mode+' genuine native mount, distinct chart and readable interaction',async({page,browser},info)=>{
 const f=await (mode==='sea'?actualMassifDockGate():actualRepairRamp());
 let rows:any,proof:any;
 try{const s=f.m.session,v=presentationNativeMassif(s)!,raw=saveIdentifiedExpedition(s),map=alpineJournal(s)!;
  expect(saveIdentifiedExpedition(s)).toBe(raw);
  proof={player:v.player,boat:v.boat,atSea:v.atSea,seen:s.massif?.seen,azimuth:mapAzimuth(v.player.a),boatMark:atlasPoint(v.boat),map};
  expect(v.atSea).toBe(mode==='sea');expect(proof.seen).toBe(mode==='land');
  const closed=await f.m.close();expect(closed.kind).toBe('closed');if(closed.kind!=='closed')throw Error('close');
  rows={row:closed.row,parent:f.db.names.get(f.dentDBName)!.rows[0]};
 }finally{await f.close()}
 async function open(p:Page,touch:boolean){await p.goto('/');await expect(p.locator('#intro')).toBeVisible();
  await p.evaluate(async({rows,DENT,MASSIF})=>{for(const [name,row] of [[DENT,rows.parent],[MASSIF,rows.row]] as const)await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{rows,DENT,MASSIF});
  await p.reload();await expect(p.locator('#alpine-resume')).toBeHidden();const manager=p.getByRole('button',{name:'Mes sauvegardes',exact:true});await expect(manager).toBeVisible();if(touch)await manager.tap();else await manager.click();const dialog=p.getByRole('dialog',{name:'Mes sauvegardes'});await expect(dialog).toBeVisible();const card=dialog.locator('.adventure-card[data-adventure-id="'+rows.row.id.slice(7)+'"]'),resume=card.getByRole('button',{name:mode==='sea'?'Reprendre en mer':'Reprendre au Massif',exact:true});await expect(card).toHaveCount(1);await expect(resume).toBeEnabled({timeout:45000});expect(sameIdentifiedPair((await readRows(p,MASSIF))[0],rows.row)).toBe(true);expect(sameIdentifiedPair((await readRows(p,DENT))[0],rows.parent)).toBe(true);if(touch)await resume.tap();else await resume.click();await expect(dialog).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:45000});
  const journal=p.locator('#alpine-overlay').getByRole('button',{name:'Carnet',exact:true});if(touch)await journal.tap();else await journal.click();
  const panel=p.getByRole('region',{name:'Carnet ordinaire'}),chart=panel.getByRole('img',{name:'Carte alpine · repères connus'});await expect(chart).toBeVisible();return {panel,chart};
 }
 async function measure(p:Page,panel:ReturnType<Page['locator']>,label:string){const m=await panel.evaluate(root=>{const c=root.querySelector<SVGSVGElement>('.alpine-chart')!,r=c.getBoundingClientRect();const box=(e:Element)=>{const a=e.getBoundingClientRect();return {x:a.x,y:a.y,w:a.width,h:a.height};};const labels=[...c.querySelectorAll('text')].map(e=>({label:e.textContent,...box(e)})),pins=[...c.querySelectorAll('[data-chart-pin]')].map(e=>({id:e.getAttribute('data-chart-pin'),...box(e)}));const overlaps=(a:{x:number;y:number;w:number;h:number},b:{x:number;y:number;w:number;h:number})=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.5&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.5;const legend=[...root.querySelectorAll('button[data-journal-mark]')].map(e=>({id:e.getAttribute('data-journal-mark'),...box(e)}));return {viewport:[innerWidth,innerHeight],chart:box(c),labels,pins,legend,overlapLabels:labels.flatMap((a,i)=>labels.slice(i+1).filter(b=>overlaps(a,b)).map(b=>[a.label,b.label])),overlapPins:pins.flatMap((a,i)=>pins.slice(i+1).filter(b=>overlaps(a,b)).map(b=>[a.id,b.id])),outside:labels.filter(a=>a.x<r.left-.5||a.x+a.w>r.right+.5||a.y<r.top-.5||a.y+a.h>r.bottom+.5).map(a=>a.label)};});console.log('T1c layout',label,JSON.stringify(m));expect(m.overlapLabels).toEqual([]);expect(m.overlapPins).toEqual([]);expect(m.outside).toEqual([]);expect(m.pins.length).toBe(mode==='sea'?1:8);for(const b of m.legend){expect(b.w).toBeGreaterThanOrEqual(44);expect(b.h).toBeGreaterThanOrEqual(44)}await p.screenshot({path:info.outputPath(label+'.png')});
  // A small landscape panel necessarily scrolls. Prove the whole map can
  // be brought back under its sticky close header after a legend selection.
  await panel.locator('.alpine-chart-readable').evaluate(c=>c.scrollIntoView({block:'center'}));
  const visible=await panel.evaluate(root=>{const c=root.querySelector('.alpine-chart-readable')!.getBoundingClientRect(),r=root.getBoundingClientRect(),h=root.querySelector('header')!.getBoundingClientRect();return {top:c.top,bottom:c.bottom,panelTop:r.top,panelBottom:r.bottom,headerBottom:h.bottom,viewport:innerHeight};});console.log('T1c map scroll',label,JSON.stringify(visible));expect(visible.top).toBeGreaterThanOrEqual(Math.max(visible.panelTop,visible.headerBottom)-1);expect(visible.bottom).toBeLessThanOrEqual(Math.min(visible.panelBottom,visible.viewport)+1);await p.screenshot({path:info.outputPath(label+'-map.png')});}

 async function verify(p:Page,touch:boolean){const {panel,chart}=await open(p,touch);const pose=await p.locator('#scene').getAttribute('data-alpine-pose');await expect(p.getByRole('group',{name:'Manche de déplacement tactile'})).toBeHidden();
  await expect(chart.locator('[data-chart-pin="joueur"]')).toHaveCount(1);
  const cap=chart.locator('[data-chart-heading]');await expect(cap).toHaveCount(1);expect(Number(await cap.getAttribute('data-chart-heading'))).toBeCloseTo(proof.azimuth,1);
  await expect(chart.locator('[data-chart-north]')).toHaveCount(1);
  const buttons=panel.locator('button[data-journal-mark]');await expect(buttons).toHaveCount(mode==='land'?7:0);
  if(mode==='land'){if(!touch){await expect(panel.getByRole('button',{name:'Fermer',exact:true})).toBeFocused();await p.keyboard.press('Tab');await expect(panel.locator('button[data-journal-mark]').first()).toBeFocused();}for(const mark of proof.map.marks){const pin=chart.locator('[data-chart-pin="'+mark.id+'"]');await expect(pin).toHaveAttribute('data-native-x',String(mark.x));await expect(pin).toHaveAttribute('data-native-y',String(mark.y));}
   const shelter=panel.getByRole('button',{name:/Abri du Massif 2/});if(touch)await shelter.tap();else{await shelter.focus();await p.keyboard.press('Enter');}await expect(shelter).toHaveAttribute('aria-pressed','true');await expect(chart.locator('[data-chart-pin="refuge-1"]')).toHaveAttribute('data-selected','true');await expect(panel.locator('.alpine-chart-selection')).toContainText('Abri du Massif 2');await expect(panel.locator('.alpine-chart-selection')).toContainText(/\d+ m · /);
   const original=await shelter.elementHandle();await p.waitForTimeout(350);expect(await original!.evaluate(el=>el.isConnected&&document.activeElement===el)).toBe(true);await expect(shelter).toHaveAttribute('aria-pressed','true');
   const boat=panel.getByRole('button',{name:/Canot amarré/});await boat.focus();await p.keyboard.press('Space');await expect(boat).toHaveAttribute('aria-pressed','true');await expect(shelter).toHaveAttribute('aria-pressed','false');await expect(chart.locator('[data-chart-pin="canot"]')).toHaveAttribute('data-selected','true');
  }else{await expect(chart.locator('[data-chart-pin="quai"],[data-chart-pin="canot"],[data-chart-pin^="refuge-"]')).toHaveCount(0);}
  if(touch){for(const [width,height] of [[320,568],[320,480],[844,390]]){await p.setViewportSize({width,height});await p.waitForTimeout(300);await measure(p,panel,mode+'-'+width+'x'+height);}}else await measure(p,panel,mode+'-desktop');
  if(mode==='land')await expect(panel.getByRole('button',{name:/Canot amarré/})).toHaveAttribute('aria-pressed','true');await p.keyboard.press('w');await p.waitForTimeout(150);expect(await p.locator('#scene').getAttribute('data-alpine-pose')).toBe(pose);expect(sameIdentifiedPair((await readRows(p,MASSIF))[0],rows.row)).toBe(true);expect(sameIdentifiedPair((await readRows(p,DENT))[0],rows.parent)).toBe(true);
  // Keyboard closure and ordinary simulated movement return after journal close, no leaked movement.
  await p.keyboard.press('Escape');await expect(panel).toBeHidden();await expect(p.locator('#alpine-overlay').getByRole('button',{name:'Carnet',exact:true})).toBeVisible();
 }
 await verify(page,true);
 if(mode==='land'){const pc=await browser.newContext({viewport:{width:1280,height:800}});try{await verify(await pc.newPage(),false);}finally{await pc.close();}}
});

