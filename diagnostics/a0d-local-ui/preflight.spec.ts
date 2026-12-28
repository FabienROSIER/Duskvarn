import {test,expect,type Page} from '@playwright/test';
import {actualRepairRamp} from '../../tests/identified-massif-repair-fixture.ts';
import {actualCampPlacementReplat} from '../../tests/identified-massif-camp-placement-fixture.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
const MASSIF='duskvarn-identity-massif-v1',DENT='duskvarn-identity-dent-v1';
const button=(page:Page,action:string)=>page.locator('#alpine-overlay button[data-alpine-action="'+action+'"]');
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function realCheckpoint(kind:'repair'|'camp'){
 const f=kind==='repair'?await actualRepairRamp():await actualCampPlacementReplat();
 try{const closed=await f.m.close();if(closed.kind!=='closed')throw Error('genuine native final close');const row=f.db.names.get(MASSIF)!.rows[0],parent=f.db.names.get(DENT)!.rows[0];if(!sameIdentifiedPair(row,closed.row))throw Error('native durable row');return {row,parent};}finally{await f.close();}
}
async function resume(page:Page,kind:'repair'|'camp'){
 // A real native recorded sea start traverses the actual Massif route,
 // gathers resources and closes its real native owner before browser import.
 // No manufactured stock, player coordinates or state patches are used.
 const rows=await realCheckpoint(kind);
 await page.goto('/');await expect(page.locator('#intro')).toBeVisible();
 await page.evaluate(async({rows,DENT,MASSIF})=>{for(const [name,row] of [[DENT,rows.parent],[MASSIF,rows.row]] as const)await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};});},{rows,DENT,MASSIF});
 await page.reload();await expect(page.locator('#intro')).toBeVisible();await page.locator('#manage-saves').click();await expect(page.locator('#carnets')).toBeVisible({timeout:45000});const card=page.locator('#carnets #carnet-list .alpine-row').filter({hasText:'Massif enneigé · massif-'});await expect(card.getByRole('button',{name:'Reprendre au Massif',exact:true})).toBeEnabled({timeout:45000});await card.getByRole('button',{name:'Reprendre au Massif',exact:true}).click();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:45000});await expect(button(page,'pause')).toBeEnabled({timeout:45000});return rows;
}
function native(row:any){const r=readIdentifiedMassifChantierSave(row.primary);expect(r.kind).toBe('composite');if(r.kind!=='composite')throw Error('durable native row refused');return r.session;}
async function finalRevision(page:Page,n:number){await expect.poll(async()=>{const rows=await physical(page,MASSIF);return rows[0]?.revision;},{timeout:45000}).toBe(n);await expect(button(page,'pause')).toBeEnabled({timeout:45000});return (await physical(page,MASSIF))[0];}
test('compiled main PC: actual repair cost, cancel and explicit paid repair from native title checkpoint',async({page})=>{
 const start=await resume(page,'repair'),s=native(start.row);expect(s.massifChantier?.phase).toBe('ruine');expect(s.cloches.world.bag.bois).toBe(3);
 const repair=button(page,'repair');await expect(repair).toBeVisible();await expect(repair).toContainText('3 bois');await repair.click();await expect(repair).toContainText('Confirmer');expect(sameIdentifiedPair((await physical(page,MASSIF))[0],start.row)).toBe(true);
 await page.keyboard.press('Escape');await expect(repair).not.toContainText('Confirmer');expect(sameIdentifiedPair((await physical(page,MASSIF))[0],start.row)).toBe(true);await repair.click();await repair.click();const row=await finalRevision(page,start.row.revision+1),n=native(row);expect(n.massifChantier?.phase).toBe('restaure');expect(n.cloches.world.bag.bois).toBe(0);expect(sameIdentifiedPair((await physical(page,DENT))[0],start.parent)).toBe(true);await expect(repair).toBeHidden();
});
test.describe('mobile true canvas pick',()=>{test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 test('compiled main touch: exact toit/foyer quote with explicit placement and no payment on cancel',async({page})=>{
 const start=await resume(page,'camp'),s=native(start.row);expect(s.cloches.world.bag).toEqual({bois:11,pierre:5,fibre:3,baies:0});
 const roof=button(page,'camp-roof'),fire=button(page,'camp-fire'),place=button(page,'camp-place'),cancel=button(page,'camp-cancel'),rotate=button(page,'camp-rotate'),reticle=page.locator('#alpine-overlay .alpine-reticle');
 await expect(roof).toBeVisible();await expect(roof).toContainText('4 bois');await expect(roof).toContainText('3 fibres');
 for(const c of [roof,fire]){const r=await c.boundingBox();expect(r?.height).toBeGreaterThanOrEqual(44);expect(r?.width).toBeGreaterThanOrEqual(44);}
 const aim=async()=>{const rect=await page.locator('#scene').boundingBox();if(!rect)throw Error('actual scene missing');
 for(const dy of [0,.03,-.03,.06,-.06,.09,-.09,.12,-.12,.15,-.15])for(const dx of [.05,-.05,.10,-.10,.15,-.15,.20,-.20,0]){
  const x=rect.x+rect.width*(.5+dx),y=rect.y+rect.height*(.5+dy);if(!await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',{x,y}))continue;
  await page.touchscreen.tap(x,y);if(await place.isEnabled()){await expect(reticle).toHaveAttribute('data-valid','true');return {x,y};}
 }throw Error('No actual native camera ray accepted; '+await page.locator('#alpine-overlay .alpine-readout').innerText());};
 await roof.tap();await expect(place).toBeDisabled();await aim();await expect(place).toBeEnabled();await button(page,'cam-in').tap();await expect(place).toBeDisabled();await aim();await expect(place).toBeEnabled();await rotate.tap();await expect(place).toBeDisabled();await aim();await cancel.tap();expect(sameIdentifiedPair((await physical(page,MASSIF))[0],start.row)).toBe(true);
 await roof.tap();await rotate.tap();await aim();await expect(place).toBeEnabled();await place.tap();const roofRow=await finalRevision(page,start.row.revision+1),afterRoof=native(roofRow);expect(afterRoof.massifCamp?.roof?.a).toBe(Math.PI/4);expect(afterRoof.cloches.world.bag).toEqual({bois:7,pierre:5,fibre:0,baies:0});
 await expect(fire).toBeVisible();await expect(fire).toContainText('3 bois');await expect(fire).toContainText('3 pierres');await fire.tap();await aim();await place.tap();const final=await finalRevision(page,start.row.revision+2),after=native(final);expect(after.massifCamp?.fire).toBeTruthy();expect(after.cloches.world.bag).toEqual({bois:4,pierre:2,fibre:0,baies:0});expect(sameIdentifiedPair((await physical(page,DENT))[0],start.parent)).toBe(true);await expect(roof).toBeHidden();await expect(fire).toBeHidden();
 });
});
