import {moveRegrowthNotice} from '../src/construction-diagnostic-presentation.ts';
import {createConstructionPrimaryClick} from '../src/construction-primary-click.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import * as W from '../src/world.ts';
import {resolveJoint,ajustable} from '../src/jonctions.ts';
import {createDeckSeries} from '../src/construction-series.ts';
import {bindBuildTap,createSeriesPressGuard} from '../src/construction-tap.ts';
import {createMovePreview} from '../src/deplacement-interface.ts';
import {createConstructionCatalogue,buildPlanIdentity} from '../src/construction-catalogue.ts';
import {furnitureLiaison} from '../src/construction-liaison.ts';
import {snapCanopySocket} from '../src/auvent-display.ts';
import {cableBuildBlocked} from '../src/cable-model-guard.ts';
import {anchorFeedback} from '../src/construction-ancrage.ts';
import {ferrureStock,forgeLearned,canPlaceFerrure} from '../src/fours.ts';
import {createCanonicalTransferLock} from '../src/canonical-transfer-lock.ts';
import {slotWriter,emptySlot} from '../src/carnet-ecriture.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {basicSurveyAvailable} from '../src/arpenteur.ts';
import {gearHud} from '../src/hud-gear.ts';
const rawAim={x:-9.377746032555837,z:16.622253967444163};
// Starting cash and bench2 access are declared test fixtures; every wall, crate,
// deposited resource and resulting deck is a genuine native transaction.
function camp(){const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:60,pierre:20,fibre:20,baies:0};s.atelier={...W.stock(s),bench2:true};assert.ok(W.assemble(s,'axe').ok);assert.ok(W.place(s,'mur',{x:-8.7,z:16},0).ok);assert.ok(W.place(s,'mur',{x:-10,z:17.3},Math.PI/2).ok);assert.ok(W.place(s,'casier',{x:-11.5,z:14},0).ok);const b=s.buildings[2];for(let i=0;i<3;i++)assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);return {s,b};}
function paySeries(s:W.State,crate:boolean){const session=clochesSession(s),series=createDeckSeries(),resolved=resolveJoint(s,'caillebotis',rawAim,0);assert.equal(resolved.pose.angleSol,90);series.start(s,session);assert.ok(series.aim(s,session,rawAim,resolved));const ticket=series.consume(s,session,resolved);assert.ok(ticket);const paid=W.place(s,'caillebotis',resolved.pose,resolved.pose.a,crate);assert.ok(paid.ok,paid.why);assert.ok(series.paid(ticket));assert.equal(series.consume(s,session,resolved),undefined);return paid;}

