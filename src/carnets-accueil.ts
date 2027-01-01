import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {parseIdentityEnvelope,OUTER_ORDINARY_MAX} from './adventure-identity.ts';
import {readIdentifiedClochesSession,identityOf,sameIdentity} from './adventure-codec.ts';
import {j6LabEnabled,j6FeatureEnabled} from './j6-lab-mode.ts';
import {readClochesSession,nomsExcursion} from './cloches-session.ts';
import {slotBytes,type SlotBytes} from './carnet-ecriture.ts';
import {hasWindowI} from './fenetre-display.ts';
import {CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY,CONSTRUCTION_WINDOW_CAPABILITY,CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY,isJ6Capability,futureCarnet,restore,type State} from './world.ts';

export const ids=['1','2','3'];
export const saveKey=(id:string)=>(j6LabEnabled?'duskvarn-j6-lab-v2-':'duskvarn-v1-')+id;
export type CarnetConflictCandidate={source:'primary'|'backup';raw:string;label:string;capabilities:('forge'|'craie'|'mezzanine')[]};
export const newerCarnetMessage='Rouvre ce carnet avec une version plus récente du jeu.';
function ordinaryHint(raw:string|null):string|null{
 // Legacy hints retain their original malformed/oversize preservation policy.
 // A canonical v12 starts with this exact header; only it takes the new path.
 if(raw===null||!raw.startsWith('{"version":12,'))return raw;
 if(raw.length>OUTER_ORDINARY_MAX||new TextEncoder().encode(raw).length>OUTER_ORDINARY_MAX)return null;
 const parsed=parseIdentityEnvelope(raw,'ordinary');
 return parsed.kind==='identified'?parsed.payload:null;
}
// Identify a window capability independently of the asset lifecycle.
// Default readers preserve both copies until the integrated caller proves availability.
export function windowWallModelUnavailable(raw:string|null):boolean{
  raw=ordinaryHint(raw);if(raw===null)return false;
  try{const j=JSON.parse(raw);return Array.isArray(j?.requires)&&j.requires.includes(CONSTRUCTION_WINDOW_CAPABILITY);}
  catch{return false;}
}
/** Only an integrated reader with a fully decoded copy may distinguish I
 * geometry from the hereditary I codec token. Invalid/future copies still
 * require the old guard; never infer geometry from unchecked JSON fields. */
