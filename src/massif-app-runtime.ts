/** Explicit isolated LAB host facade. Never imported by normal app or renderer. */
import {makeMassifCampLabRepository,createMassifCampLabIndexedDriver,readMassifCampLabCopies,makeMassifChantierLabRepository,createMassifChantierLabIndexedDriver,readMassifChantierLabCopies} from './expedition-massif-store.ts';
import {handoffMassifOwner,resumeMassifOwner} from './expedition-massif-owner.ts';
import {nativeMassifPassage,presentationNativeMassif} from './expedition-massif.ts';
import {deriveMassifCampCopy,deriveMassifChantierCopy} from './expedition-save.ts';
import {openMassifSelection} from './massif-app-selection.ts';
export function makeMassifRuntime(chantier=false){
 return {repo:chantier?makeMassifChantierLabRepository(createMassifChantierLabIndexedDriver()):makeMassifCampLabRepository(createMassifCampLabIndexedDriver()),read:chantier?readMassifChantierLabCopies:readMassifCampLabCopies,handoff:(...a:Parameters<typeof handoffMassifOwner>)=>handoffMassifOwner(a[0],a[1],a[2],a[3],chantier),resume:(...a:Parameters<typeof resumeMassifOwner>)=>resumeMassifOwner(a[0],a[1],a[2],a[3],a[4],a[5],chantier),passage:nativeMassifPassage,presentation:presentationNativeMassif,previewCopy:chantier?deriveMassifChantierCopy:deriveMassifCampCopy,select:openMassifSelection};
}