test('native series paid from crate invalidates exact old move, no second payment; fresh move is free and keeps source',()=>{
 const {s,b}=camp();s.bag.bois=0;const old=W.previewBuildingMove(s,b.id,b,Math.PI/2,false);assert.ok(old.plan,old.why);const serial=s.serial,oldStock=b.crate;assert.equal(oldStock?.bois,3);
 const paid=paySeries(s,true);assert.match(paid.why,/casier/);assert.equal(s.serial,serial+1);assert.equal(b.crate,undefined);const after=W.serialize(s);const failure=W.commitBuildingMove(s,old.plan);assert.equal(failure.ok,false);assert.match(failure.why,/stock ou carnet/);assert.equal(W.serialize(s),after);assert.equal(s.buildings[2],b);assert.equal(b.a,0);
 const fresh=W.previewBuildingMove(s,b.id,b,Math.PI/2,false);assert.ok(fresh.plan,fresh.why);const bag={...s.bag};assert.ok(W.commitBuildingMove(s,fresh.plan).ok);assert.equal(s.buildings[2],b);assert.equal(b.a,Math.PI/2);assert.equal(s.serial,serial+1);assert.deepEqual(s.bag,bag);assert.equal(b.crate,undefined);assert.equal(W.serialize(W.restore(W.serialize(s))!),W.serialize(s));
});
const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
function fn(name:string){const start=source.indexOf('\nfunction '+name+'(');assert.ok(start>=0,name);const first=source.indexOf('\n',start+1);const one=source.slice(start+1,first);return one.endsWith('}')?one:source.slice(start+1,source.indexOf('\n}',start)+2);}
function line(prefix:string){const start=source.indexOf('\n'+prefix);assert.ok(start>=0,prefix);return source.slice(start+1,source.indexOf('\n',start+1));}
const el=()=>{const attrs=new Map<string,string>(),children=new Map<string,any>(),classes=new Set<string>();return {hidden:false,disabled:false,textContent:'',lastChild:{textContent:''},title:'',dataset:{} as Record<string,string>,scrollTop:0,tabIndex:0,focus(){},contains(){return false;},classList:{add(c:string){classes.add(c);},toggle(c:string,v:boolean){if(v)classes.add(c);else classes.delete(c);}},setAttribute(k:string,v:string){attrs.set(k,v);},getAttribute(k:string){return attrs.get(k)??null;},removeAttribute(k:string){attrs.delete(k);},hasAttribute(k:string){return attrs.has(k);},querySelector(k:string):any{if(!children.has(k))children.set(k,el());return children.get(k);}};};
function harness(s:W.State){
 // Actual controller event/function bodies. Only DOM/presentation and renderer
 // ports are doubles, with rendered-frame identity explicitly synthetic here.
 const pieces=['lockControls','cancelBuild','reflectStructureDetails','getFront','resetFloorMode','resetJ2Mode','liaisonActive','checkBuild','resolvePlace','getPlace','updateAnchorStatus','updatePlaceAppearance','seriesAllowed','seriesContextValid','reflectSeriesControl','stopDeckSeries','invalidateDeckAim','seriesResolution','showSeriesWaiting','renderGhost','readyMoveLabel','syncSawmillMoveUI','syncCrateMoveUI','prepareMove','highlightBuild','applySeriesBuild','applyBuild','aimBuild','pivoter','syncGearHud','syncHudInventory'].map(fn).join('\n');
 const events=source.slice(source.indexOf('const stopBuildTap=bindBuildTap('),source.indexOf("canvas.addEventListener('wheel'"));assert.match(events,/seriesPressGuard\.blocksRelease/);
 const code=stripTypeScriptTypes(`(function(input){
 const {s,session,transferGate,createDeckSeries,createSeriesPressGuard,bindBuildTap,createConstructionPrimaryClick,createMovePreview,createConstructionCatalogue,buildPlanIdentity,furnitureLiaison,ajustable,resolveJoint,snapCanopySocket,cableBuildBlocked,anchorFeedback,ferrureStock,forgeLearned,canPlaceFerrure,basicSurveyAvailable,gearHud,moveRegrowthNotice,W,el}=input;
 const {atSea,buildingMoveEligibility,canPlace,place,dist}=W;
 let mode='caillebotis',placement=null,angle=0,movingId=null,moveLinked=false,allowCrate=false,snapWalls=true,snapFurniture=true,explicitAlignment=false,useMetalFeet=false,ferrurePreviewValid=false,selectedFloor=null,j2Mode=null,j2Target=null,j2CacheKey='',j2Cached,j2Observation,watching=null,floorMode=false,tick=1,lag=1,previousMotion={},seriesOwner,gearRenderedWorld,lastGearHud='';
 const elements=new Map(),$=k=>{if(!elements.has(k))elements.set(k,el());return elements.get(k);};const construction=el(),document={hidden:false,activeElement:null,querySelectorAll:()=>[]};
 const useCrateButton=$('use-build-crate'),surveyAlign=$('survey-align'),surveyOpen=$('survey-open'),ferrureButton=$('ferrure'),seriesButton=$('build-series');
 const structureDetails=$('build-structure-details'),structureText=$('build-structure-text');let structureOwner,structureScope,structurePlan='';
 const ordinaryPrimaryClick=createConstructionPrimaryClick();let ordinaryPrimaryPress;
const clearOrdinaryPrimaryClick=()=>{ordinaryPrimaryClick.clear();ordinaryPrimaryPress=undefined;};
const clearA6Aid=clearOrdinaryPrimaryClick; // No optional A6 view or trusted desktop press in this old controller fixture.
 const manualActive=false,manualButton=$('build-manual-anchor'),manualTicket=()=>undefined,manualContextValid=()=>false,reflectManualControl=()=>{},stopManualDeck=()=>{};
 const deckSeries=createDeckSeries(),seriesPressGuard=createSeriesPressGuard(),movePreview=createMovePreview(),buildCatalogue=createConstructionCatalogue();let aimed={x:0,z:0},requested,drawn,events=new Map(),drawCalls=0,aimCalls=0;const canvas={dataset:{},addEventListener(k,f){const l=events.get(k)??[];l.push(f);events.set(k,l);}};
 const scene={setConstructionClues(w,clues){if(w!==s||clues.length!==0)throw Error("unexpected A6 diagnostic in old path");},aim(){aimCalls++;return aimed;},setJ2Ghost(){},setJ3Ghost(){},setGhost(kind,p,a,valid,floor,move){requested=move;drawn=undefined;},crateMoveSourceReady:(w,id)=>w===s&&s.buildings.some(b=>b.id===id&&b.kind==='casier'),crateMoveReady:(w,plan)=>drawn?.owner===w&&drawn?.plan===plan,sawmillMoveSourceReady:()=>false,sawmillMoveReady:()=>false,gesture(){drawCalls++;}};
 const trace=[],combatImpact={clear(){trace.push('combat');}},hintStamp={reset(){trace.push('hint');}};const stopOrbit=()=>trace.push('orbit'),stopMovement=()=>trace.push('movement');
 // Default production build: the identified route is compile-time disabled.
 const borrowedOrdinary=null,alpineTitleLock=false,identifiedAdventureLab=false;${source.match(/^function ordinaryUiBlocked\(ignoreAlpineReservation=false\)\{\n[\s\S]*?^ return borrowedOrdinary\?!borrowedOrdinary\.active\(\):transferGate\.locked\(\)\|\|alpineTitleLock;\}/m)![0]}
const blocked=()=>ordinaryUiBlocked(),compactPortrait={matches:false},compactJ2Menu=()=>false;${line('const buildActive=')}\n${line('const j2ChooserOpen=')}
 ${line('const catalogueBrowsing=')}\n${line('const floorSurfaceMode=')}\n${line('const isFloorMode=')}
 const reflectPlanFamilies=()=>trace.push('families'),reflectCatalogue=()=>trace.push('catalogue'),reflectDeckPresentation=()=>trace.push('deck');
 const buildModelStatus=()=> 'blender',buildModelMessage=()=> 'model unavailable',cableAssetsReady=()=>true,cableModelMessage=()=> 'cable unavailable';
 const outcome=r=>trace.push(r.why),feedback=t=>trace.push(t),hud=()=>syncHudInventory();
 const buildHelp={caillebotis:['','fixture presentation only']},buildHelpSuffix=()=>'';
 ${pieces}\n${events}
 return {start(raw){seriesOwner={state:s,session,died:s.died};deckSeries.start(s,session);placement=raw;const r=resolvePlace();if(!deckSeries.aim(s,session,raw,r))throw Error('real series aim failed');return deckSeries.current();},dispatch(k,id,p){aimed=p;for(const f of events.get(k)??[])f({pointerType:'mouse',button:0,pointerId:id,clientX:10,clientY:20});},prepareMove,applyBuild,pivoter,draw(){drawn=requested;syncCrateMoveUI();},view:()=>({mode,movingId,series:deckSeries.active(),ticket:deckSeries.current(),plan:movePreview.current()?.plan,disabled:$('place').disabled,seriesHidden:seriesButton.hidden,seriesPressed:seriesButton.getAttribute('aria-pressed'),floorHidden:$('floor-placement').hidden,aimCalls,drawCalls}),hudInventory:()=>{syncHudInventory();return $('inventory').textContent;}};
 })`);
 const session=clochesSession(s),writer=slotWriter('test-chs',emptySlot());const transferGate=createCanonicalTransferLock({subject:()=>({slotId:'1',session,writer}),mayFreeze:()=>true,pause:()=>{},checkpoint:()=>false,resume:()=>{}});
 return new Function('return '+code)()({s,session,transferGate,createDeckSeries,createSeriesPressGuard,bindBuildTap,createConstructionPrimaryClick,createMovePreview,createConstructionCatalogue,buildPlanIdentity,furnitureLiaison,ajustable,resolveJoint,snapCanopySocket,cableBuildBlocked,anchorFeedback,ferrureStock,forgeLearned,canPlaceFerrure,basicSurveyAvailable,gearHud,moveRegrowthNotice,W,el});
}

