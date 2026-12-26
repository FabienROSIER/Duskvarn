/** Explicit LAB-only isolated Massif pair: never writes the Dent source DB. */
import {readNativeMassifSave,readNativeMassifCampSave,deriveMassifCopy,deriveMassifCampCopy,readNativeMassifChantierSave,deriveMassifChantierCopy,saveExpedition} from './expedition-save.ts';
import {readDentLabCopies,readLabPair,makeLabPairRepository,createLabIndexedDriver,validPairId,samePairRecord,
 type PairPolicy,type ExpeditionAtomicDriver,type ExpeditionRecord} from './expedition-dent-store.ts';
export const MASSIF_LAB_DB='duskvarn-lab-native-massif-v11';
const policy:PairPolicy={
 domain:'duskvarn-massif-v11-pair-v1',format:'duskvarn-massif-pair.v1',origin:origin=>/^dent-[a-z0-9-]{1,72}$/.test(origin),
 stable(raw){const r=readNativeMassifSave(raw);if(r.kind!=='composite'||!r.session.massif)throw Error('Carnet Massif v11 requis.');return r.session;},
 forward(old,next){
  const a=old.cloches,b=next.cloches;
  return !!old.dent&&!!next.dent&&!!old.massif&&!!next.massif&&old.massif.profile===next.massif.profile&&
   (!old.dent.seen||next.dent.seen)&&(!old.massif.seen||next.massif.seen)&&(!old.activated||next.activated===true)&&
   a.world.seed===b.world.seed&&a.world.t<=b.world.t&&(!a.seen||!!b.seen)&&(!a.ferrage||!!b.ferrage)&&(!a.arpentage||!!b.arpentage);
 }
};
const campPolicy:PairPolicy={
 ...policy,domain:'duskvarn-massif-camp-v11-pair-v1',format:'duskvarn-massif-camp-pair.v1',
 stable(raw){const r=readNativeMassifCampSave(raw);if(r.kind!=='composite'||!r.session.massifCamp||!r.session.massif)throw Error('Carnet Massif Combe v11 requis.');return r.session;},
 forward(old,next){return !!old.massifCamp&&!!next.massifCamp&&(!old.massifCamp.nodes||!!next.massifCamp.nodes)&&
  (!old.massifCamp.roof||JSON.stringify(old.massifCamp.roof)===JSON.stringify(next.massifCamp.roof))&&
  (!old.massifCamp.fire||JSON.stringify(old.massifCamp.fire)===JSON.stringify(next.massifCamp.fire))&&policy.forward(old,next);}
};
const chantierPolicy:PairPolicy={
 ...campPolicy,domain:'duskvarn-massif-chantier-v11-pair-v1',format:'duskvarn-massif-chantier-pair.v1',
 stable(raw){const r=readNativeMassifChantierSave(raw);if(r.kind!=='composite'||!r.session.massifChantier)throw Error('Carnet Chantier v11 requis.');return r.session;},
 forward(old,next){return !!old.massifChantier&&!!next.massifChantier&&(old.massifChantier.phase!=='restaure'||next.massifChantier.phase==='restaure')&&campPolicy.forward(old,next);}
};
export const MASSIF_CHANTIER_LAB_DB='duskvarn-lab-native-massif-chantier-v11';
export const readMassifChantierLabCopies=(row:ExpeditionRecord)=>readLabPair(row,chantierPolicy);
export const createMassifChantierLabIndexedDriver=(factory?:IDBFactory)=>createLabIndexedDriver(MASSIF_CHANTIER_LAB_DB,factory);
const chantierRepositories=new WeakSet<object>();
export type MassifChantierLabRepository=ReturnType<typeof makeMassifChantierLabRepository>;
export const isMassifChantierLabRepository=(value:unknown):value is MassifChantierLabRepository=>!!value&&typeof value==='object'&&chantierRepositories.has(value);
export function makeMassifChantierLabRepository(driver:ExpeditionAtomicDriver){
 const repo=Object.freeze(makeRepository(driver,chantierPolicy,deriveMassifChantierCopy));chantierRepositories.add(repo);return repo;
}
export const MASSIF_CAMP_LAB_DB='duskvarn-lab-native-massif-camp-v11';
export const readMassifCampLabCopies=(row:ExpeditionRecord)=>readLabPair(row,campPolicy);
export const createMassifCampLabIndexedDriver=(factory?:IDBFactory)=>createLabIndexedDriver(MASSIF_CAMP_LAB_DB,factory);
export const makeMassifCampLabRepository=(driver:ExpeditionAtomicDriver)=>makeRepository(driver,campPolicy,deriveMassifCampCopy);
export const readMassifLabCopies=(row:ExpeditionRecord)=>readLabPair(row,policy);
export const createMassifLabIndexedDriver=(factory?:IDBFactory)=>createLabIndexedDriver(MASSIF_LAB_DB,factory);
export const makeMassifLabRepository=(driver:ExpeditionAtomicDriver)=>makeRepository(driver,policy,deriveMassifCopy);
function makeRepository(driver:ExpeditionAtomicDriver,policy:PairPolicy,derive:typeof deriveMassifCopy){
 const pairs=makeLabPairRepository(driver,policy),{create:_,...repository}=pairs;
 return {...repository,
  async deriveDent(id:string,mounted:ExpeditionRecord,sourceGet:(id:string)=>Promise<ExpeditionRecord|null>,explicit:boolean,current:()=>boolean){
   if(explicit!==true||!current()||!validPairId(id)||!validPairId(mounted.id))throw Error('Copie Massif explicite requise.');
   const expected=structuredClone(mounted),observed=await sourceGet(expected.id);
   if(!observed||!samePairRecord(expected,observed)||!current())throw Error('Source Dent modifiée.');
   if((await readDentLabCopies(expected)).kind!=='stable'||!current())throw Error('Paire Dent à préserver.');
   const candidate=derive(expected.primary,true);if(!candidate.ok)throw Error('Passe Massif indisponible.');
   // No cross-DB atomicity: consent binds the exact pair in both windows.
   // The second check occurs before the independent target transaction.
   // A later source change is independent; never rotate its originals.
   return pairs.create(id,'dent-'+expected.id,saveExpedition(candidate.session),current,async()=>{
    const now=await sourceGet(expected.id);return !!now&&samePairRecord(now,expected)&&current();
   });
  }
 };
}
