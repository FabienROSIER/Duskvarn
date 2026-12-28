import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
const main=()=>readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
test('ordinary owner transfer stays confined to standard release or explicit LAB/candidate and preserves window and workshop paths',()=>{
 const s=main(); assert.match(s,/const alpineCandidateEnabled=import\.meta\.env\.PROD&&\(import\.meta\.env\.MODE==='alpine-candidate'\|\|import\.meta\.env\.MODE==='duskvarn-union-candidate'\);/);assert.match(s,/const alpineReleaseEnabled=import\.meta\.env\.PROD&&import\.meta\.env\.MODE==='production';/);assert.match(s,/mayFreeze:\(\)=>\(import\.meta\.env\.DEV\|\|alpineCandidateEnabled\|\|alpineReleaseEnabled\)&&started/,'only explicitly admitted build/DEV can freeze a source for transfer');
 assert.match(s,/windowPreserveRaw:string\|null=null;\s*function save\(visible=false,permit\?:symbol,borrowedAck\?:\(job:Promise<boolean>\)=>void,closeToken\?:symbol\)\{\s*if\(identifiedAdventureLab\)\{\s*if\(!identifiedCtx\|\|identifiedPageInvalid\|\|identifiedRecovery\|\|!identifiedOwnerLive\(\)\|\|identifiedClosing&&\(!closeToken\|\|closeToken!==identifiedCloseToken\)\|\|identifiedAlpineApp\?\.blocksOrdinary\(\)&&permit===undefined\|\|alpineTitleLock\)return false;\s*\}else if\(borrowedOrdinary\)\{if\(permit!==undefined\|\|!borrowedOrdinary\.active\(\)\)return false;\}else\{if\(alpineTitleLock\)return false;if\(!transferGate\.authorizeSave\(permit\)\)return false;\}/);
 assert.match(s,/windowEntryOptions,version=>version==='II'\?scene\.requestFenetreII\(true\):scene\.requestFenetre\(true\),\(\)=>!started&&!borrowedOrdinary&&!transferGate\.locked\(\)/);
 assert.match(s,/function ordinaryUiBlocked\(ignoreAlpineReservation=false\)\{\s*if\(identifiedAdventureLab\)return identifiedPageInvalid\|\|identifiedClosing\|\|identifiedRecovery\|\|identifiedTitleBusy\|\|alpineTitleLock\|\|!!identifiedCtx\?\.gate\.locked\(\)\|\|!ignoreAlpineReservation&&!!identifiedAlpineApp\?\.blocksOrdinary\(\)\|\|started&&!identifiedOwnerLive\(\);\s*return borrowedOrdinary\?!borrowedOrdinary\.active\(\):transferGate\.locked\(\)\|\|alpineTitleLock;\}/);assert.match(s,/function renderGhost\(inFrame=false\)\{\s*if\(ordinaryUiBlocked\(\)\|\|!scene\)return;/);
 for(const name of ['hero-model-status','axe-model-status','hero-upgrades-status','station-upgrades-status','ateliers-model-status','station-mounted-status','floor-bearing-status','floor-bearing-mounted-status','fenetre-model-status','fenetre-ii-model-status','canot-model-status','auvent-model-status'])assert.match(s,new RegExp("onOrdinaryAssetStatus\\('"+name+"'"));
 assert.match(s,/if\(borrowedOrdinary\)stepExpeditionSession\(borrowedOrdinary\.session,SIM_DT,helm,move,keys\.has\(\x27shift\x27\)\);\s*else if\(session\.excursion\|\|s\.nav\.mode===\x27sailing\x27\)stepClochesSession/);assert.doesNotMatch(s,/createExpeditionStaticStage|drawNativeMassif/);
});
test('resource regen from all shores remains global while LAB shared rules cannot authorize arbitrary gather',async()=>{
 assert.equal(typeof W.invalidateLocalSupply,'function');assert.equal('gatherResource' in W,false);
 const s=readFileSync(new URL('../src/world.ts',import.meta.url),'utf8');assert.match(s,/function stepRegrowth\(s:State\)\{\s*for\(const shore of \['home','shoal'\] as const\)for\(const n of nodesOn\(s,shore\)\)/);
 assert.match(s,/playerBlocksRegrowth\(s,shore,n\)\|\|buildingBlocksRegrowth\(s,shore,n\)/);assert.match(s,/return planSelectedResourceGather\(s,n\)/);
});