export function windowIModelRequired(raw:string|null,decoded?:State|null):boolean{
  if(!windowWallModelUnavailable(raw))return false;
  const state=decoded===undefined?(raw?readClochesSession(ordinaryHint(raw)??'')?.world??null:null):decoded;
  return !state||hasWindowI(state);
}
// II capability is independent of I readiness; both original copies must be preserved.
export function windowShuttersModelUnavailable(raw:string|null):boolean{
  raw=ordinaryHint(raw);if(raw===null)return false;
  try {const j=JSON.parse(raw);return Array.isArray(j?.requires)&&j.requires.includes(CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY);}
  catch{return false;}
}
export type WindowEntry={guardedEntry?:boolean;modelReady?:boolean;shuttersReady?:boolean;j6LiveLabCodec?:true};
/** The marker is only a request for models / preservation, never a playable decode. */
export function j6LiveModelRequired(raw:string|null):boolean{
  raw=ordinaryHint(raw);if(raw===null)return false;
  try{const j=JSON.parse(raw);return j?.j6?.version===2||Array.isArray(j?.requires)&&j.requires.includes(CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY);}catch{return false;}
}
function claimsJ6(raw:string|null):boolean{
  raw=ordinaryHint(raw);if(raw===null)return false;
  try{const j=JSON.parse(raw);return !!j&&typeof j==='object'&&(Object.hasOwn(j,'j6')||Array.isArray(j.requires)&&j.requires.some(isJ6Capability));}catch{return false;}
}
export function readCarnet(id:string,withCloches=false,windowEntry:WindowEntry={}){
  return readCarnetBytes(slotBytes(localStorage,saveKey(id)),withCloches,windowEntry,j6FeatureEnabled);
}
/** Pure byte selection; default and ordinary storage remain independent of admission. */
export function readCarnetBytes(bytes:SlotBytes,withCloches=false,windowEntry:WindowEntry={},j6Enabled=false){
  return readCarnetBytesCore(bytes,withCloches,windowEntry,j6Enabled);
}
// Private same-invocation optimization, never caller-supplied admission data.
// Only already-successful native decodes from the exact input strings may be
// used for eager classification. The public read and fresh rotation decoder
// otherwise retain the historical path.
type NativeRead=NonNullable<ReturnType<typeof readClochesSession>>;
type InitialReads={raw:string|null;backup:string|null;j6Codec:boolean;current?:NativeRead;secondary?:NativeRead;entryCurrent:()=>boolean};
const entryKeys=['guardedEntry','modelReady','shuttersReady','j6LiveLabCodec'] as const;
function paidEntryWitness(entry:WindowEntry):(()=>boolean)|null{
  try{
    const prototype=Object.getPrototypeOf(entry);
    if(prototype!==Object.prototype&&prototype!==null)return null;
    // Do not evaluate an accessor or any inherited option. Unknown fields
    // and unsupported graphs retain the original independent decoders.
    if(Reflect.ownKeys(entry).some(k=>!entryKeys.includes(k as typeof entryKeys[number])))return null;
    for(const key of entryKeys){
      const d=Object.getOwnPropertyDescriptor(entry,key);
      if(d&&(!('value'in d)||d.value!==undefined&&typeof d.value!=='boolean')||!d&&prototype!==null&&key in prototype)return null;
    }
    return captureFrozenNativeFacts(entry);
  }catch{return null;}
}
function readCarnetBytesCore(bytes:SlotBytes,withCloches:boolean,windowEntry:WindowEntry,j6Enabled:boolean,initial?:InitialReads){
  const {raw,backup}=bytes;
  const codec=j6Enabled&&windowEntry.j6LiveLabCodec?{j6LiveLabCodec:true as const}:{};
  const qualified=(value:string|null)=>withCloches&&value?readClochesSession(value,codec):null;
  const reuse=withCloches&&initial&&raw===initial.raw&&backup===initial.backup&&
    (codec.j6LiveLabCodec===true)===initial.j6Codec&&initial.entryCurrent()?initial:undefined;
  const current=reuse?.current??qualified(raw),secondary=reuse?.secondary??qualified(backup);
  const windowModelBlocked=windowEntry.guardedEntry
    ?!windowEntry.modelReady&&(windowIModelRequired(raw,current?.world??null)||windowIModelRequired(backup,secondary?.world??null))
    :windowWallModelUnavailable(raw)||windowWallModelUnavailable(backup);
  const shuttersModelBlocked=!(windowEntry.guardedEntry&&windowEntry.shuttersReady)&&(windowShuttersModelUnavailable(raw)||windowShuttersModelUnavailable(backup));
  const j6ModelBlocked=j6Enabled&&!windowEntry.j6LiveLabCodec&&(j6LiveModelRequired(raw)||j6LiveModelRequired(backup));
  // A malformed or unmarked J6 field is opaque even after the codec is admitted.
  // Never silently fall back to an older copy and overwrite that claimed history.
  const unqualifiedJ6=j6Enabled&&(claimsJ6(raw)&&!current||claimsJ6(backup)&&!secondary);
  const future=shuttersModelBlocked||windowModelBlocked||j6ModelBlocked||unqualifiedJ6||(futureCarnet(raw,codec)&&!current)||(backup!==raw&&futureCarnet(backup,codec)&&!secondary);
  const progressed=(s:ReturnType<typeof readClochesSession>)=>!!(s?.seen||s?.excursion);
  // The acquired capabilities are monotone in a single playthrough. If the two readable copies
  // each own a capability that the other lacks, they cannot be ordered as older/newer. Refusing
  // just the first backup rotation is insufficient: a subsequent autosave would still erase one
  // trajectory. Do not select either state; the UI may offer both intact files as explicit copies.
  const forgeBackup=!!secondary?.ferrage&&!current?.ferrage;
  const surveyBackup=!!secondary?.arpentage&&(!current?.arpentage||current.arpentage.basic===true&&!secondary.arpentage.basic);
  const forgePrimary=!!current?.ferrage&&!secondary?.ferrage;
  const surveyPrimary=!!current?.arpentage&&(!secondary?.arpentage||secondary.arpentage.basic===true&&!current.arpentage.basic);
  const plainCurrent=!withCloches&&raw?restore(raw):null,plainSecondary=!withCloches&&backup?restore(backup):null;
  const firstWorld=current?.world??plainCurrent,secondWorld=secondary?.world??plainSecondary;
  // Different seeds are distinct worlds, never ordered revisions of one save.
  // Treat any two qualified worlds like the existing J6 conflict, even in old carnets.
  const seedDivergent=!!firstWorld&&!!secondWorld&&firstWorld.seed!==secondWorld.seed;
  const divergent=seedDivergent||!!current&&!!secondary&&((forgePrimary&&surveyBackup)||(forgeBackup&&surveyPrimary));
  const capabilitiesOf=(s:ReturnType<typeof readClochesSession>):('forge'|'craie'|'mezzanine')[]=>[
    ...(s?.ferrage?['forge' as const]:[]),...(s?.arpentage?['craie' as const]:[]),...(s?.world.j6?.version===2?['mezzanine' as const]:[])];
  const description=(s:ReturnType<typeof readClochesSession>,world:State|null)=>seedDivergent?'graine '+world?.seed+(world?.j6?' · mezzanine':''):s?.ferrage?'ferrage':'craie';
  const candidates: CarnetConflictCandidate[]=divergent&&raw!==null&&backup!==null?[
    {source:'primary',raw,label:'Version principale · '+description(current,firstWorld),capabilities:capabilitiesOf(current)},
    {source:'backup',raw:backup,label:'Copie de secours · '+description(secondary,secondWorld),capabilities:capabilitiesOf(secondary)},
  ]:[];
  // A paid J6 backup with a strictly higher native serial is a newer history.
  // Equal serial may be the genuine result of reverse refunds; do NOT resurrect it.
  const j6Backup=!!current&&!!secondary&&current.world.seed===secondary.world.seed&&secondary.world.j6?.version===2&&current.world.serial<secondary.world.serial;
  const protectBackup=forgeBackup||surveyBackup||j6Backup||progressed(secondary)&&!progressed(current);
  const blocked=future||divergent;
  const session=blocked?null:protectBackup?secondary:current||secondary;
  const state=blocked?null:withCloches?session?.world??null:plainCurrent||plainSecondary;
  const selectedRaw=blocked?null:withCloches?(session===current&&session?raw:session?backup:null):plainCurrent?raw:state?backup:null;
  // Do not rotate either branch of a conflict, or a readable obsolete primary over its only successor.
  const canRotate=(value:string)=>{
    if(blocked||protectBackup)return false;
    const decoded=readClochesSession(value,codec);
    return !!decoded&&(!windowShuttersModelUnavailable(value)||!!windowEntry.guardedEntry&&!!windowEntry.shuttersReady)&&(!windowWallModelUnavailable(value)||!!windowEntry.guardedEntry&&(!!windowEntry.modelReady||!windowIModelRequired(value,decoded.world)));
  };
  return {bytes,state,future,divergent,candidates,session,selectedRaw,canRotate,windowModelBlocked,shuttersModelBlocked,j6ModelBlocked};
}
export function gameTime(t:number){
  const local=(6*60+Math.floor((t%900)*1.6))%1440;
  return String(Math.floor(local/60)).padStart(2,'0')+':'+String(local%60).padStart(2,'0');
}
export function download(raw:string,name:string){
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=name+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export type CarnetImport={id:string}|{error:string};
export function setupCarnets(
  resume:(id:string,s:State)=>void,removed:(id:string)=>void,
  importFile:(file:File,stillOpen:()=>boolean)=>Promise<CarnetImport|null>,withCloches=false,resumeReady:()=>boolean=()=>true,windowOptions:()=>WindowEntry=()=>({}),retryWindow:(version?:'I'|'II')=>void=()=>{},
  canManage:()=>boolean=()=>true,retryJ6:()=>void=()=>{}
){
  const dialog=document.querySelector<HTMLDialogElement>('#carnets')!;
  const list=document.getElementById('carnet-list')!;
  const message=document.getElementById('carnet-message')!;
  const manage=document.getElementById('manage-saves')!;
  const input=document.querySelector<HTMLInputElement>('#carnet-import')!;
  const fileButton=input.closest('label')!;
  let importAttempt=0;
  function button(label:string,action:()=>void){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label;
    b.onclick=()=>{if(canManage())action();};
    return b;
  }
  function render(text:string,full=false){
    list.replaceChildren();
    const entries=ids.map(id=>({id,...readCarnet(id,withCloches,windowOptions())}));
    const hasFree=entries.some(e=>e.bytes.raw===null&&e.bytes.backup===null);
    message.textContent=full&&entries.some(e=>e.divergent)?'Aucun carnet libre. Exporte les versions à préserver ; aucun carnet divergent ne sera écrasé.':
      full&&entries.some(e=>e.j6ModelBlocked)?'Aucun carnet libre. Les carnets de mezzanine restent intacts.':full&&entries.some(e=>e.future)?'Aucun carnet libre. Les carnets plus récents restent intacts.':text;
    fileButton.hidden=false;
    for(const {id,state,session,selectedRaw,bytes:{raw,backup},future,divergent,candidates,windowModelBlocked,shuttersModelBlocked,j6ModelBlocked} of entries){
      const row=document.createElement('section');
      list.append(row);
      const title=document.createElement('strong');
      const name='Carnet '+id;
      title.textContent=name+' · '+(j6ModelBlocked?'Mezzanine · modèle en attente':future?'Version plus récente':divergent?'Deux versions à préserver':state?'Graine '+state.seed:raw!==null||backup!==null?'Illisible':'Libre');
      row.append(title);
      if(future){
        const detail=document.createElement('p');
        detail.textContent=j6ModelBlocked?'Mezzanine : attends les deux vrais modèles. Les deux copies restent intactes.':shuttersModelBlocked?'Mur à fenêtre II : attends le vrai modèle. Les deux copies restent intactes.':windowModelBlocked?'Mur à fenêtre I : attends le vrai modèle. Les deux copies restent intactes.':newerCarnetMessage;
        row.append(detail);
        if(j6ModelBlocked)row.append(button('Réessayer la mezzanine',retryJ6));
        if(shuttersModelBlocked)row.append(button('Réessayer le Mur à fenêtre II',()=>retryWindow('II')));
        if(windowModelBlocked)row.append(button('Réessayer le Mur à fenêtre I',()=>retryWindow('I')));
        continue;
      }
      if(divergent){
        const detail=document.createElement('p');
        detail.textContent=(candidates.every(c=>c.label.includes('graine '))?'Ces deux copies correspondent à des mondes différents.':'Ces deux versions ont des acquis différents.')+' Elles restent intactes : exporte-les ou copie-les dans des carnets libres pour jouer séparément.';
        row.append(detail);
        if(!hasFree){const note=document.createElement('p');note.textContent='Aucun carnet libre. Exporte d’abord les deux versions avant de libérer une autre place.';row.append(note);}
        const unchanged=()=>{try{const current=slotBytes(localStorage,saveKey(id));return current.raw===raw&&current.backup===backup;}catch{return false;}};
        for(const candidate of candidates){
          const detail=document.createElement('p');detail.textContent=candidate.label;row.append(detail);
          const actions=document.createElement('div'),which=candidate.source==='primary'?'principal':'secours';
          actions.append(button('Exporter '+which,()=>{
            if(!unchanged()){render('Ce carnet a changé. Vérifie ses deux versions.');return;}
            download(candidate.raw,'duskvarn-carnet-'+id+'-'+which);
          }));
          const copy=button('Copier '+which,async()=>{
            if(!unchanged()){render('Ce carnet a changé. Vérifie ses deux versions.');return;}
            const attempt=++importAttempt;
            const stillOpen=()=>canManage()&&dialog.open&&!fileButton.hidden&&attempt===importAttempt&&unchanged();
            // The import flow atomically claims an actually empty slot. It does not resume or
            // change this conflicted source; recheck source bytes after the async file read.
            const file=new File([candidate.raw],'duskvarn-carnet-'+id+'-'+which+'.json',{type:'application/json'});
            let result:CarnetImport|null;
            try{result=await importFile(file,stillOpen);}catch{if(stillOpen())render('Copie impossible. Les versions originales restent intactes.');return;}
            if(!stillOpen()){if(dialog.open&&attempt===importAttempt)render('Ce carnet a changé. Vérifie ses deux versions.');return;}
            if(!result)return;
            if('error' in result)render(result.error);
            else render('Version copiée dans le carnet '+result.id+'. Les deux versions originales restent intactes.');
          });
          copy.disabled=!hasFree;actions.append(copy);row.append(actions);
        }
        continue;
      }
      if(raw===null&&backup===null)continue;
      if(state){
        const detail=document.createElement('p');
        const count=state.buildings.length;
        detail.textContent='Jour '+(Math.floor(state.t/900)+1)+' à '+gameTime(state.t)+' · '+
          (session&&nomsExcursion(session)?.marker||(state.region==='shoal'?'Goulet noir':'Rivage'))+' · '+count+(count>1?' constructions':' construction');
        row.append(detail);
      }
      const actions=document.createElement('div');
      row.append(actions);
      if(state){const resumeButton=button('Reprendre',()=>{
        if(!resumeReady()){message.textContent='Attends le modèle du Naufragé ou retourne à l’accueil pour réessayer.';return;}
        const latest=readCarnet(id,withCloches,windowOptions()).state;
        if(!latest){render('Ce carnet a changé.');return;}
        dialog.close();
        resume(id,latest);
      });resumeButton.dataset.heroResume='true';resumeButton.disabled=!resumeReady();actions.append(resumeButton);}
      actions.append(button('Exporter',()=>{
        // Re-read both copies with the active reader. Never silently export an
        // earlier render or the newly replaced history under the old label.
        try{
          const latest=readCarnet(id,withCloches,windowOptions());
          if(latest.bytes.raw!==raw||latest.bytes.backup!==backup||latest.selectedRaw!==selectedRaw||latest.future||latest.divergent){
            render('Ce carnet a changé. Vérifie son contenu avant de l’exporter.');
            return;
          }
          download(latest.selectedRaw??latest.bytes.backup??latest.bytes.raw!,'duskvarn-carnet-'+id);
        }catch{message.textContent='Export impossible. Vérifie les autorisations de stockage.';}
      }));
      const erase=button('Supprimer',()=>{
        importAttempt++;
        fileButton.hidden=true;
        list.replaceChildren();
        message.textContent='Supprimer définitivement le carnet '+id+(state?' (graine '+state.seed+')':'')+' et sa copie de secours sur cet appareil ?';
        const cancel=button('Annuler',()=>{render('Aucun carnet supprimé.');list.querySelector('button')?.focus();});
        const confirm=button('Confirmer la suppression',()=>{
          try{
            const current=readCarnet(id).bytes;
            if(current.raw!==raw||current.backup!==backup){
              render('Le carnet a changé. Vérifie son contenu avant de le supprimer.');
              return;
            }
            const key=saveKey(id);
            localStorage.removeItem(key+'-backup');
            localStorage.removeItem(key);
          }catch{
            message.textContent='Suppression impossible. Vérifie les autorisations de stockage.';
            return;
          }
          dialog.close();
          removed(id);
        });
        confirm.className='delete-save';
        list.append(cancel,confirm);
        cancel.focus();
      });
      erase.className='delete-save';
      actions.append(erase);
    }
  }
  function open(full=false){
    if(!canManage())return;
    importAttempt++;
    try{render(full?'Les trois carnets sont occupés. Supprime un carnet pour libérer une place.':'Importe un fichier dans un carnet libre ou reprends une partie enregistrée.',full);}
    catch{message.textContent='Stockage local inaccessible.';}
    dialog.showModal();
  }
  input.addEventListener('change',async()=>{
    const file=input.files?.[0];input.value='';
    if(!file||!canManage())return;
    const attempt=++importAttempt;
    const stillOpen=()=>canManage()&&dialog.open&&!fileButton.hidden&&attempt===importAttempt;
    const result=await importFile(file,stillOpen);
    if(!result||!stillOpen())return;
    if('error' in result)message.textContent=result.error;
    else render('Partie importée dans le carnet '+result.id+'. Sélectionne Reprendre pour l’ouvrir.');
  });
  for(const event of ['fenetre-model-status','j6-lab-status'])dialog.addEventListener(event,()=>{if(dialog.open&&!fileButton.hidden)render('État du modèle actualisé ; les carnets restent intacts.');});
  manage.onclick=()=>open();
  document.getElementById('close-carnets')!.onclick=()=>{if(canManage())dialog.close();};
  return open;
}
/** Opt-in identified pair qualification. No storage, lock, owner or mutation.
 * Any non-null opaque value is preservation/recovery, never a free slot. */
export function readIdentifiedCarnetBytes(bytes:SlotBytes,entry:WindowEntry={},j6=false){
 const observed={raw:bytes.raw,backup:bytes.backup};
 const codec=j6&&entry.j6LiveLabCodec?{j6LiveLabCodec:true as const}:{};
 const entryCurrent=codec.j6LiveLabCodec===true?paidEntryWitness(entry):null;
 const parse=(raw:string|null)=>raw===null?null:parseIdentityEnvelope(raw,'ordinary');
 const first=parse(observed.raw),second=parse(observed.backup);
 const primary=first?.kind==='identified'?readIdentifiedClochesSession(observed.raw!,codec):null;
 const backup=second?.kind==='identified'?readIdentifiedClochesSession(observed.backup!,codec):null;
 const id=primary?identityOf(primary):null;
 const secondaryId=backup?identityOf(backup):null;
 const bare={raw:first?.kind==='identified'?first.payload:null,backup:second?.kind==='identified'?second.payload:null};
 const empty=observed.raw===null&&observed.backup===null;
 const invalid=!empty&&(!primary||!id||observed.backup!==null&&(!backup||!sameIdentity(id,secondaryId))||
  !!backup&&(primary.world.seed!==backup.world.seed||primary.world.t<backup.world.t));
 const paid=primary?.world.j6?.version===2||backup?.world.j6?.version===2;
 const qualified=entryCurrent&&!invalid&&paid&&primary&&(observed.backup===null||backup)
  ?readCarnetBytesCore(bare,true,entry,j6,{...bare,j6Codec:codec.j6LiveLabCodec===true,current:primary,...(backup?{secondary:backup}:{}),entryCurrent})
  :readCarnetBytes(bare,true,entry,j6);
 const preserve=invalid||qualified.future||qualified.divergent;
 const session=preserve?null:qualified.selectedRaw===bare.raw&&qualified.selectedRaw!==null?primary:qualified.selectedRaw!==null?backup:null;
 const selectedRaw=session===null?null:session===primary?observed.raw:observed.backup;
 const canRotate=(value:string)=>{
  // This call may occur long after the initial menu read. Never retain a
  // witness or a private decode from that earlier observation for rotation.
  const rotationEntry=codec.j6LiveLabCodec===true?paidEntryWitness(entry):null;
  if(preserve||!id||!primary||!qualified.canRotate(bare.raw!))return false;
  const parsed=parseIdentityEnvelope(value,'ordinary');if(parsed.kind!=='identified'||!sameIdentity(id,parsed.identity))return false;
  const decoded=readIdentifiedClochesSession(value,codec);
  if(!decoded||decoded.world.seed!==primary.world.seed||decoded.world.t<primary.world.t)return false;
  const nextBytes={raw:parsed.payload,backup:bare.raw};
  // Only the newly decoded proposed value is private to this rotation.
  // The earlier primary/backup may have escaped to the caller; the original
  // raw backup and final canRotate native read must still be freshly decoded.
  const next=rotationEntry&&decoded.world.j6?.version===2
   ?readCarnetBytesCore(nextBytes,true,entry,j6,{...nextBytes,j6Codec:codec.j6LiveLabCodec===true,current:decoded,entryCurrent:rotationEntry})
   :readCarnetBytes(nextBytes,true,entry,j6);
  return next.selectedRaw===parsed.payload&&next.canRotate(parsed.payload);
 };
 return {...qualified,bytes:observed,identity:session?identityOf(session):null,preserve,state:session?.world??null,session,selectedRaw,canRotate,
  candidates:qualified.candidates.map(c=>({...c,raw:(c.source==='primary'?observed.raw:observed.backup)!}))};
}

