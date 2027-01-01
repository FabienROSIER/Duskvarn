import {createConstructionPrimaryClick} from '../src/construction-primary-click.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import * as g from '../src/world.ts';
import {furnitureLiaison,toggleLiaison} from '../src/construction-liaison.ts';
import {createMovePreview} from '../src/deplacement-interface.ts';
import {createConstructionCatalogue} from '../src/construction-catalogue.ts';
import {createCanonicalTransferLock} from '../src/canonical-transfer-lock.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {emptySlot,slotWriter} from '../src/carnet-ecriture.ts';
import {createDeckSeries} from '../src/construction-series.ts';
import {createSeriesPressGuard} from '../src/construction-tap.ts';

// Exercise the actual main.ts event bodies, not a reimplementation of its state
// machine. Only renderer/HTML ports are minimal doubles; the preview and world
// are the real native implementations. Real pointer/touch UI is tested separately.
const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
const find=(prefix:string)=>{
 const i=source.indexOf('\n'+prefix);assert.ok(i>=0,prefix);
 const end=prefix.startsWith('function ')?'\n}':prefix.startsWith('canvas.')?'\n});':prefix.startsWith("$('snap')")?'\n};':'\n';
 const lineEnd=source.indexOf('\n',i+1),line=source.slice(i+1,lineEnd);
 if(prefix.startsWith('function ')&&line.endsWith('}'))return line; // resetJ2Mode is one complete real source line.
 const j=source.indexOf(end,i+1);assert.ok(j>=0,prefix);return source.slice(i+1,j+end.length);
};
const pieces=[
 'let j2Mode','const buildActive=','const compactJ2Menu=','const j2ChooserOpen=','let j2CacheKey','function resetJ2Mode','let movingId','let snapWalls','const catalogueBrowsing=','function liaisonActive','function prepareMove','function prepareBuild','function cancelBuild','function reflectStructureDetails','function stopDeckSeries','function aimBuild','function pivoter',
 "$('snap').onclick=","canvas.addEventListener('pointermove'","canvas.addEventListener('pointerup'"
].map(find).join('\n');
const harness=stripTypeScriptTypes(`(function(input){
const {s,ports,buildingMoveEligibility,furnitureLiaison,toggleLiaison,createMovePreview,createConstructionCatalogue,createDeckSeries,createSeriesPressGuard,createConstructionPrimaryClick,createCanonicalTransferLock,clochesSession,slotWriter,emptySlot}=input;
let mode=null,placement=null,angle=0,watching=null,explicitAlignment=false,useMetalFeet=false,surveying=false;
const movePreview=createMovePreview(),session=clochesSession(s),buildCatalogue=createConstructionCatalogue(),writer=slotWriter('test-carnet',emptySlot());
const transferGate=createCanonicalTransferLock({subject:()=>({slotId:'1',session,writer}),mayFreeze:()=>true,pause:()=>{},checkpoint:()=>false,resume:()=>{}});
const compactPortrait={matches:true},compactJ2Query={matches:true}; // Actual guard still returns false while movingId exists.
const elements=new Map(),element=()=>{const attrs=new Map();return {hidden:false,dataset:{},focus(){},classList:{add(){}},textContent:'',disabled:false,setAttribute(k,v){attrs.set(k,v)},getAttribute:k=>attrs.get(k)??null,hasAttribute:k=>attrs.has(k),removeAttribute:k=>attrs.delete(k)}};
const $=key=>{if(!elements.has(key))elements.set(key,element());return elements.get(key)};
const structureDetails=$('build-structure-details'),structureText=$('build-structure-text');let structureOwner,structureScope,structurePlan='';
const ordinaryPrimaryClick=createConstructionPrimaryClick();let ordinaryPrimaryPress;
const clearOrdinaryPrimaryClick=()=>{ordinaryPrimaryClick.clear();ordinaryPrimaryPress=undefined;};
const clearA6Aid=clearOrdinaryPrimaryClick; // No optional A6 view or trusted desktop press in this old controller fixture.
 const manualActive=false,manualButton=$('build-manual-anchor'),manualTicket=()=>undefined,manualContextValid=()=>false,reflectManualControl=()=>{},stopManualDeck=()=>{};
 const deckSeries=createDeckSeries(),seriesPressGuard=createSeriesPressGuard(),seriesButton=$('build-series');let seriesOwner;
const construction={contains:()=>false,querySelector:()=>element(),hidden:true,dataset:{}},document={activeElement:null};
const events={},canvas={addEventListener:(name,fn)=>events[name]=fn};
// Default production build: the identified route is compile-time disabled.
 const borrowedOrdinary=null,identifiedBorrow=null,alpineTitleLock=false,identifiedAdventureLab=false;${source.match(/^function ordinaryUiBlocked\(ignoreAlpineReservation=false\)\{\n[\s\S]*?^ return borrowedOrdinary\?!borrowedOrdinary\.active\(\):transferGate\.locked\(\)\|\|alpineTitleLock;\}/m)![0]}
const scene={setConstructionClues(w,clues){if(w!==s||clues.length!==0)throw Error("unexpected A6 diagnostic in old path");},aim:()=>ports.target,setJ2Ghost:()=>{ports.clearedJ2=(ports.clearedJ2??0)+1;},setJ3Ghost:()=>{ports.clearedJ3=(ports.clearedJ3??0)+1;}} ,blocked=()=>ordinaryUiBlocked(),buildModelStatus=()=>'blender',atSea=()=>false,isFloorMode=()=>false;
const lockControls=()=>{},resetFloorMode=()=>{},reflectCatalogue=()=>{},updateAnchorStatus=()=>{},stopBuildTap=()=>{},stopOrbit=()=>{},resetCatalogueNavigation=()=>{},hud=()=>{};
const highlightBuild=()=>{$('snap').textContent=liaisonActive()?'Lié':'Libre'};
function renderGhost(){if(movingId)movePreview.show(s,movingId,placement,angle,!!liaisonActive());}
function getPlace(){return movePreview.current()?.pose??{...placement,a:angle};}
function applyBuild(){ports.applied++;}
${pieces}
return {prepareMove,prepareBuild,cancelBuild,aimBuild,pivoter,browsing:()=>catalogueBrowsing(),mode:()=>liaisonActive(),toggle:()=>$('snap').onclick(),status:()=>$('snap').textContent,
 freeze:()=>transferGate.host.freeze(transferGate.host.current()),thaw:()=>transferGate.host.thaw(transferGate.host.current()),
 primeJ2:(kind='kit')=>{j2Mode=kind;j2Target='pose-test';j2CacheKey='old';j2Cached={old:true};},j2State:()=>({j2Mode,j2Target,j2CacheKey,j2Cached}),
 preview:()=>movePreview.current(),mouseMove:()=>events.pointermove({pointerType:'mouse',clientX:1,clientY:1}),
 mouseUp:()=>events.pointerup({pointerType:'mouse',button:0,clientX:1,clientY:1})};
})`);
function setup(){
 const s=g.newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.bag={bois:50,pierre:50,fibre:50,baies:0};s.atelier={...g.stock(s),bench2:true};
 assert.ok(g.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);assert.ok(g.place(s,'etabli',{x:-7.5,z:15},0).ok);
 s.bag={bois:0,pierre:0,fibre:0,baies:0};const ports:{target:g.P;applied:number;clearedJ2?:number;clearedJ3?:number}={target:{x:-8.6,z:16.55},applied:0};
 const ui=new Function('return '+harness)()({s,ports,buildingMoveEligibility:g.buildingMoveEligibility,furnitureLiaison,toggleLiaison,createMovePreview,createConstructionCatalogue,createDeckSeries,createSeriesPressGuard,createConstructionPrimaryClick,createCanonicalTransferLock,clochesSession,slotWriter,emptySlot});
 return {s,ports,ui};
}
test('Le déplacement démarre Libre et une visée terrain native ne réactive jamais Lié sans le bouton',()=>{
 const {s,ports,ui}=setup(),raw=g.serialize(s);ui.prepareMove('pose-2');assert.equal(ui.status(),'Libre');assert.equal(ui.browsing(),false);
 ui.mouseMove();assert.equal(ui.status(),'Libre');assert.equal(ui.mode(),false);assert.deepEqual(ui.preview().pose,{...ports.target,a:0});
 ui.mouseUp();assert.equal(ui.status(),'Libre');assert.equal(ports.applied,0);assert.equal(g.serialize(s),raw);
 ui.toggle();assert.equal(ui.status(),'Lié');ui.aimBuild(1,1);assert.equal(ui.status(),'Lié');assert.ok(ui.preview().anchor);
 ui.toggle();ui.aimBuild(1,1);assert.equal(ui.status(),'Libre');assert.deepEqual(ui.preview().pose,{...ports.target,a:0});
 ports.target={x:-80,z:80};ui.mouseUp();assert.equal(ui.status(),'Libre');assert.equal(ui.preview().ok,false);assert.equal(ui.preview().plan,undefined);assert.equal(ports.applied,0);
 assert.equal(g.serialize(s),raw);
});
test('Le déplacement et son pivot n’altèrent jamais le dernier choix Lié/Libre du catalogue normal',()=>{
 const {s,ports,ui}=setup(),raw=g.serialize(s);ui.prepareBuild();assert.equal(ui.browsing(),true);assert.equal(ui.aimBuild(1,1),false);ui.mouseUp();assert.equal(ports.applied,0);ui.cancelBuild();
 ui.prepareBuild('etabli');assert.equal(ui.status(),'Lié');assert.equal(ui.browsing(),false);ui.toggle();assert.equal(ui.status(),'Libre');ui.cancelBuild();
 ui.prepareMove('pose-2');assert.equal(ui.status(),'Libre');ui.toggle();assert.equal(ui.status(),'Lié');ui.aimBuild(1,1);ui.pivoter();assert.equal(ui.status(),'Libre');ui.cancelBuild();
 ui.prepareBuild('etabli');assert.equal(ui.status(),'Libre');ui.toggle();assert.equal(ui.status(),'Lié');ui.cancelBuild();
 ui.prepareMove('pose-2');assert.equal(ui.status(),'Libre');ui.toggle();ui.aimBuild(1,1);ui.pivoter();assert.equal(ui.status(),'Libre');ui.cancelBuild();
 ui.prepareBuild('etabli');assert.equal(ui.status(),'Lié');assert.equal(g.serialize(s),raw);
});

