import {moveRegrowthNotice} from '../src/construction-diagnostic-presentation.ts';
import {createConstructionPrimaryClick} from '../src/construction-primary-click.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import * as W from '../src/world.ts';
import {createCanonicalTransferLock} from '../src/canonical-transfer-lock.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {slotWriter,emptySlot} from '../src/carnet-ecriture.ts';
import {createMovePreview} from '../src/deplacement-interface.ts';
import {createDeckSeries} from '../src/construction-series.ts';
import {createSeriesPressGuard} from '../src/construction-tap.ts';
// Actual main event code, with only DOM/render ports substituted. The native
// source, plan and confirmations remain the actual Stage A runtime.
const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
const fn=(name:string)=>{const start=source.indexOf('\nfunction '+name+'(');assert.ok(start>=0,name);return source.slice(start+1,source.indexOf('\n}',start)+2);};
function harness(s:W.State){
 const pieces=['prepareMove','seriesAllowed','seriesContextValid','reflectSeriesControl','renderGhost','readyMoveLabel','syncCrateMoveUI','applyBuild','switchFloorMode','appendCrateMoveButton','reflectMoveReason','reflectStructureDetails'].map(fn).join('\n');
 const code=stripTypeScriptTypes(`(function(input){
 let s=input.s,mode=null,movingId=null,moveLinked=false,placement=null,angle=0,watching=null,allowCrate=false,useMetalFeet=false,explicitAlignment=false,ferrurePreviewValid=false,selectedFloor=null,j2Mode=null,floorMode=false;
 const moveRegrowthNotice=input.moveRegrowthNotice,transferGate=input.transferGate,movePreview=input.createMovePreview(),session={excursion:false},construction={hidden:true},els=new Map();const book={open:true,close(){this.open=false;}};
 const element=()=>{const attrs=new Map();return {disabled:false,textContent:'',title:'',dataset:{},focus(){},setAttribute(k,v){attrs.set(k,v)},getAttribute:k=>attrs.get(k)??null,hasAttribute:k=>attrs.has(k),removeAttribute:k=>attrs.delete(k)}},$=k=>{if(!els.has(k))els.set(k,element());return els.get(k)};
 const structureDetails=$('build-structure-details'),structureText=$('build-structure-text');let structureOwner,structureScope,structurePlan='';
 const clearOrdinaryPrimaryClick=input.createConstructionPrimaryClick().clear; // No desktop pointer reservation in this move-only fixture.
const manualActive=false,manualButton=$('build-manual-anchor'),manualTicket=()=>undefined,manualContextValid=()=>false,reflectManualControl=()=>{},stopManualDeck=()=>{};
 const deckSeries=input.createDeckSeries(),seriesPressGuard=input.createSeriesPressGuard(),seriesButton=$('build-series');let seriesOwner;
 const document={hidden:false,createElement:()=>element()},buildCatalogue={reset(){}},buildingMoveEligibility=input.eligible,atSea=input.atSea;
 let sourceReady=true,requested,drawn,floorRequests=0;
 const scene={setConstructionClues(w,clues){if(w!==s||clues.length!==0)throw Error("unexpected A6 diagnostic in old path");},setJ2Ghost(){},setJ3Ghost(){},setGhost(kind,p,a,valid,floor,move){requested=move;drawn=undefined;},sawmillMoveSourceReady:()=>false,sawmillMoveReady:()=>false,crateMoveSourceReady:(w,id)=>sourceReady&&w===s,crateMoveReady:(w,plan)=>sourceReady&&drawn?.owner===w&&drawn?.plan===plan,requestFloorModels(){floorRequests++;},gesture(){}};
 // Default production build: the identified route is compile-time disabled.
 const borrowedOrdinary=null,alpineTitleLock=false,identifiedAdventureLab=false;${source.match(/^function ordinaryUiBlocked\(ignoreAlpineReservation=false\)\{\n[\s\S]*?^ return borrowedOrdinary\?!borrowedOrdinary\.active\(\):transferGate\.locked\(\)\|\|alpineTitleLock;\}/m)![0]}
const blocked=()=>ordinaryUiBlocked(),buildModelStatus=()=>'blender',buildModelMessage=()=> 'model unavailable',catalogueBrowsing=()=>false,liaisonActive=()=>moveLinked;
 const reflectPlanFamilies=()=>{},reflectDeckPresentation=()=>{},lockControls=()=>{},resetFloorMode=()=>{floorMode=false;},resetJ2Mode=()=>{},highlightBuild=()=>{},hud=()=>{},updateAnchorStatus=()=>{},updatePlaceAppearance=()=>{},cableAssetsReady=()=>true,cableBuildBlocked=()=>false,cableModelMessage=()=>'',outcome=()=>{},isFloorMode=()=>floorMode&&mode==='casier',resolvePlace=()=>({pose:placement}),checkBuild=()=>({ok:true});
 function cancelBuild(){movePreview.clear();movingId=null;mode=null;construction.hidden=true;placement=null;scene.setGhost(null,null,0,false);}
 ${pieces}
 return {prepareMove,renderGhost,applyBuild,draw(){drawn=requested;syncCrateMoveUI();},source(v){sourceReady=v;},aim(p,a){placement=p;angle=a;renderGhost();},switch: switchFloorMode, floor:()=>[floorMode,floorRequests],cancel:cancelBuild,mode:()=>mode,shown:()=>movePreview.current(),disabled:()=>$('place').disabled,requested:()=>requested,hidden(v){document.hidden=v;},card(b){let c=[];const card={querySelector(sel){return c.find(e=>'#'+e.id===sel);},append(...nodes){for(const x of nodes){x.parentElement=card;x.after=y=>{const i=c.indexOf(x);y.parentElement=card;c.splice(i+1,0,y);};c.push(x);}}};appendCrateMoveButton(card,b);return c;}};
 })`);
 const writer=slotWriter('test-casier',emptySlot()),session=clochesSession(s);const transferGate=createCanonicalTransferLock({subject:()=>({slotId:'1',session,writer}),mayFreeze:()=>true,pause:()=>{},checkpoint:()=>false,resume:()=>{}});
 return new Function('return '+code)()({s,transferGate,createMovePreview,createDeckSeries,createSeriesPressGuard,createConstructionPrimaryClick,moveRegrowthNotice,eligible:W.buildingMoveEligibility,atSea:W.atSea});
}
function setup(loaded:boolean){const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:60,pierre:20,fibre:20,baies:0};assert.ok(W.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);assert.ok(W.place(s,'casier',{x:-7.5,z:15},0).ok);const b=s.buildings[1];if(loaded)for(let i=0;i<12;i++)assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);return {s,b,ui:harness(s)};}
for(const loaded of [false,true])test('actual main casier '+loaded+' : source indépendamment établi, garde sol, ancien/faux reçu et confirmation exacte',()=>{
 const {s,b,ui}=setup(loaded),raw=W.serialize(s),stock=b.crate;ui.source(false);ui.prepareMove(b.id);assert.equal(ui.mode(),null);assert.equal(W.serialize(s),raw);
 const [disabled,reason]=ui.card(b);assert.equal(disabled.disabled,true);assert.equal(reason.hidden,false);assert.equal(reason.textContent,'Casier 3D indisponible ou en chargement.');assert.equal(disabled.getAttribute('aria-describedby'),reason.id);
 ui.source(true);const [button,readyReason]=ui.card(b);assert.equal(button.disabled,false);assert.equal(readyReason.hidden,true);assert.match(button.textContent,/Déplacer \/ pivoter.*0 matériau/);button.onclick();assert.equal(ui.mode(),'casier');assert.equal(ui.disabled(),true);
 ui.switch(true);assert.deepEqual(ui.floor(),[false,0]);ui.aim(b,Math.PI/2);assert.equal(ui.disabled(),true);ui.applyBuild();assert.equal(W.serialize(s),raw);
 ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);const old=ui.shown().plan;ui.aim({x:-8.5,z:16.5},0);assert.equal(ui.disabled(),true);assert.notEqual(ui.shown().plan,old);ui.applyBuild();assert.equal(W.serialize(s),raw);
 ui.aim(b,Math.PI/2);ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);ui.hidden(true);ui.applyBuild();assert.equal(W.serialize(s),raw);assert.equal(ui.disabled(),true);
 ui.hidden(false);ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);ui.source(false);ui.applyBuild();assert.equal(W.serialize(s),raw);assert.equal(ui.disabled(),true);
 ui.source(true);ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);const plan=ui.shown().plan;ui.applyBuild();assert.equal(ui.mode(),null);assert.deepEqual({x:b.x,z:b.z,a:b.a},plan.pose);assert.equal(b.crate,stock);assert.equal(s.serial,2);
});
test('Camp chargé garde bouton de déplacement avant continue, et floor UI cachée pendant move',()=>{assert.match(source,/appendCrateMoveButton\(card,b\);\s*if\(total\)/);assert.match(source,/\$\('floor-placement'\)\.hidden=mode!=='casier'\|\|!!movingId/);});
