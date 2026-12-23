import './dent-app-hud.css';
/** Lazy, isolated Dent LAB services. Ordinary builds do not import this module. */
import {makeDentLabRepository,createDentLabIndexedDriver,readDentLabCopies} from './expedition-dent-store.ts';
import {handoffDentOwner,resumeDentOwner} from './expedition-dent-owner.ts';
import {nativeDentPassage,presentationNativeDent} from './expedition-dent.ts';
import {openDentSelection} from './dent-app-selection.ts';
import {dentIsland} from './dent-terrain.ts';
import {dentGouletPontonBlocked} from './dent-render-guard.ts';
export function makeDentRuntime(){return {repo:makeDentLabRepository(createDentLabIndexedDriver()),read:readDentLabCopies,handoff:handoffDentOwner,resume:resumeDentOwner,passage:nativeDentPassage,presentation:presentationNativeDent,select:openDentSelection,island:dentIsland,pontonBlocked:dentGouletPontonBlocked};}
