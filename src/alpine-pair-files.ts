/** File format discriminator only. Authentication, lineage and occupied-origin
 * refusal remain the real sealed repository's importCopy transaction. */
import type {ExpeditionRecord} from './expedition-dent-store.ts';
import {expeditionNeedsJ6} from './expedition-j6-codec.ts';
export type AlpinePairKind='dent'|'massif';
const formats={dent:'duskvarn-dent-pair.v1',massif:'duskvarn-massif-chantier-pair.v1'} as const;
export const MAX_ALPINE_PAIR_FILE=3_000_000;
export function inspectAlpinePairFile(raw:string){
 if(typeof raw!=='string'||raw.length>MAX_ALPINE_PAIR_FILE||new TextEncoder().encode(raw).length>MAX_ALPINE_PAIR_FILE)return null;
 try{const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||Object.keys(parsed).length!==2||!Object.hasOwn(parsed,'record'))return null;
  const kind:AlpinePairKind|undefined=parsed.format===formats.dent?'dent':parsed.format===formats.massif?'massif':undefined,record=parsed.record;if(!kind||!record||typeof record!=='object'||typeof record.primary!=='string'||typeof record.backup!=='string')return null;
  return {kind,needsJ6:expeditionNeedsJ6(record.primary)||expeditionNeedsJ6(record.backup)};
 }catch{return null;}
}
/** Export observed bytes for preservation even while a required pack is
 * unavailable. This is NOT a qualification or a reseal. Import still refuses
 * invalid bytes or an occupied ID/origin using the real repository. */
export const preserveAlpinePairFile=(kind:AlpinePairKind,row:ExpeditionRecord)=>JSON.stringify({format:formats[kind],record:row});
