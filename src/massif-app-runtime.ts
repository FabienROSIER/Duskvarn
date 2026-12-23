/** Explicit isolated LAB host facade. Never imported by normal app or renderer. */
import {makeMassifCampLabRepository,createMassifCampLabIndexedDriver,readMassifCampLabCopies} from './expedition-massif-store.ts';
import {handoffMassifOwner,resumeMassifOwner} from './expedition-massif-owner.ts';
import {nativeMassifPassage,presentationNativeMassif} from './expedition-massif.ts';
import {deriveMassifCampCopy} from './expedition-save.ts';
import {openMassifSelection} from './massif-app-selection.ts';
export function makeMassifRuntime(){return {repo:makeMassifCampLabRepository(createMassifCampLabIndexedDriver()),read:readMassifCampLabCopies,handoff:handoffMassifOwner,resume:resumeMassifOwner,passage:nativeMassifPassage,presentation:presentationNativeMassif,previewCopy:deriveMassifCampCopy,select:openMassifSelection};}
