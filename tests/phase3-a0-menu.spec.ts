import {expect,test,type Page} from '@playwright/test';
import {makeTrialOrdinaryGate,makeTrialMassifGateDentBundle} from './alpine-trial-fixture.ts';
import {newWorld,serialize} from '../src/world.ts';
import {readNativeDentSave} from '../src/expedition-save.ts';
import type {ExpeditionRecord} from '../src/expedition-dent-store.ts';

test.describe.configure({timeout:180000,retries:0});
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const ordinary=(page:Page)=>page.evaluate(()=>[1,2,3].map(id=>[localStorage.getItem('duskvarn-v1-'+id),localStorage.getItem('duskvarn-v1-'+id+'-backup')]));
async function catalogue(page:Page,name='duskvarn-lab-native-dent-v11'):Promise<ExpeditionRecord[]>{
 return page.evaluate(name=>new Promise((resolve,reject)=>{
  const req=indexedDB.open(name,1);
  req.onerror=()=>reject(req.error);req.onsuccess=()=>{
   const db=req.result;if(!db.objectStoreNames.contains('carnets')){db.close();resolve([]);return;}
   const q=db.transaction('carnets','readonly').objectStore('carnets').getAll();
   q.onerror=()=>{db.close();reject(q.error);};q.onsuccess=()=>{db.close();resolve(q.result);};
  };
 }),name);
}
const slot=(page:Page,id:number)=>page.locator('#carnet-list section').nth(id-1);
async function manage(page:Page){await page.locator('#manage-saves').tap();await expect(page.locator('#carnets')).toBeVisible();}
async function upload(page:Page,raw:string,seed:number){
 const chooser=page.waitForEvent('filechooser');
 await page.locator('#carnets').getByText('Importer un carnet',{exact:true}).tap();
 await (await chooser).setFiles({name:'carnet-'+seed+'.json',mimeType:'application/json',buffer:Buffer.from(raw)});
}
async function embark(page:Page,id:number,seed:number){
 await expect(slot(page,id)).toContainText('Graine '+seed);
 await slot(page,id).getByRole('button',{name:'Reprendre',exact:true}).tap();
 const entry=page.getByRole('button',{name:'Vers la Dent Blanche'});
 await expect(entry).toBeVisible();await entry.tap();
 await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent',{timeout:30000});
 await expect(page.locator('#alpine-overlay [role=status]')).toContainText('Dent Blanche');
}
async function saveExit(page:Page){
 await page.locator('#alpine-overlay').getByRole('button',{name:'Sauver et quitter'}).tap();
 await expect(page.locator('#alpine-resume')).toBeVisible();
}
function listedSeed(row:ExpeditionRecord){const r=readNativeDentSave(row.primary);expect(r.kind).toBe('composite');if(r.kind!=='composite')throw Error('sealed Dent unreadable');return r.session.cloches.world.seed;}
for(const id of [1,2,3])test('B11 real menus: delete ordinary 42 from slot '+id+', import 317, preserve and resume both Dent voyages',async({page},info)=>{
 await page.goto('/');await manage(page);
 // All files enter through the production import menu. Earlier slots contain
 // real native ordinary files; they are unrelated and must stay byte-exact.
 for(let i=1;i<id;i++){await upload(page,serialize(newWorld(100+i)),100+i);await expect(slot(page,i)).toContainText('Graine '+(100+i));}
 const raw42=makeTrialOrdinaryGate(42),raw317=makeTrialOrdinaryGate(317);
 await upload(page,raw42,42);
 await embark(page,id,42);await saveExit(page);
 const first=await catalogue(page);expect(first).toHaveLength(1);expect(listedSeed(first[0]!)).toBe(42);
 const oldPhysical=await ordinary(page);
 await manage(page);await slot(page,id).getByText('Supprimer',{exact:true}).tap();
 await page.getByText('Confirmer la suppression',{exact:true}).tap();
 await expect.poll(async()=>(await ordinary(page))[id-1]).toEqual([null,null]);
 expect(await catalogue(page)).toEqual(first);
 await manage(page);await upload(page,raw317,317);
 await expect(slot(page,id)).toContainText('Graine 317');
 const imported=await ordinary(page);expect(JSON.parse(imported[id-1]![0]!).seed).toBe(317);
 expect(imported[id-1]![1]).toBeNull();
 for(let i=0;i<3;i++)if(i!==id-1)expect(imported[i]).toEqual(oldPhysical[i]);
 // Failure on .144 is here: the offered native north gate is replaced with
 // "Dent déjà sauvegardée · reprends au titre" and no new canonical frame.
 try{await embark(page,id,317);}finally{
  const current=await catalogue(page);
  console.log('B11',JSON.stringify({slot:id,entry:await page.locator('#alpine-entry').textContent().catch(()=>null),records:current.map(r=>({id:r.id,origin:r.origin,revision:r.revision,seed:listedSeed(r)}))}));
  expect(current.find(r=>r.id===first[0]!.id)).toEqual(first[0]);
  await page.screenshot({path:info.outputPath('B11-slot-'+id+'.png')});
 }
 await saveExit(page);
 const second=await catalogue(page);expect(second).toHaveLength(2);
 const other=second.find(r=>r.id!==first[0]!.id)!;expect(listedSeed(other)).toBe(317);expect(other.origin).not.toBe(first[0]!.origin);
 expect(second.find(r=>r.id===first[0]!.id)).toEqual(first[0]);
 for(const old of [first[0]!,other]){
  const row=page.locator('#alpine-resume .alpine-row').filter({hasText:' · '+old.id+' · '});
  await row.getByRole('button',{name:'Reprendre',exact:true}).tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');
  await expect(page.locator('#alpine-overlay [role=status]')).toContainText('Carnet alpin repris.');
  const preserved=await catalogue(page);expect(preserved.find(r=>r.id===old.id)).toEqual(old);
  await saveExit(page);
 }
});
test('B11 control: isolated 317 enters actual Dent from an imported ordinary save',async({page})=>{
 await page.goto('/');await manage(page);await upload(page,makeTrialOrdinaryGate(317),317);
 await embark(page,1,317);await saveExit(page);
 const rows=await catalogue(page);expect(rows).toHaveLength(1);expect(listedSeed(rows[0]!)).toBe(317);
});

