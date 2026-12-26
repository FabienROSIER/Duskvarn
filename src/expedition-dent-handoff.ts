import {expeditionCodecFor} from './expedition-j6-codec.ts';
/** LAB-only handoff protocol. No scheduler, UI, model implementation or app import. */
import {type SlotBytes} from './carnet-ecriture.ts';
import {saveKey} from './carnets-accueil.ts';
import {type ExpeditionSession} from './expedition-session.ts';
import {type ExpeditionAppMount} from './expedition-app-mount.ts';
import {saveExpedition} from './expedition-save.ts';
import {nativeDentPassage} from './expedition-dent.ts';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionRecord} from './expedition-dent-store.ts';
type Legacy={kind:'legacy';session:ExpeditionSession;origin:string;source:Pick<Storage,'getItem'>;
 observed:SlotBytes;selected:'primary'|'backup';/** Release the already paused old owner, never rotate its source. */leave:()=>Promise<boolean>};
type Moulin={kind:'moulin';mount:ExpeditionAppMount;sourceGet:(id:string)=>Promise<ExpeditionRecord|null>};
type Options={id:string;explicit:boolean;/** Selection ticket must remain valid across leave. */current:()=>boolean;
 /** Caller holds exclusive paused ownership until it installs the returned owner or abandons. */locked:()=>boolean;
 /** Real renderer/model gate supplied by the isolated caller; no fallback success. */ensureModels:()=>Promise<boolean>};
type Outcome={kind:'refused'|'created'}|{kind:'ready';row:ExpeditionRecord;session:ExpeditionSession};
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
/**
 * The caller releases the old scheduler before it may mount the returned session.
 * No target session is returned when an async step invalidates the selection, including after commit.
 * This cannot make transactions across independent DBs atomic: the result is a consented copy only.
 */
export async function handoffDent(source:Legacy|Moulin,repo:ReturnType<typeof makeDentLabRepository>,options:Options):Promise<Outcome>{
 let committed=false;
 const failure=():Outcome=>({kind:committed?'created':'refused'});
 try{
  const id=options.id,kind=source.kind;
  const session=source.kind==='legacy'?source.session:source.mount.session;
  const selection=source.kind==='legacy'?{origin:source.origin,selected:source.selected,source:source.source,leave:source.leave}:null;
  const moulin=source.kind==='moulin'?{mount:source.mount,sourceGet:source.sourceGet}:null;
  const pair=source.kind==='legacy'?{...source.observed}:null;
  const mounted=source.kind==='moulin'?source.mount.acknowledged():null;
  const raw=source.kind==='legacy'?(source.selected==='primary'?pair!.raw:pair!.backup):mounted!.primary;
  const oldExact=()=>source.kind==='legacy'?source.source.getItem(saveKey(source.origin))===pair!.raw&&
   source.source.getItem(saveKey(source.origin)+'-backup')===pair!.backup:
   !source.mount.conflict()&&equal(source.mount.acknowledged(),mounted);
  const selected=()=>options.explicit===true&&options.id===id&&source.kind===kind&&
   (source.kind==='legacy'?source.session===session&&source.origin===selection!.origin&&source.selected===selection!.selected&&source.source===selection!.source&&source.leave===selection!.leave:
    source.mount===moulin!.mount&&source.sourceGet===moulin!.sourceGet);
  const still=()=>selected()&&options.current()&&options.locked()&&raw!==null&&oldExact()&&nativeDentPassage(session)&&saveExpedition(session)===raw;
  if(options.explicit!==true||!still()||await options.ensureModels()!==true||!still())return failure();
  // Repository compares complete source and target snapshots under its own transaction guard.
  const row=source.kind==='legacy'?await repo.deriveLegacy(options.id,source.origin,source.source,pair!,source.selected,true,still):
   await repo.deriveMoulin(options.id,mounted!,source.sourceGet,true,still);
  committed=true;
  if(!still())return failure();
  const checked=await readDentLabCopies(row,expeditionCodecFor(session));
  if(checked.kind!=='stable'||!still()||!equal(await repo.get(row.id),checked.sealed)||!still())return failure();
  // Only the existing owner may acknowledge leave. It must stay paused until final owner installation.
  const left=source.kind==='legacy'?await source.leave():await source.mount.leave();
  if(left!==true||!still())return failure();
  if(source.kind==='moulin'&&!equal(await source.sourceGet(mounted!.id),mounted))return failure();
  if(!still()||!equal(await repo.get(row.id),checked.sealed)||!still())return failure();
  return {kind:'ready',row:checked.sealed,session:checked.session};
 }catch{return failure();}
}
