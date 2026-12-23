// Isolated development-only UI. Public main.ts/index.html and build remain untouched.
import fixture from './fixture.json' with {type:'json'};
import {createExpeditionIndexedDriver,makeExpeditionRepository,readExpeditionCopies,type ExpeditionRecord} from '../../src/expedition-store.ts';
import {saveExpedition,readExpeditionSave} from '../../src/expedition-save.ts';
import {saveKey} from '../../src/carnets-accueil.ts';
import {slotBytes,type SlotBytes} from '../../src/carnet-ecriture.ts';
import {chargeMoulin} from '../../src/moulin.ts';
import {stepExpeditionSession} from '../../src/expedition-session.ts';
const repo=makeExpeditionRepository(createExpeditionIndexedDriver()),key=saveKey('1');
const q=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const button=(id:string)=>q<HTMLButtonElement>(id),check=(id:string)=>q<HTMLInputElement>(id);
let source:SlotBytes={raw:null,backup:null},mounted:ExpeditionRecord|null=null,busy=false;
const status=(text:string)=>{q('status').textContent=text;};
function refreshSource(){source=slotBytes(localStorage,key);q('source').textContent=source.raw!==null&&source.backup!==null?'Deux originaux lus':'Aucune paire complète';}
function controls(){
 button('fixture').disabled=busy||source.raw!==null||source.backup!==null;
 button('refresh').disabled=busy;button('derive').disabled=busy||!check('consent').checked||source.raw===null||source.backup===null||!!mounted;
 for(const id of ['charge','tick','export'])button(id).disabled=busy||!mounted;
 check('file').disabled=busy||!check('import-consent').checked||!!mounted;
 q<HTMLSelectElement>('selected').disabled=busy;check('consent').disabled=busy;check('import-consent').disabled=busy;
}
async function mount(row:ExpeditionRecord|null){
 if(!row){mounted=null;q('mounted').textContent='Aucune copie';return;}
 const checked=await readExpeditionCopies(row);if(checked.kind!=='stable')throw Error('Paire à préserver.');
 mounted=checked.sealed;const s=checked.session;
 q('mounted').textContent='Révision '+row.revision+' · t '+s.cloches.world.t.toFixed(2)+' · bois '+s.cloches.world.bag.bois+' · rack '+(s.moulin?.rack??0);
}
async function run(fn:()=>Promise<void>){if(busy)return;busy=true;controls();try{await fn();}catch(e){status('Refus : '+(e instanceof Error?e.message:String(e)));}finally{busy=false;controls();}}
button('fixture').onclick=()=>void run(async()=>{
 if(localStorage.getItem(key)!==null||localStorage.getItem(key+'-backup')!==null)throw Error('Source déjà occupée.');
 localStorage.setItem(key,fixture.raw);localStorage.setItem(key+'-backup',fixture.backup);refreshSource();status('Fixture synthétique créée.');
});
button('refresh').onclick=()=>{refreshSource();check('consent').checked=false;controls();};
check('consent').onchange=controls;check('import-consent').onchange=controls;
// Any change of selected source clears consent.
q<HTMLSelectElement>('selected').onchange=()=>{check('consent').checked=false;controls();};
button('derive').onclick=()=>void run(async()=>{
 const selected=q<HTMLSelectElement>('selected').value as 'primary'|'backup';
 const row=await repo.derive('copie-e2','1',localStorage,source,selected,fixture.saw,fixture.box,check('consent').checked);
 await mount(row);status('Copie durable créée. Originaux conservés.');check('consent').checked=false;
});
const action=(kind:'charge'|'tick')=>void run(async()=>{
 if(!mounted)throw Error('Aucune copie.');
 const inspected=readExpeditionSave(mounted.primary);if(inspected.kind!=='composite')throw Error('Paire à préserver.');
 if(kind==='charge'){const r=chargeMoulin(inspected.session,3);if(!r.ok)throw Error(r.why);}
 else stepExpeditionSession(inspected.session,.25,{steer:0,throttle:0});
 // Do not replace the mounted session until the real transaction has completed.
 const row=await repo.save(mounted,saveExpedition(inspected.session));await mount(row);status('Enregistré.');
});
button('charge').onclick=()=>action('charge');button('tick').onclick=()=>action('tick');
button('export').onclick=()=>void run(async()=>{
 if(!mounted)throw Error('Aucune copie.');
 const bundle=await repo.exportCopy(mounted),url=URL.createObjectURL(new Blob([bundle],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='duskvarn-e2-paire.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Paire exportée.');
});
check('file').onchange=()=>void run(async()=>{
 const file=check('file').files?.[0];if(!file)throw Error('Aucun fichier.');
 if(file.size>3_000_000)throw Error('Fichier trop volumineux.');
 const explicit=check('import-consent').checked,row=await repo.importCopy(await file.text(),explicit);await mount(row);check('import-consent').checked=false;check('file').value='';status('Paire importée sans réécriture.');
});
controls();void run(async()=>{refreshSource();const rows=await repo.list();if(rows.length>1)throw Error('Plusieurs paires : préserver avant de reprendre.');
 await mount(rows[0]??null);status('Prêt');});
