import {moveRegrowthNotice} from '../src/construction-diagnostic-presentation.ts';
import {createConstructionPrimaryClick} from '../src/construction-primary-click.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import * as g from '../src/world.ts';
import {createMovePreview} from '../src/deplacement-interface.ts';
import {createCanonicalTransferLock} from '../src/canonical-transfer-lock.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {slotWriter,emptySlot} from '../src/carnet-ecriture.ts';
import {createDeckSeries} from '../src/construction-series.ts';
import {createSeriesPressGuard} from '../src/construction-tap.ts';
// Actual event/RAF functions extracted from main, with only DOM/render ports
// substituted; native plan, confirmation, stock and geometry remain real.
const source=readFileSync(process.env.SCIERIE_UI_SOURCE??new URL('../src/main.ts',import.meta.url),'utf8');
const fn=(name:string)=>{const start=source.indexOf('\nfunction '+name+'(');assert.ok(start>=0,name);return source.slice(start+1,source.indexOf('\n}',start)+2);};
const pieces=['prepareMove','seriesAllowed','seriesContextValid','reflectSeriesControl','renderGhost','readyMoveLabel','reflectStructureDetails','syncSawmillMoveUI','applyBuild'].map(fn).join('\n');
const code=stripTypeScriptTypes(`(function(input){
let s=input.s,mode=null,movingId=null,moveLinked=false,placement=null,angle=0,watching=null,allowCrate=false,useMetalFeet=false,explicitAlignment=false,ferrurePreviewValid=false,selectedFloor=null,j2Mode=null;
const moveRegrowthNotice=input.moveRegrowthNotice,transferGate=input.transferGate,movePreview=input.createMovePreview(),session={excursion:false},construction={hidden:true},els=new Map();
const element=()=>{const attrs=new Map();return {disabled:false,textContent:'',dataset:{},focus(){},setAttribute(k,v){attrs.set(k,v)},getAttribute:k=>attrs.get(k)??null,hasAttribute:k=>attrs.has(k),removeAttribute:k=>attrs.delete(k)}},$=k=>{if(!els.has(k))els.set(k,element());return els.get(k)};
const structureDetails=$('build-structure-details'),structureText=$('build-structure-text');let structureOwner,structureScope,structurePlan='';
const clearOrdinaryPrimaryClick=input.createConstructionPrimaryClick().clear; // No desktop pointer reservation in this move-only fixture.
const manualActive=false,manualButton=$('build-manual-anchor'),manualTicket=()=>undefined,manualContextValid=()=>false,reflectManualControl=()=>{},stopManualDeck=()=>{};
 const deckSeries=input.createDeckSeries(),seriesPressGuard=input.createSeriesPressGuard(),seriesButton=$('build-series');let seriesOwner;
const document={hidden:false},buildCatalogue={reset(){}},buildingMoveEligibility=input.eligible,atSea=input.atSea;
let sourceReady=true,requested,drawn;
const scene={setConstructionClues(w,clues){if(w!==s||clues.length!==0)throw Error("unexpected A6 diagnostic in old path");},setJ2Ghost(){},setJ3Ghost(){},setGhost(kind,p,a,valid,floor,move){requested=move;drawn=undefined;},sawmillMoveSourceReady:(w,id)=>sourceReady&&w===s,sawmillMoveReady:(w,plan)=>sourceReady&&drawn?.owner===w&&drawn?.plan===plan,gesture(){}};
// Default production build: the identified route is compile-time disabled.
const borrowedOrdinary=null,alpineTitleLock=false,identifiedAdventureLab=false;${source.match(/^function ordinaryUiBlocked\(ignoreAlpineReservation=false\)\{\n[\s\S]*?^ return borrowedOrdinary\?!borrowedOrdinary\.active\(\):transferGate\.locked\(\)\|\|alpineTitleLock;\}/m)![0]}
const blocked=()=>ordinaryUiBlocked(),buildModelStatus=()=>'blender',buildModelMessage=()=> 'model unavailable',catalogueBrowsing=()=>false,liaisonActive=()=>moveLinked;
const reflectPlanFamilies=()=>{},reflectDeckPresentation=()=>{},lockControls=()=>{},resetFloorMode=()=>{},resetJ2Mode=()=>{},highlightBuild=()=>{},hud=()=>{},updateAnchorStatus=()=>{},updatePlaceAppearance=()=>{},cableAssetsReady=()=>true,cableBuildBlocked=()=>false,cableModelMessage=()=>'',outcome=()=>{},isFloorMode=()=>false,resolvePlace=()=>({pose:placement}),checkBuild=()=>({ok:true});
function cancelBuild(){movePreview.clear();movingId=null;mode=null;construction.hidden=true;placement=null;scene.setGhost(null,null,0,false);}
${pieces}
return {prepareMove,renderGhost,applyBuild,draw(){drawn=requested;syncSawmillMoveUI();},source(v){sourceReady=v;},aim(p,a){placement=p;angle=a;renderGhost();},cancel:cancelBuild,mode:()=>mode,shown:()=>movePreview.current(),disabled:()=>$('place').disabled,requested:()=>requested};
})`);
function setup(up:boolean){const s=g.newWorld(118);Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:50,pierre:50,fibre:50,baies:0};s.atelier={...g.stock(s),bench2:true,planche:3,corde:3};assert.ok(g.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);assert.ok(g.place(s,'scierie',{x:-7.5,z:15},0).ok);const b=s.buildings[1];if(up)assert.ok(g.manage(s,b.id,'improve').ok);const writer=slotWriter('test-scierie',emptySlot()),session=clochesSession(s);const transferGate=createCanonicalTransferLock({subject:()=>({slotId:'1',session,writer}),mayFreeze:()=>true,pause:()=>{},checkpoint:()=>false,resume:()=>{}});const ui=new Function('return '+code)()({s,createMovePreview,createDeckSeries,createSeriesPressGuard,createConstructionPrimaryClick,moveRegrowthNotice,eligible:g.buildingMoveEligibility,atSea:g.atSea,transferGate});return {s,b,ui,transferGate,writer};}
for(const up of [false,true])test('actual main saw '+up+': false source and undrawn/old pose cannot confirm; only synchronous postdraw exact plan',()=>{
 const {s,b,ui}=setup(up),raw=g.serialize(s);ui.source(false);ui.prepareMove(b.id);assert.equal(ui.mode(),null);assert.equal(g.serialize(s),raw);
 ui.source(true);ui.prepareMove(b.id);assert.equal(ui.mode(),'scierie');assert.equal(ui.disabled(),true);
 ui.aim(b,Math.PI/2);assert.equal(ui.disabled(),true);ui.applyBuild();assert.equal(g.serialize(s),raw);assert.equal(ui.disabled(),true);
 ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);const old=ui.shown().plan;ui.aim({x:-10,z:15.1},0);assert.equal(ui.disabled(),true);assert.notEqual(ui.shown().plan,old);ui.applyBuild();assert.equal(g.serialize(s),raw);
 ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);ui.source(false);ui.applyBuild();assert.equal(g.serialize(s),raw);assert.equal(ui.disabled(),true);
 ui.source(true);ui.renderGhost(true);ui.draw();assert.equal(ui.disabled(),false);const plan=ui.shown().plan;ui.applyBuild();assert.equal(ui.mode(),null);assert.deepEqual({x:b.x,z:b.z,a:b.a},plan.pose);assert.equal(!!b.improved,up);assert.equal(s.serial,2);
});

// The real main freeze guard also retires a residual preview-frame callback.
// This diagnostic deliberately freezes the isolated owner after an ordinary preview;
// it does not pretend the app authorizes transfer during construction.
test('actual scierie renderGhost refuses a residual preview frame when the real owner lock is frozen',()=>{
 const {s,b,ui,transferGate,writer}=setup(false);ui.prepareMove(b.id);ui.aim(b,Math.PI/2);
 const raw=g.serialize(s),requested=ui.requested(),shown=ui.shown(),owner=transferGate.host.current();assert.ok(owner);assert.ok(transferGate.host.freeze(owner));assert.ok(transferGate.locked());
 ui.renderGhost(true);assert.equal(ui.requested(),requested);assert.equal(ui.shown(),shown);assert.equal(g.serialize(s),raw);assert.equal(writer.ackGeneration(),0);
 transferGate.host.thaw(owner);assert.equal(transferGate.locked(),false);ui.renderGhost(true);assert.ok(ui.requested());assert.equal(g.serialize(s),raw);
});