test('actual series press cancellation before crate move: retired mouseup cannot reaim or pay, exact fresh draw confirms free',()=>{
 const {s,b}=camp(),ui=harness(s),stock=b.crate,bag={...s.bag},serial=s.serial;const ticket=ui.start(rawAim);assert.ok(ticket);ui.dispatch('pointerdown',7,rawAim);ui.prepareMove(b.id);const move=ui.view();assert.equal(move.mode,'casier');assert.equal(move.movingId,b.id);assert.equal(move.series,false);assert.equal(move.ticket,undefined);assert.equal(move.seriesHidden,true);assert.equal(move.seriesPressed,'false');assert.equal(move.floorHidden,true);assert.equal(move.disabled,true);assert.equal(move.plan,undefined);assert.equal(W.previewBuildingMove(s,b.id,b,b.a,false).why,'La pose reste inchangée.');
 ui.pivoter();const fresh=ui.view().plan;assert.ok(fresh);assert.equal(fresh.pose.a,Math.PI/4);
 ui.dispatch('pointerup',7,{x:-8.5,z:15.5});assert.equal(ui.view().plan,fresh);assert.equal(ui.view().aimCalls,move.aimCalls);assert.equal(s.serial,serial);assert.deepEqual(s.bag,bag);assert.equal(b.crate,stock);
 ui.applyBuild();assert.equal(b.a,0);assert.equal(s.serial,serial);assert.deepEqual(s.bag,bag);ui.draw();assert.equal(ui.view().disabled,false);const actual=ui.view().plan;ui.applyBuild();assert.deepEqual({x:b.x,z:b.z,a:b.a},actual.pose);assert.equal(s.buildings[2],b);assert.equal(b.crate,stock);assert.equal(s.serial,serial);assert.deepEqual(s.bag,bag);assert.equal(ui.view().mode,null);assert.equal(ui.view().drawCalls,1);
});

test('actual inventory update reflects native paid series and unchanged loaded crate relocation, not fabricated gear',()=>{
 const {s,b}=camp(),ui=harness(s),stock=b.crate,raw=ui.hudInventory();assert.match(raw,/Hache de base acquise · attente/);assert.match(raw,new RegExp('Bois '+s.bag.bois+' · Pierre '+s.bag.pierre));const oldBag={...s.bag};paySeries(s,false);const after=ui.hudInventory();assert.notEqual(after,raw);assert.match(after,new RegExp('Bois '+(oldBag.bois-3)+' · Pierre '+(oldBag.pierre-1)));assert.equal(b.crate,stock);const m=W.previewBuildingMove(s,b.id,b,Math.PI/2,false);assert.ok(m.plan,m.why);assert.ok(W.commitBuildingMove(s,m.plan).ok);assert.equal(ui.hudInventory(),after);assert.equal(b.crate,stock);
});