test('Ouvrir le déplacement depuis un plan J2 efface réellement le choix, le cache et le fantôme J2',()=>{
 const {s,ports,ui}=setup(),raw=g.serialize(s);ui.primeJ2();assert.equal(ui.browsing(),true);
 ui.prepareMove('pose-2');assert.deepEqual(ui.j2State(),{j2Mode:null,j2Target:null,j2CacheKey:'',j2Cached:undefined});
 assert.equal(ports.clearedJ2,1);assert.equal(ports.clearedJ3,1);assert.equal(ui.browsing(),false);assert.equal(ui.status(),'Libre');
 ui.mouseMove();assert.deepEqual(ui.preview().pose,{...ports.target,a:0});assert.equal(g.serialize(s),raw);
 ui.cancelBuild();ui.primeJ2('extension');const clears=ports.clearedJ3;assert.equal(ui.browsing(),true);
 ui.prepareMove('pose-2');assert.deepEqual(ui.j2State(),{j2Mode:null,j2Target:null,j2CacheKey:'',j2Cached:undefined});
 assert.equal(ports.clearedJ3,clears+1);assert.equal(ui.browsing(),false);assert.equal(ui.status(),'Libre');
 ui.mouseMove();assert.deepEqual(ui.preview().pose,{...ports.target,a:0});assert.equal(g.serialize(s),raw);
});
test('Un callback annuler déplacé pendant le verrou réel ne modifie pas le State, puis le dégel rétablit le geste',()=>{
 const {s,ui}=setup();ui.prepareMove('pose-2');ui.aimBuild(1,1);const before=g.serialize(s),preview=ui.preview();
 // Adversarial harness-only timing: the real host would not freeze with this panel open.
 assert.ok(ui.freeze());ui.cancelBuild();assert.equal(g.serialize(s),before);assert.equal(ui.preview(),preview);
 ui.thaw();ui.cancelBuild();assert.equal(s.cameraMode,'joueur');assert.equal(ui.preview(),undefined); // createMovePreview.clear historical contract
});