for(const secondSeed of [317,42])test('Two actual Dent origins enter Massif via menu: seed42 then '+secondSeed,async({page},info)=>{
 const first=await makeTrialMassifGateDentBundle(42,'1'),second=await makeTrialMassifGateDentBundle(secondSeed,'2',secondSeed===42);
 expect(first.row.origin).not.toBe(second.row.origin);expect(first.row.primary).not.toBe(second.row.primary);
 const massifDb='duskvarn-lab-native-massif-chantier-v11';
 await page.goto('/');await expect(page.locator('#alpine-resume')).toBeVisible();
 await page.getByRole('button',{name:'Carnets alpins',exact:true}).tap();
 const action=page.getByRole('button',{name:'Importer ce carnet alpin',exact:true});
 async function importAndResume(record:typeof first){
  await page.locator('#alpine-import-pair').setInputFiles({name:record.row.id+'.json',mimeType:'application/json',buffer:Buffer.from(record.bundle)});
  await expect(action).toBeEnabled();await action.tap();await expect(page.locator('#alpine-file-status')).toContainText('Carnet alpin importé');
  const label=page.locator('#alpine-resume .alpine-row').filter({hasText:' · '+record.row.id+' · '});
  await label.getByRole('button',{name:'Reprendre',exact:true}).tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');
  const gate=page.getByRole('button',{name:'Vers le Massif',exact:true});await expect(gate).toBeVisible();await gate.tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:30000});
 }
 await importAndResume(first);await saveExit(page);
 const old=await catalogue(page,massifDb);expect(old).toHaveLength(1);
 const firstDent=(await catalogue(page)).find(r=>r.id===first.row.id)!;
 // Current .144 target is massif-<seed>: same-seed second route can never
 // hand off despite the distinct source; different-seed route is the control.
 try{await importAndResume(second);}finally{
  const current=await catalogue(page,massifDb);
  console.log('Massif probe',JSON.stringify({seed:secondSeed,status:await page.locator('#alpine-overlay [role=status]').textContent().catch(()=>null),frame:await page.locator('#scene').getAttribute('data-alpine-frame'),records:current.map(r=>({id:r.id,origin:r.origin,revision:r.revision}))}));
  expect(current.find(r=>r.id===old[0]!.id)).toEqual(old[0]);
  expect((await catalogue(page)).find(r=>r.id===firstDent.id)).toEqual(firstDent);
  await page.screenshot({path:info.outputPath('Massif-seed-'+secondSeed+'.png')});
 }
 await saveExit(page);const rows=await catalogue(page,massifDb);expect(rows).toHaveLength(2);
 expect(rows[0]!.origin).not.toBe(rows[1]!.origin);expect(rows[0]!.id).not.toBe(rows[1]!.id);
});
