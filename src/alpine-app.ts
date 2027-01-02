import {materialQuantity} from './resource-gather.ts';
import {alpineJournal,alpinePreparation} from './alpine-journal.ts';
import {renderAlpineChart} from './alpine-chart.ts';
import {prepareMassifOrdinaryBorrow} from './alpine-borrow-preparation.ts';
import {download,type WindowEntry} from './carnets-accueil.ts';
import {inspectAlpinePairFile,preserveAlpinePairFile,MAX_ALPINE_PAIR_FILE} from './alpine-pair-files.ts';
import {legacyExpeditionCodec,expeditionCodecOptions,expeditionNeedsJ6,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
/** Explicit Alpine LAB interface on the existing native owner and renderer.
 * This module owns no RAF, no simulated position and no ordinary save writer. */
import {createCanonicalNativeDentAdmission,createCanonicalDentResume} from './expedition-dent-admission.ts';
import {createDentLabIndexedDriver,makeDentLabRepository,readDentLabCopies,type ExpeditionRecord} from './expedition-dent-store.ts';
import {createMassifChantierLabIndexedDriver,makeMassifChantierLabRepository,readMassifChantierLabCopies} from './expedition-massif-store.ts';
import {createMassifTargetAdoption,type MassifCampQuote} from './expedition-massif-adoption.ts';
import type {createCanonicalTransferLock} from './canonical-transfer-lock.ts';
import type {CanonicalAlpineHost,CanonicalOrdinaryHearthQuote} from './canonical-alpine-host.ts';
import type {OrdinaryCompositeLease} from './expedition-ordinary-borrow.ts';
import type {ClochesSession} from './cloches-session.ts';
import {expeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {canonicalAlpineProjection} from './canonical-alpine-host.ts';
import {ordinaryJournalSnapshot,ordinaryFieldRecipes,ordinaryFieldRecipeIds,type OrdinaryFieldCommand,type OrdinaryFieldRecipeId} from './alpine-ordinary-actions.ts';
import {presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {nativeDentPassage,presentationNativeDent,nativeDentDockTarget} from './expedition-dent.ts';
import {nativeMassifPassage,nativeMassifDockTarget,presentationNativeMassif} from './expedition-massif.ts';
import {massifFieldControls} from './massif-app-camp.ts';
import {previewNativeChantierRepair,previewNativeCombe,nativeCombeResourceHint,type CampKind} from './expedition-massif-camp.ts';
import {previewNativeChantierCape} from './expedition-massif-craft.ts';
import {stock} from './world.ts';
import {detailFixationCaisson,type OuvrageCite} from './cite.ts';
type Gate=ReturnType<typeof createCanonicalTransferLock>;
type DentAdmission=ReturnType<typeof createCanonicalNativeDentAdmission>;
type DentalOwner=NonNullable<ReturnType<DentAdmission['current']>>;
type DentRuntime=NonNullable<ReturnType<DentalOwner['activateRuntime']>>;
type MassifController=ReturnType<typeof createMassifTargetAdoption>;
type MassifOwner=NonNullable<ReturnType<MassifController['current']>>;
type MountainView={mode():string|null;select(want:boolean,side?:-1|1):boolean;snapshot():{mode:string;cameraId:string;halfY:number;width:number;height:number;body:{inside:boolean;height:number}|null}|null};
type Ports={publicRelease?:boolean;ordinaryEntryOptions?():WindowEntry;codec?:ExpeditionCodecProvider;j6Status?():string|undefined;requestJ6?():Promise<boolean>;borrowEnabled?:boolean;mountOrdinary?(lease:OrdinaryCompositeLease):boolean;borrowed?():OrdinaryCompositeLease|null;borrowedRouteAvailable?():boolean;detachBorrowedForRoute?(lease:OrdinaryCompositeLease):Promise<ExpeditionRecord|null>;mountain():MountainView|null;gate:Gate;host():Promise<CanonicalAlpineHost|null>;ordinary():ClochesSession|null;title():boolean;beginTitleLock():boolean;endTitleLock():void;viewAngle():number;turn(delta:number):void;zoom(delta:number):void};
const css=`
#alpine-entry,#alpine-resume{position:fixed;z-index:110;left:8px;top:8px;max-width:min(360px,calc(100vw - 16px));background:#182429ee;color:#f5ead6;border:1px solid #e2b875;border-radius:10px;padding:8px}
#alpine-entry{top:auto;bottom:104px}
#alpine-resume button,#alpine-entry button,#alpine-overlay button{min-height:44px;min-width:44px;color:#f5ead6;background:#26383a;border:1px solid #9fa58d;border-radius:8px;padding:5px 9px;font:inherit;pointer-events:auto}
#alpine-overlay button:disabled,#alpine-resume button:disabled{opacity:1;background:#344448;color:#e2d7bd;border-style:dashed;cursor:not-allowed}
#alpine-overlay{position:fixed;inset:0;z-index:120;pointer-events:none;color:#f8ecd5;font:1rem/1.35 'Source Sans 3',sans-serif}
#alpine-overlay[hidden],#alpine-entry[hidden],#alpine-resume[hidden]{display:none}
#alpine-overlay .alpine-reticle{position:fixed;width:22px;height:22px;border:2px solid #90e7a5;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2px #172326a0;pointer-events:none}
#alpine-overlay .alpine-reticle[data-valid=false]{border-color:#ff867f}
#alpine-overlay .alpine-reticle[hidden]{display:none}
#alpine-overlay .alpine-readout{position:absolute;top:8px;left:8px;max-width:calc(100% - 16px);background:#172326e8;padding:8px 11px;border-radius:9px;white-space:pre-line}
#alpine-overlay .alpine-commands{position:absolute;right:8px;bottom:8px;max-width:min(236px,55vw);display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;pointer-events:auto}
#alpine-overlay .alpine-move{position:absolute;left:8px;bottom:8px;display:grid;grid-template-columns:repeat(3,44px);gap:3px;pointer-events:auto;touch-action:none}
#alpine-overlay .alpine-stick{width:84px;height:84px;border-radius:50%;border:1px solid #ecc27d;background:radial-gradient(circle,#17324496 55%,#102839b0 56%);position:relative;touch-action:none;grid-column:1/-1}
#alpine-overlay .alpine-knob{position:absolute;pointer-events:none;left:50%;top:50%;width:32px;height:32px;margin:-16px;border-radius:50%;background:#aebcaf;border:2px solid #ecc27d}
#alpine-overlay .alpine-move[data-touch-mode=stick]>span{display:none}
#alpine-overlay .alpine-move [hidden]{display:none!important}
#alpine-overlay .alpine-move button{touch-action:none;user-select:none;padding:0}
#alpine-overlay .alpine-cameras{position:absolute;right:8px;top:max(calc(110px + env(safe-area-inset-top)),var(--alpine-readout-bottom,110px));display:flex;gap:4px}
@media (orientation:landscape) and (max-height:600px){
 #alpine-overlay .alpine-cameras{right:8px;display:grid;grid-template-columns:repeat(2,44px)}
 #alpine-overlay .alpine-cameras button{padding:4px}
 #alpine-overlay .alpine-commands{right:108px;max-width:min(236px,40vw)}
}
#alpine-overlay.camp-aiming .alpine-move{display:none}
#alpine-overlay.crafting .alpine-move,#alpine-overlay.crafting .alpine-commands,#alpine-overlay.crafting .alpine-cameras{display:none}
#alpine-overlay .alpine-craft{position:absolute;z-index:2;inset:max(108px,var(--alpine-readout-bottom,110px)) 8px 8px;max-width:440px;margin:auto;background:#182429f5;border:1px solid #e2b875;border-radius:10px;padding:8px;overflow:auto;pointer-events:auto;overscroll-behavior:contain;touch-action:pan-y}
#alpine-overlay .alpine-craft[hidden]{display:none}
#alpine-overlay .alpine-craft header{display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0;background:#182429;padding:3px 0;z-index:1}
#alpine-overlay .alpine-recipe{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;padding:6px 0;border-top:1px solid #667873}
#alpine-overlay .alpine-recipe small{display:block;color:#e4c793;line-height:1.2}
#alpine-overlay .alpine-chart{display:block;width:100%;max-height:230px;background:#d9c7a2;border-radius:6px;margin:6px 0;color:#233b3d}
#alpine-overlay .alpine-chart text{font:7px Source Sans 3,sans-serif;fill:#22363a}
#alpine-overlay .alpine-journal-copy{white-space:pre-line;padding:8px 0;}
#alpine-overlay .alpine-craft:has(.alpine-chart-sheet){inset:8px;max-width:520px;}
#alpine-overlay .alpine-chart-sheet{min-width:0;}
#alpine-overlay .alpine-chart-heading,#alpine-overlay .alpine-chart-selection{margin:4px 0 8px;font-size:1rem;line-height:1.35;}
#alpine-overlay .alpine-chart-readable{max-height:250px;overflow:hidden;-webkit-text-size-adjust:none;text-size-adjust:none;}
#alpine-overlay .alpine-chart-readable text{font:700 12px/1 Source Sans 3,sans-serif;fill:#182b2c;-webkit-text-size-adjust:none;text-size-adjust:none;}
#alpine-overlay .alpine-chart-readable .alpine-chart-inscription{font-size:14px;}
#alpine-overlay .alpine-chart-badge{fill:#f5e7c6;stroke:#354d48;stroke-width:1.5;}
#alpine-overlay [data-selected=true] .alpine-chart-badge{stroke:#162e32;stroke-width:3;stroke-dasharray:3 1;}
#alpine-overlay .alpine-chart-player{fill:#a74e37;stroke:#fff4d2;stroke-width:1.6;}
#alpine-overlay .alpine-chart-you{fill:#fff4d2;stroke:#502b26;stroke-width:.6;}
#alpine-overlay .alpine-chart-north,#alpine-overlay .alpine-chart-anchor{fill:#344c49;}
#alpine-overlay .alpine-chart-leader{fill:none;stroke:#425d56;stroke-width:1.2;}
#alpine-overlay .alpine-chart-legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;}
#alpine-overlay .alpine-chart-legend button{display:flex;align-items:center;text-align:left;gap:6px;min-width:0;min-height:44px;font-size:1rem;overflow-wrap:anywhere;}
#alpine-overlay .alpine-chart-legend button small{display:block;font-size:.857142857rem;color:#f1d8ad;}
#alpine-overlay .alpine-chart-legend button[aria-pressed=true]{outline:2px dashed #f6d79e;outline-offset:-4px;}
#alpine-overlay .alpine-chart-legend button:focus-visible{outline:3px solid #fff4d2;outline-offset:-3px;}
#alpine-overlay .alpine-chart-legend-badge{display:grid;place-items:center;flex:0 0 24px;height:24px;border-radius:50%;background:#f5e7c6;color:#203b38;font-weight:700;}
/* Sur un écran paysage assez large, le repère choisi reste visible pendant
 * que la légende défile. Le récit reste lisible dans sa propre zone, sans
 * faire défiler la carte ni masquer le bouton Fermer. Les carnets ordinaires
 * à plusieurs cartes et la disposition portrait gardent leur flux initial. */
@media (orientation:landscape) and (min-width:640px) and (min-height:360px) and (max-height:600px){
 #alpine-overlay .alpine-craft:has(> div > .alpine-chart-sheet:only-child):not([hidden]){display:grid;max-width:780px;grid-template-columns:minmax(300px,42%) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) min(74px,20dvh);grid-template-areas:"head head" "heading detail" "chart legend" "chart notes";gap:4px 10px;overflow:hidden}
 #alpine-overlay .alpine-craft:has(> div > .alpine-chart-sheet:only-child)>header{grid-area:head;position:static}
 #alpine-overlay .alpine-craft>div:has(>.alpine-chart-sheet:only-child),#alpine-overlay .alpine-chart-sheet:only-child{display:contents}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-chart-heading{grid-area:heading;margin:0;align-self:start}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-chart-selection{grid-area:detail;margin:0;align-self:start;overflow-wrap:anywhere}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-chart-readable{grid-area:chart;min-height:0;height:100%;margin:0;align-self:start}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-chart-legend{grid-area:legend;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;align-content:start;padding:2px}
 #alpine-overlay .alpine-craft:has(>div>.alpine-chart-sheet:only-child)>.alpine-journal-copy{grid-area:notes;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;margin:0;padding:4px 2px 0;border-top:1px solid #667873}
 #alpine-overlay .alpine-craft:has(>div>.alpine-chart-sheet:only-child):not(:has(.alpine-chart-legend))>.alpine-journal-copy{grid-row:3/5;border-top:0}
}



/* Narrow portrait: the entire command stack previously extended upward
 * across the status and camera controls. Keep the two columns distinct.
 * Enlarged text uses the same bounded, native-scroll regions. */
@media (orientation:portrait) and (max-width:360px), (orientation:portrait) and (max-width:480px) and (max-height:560px){
 #alpine-overlay .alpine-readout{max-height:34dvh;overflow:auto;pointer-events:auto;overscroll-behavior:contain;touch-action:pan-y;overflow-wrap:anywhere}
 #alpine-overlay .alpine-cameras{right:8px;top:var(--alpine-readout-bottom,110px);display:grid;grid-template-columns:repeat(4,44px)}
 #alpine-overlay .alpine-cameras button{padding:4px}
 #alpine-overlay .alpine-commands{top:calc(var(--alpine-readout-bottom,110px) + 48px);bottom:8px;right:8px;max-width:calc(100vw - 162px);overflow:auto;align-content:start;overscroll-behavior:contain;touch-action:pan-y;scroll-padding:4px}
 #alpine-overlay .alpine-commands button{max-width:100%;overflow-wrap:anywhere;flex-shrink:0}
 #alpine-overlay .alpine-commands button:disabled{pointer-events:none}
}
/* Short landscape needs the same separate bounded columns even at the
 * default text size: at 568×320 the natural command stack touched status. */
@media (orientation:landscape) and (max-width:639px) and (max-height:600px){
 #alpine-overlay .alpine-readout{max-width:calc(100vw - min(236px,40vw) - 124px);max-height:calc(100dvh - 112px);overflow:auto;pointer-events:auto;overscroll-behavior:contain;touch-action:pan-y;overflow-wrap:anywhere}
 #alpine-overlay .alpine-cameras{top:8px}
 #alpine-overlay .alpine-commands{top:8px;bottom:8px;overflow:auto;align-content:start;overscroll-behavior:contain;touch-action:pan-y;scroll-padding:4px}
 #alpine-overlay .alpine-commands button{max-width:100%;overflow-wrap:anywhere;flex-shrink:0}
 #alpine-overlay .alpine-commands button:disabled{pointer-events:none}
}
@container dusk-screen (width > calc(100vw + 16px - 1rem)){
 #alpine-overlay .alpine-readout{overflow:auto;pointer-events:auto;overscroll-behavior:contain;touch-action:pan-y;overflow-wrap:anywhere}
 #alpine-overlay .alpine-commands{overflow:auto;align-content:start;overscroll-behavior:contain;touch-action:pan-y;scroll-padding:4px}
 #alpine-overlay .alpine-commands button{max-width:100%;overflow-wrap:anywhere;flex-shrink:0}
 #alpine-overlay .alpine-commands button:disabled{pointer-events:none}
 #alpine-overlay .alpine-craft,#alpine-overlay .alpine-craft:has(.alpine-chart-sheet),#alpine-overlay .alpine-craft:has(>div>.alpine-chart-sheet:only-child):not([hidden]){inset:8px;max-width:520px;display:block;overflow:auto}
 #alpine-overlay .alpine-craft[hidden]{display:none}
 #alpine-overlay .alpine-craft header{flex-wrap:wrap}
 #alpine-overlay .alpine-craft:has(>div>.alpine-chart-sheet:only-child)>header{position:sticky}
 #alpine-overlay .alpine-craft>div:has(>.alpine-chart-sheet:only-child),#alpine-overlay .alpine-chart-sheet:only-child{display:block}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-chart-readable{height:auto;max-height:250px}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-chart-legend{grid-template-columns:1fr;overflow:visible}
 #alpine-overlay .alpine-chart-sheet:only-child .alpine-journal-copy{overflow:visible}
 #alpine-overlay .alpine-chart-legend button{overflow-wrap:anywhere}
}
@media (orientation:portrait){
 @container dusk-screen (width > calc(100vw + 16px - 1rem)){
  #alpine-overlay .alpine-readout{max-height:34dvh}
  #alpine-overlay .alpine-cameras{right:8px;top:var(--alpine-readout-bottom,110px);display:grid;grid-template-columns:repeat(4,44px)}
  #alpine-overlay .alpine-cameras button{padding:4px}
  #alpine-overlay .alpine-commands{top:calc(var(--alpine-readout-bottom,110px) + 54px);bottom:8px;right:8px;max-width:calc(100vw - 162px)}
 }
}
@media (orientation:landscape) and (max-height:600px){
 @container dusk-screen (width > calc(100vw + 16px - 1rem)){
  #alpine-overlay .alpine-readout{max-width:calc(100vw - min(236px,40vw) - 124px);max-height:calc(100dvh - 112px)}
  #alpine-overlay .alpine-cameras{top:8px}
  #alpine-overlay .alpine-commands{top:8px;bottom:8px}
 }
}

#alpine-resume{max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;}
#alpine-resume .alpine-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px}
#alpine-resume .alpine-row span{flex-basis:100%}
#alpine-resume .alpine-row .legacy-carnet-detail{flex-basis:100%;min-width:0;overflow-wrap:anywhere}
#alpine-resume .alpine-row .legacy-carnet-detail summary,#alpine-resume .copy-source-detail summary{box-sizing:border-box;min-height:44px;min-width:44px;align-content:center;cursor:pointer}
#alpine-resume .legacy-carnet-detail summary:focus-visible,#alpine-resume .copy-source-detail summary:focus-visible{outline:2px solid #f6d79e;outline-offset:-2px}
#alpine-resume input[type=file]{max-width:100%;margin:6px 0;}
#alpine-file-status{white-space:pre-line;margin:5px 0;color:#e4c793}
body.alpine-active #intro,body.alpine-active #hud,body.alpine-active .cameras,body.alpine-active .voyage-bar,body.alpine-active .messages,body.alpine-active #tools,body.alpine-active #joystick,body.alpine-active #build-panel,body.alpine-active #survey-panel,body.alpine-active #pause-panel{display:none!important}
`;
/** Existing qualified row state only, not a new reader, destination or permission. */
export function legacyAlpineRowText(kind:'dent'|'massif',id:string,revision:number,linked:boolean,stable:boolean,playable:boolean){
 const title=kind==='dent'?'Dent Blanche':'Massif';
 return {label:title+' · '+(linked?'Suite au Massif':!stable?'À préserver':playable?'Prêt à reprendre':'Reprise indisponible'),
  detail:title+' · '+id+' · '+(linked?'suite au Massif':stable?'rév. '+revision:'à préserver')};
}
const make=(tag:string,id?:string)=>{const e=document.createElement(tag);if(id)e.id=id;return e;};
function button(label:string,action:string){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.alpineAction=action;return b;}
// Only dedicated enabled overlay command buttons may retain the browser's
// native tap/keyboard click synthesis. The capture gate still stops propagation.
const nativeCommands=new Set(['act','massif','dent','pass-chenal','pass-large','repair','cape','save','pause','touch-preference','quit','abandon','recovery-export','cam-left','cam-right','cam-in','cam-out','mountain-view','camp-roof','camp-fire','camp-place','camp-cancel','camp-rotate','field-craft','field-close','field-strike','field-hearth','field-hearth-place','field-hearth-cancel','field-hearth-rotate','field-journal','field-journal-close','field-cite-confirm','field-cite-cancel',...ordinaryFieldRecipeIds.map(id=>'field-recipe-'+id)]);
export function alpineNativeCommandDefault(event:{type:string;key?:string;repeat?:boolean},action:string|undefined){
 if(!action||!nativeCommands.has(action))return false;
 if(['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup'].includes(event.type))return true;
 return ['keydown','keyup'].includes(event.type)&&!event.repeat&&(event.key==='Enter'||event.key===' ');
}
// Permit native scrolling only within an actually overflowing HUD region.
// Capture still prevents events reaching ordinary game input.
// A visible alpine overlay is not a game-wide keyboard trap. Tab only
// moves browser focus; the capture gate still consumes all game input.
export function alpineTabDefault(event:Event,overlay:HTMLElement){
 return !overlay.hidden&&event instanceof KeyboardEvent&&event.key==='Tab'&&!event.altKey&&!event.ctrlKey&&!event.metaKey;
}
export function alpineHudScrollDefault(event:Event,overlay:HTMLElement){
 if(overlay.hidden||!(event.target instanceof Element)||!['touchmove','pointermove','wheel','touchstart','touchend','pointerdown','pointerup'].includes(event.type))return false;
 const region=event.target.closest<HTMLElement>('.alpine-readout,.alpine-commands');
 return !!region&&overlay.contains(region)&&region.scrollHeight>region.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(region).overflowY);
}
// The confirmation panel covers the regular commands. If a guarded suspension
// has to preserve the preview, its own cancel control must allow resumption.
export function alpineCiteControls(paused:boolean,busy:boolean){return {cancelLabel:paused?'Reprendre':'Revenir au chantier',cancelDisabled:busy,confirmDisabled:busy||paused,cancelAction:paused?'resume' as const:'cancel' as const};}
export function createAlpineShell(ports:{publicRelease?:boolean;borrowEnabled?:boolean}){
 const style=make('style');style.textContent=css;document.head.append(style);
 const entry=make('section','alpine-entry'),entryButton=button(ports.publicRelease?'Vers la Dent Blanche':'Vers la Dent Blanche · expédition LAB','enter-dent');entry.append(entryButton);entry.hidden=true;
 const resume=make('section','alpine-resume'),resumeTitle=make('strong'),rows=make('div','alpine-resume-rows'),refresh=button('Actualiser les carnets alpins','refresh');resumeTitle.textContent=ports.publicRelease?'Expéditions alpines':'Expéditions alpines · LAB';const retryJ6=button('Réessayer les modèles Mezzanine','retry-j6');retryJ6.hidden=true;const filePanel=make('section','alpine-file-panel'),fileInput=document.createElement('input'),fileConfirm=button('Importer ce carnet alpin','import-pair'),fileStatus=make('p','alpine-file-status');fileInput.type='file';fileInput.id='alpine-import-pair';fileInput.accept='application/json,.json';fileInput.setAttribute('aria-label','Fichier de carnet alpin');fileConfirm.disabled=true;fileStatus.setAttribute('role','status');filePanel.append(fileInput,fileConfirm,fileStatus);filePanel.hidden=!ports.borrowEnabled;const fold=button('Carnets alpins','toggle-resume');fold.hidden=!ports.publicRelease;fold.setAttribute('aria-controls','alpine-resume-rows alpine-file-panel');resume.append(fold,resumeTitle,rows,refresh,retryJ6,filePanel);resume.hidden=true;function reflectPanel(panelExpanded:boolean,j6RetryOwed:boolean){fold.hidden=!ports.publicRelease;fold.textContent=panelExpanded?'Réduire les carnets alpins':'Carnets alpins';fold.setAttribute('aria-expanded',String(panelExpanded));resumeTitle.hidden=rows.hidden=refresh.hidden=!panelExpanded;retryJ6.hidden=!panelExpanded||!j6RetryOwed;filePanel.hidden=!panelExpanded||!ports.borrowEnabled;}reflectPanel(!ports.publicRelease,false);
 const overlay=make('section','alpine-overlay');overlay.hidden=true;overlay.setAttribute('aria-label','Contrôles de l’expédition alpine');
 const readout=make('div');readout.className='alpine-readout';readout.setAttribute('role','status');const move=make('div');move.className='alpine-move';
 for(const [text,action] of [['',''],['▲','up'],['',''],['◀','left'],['▼','down'],['▶','right']]){if(!action){move.append(make('span'));continue;}const b=button(text,action);b.setAttribute('aria-label',action==='up'?'Avancer':action==='down'?'Reculer':action==='left'?'Gauche':'Droite');move.append(b);}
 const cameras=make('div');cameras.className='alpine-cameras';for(const [text,action] of [['↶','cam-left'],['↷','cam-right'],['+','cam-in'],['−','cam-out']])cameras.append(button(text!,action!));
 const commands=make('div');commands.className='alpine-commands';const act=button('Agir','act'),goMassif=button('Vers le Massif','massif'),goDent=button('Passe vers Dent Blanche','dent'),passChenal=button('Choisir le chenal','pass-chenal'),passLarge=button('Choisir le large','pass-large'),repair=button('Réparer · 3 bois','repair'),cape=button('Cape · 2 cordes + 2 fibres','cape'),save=button('Sauver','save'),pause=button('Pause','pause'),quit=button('Sauver et quitter','quit'),mountain=button('Vue montagne','mountain-view'),campRoof=button('Construire toit','camp-roof'),campFire=button('Construire foyer','camp-fire'),campPlace=button('Poser ici','camp-place'),campCancel=button('Annuler le camp','camp-cancel'),campRotate=button('Pivoter','camp-rotate');
 const fieldJournal=button('Carnet','field-journal'),fieldCraft=button('Fabriquer','field-craft'),fieldStrike=button('Frapper','field-strike'),fieldHearth=button('Construire foyer','field-hearth'),hearthPlace=button('Poser ici','field-hearth-place'),hearthCancel=button('Annuler le foyer','field-hearth-cancel'),hearthRotate=button('Pivoter','field-hearth-rotate');
 commands.append(act,goMassif,goDent,passChenal,passLarge,repair,cape,mountain,campRoof,campFire,campPlace,campRotate,campCancel,fieldStrike,fieldCraft,fieldHearth,fieldJournal,hearthPlace,hearthCancel,hearthRotate,save,pause,quit);
 const craftPanel=make('section');craftPanel.className='alpine-craft';craftPanel.hidden=true;craftPanel.setAttribute('aria-label','Fabrication ordinaire');const craftHeader=make('header'),craftHeading=make('strong'),craftClose=button('Fermer','field-close');craftHeading.textContent='Fabrication · Sur le rivage';craftHeader.append(craftHeading,craftClose);craftPanel.append(craftHeader);
 const fieldRecipes=new Map<OrdinaryFieldRecipeId,{name:HTMLElement;details:HTMLElement;action:HTMLButtonElement}>();for(const id of ordinaryFieldRecipeIds){const card=make('div');card.className='alpine-recipe';const title=make('span'),name=make('strong'),details=make('small'),action=button('Fabriquer','field-recipe-'+id);title.append(name,details);card.append(title,action);craftPanel.append(card);fieldRecipes.set(id,{name,details,action});}
 const citePanel=make('section');citePanel.className='alpine-craft';citePanel.hidden=true;citePanel.setAttribute('aria-label','Confirmation de la Cité');const citeHeader=make('header'),citeTitle=make('strong'),citeCancel=button('Revenir au chantier','field-cite-cancel'),citeDetail=make('p'),citeFix=button('Fixer le caisson','field-cite-confirm');citeTitle.textContent='Fixer le caisson ?';citeHeader.append(citeTitle);citePanel.append(citeHeader,citeDetail,citeFix,citeCancel);
 const journalPanel=make('section');journalPanel.className='alpine-craft';journalPanel.hidden=true;journalPanel.setAttribute('aria-label','Carnet ordinaire');const journalHeader=make('header'),journalHeading=make('strong'),journalClose=button('Fermer','field-journal-close'),journalCopy=make('div'),journalMaps=make('div');journalCopy.className='alpine-journal-copy';journalHeading.textContent='Carnet · Exploration';journalHeader.append(journalHeading,journalClose);journalPanel.append(journalHeader,journalCopy,journalMaps);
 const reticle=make('div');reticle.className='alpine-reticle';reticle.hidden=true;reticle.setAttribute('aria-hidden','true');
 overlay.append(readout,move,cameras,commands,reticle,craftPanel,journalPanel,citePanel);document.body.append(entry,resume,overlay);
 const resizeReadout=new ResizeObserver(()=>{overlay.style.setProperty('--alpine-readout-bottom',String(readout.offsetTop+readout.offsetHeight+8)+'px');});resizeReadout.observe(readout);
 return Object.freeze({entry,entryButton,resume,resumeTitle,rows,refresh,retryJ6,filePanel,fileInput,fileConfirm,fileStatus,fold,overlay,readout,move,cameras,commands,act,goMassif,goDent,passChenal,passLarge,repair,cape,save,pause,quit,mountain,campRoof,campFire,campPlace,campCancel,campRotate,fieldJournal,fieldCraft,fieldStrike,fieldHearth,hearthPlace,hearthCancel,hearthRotate,craftPanel,craftClose,fieldRecipes,citePanel,citeCancel,citeDetail,citeFix,journalPanel,journalClose,journalCopy,journalMaps,reticle,reflectPanel,dispose(){resizeReadout.disconnect();style.remove();entry.remove();resume.remove();overlay.remove();}});
}
// A journal is a paused view. Reset on opening, preserve its exact DOM and
// button identities during RAF/viewport redraws. No gameplay state is read by selection.
const journalViews=new WeakMap<HTMLElement,{session:ExpeditionSession;chart:ReturnType<typeof renderAlpineChart>|null}>();
export function resetAlpineJournal(maps:HTMLElement){if(journalViews.delete(maps))maps.replaceChildren();}
export function alpineJournalSelection(maps:HTMLElement,b:HTMLButtonElement|null|undefined){const chart=journalViews.get(maps)?.chart;return !!b&&b.dataset.alpineAction==='field-journal-select'&&maps.contains(b)&&!!chart?.has(b);}
export function selectAlpineJournalMark(maps:HTMLElement,b:HTMLButtonElement|null|undefined){return alpineJournalSelection(maps,b)&&!!journalViews.get(maps)?.chart?.select(b!);}
export function drawAlpineJournal(s:ExpeditionSession,journalCopy:HTMLElement,journalMaps:HTMLElement){
  if(journalViews.get(journalMaps)?.session===s)return;
  const data=ordinaryJournalSnapshot(s),alpine=alpineJournal(s);if(!data&&!alpine)return;
  journalCopy.textContent=data?data.objective+'\n'+data.context+'\n'+(data.atlas?.explorationHint??'')+'\n'+alpinePreparation(s):alpine!.copy;
  const ns='http://www.w3.org/2000/svg',svg=(name:string,attrs:Record<string,string>)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
  function map(viewBox:string,label:string,coasts:string[],contours:string[],marks:readonly {id:string;x:number;y:number;label:string}[],routes:readonly {path:string;alt:boolean}[]=[],extended=false,crossings:readonly string[]=[]){
   const e=svg('svg',{viewBox,role:'img','aria-label':label,class:'alpine-chart'});
   for(const d of coasts)e.append(svg('path',{d,fill:'#b1ac7f',stroke:'#69745e','stroke-width':'.8',...(extended?{'fill-rule':'evenodd'}:{})}));
   for(const d of contours)e.append(svg('path',{d,fill:'none',stroke:'#8c9275','stroke-width':'.4'}));
   for(const r of routes)e.append(svg('path',{d:r.path,fill:'none',stroke:r.alt?'#87918a':'#476a68','stroke-width':r.alt?'1':'1.4','stroke-dasharray':r.alt?'2 3':'none'}));
   for(const d of crossings)e.append(svg('path',{d,fill:'none',stroke:'#e8c68a','stroke-width':'2.8','data-crossing':'goulet'}));
   for(const m of marks){const x=String(m.x),y=String(m.y),marker=svg('circle',{cx:x,cy:y,r:m.id==='joueur'?'2.6':'1.6',fill:m.id==='joueur'?'#9c4a34':'#526455'}),text=svg('text',{x:String(m.x+3),y:String(m.y-2)});text.textContent=m.label;e.append(marker,text);}
   return e;
  }
  const charts:Element[]=[];const chart=alpine?renderAlpineChart(alpine):null;if(chart)charts.push(chart.root);
  if(data?.local){const l=data.local as typeof data.local&{frame?:{left:number;top:number;width:number;height:number};extendedCoast?:string;extendedContours?:string[];crossings?:string[]},f=l.frame;charts.push(map(f?`${f.left} ${f.top} ${f.width} ${f.height}`:'0 0 200 180','Carte locale · repères connus',[l.extendedCoast||l.coast],(l.extendedCoast?l.extendedContours??[]:l.contours),l.marks,[],!!l.extendedCoast,l.crossings??[]));}
  if(data?.atlas){const a=data.atlas;charts.push(map(`${a.left??0} 0 ${a.width} ${a.height}`,'Carte de l’archipel',[...a.coasts.map(c=>c.path),a.reef],[],a.marks,[{path:a.route.path,alt:false},{path:a.alternative.path,alt:true}]));}
  journalMaps.replaceChildren(...charts);journalViews.set(journalMaps,{session:s,chart});
 }
export function alpineReadout(s:ExpeditionSession,notice:string,v=canonicalAlpineProjection(s),ordinary=presentationNativeAlpineOrdinary(s),resourceHint=!ordinary&&!v?.atSea&&!v?.action?nativeCombeResourceHint(s):''){
 if(!v)return notice;const w=s.cloches.world,zone=ordinary?(w.region==='shoal'?'Goulet noir':'Premier Rivage'):s.massif?.trip?'Massif enneigé':'Dent Blanche',a=stock(w);
 const target=Math.round(Math.hypot(v.player.x-v.target.x,v.player.z-v.target.z));
 // Même taux que le pas thermique du Massif : pas de prédiction en mer, ni de
 // hausse/baisse fictive lorsque la chaleur est déjà à sa borne.
 const rate='thermalRate' in v?v.thermalRate:null,thermal=rate===null?'':rate>0&&w.player.temp<100?' ↑':rate<0&&w.player.temp>0?' ↓':' =';
 const exposure='thermalRate' in v&&rate!==null?v.exposure:null;
 const shelter=!exposure?'':'fire' in exposure&&exposure.fire?' · Au feu':exposure.covered?' · À couvert':exposure.leeward?' · Sous le vent':'';
 return zone+(v.atSea?' · Mer':' · À pied')+shelter+'\nVie '+Math.round(w.player.hp)+' · Chaleur '+Math.round(w.player.temp)+thermal+' · Souffle '+Math.round(w.player.stamina)+'\nBois '+w.bag.bois+' · Pierre '+w.bag.pierre+' · Fibres '+w.bag.fibre+' · Cordes '+a.corde+(a.cape?' · Cape équipée':'')+('slowDock' in v&&v.slowDock?'\nRalentis pour accoster':'\nMouillage : '+target+' m')+(nativeMassifPassage(s)&&alpinePreparation(s)?'\nCape facultative : 2 cordes + 2 fibres.':'')+(resourceHint?'\n'+resourceHint:'')+(notice?'\n'+notice:'');
}
export function alpineMovement(keys:ReadonlySet<string>,pointers:ReadonlyMap<number,string>,angle:number,touch={x:0,z:0}){
 const direction=(names:string[],action:string)=>names.some(k=>keys.has(k))||[...pointers.values()].includes(action)?1:0;
 const cap=(n:number)=>Math.max(-1,Math.min(1,n));
 const x=cap(direction(['d','arrowright'],'right')-direction(['a','q','arrowleft'],'left')+touch.x),z=cap(direction(['s','arrowdown'],'down')-direction(['w','z','arrowup'],'up')+touch.z);
 const sin=Math.sin(angle),cos=Math.cos(angle);
 return {dir:{x:x*cos+z*sin,z:z*cos-x*sin},helm:{steer:-x,throttle:-z},sprint:keys.has('shift')};
}
export {button as alpineButton};
export function createAlpineApp(ports:Ports){
 const shell=createAlpineShell(ports),{entry,entryButton,resume,resumeTitle,rows,refresh,retryJ6,filePanel,fileInput,fileConfirm,fileStatus,fold,overlay,readout,move,cameras,commands,act,goMassif,goDent,passChenal,passLarge,repair,cape,save,pause,quit,mountain,campRoof,campFire,campPlace,campCancel,campRotate,fieldJournal,fieldCraft,fieldStrike,fieldHearth,hearthPlace,hearthCancel,hearthRotate,craftPanel,craftClose,fieldRecipes,citePanel,citeCancel,citeDetail,citeFix,journalPanel,journalClose,journalCopy,journalMaps,reticle}=shell;
 let panelExpanded=!ports.publicRelease,panelTouched=false,j6RetryOwed=false;function reflectPanel(){shell.reflectPanel(panelExpanded,j6RetryOwed);}reflectPanel();
 const codec=ports.codec??legacyExpeditionCodec;const dentRepo=makeDentLabRepository(createDentLabIndexedDriver(),codec),massifRepo=makeMassifChantierLabRepository(createMassifChantierLabIndexedDriver(),codec);
 let pendingFile:{raw:string;type:NonNullable<ReturnType<typeof inspectAlpinePairFile>>}|null=null,fileReadEpoch=0;
 let host:CanonicalAlpineHost|null=null,dent:DentRuntime|null=null,massif:MassifOwner|null=null,controller:MassifController|null=null,busy=false,paused=false,notice='',selectedRows:{kind:'dent'|'massif';row:ExpeditionRecord}[]=[],lastOrdinary=0,refreshing=false,refreshQueued=false,crafting=false,journalOpen=false,citeConfirm:OuvrageCite|null=null;
 const keys=new Set<string>(),pointers=new Map<number,string>();
 let hearthMode=false,hearthDraft:CanonicalOrdinaryHearthQuote|null=null,hearthAngle=0;
 let campMode:CampKind|null=null,campDraft:MassifCampQuote|null=null,campAngle=0,campPress:{id:number;x:number;y:number}|null=null;
 function clearControls(){keys.clear();pointers.clear();}
 function session(){return massif?.session??dent?.session;}
 function active(){return !!session();}
 function runtime(){return massif?.runtime??dent;}
 function displayActive(){crafting=false;journalOpen=false;citeConfirm=null;clearHearth();clearCamp();delete overlay.dataset.mountainReadout;entry.hidden=resume.hidden=true;overlay.hidden=false;document.body.classList.add('alpine-active');clearControls();}
 function showNotice(text:string){notice=text;refreshHud();}
 function showRecovery(text:string){dent=null;massif=null;paused=true;displayActive();showNotice(text);quit.textContent='Retour au titre';}
 function drawJournal(s:ExpeditionSession){drawAlpineJournal(s,journalCopy,journalMaps);}
 function refreshHud(){
  const s=session(),v=s&&canonicalAlpineProjection(s),ordinary=s&&presentationNativeAlpineOrdinary(s),w=s?.cloches.world,ready=!!runtime()?.actionReady()&&!busy&&!paused;
  const field=s&&massif?massifFieldControls(s,ready):null;
  const summary=s&&v&&w?alpineReadout(s,notice,v,ordinary,ready&&field&&!ordinary&&!v.atSea&&!v.action?nativeCombeResourceHint(s,field.resource?.id??null):''):notice;
  if(readout.textContent!==summary)readout.textContent=summary;
  const ordinaryFoot=!!ordinary&&!ordinary.atSea;
  if(!ordinaryFoot)crafting=false;if(!s)journalOpen=false;
  fieldJournal.hidden=!s;fieldJournal.disabled=!ready;journalPanel.hidden=!journalOpen;journalClose.disabled=busy;
  fieldCraft.hidden=fieldStrike.hidden=fieldHearth.hidden=!ordinaryFoot;fieldCraft.disabled=fieldHearth.disabled=!ready;fieldStrike.disabled=!ready||!!w?.fight||(w?.player.stamina??0)<12;
  if(!ordinaryFoot||w?.chantierCite?.confirmation!==citeConfirm)citeConfirm=null;citePanel.hidden=!citeConfirm;const citeControls=alpineCiteControls(paused,busy);citeFix.disabled=citeControls.confirmDisabled;citeCancel.disabled=citeControls.cancelDisabled;citeCancel.textContent=citeControls.cancelLabel;if(citeConfirm)citeDetail.textContent=detailFixationCaisson(citeConfirm);
  overlay.classList.toggle('crafting',crafting||journalOpen||!!citeConfirm);craftPanel.hidden=!crafting;craftClose.disabled=busy;
  if(crafting&&s){for(const recipe of ordinaryFieldRecipes(s)){const item=fieldRecipes.get(recipe.id)!;item.name.textContent=recipe.name;
   item.details.textContent=recipe.parts.map(p=>p.key+' '+p.have+'/'+p.need).join(' · ')+(recipe.why?' · '+recipe.why:'');item.action.disabled=!ready||!!recipe.why;
   item.action.textContent=recipe.id==='meal'?'Manger':recipe.id==='soup'?'Boire':recipe.id==='bandage'?'Soigner':'Fabriquer';item.action.setAttribute('aria-label',item.action.textContent+' '+recipe.name);
  }}
  const action=field?.action;
  act.hidden=!s;act.textContent=action==='gather'?'Récolter '+(field?.resource?.kind==='bois'?'bois':field?.resource?.kind==='pierre'?'pierre':'fibres'):v?.atSea?'Accoster':'Embarquer';
  if(ordinary)act.textContent=ordinary.atSea?'Accoster':ordinary.foot?.label??'Agir';
  if(s&&nativeDentDockTarget(s)==='goulet')act.textContent='Accoster au Goulet';
  act.disabled=!ready||!v||!(action==='gather'||v.action);
  goDent.hidden=!ordinary||!s||!nativeDentPassage(s);goDent.disabled=!ready;
  const near=!!ordinary&&!ordinary.atSea&&ordinary.voyage.action==='embark';passChenal.hidden=passLarge.hidden=!near;passChenal.disabled=!ready||w?.passage==='chenal';passLarge.disabled=!ready||w?.passage==='large';
  goMassif.hidden=!s||!nativeMassifPassage(s);goMassif.disabled=!ready;
  const rq=s?.massif?.trip&&s.massifChantier?previewNativeChantierRepair(s):null,cq=s?.massif?.trip&&s.massifChantier?previewNativeChantierCape(s):null;
  repair.hidden=!rq||s?.massifChantier?.phase==='restaure';repair.disabled=!ready||!rq?.ok;
  cape.hidden=!cq||!!w?.atelier?.cape;cape.disabled=!ready||!cq?.ok;
  repair.textContent='Réparer · 3 bois'+(rq&&!rq.ok&&!repair.hidden?' · '+rq.why:'');
  cape.textContent='Cape · 2 cordes + 2 fibres'+(cq&&!cq.ok&&!cape.hidden?' · '+cq.why:'');
  const wide=ports.mountain()?.mode();mountain.hidden=!s?.massif?.trip||!!v?.atSea||!wide;mountain.disabled=!ready;const mountainLabel=wide==='overview'?'Vue rapprochée':'Vue montagne';if(mountain.textContent!==mountainLabel)mountain.textContent=mountainLabel;mountain.setAttribute('aria-pressed',String(wide==='overview'));
  save.disabled=!runtime()||busy||!runtime()?.actionReady();pause.textContent=paused?'Reprendre':'Pause';pause.disabled=busy||!active();quit.disabled=busy;
  const canCamp=!!massif&&!!s?.massif?.trip&&!v?.atSea&&!!s?.massifCamp?.nodes;
  campRoof.hidden=!canCamp||!!s?.massifCamp?.roof||!!campMode;campFire.hidden=!canCamp||!!s?.massifCamp?.fire||!!campMode;campRoof.disabled=campFire.disabled=!ready;
  campPlace.hidden=campCancel.hidden=!campMode;campRotate.hidden=campMode!=='toit';campPlace.disabled=!campDraft||!ready;campCancel.disabled=campRotate.disabled=busy;
  hearthPlace.hidden=hearthCancel.hidden=hearthRotate.hidden=!hearthMode;hearthPlace.disabled=!hearthDraft||!ready;hearthCancel.disabled=hearthRotate.disabled=busy;
  overlay.classList.toggle('camp-aiming',!!campMode||hearthMode);
  save.hidden=pause.hidden=quit.hidden=!!campMode;
  if(campMode){for(const b of [act,goMassif,goDent,passChenal,passLarge,repair,cape,mountain,fieldJournal,save,pause,quit]){b.hidden=true;b.disabled=true;}}
  if(hearthMode){for(const b of [act,goMassif,goDent,passChenal,passLarge,repair,cape,mountain,fieldCraft,fieldStrike,fieldHearth,fieldJournal,campRoof,campFire,save,pause,quit]){b.hidden=true;b.disabled=true;}}
  for(const b of move.querySelectorAll<HTMLButtonElement>('button'))b.disabled=busy||paused||!active()||!!campMode||hearthMode;
 }
 async function refreshRows(){
  if(refreshing){refreshQueued=true;return;}refreshing=true;try{
   selectedRows=[];const children:HTMLElement[]=[],[dentRows,massifRows]=await Promise.all([dentRepo.list(),massifRepo.list()]);
   const needsJ6=!!pendingFile?.type.needsJ6||[...dentRows,...massifRows].some(r=>expeditionNeedsJ6(r.primary)||expeditionNeedsJ6(r.backup));if(needsJ6&&!expeditionCodecOptions(codec).j6LiveLabCodec&&ports.j6Status?.()==='waiting')await ports.requestJ6?.();j6RetryOwed=needsJ6&&!expeditionCodecOptions(codec).j6LiveLabCodec&&ports.j6Status?.()!=='disabled';if(ports.publicRelease&&!panelTouched)panelExpanded=dentRows.length+massifRows.length>0||!!pendingFile;reflectPanel();
   for(const [kind,records] of [['dent',dentRows],['massif',massifRows]] as const)for(const row of records){
    const check=kind==='dent'?await readDentLabCopies(row,codec):await readMassifChantierLabCopies(row,codec),linked=kind==='dent'&&massifRows.some(r=>r.origin==='dent-'+row.id);
    const line=make('div');line.className='alpine-row';const label=make('span');
    const b=button('Reprendre','resume-'+selectedRows.length);b.disabled=linked||check.kind!=='stable'||!canonicalAlpineProjection(check.session)||!!check.session.cloches.excursion&&!ports.borrowEnabled;const index=selectedRows.length;selectedRows.push({kind,row});
    const text=legacyAlpineRowText(kind,row.id,row.revision,linked,check.kind==='stable',!b.disabled),detail=document.createElement('details'),summary=make('summary');label.textContent=text.label;detail.className='legacy-carnet-detail';summary.textContent='Détails du carnet';detail.append(summary,document.createTextNode(text.detail));line.append(label,detail,b);if(ports.borrowEnabled)line.append(button(check.kind==='stable'?'Exporter':'Exporter les octets à préserver','export-pair-'+index));children.push(line);
   }
   if(!children.length){const p=make('p');p.textContent='Aucun carnet alpin enregistré.';children.push(p);}rows.replaceChildren(...children);
  }catch{rows.textContent='Carnets alpins indisponibles.';}finally{refreshing=false;if(refreshQueued){refreshQueued=false;void refreshRows();}}
 }
 function fileNotice(text:string){fileStatus.textContent=text;}
 fileInput.addEventListener('change',async()=>{if(busy||!ports.title())return;const epoch=++fileReadEpoch,selected=fileInput.files?.[0];pendingFile=null;fileConfirm.disabled=true;if(!selected||selected.size>MAX_ALPINE_PAIR_FILE){fileNotice('Choisis un fichier alpin de moins de 3 Mo.');return;}
  try{const raw=await selected.text();if(epoch!==fileReadEpoch||busy||!ports.title())return;const type=inspectAlpinePairFile(raw);if(!type){fileNotice('Format de carnet alpin non reconnu · aucun fichier écrit.');return;}pendingFile={raw,type};fileConfirm.disabled=false;fileNotice('Fichier sélectionné · confirme pour importer la paire dans les carnets alpins.');void refreshRows();}catch{fileNotice('Fichier illisible · aucun carnet écrit.');}
 });
 async function importPair(){const selected=pendingFile;if(!ports.borrowEnabled||busy||active()||!ports.title()||!selected||!ports.beginTitleLock())return;
  busy=true;fileInput.disabled=fileConfirm.disabled=true;
  try{
   if(selected.type.needsJ6&&!expeditionCodecOptions(codec).j6LiveLabCodec){if(ports.j6Status?.()==='waiting')await ports.requestJ6?.();if(!expeditionCodecOptions(codec).j6LiveLabCodec){fileNotice('Mezzanine indisponible · fichier conservé, réessaie les modèles puis confirme à nouveau.');return;}}
   const repo=selected.type.kind==='dent'?dentRepo:massifRepo;await repo.importCopy(selected.raw,true);fileNotice('Carnet alpin importé. Les anciens emplacements restent intacts.');pendingFile=null;fileInput.value='';
  }catch(error){fileNotice('Import refusé · '+(error instanceof Error?error.message:'Paire incohérente ou modèles indisponibles.')+' Aucun carnet existant écrasé.');}
  finally{busy=false;ports.endTitleLock();fileInput.disabled=false;fileConfirm.disabled=!pendingFile;await refreshRows();}
 }
 async function exportPair(index:number){const selected=selectedRows[index];if(!ports.borrowEnabled||busy||!ports.title()||!selected)return;const repo=selected.kind==='dent'?dentRepo:massifRepo;try{const raw=await repo.exportCopy(selected.row);if(ports.title())download(raw,'duskvarn-carnet-alpin-'+selected.row.id);}catch{if(ports.title()){try{download(preserveAlpinePairFile(selected.kind,selected.row),'duskvarn-a-preserver-'+selected.row.id);fileNotice('Deux copies exportées à préserver · leur jouabilité n’est pas validée.');}catch{fileNotice('Octets non exportables · le carnet reste intact.');}}}}
 function ordinaryFrame(){
  const lease=ports.borrowed?.();if(lease){resume.hidden=true;entry.hidden=busy||!lease.active()||!ports.borrowedRouteAvailable?.()||!nativeDentPassage(lease.session);entryButton.textContent='Reprendre la passe Dent Blanche';return;}
  if(active()||busy||ports.gate.locked())return;
  const now=performance.now();if(now-lastOrdinary<200)return;lastOrdinary=now;
  const ordinary=ports.ordinary();entry.hidden=!ordinary||!nativeDentPassage(expeditionSession(ordinary));resume.hidden=!ports.title();
 }
 async function reenterBorrowed(lease:OrdinaryCompositeLease){
  if(busy||active()||!ports.detachBorrowedForRoute||!ports.borrowedRouteAvailable?.()||!nativeDentPassage(lease.session))return;
  busy=true;entryButton.disabled=true;let released=false;let owner:ReturnType<ReturnType<typeof createCanonicalDentResume>['current']>=null;
  try{
   const row=await ports.detachBorrowedForRoute(lease);if(!row){entryButton.textContent='Sauvegarde non confirmée · Réessayer';return;}released=true;
   host=await ports.host();if(!host)throw Error('Rendu indisponible');
   if(lease.kind==='dent'){
    if((await massifRepo.list()).some(r=>r.origin==='dent-'+row.id))throw Error('Suite Massif');
    const direct=createCanonicalDentResume(dentRepo,host,{codec});owner=await direct.open(row,true);const rt=owner?.activateRuntime();
    if(!rt||!host.draw(rt,0)||(await massifRepo.list()).some(r=>r.origin==='dent-'+row.id))throw Error('Dent à préserver');
    dent=rt;massif=null;paused=false;displayActive();busy=false;await dentCommand('travel');
   }else{if(!await adopt(row))throw Error('Massif à préserver');busy=false;await command('travel');}
  }catch{if(owner)await owner.abandon(true);controller?.close();controller=null;if(released)showRecovery('Carnet sauvé · Reprends-le au titre.');}
  finally{busy=false;entryButton.disabled=false;if(released)refreshHud();}
 }
 async function enterDent(){
  if(busy||active()||!ports.ordinary()||!nativeDentPassage(expeditionSession(ports.ordinary()!)))return;
  busy=true;entryButton.disabled=true;notice='Préparation de la Dent Blanche…';
  try{
   const current=ports.gate.host.current();host=await ports.host();const observed=ports.gate.host.current();if(!current||!host||!observed||observed.epoch!==current.epoch||observed.session!==current.session||observed.slotId!==current.slotId)return;
   if((await dentRepo.list()).some(r=>r.origin==='legacy-'+current.slotId)){entryButton.textContent='Dent déjà sauvegardée · reprends au titre';return;}
   const admission=createCanonicalNativeDentAdmission(ports.gate,dentRepo,host,{codec,ordinaryEntryOptions:ports.ordinaryEntryOptions}),offer=admission.offer();if(!offer){showNotice('Passe nord indisponible.');return;}
   const result=await offer.confirm(true,'dent-'+current.slotId);
   if(result.kind!=='installed'){if(ports.gate.locked())showRecovery('Copie Dent à préserver. Reviens au titre pour la retrouver.');else entryButton.textContent='Passe indisponible · Réessayer';return;}
   const rt=result.owner.activateRuntime();if(!rt||!host.draw(rt,0)){showRecovery('Rendu Dent indisponible. Carnet conservé.');return;}
   dent=rt;paused=false;displayActive();notice='';
  }catch{if(ports.gate.locked())showRecovery('Expédition à préserver.');else entryButton.textContent='Passe indisponible · Réessayer';}
  finally{busy=false;entryButton.disabled=false;refreshHud();}
 }
 async function adopt(row:ExpeditionRecord){
  if(!host)return false;controller=createMassifTargetAdoption(massifRepo,host,{codec});
  const owner=await controller.open(row,true);if(!owner||!host.draw(owner.runtime,0)||!controller.activate(owner,true)){controller.close();controller=null;return false;}
  massif=owner;dent=null;paused=false;displayActive();return true;
 }
 async function resumeRow(index:number){
  const selected=selectedRows[index];if(busy||active()||!selected||!ports.title()||!ports.beginTitleLock())return;
  busy=true;let dentOwner:ReturnType<ReturnType<typeof createCanonicalDentResume>['current']>=null;
  try{
   host=await ports.host();if(!host)throw Error('Rendu indisponible');
   if(selected.kind==='dent'){
    if((await massifRepo.list()).some(r=>r.origin==='dent-'+selected.row.id))throw Error('Suite au Massif');
    const direct=createCanonicalDentResume(dentRepo,host,{codec});dentOwner=await direct.open(selected.row,true);if(!dentOwner)throw Error('Carnet Dent à préserver');
    const rt=dentOwner.activateRuntime();if(!rt||!host.draw(rt,0)||(await massifRepo.list()).some(r=>r.origin==='dent-'+selected.row.id))throw Error('Carnet Dent à préserver');
    dent=rt;massif=null;paused=false;displayActive();
   }else if(!await adopt(selected.row))throw Error('Carnet Massif à préserver');
   notice='Carnet alpin repris.';
  }catch{if(dentOwner)await dentOwner.abandon(true);controller?.close();controller=null;ports.endTitleLock();await refreshRows();}
  finally{busy=false;refreshHud();}
 }
 async function enterMassif(){
  const rt=dent;if(busy||!rt||!host||!nativeMassifPassage(rt.session))return;
  busy=true;clearControls();
  try{
   if(!await rt.save()){showNotice('Sauvegarde Dent refusée.');return;}
   await Promise.resolve();
   if(!host.draw(rt,0)){showNotice('Rendu à rétablir.');return;}
   const result=await rt.handoffMassif(massifRepo,'massif-'+rt.session.cloches.world.seed,true);
   if(result.status==='refused'){showNotice('Passe Massif indisponible.');return;}
   if(result.status!=='ready'||!result.row){showRecovery('Carnet alpin à vérifier depuis le titre.');return;}
   dent=null;if(!await adopt(result.row)){showRecovery('Carnet Massif sauvegardé. Reprends-le au titre.');return;}notice='Tu prends la passe alpine.';
  }catch{showRecovery('Copie alpine à préserver. Reprends depuis le titre.');}
  finally{busy=false;refreshHud();}
 }
 async function dentCommand(kind:'travel'|'act'|'chenal'|'large'){
  const rt=dent;if(busy||!rt||!host)return;
  busy=true;clearControls();
  try{
   const result=await rt.ordinaryTransition(kind,true);
   if(result.status==='refused-no-write'){showNotice(result.why??'Action refusée · carnet inchangé.');return;}
   if(result.status!=='committed-unmounted'||!result.row){showRecovery('Carnet Dent à vérifier depuis le titre.');return;}
   dent=null;if((await massifRepo.list()).some(r=>r.origin==='dent-'+result.row!.id)){showRecovery('Suite Massif disponible · reprends-la au titre.');return;}
   const direct=createCanonicalDentResume(dentRepo,host,{codec}),owner=await direct.open(result.row,true),next=owner?.activateRuntime();
   if(!next||!host.draw(next,0)||(await massifRepo.list()).some(r=>r.origin==='dent-'+result.row!.id)){if(owner)await owner.abandon(true);showRecovery('Carnet Dent sauvegardé. Reprends-le au titre.');return;}
   dent=next;massif=null;paused=false;displayActive();notice=result.why??'Passage enregistré.';
  }catch{showRecovery('Carnet Dent à vérifier depuis le titre.');}
  finally{busy=false;refreshHud();}
 }
 async function command(kind:'repair'|'cape'|'travel'|'arrival'|'ordinaryAct'|'ordinaryPassage',passage?:'chenal'|'large'){
  const owner=massif,c=controller;if(busy||!owner||!c||!host)return;
  busy=true;clearControls();
  try{
   const result=kind==='ordinaryPassage'&&passage?await c.ordinaryPassage(owner,true,passage):kind==='ordinaryPassage'?{status:'refused-no-write' as const}:kind==='arrival'?await c.enableCombe(owner,true):await c[kind](owner,true);
   if(result.status==='refused-no-write'){showNotice(kind==='arrival'?'Carnet préservé · Sauver et quitter puis reprendre pour rétablir la Combe.':'why'in result&&result.why?result.why:'Action refusée · aucun matériau prélevé.');return;}
   if(result.status!=='committed-owner-awaiting-frame'||!result.owner){showRecovery('Carnet enregistré ou à vérifier. Reprends-le depuis le titre.');return;}
   massif=result.owner;
   if(!host.draw(massif.runtime,0)||!c.activate(massif,true)){c.close();showRecovery('Carnet sauvegardé. Rendu indisponible.');return;}
   notice=kind==='repair'?'Refuge réparé.':kind==='cape'?'Cape fabriquée et équipée.':result.why??'Passage alpin enregistré.';
  }catch{showRecovery('Carnet alpin à vérifier.');}finally{busy=false;refreshHud();}
 }
  async function fieldNow(command:OrdinaryFieldCommand){
  const rt=runtime(),s=session();if(busy||paused||!rt||!s||!host||!rt.actionReady()||!presentationNativeAlpineOrdinary(s))return;
  busy=true;clearControls();
  try{
   const result=dent?dent.ordinaryField(command):massif&&controller?controller.ordinaryField(massif,command):null;
   if(!result){showNotice('Geste ordinaire indisponible.');return;}
   if(result.applied){
    if(!host.draw(rt,0)){showNotice('Geste local · rendu à rétablir avant sauvegarde.');return;}
    const saved=dent?await dent.save():!!massif&&!!controller&&await controller.save(massif);
    if(!saved){showNotice(result.why+' · sauvegarde à réessayer.');return;}
    if(!host.draw(rt,0)){showNotice('Carnet sauvegardé · rendu à rétablir.');return;}
   }
   if(result.confirmation)citeConfirm=result.confirmation;else if(result.applied&&(command.kind==='cite-confirm'||command.kind==='cite-cancel'))citeConfirm=null;
   showNotice(result.why);
  }catch{showNotice('Carnet alpin à vérifier.');}
  finally{busy=false;if(paused)cancelSuspendedCite();refreshHud();}
 }
 function actNow(){
  if(busy||paused)return;
  if(dent&&dent.actionReady()){const s=dent.session;if(nativeDentDockTarget(s)==='goulet'){void dentCommand('travel');return;}const ordinary=presentationNativeAlpineOrdinary(s);if(ordinary){if(ordinary.foot?.kind==='gather')void fieldNow({kind:'gather'});else if(ordinary.foot?.kind==='cite-caisson')void fieldNow({kind:'cite-caisson'});else void dentCommand('act');return;}const r=dent.interact();showNotice(r.why);if(r.ok)host?.draw(dent,0);return;}
  if(!massif||!controller||!massif.runtime.actionReady())return;
  const s=massif.session,field=massifFieldControls(s,true);
  if(s.massif?.trip&&nativeMassifDockTarget(s)!==null||!s.massif?.trip&&nativeMassifPassage(s)||nativeDentDockTarget(s)==='goulet'){void command('travel');return;}
  const ordinary=presentationNativeAlpineOrdinary(s);if(ordinary){if(ordinary.foot?.kind==='gather')void fieldNow({kind:'gather'});else if(ordinary.foot?.kind==='cite-caisson')void fieldNow({kind:'cite-caisson'});else void command('ordinaryAct');return;}
  const ok=field.action==='gather'?controller.gather(massif,field.resource?.id):controller.interact(massif);
  if(ok){host?.draw(massif.runtime,0);showNotice(field.action==='gather'?'Ressource récoltée.':'Action effectuée.');}else showNotice('Action hors de portée.');
 }
 async function saveNow(exit=false){
  if(busy)return;if(!active()){if(exit)location.reload();return;}
  busy=true;clearControls();try{
   const rt=runtime();if(!rt||!host||!host.draw(rt,0)){showNotice('Rendu à rétablir avant la sauvegarde.');return;}
   const ok=dent?await dent.save():!!massif&&!!controller&&await controller.save(massif);
   if(!ok){showNotice('Sauvegarde refusée. Carnet à préserver.');return;}
   if(exit){if(massif)controller?.close();else if(dent&&!await dent.abandon(true)){showNotice('Carnet préservé · retour indisponible.');return;}location.reload();return;}
   notice='Carnet alpin sauvegardé.';
   host.draw(rt,0);
  }finally{busy=false;refreshHud();}
 }
 function invalidateCamp(){controller?.cancelCamp();campDraft=null;campPress=null;reticle.hidden=true;}
 function clearCamp(){invalidateCamp();campMode=null;}
 function freshCampFrame(){const rt=runtime();return !!rt&&!!host&&host.draw(rt,0);}
 function beginCamp(kind:CampKind){
  if(busy||paused||campMode||!massif||!controller||!massif.runtime.actionReady()||(kind==='toit'?campRoof.hidden||campRoof.disabled:campFire.hidden||campFire.disabled))return;
  clearControls();campMode=kind;campAngle=0;invalidateCamp();ports.mountain()?.select(false);if(!freshCampFrame()){clearCamp();showNotice('Rendu du chantier indisponible.');return;}
  showNotice((kind==='toit'?'Toit':'Foyer')+' · vise le sol, puis confirme.');
 }
 function aimCamp(x:number,y:number){
  if(!campMode||busy||!massif||!controller)return;invalidateCamp();const result=controller.quoteCamp(massif,campMode,x,y,campAngle);
  reticle.style.left=x+'px';reticle.style.top=y+'px';reticle.hidden=false;reticle.dataset.valid=String(result.ok);
  if(!result.ok){showNotice(result.why);return;}campDraft=result.quote;
  const c0=result.quote.cost,price=[c0.bois?materialQuantity('bois',c0.bois):'',c0.pierre?materialQuantity('pierre',c0.pierre):'',c0.fibre?materialQuantity('fibre',c0.fibre):''].filter(Boolean).join(' · ');
  showNotice(result.why+' · '+price+' · confirme Poser ici.');
 }
 async function applyCamp(){
  const owner=massif,c=controller,quote=campDraft;if(!campMode||busy||!owner||!c||!quote)return;
  busy=true;campDraft=null;campPress=null;reticle.hidden=true;
  try{const r=await c.placeCamp(owner,quote,true);if(r.status==='refused-no-write'){invalidateCamp();freshCampFrame();showNotice('Pose refusée · aucun matériau prélevé. Vise de nouveau.');return;}
   if(r.status!=='committed-owner-awaiting-frame'||!r.owner){clearCamp();showRecovery('Carnet alpin à vérifier depuis le titre.');return;}
   massif=r.owner;clearCamp();if(!host?.draw(massif.runtime,0)||!c.activate(massif,true)){c.close();showRecovery('Carnet sauvegardé. Rendu indisponible.');return;}
   notice=quote.kind==='toit'?'Toit monté.':'Foyer monté.';
  }catch{clearCamp();showRecovery('Carnet alpin à vérifier.');}finally{busy=false;refreshHud();}
 }
 function campCameraAction(action:string){invalidateCamp();if(action==='camp-rotate')campAngle=(campAngle+Math.PI/4)%(2*Math.PI);
  else if(action==='cam-left'||action==='cam-right')ports.turn(action==='cam-left'?-Math.PI/4:Math.PI/4);else if(action==='cam-in'||action==='cam-out')ports.zoom(action==='cam-in'?-1:1);
  freshCampFrame();showNotice('Vise de nouveau, puis confirme.');
 }
 function invalidateHearth(){const rt=runtime();if(rt)host?.cancelOrdinaryHearth(rt);hearthDraft=null;campPress=null;reticle.hidden=true;}
 function clearHearth(){invalidateHearth();hearthMode=false;}
 function beginHearth(){if(busy||paused||!active()||fieldHearth.hidden||fieldHearth.disabled)return;clearControls();hearthMode=true;hearthAngle=0;invalidateHearth();if(!freshCampFrame()){clearHearth();showNotice('Rendu du rivage indisponible.');return;}showNotice('Foyer · vise le sol, puis confirme.');}
 function aimHearth(x:number,y:number){const rt=runtime();if(!hearthMode||busy||!rt||!host)return;invalidateHearth();const result=host.quoteOrdinaryHearth(rt,x,y,hearthAngle);reticle.style.left=x+'px';reticle.style.top=y+'px';reticle.hidden=false;reticle.dataset.valid=String(result.ok);
  if(!result.ok){showNotice(result.why);return;}hearthDraft=result.quote;showNotice(result.why+' · '+materialQuantity('bois',result.quote.cost.bois)+' · '+materialQuantity('pierre',result.quote.cost.pierre)+' · confirme Poser ici.');}
 async function applyHearth(){const rt=runtime(),q=hearthDraft;if(!hearthMode||busy||!rt||!q||!host)return;busy=true;clearControls();hearthDraft=null;
  try{const result=dent?dent.ordinaryHearth(q):massif&&controller?controller.ordinaryHearth(massif,q):null;clearHearth();if(!result||!result.applied){freshCampFrame();showNotice(result?.why??'Pose refusée · carnet inchangé.');return;}
   if(!host.draw(rt,0)){showNotice('Foyer posé localement · rendu à rétablir avant sauvegarde.');return;}const saved=dent?await dent.save():!!massif&&!!controller&&await controller.save(massif);if(!saved){showNotice('Foyer posé · sauvegarde à réessayer.');return;}host.draw(rt,0);showNotice('Foyer monté.');
  }catch{clearHearth();showNotice('Carnet alpin à vérifier.');}finally{busy=false;refreshHud();}
 }
 function hearthCameraAction(action:string){invalidateHearth();if(action==='field-hearth-rotate')hearthAngle=(hearthAngle+Math.PI/4)%(2*Math.PI);else if(action==='cam-left'||action==='cam-right')ports.turn(action==='cam-left'?-Math.PI/4:Math.PI/4);else if(action==='cam-in'||action==='cam-out')ports.zoom(action==='cam-in'?-1:1);freshCampFrame();showNotice('Vise de nouveau, puis confirme.');}
 function pauseNow(){if(busy||!active())return;if(paused)cancelSuspendedCite();paused=!paused;clearControls();notice=paused?'Expédition en pause.':'';refreshHud();}
 function selectMountain(){
  const view=ports.mountain(),rt=runtime();if(!view||!rt||!host||mountain.hidden||mountain.disabled)return;
  const before=view.snapshot();if(!before||!view.select(before.mode!=='overview'))return;
  if(!host.draw(rt,0)){view.select(false);showNotice('Rendu alpin à rétablir.');return;}
  const after=view.snapshot();if(!after)return;
  overlay.dataset.mountainReadout=JSON.stringify({before:{mode:before.mode,cameraId:before.cameraId,halfY:before.halfY},after});
  if(after.mode==='refused')showNotice('Vue montagne indisponible : garde le personnage bien visible.');else refreshHud();
 }
 function dispatch(action:string){
  if(citeConfirm){const controls=alpineCiteControls(paused,busy);if((action==='pause'&&paused||action==='field-cite-cancel'&&controls.cancelAction==='resume')&&!controls.cancelDisabled){pauseNow();return;}if(!controls.cancelDisabled&&action==='field-cite-cancel')void fieldNow({kind:'cite-cancel'});else if(!controls.confirmDisabled&&action==='field-cite-confirm')void fieldNow({kind:'cite-confirm',option:citeConfirm});return;}
  if(journalOpen){if(action==='field-journal-close'&&!busy){journalOpen=false;resetAlpineJournal(journalMaps);clearControls();refreshHud();fieldJournal.focus({preventScroll:true});}return;}
  if(action==='field-journal'){const s=session();if(!busy&&!paused&&s&&!fieldJournal.hidden&&!fieldJournal.disabled){journalOpen=true;resetAlpineJournal(journalMaps);clearControls();drawJournal(s);refreshHud();journalClose.focus({preventScroll:true});}return;}
  if(hearthMode){if(busy)return;if(action==='field-hearth-cancel'){clearHearth();freshCampFrame();showNotice('Pose annulée.');return;}if(action==='field-hearth-place'){void applyHearth();return;}if(['field-hearth-rotate','cam-left','cam-right','cam-in','cam-out'].includes(action))hearthCameraAction(action);return;}
  if(action==='field-hearth'){beginHearth();return;}
  if(crafting){if(busy)return;if(action==='field-close'){crafting=false;clearControls();refreshHud();return;}if(action.startsWith('field-recipe-')){const id=action.slice('field-recipe-'.length) as OrdinaryFieldRecipeId;if(ordinaryFieldRecipeIds.includes(id))void fieldNow({kind:'recipe',id});}return;}
  if(action==='field-craft'){if(!busy&&!paused&&!fieldCraft.hidden&&!fieldCraft.disabled){crafting=true;clearControls();refreshHud();}return;}
  if(action==='field-strike'){if(!fieldStrike.hidden&&!fieldStrike.disabled)void fieldNow({kind:'attack'});return;}
  if(campMode){if(busy)return;if(action==='camp-cancel'){clearCamp();notice='Pose annulée.';refreshHud();return;}if(action==='camp-place'){void applyCamp();return;}if(['camp-rotate','cam-left','cam-right','cam-in','cam-out'].includes(action))campCameraAction(action);return;}
  if(action==='camp-roof'||action==='camp-fire'){beginCamp(action==='camp-roof'?'toit':'feu');return;}
  if(action==='enter-dent'){const lease=ports.borrowed?.();if(lease)void reenterBorrowed(lease);else void enterDent();return;}if(action==='toggle-resume'){if(ports.publicRelease&&!busy){panelTouched=true;panelExpanded=!panelExpanded;reflectPanel();}return;}if(action==='refresh'){void refreshRows();return;}if(action==='import-pair'){void importPair();return;}if(action.startsWith('export-pair-')){void exportPair(Number(action.slice(12)));return;}if(action==='retry-j6'){retryJ6.disabled=true;void ports.requestJ6?.().then(()=>refreshRows()).finally(()=>{retryJ6.disabled=false;});return;}if(action.startsWith('resume-')){void resumeRow(Number(action.slice(7)));return;}
  if(action==='pause'){pauseNow();return;}if(action==='quit'){void saveNow(true);return;}if(action==='save'){void saveNow();return;}
  if(busy||paused)return;
  if(action==='act')actNow();else if(action==='massif'){if(dent)void enterMassif();else void command('travel');}else if(action==='dent'){if(dent)void dentCommand('travel');else void command('travel');}else if(action==='pass-chenal'||action==='pass-large'){const pass=action==='pass-chenal'?'chenal':'large';if(dent)void dentCommand(pass);else void command('ordinaryPassage',pass);}else if(action==='repair'||action==='cape')void command(action);
  else if(action==='mountain-view')selectMountain();
  else if(action==='cam-left'||action==='cam-right')ports.turn(action==='cam-left'?-Math.PI/4:Math.PI/4);
  else if(action==='cam-in'||action==='cam-out')ports.zoom(action==='cam-in'?-1:1);
 }
 entryButton.addEventListener('click',()=>dispatch('enter-dent'));
 resume.addEventListener('click',e=>{const b=(e.target as Element|null)?.closest<HTMLButtonElement>('button[data-alpine-action]');if(b&&!b.disabled)dispatch(b.dataset.alpineAction!);});
 function nativeCommandDefault(event:Event){
  if(alpineTabDefault(event,overlay)||alpineHudScrollDefault(event,overlay))return true;
  if((crafting||journalOpen||citeConfirm)&&event.target instanceof Node&&(crafting?craftPanel:journalOpen?journalPanel:citePanel).contains(event.target)&&['touchmove','pointermove','wheel','touchstart','touchend'].includes(event.type))return true;
  const button=event.target instanceof Element?event.target.closest<HTMLButtonElement>('button[data-alpine-action]'):null;
  if(journalOpen&&event instanceof KeyboardEvent&&event.key==='Tab'&&event.target instanceof Node&&journalPanel.contains(event.target))return true;
  if(journalOpen&&alpineJournalSelection(journalMaps,button))return alpineNativeCommandDefault({type:event.type,...(event instanceof KeyboardEvent?{key:event.key,repeat:event.repeat}:{})},'field-journal-close');
  if(!button||button.disabled||overlay.hidden||!overlay.contains(button))return false;
  return alpineNativeCommandDefault({type:event.type,...(event instanceof KeyboardEvent?{key:event.key,repeat:event.repeat}:{})},button.dataset.alpineAction);
 }
 function input(event:Event){
  const target=event.target instanceof Element?event.target.closest<HTMLButtonElement>('button[data-alpine-action]'):null;
  const action=target?.dataset.alpineAction;
  if(citeConfirm){if(event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat&&event.key==='Escape'){dispatch('field-cite-cancel');return;}if(event.type==='click'&&action&&!target?.disabled)dispatch(action);return;}
  if(journalOpen){if(event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat&&event.key==='Escape'){dispatch('field-journal-close');return;}if(event.type==='click'&&action&&!target?.disabled){if(action==='field-journal-select')selectAlpineJournalMark(journalMaps,target);else if(action==='field-journal-close')dispatch(action);}return;}
  if(crafting){if(event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat&&event.key==='Escape'){dispatch('field-close');return;}if(event.type==='click'&&action&&!target?.disabled)dispatch(action);return;}
  if(campMode||hearthMode){
   if(event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat&&event.key==='Escape'){dispatch(hearthMode?'field-hearth-cancel':'camp-cancel');return;}
   if(event instanceof PointerEvent){
    const canvas=event.target instanceof HTMLCanvasElement&&event.target.id==='scene';
    if(event.type==='pointerdown'){campPress=!busy&&canvas&&event.isPrimary&&event.button===0?{id:event.pointerId,x:event.clientX,y:event.clientY}:null;}
    else if(event.type==='pointermove'&&campPress&&(campPress.id!==event.pointerId||Math.hypot(event.clientX-campPress.x,event.clientY-campPress.y)>=8))campPress=null;
    else if(event.type==='pointerup'){const press=campPress;campPress=null;if(!busy&&canvas&&press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<8){if(hearthMode)aimHearth(event.clientX,event.clientY);else aimCamp(event.clientX,event.clientY);}}
    else if(event.type==='pointercancel'||event.type==='lostpointercapture')campPress=null;
   }
   if(event.type==='click'&&action&&!target?.disabled)dispatch(action);return;
  }
  if(event instanceof KeyboardEvent){
   const k=event.key.toLowerCase();if(event.type==='keydown'){
    if(['z','q','s','d','w','a','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k))keys.add(k);
    if(!event.repeat&&k==='e')actNow();if(!event.repeat&&k==='escape')pauseNow();
   }else if(event.type==='keyup')keys.delete(k);
  }else if(event instanceof PointerEvent){
   if(event.type==='pointerdown'&&action&&['up','down','left','right'].includes(action)&&!target?.disabled){pointers.set(event.pointerId,action);}
   if(['pointerup','pointercancel','lostpointercapture'].includes(event.type))pointers.delete(event.pointerId);
  }
  if(event.type==='click'&&action&&!target?.disabled&&!['up','down','left','right'].includes(action))dispatch(action);
 }
 // An interrupted preview is not a mounted ouvrage. Use the same native owner
 // command (including readiness and lease checks), never directly edit its world.
 // If readiness is temporarily lost, keep the confirmation recoverable rather
 // than hide a live preview. A pending field command retries in its finally.
 function cancelSuspendedCite(){
  const w=session()?.cloches.world,rt=runtime();if(!w?.chantierCite?.confirmation){citeConfirm=null;return;}
  citeConfirm=w.chantierCite.confirmation;
  if(busy||!rt?.actionReady()||!host)return;
  try{const result=dent?dent.ordinaryField({kind:'cite-cancel'}):massif&&controller?controller.ordinaryField(massif,{kind:'cite-cancel'}):null;
   if(result?.ok&&result.applied){citeConfirm=null;host.draw(rt,0);}
  }catch{/* Keep the visible confirmation if the native owner cannot cancel. */}
 }
 function suspend(){if(active()){crafting=false;journalOpen=false;clearHearth();clearCamp();paused=true;clearControls();cancelSuspendedCite();refreshHud();}}
 window.addEventListener('resize',()=>{if(hearthMode&&!busy){invalidateHearth();freshCampFrame();showNotice('Écran modifié · vise de nouveau.');}else if(campMode&&!busy){invalidateCamp();freshCampFrame();showNotice('Écran modifié · vise de nouveau.');}});
 async function borrowOrdinaryNow(){
  const rt=runtime(),s=session();if(!ports.borrowEnabled||!ports.mountOrdinary||!rt||!s||busy||paused||!host||!presentationNativeAlpineBorrowable(s)||!rt.actionReady())return;
  busy=true;clearControls();
  try{
   let lease:OrdinaryCompositeLease|null=null;
   if(massif&&controller){const owner=massif,c=controller,renderHost=host;
    const result=await prepareMassifOrdinaryBorrow({session:s,acknowledged:()=>owner.acknowledged(),draw:()=>renderHost.draw(rt,0),save:()=>c.save(owner),borrow:()=>c.borrowOrdinary(owner,true)});
    if(result.kind!=='ready'){showNotice(result.kind==='render-refused'?'Rendu du rivage à rétablir.':result.kind==='save-refused'?'Carnet alpin non confirmé · Sauver puis reprendre.':'Reprise ordinaire indisponible · carnet conservé.');paused=true;return;}lease=result.lease;
   }else if(dent){
    if(!host.draw(rt,0)){showNotice('Rendu du rivage à rétablir.');paused=true;return;}
    if(!await dent.save()||!host.draw(rt,0)){showNotice('Carnet alpin non confirmé · Sauver puis reprendre.');paused=true;return;}
    lease=await dent.borrowOrdinary(true);
   }
   if(!lease){showNotice('Reprise ordinaire indisponible · carnet conservé.');paused=true;return;}
   if(!ports.mountOrdinary(lease)){await lease.abandon(true);showRecovery('Carnet sauvegardé · reprends-le au titre.');return;}
   dent=null;massif=null;controller=null;overlay.hidden=true;entry.hidden=true;resume.hidden=true;document.body.classList.remove('alpine-active');clearControls();
  }catch{showRecovery('Carnet alpin à vérifier depuis le titre.');}
  finally{busy=false;if(active())refreshHud();}
 }
 const arrivalTried=new WeakSet<MassifOwner>();
 function frame(dt:number){
  if(busy||paused||campMode||hearthMode||crafting||journalOpen||citeConfirm||document.hidden||!active()||!host)return;
  if(massif&&controller&&!arrivalTried.has(massif)&&massif.runtime.actionReady()&&previewNativeCombe(massif.session).ok){arrivalTried.add(massif);void command('arrival');return;}
  if(ports.borrowEnabled&&session()&&presentationNativeAlpineBorrowable(session()!)){void borrowOrdinaryNow();return;}
  const {dir,helm,sprint}=alpineMovement(keys,pointers,ports.viewAngle());
  const rt=runtime();if(!rt)return;
  if(dt>0){if(dent)dent.step(dt,helm,dir,sprint);else if(massif&&controller)controller.step(massif,dt,helm,dir,sprint);}
  if(!host.draw(rt,dt)){notice='Rendu alpin à rétablir.';}
  refreshHud();
 }
 void refreshRows();return Object.freeze({ordinaryFrame,frame,input,suspend,nativeCommandDefault});
}
