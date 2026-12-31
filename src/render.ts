import {defeatMotion,rockChips} from './impact-render.ts';
import {coastalFinish} from './coastal-finish.ts';
import {createConstructionAssistWitness} from './construction-assist-witness.ts';
import {createConstructionDiagnosticDisplay} from './construction-diagnostic-render.ts';
import type {ConstructionClue} from './construction-diagnostic-presentation.ts';
/// <reference types="vite/client" />
import {benchNeedsAssises,benchAssisePoseKey} from './etabli-assises-v3.ts';
import {makeBenchAssises,createBenchAssiseDisplay} from './etabli-assises-render.ts';
import type {createJ6LiveRenderLab} from './construction-j6-live-render-lab.ts';
import {j6FeatureEnabled} from './j6-lab-mode.ts';
import {gearVisualStatus} from './hero-base-gear.ts';
import {createSawmillMoveWitness} from './scierie-move-preview.ts';
import {createCrateMoveWitness} from './casier-move-preview.ts';
import type {BuildingMovePlan} from './world.ts';
import {previewJ3Extension,apercuClaie,footInteraction,lectureChantierCite,benchPhysicalII,trainingBench} from './world.ts';
import {makeJ3Pack,mountJ3,mountJ3Preview,clearJ3Preview,j3MountKey,j3PreviewKey} from './construction-j3-render.ts';
import {planExtension,validateExtension} from './construction-extension.ts';
import {makeJ2Pack,mountJ2,j2MountKey,clearJ2,j2PreviewKey,projectJ2Bounds,j2FrameCorrection,j2BoundsExposed} from './construction-j2-render.ts';
import {planPlatform,type Platform} from './construction-elevation.ts';
import {mountedSupplyPart} from './approvisionnement-visual.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {makeFloorBearing,floorVariant,floorMountState,floorSupplyReady,type FloorVisual} from './floor-bearing-visual.ts';
import {makeStationUpgrades,stationVariant,replaceStationMesh,stationUpgradeMounted,mountedStationPart,type StationUpgradeName,type StationVisual} from './station-upgrades.ts';
import {floorContains,SQUARE_WALK_SURFACE} from './construction-support.ts';
import {floorRayHit,floorPreview,selectedSquare} from './construction-floor-display.ts';
import {makeCanopy,canopyVisual,canopyWorkingSaw,makeCanopySightTest} from './auvent-display.ts';
import {makeMaritimeOptics} from './amers-optiques-baked.ts';
import {makeCordeTreuil} from './corde-treuil-baked.ts';
import {makeWinchRivage} from './treuil-rivage-baked.ts';
import {makeStele} from './stele-baked.ts';
import {createPoissonSlot,makePoissonBlender,makeBancVeillemer} from './poissons-blender.ts';
import {createOptiqueSlot,makeOptiqueAmers} from './optique-amers.ts';
import {makeDebris,type DebrisParts} from './debris-blender.ts';
import {createCalcaireAssetSlot,calcaireRetryUrl} from './calcaire-asset-slot.ts';
import {mountAiguilles,detachCalcaire,aiguillesCalcaireName} from './calcaire-visual.ts';
import {makeClochesQuayView,makeQuaiCloches} from './quai-cloches-blender.ts';
import {rivageBakedGeometry} from './rivage-resources-baked.ts';
import {grassVisualStyle} from './rivage-grass-style.ts';
import {makeRivageFlame} from './rivage-flame-baked.ts';
import {makeConstructionBlender,doorVisual,constructionVariant,constructionDeadline,constructionRetryUrl} from './construction-blender.ts';
import {makeFenetre} from './fenetre-blender.ts';
import {makeFenetreII,createWindowIIMount,applyWindowIIState,mountedWindowIIRig,windowIIMountKey} from './fenetre-ii-blender.ts';
import {mountedFenetrePart,windowMountKey} from './fenetre-display.ts';
import {createChalkBatch,type ChalkVisualMark,type ChalkGround} from './chalk-visual.ts';
import {makeFoursScene,type FoursView} from './fours-visual.ts';
import {makeFerrureBatch,type FerrureVisualFoot} from './ferrures-visual.ts';
import {forgeSites,forgeView} from './fours.ts';
import {chalkSite} from './arpenteur.ts';
import {makeClochesRelief,makeClochesVisual} from './cloches-visual.ts';
import {presentationCloches} from './cloches-session.ts';
import {VEILLEMER_PASSAGE} from './aulnaie.ts';
import {makeGouletGestesVisual} from './goulet-gestes-visual.ts';
import {createGouletGestesAssetSlot,gouletGestesRetryUrl} from './goulet-gestes-asset-slot.ts';
import {makeGouletOuvrages} from './goulet-ouvrages-visual.ts';
import {createAulnaieAssetSlot,aulnaieRetryUrl} from './aulnaie-asset-slot.ts';
import {clochesVents,clochesDrift} from './cloches.ts';
import {makeCiteScene} from './cite-scene.ts';
import {createCiteAssetSlot,citeRetryUrl} from './cite-asset-slot.ts';
import {createCarreletScene} from './carrelet-scene';
import {actionPose,type Action,type Gesture,type ActionPose} from './hero-action.ts';
import {sampleFendSelPose} from './fend-sel-pose.ts';
import * as T from 'three';
import {makeLisiereBlender,lisiereDeadline,lisiereRetryUrl} from './lisiere-blender.ts';
import {createLisierePose,lisiereReedHeight} from './lisiere-display.ts';
import {makePatelleBlender} from './patelle-blender.ts';
import type {MotionPose} from './presentation.ts';
import { activeLisiere,hearthBurns,production,worldCablePose,worldCableRoute,WINCH_SECONDS,atSea,boatPose,navigationUnlocked,canotDisplayExpected,quayCargoReady,worldHeight,walkingHeight,playerFootHeight,visualFootSupport,constructionGround,buildingBaseHeight,seaWeather,worldCarreletStatus,worldPatelleSite,islandRadius,islandHeight,type IslandId,heightAt,radiusAt } from './world';
import {makeSkiff,animateSkiff} from './skiff-visual.ts';
import {turnStride} from './turn-stride.ts';
import {seaHeight,skiffWaterCount,skiffWaterMin,skiffWaterMax,skiffSlices,skiffWaterSpans} from './skiff-waterline.ts';
import {waterExposure,type NavigationMap} from './navigation.ts';
import {makeReefFoamField,REEF_FOAM_SIZE} from './embruns-visuels.ts';
import type {makeCanot} from './canot-blender.ts';
import {makeShoalVisual} from './shoal-visual.ts';
import {excursionShoalDetail,presentLatePierFrame,type GouletExcursionDetail} from './cloches-shore-visual.ts';
import {tileShoreDebris} from './shore-debris.ts';
import {makeCableRig} from './cable-visual.ts';
import type {makeCableBasket} from './bac-cable-blender.ts';
import type {makeCableTether} from './tether-goulet-blender.ts';
import type {makeRivageResources} from './ressources-rivage-blender.ts';
import type {ResourceLookKey} from './ressources-rivage-modele.ts';
import {createHeroDisplay} from './heros-display.ts';
import {createStrictHeroSlot,heroRetryUrl} from './hero-strict-slot.ts';
import {releaseStaticModel} from './detruire-maillage.ts';
import {makeTrianglePack,mountTriangle,triangleVariant} from './caillebotis-triangles.ts';
import {mountAtelierPart,atelierVariant,benchPreviewII,createAtelierAssetSlot,type AtelierKind} from './ateliers-display.ts';
import type {makeGarden} from './potager-blender.ts';
import {gardenSoil} from './potager-modele.ts';
import type {makeSawmill} from './scierie-blender.ts';
import {bladeHeight,sawPose,sawStockY} from './scierie-modele.ts';
import type {makePier,pierGeometry} from './ponton-blender.ts';
import type {makeRockRefuge} from './refuge-blender.ts';
import type {makeReserveBasalte} from './reserve-basalte-blender.ts';
import {makeReserveBasalteBaked} from './reserve-basalte-baked.ts';
import type {makeQuay} from './quai-rivage-blender.ts';
import {buildQuay,quayLayout} from './quai-rivage-modele.ts';
import {naturalLedgeVisible} from './refuge-modele.ts';
import type {makeHearth} from './foyer-blender.ts';
import type {makeShelter} from './toit-blender.ts';
import {carrierRoofInReach,firstChoiceShelterId,roofVeiled} from './toit-modele.ts';
import type {makeWinch} from './treuil-rivage-blender.ts';
import type {makeWall} from './mur-blender.ts';
import type {makeCableStations} from './stations-blender.ts';
import type {makeVestiges} from './vestiges-blender.ts';
import {mergeVestiges,vestigePlacements} from './vestiges-modele.ts';
import type {makeBlenderHero,HeroFrame} from './heros-blender.ts';
import {createCanonicalLabReader} from './canonical-lab-assets.ts';
import type {CanonicalAlpineHost,CanonicalAlpineProjection} from './canonical-alpine-host.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import type {OwnerLease,StageClaim} from './adventure-ownership.ts';
import type {Identity} from './adventure-identity.ts';

/** Renderer observation only; the true Massif owner separately authorizes a borrow/CAS. */
export type IdentifiedOrdinaryRenderBinding=Readonly<{session:ExpeditionSession;identity:Identity;lease:OwnerLease;claim:StageClaim;writerRef:object}>;
declare const ordinaryRenderReceipt:unique symbol;
export type IdentifiedOrdinaryRenderReceipt=Readonly<{[ordinaryRenderReceipt]:true}>;
export type IdentifiedOrdinaryRenderCheckpoint=Readonly<{prepare(binding:IdentifiedOrdinaryRenderBinding,retry?:boolean):Promise<IdentifiedOrdinaryRenderReceipt|null>;current(binding:IdentifiedOrdinaryRenderBinding,receipt:unknown):boolean;invalidate():void;retire(binding:IdentifiedOrdinaryRenderBinding):boolean}>;
const checkpointHosts=new WeakMap<object,()=>CanonicalAlpineHost|null>();
/** Evidence is tied to the actual renderer that issued the live canonical host. A shape/callback cannot supply it. */
export function isIdentifiedOrdinaryCheckpointForHost(port:unknown,host:CanonicalAlpineHost):port is IdentifiedOrdinaryRenderCheckpoint{
  try{return !!port&&typeof port==='object'&&!!host&&checkpointHosts.get(port)?.()===host;}catch{return false;}
}
import type {createCanonicalAlpineSea} from './canonical-alpine-sea.ts';
import {mountainRequestedY,fitMountainSilhouette,applyMountainProjection,projectNaufrageBody,pickMountainTerrain,MOUNTAIN_MIN_ACTOR_PX} from './massif-camera-overview.ts';
import type { State } from './world';

type Kind = State['buildings'][number]['kind'];
type Node = State['nodes'][number];
type Point = { floorId?:string;angleSol?:number; x: number; z: number };
type RGB = number;
const TAU = Math.PI * 2;
const PI = Math.PI;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sat = (x: number) => clamp(x, 0, 1);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fade = (a: number, b: number, x: number) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const hash = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1446648771) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const color = (n: RGB) => new T.Color(n);
const swatch = {
  pine: 0x456b51, lichen: 0x839d70, apron: 0xb19e73,
  honey: 0xd5af73, sand: 0xcbb48a, salt: 0xe9e5cf, slate: 0x465461,
  deep: 0x225666, shallows: 0x73a89d, amber: 0xe4a64a, alert: 0xe67965,
};
const hex = new Map<number, T.Color>();
function ink(n: RGB) {
  let c = hex.get(n); if (!c) { c = color(n); hex.set(n, c); } return c;
}
// Tile overlapping washes and broken brush marks in world space. Mipmaps
// soften the same strokes for the distant island view without screen noise.
function paintedGround(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#dedede';ctx.fillRect(0,0,512,512);
  for(let i=0;i<3200;i++){
    const x=hash(i,1,13)*512,y=hash(i,2,13)*512;
    const r=(i<360?31:6)*(.32+hash(i,3,13));
    const a=hash(i,4,13)*1.25-.82;
    ctx.fillStyle=hash(i,5,13)<.52?'#53657b':'#fff8cb';
    ctx.globalAlpha=i<360?.105:.29;
    for(const dx of [0,x<256?512:-512])for(const dy of [0,y<256?512:-512]){
      if(x+dx < -r||y+dy < -r||x+dx>512+r||y+dy>512+r)continue;
      ctx.beginPath();ctx.ellipse(x+dx,y+dy,r,r*(i<360?.44:.24),a,0,2*PI);ctx.fill();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return new T.MeshStandardMaterial({map,color:color(0xffffff).multiplyScalar(1.2),vertexColors:true,roughness:.97});
}
const masonry = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93 });
const grassMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide });
function brushWind(base: T.MeshStandardMaterial, height: number, swing: number, canopy?: 'samples'|'hash') {
  const material=base.clone(), clock={ value:0 }, breeze={ value:0 };
  material.alphaToCoverage=canopy==='samples';
  material.alphaHash=canopy==='hash';
  material.onBeforeCompile=shader=>{
    shader.uniforms.brushClock=clock;shader.uniforms.brushBreeze=breeze;
    shader.vertexShader=`uniform float brushClock; uniform float brushBreeze;\n${shader.vertexShader}`;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 root = instanceMatrix[3].xyz;
        float phase = brushClock*1.83 + dot(root.xz,vec2(.31,.22));
        float bend = clamp(position.y / ${height.toFixed(2)},0.,1.);
        float sway = sin(phase)*.7+sin(phase*.46+1.)*.30;
        transformed.x += sway * bend * bend * brushBreeze * ${swing.toFixed(3)};
        transformed.z -= sway * bend * bend * brushBreeze * ${(.37*swing).toFixed(3)};
      #endif`);
    if(canopy){
      shader.vertexShader=`attribute float crownCoverage; varying float vCrownCoverage;\n${shader.vertexShader}`
        .replace('#include <project_vertex>', 'vCrownCoverage = crownCoverage;\n#include <project_vertex>');
      shader.fragmentShader=`varying float vCrownCoverage;\n${shader.fragmentShader}`
        .replace('#include <alphahash_fragment>', `diffuseColor.a *= vCrownCoverage;
          #ifdef USE_ALPHAHASH
            if (vCrownCoverage < .999 && diffuseColor.a < getAlphaHashThreshold(vPosition)) discard;
          #endif`);
    }
  };
  material.customProgramCacheKey=()=>`brush:${height}:${swing}:${canopy??'none'}`;
  return { material,clock,breeze };
}
const lampMat = new T.MeshBasicMaterial({ vertexColors: true });
const flameMat = new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true});
const ghostMat = new T.MeshBasicMaterial({ color: 0x70e2ae, transparent: true, opacity: .43, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const glintMat = new T.MeshBasicMaterial({ color: 0xefd5a2, transparent: true, opacity: .72, depthWrite: false });
const warnMat = new T.MeshBasicMaterial({ color: 0xfb9870, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide });

// The drawing kit merges authored mesh instances and world effects into vertex-colour batches.
const pivotY = v3(0, 1, 0);
class Clay {
  private p: number[] = [];
  private n: number[] = [];
  private c: number[] = [];
  private m = new T.Matrix4();
  private normal = new T.Matrix3();
  private face = new T.Vector3();
  private pt = new T.Vector3();
  shape(g: T.BufferGeometry, tint: RGB, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0, fleck = .1) {
    return this.posed(g, tint, v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), v3(sx, sy, sz), fleck);
  }
  posed(g: T.BufferGeometry, tint: RGB, pos: T.Vector3, q: T.Quaternion, sc: T.Vector3, fleck = .09) {
    const p = g.attributes.position, n = g.attributes.normal, idx = g.index;
    const inked = ink(tint), pigment = g.getAttribute("color");
    this.m.compose(pos, q, sc); this.normal.getNormalMatrix(this.m);
    for (let i = 0; i !== (idx ? idx.count : p.count); ++i) {
      const j = idx ? idx.getX(i) : i;
      this.pt.fromBufferAttribute(p, j).applyMatrix4(this.m);
      this.face.fromBufferAttribute(n, j).applyMatrix3(this.normal).normalize();
      const m = 1 + fleck * (.44 * this.face.y * 2 + hash(Math.floor(i / 3), Math.round(pos.z * 7), tint) - .56);
      this.p.push(this.pt.x, this.pt.y, this.pt.z);
      this.n.push(this.face.x, this.face.y, this.face.z);
      if(pigment)this.c.push(inked.r*m*pigment.getX(j),inked.g*m*pigment.getY(j),inked.b*m*pigment.getZ(j));
      else this.c.push(inked.r * m, inked.g * m, inked.b * m);
    }
    return this;
  }
  tri(a: T.Vector3, b: T.Vector3, c: T.Vector3, tint: RGB) {
    this.face.subVectors(b, a).cross(this.pt.subVectors(c, a)).normalize();
    const k = ink(tint);
    for (const p of [a, b, c]) {
      this.p.push(p.x, p.y, p.z); this.n.push(this.face.x, this.face.y, this.face.z); this.c.push(k.r, k.g, k.b);
    }
    return this;
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere(); return g;
  }
}
const mesh = (g: T.BufferGeometry, mat: T.Material = masonry) => new T.Mesh(g, mat);
const sculpt = (c: Clay, mat: T.Material = masonry) => mesh(c.geometry(), mat);

function pathDistance(x: number, z: number, paths: [Point, Point][]) {
  let d = 1000;
  for (const [a, b] of paths) {
    const vx = b.x - a.x, vz = b.z - a.z;
    const t = sat(((x - a.x) * vx + (z - a.z) * vz) / Math.max(.001, vx * vx + vz * vz));
    d = Math.min(d, Math.hypot(x - a.x - vx * t, z - a.z - vz * t));
  }
  return d;
}
function pathways(s: State): [Point, Point][] {
  const p = s.spawn ?? s.player;
  const spur = { x: mix(p.x, s.rack.x, .36), z: mix(p.z, s.rack.z, .34) + 2.8 };
  const saddle = { x: mix(p.x, s.ruins.x, .56) - 2.5, z: mix(p.z, s.ruins.z, .56) };
  return [[p, s.shelter], [p, spur], [spur, s.rack], [p, saddle], [saddle, s.ruins]];
}
function shoreTexture(seed: number,id:IslandId='home') {
  const size = 512;
  const buf = new Uint8Array(size * 4);
  for (let i = 0; i < size; i++) {
    const a = i / size * TAU - PI;
    const r = islandRadius(seed,id,a);
    let near = Math.max(0, r - 9), far = r + 10;
    const c = Math.cos(a), s = Math.sin(a);
    for (let j = 0; j < 11; j++) {
      const m = (near + far) * .5;
      if (islandHeight(seed,id,c*m,s*m)>.027) near = m; else far = m;
    }
    buf[i*4] = Math.round(sat((near + far) / 220) * 255);
    buf[i*4+3] = 255;
  }
  const map = new T.DataTexture(buf, size, 1, T.RGBAFormat);
  map.magFilter = map.minFilter = T.LinearFilter; map.wrapS = T.RepeatWrapping; map.needsUpdate = true;
  return map;
}
function coastline(s: State, paths: [Point, Point][], ground:T.Material) {
  const seed = s.seed;
  const span = 81, res = 106, step = span * 2 / res;
  const g = new T.BufferGeometry();
  const p: number[] = [], rgb: number[] = [], tris: number[] = [], uv:number[]=[];
  const c = color(swatch.pine), strata = color(swatch.slate), shale = color(0x677477), turf = color(swatch.lichen);
  const soil = color(swatch.apron), salt = color(swatch.salt), buff = color(swatch.sand), chalk = color(0x9ca5a0);
  for (let iz = 0; iz <= res; iz++) for (let ix = 0; ix <= res; ix++) {
    const x = ix * step - span + (hash(ix, iz, seed) - .5) * .51;
    const z = iz * step - span + (hash(iz + 77, ix, seed) - .5) * .51;
    const h = heightAt(seed, x, z);
    const hx = heightAt(seed, x+.78,z) - heightAt(seed,x-.78,z);
    const hz = heightAt(seed, x,z+.78) - heightAt(seed,x,z-.78);
    const steep = Math.hypot(hx,hz) / 1.56;
    const g1 = Math.sin(x*.175 + Math.cos(z*.105)*2.1) * Math.sin(z*.191 - x*.041);
    const g2 = Math.cos(x*.078 + z*.059) * Math.sin(z*.082 - x*.14);
    const coastal = 1 - fade(.25, 2.9, h + g2 * .7);
    const cliff = Math.max(fade(.33,.72,steep) * .94, coastal * fade(.36, .75, .47 + g1 * .25 + g2*.18));
    const path = pathDistance(x,z,paths) + g1 * .80;
    const groundHue = .37 + g1*.32 + g2*.23;
    c.copy(ink(swatch.pine)).lerp(turf, clamp(groundHue, .02, .80));
    c.lerp(soil, Math.max((1 - fade(.28, 2.72, path)) * .66, fade(.52,.96,g1)*.25));
    c.lerp(buff, coastal * (1 - cliff)*.92);
    shale.copy(strata).lerp(chalk, .22 + .15*Math.sin(h*2.9 + x*.027 - z*.043) + g1*.08);
    c.lerp(shale, cliff);
    // Weathered paving belongs to the old stela, not the whole landscape.
    const foundry=Math.hypot((x-s.ruins.x)*.89,(z-s.ruins.z)*1.13);
    c.lerp(chalk,(1-fade(1,7.2,foundry+g1*.8))*(.49+g2*.13));
    // Salt lightly dusts the steps of the coast; the surf ribbon itself lives on the water.
    c.lerp(salt, (1 - fade(.10, .45, Math.abs(h - .65 + g2*.14))) * (1-cliff*.42)*.44);
    c.multiplyScalar(.94 + hash(ix+13, iz+6, seed)*.12 + (hx * -.041 + hz*.032));
    const inward = radiusAt(seed, Math.atan2(z,x)) - Math.hypot(x,z);
    uv.push(x/14,z/14);
    p.push(x, h > 0 ? h : -.043 + Math.min(0,inward)*.125, z); rgb.push(c.r,c.g,c.b);
    if(ix===res || iz===res)continue;
    const i=iz*(res+1)+ix, a=i+1, b=i+res+1, d=b+1;
    if ((ix+iz)%2) tris.push(i,b,a,b,d,a); else tris.push(i,b,d,i,d,a);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(tris); g.computeVertexNormals();
  const surfaceUV=new T.Float32BufferAttribute(uv,2);
  const chunks=new T.Group();
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const x0=Math.floor(col*res/4),x1=Math.floor((col+1)*res/4);
    const z0=Math.floor(row*res/4),z1=Math.floor((row+1)*res/4);
    const bound=new T.Box3(), sub:number[]=[];
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const point=z*(res+1)+x, i=point*3;
      bound.expandByPoint(tmpPos.set(p[i],p[i+1],p[i+2]));
      if(x<x1&&z<z1){const j=(z*res+x)*6;sub.push(tris[j],tris[j+1],tris[j+2],tris[j+3],tris[j+4],tris[j+5]);}
    }
    const patch=new T.BufferGeometry();
    // Shared normals and colours leave no grading seam at the chunk boundaries.
    patch.setAttribute('position',g.attributes.position);
    patch.setAttribute('color',g.attributes.color);
    patch.setAttribute('normal',g.attributes.normal);
    patch.setAttribute('uv',surfaceUV);
    patch.setIndex(sub);patch.boundingBox=bound;patch.boundingSphere=bound.getBoundingSphere(new T.Sphere());
    const tile=mesh(patch,ground);tile.receiveShadow=true;chunks.add(tile);
  }
  g.dispose();
  return chunks;
}
function makeSea() {
  const mat = new T.ShaderMaterial({
    uniforms: {
      uTime:{value:0}, uTide:{value:null as T.DataTexture|null}, uShoalTide:{value:null as T.DataTexture|null}, uShoalCenter:{value:new T.Vector2()}, uShoalEnabled:{value:0}, uNight:{value:0}, uStorm:{value:0},
      uReefFoam:{value:null as T.DataTexture|null}, uSprayRain:{value:0}, uReefOrigin:{value:new T.Vector2()},
      uReefForward:{value:new T.Vector2()}, uReefSide:{value:new T.Vector2()}, uReefRect:{value:new T.Vector4()},
      uSkiffOn:{value:0},uSkiffCenter:{value:new T.Vector2()},uSkiffLocal:{value:new T.Matrix4()},uSkiffSpans:{value:Array.from({length:skiffWaterCount},()=>new T.Vector2())},
      uDeep:{value:color(swatch.deep)}, uShallow:{value:color(swatch.shallows)},
      uDusk:{value:0},uBrine:{value:color(0x376f72)}, uFoam:{value:color(swatch.salt)}, uFog:{value:color(0xabb7b5)},
    },
    vertexShader: `varying vec3 vWorld; varying float vDepth;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vec4 p=viewMatrix*w;
      vWorld=w.xyz; vDepth=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 vWorld; varying float vDepth;
      uniform float uTime,uNight,uStorm,uDusk; uniform vec3 uDeep,uShallow,uBrine,uFoam,uFog; uniform sampler2D uTide,uShoalTide; uniform vec2 uShoalCenter; uniform float uShoalEnabled;
      uniform sampler2D uReefFoam; uniform float uSprayRain;
      uniform vec2 uReefOrigin,uReefForward,uReefSide; uniform vec4 uReefRect;
      uniform float uSkiffOn; uniform vec2 uSkiffCenter; uniform mat4 uSkiffLocal;
      uniform vec2 uSkiffSpans[${skiffWaterCount}];
      void main() {
        vec2 p = vWorld.xz;
        if(uSkiffOn>.5 && all(lessThan(abs(p-uSkiffCenter),vec2(2.4)))){
          vec3 q=(uSkiffLocal*vec4(vWorld,1.)).xyz;
          if(q.z>${skiffWaterMin} && q.z<${skiffWaterMax}){
            float f=(q.z-(${skiffWaterMin}))*${(skiffWaterCount-1)/(skiffWaterMax-skiffWaterMin)};
            int i=min(${skiffWaterCount-2},int(f));
            vec2 a=uSkiffSpans[i],b=uSkiffSpans[i+1];
            if(a.x<a.y && b.x<b.y){
              vec2 span=mix(a,b,fract(f));
              if(q.x>span.x && q.x<span.y)discard;
            }
          }
        } float a = atan(p.y,p.x); float rad=length(p);
        float shore=texture2D(uTide,vec2(a*.15915494+.5+.0009765625,.5)).r*110.;
        float ed=rad-shore;
        if(uShoalEnabled>.5){
          vec2 small=p-uShoalCenter;
          float b=atan(small.y,small.x);
          float sh=texture2D(uShoalTide,vec2(b*.15915494+.5+.0009765625,.5)).r*110.;
          float v=length(small)-sh;
          if(v<ed){ed=v;a=b;}
        }
        float d=max(0.,ed);
        float swell=dot(p,vec2(.55,.22))-uTime*.68+1.6*sin(dot(p,vec2(.071,-.125)));
        float sweeps=sin(swell);
        float crossWave=sin(dot(p,vec2(-.37,.54))-uTime*.83);
        float shallow=1.-smoothstep(.85,17.9,d);
        vec3 col=mix(uDeep,uBrine,1.-smoothstep(8.,34.,d));
        col=mix(col,uShallow,shallow*.84);
        float breakUp=smoothstep(-.40,.63,crossWave);
        float foam=smoothstep(.92,.992,sweeps)*breakUp*(.081+uStorm*.038);
        if(uSprayRain>0.){
          vec2 offset=p-uReefOrigin;
          vec2 uv=(vec2(dot(offset,uReefForward),dot(offset,uReefSide))-uReefRect.xy)*uReefRect.zw;
          if(all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){
            vec2 field=texture2D(uReefFoam,uv).rg;
            float exposure=field.r*uSprayRain;
            float chop=sin(dot(p,vec2(-1.09,1.66))+uTime*.26+1.2*crossWave);
            float curled=sin(swell+.44*chop+.27*crossWave);
            float tips=smoothstep(-.22,.72,chop);
            float wetRidge=smoothstep(.967-.021*exposure,.997-.006*exposure,curled)*breakUp*tips;
            foam=mix(foam,wetRidge*(.027+.214*exposure),field.g);
          }
        }
        col=mix(col,uFoam,foam*(1.-uNight*.45));
        col*= .98+sweeps*(.035+uStorm*.021)+crossWave*.035;
        // The narrow glints follow intersecting swells; lose contrast in rain and at distance.
        float glint=smoothstep(.71,.96,sweeps*.67+crossWave*.33);
        float nearGlint=1.-smoothstep(14.,55.,vDepth);
        float glitter=smoothstep(.87,.994,sweeps*.55+crossWave*.45);
        vec3 reflection=mix(vec3(.44,.77,.84),vec3(1.,.51,.18),uDusk);
        col+=reflection*(.095*glint+.54*glitter)*nearGlint*(1.-uNight*.73)*(1.-uStorm*.57);

        float rimA=1.-smoothstep(.15,.43,abs(ed-(.43+.17*sweeps)));
        float rimB=1.-smoothstep(.13,.30,abs(ed-(1.26+.26*crossWave)));
        float gaps=smoothstep(-.38,.22,sin(a*77.+.83*sin(a*37.))*.65+crossWave*.36);
        col=mix(col,uFoam,(rimA*.68+rimB*.30*gaps)*(1.-uNight*.42));
        col=mix(col,col*vec3(.31,.43,.65)+vec3(.007,.012,.027),uNight);
        col=mix(col,uFog,smoothstep(69.,145.,vDepth)*.73);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sea = mesh(new T.PlaneGeometry(680,460), mat);
  sea.rotation.x = -PI / 2; sea.position.y = seaHeight; return { sea, mat };
}
function makeWalkingPose(){
  let x=0,z=0,previous=-1,speed=0,phase=0;
  return (p:Point,elapsed:number,aboard:boolean)=>{
    const dt=previous<0?0:elapsed-previous, metres=previous<0?0:Math.hypot(p.x-x,p.z-z);
    x=p.x;z=p.z;previous=elapsed;
    if(aboard||metres>1.3){speed=0;phase=0;}
    else if(dt>0){
      speed=mix(speed,Math.min(15,metres/dt),1-Math.exp(-dt*12));
      phase=(phase+metres/(2.48+.65*fade(4.7,7.3,speed)))%1;
    }
    return {phase,speed};
  };
}
function makePlayer(){return {model:new T.Group()};}
function makeIntruder() {
  const group=new T.Group();
  const marks=new Clay();
  for(let i=0;i<2;i++){
    const z=1.94+i*.40, w=.65-i*.12;
    for (const q of [-1,1]) {
      const a=v3(0,.064,z+.18), b=v3(q*w,.064,z-.15), c=v3(q*w,.064,z-.01),d=v3(0,.064,z+.30);
      marks.tri(a,b,c,swatch.alert).tri(a,c,d,swatch.alert);
    }
  }
  const warning=sculpt(marks,warnMat); group.add(warning);
  return {group,warning};
}
function landmarkModels(){
  return {stele:makeStele(),...makeWinchRivage()};
}

function sceneryParts(){
  return {
    cliff:new T.BufferGeometry(),ashlar:new T.BufferGeometry(),plank:new T.BufferGeometry(),
    reef:rivageBakedGeometry('reef'),wreck:new T.BufferGeometry(),lantern:rivageBakedGeometry('lantern'),
    fork:rivageBakedGeometry('fork'),diamond:rivageBakedGeometry('diamond')
  };
}

function sites(s: State,dock:ReturnType<typeof landmarkModels>,reef:T.BufferGeometry,parts:ReturnType<typeof sceneryParts>|undefined,debris:DebrisParts) {
  const seed=s.seed, home=s.shelter, ruin=s.ruins, rack=s.rack;
  const out=new T.Group();
  const at=(p:Point, x=0, z=0) => heightAt(seed,p.x+x,p.z+z);
  // Le refuge est le vrai GLB rocheux, jamais les volumes de secours Clay.
  const homeRoof=mesh(new T.BufferGeometry()),homeStone=mesh(new T.BufferGeometry());
  homeRoof.position.set(home.x,at(home),home.z);homeStone.position.copy(homeRoof.position);
  out.add(homeRoof,homeStone);
  const stamps=vestigePlacements(seed,ruin,at,hash);
  // À distance, pas de faux volumes. Les 42 matrices s'appliquent seulement au vrai GLB.
  const ruinStones=mesh(new T.BufferGeometry());
  const stele=mesh(dock.stele);
  stele.position.set(ruin.x,at(ruin),ruin.z);
  out.add(stele,ruinStones);
  const skerry=new Clay();
  const shoreAngle=Math.atan2(rack.z,rack.x), coast=radiusAt(seed,shoreAngle), sway=shoreAngle+.115;
  for(let i=0;i<7;i++){
    const d=coast+9.4+i*.48, h=1.18+Math.sin(PI*i/6)*1.25;
    const x=Math.cos(sway+i*.021)*d,z=Math.sin(sway+i*.021)*d;
    const aspect=.85+hash(i,43,seed)*.35;
    skerry.shape(reef,0x596a76,x,.14,z,aspect,h,aspect*.87,.43,-.50+i*.13,-.31,.27);
    skerry.shape(debris.Flake,0xa3a694,x-.12,h*.68+.21,z-.14,aspect*.64,.21,aspect*.67,.15,.4,-.23,.16);
    skerry.shape(debris.Pebble,0xcfcebb,x-.44,.035,z+.21,aspect*.84,.074,aspect*.62,0,sway,.01,.16);
  }
  out.add(sculpt(skerry));

  const quay=new T.Group(),quayL=quayLayout(rack,(x,z)=>heightAt(seed,x,z));
  quay.position.set(...quayL.origin);quay.rotation.y=quayL.yaw;
  // Les seuls bois du quai sont les modules Blender montés par syncQuay.
  out.add(quay);
  const cloth=new T.Group(); cloth.position.set(-.03,2.66,1.37);quay.add(cloth);
  const sail=mesh(dock.sail);cloth.add(sail);
  const cargo=mesh(dock.cargo),winch=mesh(dock.winch);
  quay.add(winch,cargo);
  const corde=makeCordeTreuil(),rope=new T.Mesh(corde.geometry,corde.material);quay.add(rope);
  return {out,homeRoof,homeStone,cloth,sail,cargo,winch,rope,quay,quayL,quayFinished:false,ruinStones,stamps};
}

const tmpTilt=new T.Matrix4();
const tmpMat = new T.Matrix4(), tmpQuat = new T.Quaternion(), tmpPos = new T.Vector3(), tmpScale = new T.Vector3();
function placeMatrix(x:number,y:number,z:number,angle:number,scale:number,hide=false){
  tmpMat.compose(tmpPos.set(x,y,z),tmpQuat.setFromAxisAngle(pivotY,angle),tmpScale.setScalar(hide ? .0001 : scale)); return tmpMat;
}
function decorate(s: State,paths:[Point,Point][], turf:T.Material, ground:{grass:T.BufferGeometry,shingle:T.BufferGeometry}) {
  const out=new T.Group(), seed=s.seed;
  const spawn=s.spawn??s.player;
  const grasses=new T.InstancedMesh(ground.grass,turf,1350), shell=new T.InstancedMesh(ground.shingle,masonry,210);
  // Render after the opaque terrain, testing its depth without imprinting
  // individual blades into the contour pass.
  grasses.receiveShadow=true;grasses.renderOrder=100;
  turf.depthWrite=false;
  let countGrass=0,countShell=0;
  const accents=[0xc4bd84,0xa9b182,0xe2df9e,0x909c6e,0x9fba8b,0xc5c591,0xc8c8a9,0xacbc81];
  for(let i=0;i<3800;i++){
    const a=hash(i,531,seed)*TAU, r=Math.sqrt(hash(i,111,seed))*63;
    const around=i<780, aroundRuin=i>=780&&i<1090, aroundCoast=i>=1090&&i<1300;
    const x=around ? spawn.x+(hash(i,541,seed)-.5)*37 : aroundRuin ? s.ruins.x+(hash(i,541,seed)-.5)*31 : aroundCoast ? s.rack.x+(hash(i,541,seed)-.5)*23 : Math.cos(a)*r;
    const z=around ? spawn.z+(hash(i,147,seed)-.5)*29 : aroundRuin ? s.ruins.z+(hash(i,147,seed)-.5)*27 : aroundCoast ? s.rack.z+(hash(i,147,seed)-.5)*31 : Math.sin(a)*r;
    const h=heightAt(seed,x,z),d=pathDistance(x,z,paths);
    if(h<.28||dist({x,z}, s.shelter)<2.05||dist({x,z}, s.ruins)<2.13)continue;
    if(h>.77&&countGrass<1350&&d>.7+(Math.sin(x*.77)+Math.sin(z*.39))*.6){
      const ind=countGrass++;
      const style=grassVisualStyle(seed,i,x,z,hash);
      grasses.setMatrixAt(ind,placeMatrix(x,h,z,a,style.scale));
      grasses.setColorAt(ind,ink(accents[style.tint]));
    }
    if(countShell<210&&(h<1.38 || i%11===0&&d>2.4)){
      const ind=countShell++;
      shell.setMatrixAt(ind,placeMatrix(x,h-.014,z,a,.6+hash(i,143,seed)*.46));
      shell.setColorAt(ind,ink(h<1.38?0xddcead:0xa1ad8c));
    }
  }
  grasses.count=countGrass;shell.count=countShell;
  grasses.instanceMatrix.needsUpdate=true;grasses.computeBoundingSphere();
  out.add(grasses,...tileShoreDebris(shell));
  return out;
}
type NodeShape={ standing?:boolean;fall?:{age:number;angle:number}; x:number; z:number; y:number; scale:number; angle:number; id:string; decor:boolean };
type Slot={ shapes:NodeShape[]; alive:T.InstancedMesh; resource?:ResourceLookKey; spent?:T.InstancedMesh; crown?:T.InstancedMesh; cutMark?:T.InstancedMesh; coverage?:T.InstancedBufferAttribute; opacity:Float32Array; tints:T.Color[] };
function makeSlots(s:State, paths:[Point,Point][], leafMaterial:T.Material, g:{trunk:T.BufferGeometry,cutMark:T.BufferGeometry,crown:T.BufferGeometry,stump:T.BufferGeometry,logs:T.BufferGeometry,rocks:T.BufferGeometry,reeds:T.BufferGeometry,berry:T.BufferGeometry}) {
  const slots:Slot[]=[];
  const specs=[
    {f:(n:Node)=>n.kind==='bois'&&n.max>=5,alive:g.trunk,spent:g.stump,crown:g.crown,scale:1.04},
    {f:(n:Node)=>n.kind==='bois'&&n.max<5,alive:g.logs,scale:1.36,resource:'logs' as const},
    {f:(n:Node)=>n.kind==='pierre',alive:g.rocks,scale:1.48,resource:'rocks' as const},
    {f:(n:Node)=>n.kind==='fibre',alive:g.reeds,scale:1.28,resource:'reeds' as const},
    {f:(n:Node)=>n.kind==='baies',alive:g.berry,scale:1.12},
  ];
  const seed=s.seed;
  for(const def of specs){
    const all=s.nodes.filter(def.f);
    const shapes:NodeShape[]=all.map((n,i)=>({...n,y:heightAt(seed,n.x,n.z),scale:def.scale*(.83+hash(i+37,87,seed)*.36),angle:hash(i,87,seed)*.83-.40,decor:false}));
    if(def.crown){
      const spawn=s.spawn??s.player;
      const planted=[[-5.7,-8.1],[5.3,-8.7],[8.6,-7.0],[-8.75,-9.6],[-8.6,5.95],[7.95,7.3],[11.3,-1.65],[-10.4,8.35],[13.2,5.1],[-13.65,-5.95]];
      const grove=[[-5.7,-4.2],[5.3,-4.35],[8.6,-6.0],[-6.75,-7.8],[-8.6,1.25],[5.95,1.5],[8.7,1.65],[-8.4,-5.05]];
      for(let i=0;i<planted.length+grove.length;i++){
        const aroundSpawn=i<planted.length, p=aroundSpawn?spawn:s.ruins, q=aroundSpawn?planted[i]:grove[i-planted.length];
        const x=p.x+q[0],z=p.z+q[1],y=heightAt(seed,x,z);
        if(y<=.82||s.nodes.some(n=>dist(n,{x,z})<1.75)||pathDistance(x,z,paths)<2.55||dist(s.shelter,{x,z})<4.2)continue;
        shapes.push({x,y,z,scale:(aroundSpawn?.63:.45)+hash(i,87,seed)*.17,angle:-.35+hash(i,455,seed)*.75,id:'pinelette'+i,decor:true});
      }
    }
    if(!shapes.length)continue;
    const alive=new T.InstancedMesh(def.alive,masonry,shapes.length);
    const spent=def.spent ?new T.InstancedMesh(def.spent,masonry,shapes.length):undefined;
    // The instance attribute belongs to this seed's mesh, rather than the reusable crown template.
    const crownGeometry=def.crown?.clone();
    const coverage=crownGeometry?new T.InstancedBufferAttribute(new Float32Array(shapes.length).fill(1),1).setUsage(T.DynamicDrawUsage):undefined;
    if(crownGeometry&&coverage)crownGeometry.setAttribute('crownCoverage',coverage);
    const cutMark=def.crown?new T.InstancedMesh(g.cutMark,masonry,all.length):undefined;
    const crown=crownGeometry?new T.InstancedMesh(crownGeometry,leafMaterial,shapes.length):undefined;
    const tints:T.Color[]=[];
    for(let i=0;i<shapes.length;i++){
      const n=shapes[i],m=placeMatrix(n.x,n.y,n.z,n.angle,n.scale);
      const tint=new T.Color().setRGB(.83+hash(i,56,seed)*.17,.85+hash(i,14,seed)*.15,.84+hash(i,81,seed)*.15);
      tints.push(tint);
      alive.setMatrixAt(i,m);alive.setColorAt(i,tint);
      spent?.setMatrixAt(i,m);crown?.setMatrixAt(i,m);crown?.setColorAt(i,tint);
    }
    for(const inst of [alive,spent,crown,cutMark])if(inst){
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
      inst.frustumCulled=false; // syncSlots filtre chaque instance selon le cadrage.
    }
    slots.push({shapes,alive,resource:def.resource,spent,crown,cutMark,coverage,tints,opacity:new Float32Array(shapes.length).fill(1)});
  }
  return slots;
}
function syncSlots(chips:ReturnType<typeof rockChips>,camera:T.OrthographicCamera,slots:Slot[], s:State, p:Point, a:number, pitch:number, dt:number, spatialOnly:boolean, action:ActionPose,lisiereSite:Point|null){
  chips.begin();
  let clearedReeds=false;
  const nodes=new Map(s.nodes.map(n=>[n.id,n.left]));
  const sn=Math.sin(a), cs=Math.cos(a), slope=Math.sin(pitch), up=Math.cos(pitch);
  const h=worldHeight(s.seed,p.x,p.z);
  const reveal=1-Math.exp(-dt*10), conceal=1-Math.exp(-dt*18);
  // Les indices GPU changent avec le cadrage. La transparence reste liée au pin.
  const projected=new T.Vector3();
  for(const {shapes,alive,spent,crown,cutMark,coverage,opacity,tints,resource} of slots){
    let live=0,stumps=0,marks=0;
    for(let i=0;i<shapes.length;i++){
      const n=shapes[i], active=action?.node===n.id;
      // Preserve the last resource until the hand or blade makes contact.
      const taken=!n.decor&&!(nodes.get(n.id)!>0)&&!(active&&action.t<.51);
      const rock=resource==='rocks', reed=resource==='reeds';
      if(!taken||spatialOnly)n.fall=undefined;
      else if(n.standing&&(crown||rock||reed)){
        n.fall={age:0,angle:Math.atan2(n.x-p.x,n.z-p.z)-n.angle};
      }
      n.standing=!taken;
      const duration=crown?1.18:rock?.68:.54;
      if(n.fall&&(n.fall.age+=dt)>=duration)n.fall=undefined;
      if(taken&&!spent&&!n.fall)continue;
      const tree=crown&&!taken;
      projected.set(n.x,n.y+(tree?3:.45)*n.scale,n.z).applyMatrix4(camera.matrixWorldInverse);
      const margin=(tree?4.3:1.8)*n.scale;
      if(Math.abs(projected.x)>camera.right+margin||Math.abs(projected.y)>camera.top+margin)continue;
      const matrix=placeMatrix(n.x,n.y,n.z,n.angle,n.scale);
      const reedHeight=lisiereReedHeight(resource,n,lisiereSite);
      if(reedHeight!==1){matrix.scale(tmpScale.set(1,reedHeight,1));clearedReeds=true;}
      if(active&&!spatialOnly&&tree&&action.kind==='chop'&&action.t>.51){
        const recoil=(action.t-.51)/.49;
        matrix.multiply(tmpTilt.makeRotationX(.075*Math.sin(recoil*PI*3)*(1-recoil)));
      }
      if(taken){
        if(spent)spent.setMatrixAt(stumps++,matrix);
        if(!n.fall)continue;
        const t=n.fall.age/duration;
        if(rock){
          chips.burst(n.x,n.y,n.z,t);
          if(t>.24)continue;
          matrix.scale(tmpScale.setScalar(1-fade(0,.25,t)));
        }else{
          // Rotate about the foot, away from the cutter. Let the crown
          // rebound on impact before the branches contract into the stump.
          const f=Math.min(1,t/.72);
          const angle=(crown?1.52:1.28)*f*f-.095*Math.sin(PI*fade(.72,.86,t));
          matrix.multiply(tmpTilt.makeRotationY(n.fall.angle));
          matrix.multiply(tmpTilt.makeRotationX(angle));
          matrix.multiply(tmpTilt.makeRotationY(-n.fall.angle));
          matrix.scale(tmpScale.setScalar(Math.max(.001,1-fade(.79,1,t))));
        }
      }
      if(!taken&&cutMark&&!n.decor)cutMark.setMatrixAt(marks++,matrix);
      const index=live++;
      alive.setMatrixAt(index,matrix);
      alive.setColorAt(index,tints[i]);
      if(!coverage||!crown)continue;
      crown.setMatrixAt(index,matrix);
      crown.setColorAt(index,tints[i]);
      let target=1;
      const dx=n.x-p.x,dz=n.z-p.z,depth=dx*sn+dz*cs;
      if(depth>.22&&depth<10.25){
        const lateral=Math.abs(dx*cs-dz*sn), edge=2*n.scale+.98;
        const vertical=Math.abs((n.y+4.37*n.scale-h-1.12)*up-depth*slope);
        const amount=fade(.22,1.43,depth)*(1-fade(7.5,10.25,depth))
          *(1-fade(.88*n.scale+.62,edge,lateral))*(1-fade(1.38,2.75,vertical));
        target=1-.92*amount;
      }
      // A low frame rate must not restore a solid crown in one tick. Reduced motion uses only spatial falloff.
      const previous=opacity[i],delta=target-previous;
      const f=delta<0?conceal:reveal;
      const step=Math.sign(delta)*Math.min(Math.abs(delta),.225,Math.max(1/255,Math.abs(delta)*f));
      opacity[i]=spatialOnly?target:previous+step;
      coverage.setX(index,opacity[i]);
    }
    for(const inst of [alive,spent,crown,cutMark])if(inst){
      inst.count=inst===spent?stumps:inst===cutMark?marks:live;
      inst.instanceMatrix.needsUpdate=true;
      if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
    }
    if(coverage)coverage.needsUpdate=true;
  }
  return clearedReeds;
}
function contactTexture(){
  const n=32,b=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),v=Math.hypot((x+.5)/n-.5,(y+.5)/n-.5)*2;
    b[i+1]=b[i+2]=b[i]=255;b[i+3]=Math.round(255*Math.exp(-v*v*2.9)*(1-fade(.60,1,v)));
  }
  const t=new T.DataTexture(b,n,n,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
function contactPlane() { const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);return g; }
function alignToGround(s:State,x:number,z:number,ob:T.Object3D){
  const seed=s.seed,h=worldHeight(seed,x,z);
  ob.position.set(x,h+.033,z);
  const n=v3(worldHeight(seed,x-.44,z)-worldHeight(seed,x+.44,z),.88,worldHeight(seed,x,z-.44)-worldHeight(seed,x,z+.44)).normalize();
  ob.quaternion.setFromUnitVectors(pivotY,n);
}
function rainMesh(){
  const n=178,v=new Float32Array(n*6),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
  const material=new T.LineBasicMaterial({color:0xadc4d2, transparent:true, opacity:.29, depthWrite:false});
  const obj=new T.LineSegments(g,material);obj.frustumCulled=false;
  return {n,v,obj};
}
function sparkMesh(){
  const n=10,v=new Float32Array(n*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
  const material=new T.PointsMaterial({color:0xffb862, size:.095, transparent:true, opacity:.8, depthWrite:false});
  const obj=new T.Points(g,material);obj.frustumCulled=false;
  return {n,v,obj};
}

export function makeRenderer(canvas:HTMLCanvasElement,options:{alpineLab?:boolean;j6Lab?:true}={}) {
  const alpineLab=import.meta.env.DEV && import.meta.env.MODE==='alpine-lab' && options.alpineLab===true || import.meta.env.PROD && (import.meta.env.MODE==='production'||import.meta.env.MODE==='alpine-candidate'||import.meta.env.MODE==='duskvarn-union-candidate') && options.alpineLab===true;
  const labReader=alpineLab?createCanonicalLabReader():undefined;
  let ordinaryProofGeneration=0,ordinaryProofPreparing=false,ordinaryProofDrawing=false;
  let ordinaryProof:Readonly<{binding:IdentifiedOrdinaryRenderBinding;receipt:IdentifiedOrdinaryRenderReceipt;current():boolean}>|undefined;
  let ordinaryDisplayBinding:IdentifiedOrdinaryRenderBinding|undefined;
  function invalidateOrdinaryRenderProof(){if(labReader){ordinaryProofGeneration++;ordinaryProof=undefined;}}
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping; renderer.toneMappingExposure=1.07;
  const stage=new T.Scene(), sky=color(0xa6b8ad), fog=new T.Fog(0x9caea6,65,136);
  const benchAssiseDisplay=createBenchAssiseDisplay(stage);
  let benchAssiseFrameOwner:State|undefined,benchAssiseFrameKey='',benchAssisePreviewKey='',benchAssisePreparedKey='';
  canvas.dataset.benchAssises='attente';
  const benchAssiseAsset=createAtelierAssetSlot(n=>makeBenchAssises(constructionRetryUrl(new URL('./assets/assises-etabli-v3.glb',import.meta.url).href,n)),status=>{canvas.dataset.benchAssises=status;canvas.dispatchEvent(new Event('bench-assises-status'));});
  // Static compile-time guard keeps both pack URLs out of unadmitted builds.
  // The shared admission additionally requires the actual query for DEV LAB,
  // and the renderer caller explicitly opts in.
  const j6Lab=(import.meta.env.DEV&&import.meta.env.MODE==='j6-lab'||import.meta.env.PROD&&(import.meta.env.MODE==='production'||import.meta.env.MODE==='j6-release-candidate'||import.meta.env.MODE==='duskvarn-union-candidate'))&&j6FeatureEnabled&&options.j6Lab===true;
  let j6Runtime:ReturnType<typeof createJ6LiveRenderLab>|undefined,j6Promise:Promise<boolean>|undefined;
  if(j6Lab)canvas.dataset.j6LabStatus='waiting';
  async function loadJ6Lab(){
    if(!j6Lab)return false;if(j6Promise)return j6Promise;
    canvas.dataset.j6LabStatus='loading';
    return j6Promise=(async()=>{let loaded=false;try{
      if(!j6Runtime){const m=await import('./construction-j6-live-render-lab.ts');if(dead)return false;j6Runtime=m.createJ6LiveRenderLab(stage);}
      loaded=await j6Runtime.load();return loaded;
    }catch{return false;}finally{j6Promise=undefined;canvas.dataset.j6LabStatus=loaded&&j6Runtime?.status()==='ready'?'ready':'error';canvas.dispatchEvent(new Event('j6-lab-status'));}})();
  }

  stage.background=sky;stage.fog=fog;
  const chalkBatch=createChalkBatch(stage);
  const ferrures=makeFerrureBatch(stage);
  function setFerrures(placed:readonly FerrureVisualFoot[],previewFeet:readonly FerrureVisualFoot[],valid:boolean,key:string){
    ferrures.set(placed,previewFeet,valid,key);
    const count=ferrures.counts();canvas.dataset.ferrurePieds=String(count.placedCount);canvas.dataset.ferrurePreview=String(count.previewCount);
  }
  const setChalk=(marks:readonly ChalkVisualMark[],ground:ChalkGround,key:string)=>{
    const count=String(chalkBatch.set(marks,ground,key));
    if(canvas.dataset.chalkMarks!==count)canvas.dataset.chalkMarks=count;
  };
  const lens=new T.OrthographicCamera(-12,12,12,-12,.18,176);
  const postcardLens=new T.OrthographicCamera(-78,78,66,-66,.18,260);
  const titleLayer=1;
  postcardLens.layers.set(titleLayer);
  let titleFrame='';
  const sun=new T.DirectionalLight(0xffdb9c,2.1);
  const fill=new T.HemisphereLight(0xe4d9b8,0x69787b,1.66);
  const lantern=new T.PointLight(0xffa455,0,9.0,1.52);
  stage.add(sun,fill,lantern,sun.target);
  const finish=coastalFinish(renderer),soilPaint=paintedGround();
  const compact=window.matchMedia('(pointer: coarse)').matches;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(compact?512:1024);
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.5,far:115});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.055;
  sun.shadow.radius=compact?1:1.75;
  function castSolid(o:T.Object3D){
    if(o instanceof T.Mesh&&!Array.isArray(o.material)&&!o.material.transparent)o.castShadow=true;
  }
  const {sea,mat:seaMat}=makeSea();stage.add(sea);
  for(const ob of [sea,sun,fill])ob.layers.enable(titleLayer);
  const gl=renderer.getContext();
  const windGrass=brushWind(grassMat,.50,.16), windCrown=brushWind(masonry,6.35,.27,gl.getParameter(gl.SAMPLES)>1?'samples':'hash');
  const groundShadows=contactTexture(), disk=contactPlane();
  const shadowMat=new T.MeshBasicMaterial({map:groundShadows,color:0x18272b,transparent:true,opacity:.66,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  const skiff=makeSkiff();stage.add(skiff.group);
  const canotMeshes={hull:skiff.rooflessHull,port:skiff.oars[0],starboard:skiff.oars[1]};
  let waterHull=skiff.rooflessHull.geometry,waterSlices=skiffSlices(waterHull);
  let shoalScene:T.Group|undefined,seaScenery:T.Group|undefined,shoreFox:T.Mesh|undefined;
  let shoalDetail:'silhouette'|'visite'|null=null;
  let citeScene:ReturnType<typeof makeCiteScene>|undefined;
  canvas.dataset.citeOuvrage='attente';
  const citeAsset=createCiteAssetSlot(async attempt=>{const {makeCiteBlender}=await import('./cite-blender.ts');return makeCiteBlender(citeRetryUrl(new URL('./assets/cite-ouvrage.glb',import.meta.url).href,attempt));},status=>{canvas.dataset.citeOuvrage=status==='blender'?'chargement':status;});
  canvas.dataset.halleCite='attente';
  const halleAsset=createCiteAssetSlot(async attempt=>{const {makeHalleBlender}=await import('./halle-blender.ts');return makeHalleBlender(citeRetryUrl(new URL('./assets/halle-cite.glb',import.meta.url).href,attempt));},status=>{canvas.dataset.halleCite=status==='blender'?'chargement':status;});
  let gouletOuvrages:ReturnType<typeof makeGouletOuvrages>|undefined;
  canvas.dataset.aulnaieOuvrages='attente';
  const aulnaieAsset=createAulnaieAssetSlot(async attempt=>{const {makeAulnaieBlender}=await import('./aulnaie-blender.ts');return makeAulnaieBlender(aulnaieRetryUrl(new URL('./assets/ouvrages-aulnaie.glb',import.meta.url).href,attempt));},status=>{canvas.dataset.aulnaieOuvrages=status==='blender'?'chargement':status;});
  let gouletGestes:ReturnType<typeof makeGouletGestesVisual>|undefined;
  canvas.dataset.gouletGestes='attente';
  const gestesAsset=createGouletGestesAssetSlot(async attempt=>{const {makeGouletGestesBlender}=await import('./goulet-gestes-blender.ts');return makeGouletGestesBlender(gouletGestesRetryUrl(new URL('./assets/gestes-goulet.glb',import.meta.url).href,attempt));},status=>{canvas.dataset.gouletGestes=status==='blender'?'chargement':status;});
  const quaiClochesAsset=createCiteAssetSlot(attempt=>makeQuaiCloches(citeRetryUrl(new URL('../art/da-public-2212/quai-cloches/QuaiCloches.glb',import.meta.url).href,attempt)),()=>{});
  const calcaireAsset=createCalcaireAssetSlot(async attempt=>{const {makeCalcaireBlender}=await import('./calcaire-blender.ts');return makeCalcaireBlender(calcaireRetryUrl(new URL('./assets/calcaire-detache.glb',import.meta.url).href,attempt));});
  function syncCalcaireStatus(){if(canvas.dataset.calcaireAiguilles!==undefined||canvas.dataset.calcaireLame!==undefined)canvas.dataset.calcaireModele=calcaireAsset.status();else delete canvas.dataset.calcaireModele;}
  let bancVeillemer:T.InstancedMesh|undefined;
  canvas.dataset.poissonsVeillemer='attente';canvas.dataset.poissonsVeillemerVisibles='0';
  const poissonsAsset=createPoissonSlot(attempt=>makePoissonBlender(aulnaieRetryUrl(new URL('./assets/poisson-veillemer.glb',import.meta.url).href,attempt)),status=>{canvas.dataset.poissonsVeillemer=status==='blender'?'chargement':status;});
  canvas.dataset.optiqueAmers='attente';canvas.dataset.optiqueAmersVisibles='0';
  const optiqueAsset=createOptiqueSlot(attempt=>makeOptiqueAmers(aulnaieRetryUrl(new URL('./assets/optique-amers.glb',import.meta.url).href,attempt)),status=>{canvas.dataset.optiqueAmers=status;});
  let groundState:State|undefined;
  let cableRig:ReturnType<typeof makeCableRig>|undefined,cableState:State|undefined;
  let cableBasketAsset:Awaited<ReturnType<typeof makeCableBasket>>|undefined;
  let basketAttempted=false,basketLoading=false,basketFailed=false,basketAttempts=0;
  let cableStationAsset:Awaited<ReturnType<typeof makeCableStations>>|undefined;
  let stationLoadAttempted=false,stationLoading=false,stationFailed=false,stationAttempts=0;
  let tetherAsset:Awaited<ReturnType<typeof makeCableTether>>|undefined,tetherAttempted=false,tetherLoading=false,tetherFailed=false,tetherAttempts=0;
  canvas.dataset.bacCable='aucun';canvas.dataset.bacPierres='0';canvas.dataset.bacVisible='non';canvas.dataset.stationsCable='aucun';canvas.dataset.tetherCable='aucun';canvas.dataset.tetherVisible='non';
  const notifyCable=()=>queueMicrotask(()=>canvas.dispatchEvent(new Event('cable-model-status')));
  function basketStatus(mode:string,count='0',visible='non'){
    const changed=canvas.dataset.bacCable!==mode;canvas.dataset.bacCable=mode;
    if(canvas.dataset.bacPierres!==count)canvas.dataset.bacPierres=count;
    if(canvas.dataset.bacVisible!==visible)canvas.dataset.bacVisible=visible;
    if(changed)notifyCable();
  }
  function stationStatus(mode:string){if(canvas.dataset.stationsCable!==mode){canvas.dataset.stationsCable=mode;notifyCable();}}
  function preloadCableBasket(retry=false){
    if(dead||cableBasketAsset||basketLoading||(basketAttempted&&!retry))return;
    basketAttempted=basketLoading=true;basketFailed=false;basketStatus('chargement');
    const attempt=++basketAttempts;
    void constructionDeadline(async()=>{const {makeCableBasket}=await import('./bac-cable-blender.ts');return makeCableBasket(constructionRetryUrl(new URL('./assets/bac-cable.glb',import.meta.url).href,attempt));}).then(asset=>{
      if(dead){asset.dispose();return;}cableBasketAsset=asset;if(cableState)syncCable(cableState);
    }).catch(()=>{if(!dead){basketFailed=true;basketStatus('indisponible');}}).finally(()=>{basketLoading=false;});
  }
  function preloadCableStations(retry=false){
    if(dead||cableStationAsset||stationLoading||(stationLoadAttempted&&!retry))return;
    stationLoadAttempted=stationLoading=true;stationFailed=false;stationStatus('chargement');
    const attempt=++stationAttempts;
    void constructionDeadline(async()=>{const {makeCableStations}=await import('./stations-blender.ts');return makeCableStations(constructionRetryUrl(new URL('./assets/stations-cable.glb',import.meta.url).href,attempt));}).then(asset=>{
      if(dead){asset.dispose();return;}cableStationAsset=asset;if(cableState)syncCable(cableState);
    }).catch(()=>{if(!dead){stationFailed=true;stationStatus('indisponible');}}).finally(()=>{stationLoading=false;});
  }
  function tetherStatus(mode:string){if(mode!=='blender')canvas.dataset.tetherVisible='non';if(canvas.dataset.tetherCable!==mode){canvas.dataset.tetherCable=mode;notifyCable();}}
  function preloadCableTether(retry=false){
    if(dead||tetherAsset||tetherLoading||(tetherAttempted&&!retry))return;
    tetherAttempted=tetherLoading=true;tetherFailed=false;tetherStatus('chargement');
    const attempt=++tetherAttempts;
    void constructionDeadline(async()=>{const {makeCableTether}=await import('./tether-goulet-blender.ts');return makeCableTether(constructionRetryUrl(new URL('./assets/cable-goulet.glb',import.meta.url).href,attempt));}).then(asset=>{
      if(dead){asset.dispose();return;}tetherAsset=asset;if(cableState)syncCable(cableState);
    }).catch(()=>{if(!dead){tetherFailed=true;tetherStatus('indisponible');}}).finally(()=>{tetherLoading=false;});
  }
  function syncCable(s:State){
    if(!cableRig||!cableRig.root.visible)return;
    canvas.dataset.cableSeed=String(s.seed);
    if(cableStationAsset){if(cableRig.setStations(cableStationAsset.model))stationStatus('blender');else{cableStationAsset.dispose();cableStationAsset=undefined;stationFailed=true;stationStatus('indisponible');}}
    else stationStatus(stationFailed?'indisponible':'chargement');
    if(tetherAsset){cableRig.setTether(tetherAsset.model);tetherStatus('blender');}else tetherStatus(tetherFailed?'indisponible':'chargement');
    if(cableBasketAsset)cableRig.setBasket(cableBasketAsset.model);
    const c=s.cable,phase=c?.phase,braked=!!c&&(c.phase==='descente'||c.phase==='retour')&&c.braked,pose=worldCablePose(s);
    const motion=cableRig.update(pose,phase,braked,reduced),shown=!!cableBasketAsset&&!!cableStationAsset&&!!tetherAsset&&pose.visible;
    const tetherVisible=tetherAsset&&cableStationAsset&&pose.visible?'oui':'non';if(canvas.dataset.tetherVisible!==tetherVisible)canvas.dataset.tetherVisible=tetherVisible;
    basketStatus(cableBasketAsset?'blender':basketFailed?'indisponible':'chargement',shown?String(pose.load):'0',shown?'oui':'non');
    if(canvas.dataset.stationsMotion!==motion)canvas.dataset.stationsMotion=motion;
  }
  let pier: T.Mesh|undefined;
  let pierState:State|undefined;
  let pierAsset:Awaited<ReturnType<typeof makePier>>|undefined;
  let buildPier:typeof pierGeometry|undefined;
  let pierAttempted=false,pierLoading=false,pierFailed=false,pierAttempts=0;
  const pierStatus=(status:string)=>{if(canvas.dataset.ponton!==status){canvas.dataset.ponton=status;queueMicrotask(()=>canvas.dispatchEvent(new Event('ponton-status')));}};
  pierStatus('chargement');
  function preloadPier(retry=false){
    if(dead||pierAsset||pierLoading||(pierAttempted&&!retry))return;
    pierAttempted=pierLoading=true;pierFailed=false;pierStatus('chargement');
    const attempt=++pierAttempts;
    void constructionDeadline(async()=>{
      const {makePier,pierGeometry}=await import('./ponton-blender.ts');
      const asset=await makePier(constructionRetryUrl(new URL('./assets/ponton-goulet.glb',import.meta.url).href,attempt));
      return {...asset,build:pierGeometry};
    }).then(asset=>{
      if(dead){asset.dispose();return;}
      pierAsset=asset;buildPier=asset.build;if(pierState)applyPier(pierState);
    }).catch(()=>{if(!dead){pierFailed=true;pierStatus('indisponible');}})
      .finally(()=>{pierLoading=false;});
  }
  function applyPier(s:State){
    if(pier||!seaScenery||!pierAsset||!buildPier)return;
    try{
      const dock=s.chart.docks.shoal,g=buildPier(pierAsset.model,dock);
      pier=new T.Mesh(g,pierAsset.model.PlankA.material);pier.name='Ponton historique · Blender';pier.receiveShadow=true;
      pier.position.set(dock.land.x,0,dock.land.z);seaScenery.add(pier);
      canvas.dataset.pontonSeed=String(s.seed);pierStatus('blender');
    }catch(error){
      pierAsset.dispose();pierAsset=undefined;buildPier=undefined;pierFailed=true;pierStatus('indisponible');
      console.warn('Ponton Blender indisponible',error);
    }
  }
  let reserveAsset:Awaited<ReturnType<typeof makeReserveBasalte>>|undefined;
  let reserveAttempted=false,reserveLoading=false,reserveAttempts=0;
  canvas.dataset.reserveHauteModele='masquee';
  function preloadReserve(retry=false){
    if(dead||reserveAsset||reserveLoading||(reserveAttempted&&!retry))return;
    reserveAttempted=reserveLoading=true;const attempt=++reserveAttempts;
    canvas.dataset.reserveHauteTransport='chargement';
    void import('./reserve-basalte-blender.ts').then(async({makeReserveBasalte})=>{
      const asset=await constructionDeadline(()=>makeReserveBasalte(constructionRetryUrl(new URL('./assets/reserve-basalte.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      reserveAsset=asset;shared.add(asset.model.geometry);canvas.dataset.reserveHauteTransport='blender';
    }).catch(()=>{if(!dead)canvas.dataset.reserveHauteTransport='indisponible';/* Le même modèle dédié Blender synchrone reste utilisable. */})
      .finally(()=>{reserveLoading=false;});
  }
  /** Le fret d'un carnet n'est jamais le fret du suivant, même si la seed est identique.
   * Les assets réutilisables restent chargés ; la première frame rattache le nouveau State. */
  function invalidateCableSnapshot(s:State){
    if(!cableState||cableState===s)return;
    if(cableRig)cableRig.root.visible=false;
    cableState=undefined;delete canvas.dataset.cableSeed;
    basketStatus('aucun');stationStatus('aucun');tetherStatus('aucun');canvas.dataset.stationsMotion='repos';
  }
  function cleanCable(){if(cableRig){stage.remove(cableRig.root);cableRig.dispose();cableRig=undefined;cableState=undefined;delete canvas.dataset.cableSeed;stationStatus('aucun');tetherStatus('aucun');canvas.dataset.stationsMotion='repos';basketStatus('aucun');}}
  function cleanShoal(){
    // Detach borrowed meshes before generic LOD cleanup; the loader owns geometry, material and texture.
    if(citeScene&&citeAsset.model())canvas.dataset.citeOuvrage='attente';
    citeScene?.detachBlender();citeScene?.detachHalle();if(halleAsset.model())canvas.dataset.halleCite='attente';delete canvas.dataset.citeToits;
    if(gouletOuvrages&&aulnaieAsset.model())canvas.dataset.aulnaieOuvrages='attente';
    gouletOuvrages?.detachBlender();
    if(gouletGestes&&gestesAsset.model())canvas.dataset.gouletGestes='attente';
    gouletGestes?.detachBlender();
    if(bancVeillemer){shoalScene?.remove(bancVeillemer);bancVeillemer.dispose();bancVeillemer=undefined;canvas.dataset.poissonsVeillemer='attente';canvas.dataset.poissonsVeillemerVisibles='0';}
    if(shoalScene){
      detachCalcaire(shoalScene,aiguillesCalcaireName);
      stage.remove(shoalScene);disposeTree(shoalScene);
      const mats=new Set<T.Material>();
      shoalScene.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);});
      for(const m of mats)m.dispose();
      shoalScene=undefined;
    }
    delete canvas.dataset.calcaireAiguilles;syncCalcaireStatus();canvas.dataset.optiqueAmersVisibles='0';
    citeScene=undefined;gouletOuvrages=undefined;gouletGestes=undefined;delete canvas.dataset.aiguillesLevier;delete canvas.dataset.aiguillesTablier;delete canvas.dataset.veillemerCordage;delete canvas.dataset.citeCaisson;delete canvas.dataset.aulnaieDigue;delete canvas.dataset.veillemerOuvrage;shoalDetail=null;
  }
  function disposeReserveBake(m:T.Mesh){
    if(m.geometry===reserveAsset?.model.geometry)return;
    const material=m.material;
    if(material instanceof T.MeshPhysicalMaterial){material.map?.dispose();material.dispose();}
    m.geometry.dispose();
  }
  function cleanSeaScenery(){delete canvas.dataset.amersRivage;delete canvas.dataset.amersOptiquesTriangles;cleanCable();if(seaScenery){const optics=seaScenery.getObjectByName('Optiques maritimes Blender');if(optics instanceof T.Mesh&&optics.material instanceof T.MeshBasicMaterial){optics.material.map?.dispose();optics.material.dispose();}if(shoreFox&&shoreFox.geometry!==reserveAsset?.model.geometry){seaScenery.remove(shoreFox);disposeReserveBake(shoreFox);}stage.remove(seaScenery);disposeTree(seaScenery);seaScenery=undefined;shoreFox=undefined;pier=undefined;pierState=undefined;delete canvas.dataset.pontonSeed;pierStatus(pierFailed?'indisponible':'chargement');canvas.dataset.reserveHaute='masquee';canvas.dataset.reserveHauteModele='masquee';}}
  function seaMarks(s:State){
    const c=new Clay(), glints=new Clay();
    const stone=s.chart.reef;
    for(let i=0;i<8;i++){
      const angle=i*TAU/8, dx=s.chart.forward.x*Math.cos(angle)*stone.alongRadius*.70+s.chart.side.x*Math.sin(angle)*stone.acrossRadius*.58;
      const dz=s.chart.forward.z*Math.cos(angle)*stone.alongRadius*.70+s.chart.side.z*Math.sin(angle)*stone.acrossRadius*.58;
      c.shape(parts.reef,i%3?0x515e69:0x626e76,stone.center.x+dx,.23+hash(i,8,s.seed)*.45,stone.center.z+dz,
        1.1+hash(i,15,s.seed)*1.3,1.05+hash(i,11,s.seed)*.55,1.43,.2,angle,.17,.26);
    }
    const surf=(a:number,r:number)=>v3(stone.center.x+r*(s.chart.forward.x*Math.cos(a)*stone.alongRadius+s.chart.side.x*Math.sin(a)*stone.acrossRadius),.034,
      stone.center.z+r*(s.chart.forward.z*Math.cos(a)*stone.alongRadius+s.chart.side.z*Math.sin(a)*stone.acrossRadius));
    // Broken pale crests trace the actual reef envelope. Windings face above the water; no glowing ring or safe route is implied.
    for(let i=0;i<32;i++){
      if(i%7===2||i%7===3)continue;
      const a=i/32*TAU,b=(i+.95)/32*TAU, center=(a+b)*.5;
      const out=.989+.016*Math.sin(i*1.73), near=.906+.026*Math.sin(i*.89);
      const left=surf(a,.965),right=surf(b,.965),ridge=surf(center,out),curl=surf(center,near);
      glints.tri(left,curl,ridge,i%4===0?0x9ebfb9:0x6da09c)
        .tri(ridge,curl,right,i%4===0?0x81b0a7:0x487d85);
      if(i%4===0)glints.tri(surf(center+.015,1.01),surf(center+.091,1.014),surf(center+.022,1.035),0x6b9898);
    }
    const dock=s.chart.docks.shoal,tow=v3(dock.berth.x,.18,dock.berth.z);
    const bearing=dock.departHeading,sn=Math.sin(bearing),cs=Math.cos(bearing);
    // The amber pair sits to seaward, within the real berth envelope. Leave a visible opening for the skiff.
    for(const sign of [-1,1]){
      // Stagger the pair slightly so it still reads as two posts from the default, nearly side-on camera.
      const seaward=1.53+sign*.56;
      const x=tow.x+sn*seaward+cs*1.29*sign,z=tow.z+cs*seaward-sn*1.29*sign;
      c.shape(parts.lantern,0xffffff,x,0,z,1,1,1,0,bearing,0,0);
    }
    for(const [name,route] of Object.entries(s.chart.routes))for(const b of route){
      c.shape(name==='chenal'?parts.fork:parts.diamond,0xffffff,b.x,0,b.z,1,1,1,0,0,0,0);
    }
    const optics=makeMaritimeOptics(s.chart);
    seaScenery=new T.Group();seaScenery.add(mesh(c.geometry()),mesh(glints.geometry(),lampMat),optics);
    shoreFox=makeReserveBasalteBaked();seaScenery.add(shoreFox);
    canvas.dataset.reserveHauteModele='blender-synchrone';
    shoreFox.position.set(s.shoal.reserve.x,worldHeight(s.seed,s.shoal.reserve.x,s.shoal.reserve.z),s.shoal.reserve.z);
    stage.add(seaScenery);
    canvas.dataset.amersRivage='blender';
    canvas.dataset.amersOptiquesTriangles=String(optics.geometry.index!.count/3);
  }
  const clochesGrain=new T.Object3D();
  function showShoal(s:State,elapsed:number,excursionDetail?:'visite'|'silhouette'){
    const x=s.chart.centers.shoal.x,z=s.chart.centers.shoal.z;
    const d=Math.hypot(s.player.x-x,s.player.z-z);
    // During an excursion, the world player stays at the historical handoff.
    // Use the caller's actual-camera LOD and never infer active land interactions.
    const detail=excursionDetail??(s.region==='shoal'||d<61||(shoalDetail==='visite'&&d<68)?'visite':'silhouette');
    const local=!excursionDetail&&s.region==='shoal'&&s.shoalVisited&&!atSea(s);
    if(detail!==shoalDetail){
      cleanShoal();shoalScene=makeShoalVisual(s.seed,detail,shoalModels);
      if(detail==='visite'){
        gouletOuvrages=makeGouletOuvrages(s.seed);shoalScene.add(gouletOuvrages.group);void aulnaieAsset.request();
        void poissonsAsset.request();
        gouletGestes=makeGouletGestesVisual(s.seed);shoalScene.add(gouletGestes.group);void gestesAsset.request();
        citeScene=makeCiteScene(s.seed);shoalScene.add(citeScene.root);void citeAsset.request();void halleAsset.request();
        const air=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffe6a3}),clochesVents.length*4);
        air.name='cloches-courants';air.frustumCulled=false;air.raycast=()=>{};shoalScene.add(air);

      }
      shoalScene.position.set(x,0,z);stage.add(shoalScene);shoalDetail=detail;
    }
    if(detail==='visite'&&shoalScene){void calcaireAsset.request();const part=calcaireAsset.model()?.AiguilleCalcaire;canvas.dataset.calcaireAiguilles=part?String(mountAiguilles(shoalScene,part,s.seed).count):'0';syncCalcaireStatus();}
    if(shoalDetail==='visite'&&(s.veillemerPonton||s.cite?.ouvrage==='ponton'))void optiqueAsset.request();
    if(gouletOuvrages){const model=aulnaieAsset.model();if(model)gouletOuvrages.useBlender(model);const shown=gouletOuvrages.sync(s,parts.lantern,optiqueAsset.model());if(model){canvas.dataset.aulnaieOuvrages='blender';canvas.dataset.aulnaieDigue=shown.digue;canvas.dataset.veillemerOuvrage=shown.veillemer;canvas.dataset.aiguillesTablier=s.aiguillesServiceOpen?'abaisse':'absent';}}
    if(gouletGestes){const model=gestesAsset.model();if(model)gouletGestes.useBlender(model);const shown=gouletGestes.sync(s);if(model){canvas.dataset.gouletGestes='blender';canvas.dataset.aiguillesLevier=shown.levier;canvas.dataset.veillemerCordage=shown.cordage;}}
    if(shoalScene&&shoalDetail==='visite'){
      const model=poissonsAsset.model();if(model&&!bancVeillemer){bancVeillemer=makeBancVeillemer(model,VEILLEMER_PASSAGE.z);shoalScene.add(bancVeillemer);canvas.dataset.poissonsVeillemer='blender';}
      if(bancVeillemer)bancVeillemer.visible=!s.veillemerPassage&&!s.veillemerPonton;
      canvas.dataset.poissonsVeillemerVisibles=bancVeillemer?.visible?'9':'0';
    }
    const air=shoalScene?.getObjectByName('cloches-courants') as T.InstancedMesh|undefined;
    if(air){
      air.visible=!excursionDetail&&s.region==='shoal'&&Math.hypot(s.player.x-x+22,s.player.z-z+15)<29;
      if(air.visible)clochesVents.forEach((v,i)=>{
        const h=worldHeight(s.seed,x+v.x,z+v.z);
        for(let j=0;j<4;j++){
          const drift=clochesDrift(elapsed+i*.5,j,reduced);
          clochesGrain.position.set(v.x+drift.x,h+drift.y,v.z+drift.z);
          clochesGrain.scale.set(drift.scale*1.6,drift.scale*.46,drift.scale*.77);
          clochesGrain.updateMatrix();air.setMatrixAt(i*4+j,clochesGrain.matrix);
        }
      });
      if(air.visible)air.instanceMatrix.needsUpdate=true;
    }
    if(citeScene){const hall=halleAsset.model();if(hall){citeScene.useHalle(hall);canvas.dataset.halleCite='blender';}const model=citeAsset.model();if(model){citeScene.useBlender(model);canvas.dataset.citeOuvrage='blender';}const place=citeScene.sync(s,parts.lantern,optiqueAsset.model());const roofs=citeScene.toitsVisibles();if(canvas.dataset.citeToits!==roofs)canvas.dataset.citeToits=roofs;if(canvas.dataset.citeCaisson!==place)canvas.dataset.citeCaisson=place;}
    const amerAulnaie=gouletOuvrages?.group.getObjectByName('AmerAulnaie'),amerCite=citeScene?.root.getObjectByName('AmerCite');
    canvas.dataset.optiqueAmersVisibles=String(Number(!!(amerAulnaie?.visible&&amerAulnaie.getObjectByName('OptiqueAmers')))+Number(!!(citeScene?.root.visible&&amerCite?.visible&&amerCite.getObjectByName('OptiqueAmers'))));
    if(!seaScenery)seaMarks(s);
    pierState=s;preloadPier();
    applyPier(s);
    if(local&&s.shoal.reserve.left>0)preloadReserve();
    if(shoreFox){
      if(reserveAsset&&shoreFox.geometry!==reserveAsset.model.geometry){
        disposeReserveBake(shoreFox);
        shoreFox.geometry=reserveAsset.model.geometry;
        shoreFox.material=reserveAsset.model.material;
        canvas.dataset.reserveHauteModele='blender';
      }
      shoreFox.visible=s.shoal.reserve.left>0&&detail==='visite';
    }
    const reserve=shoreFox?.visible?'visible':'masquee';
    if(canvas.dataset.reserveHaute!==reserve)canvas.dataset.reserveHaute=reserve;
    if(detail==='visite'){
      if(!cableRig){cableRig=makeCableRig(worldCableRoute(s));stage.add(cableRig.root);}
      cableRig.root.visible=true;cableState=s;
      if(local)preloadCableBasket();preloadCableStations();preloadCableTether();syncCable(s);
    }else if(cableRig){
      cableRig.root.visible=false;cableState=undefined;delete canvas.dataset.cableSeed;basketStatus('aucun');stationStatus('aucun');tetherStatus('aucun');
      if(canvas.dataset.stationsMotion!=='repos')canvas.dataset.stationsMotion='repos';
    }
    seaMat.uniforms.uShoalEnabled.value=1;
  }
  const entity=makePlayer(), beast=makeIntruder();stage.add(entity.model,beast.group);
  const defeat=defeatMotion(beast.group,beast.warning),stoneBurst=rockChips();
  stage.add(stoneBurst.mesh);
  const playerShadow=mesh(disk,shadowMat), enemyShadow=mesh(disk,shadowMat), fireShadow=mesh(disk,shadowMat);
  playerShadow.scale.set(2.07,1,1.45);enemyShadow.scale.set(3.43,1,2.18);fireShadow.scale.set(2.82,1,2.52);
  stage.add(playerShadow,enemyShadow,fireShadow);
  const rain=rainMesh(), sparks=sparkMesh();stage.add(rain.obj,sparks.obj);
  // The cut mark and decorative fragments are exact static Blender GLB buffers.
  // No network wait or primitive stand-in can hide the harvestability cue.
  const debrisParts=makeDebris(),cutMark=debrisParts.CutMark;
  canvas.dataset.debrisRivage='blender';
  // Keep the GLB model contract separate from procedural harvest accents.
  const foliage={trunk:rivageBakedGeometry('trunk'),crown:rivageBakedGeometry('crown'),stump:rivageBakedGeometry('stump'),logs:rivageBakedGeometry('logs'),rocks:rivageBakedGeometry('rocks'),reeds:rivageBakedGeometry('reeds'),berry:rivageBakedGeometry('berry')};
  const farmEmpty=new T.BufferGeometry(),bed=farmEmpty,mill=farmEmpty,blade=farmEmpty,crops=farmEmpty,flax=farmEmpty,berries=farmEmpty,stack=farmEmpty;
  const covers=[new T.BufferGeometry(),new T.BufferGeometry()] as const, fencing=new T.BufferGeometry(), base=new T.BufferGeometry(), flame=makeRivageFlame();
  const roofVeil=masonry.clone();roofVeil.transparent=true;roofVeil.opacity=.31;roofVeil.depthWrite=false;
  const dock=landmarkModels();
  canvas.dataset.stele="blender";
  const shoalModels={basalt:rivageBakedGeometry('basalt'),bent:rivageBakedGeometry('bent')};
  const ground={grass:rivageBakedGeometry('grass'),shingle:rivageBakedGeometry('shingle')};
  const shared=new Set([...Object.values(debrisParts),bed,mill,blade,crops,flax,berries,stack,disk,...Object.values(shoalModels),...Object.values(dock),...Object.values(ground),...Object.values(foliage),...covers,fencing,base,flame]);
  const previewMat=ghostMat.clone(), signalMat=glintMat.clone();
  const preview=new T.Group();stage.add(preview);preview.visible=false;
  const assistWitness=createConstructionAssistWitness(stage),constructionClueDisplay=createConstructionDiagnosticDisplay(stage);
  let clueOwner:State|undefined,constructionClues:readonly ConstructionClue[]=[];
  function clearAssistFrame(){assistWitness.clear();delete canvas.dataset.constructionAssistPreview;}
  const ringGeo=new T.RingGeometry(.96,1.018,24,1);ringGeo.rotateX(-PI/2);
  const crossGeo=new T.RingGeometry(.83,.90,4,1);crossGeo.rotateX(-PI/2);
  const goodLine=mesh(ringGeo,signalMat),badLine=mesh(crossGeo,signalMat);
  goodLine.position.y=.075;badLine.position.y=.076;badLine.rotation.y=PI/4;
  const ghostMark=new T.Group();ghostMark.add(goodLine,badLine);preview.add(ghostMark);
  // Selection outline only: never a visible replacement board or collision mesh.
  const floorOutlineGeo=new T.BufferGeometry().setFromPoints([
    v3(-.749,0,-.71535),v3(.749,0,-.71535),v3(.749,0,.717),v3(-.749,0,.717)]);
  const floorOutline=new T.LineLoop(floorOutlineGeo,new T.LineBasicMaterial({color:0xffe6a3,depthWrite:false}));
  stage.add(floorOutline);floorOutline.visible=false;
  const ghosts:Record<Kind,T.Group>={auvent:new T.Group(),caillebotis:new T.Group(),casier:new T.Group(),jardin:new T.Group(),scierie:new T.Group(),etabli:new T.Group(),feu:new T.Group(),mur:new T.Group(),porte:new T.Group(),fenetre:new T.Group(),toit:new T.Group()};
  const fireGhost=mesh(base,previewMat);
  ghosts.feu.add(fireGhost,mesh(flame,previewMat));
  const gardenGhost=mesh(bed,previewMat);
  const sawGhost=mesh(mill,previewMat),bladeGhost=mesh(blade,previewMat);
  bladeGhost.position.y=bladeHeight;
  ghosts.jardin.add(gardenGhost);ghosts.scierie.add(sawGhost,bladeGhost);
  const sawmillMoveWitness=createSawmillMoveWitness(stage,preview,ghosts.scierie,sawGhost,bladeGhost,previewMat);
  const crateMoveWitness=createCrateMoveWitness(stage,preview,ghosts.casier,previewMat);
  let doorGhost:ReturnType<typeof doorVisual>|undefined,fenetreGhost:T.Mesh|undefined;
  let canopyGhost:ReturnType<typeof canopyVisual>|undefined,canopyVeil:T.MeshStandardMaterial|undefined;
  const canopySight=makeCanopySightTest(),canopyTarget=new T.Vector3();
  const wallGhost=mesh(fencing,previewMat);ghosts.mur.add(wallGhost);
  const roofGhostFrame=mesh(covers[0],previewMat),roofGhostCloth=mesh(covers[1],previewMat);
  const previewClothMat=previewMat.clone();previewClothMat.side=T.DoubleSide;previewClothMat.forceSinglePass=true;
  ghosts.toit.add(roofGhostFrame,roofGhostCloth);
  for(const g of Object.values(ghosts)) {g.visible=false;g.renderOrder=5;preview.add(g);}
  const structures=new Map<string,{b:State['buildings'][number],root:T.Group,atelier?:T.Mesh,garden?:T.Mesh,saw?:T.Mesh,cutter?:T.Mesh,produce?:T.Mesh,fruit?:T.Mesh,roof?:T.Mesh,roofFrame?:T.Mesh,fire?:T.Mesh,hearth?:T.Mesh,wall?:T.Mesh,fenetre?:T.Mesh,fenetreII?:boolean,door?:ReturnType<typeof doorVisual>,canopy?:ReturnType<typeof canopyVisual>}>();
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let land:T.Group|null=null, slots:Slot[]=[], landmarks:ReturnType<typeof sites> | undefined;
  let alpineActorGround:((x:number,z:number)=>number)|null=null;
  let labSurface:typeof import('./massif-surface-material.ts')|undefined,labHost:CanonicalAlpineHost|undefined,labHostPromise:Promise<CanonicalAlpineHost|null>|undefined,alpineSea:ReturnType<typeof createCanonicalAlpineSea>|undefined,alpineShown:T.Object3D|null=null;
  const alpineHidden=new Map<T.Object3D,boolean>();let alpineShoreBefore=0,alpineSprayBefore=0;
  let mountainEligible=false,mountainWanted=false,mountainOffset=-.65,mountainMode:'close'|'overview'|'refused'='close';
  function resetMountain(){mountainEligible=false;mountainWanted=false;mountainMode='close';mountainOffset=-.65;}
  function applyAlpineMountain(){
    // This branch is explicitly DEV-only. The usual lens is already fitted/posed.
    if(!mountainWanted){if(mountainMode!=='refused')mountainMode='close';return;}
    const nearY=(lens.top-lens.bottom)/2,near={left:lens.left,right:lens.right,top:lens.top,bottom:lens.bottom,position:lens.position.clone(),quaternion:lens.quaternion.clone()};
    const restore=()=>{lens.left=near.left;lens.right=near.right;lens.top=near.top;lens.bottom=near.bottom;lens.position.copy(near.position);lens.quaternion.copy(near.quaternion);lens.updateProjectionMatrix();lens.updateMatrixWorld(true);mountainWanted=false;mountainMode='refused';};
    const {width,height}=canvas.getBoundingClientRect(),y=mountainRequestedY(width,height,nearY),model=heroDisplay.model();if(!y||!model||!applyMountainProjection(lens,focus,y,width,height,azimuth+mountainOffset)){restore();return;}
    const initial=projectNaufrageBody(model,lens,width,height);if(!initial?.inside){restore();return;}
    const chosen=fitMountainSilhouette(nearY,y,initial.height);if(!chosen){restore();return;}
    if(chosen!==y&&!applyMountainProjection(lens,focus,chosen,width,height,azimuth+mountainOffset)){restore();return;}
    const final=chosen===y?initial:projectNaufrageBody(model,lens,width,height);
    if(!final?.inside||final.height<MOUNTAIN_MIN_ACTOR_PX){restore();return;}mountainMode='overview';
  }
  function labMountainView(){
    const active=()=>!dead&&mountainEligible&&!!alpineShown&&alpineShown.visible;
    return Object.freeze({
      mode(){return active()?mountainMode:null;},
      select(want:boolean,side:-1|1=-1){if(!active()||(side!==-1&&side!==1))return false;mountainWanted=want;mountainMode='close';mountainOffset=side*.65;return true;},
      snapshot(){if(!active())return null;const model=heroDisplay.model(),bounds=canvas.getBoundingClientRect();return {mode:mountainMode,cameraId:lens.uuid,projection:lens.projectionMatrix.toArray(),inverse:lens.matrixWorldInverse.toArray(),halfY:(lens.top-lens.bottom)/2,width:bounds.width,height:bounds.height,body:model?projectNaufrageBody(model,lens,bounds.width,bounds.height):null};},
      pick(clientX:number,clientY:number){if(!active())return null;const terrain=alpineShown?.getObjectByName('massif-terrain-layer');return terrain?pickMountainTerrain(terrain,lens,canvas.getBoundingClientRect(),clientX,clientY):null;}
    });
  }
  let stateSeed=-1, liveSeed=-1, azimuth=0, angleTarget=0, zoomFactor=.84, zoomTarget=.84, viewWidth=-1,viewHeight=-1,pixel=-1;
  let elapsed=0,heading=0,init=false,hasFrame=false,dead=false,anchorWasBuild=false, pitchNow=.76;
  let fendGroundSeed=0,fendClock=0,fendWorld:State|undefined;
  const fendMotion={dt:0,ground:(x:number,z:number)=>heightAt(fendGroundSeed,x,z)};
  let fend:Awaited<ReturnType<typeof import('./fend-sel-blender.ts')['makeBlenderFend']>>|undefined;
  let fendLoading=false,fendAttempted=false,fendAttempts=0;
  canvas.dataset.fendSel='attente';
  function preloadFend(retry=false){
    if(dead||fend||fendLoading||(fendAttempted&&!retry))return;
    fendLoading=fendAttempted=true;canvas.dataset.fendSel='chargement';
    const attempt=++fendAttempts;
    void lisiereDeadline(async()=>{
      const {makeBlenderFend}=await import('./fend-sel-blender.ts');
      return makeBlenderFend(lisiereRetryUrl(new URL('./assets/fend-sel.glb',import.meta.url).href,attempt));
    }).then(asset=>{
      if(dead){asset.dispose();return;}
      fend=asset;beast.group.add(asset.scene);canvas.dataset.fendSel='blender';
    }).catch(()=>{if(!dead)canvas.dataset.fendSel='indisponible';}).finally(()=>{fendLoading=false;});
  }
  canvas.dataset.casier=canvas.dataset.bench=canvas.dataset.ateliers=canvas.dataset.caillebotisTriangles='attente';
  const casierAsset=createAtelierAssetSlot(async n=>(await import('./casier-blender.ts')).makeCrate(
    constructionRetryUrl(new URL('./assets/casier.glb',import.meta.url).href,n)),v=>canvas.dataset.casier=v);
  const benchAsset=createAtelierAssetSlot(async n=>(await import('./etabli-blender.ts')).makeWorkbench(
    constructionRetryUrl(new URL('./assets/etabli.glb',import.meta.url).href,n)),v=>canvas.dataset.bench=v);
  const ateliersAsset=createAtelierAssetSlot(async n=>(await import('./ateliers-blender.ts')).makeAteliers(
    constructionRetryUrl(new URL('../art/da-public-2212/ateliers/Ateliers.glb',import.meta.url).href,n)),v=>{
      canvas.dataset.ateliers=v;canvas.dispatchEvent(new Event('ateliers-model-status'));
    });
  canvas.dataset.floorBearingModel='attente';
  const floorBearingAsset=createAtelierAssetSlot(n=>makeFloorBearing(
    constructionRetryUrl(new URL('./assets/caillebotis-porteur.glb',import.meta.url).href,n)),status=>{
      canvas.dataset.floorBearingModel=status;canvas.dispatchEvent(new Event('floor-bearing-status'));
    });
  const trianglesAsset=createAtelierAssetSlot(n=>makeTrianglePack(
    constructionRetryUrl(new URL('./assets/caillebotis-triangles.glb',import.meta.url).href,n)),v=>canvas.dataset.caillebotisTriangles=v);
  canvas.dataset.j2Model='attente';
  const j2Asset=createAtelierAssetSlot(n=>makeJ2Pack(
    constructionRetryUrl(new URL('./assets/construction-j2-060.glb',import.meta.url).href,n)),status=>{canvas.dataset.j2Model=status;});
  canvas.dataset.j3Model='attente';
  const j3Asset=createAtelierAssetSlot(n=>makeJ3Pack(
    constructionRetryUrl(new URL('./assets/construction-j3-terrasse.glb',import.meta.url).href,n)),status=>{canvas.dataset.j3Model=status;});
  const j2Root=new T.Group(),j2GhostRoot=new T.Group(),j2GhostMat=previewMat.clone();
  const j3Root=new T.Group(),j3GhostRoot=new T.Group(),j3GhostMat=previewMat.clone();
  stage.add(j2Root,j2GhostRoot,j3Root,j3GhostRoot);
  let j3Mounted='',j3GhostMounted='',j3PreviewParent:T.Group|undefined,j3Ghost:{parentId:string;platform:Platform;valid:boolean}|null=null;
  function clearOwnedJ3(){j3Root.clear();j3Mounted='';delete canvas.dataset.j3Mounted;delete canvas.dataset.j3Rendus;delete canvas.dataset.j3Poses;delete canvas.dataset.j3MountState;}
  function clearGhostJ3(){clearJ3Preview(j3GhostRoot,j3PreviewParent);j3PreviewParent=undefined;j3GhostMounted='';j3GhostRoot.visible=false;delete canvas.dataset.j3Preview;delete canvas.dataset.j3PreviewPoses;delete canvas.dataset.j3PreviewKey;delete canvas.dataset.j3PreviewParent;delete canvas.dataset.j3PreviewBounds;delete canvas.dataset.j3PreviewFrame;}

  let j2Mounted='',j2GhostMounted='',j2Ghost:{platform:Platform,ramp:boolean,rampOnly:boolean,valid:boolean}|null=null;
  const j2InstancePoses=(g:T.Group)=>g.children.map(m=>({name:m.name,pose:[...m.position.toArray(),m.rotation.y]}));
  function syncJ2(s:State){
    const visible=s.region==='home'&&!atSea(s),ordinary=s.j2?.kits.filter(k=>!k.extension)??[];j2Root.visible=visible;
    if(!ordinary.length||!visible){
      j2Root.clear();j2Mounted='';delete canvas.dataset.j2Mounted;delete canvas.dataset.j2Rendus;delete canvas.dataset.j2Poses;
    }else{
      void j2Asset.request();const pack=j2Asset.asset()?.model,key=j2MountKey(s);
      if(pack&&key!==j2Mounted){
        j2Root.clear();let ok=true,posts=0,decks=0,ramps=0;
        for(const k of ordinary){
          const plan=planPlatform(k,(x,z)=>constructionGround(s,x,z)),g=new T.Group();g.name=k.id;
          if(!plan.ok||!mountJ2(g,pack,plan.platform,!!k.ramp)){ok=false;break;}
          j2Root.add(g);posts+=4;decks++;ramps+=Number(!!k.ramp);
        }
        if(ok){j2Mounted=key;canvas.dataset.j2Mounted=key;canvas.dataset.j2Rendus=[posts,decks,ramps].join('|');canvas.dataset.j2Poses=JSON.stringify(j2Root.children.map(g=>({id:g.name,parts:j2InstancePoses(g as T.Group)})));}
        else{j2Root.clear();j2Mounted='';delete canvas.dataset.j2Mounted;delete canvas.dataset.j2Rendus;delete canvas.dataset.j2Poses;}
      }
    }
    j2GhostRoot.visible=visible&&!!j2Ghost;
    if(!visible||!j2Ghost){clearJ2(j2GhostRoot);j2GhostMounted='';delete canvas.dataset.j2Preview;delete canvas.dataset.j2PreviewPoses;delete canvas.dataset.j2PreviewKey;delete canvas.dataset.j2PreviewBounds;delete canvas.dataset.j2PreviewFrame;}
    else{
      void j2Asset.request();const pack=j2Asset.asset()?.model;
      // Only genuine authored components, same sockets and exact pivot as placed.
      j2GhostMat.color.setHex(j2Ghost.valid?0x58d9a8:0xe37c6c);
      const key=j2PreviewKey(j2Ghost.platform,j2Ghost.ramp,j2Ghost.rampOnly);
      if(key!==j2GhostMounted){if(mountJ2(j2GhostRoot,pack,j2Ghost.platform,j2Ghost.ramp,j2GhostMat,j2Ghost.rampOnly))j2GhostMounted=key;else j2GhostMounted='';}
      canvas.dataset.j2Preview=j2GhostMounted===key?(j2Ghost.valid?'valide':'refuse'):j2Asset.status();
      if(j2GhostMounted===key){canvas.dataset.j2PreviewPoses=JSON.stringify(j2InstancePoses(j2GhostRoot));canvas.dataset.j2PreviewKey=key;}else{delete canvas.dataset.j2PreviewPoses;delete canvas.dataset.j2PreviewKey;delete canvas.dataset.j2PreviewBounds;delete canvas.dataset.j2PreviewFrame;}
    }
  }
  function syncJ3(s:State){
    const visible=s.region==='home'&&!atSea(s),owned=s.j2?.kits.filter(k=>!!k.extension)??[];
    j3Root.visible=visible;
    if(!visible||!owned.length)clearOwnedJ3();
    else{
      void j2Asset.request();void j3Asset.request();
      const j2=j2Asset.asset()?.model,j3=j3Asset.asset()?.model,key=j3MountKey(s);
      if(!j2||!j3){clearOwnedJ3();canvas.dataset.j3MountState='attente';}
      else if(key!==j3Mounted){
        clearOwnedJ3();let ok=true;const ground=(x:number,z:number)=>constructionGround(s,x,z);
        for(const k of owned){
          const parent=planPlatform(k,ground),child=parent.ok?planExtension(parent.platform,ground):undefined,g=new T.Group();g.name=k.id;
          if(!k.ramp||!parent.ok||!child?.ok||!mountJ3(g,j2,j3,parent.platform,child.platform)){ok=false;break;}
          j3Root.add(g);
        }
        if(ok){j3Mounted=key;canvas.dataset.j3Mounted=key;canvas.dataset.j3MountState='blender';canvas.dataset.j3Rendus=[8*owned.length,2*owned.length,owned.length].join('|');canvas.dataset.j3Poses=JSON.stringify(j3Root.children.map(g=>({id:g.name,extension:owned.find(k=>k.id===g.name)!.extension!.id,parts:j2InstancePoses(g as T.Group)})));}
        else{clearOwnedJ3();canvas.dataset.j3MountState='indisponible';}
      }
    }
    // Any invalidation restores the actual paid closed parent immediately.
    if(j3PreviewParent)j3PreviewParent.visible=true;
    if(!visible||!j3Ghost||s.j2?.on){if(!visible||s.j2?.on)j3Ghost=null;clearGhostJ3();return;}
    const k=s.j2?.kits.find(k=>k.id===j3Ghost!.parentId),key=j3PreviewKey(s,j3Ghost.parentId,j3Ghost.platform);
    if(!k||!key){j3Ghost=null;clearGhostJ3();return;}
    void j2Asset.request();void j3Asset.request();const j2=j2Asset.asset()?.model,j3=j3Asset.asset()?.model;
    const parentGroup=j2Mounted===j2MountKey(s)?j2Root.children.find(g=>g.name===k.id) as T.Group|undefined:undefined;
    if(!j2||!j3||!parentGroup){clearGhostJ3();canvas.dataset.j3Preview=j2Asset.status()==='indisponible'||j3Asset.status()==='indisponible'?'indisponible':'chargement';return;}
    if(key!==j3GhostMounted||parentGroup!==j3PreviewParent){
      clearGhostJ3();const ground=(x:number,z:number)=>constructionGround(s,x,z),parent=planPlatform(k,ground),native=previewJ3Extension(s,k.id);
      if(!native.platform||j3PreviewKey(s,k.id,native.platform)!==key||!parent.ok||!validateExtension(parent.platform,j3Ghost.platform,ground)||!mountJ3Preview(j3GhostRoot,parentGroup,j2,j3,parent.platform,j3Ghost.platform,j3GhostMat)){canvas.dataset.j3Preview='refuse';return;}
      j3Ghost.valid=j3Ghost.valid&&native.ok;j3GhostMounted=key;j3PreviewParent=parentGroup;
    }
    parentGroup.visible=false;j3GhostRoot.visible=true;j3GhostMat.color.setHex(j3Ghost.valid?0x58d9a8:0xe37c6c);
    canvas.dataset.j3Preview=j3Ghost.valid?'valide':'refuse';canvas.dataset.j3PreviewKey=key;canvas.dataset.j3PreviewParent=k.id;canvas.dataset.j3PreviewPoses=JSON.stringify(j2InstancePoses(j3GhostRoot));
  }
  function syncElevated(s:State){syncJ2(s);syncJ3(s);}
  function frameJ3Preview(){
    if(!j3GhostRoot.visible||!j3GhostMounted){delete canvas.dataset.j3PreviewBounds;delete canvas.dataset.j3PreviewFrame;return;}
    const viewport=canvas.getBoundingClientRect(),hud=document.getElementById('hud')?.getBoundingClientRect(),panel=document.getElementById('build-panel')?.getBoundingClientRect(),notice=document.getElementById('notice');
    let bounds=projectJ2Bounds(j3GhostRoot,lens,viewport);
    if(!bounds||!hud||!panel){canvas.dataset.j3PreviewFrame='obscured';return;}
    if(viewport.width<=380&&viewport.height<=520&&viewport.height>viewport.width){
      const correction=j2FrameCorrection(bounds,viewport,hud,panel);
      if(correction){const cx=(lens.left+lens.right)/2,cy=(lens.top+lens.bottom)/2,w=(lens.right-lens.left)*correction.scale,h=(lens.top-lens.bottom)*correction.scale;
        const x=cx-correction.dx*w/viewport.width,y=cy+correction.dy*h/viewport.height;lens.left=x-w/2;lens.right=x+w/2;lens.bottom=y-h/2;lens.top=y+h/2;lens.updateProjectionMatrix();bounds=projectJ2Bounds(j3GhostRoot,lens,viewport)??bounds;}
    }
    const toast=notice&&!notice.hidden?[notice.getBoundingClientRect()]:[];
    canvas.dataset.j3PreviewBounds=JSON.stringify(bounds);canvas.dataset.j3PreviewFrame=j2BoundsExposed(bounds,viewport,hud,panel,...toast)?'visible':'obscured';
  }
  function frameJ2Preview(){
    if(!j2GhostRoot.visible||!j2GhostMounted){delete canvas.dataset.j2PreviewBounds;delete canvas.dataset.j2PreviewFrame;return;}
    const viewport=canvas.getBoundingClientRect(),hud=document.getElementById('hud')?.getBoundingClientRect(),panel=document.getElementById('build-panel')?.getBoundingClientRect();
    let bounds=projectJ2Bounds(j2GhostRoot,lens,viewport);
    if(!bounds||!hud||!panel){canvas.dataset.j2PreviewFrame='obscured';return;}
    if(viewport.width<=380&&viewport.height<=520&&viewport.height>viewport.width){
      const correction=j2FrameCorrection(bounds,viewport,hud,panel);
      if(correction){
        const cx=(lens.left+lens.right)/2,cy=(lens.top+lens.bottom)/2;
        const w=(lens.right-lens.left)*correction.scale,h=(lens.top-lens.bottom)*correction.scale;
        const x=cx-correction.dx*w/viewport.width,y=cy+correction.dy*h/viewport.height;
        lens.left=x-w/2;lens.right=x+w/2;lens.bottom=y-h/2;lens.top=y+h/2;lens.updateProjectionMatrix();
        bounds=projectJ2Bounds(j2GhostRoot,lens,viewport)??bounds;
      }
    }
    canvas.dataset.j2PreviewBounds=JSON.stringify(bounds);
    canvas.dataset.j2PreviewFrame=j2BoundsExposed(bounds,viewport,hud,panel)?'visible':'obscured';
  }
  canvas.dataset.stationUpgrades='attente';
  const stationUpgradeAsset=createAtelierAssetSlot(async n=>makeStationUpgrades(
    constructionRetryUrl(new URL('./assets/ateliers-ameliorations.glb',import.meta.url).href,n)),status=>{
      canvas.dataset.stationUpgrades=status;canvas.dispatchEvent(new Event('station-upgrades-status'));
    });
  const atelierGhosts:Partial<Record<AtelierKind,T.Mesh>>={};
  const ownedAtelierGeometries=new Set<T.BufferGeometry>();
  function bindAtelier(kind:AtelierKind,up:boolean,root:T.Group,m:T.Mesh|undefined,ghost=false,angleSol?:number,bearing=false){
    if(kind==='caillebotis'&&angleSol!==undefined){
      void trianglesAsset.request();
      const variant=triangleVariant(trianglesAsset.asset()?.model,angleSol);
      if(variant){shared.add(variant.part.geometry);ownedAtelierGeometries.add(variant.part.geometry);}
      return {mesh:mountTriangle(root,m,variant,ghost?previewMat:undefined),part:variant?.part,label:variant?variant.part.name:'aucun',stationUpgrade:undefined};
    }
    if(m&&m.name.startsWith('Caillebotis')){root.remove(m);m=undefined;}
    if(kind==='caillebotis'){
      void ateliersAsset.request();
      if(bearing&&!ghost)void floorBearingAsset.request();
      const {part}=floorVariant(bearing&&!ghost,ateliersAsset.asset()?.model,floorBearingAsset.asset());
      if(part){shared.add(part.geometry);ownedAtelierGeometries.add(part.geometry);}
      return {mesh:mountAtelierPart(root,m,part,ghost?previewMat:undefined),part,label:part?'caillebotis':'aucun',stationUpgrade:undefined};
    }
    if(kind==='casier')void casierAsset.request();
    else{
      if(up)void ateliersAsset.request();
      if(!up||!ateliersAsset.asset())void benchAsset.request();
    }
    const model=atelierVariant(kind,up,{bench:benchAsset.asset()?.model,casier:casierAsset.asset()?.model,pack:ateliersAsset.asset()?.model});
    if(model.part){shared.add(model.part.geometry);ownedAtelierGeometries.add(model.part.geometry);}
    const nouvelle=kind==='etabli'?stationVariant('Etabli',up,model.part,stationUpgradeAsset.asset()?.parts,model.label==='II'):undefined;
    const part=nouvelle?.part??model.part;
    if(part)shared.add(part.geometry);
    return {mesh:mountAtelierPart(root,m,part,ghost?previewMat:undefined),...model,stationUpgrade:nouvelle?.label};
  }
  const statusOfAtelier=(kind:AtelierKind,up:boolean,angleSol?:number)=>kind==='casier'?casierAsset.status():
    kind==='caillebotis'&&angleSol!==undefined?trianglesAsset.status():kind==='caillebotis'||up?ateliersAsset.status():benchAsset.status();
  let gardenModel:Awaited<ReturnType<typeof makeGarden>>|undefined;
  let gardenWanted=false,gardenLoading=false,gardenAttempted=false,gardenAttempts=0;
  canvas.dataset.potager='attente';
  gardenGhost.visible=false;
  function preloadGarden(retry=false){
    gardenWanted=true;
    if(gardenModel||gardenLoading||dead||(gardenAttempted&&!retry))return;
    gardenAttempted=gardenLoading=true;canvas.dataset.potager='chargement';
    const attempt=++gardenAttempts;
    void import('./potager-blender.ts').then(async({makeGarden})=>{
      const asset=await constructionDeadline(()=>makeGarden(constructionRetryUrl(new URL('./assets/potager.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      gardenModel=asset;
      gardenGhost.geometry=asset.model.bed.geometry;
      for(const part of Object.values(asset.model))shared.add(part.geometry);
      gardenGhost.visible=true;canvas.dataset.potager='blender';
    }).catch(()=>{if(!dead)canvas.dataset.potager='indisponible';})
      .finally(()=>{gardenLoading=false;});
  }
  let sawmillModel:Awaited<ReturnType<typeof makeSawmill>>|undefined;
  let sawmillWanted=false,sawmillLoading=false,sawmillAttempted=false,sawmillAttempts=0;
  canvas.dataset.scierie='attente';
  sawGhost.visible=bladeGhost.visible=false;
  function preloadSawmill(retry=false){
    sawmillWanted=true;
    if(sawmillModel||sawmillLoading||dead||(sawmillAttempted&&!retry))return;
    sawmillAttempted=sawmillLoading=true;canvas.dataset.scierie='chargement';
    const attempt=++sawmillAttempts;
    void import('./scierie-blender.ts').then(async({makeSawmill})=>{
      const asset=await constructionDeadline(()=>makeSawmill(constructionRetryUrl(new URL('./assets/scierie.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      sawmillModel=asset;
      sawGhost.geometry=asset.model.base.geometry;bladeGhost.geometry=asset.model.blade.geometry;
      for(const part of Object.values(asset.model))shared.add(part.geometry);
      sawGhost.visible=bladeGhost.visible=true;canvas.dataset.scierie='blender';
    }).catch(()=>{if(!dead)canvas.dataset.scierie='indisponible';})
      .finally(()=>{sawmillLoading=false;});
  }
  let vestigesAsset:Awaited<ReturnType<typeof makeVestiges>>|undefined;
  let vestigesLoading=false,vestigesAttempted=false,vestigesAttempts=0;
  canvas.dataset.creteVestige="attente";
  canvas.dataset.vestiges='aucun';canvas.dataset.vestigesTransport='attente';
  function preloadVestiges(retry=false){
    if(vestigesAsset||vestigesLoading||dead||(vestigesAttempted&&!retry))return;
    vestigesAttempted=vestigesLoading=true;canvas.dataset.creteVestige="chargement";canvas.dataset.vestigesTransport="chargement";
    const attempt=++vestigesAttempts;
    void import('./vestiges-blender.ts').then(async({makeVestiges})=>{
      const asset=await lisiereDeadline(()=>makeVestiges(lisiereRetryUrl(new URL('./assets/vestiges-rivage.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      vestigesAsset=asset;canvas.dataset.vestigesTransport="blender";
    }).catch(()=>{if(!dead)canvas.dataset.creteVestige=canvas.dataset.vestigesTransport="indisponible";})
      .finally(()=>{vestigesLoading=false;});
  }
  function syncVestiges(s:State){
    const near=s.region==='home'&&!atSea(s)&&dist(s.player,s.ruins)<20;
    if(near)preloadVestiges();
    const model=vestigesAsset?.model;
    if(model&&landmarks&&landmarks.ruinStones.material!==model.material){
      const shape=mergeVestiges(model,landmarks.stamps);
      landmarks.ruinStones.geometry.dispose();
      landmarks.ruinStones.geometry=shape;
      landmarks.ruinStones.material=model.material;
    }
    const mode=near?(model&&landmarks?.ruinStones.material===model.material?'blender':vestigesAttempted&&!vestigesLoading?'indisponible':'chargement'):'aucun';
    if(canvas.dataset.vestiges!==mode)canvas.dataset.vestiges=mode;
  }
  let refugeModel:Awaited<ReturnType<typeof makeRockRefuge>>|undefined;
  let refugeAttempted=false,refugeLoading=false,refugeFailed=false,refugeAttempts=0;
  canvas.dataset.refugeRoche='attente';canvas.dataset.refugeTransport='attente';
  function preloadRefuge(retry=false){
    if(dead||refugeModel||refugeLoading||(refugeAttempted&&!retry))return;
    refugeAttempted=refugeLoading=true;refugeFailed=false;canvas.dataset.refugeRoche=canvas.dataset.refugeTransport='chargement';
    const attempt=++refugeAttempts;
    void import('./refuge-blender.ts').then(async({makeRockRefuge})=>{
      const asset=await constructionDeadline(()=>makeRockRefuge(constructionRetryUrl(new URL('./assets/refuge-roche.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      refugeModel=asset;canvas.dataset.refugeTransport='blender';
      shared.add(asset.model.body.geometry);shared.add(asset.model.roof.geometry);
    }).catch(()=>{if(!dead){refugeFailed=true;canvas.dataset.refugeRoche=canvas.dataset.refugeTransport='indisponible';}})
      .finally(()=>{refugeLoading=false;});
  }
  let hearthModel:Awaited<ReturnType<typeof makeHearth>>|undefined;
  let hearthWanted=false,hearthLoading=false,hearthAttempted=false,hearthFailed=false,hearthAttempts=0;
  const hearthSource=()=>hearthModel?'blender':loadedParts?'rivage':hearthFailed?'indisponible':'chargement';
  const hearthReady=()=>hearthSource()==='blender'||hearthSource()==='rivage';
  function updateHearthSource(){canvas.dataset.foyer=hearthSource();}
  canvas.dataset.foyer='chargement';
  canvas.dataset.foyerPreview='aucun';
  canvas.dataset.foyerFlamme='aucune';
  function preloadHearth(retry=false){
    hearthWanted=true;
    if(dead||hearthModel||hearthLoading||(hearthAttempted&&!retry))return;
    hearthAttempted=hearthLoading=true;hearthFailed=false;updateHearthSource();
    const attempt=++hearthAttempts;
    void import('./foyer-blender.ts').then(async({makeHearth})=>{
      const asset=await constructionDeadline(()=>makeHearth(constructionRetryUrl(new URL('./assets/foyer.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      hearthModel=asset;shared.add(asset.base.geometry);
      // Seule la base est concernée : l'aperçu garde son matériau de pose.
      fireGhost.geometry=asset.base.geometry;
      updateHearthSource();
    }).catch(()=>{if(!dead){hearthFailed=true;updateHearthSource();}})
      .finally(()=>{hearthLoading=false;});
  }
  let shelterModel:Awaited<ReturnType<typeof makeShelter>>|undefined;
  let shelterLoading=false,shelterAttempted=false,shelterFailed=false,shelterAttempts=0;
  const roofSource=()=>shelterModel?'blender':loadedParts?'rivage':shelterFailed?'indisponible':'chargement';
  const recoveredSource=()=>recoveredModel?'blender':loadedParts?'rivage':recoveredFailed?'indisponible':'chargement';
  const roofReady=()=>roofSource()==='blender'||roofSource()==='rivage';
  const recoveredReady=()=>recoveredSource()==='blender'||recoveredSource()==='rivage';
  function updateRoofSource(){canvas.dataset.toit=roofSource();if(recoveredAttempted)canvas.dataset.voileRefuge=recoveredSource();}
  canvas.dataset.toit='chargement';
  canvas.dataset.toitPreview='aucun';
  function preloadShelter(retry=false){
    if(dead||shelterModel||shelterLoading||(shelterAttempted&&!retry))return;
    shelterAttempted=shelterLoading=true;shelterFailed=false;updateRoofSource();
    const attempt=++shelterAttempts;
    void import('./toit-blender.ts').then(async({makeShelter})=>{
      const asset=await constructionDeadline(()=>makeShelter(constructionRetryUrl(new URL('./assets/abri.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      shelterModel=asset;
      shared.add(asset.parts.Frame.geometry);shared.add(asset.parts.Cloth.geometry);
      roofGhostFrame.geometry=asset.parts.Frame.geometry;roofGhostCloth.geometry=asset.parts.Cloth.geometry;
      roofGhostCloth.material=previewClothMat;
      updateRoofSource();
    }).catch(()=>{if(!dead){shelterFailed=true;updateRoofSource();}})
      .finally(()=>{shelterLoading=false;});
  }
  let recoveredModel:Awaited<ReturnType<typeof makeShelter>>|undefined;
  let recoveredLoading=false,recoveredAttempted=false,recoveredFailed=false,recoveredAttempts=0;
  canvas.dataset.voileRefuge='aucun';
  function preloadRecovered(retry=false){
    if(dead||recoveredModel||recoveredLoading||(recoveredAttempted&&!retry))return;
    recoveredAttempted=recoveredLoading=true;recoveredFailed=false;updateRoofSource();
    const attempt=++recoveredAttempts;
    void import('./toit-blender.ts').then(async({makeShelter})=>{
      const asset=await constructionDeadline(()=>makeShelter(constructionRetryUrl(new URL('./assets/voile-refuge.glb',import.meta.url).href,attempt),true));
      if(dead){asset.dispose();return;}
      recoveredModel=asset;
      shared.add(asset.parts.Frame.geometry);shared.add(asset.parts.Cloth.geometry);updateRoofSource();
    }).catch(()=>{if(!dead){recoveredFailed=true;updateRoofSource();}})
      .finally(()=>{recoveredLoading=false;});
  }
  let winchModel:Awaited<ReturnType<typeof makeWinch>>|undefined;
  let winchAttempted=false,winchLoading=false,winchAttempts=0;
  canvas.dataset.treuilRivage='rivage';canvas.dataset.treuilTransport='attente';
  function preloadWinch(retry=false){
    if(dead||winchModel||winchLoading||(winchAttempted&&!retry))return;
    winchAttempted=winchLoading=true;canvas.dataset.treuilTransport='chargement';
    const attempt=++winchAttempts;
    void import('./treuil-rivage-blender.ts').then(async({makeWinch})=>{
      const asset=await constructionDeadline(()=>makeWinch(constructionRetryUrl(new URL('./assets/treuil-rivage.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      winchModel=asset;canvas.dataset.treuilTransport='blender';
      for(const part of Object.values(asset.parts))shared.add(part.geometry);
    }).catch(()=>{if(!dead)canvas.dataset.treuilTransport='indisponible';})
      .finally(()=>{winchLoading=false;});
  }
  let wallModel:Awaited<ReturnType<typeof makeWall>>|undefined;
  let wallWanted=false,wallLoading=false,wallAttempted=false,wallFailed=false,wallAttempts=0;
  canvas.dataset.mur='chargement';
  const wallSource=()=>wallModel?'blender':loadedParts?'rivage':wallFailed?'indisponible':'chargement';
  const wallReady=()=>wallSource()==='blender'||wallSource()==='rivage';
  function updateWallSource(){canvas.dataset.mur=wallSource();wallGhost.visible=wallReady();}
  canvas.dataset.murPreview='aucun';
  function preloadWall(retry=false){
    wallWanted=true;
    if(dead||wallModel||wallLoading||(wallAttempted&&!retry))return;
    wallAttempted=wallLoading=true;wallFailed=false;updateWallSource();
    const attempt=++wallAttempts;
    void import('./mur-blender.ts').then(async({makeWall})=>{
      const asset=await constructionDeadline(()=>makeWall(constructionRetryUrl(new URL('./assets/mur.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      wallModel=asset;shared.add(asset.panel.geometry);
      wallGhost.geometry=asset.panel.geometry;
      updateWallSource();
    }).catch(()=>{if(!dead){wallFailed=true;updateWallSource();}})
      .finally(()=>{wallLoading=false;});
  }
  let constructionModel:Awaited<ReturnType<typeof makeConstructionBlender>>|undefined;
  let constructionLoading=false,constructionAttempted=false,constructionAttempts=0;
  canvas.dataset.constructionBois='chargement';canvas.dataset.portePreview='aucun';
  function preloadConstruction(retry=false){
    if(dead||constructionModel||constructionLoading||(constructionAttempted&&!retry))return;
    constructionAttempted=constructionLoading=true;
    canvas.dataset.constructionBois='chargement';
    const attempt=++constructionAttempts;
    void constructionDeadline(()=>makeConstructionBlender(constructionRetryUrl(new URL('./assets/construction-bois.glb',import.meta.url).href,attempt))).then(asset=>{
      if(dead){asset.dispose();return;}
      constructionModel=asset;
      for(const part of Object.values(asset.parts))shared.add(part.geometry);
      doorGhost=doorVisual(ghosts.porte,asset.parts,previewMat);
      canvas.dataset.constructionBois='blender';
    }).catch(()=>{if(!dead)canvas.dataset.constructionBois='indisponible';})
      .finally(()=>{constructionLoading=false;});
  }
  preloadConstruction();
  canvas.dataset.fenetre='attente';canvas.dataset.fenetrePreview='aucun';
  const fenetreAsset=createAtelierAssetSlot(n=>makeFenetre(constructionRetryUrl(new URL('./assets/mur-fenetre-i.glb',import.meta.url).href,n)),status=>{
    const part=fenetreAsset.asset()?.panel;
    if(status==='blender'&&part){shared.add(part.geometry);fenetreGhost=mountAtelierPart(ghosts.fenetre,fenetreGhost,part,previewMat);}
    canvas.dataset.fenetre=status;canvas.dispatchEvent(new Event('fenetre-model-status'));
  });
  canvas.dataset.fenetreII='attente';
  const fenetreIIAsset=createAtelierAssetSlot(n=>makeFenetreII(constructionRetryUrl(new URL('./assets/mur-fenetre-ii.glb',import.meta.url).href,n)),status=>{
    const rig=fenetreIIAsset.asset()?.rig;if(status==='blender'&&rig)for(const p of [rig.frame,rig.left,rig.right])shared.add(p.geometry);
    canvas.dataset.fenetreII=status;canvas.dispatchEvent(new Event('fenetre-ii-model-status'));
  });
  const windowIIStaging=new T.Group(); // detached: not part of renderer stage or world collision
  let windowIICandidate:{owner:State;b:State['buildings'][number];root:T.Group}|undefined;
  function clearWindowIIUpgrade(){windowIIStaging.clear();windowIICandidate=undefined;delete canvas.dataset.fenetreIIPreview;}
  function windowIIPose(s:State,b:State['buildings'][number],windowShutters:'open'|'closed'){
    return {id:b.id,x:b.x,y:buildingBaseHeight(s,b),z:b.z,a:b.a,windowShutters};
  }
  function windowIIUpgradeReady(s:State,id:string){
    const b=s.buildings.find(o=>o.id===id&&o.kind==='fenetre'&&o.windowShutters===undefined),rig=fenetreIIAsset.asset()?.rig,c=windowIICandidate;
    return !dead&&groundState===s&&clochesFrameOwner!==s&&!!b&&!!rig&&fenetreIIAsset.status()==='blender'&&
      !!c&&c.owner===s&&c.b===b&&mountedFenetrePart(stage,structures.get(id),b,buildingBaseHeight(s,b),fenetreAsset.asset()?.panel)&&
      mountedWindowIIRig(windowIIStaging,c.root,rig,windowIIPose(s,b,'open'));
  }
  function stageWindowIIUpgrade(s:State,id:string){
    if(windowIIUpgradeReady(s,id))return true;
    clearWindowIIUpgrade();
    const b=s.buildings.find(o=>o.id===id&&o.kind==='fenetre'&&o.windowShutters===undefined),rig=fenetreIIAsset.asset()?.rig;
    if(dead||groundState!==s||clochesFrameOwner===s||!b||!rig||fenetreIIAsset.status()!=='blender'||
      !mountedFenetrePart(stage,structures.get(id),b,buildingBaseHeight(s,b),fenetreAsset.asset()?.panel))return false;
    const pose=windowIIPose(s,b,'open'),root=createWindowIIMount(rig,'open',id);
    root.position.set(pose.x,pose.y,pose.z);root.rotation.y=-pose.a;windowIIStaging.add(root);
    windowIICandidate={owner:s,b,root};
    const valid=windowIIUpgradeReady(s,id);
    if(valid)canvas.dataset.fenetreIIPreview=id;else clearWindowIIUpgrade();
    return valid;
  }
  function windowIIOwnedReady(s:State,id:string){
    const b=s.buildings.find(o=>o.id===id&&o.kind==='fenetre'&&o.windowShutters!==undefined),o=structures.get(id),rig=fenetreIIAsset.asset()?.rig;
    return !dead&&groundState===s&&clochesFrameOwner!==s&&!!b&&!!b.windowShutters&&!!o&&o.b===b&&!!o.fenetreII&&!!rig&&
      fenetreIIAsset.status()==='blender'&&mountedWindowIIRig(stage,o.root,rig,windowIIPose(s,b,b.windowShutters));
  }
  canvas.dataset.auvent='attente';canvas.dataset.auventPreview='aucun';
  const canopyAsset=createAtelierAssetSlot(async n=>makeCanopy(constructionRetryUrl(new URL('./assets/auvent-travail.glb',import.meta.url).href,n)),status=>{
    const parts=canopyAsset.asset()?.parts;
    if(status==='blender'&&parts){
      for(const part of Object.values(parts))shared.add(part.geometry);
      canopyGhost=canopyVisual(ghosts.auvent,parts,previewMat,previewClothMat);
      canopyVeil=parts.CanopyCloth.material.clone();canopyVeil.transparent=true;canopyVeil.opacity=.32;canopyVeil.depthWrite=false;canopyVeil.forceSinglePass=true;
    }
    canvas.dataset.auvent=status;canvas.dispatchEvent(new Event('auvent-model-status'));
  });
  let quayModel:Awaited<ReturnType<typeof makeQuay>>|undefined;
  let quayAttempted=false,quayLoading=false,quayAttempt=0;
  canvas.dataset.quaiRivage='attente';
  function quayStatus(value:'attente'|'chargement'|'indisponible'|'blender'){
    if(canvas.dataset.quaiRivage!==value){canvas.dataset.quaiRivage=value;canvas.dispatchEvent(new Event('quay-model-status'));}
  }
  function preloadQuay(retry=false){
    if(dead||quayModel||quayLoading||(quayAttempted&&!retry))return;
    quayAttempted=quayLoading=true;const attempt=++quayAttempt;quayStatus('chargement');
    void constructionDeadline(async()=>{
      const {makeQuay}=await import('./quai-rivage-blender.ts');
      return makeQuay(constructionRetryUrl(new URL('./assets/quai-rivage.glb',import.meta.url).href,attempt));
    }).then(asset=>{
      if(dead){asset.dispose();return;}quayModel=asset;syncQuay();titleFrame='';
    }).catch(()=>{if(!dead)quayStatus('indisponible');}).finally(()=>{quayLoading=false;});
  }
  function syncQuay(){
    if(!quayAttempted)preloadQuay();
    if(!landmarks||!quayModel||landmarks.quayFinished)return;
    try{
      const textured=buildQuay(quayModel.model,landmarks.quayL);
      landmarks.quay.add(...textured);landmarks.quayFinished=true;
      const seed=String(stateSeed),replaced=canvas.dataset.quaiRivageSeed!==seed;canvas.dataset.quaiRivageSeed=seed;
      const already=canvas.dataset.quaiRivage==='blender';quayStatus('blender');
      if(already&&replaced)canvas.dispatchEvent(new Event('quay-model-status'));
    }catch{quayModel.dispose();quayModel=undefined;quayStatus('indisponible');}
  }
  preloadQuay();
  let resourceAsset:Awaited<ReturnType<typeof makeRivageResources>>|undefined;
  let resourceAttempted=false,resourceLoading=false,resourceAttempts=0;
  canvas.dataset.ressources='rivage';canvas.dataset.reserveHaute='masquee';
  function preloadResources(retry=false){
    if(dead||resourceAsset||resourceLoading||(resourceAttempted&&!retry))return;
    resourceAttempted=resourceLoading=true;const attempt=++resourceAttempts;
    void import('./ressources-rivage-blender.ts').then(async({makeRivageResources})=>{
      const asset=await constructionDeadline(()=>makeRivageResources(constructionRetryUrl(new URL('./assets/ressources-rivage.glb',import.meta.url).href,attempt)));
      if(dead){asset.dispose();return;}
      resourceAsset=asset;
      for(const part of Object.values(asset.model.parts))shared.add(part.geometry);
    }).catch(()=>{/* Les vrais maillages synchrones Rivage restent jouables. */})
      .finally(()=>{resourceLoading=false;});
  }
  function applyResourceLooks(){
    const model=resourceAsset?.model;
    if(!model)return;
    for(const slot of slots){
      if(!slot.resource||slot.alive.material===model.material)continue;
      slot.alive.geometry=model.parts[slot.resource].geometry;
      slot.alive.material=model.material;
    }
    if(canvas.dataset.ressources!=='blender')canvas.dataset.ressources='blender';
  }
  let canotModel:Awaited<ReturnType<typeof makeCanot>>|undefined;
  let canotAttempted=false,canotLoading=false,canotAttempts=0;
  canvas.dataset.canot='chargement';
  function preloadCanot(retry=false){
    if(dead||canotModel||canotLoading||(canotAttempted&&!retry))return;
    canotAttempted=canotLoading=true;canvas.dataset.canot='chargement';const attempt=++canotAttempts;
    void import('./canot-blender.ts').then(async({makeCanot})=>{
      const asset=await constructionDeadline(()=>makeCanot(constructionRetryUrl(new URL('./assets/canot.glb',import.meta.url).href,attempt),labReader));
      if(dead){asset.dispose();return;}
      canotModel=asset;
      // Les trois objets animés auxquels s'accrochent les mains restent les mêmes.
      // Rivage ne cible plus les emplacements du canot : une réponse tardive ne peut pas écraser le GLB.
      for(const k of ['hull','port','starboard'] as const){
        const target=canotMeshes[k],part=asset.parts[k];
        target.geometry.dispose();target.material.dispose();shared.add(part.geometry);
        target.geometry=part.geometry;target.material=part.material;
      }
      canvas.dataset.canot='blender';
    }).catch(()=>{if(!dead)canvas.dataset.canot='indisponible';})
      .finally(()=>{canotLoading=false;if(!dead)canvas.dispatchEvent(new Event('canot-model-status'));});
  }
  canvas.dataset.rivage='secours';
  const parts=sceneryParts();
  const {reef,lantern:lanternGeometry,fork,diamond,...networkParts}=parts;
  for(const geometry of [reef,lanternGeometry,fork,diamond])shared.add(geometry);
  let loadedParts:typeof parts|undefined,refreshSites=false;
  // Le résiduel réseau garde ses 18 nœuds historiques. La stèle, le trio et la corniche
  // legacy sont délibérément absents des cibles : aucune reconnexion, aucun remplacement.
  // La flamme est également l’octet Blender synchrone, partagé et jamais écrasé par le réseau.
  const models={...networkParts,
    frame:covers[0],canvas:covers[1],wall:fencing,hearth:base};
  let loadingRivage=false;
  async function loadDecor(){
    if(loadingRivage||loadedParts||dead)return;
    loadingRivage=true;
    try{
      const {loadRivage}=await import('./rivage-blender.ts');
      if(dead)return;
      await loadRivage(models,()=>dead);
      if(dead)return;
      // Les cimes ont une copie locale pour l'effacement propre à chaque arbre.
      for(const {crown,coverage} of slots){
        if(!crown||!coverage)continue;
        crown.geometry.dispose();
        crown.geometry.copy(foliage.crown).setAttribute('crownCoverage',coverage);
      }
      stage.traverse(o=>{if(o instanceof T.InstancedMesh)o.computeBoundingSphere();});
      loadedParts=parts;
      updateWallSource();updateHearthSource();updateRoofSource();
      refreshSites=!!land;
      titleFrame='';
      canvas.dataset.rivage='blender';
    }catch(error){console.warn('Décor Blender dédié indisponible',error);}
    finally{loadingRivage=false;}
  }
  let hero:Awaited<ReturnType<typeof makeBlenderHero>>|undefined;
  const loadedHeroes=new WeakMap<T.Object3D,Awaited<ReturnType<typeof makeBlenderHero>>>();
  canvas.dataset.hero='attente';canvas.dataset.axeModel='attente';canvas.dataset.heroUpgrades='attente';
  function publishAxeStatus(status:string){canvas.dataset.axeModel=status;canvas.dispatchEvent(new Event('axe-model-status'));}
  const heroDisplay=createStrictHeroSlot(entity.model,async attempt=>{
    const {makeBlenderHero}=await import('./heros-blender.ts');
    const asset=heroRetryUrl(new URL('./assets/naufrage.glb',import.meta.url).href,attempt);
    const model=await makeBlenderHero(asset,(x,z)=>alpineActorGround?alpineActorGround(x,z):worldHeight(liveSeed,x,z),status=>{if(heroDisplay.model()===model.scene)publishAxeStatus(status);},status=>{if(heroDisplay.model()===model.scene){canvas.dataset.heroUpgrades=status;canvas.dispatchEvent(new Event('hero-upgrades-status'));}},labReader);
    loadedHeroes.set(model.scene,model);return model.scene;
  },model=>{loadedHeroes.get(model)?.disposeTools();if(labReader)labReader.dispose(model);else releaseStaticModel(model);},12000,status=>{
    if(status==='blender'){const model=heroDisplay.model();hero=model?loadedHeroes.get(model):undefined;hero?.requestAxe();hero?.requestUpgrades();}
    canvas.dataset.hero=status;canvas.dispatchEvent(new Event('hero-model-status'));
  });
  let carreletScene:ReturnType<typeof createCarreletScene>|undefined;
  let clochesRender:{seed:number;wind:'east'|'west';relief:T.Mesh;visual:ReturnType<typeof makeClochesVisual>;dock:ReturnType<typeof makeClochesQuayView>;fours?:ReturnType<typeof makeFoursScene>}|undefined;
  function retryModels(){
    if(benchAssiseAsset.status()==='indisponible')void benchAssiseAsset.request(true);
    crateMoveWitness.clear();delete canvas.dataset.casierMovePreview;
    void ferrures.retry();
    void clochesRender?.fours?.retry();
    carreletScene?.retry();
    void loadDecor();
    if(canvas.dataset.lisiere==='indisponible')preloadLisiere(true);
    if(canvas.dataset.constructionBois==='indisponible')preloadConstruction(true);
    if(fenetreAsset.status()==='indisponible')void fenetreAsset.request(true);
    if(fenetreIIAsset.status()==='indisponible')void fenetreIIAsset.request(true);
    if(canopyAsset.status()==='indisponible')void canopyAsset.request(true);
    if(refugeAttempted)preloadRefuge(true);
    if(hearthWanted)preloadHearth(true);
    if(shelterAttempted)preloadShelter(true);
    if(recoveredAttempted)preloadRecovered(true);
    if(winchAttempted)preloadWinch(true);
    if(wallWanted)preloadWall(true);
    if(quayAttempted)preloadQuay(true);
    if(canotAttempted)preloadCanot(true);
    if(resourceAttempted)preloadResources(true);
    hero?.retryAxe();
    hero?.retryUpgrades();
    hero?.retryPic();
    hero?.retryCape();
    for(const slot of [casierAsset,benchAsset,ateliersAsset,trianglesAsset,j2Asset,j3Asset,floorBearingAsset])if(slot.status()==='indisponible')void slot.request(true);
    // Retry only a pack already requested by a real ordinary station.
    if(stationUpgradeAsset.status()==='indisponible')void stationUpgradeAsset.request(true);
    if(gardenWanted)preloadGarden(true);
    if(sawmillWanted)preloadSawmill(true);
    if(canvas.dataset.vestiges==='indisponible'||canvas.dataset.creteVestige==='indisponible')preloadVestiges(true);
    if(canvas.dataset.patelleModele==='indisponible')preloadPatelle(true);
    if(canvas.dataset.fendSel==='indisponible')preloadFend(true);
    if(pierAttempted)preloadPier(true);
    if(quaiClochesAsset.status()==='erreur'&&clochesRender)void quaiClochesAsset.request(true);
    if(citeAsset.status()==='erreur')void citeAsset.request(true);if(halleAsset.status()==='erreur')void halleAsset.request(true);
    if(aulnaieAsset.status()==='erreur')void aulnaieAsset.request(true);
    if(poissonsAsset.status()==='erreur')void poissonsAsset.request(true);
    if(optiqueAsset.status()==='erreur')void optiqueAsset.request(true);
    if(calcaireAsset.status()==='erreur')void calcaireAsset.request(true);
    if(gestesAsset.status()==='erreur')void gestesAsset.request(true);
    if(reserveAttempted)preloadReserve(true);
    if(stationLoadAttempted)preloadCableStations(true);
    if(basketAttempted)preloadCableBasket(true);
    if(tetherAttempted)preloadCableTether(true);
    void heroDisplay.request(true);
  }
  retryModels();
  const focus=v3(0,0,0), face=v3(0,0,0), cast=new T.Raycaster(), cursor=new T.Vector2();
  const assistVisibilityRay=new T.Raycaster(),assistVisibilityNdc=new T.Vector2();
  const sailRay=new T.Raycaster(undefined,undefined,0,6);
  const sailSight=v3(0,0,0),sailRayStart=v3(0,0,0),sailHits:T.Intersection[]=[];
  let sailVeil:{source:T.Material;material:T.Material}|undefined;
  let ghost:{kind:Kind,p:Point,a:number,valid:boolean,floorId?:string;move?:{owner:State;id:string;plan?:BuildingMovePlan};manualDeck?:object;assist?:{key:object;choice:'primary'|'alternative'}}|null=null;
  let benchMoveFrame:{owner:State;plan:BuildingMovePlan;mesh:T.Mesh;geometry:T.BufferGeometry}|undefined;
  let manualDeckFrame:{owner:State;key:object;mesh:T.Mesh;geometry:T.BufferGeometry}|undefined;
  function clearManualDeckFrame(){manualDeckFrame=undefined;delete canvas.dataset.manualDeckPreview;}
  const day=ink(0xa8bbaf), evening=ink(0xb7a7a5), blue=ink(0x384766), wet=ink(0x71899a);
  const lightDay=ink(0xffe9c6), lightEvening=ink(0xffb477), lightRain=ink(0xbdcddd), lightNight=ink(0xa6bce5);
  const skyDay=ink(0xc9e7ff), skyNight=ink(0xa0b2d8), skyWet=ink(0xc0c8ce);
  const fillGroundDay=ink(0x8797a2),fillGroundNight=ink(0x616d83);
  function disposeTree(root:T.Object3D){
    const found=new Set<T.BufferGeometry>();
    root.traverse(ob=>{
      if(ob instanceof T.InstancedMesh)ob.dispose();
      if(ob instanceof T.Mesh && !shared.has(ob.geometry))found.add(ob.geometry);
    });
    for(const g of found)g.dispose();
  }
  function setReefFoam(chart:NavigationMap){
    const f=makeReefFoamField(chart),u=seaMat.uniforms;
    const t=new T.DataTexture(f.data,REEF_FOAM_SIZE,REEF_FOAM_SIZE);
    t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
    u.uReefFoam.value=t;
    u.uReefOrigin.value.set(chart.reef.center.x,chart.reef.center.z);
    u.uReefForward.value.set(chart.forward.x,chart.forward.z);u.uReefSide.value.set(chart.side.x,chart.side.z);
    u.uReefRect.value.set(f.alongMin,f.crossMin,1/f.alongSpan,1/f.crossSpan);
  }
  function loadLand(s:State){
    benchAssiseDisplay.clear();benchAssiseFrameOwner=undefined;benchAssiseFrameKey=benchAssisePreviewKey='';
    if(land){stage.remove(land);disposeTree(land);landmarks?.rope.material.map?.dispose();landmarks?.rope.material.dispose();}
    cleanShoal();cleanSeaScenery();
    for(const b of structures.values())stage.remove(b.root);
    structures.clear();clearWindowIIUpgrade();delete canvas.dataset.fenetreIIMounted;delete canvas.dataset.fenetreIIRendus;delete canvas.dataset.fenetreIIPoses;delete canvas.dataset.fenetreMounted;delete canvas.dataset.fenetreRendus; j2Root.clear();j2Mounted='';delete canvas.dataset.j2Mounted;clearOwnedJ3();clearGhostJ3();
    const paths=pathways(s);
    land=new T.Group();
    const terrain=coastline(s,paths,soilPaint);
    terrain.traverse(o=>o.layers.enable(titleLayer));
    land.add(terrain,decorate(s,paths,windGrass.material,ground));
    slots=makeSlots(s,paths,windCrown.material,{...foliage,cutMark});
    const shadowSlots=slots.find(n=>n.crown)?.shapes;
    if(shadowSlots){
      const contact=new T.InstancedMesh(disk,shadowMat,shadowSlots.length);
      for(let i=0;i<shadowSlots.length;i++){
        const n=shadowSlots[i], x=n.x+n.scale*.41,z=n.z-n.scale*.54;
        tmpMat.compose(tmpPos.set(x,heightAt(s.seed,x,z)+.045,z),tmpQuat.identity(),tmpScale.set(4.5*n.scale,1,3.55*n.scale));
        contact.setMatrixAt(i,tmpMat);
      }
      contact.instanceMatrix.needsUpdate=true;contact.computeBoundingSphere();land.add(contact);
    }
    for(const n of slots){
      land.add(n.alive);n.alive.castShadow=true;
      if(n.spent)land.add(n.spent);
      if(n.cutMark)land.add(n.cutMark);
      if(n.crown){n.crown.castShadow=true;n.alive.layers.enable(titleLayer);n.crown.layers.enable(titleLayer);land.add(n.crown);}
    }
    landmarks=sites(s,dock,parts.reef,loadedParts,debrisParts);land.add(landmarks.out);refreshSites=false;
    stage.add(land);
    seaMat.uniforms.uTide.value?.dispose();seaMat.uniforms.uTide.value=shoreTexture(s.seed);
    seaMat.uniforms.uShoalTide.value?.dispose();seaMat.uniforms.uShoalTide.value=shoreTexture(s.seed,'shoal');
    seaMat.uniforms.uShoalCenter.value.set(s.chart.centers.shoal.x,s.chart.centers.shoal.z);
    seaMat.uniforms.uReefFoam.value?.dispose();seaMat.uniforms.uReefFoam.value=null;seaMat.uniforms.uSprayRain.value=0;
    seaMat.uniforms.uShoalEnabled.value=0;
    stateSeed=s.seed; liveSeed=s.seed;init=false;
  }
  function sizeCanvas(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<1||h<1)return false;
    const ratio=Math.min(1.25,window.devicePixelRatio||1);
    if(w!==viewWidth||h!==viewHeight||ratio!==pixel){
      viewWidth=w;viewHeight=h;pixel=ratio;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    }
    return true;
  }
  function fit(spread:number){
    if(!sizeCanvas())return false;
    const a=viewWidth/viewHeight;
    const y=clamp(23.9+(1-a)*7.4,20.7,28.7)*spread*.5;
    // On a portrait screen the build sheet occupies the zone below the player.
    // Reframe with the same projection used for picking; ease with the build pitch.
    const buildLift=viewWidth<590&&viewHeight>viewWidth?clamp((pitchNow-.785)/(.96-.785),0,1)*.29*y:0;
    lens.left=-y*a;lens.right=y*a;lens.top=y-buildLift;lens.bottom=-y-buildLift;lens.updateProjectionMatrix();
    return true;
  }
  function renderWorld(){
    entity.model.traverseVisible(castSolid);
    beast.group.traverseVisible(castSolid);
    finish.draw(stage,lens);
  }
  function syncSky(t:number, night:number, rainLevel:number, dusk:number){
    sky.copy(day).lerp(evening,dusk*.69).lerp(wet,rainLevel*.48).lerp(blue,night*.78);
    fog.color.copy(sky);fog.near=67-night*3-rainLevel*4;fog.far=142-night*18-rainLevel*25;
    sun.color.copy(lightDay).lerp(lightEvening,dusk*.77).lerp(lightRain,rainLevel*.59).lerp(lightNight,night*.96);
    sun.intensity=2.16-dusk*.18-rainLevel*.68-night*.88;
    finish.weather.set(night,rainLevel,dusk);
    seaMat.uniforms.uDusk.value=dusk;
    sun.shadow.intensity=.79*(1-.65*rainLevel)*(1-.55*night);
    sun.target.position.copy(focus).round();
    sun.position.set(-25-night*11,35-dusk*17+night*9,37-night*59).add(sun.target.position);
    fill.color.copy(skyDay).lerp(skyWet,rainLevel*.65).lerp(skyNight,night*.87);
    fill.groundColor.copy(fillGroundDay).lerp(fillGroundNight,night);
    fill.intensity=1.43-dusk*.11-rainLevel*.13-night*.33;
    seaMat.uniforms.uTime.value=reduced?0:t; seaMat.uniforms.uNight.value=night;
    seaMat.uniforms.uStorm.value=rainLevel;seaMat.uniforms.uFog.value.copy(sky);
    for(const w of [windGrass,windCrown]){w.clock.value=reduced?0:t;w.breeze.value=reduced?0:(.52+rainLevel*1.2);}
  }
  function sailOccludesCargo(cargo:T.Mesh,sail:T.Mesh){
    // Une caméra orthographique a des rayons parallèles, même si le joueur n'est pas au centre du treuil.
    lens.getWorldDirection(sailSight);sail.updateWorldMatrix(true,false);
    const intersects=(height:number)=>{
      cargo.localToWorld(sailRayStart.set(0,height,0)).addScaledVector(sailSight,-6);
      sailRay.set(sailRayStart,sailSight);sailHits.length=0;sail.raycast(sailRay,sailHits);
      return sailHits.length>0;
    };
    // Centre de la caisse ; marge sur le bord seulement tant que la toile est déjà voilée.
    return intersects(.34)||(sail.material===sailVeil?.material&&(intersects(.22)||intersects(.46)));
  }
  function syncSites(s:State){
    if(!landmarks)return;
    const distance=dist(s.player,s.shelter);
    if(s.region==='home'&&distance<38)preloadRefuge();
    if(refugeModel&&landmarks.homeStone.material!==refugeModel.model.body.material){
      const {body,roof}=refugeModel.model;
      landmarks.homeStone.geometry.dispose();
      landmarks.homeStone.geometry=body.geometry;
      landmarks.homeStone.material=body.material;
      landmarks.homeStone.position.copy(landmarks.homeRoof.position);
      landmarks.homeRoof.geometry.dispose();landmarks.homeRoof.geometry=roof.geometry;
      landmarks.homeRoof.material=roof.material;
    }
    landmarks.homeRoof.visible=!!refugeModel&&naturalLedgeVisible(distance);
    const refuge=refugeModel?'blender':refugeFailed?'indisponible':refugeLoading?'chargement':'attente',ledge=!refugeModel?'aucun':landmarks.homeRoof.visible?'visible':'masque';
    if(canvas.dataset.refugeRoche!==refuge)canvas.dataset.refugeRoche=refuge;
    if(canvas.dataset.refugeSurplomb!==ledge)canvas.dataset.refugeSurplomb=ledge;
    if(s.region==='home'&&dist(s.player,s.rack)<38&&!winchAttempted)preloadWinch();
    const parts=winchModel?.parts;
    if(parts&&landmarks.winch.geometry!==parts.Winch.geometry){
      // L'identité des trois objets, leurs groupes parents et le câble survivent au changement de matière.
      landmarks.winch.geometry=parts.Winch.geometry;landmarks.winch.material=parts.Winch.material;
      landmarks.sail.geometry=parts.Sail.geometry;landmarks.sail.material=parts.Sail.material;
      landmarks.cargo.geometry=parts.Cargo.geometry;landmarks.cargo.material=parts.Cargo.material;
    }
    const treuil=parts?'blender':'rivage';
    if(canvas.dataset.treuilRivage!==treuil)canvas.dataset.treuilRivage=treuil;
    landmarks.cloth.visible=s.choice!=='toit';
    const taut=s.choice==='treuil'&&s.cargo==='enRoute';
    landmarks.cloth.rotation.y=taut ? .25 : -.2;
    landmarks.cloth.rotation.z=reduced ? -.035 : Math.sin(elapsed*(taut?3.5:1.75))*(taut?.135:.065);
    landmarks.cloth.rotation.x=taut?-.35:-.09;
    landmarks.cargo.visible=taut||s.cargo==='livre';
    if(landmarks.cargo.visible){
      const p=taut?sat((s.t-(s.launchAt??s.t))/WINCH_SECONDS):1;
      landmarks.cargo.position.set(.10+Math.sin(p*4)*.11,.12+Math.sin(p*PI)*.57,7.8-7.5*p);
      landmarks.cargo.rotation.y=taut ? Math.sin(p*6)*.17 : .12;
    }
    landmarks.rope.visible=taut;
    const sailSource=parts?.Sail.material??masonry;
    const veiled=landmarks.cloth.visible&&s.cameraMode!=='construction'&&quayCargoReady(s)&&sailOccludesCargo(landmarks.cargo,landmarks.sail);
    if(veiled&&sailVeil?.source!==sailSource){
      sailVeil?.material.dispose();
      const material=sailSource.clone();
      material.transparent=true;material.opacity=.32;material.depthWrite=false;material.forceSinglePass=true;
      sailVeil={source:sailSource,material};
    }
    landmarks.sail.material=veiled?sailVeil!.material:sailSource;
    const lecture=veiled?'voilee':'opaque';
    if(canvas.dataset.treuilLecture!==lecture)canvas.dataset.treuilLecture=lecture;
    const voile=landmarks.cloth.visible?(taut?'tendue':'libre'):'masquee';
    const caisse=landmarks.cargo.visible?(taut?'en-route':'livree'):'masquee';
    const corde=landmarks.rope.visible?'visible':'masquee';
    if(canvas.dataset.treuilVoile!==voile)canvas.dataset.treuilVoile=voile;
    if(canvas.dataset.treuilCaisse!==caisse)canvas.dataset.treuilCaisse=caisse;
    if(canvas.dataset.treuilCorde!==corde)canvas.dataset.treuilCorde=corde;
    canvas.dataset.treuilCordeModele='blender';
    if(taut){
      const a=v3(0,1.62,.65),b=landmarks.cargo.position.clone().add(v3(0,.60,0));
      landmarks.rope.position.copy(a).lerp(b,.5);
      landmarks.rope.scale.z=b.distanceTo(a);landmarks.rope.quaternion.setFromUnitVectors(v3(0,0,1),b.sub(a).normalize());
    }
  }
  function roofInFrontOfCarrier(roof:T.Mesh,s:State,already:boolean){
    // Les rayons de la caméra orthographique sont parallèles ; la portée de 6 m finit au porteur.
    lens.getWorldDirection(sailSight);roof.updateWorldMatrix(true,false);
    const y=worldHeight(s.seed,s.player.x,s.player.z);
    const intersects=(height:number)=>{
      sailRayStart.set(s.player.x,y+height,s.player.z).addScaledVector(sailSight,-6);
      sailRay.set(sailRayStart,sailSight);sailHits.length=0;roof.raycast(sailRay,sailHits);
      return sailHits.length>0;
    };
    // Les deux rayons de marge ne maintiennent qu'un voile déjà actif, à la lisière de la toile.
    return intersects(.84)||(already&&(intersects(.64)||intersects(1.05)));
  }
  function invalidateFenetre(){
    clearWindowIIUpgrade();
    delete canvas.dataset.fenetreIIMounted;delete canvas.dataset.fenetreIIRendus;delete canvas.dataset.fenetreIIPoses;
    delete canvas.dataset.fenetreMounted;delete canvas.dataset.fenetreRendus;delete canvas.dataset.fenetrePoses;
    for(const [id,o] of structures)if(o.b.kind==='fenetre'){stage.remove(o.root);structures.delete(id);}
  }
  function syncFenetre(s:State){
    const windows=s.buildings.filter(b=>b.kind==='fenetre'),upgraded=windows.filter(b=>b.windowShutters!==undefined);
    const active=new Set(windows.map(b=>b.id));
    for(const [id,o] of structures)if(o.b.kind==='fenetre'&&!active.has(id)){stage.remove(o.root);structures.delete(id);}
    if(windows.some(b=>b.windowShutters===undefined))void fenetreAsset.request();
    if(upgraded.length)void fenetreIIAsset.request();
    const part=fenetreAsset.asset()?.panel,rig=fenetreIIAsset.asset()?.rig,poses:unknown[]=[],posesII:unknown[]=[];
    for(const b of windows){
      let o=structures.get(b.id);
      const upgraded=b.windowShutters!==undefined,y=buildingBaseHeight(s,b);
      if(upgraded){
        if(!rig||fenetreIIAsset.status()!=='blender'){if(o){stage.remove(o.root);structures.delete(b.id);}continue;}
        const pose=windowIIPose(s,b,b.windowShutters!);
        try{
        if(!o||!o.fenetreII||o.b!==b){
          if(o)stage.remove(o.root);
          const c=windowIICandidate;
          const staged=c?.owner===s&&c.b===b&&pose.windowShutters==='open'&&mountedWindowIIRig(windowIIStaging,c.root,rig,pose);
          const root=staged?c!.root:createWindowIIMount(rig,pose.windowShutters,b.id);
          stage.add(root);o={b,root,fenetreII:true};structures.set(b.id,o);
          if(staged)clearWindowIIUpgrade();
        }
        o.b=b;applyWindowIIState(o.root,pose.windowShutters);o.root.position.set(pose.x,pose.y,pose.z);o.root.rotation.y=-pose.a;o.root.visible=true;
        if(mountedWindowIIRig(stage,o.root,rig,pose)){
          const actual={...pose,leafX:[o.root.children[1].position.x,o.root.children[2].position.x]};
          poses.push(actual);posesII.push(actual);
        }else {stage.remove(o.root);structures.delete(b.id);}
        }catch{if(o){stage.remove(o.root);structures.delete(b.id);}clearWindowIIUpgrade();}
      }else{
        if(!part){if(o){stage.remove(o.root);structures.delete(b.id);}continue;}
        if(!o||o.b.kind!=='fenetre'||o.fenetreII){
          if(o)stage.remove(o.root);
          const root=new T.Group();stage.add(root);o={b,root};structures.set(b.id,o);
        }
        o.b=b;o.fenetre=mountAtelierPart(o.root,o.fenetre,part);
        o.root.position.set(b.x,y,b.z);o.root.rotation.y=-b.a;o.root.visible=!!o.fenetre;
        if(mountedFenetrePart(stage,o,b,y,part))poses.push({id:b.id,x:b.x,y,z:b.z,a:b.a});
      }
    }
    canvas.dataset.fenetreRendus=String(poses.length);canvas.dataset.fenetrePoses=JSON.stringify(poses);
    canvas.dataset.fenetreIIRendus=String(posesII.length);canvas.dataset.fenetreIIPoses=JSON.stringify(posesII);
    if(upgraded.length&&posesII.length===upgraded.length)canvas.dataset.fenetreIIMounted=windowIIMountKey(s);else delete canvas.dataset.fenetreIIMounted;
    if(windows.length&&poses.length===windows.length)canvas.dataset.fenetreMounted=windowMountKey(s);else delete canvas.dataset.fenetreMounted;
  }
  let stationMountSnapshot='',stationSnapshotOwner:State|undefined;
  let floorMountSnapshot='',floorSnapshotOwner:State|undefined;
  function syncBuildings(s:State, wind:number){
    // No station variants on the postcard or an empty camp. Warm the pack
    // as soon as an actual paid station exists, before any visual purchase.
    if(stationUpgradeAsset.status()==='attente'&&s.buildings.some(b=>['mur','etabli','scierie','jardin'].includes(b.kind)))void stationUpgradeAsset.request();
    syncFenetre(s);
    const supportIds=new Set<string>(),supportKeys:string[]=[],supportGeometry:Array<{id:string;count:number}>=[];let supportsComplete=true;
    const active=new Set<string>();let bladeMoving=false,best=1e9, hot:State['buildings'][number]|undefined;
    let hasHearth=false,burningHearth=false;
    const chosen=firstChoiceShelterId(s);
    let roofsBlender=0,roofsRivage=0,chosenRoof=false,nearRoof='aucun';
    let wallII=0,wallIITemporary=0,doorOpen=0,doorClosed=0;
    let canopyCount=0,canopyVeiled=0,canopySawVeiled=0;
    const atelierCounts={benchI:0,benchII:0,benchProvisoire:0,casier:0,caillebotis:0};
    const trianglesRendus: string[]=[];
    for(const b of s.buildings){
      // Windows have a strict, independent mounted asset slot.
      if(b.kind==='fenetre'){active.add(b.id);continue;}
      active.add(b.id);
      let o=structures.get(b.id);
      if(!o||o.b.kind!==b.kind){
        if(o)stage.remove(o.root);
        const root=new T.Group();stage.add(root);o={b,root};structures.set(b.id,o);
        if(b.kind==='jardin'){
          o.garden=mesh(bed);
          o.produce=mesh(crops);o.produce.position.y=gardenSoil;
          o.fruit=mesh(berries);o.fruit.position.y=gardenSoil;
          root.add(o.garden,o.produce,o.fruit);
          preloadGarden();
        }
        if(b.kind==='scierie'){
          o.saw=mesh(mill);
          o.cutter=mesh(blade);o.cutter.position.y=bladeHeight;
          o.produce=mesh(stack);
          root.add(o.saw,o.cutter,o.produce);
          preloadSawmill();
        }
        if(b.kind==='mur'){
          o.wall=mesh(wallModel?.panel.geometry??fencing,wallModel?.panel.material??masonry);
          root.add(o.wall);preloadWall();
        }
        if(b.kind==='toit'){
          o.roofFrame=mesh(covers[0]);o.roof=mesh(covers[1]);root.add(o.roofFrame,o.roof);
        }
        if(b.kind==='feu'){
          o.fire=mesh(flame,flameMat);
          o.hearth=mesh(hearthModel?.base.geometry??base,hearthModel?.base.material??masonry);
          root.add(o.hearth,o.fire);preloadHearth();
        }
      }
      if(b.kind==='casier'||b.kind==='etabli'||b.kind==='caillebotis'){
        const mounted=bindAtelier(b.kind,b.kind==='etabli'?benchPhysicalII(s,b):!!s.atelier?.bench2,o.root,o.atelier,false,b.angleSol,!!b.floorBearing);
        o.atelier=mounted.mesh;
        if(mounted.part){
          if(b.kind==='etabli')atelierCounts[mounted.label==='II'?'benchII':mounted.label==='I provisoire'?'benchProvisoire':'benchI']++;
          else atelierCounts[b.kind]++;
          if(b.kind==='caillebotis'&&b.angleSol!==undefined)trianglesRendus.push(`${b.angleSol}:${mounted.label}`);
        }
      }
      if(o.produce){
        const batch=production(b,s.t);
        o.produce.visible=!!batch;
        o.produce.scale.y=.12+.88*(batch?.progress??0);
        if(o.garden&&o.fruit){
          const growingFlax=batch?.recipe.job==='lin',model=gardenModel?.model;
          const plant=growingFlax?model?.flax:model?.berries;
          o.root.visible=!!model;
          const permanent=stationVariant('Jardin',!!b.improved,model?.bed,stationUpgradeAsset.asset()?.parts);
          if(permanent.part){shared.add(permanent.part.geometry);replaceStationMesh(o.garden,permanent.part);}
          else replaceStationMesh(o.garden,{geometry:bed,material:masonry});
          o.produce.geometry=plant?.geometry??(growingFlax?flax:crops);
          o.produce.material=plant?.material??masonry;
          o.fruit.geometry=model?.ripe.geometry??berries;
          o.fruit.material=model?.ripe.material??masonry;
          o.fruit.visible=batch?.recipe.job==='fruit'&&batch.remaining===0;
        }
        if(o.saw&&o.cutter){
          const {model,stackFloor}=sawmillModel??{};
          o.root.visible=!!model;
          const permanent=stationVariant('Scierie',!!b.improved,model?.base,stationUpgradeAsset.asset()?.parts);
          if(permanent.part){shared.add(permanent.part.geometry);replaceStationMesh(o.saw,permanent.part);}
          else replaceStationMesh(o.saw,{geometry:mill,material:masonry});
          o.cutter.geometry=model?.blade.geometry??blade;
          o.cutter.material=model?.blade.material??masonry;
          const pose=sawPose(batch?.recipe.job==='sciage'&&b.batch?{start:b.batch.start,remaining:batch.remaining}:undefined,s.t,reduced);
          o.cutter.rotation.z=pose.angle;
          bladeMoving ||= !!model&&pose.moving;
          o.produce.geometry=model?.stack.geometry??stack;
          o.produce.material=model?.stack.material??masonry;
          o.produce.position.y=sawStockY(stackFloor??0,o.produce.scale.y);
        }
      }
      o.b=b;
      const y=buildingBaseHeight(s,b);
      if(b.kind==='etabli'&&benchNeedsAssises(b,y,(x,z)=>constructionGround(s,x,z))){
        supportIds.add(b.id);supportKeys.push(b.id+':'+benchAssisePoseKey(b,y));void benchAssiseAsset.request();
        const q=benchAssiseDisplay.mount(b.id,o.atelier?.visible?benchAssiseAsset.asset()?.pack:undefined,b,y,(x,z)=>constructionGround(s,x,z),undefined,s.seed+':'+(s.cite?.ouvrage??''));
        const count=q.plan.ok?q.plan.feet.reduce((n,f)=>n+1+Number(f.lengthIndex!==null),0):0;
        if(!count||q.mounted!==count)supportsComplete=false;else supportGeometry.push({id:b.id,count:q.mounted});
      }
      if(b.kind==='porte'){
        if(!o.door&&constructionModel)o.door=doorVisual(o.root,constructionModel.parts);
        if(o.door){o.door.hinge.rotation.y=b.doorOpen?Math.PI/2:0;
          if(b.doorOpen)doorOpen++;else doorClosed++;}
      }
      o.root.position.set(b.x,y,b.z);o.root.rotation.y=b.kind==='mur'||b.kind==='porte'?-b.a:b.a;
      if(b.kind==='auvent'){
        void canopyAsset.request();const parts=canopyAsset.asset()?.parts;
        if(!o.canopy&&parts)o.canopy=canopyVisual(o.root,parts);
        o.root.visible=!!o.canopy;
        if(o.canopy&&parts){
          canopyCount++;
          const distance=dist(s.player,b),nearGhost=s.cameraMode==='construction'&&!!ghost&&(ghost.kind==='scierie'||ghost.kind==='auvent')&&dist(ghost.p,b)<3;
          const saw=sawmillModel&&canopyWorkingSaw(s,b);
          let sawOccluded=false;
          if(saw){
            lens.getWorldDirection(sailSight);const sawY=constructionGround(s,saw.x,saw.z);
            sawOccluded=canopySight(o.canopy.cloth,sailSight,canopyTarget.set(saw.x,sawY+bladeHeight,saw.z))||
              canopySight(o.canopy.cloth,sailSight,canopyTarget.set(saw.x,sawY+.85,saw.z));
          }
          const veil=nearGhost||sawOccluded||distance<7&&roofInFrontOfCarrier(o.canopy.cloth,s,o.canopy.cloth.material===canopyVeil);
          o.canopy.cloth.material=veil?canopyVeil!:parts.CanopyCloth.material;if(veil)canopyVeiled++;if(sawOccluded)canopySawVeiled++;
        }
      }

      if(o.roof&&o.roofFrame){
        const original=b.id===chosen;
        if(!original&&!shelterAttempted)preloadShelter();
        if(original&&s.region==='home'&&dist(s.player,b)<38&&!recoveredAttempted)preloadRecovered();
        const used=original?recoveredModel:shelterModel,ready=original?recoveredReady():roofReady();
        o.root.visible=ready;
        if(original){chosenRoof=true;if(ready)roofsRivage++;}
        else if(used)roofsBlender++;
        else if(ready)roofsRivage++;
        if(!ready)continue;
        const framePart=used?.parts.Frame, clothPart=used?.parts.Cloth;
        const clothOpaque=clothPart?.material??masonry,clothVeil=used?.veil??roofVeil;
        const already=o.roof.material===clothVeil,distance=dist(s.player,b);
        o.roofFrame.geometry=framePart?.geometry??covers[0];o.roofFrame.material=framePart?.material??masonry;
        o.roof.geometry=clothPart?.geometry??covers[1];
        // Au chargement, le rayon doit lire les mêmes faces que la toile qui va être dessinée.
        if(!already&&o.roof.material!==clothOpaque)o.roof.material=clothOpaque;
        const veil=roofVeiled(distance,s.cameraMode)||
          (carrierRoofInReach(s,b,distance)&&roofInFrontOfCarrier(o.roof,s,already));
        o.roof.material=veil?clothVeil:clothOpaque;
        if(veil||distance<1.70)nearRoof=veil?'voilee':'opaque';
      }
      if(o.wall){
        const reinforced=constructionVariant(b)==='WallII';
        const part=reinforced&&constructionModel?constructionModel.parts.WallII:wallModel?.panel;
        o.wall.visible=!!part||wallReady();
        const permanent=stationVariant('Mur',reinforced,part??(wallReady()?{geometry:fencing,material:masonry}:undefined),stationUpgradeAsset.asset()?.parts,!!constructionModel);
        if(permanent.part){shared.add(permanent.part.geometry);replaceStationMesh(o.wall,permanent.part);}
        if(reinforced&&constructionModel)wallII++;
        else if(reinforced&&wallReady())wallIITemporary++;
      }
      if(o.hearth&&hearthModel&&o.hearth.geometry!==hearthModel.base.geometry){
        o.hearth.geometry=hearthModel.base.geometry;o.hearth.material=hearthModel.base.material;
      }
      if(o.fire){
        hasHearth=true;o.root.visible=hearthReady();
        const burns=hearthReady()&&hearthBurns(s,b);
        o.fire.visible=burns;
        burningHearth ||= burns;
        if(burns){
          const d=dist(s.player,b);
          if(d<best){best=d;hot=b;}
          const rhythm=reduced?0:Math.sin(elapsed*8+b.a);
          o.fire.scale.set(1+.075*rhythm,1+.11*rhythm-.10*wind,1+.125*rhythm);
          o.fire.rotation.y=reduced?0:Math.sin(elapsed*4+b.x)*.39;
        }
      }
    }
    canvas.dataset.auventRendus=String(canopyCount);canvas.dataset.auventVoiles=String(canopyVeiled);canvas.dataset.auventScierieVoiles=String(canopySawVeiled);
    const renderedTriangles=trianglesRendus.join('|');
    if(canvas.dataset.caillebotisTrianglesRendus!==renderedTriangles)canvas.dataset.caillebotisTrianglesRendus=renderedTriangles;
    const renderedAteliers=Object.values(atelierCounts).join('|');
    if(canvas.dataset.ateliersRendus!==renderedAteliers)canvas.dataset.ateliersRendus=renderedAteliers;
    for(const [id,b] of structures)if(!active.has(id)){stage.remove(b.root);structures.delete(id);}
    const roofs=roofsBlender+'|'+roofsRivage,first=chosenRoof?'rivage':'aucun';
    canvas.dataset.murII=String(wallII);canvas.dataset.murIITemporaire=String(wallIITemporary);
    canvas.dataset.portes=doorClosed+'|'+doorOpen;
    if(canvas.dataset.toitRendus!==roofs)canvas.dataset.toitRendus=roofs;
    if(canvas.dataset.toitPremier!==first)canvas.dataset.toitPremier=first;
    const recovered=chosenRoof||recoveredAttempted?recoveredSource():'aucun';
    if(canvas.dataset.voileRefuge!==recovered)canvas.dataset.voileRefuge=recovered;

    if(canvas.dataset.toitProche!==nearRoof)canvas.dataset.toitProche=nearRoof;
    const fireState=burningHearth?'allumee':hasHearth?'eteinte':'aucune';
    if(canvas.dataset.foyerFlamme!==fireState)canvas.dataset.foyerFlamme=fireState;
    const bladeState=bladeMoving?'active':'immobile';
    if(canvas.dataset.scierieLame!==bladeState)canvas.dataset.scierieLame=bladeState;
    benchAssiseDisplay.retain(supportIds);benchAssisePreparedKey=supportsComplete?supportKeys.sort().join('|'):'';
    canvas.dataset.benchAssisesCounts=JSON.stringify(supportGeometry);
    if(hot&&best<18){
      const h=worldHeight(s.seed,hot.x,hot.z);
      lantern.position.set(hot.x,h+.79,hot.z);lantern.intensity=15.0+(reduced?0:2.6*Math.sin(elapsed*5.7)+.62*Math.sin(elapsed*11.3));
      alignToGround(s,hot.x,hot.z,fireShadow);fireShadow.visible=true;
      sparks.obj.visible=!reduced;
      if(!reduced){
        for(let i=0;i<sparks.n;i++){
          const v=(elapsed*(.56+.07*(i%4))+i*.151)%1, a=i*2.39;
          sparks.v[i*3]=hot.x+Math.cos(a)*(.11+v*.54)+v*.42;
          sparks.v[i*3+1]=h+.47+v*1.72;
          sparks.v[i*3+2]=hot.z+Math.sin(a)*(.11+v*.42);
        }
        sparks.obj.geometry.attributes.position.needsUpdate=true;
      }
    }else{lantern.intensity=0;sparks.obj.visible=false;fireShadow.visible=false;}
  }
  function syncRain(s:State,intensity:number,h:number,p:Point=s.player){
    rain.obj.visible=intensity>.042&&!reduced;
    if(!rain.obj.visible)return;
    rain.obj.material.opacity=intensity*.26;
    const x0=p.x,z0=p.z;
    for(let i=0; i<rain.n; i++){
      const rz=(hash(i,145,7)-.5)*39, rx=(hash(i,44,7)-.5)*40;
      const q= ((hash(i,271,7)-elapsed*(.56+hash(i,112,7)*.29))%1+1)%1;
      const y=h-.65+q*19, x=x0+rx-q*5.8, z=z0+rz-q*2.0;
      const length=.32 + hash(i,361,7)*.44;
      const k=i*6;
      rain.v[k]=x;rain.v[k+1]=y;rain.v[k+2]=z;
      rain.v[k+3]=x-length*.28;rain.v[k+4]=y+length;rain.v[k+5]=z-length*.14;
    }
    rain.obj.geometry.attributes.position.needsUpdate=true;
  }
  /** Only real authenticated ghost parts; the diagnostic LineSegments are never
   * considered a model witness. Every selected part must actually draw. */
  function constructionAssistParts(g:NonNullable<typeof ghost>):T.Mesh[]{
    if(!g.assist||!g.valid||!preview.visible||!ghosts[g.kind].visible)return [];
    const d=canvas.dataset;
    if(g.kind==='etabli'||g.kind==='casier'||g.kind==='caillebotis'){
      const key=g.kind==='etabli'?'benchPreview':g.kind==='casier'?'casierPreview':'caillebotisPreview',m=atelierGhosts[g.kind];
      return d[key]==='blender'&&m?.visible?[m]:[];
    }
    if(g.kind==='scierie')return d.scieriePreview==='blender'&&sawmillModel&&sawGhost.geometry===sawmillModel.model.base.geometry&&bladeGhost.geometry===sawmillModel.model.blade.geometry?[sawGhost,bladeGhost]:[];
    if(g.kind==='jardin')return d.potagerPreview==='blender'&&gardenModel&&gardenGhost.geometry===gardenModel.model.bed.geometry?[gardenGhost]:[];
    if(g.kind==='mur')return wallReady()&&['rivage','blender'].includes(d.murPreview??'')?[wallGhost]:[];
    if(g.kind==='porte')return d.portePreview==='blender'&&doorGhost?[doorGhost.posts,doorGhost.leaf]:[];
    if(g.kind==='fenetre')return d.fenetrePreview==='blender'&&fenetreGhost?[fenetreGhost]:[];
    if(g.kind==='auvent')return d.auventPreview==='blender'&&canopyGhost?[canopyGhost.frame,canopyGhost.cloth]:[];
    return [];
  }
  // Preserve the historical center hit. A tall wall can still have genuine
  // exposed triangles above the toolbar even when its ground point is hidden.
  // Only test the selected authenticated mesh; the A6 witness still requires
  // the exact owner, ticket, matrices and actual onAfterRender for every part.
  function constructionAssistCanvasHit(g:NonNullable<typeof ghost>,parts:readonly T.Mesh[]){
    const center=screenOfPoint(v3(g.p.x,preview.position.y+.06,g.p.z));
    if(!center)return false;
    if(document.elementFromPoint(center.x,center.y)===canvas)return true;
    if(g.kind!=='mur'||parts.length!==1||parts[0]!==wallGhost)return false;
    const mesh=parts[0],geometry=mesh.geometry;
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    const box=geometry.boundingBox;if(!box||box.isEmpty())return false;
    mesh.updateWorldMatrix(true,false);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
      const p=screenOfPoint(v3(x,y,z).applyMatrix4(mesh.matrixWorld));if(!p)return false;
      left=Math.min(left,p.x);right=Math.max(right,p.x);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);
    }
    const rect=canvas.getBoundingClientRect();if(!(right>left&&bottom>top&&rect.width>0&&rect.height>0))return false;
    // At most nine rays, upper portions first. The projected box proposes
    // sample locations only; a ray must intersect the actual selected mesh.
    for(const fy of [.25,.5,.75])for(const fx of [.25,.5,.75]){
      const x=left+(right-left)*fx,y=top+(bottom-top)*fy;
      if(x<rect.left||x>=rect.right||y<rect.top||y>=rect.bottom||document.elementFromPoint(x,y)!==canvas)continue;
      assistVisibilityNdc.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);
      assistVisibilityRay.setFromCamera(assistVisibilityNdc,lens);
      if(assistVisibilityRay.intersectObject(mesh,false).length)return true;
    }
    return false;
  }
  function syncGhost(s:State){
    constructionClueDisplay.reflect(clueOwner===s?constructionClues:[],(x,z)=>constructionGround(s,x,z));
    const g=ghost;preview.visible=!!g;floorOutline.visible=false;benchAssisePreviewKey='';if(g?.kind!=='etabli')benchAssiseDisplay.remove('preview');
    if(g?.kind==='fenetre'){void fenetreAsset.request();if(!fenetreGhost)preview.visible=false;}
    canvas.dataset.fenetrePreview=g?.kind==='fenetre'?(fenetreGhost?'blender':fenetreAsset.status()):'aucun';
    if(g?.kind==='toit'&&!shelterAttempted)preloadShelter();
    const roofPreview=g?.kind==='toit'?roofSource():'aucun';
    const roofPlacement=g?.kind==='toit'?(g.valid?'valide':'refuse'):'aucun';
    if(canvas.dataset.toitPreview!==roofPreview)canvas.dataset.toitPreview=roofPreview;
    if(canvas.dataset.toitPose!==roofPlacement)canvas.dataset.toitPose=roofPlacement;
    if(g?.kind==='mur')preloadWall();
    if(g?.kind==='porte')preloadConstruction();
    if(g?.kind==='auvent')void canopyAsset.request();
    canvas.dataset.auventPreview=g?.kind==='auvent'?(canopyGhost?'blender':canopyAsset.status()):'aucun';
    canvas.dataset.auventPose=g?.kind==='auvent'?(g.valid&&canopyGhost?'valide':'refuse'):'aucun';
    canvas.dataset.portePreview=g?.kind==='porte'?(doorGhost?'blender':canvas.dataset.constructionBois??'chargement'):'aucun';
    wallGhost.visible=wallReady();
    const wallPreview=g?.kind==='mur'?wallSource():'aucun';
    if(canvas.dataset.murPreview!==wallPreview)canvas.dataset.murPreview=wallPreview;
    if(g?.kind==='feu')preloadHearth();
    const firePreview=g?.kind==='feu'?hearthSource():'aucun';
    if(canvas.dataset.foyerPreview!==firePreview)canvas.dataset.foyerPreview=firePreview;
    for(const [kind,key] of [['casier','casierPreview'],['etabli','benchPreview'],['caillebotis','caillebotisPreview']] as const){
      if(g?.kind!==kind){canvas.dataset[key]='aucun';continue;}
      const up=kind==='etabli'?benchPreviewII(s,g.move?.owner===s?g.move.id:undefined):!!s.atelier?.bench2,mounted=bindAtelier(kind,up,ghosts[kind],atelierGhosts[kind],true,g.p.angleSol);
      atelierGhosts[kind]=mounted.mesh;
      canvas.dataset[key]=mounted.part?'blender':statusOfAtelier(kind,up,g.p.angleSol);
      canvas.dataset.atelierPreviewVariant=mounted.label;
      if(kind==='etabli'&&mounted.mesh){
        const m=mounted.mesh,move=g.move,plan=move?.plan;
        m.onAfterRender=(_renderer,scene,camera,geometry,material)=>{
          if(scene!==stage||camera!==lens||!g.valid||ghost!==g||move?.owner!==s||!plan||material!==previewMat||geometry!==m.geometry)return;
          const source=stationParts(s,move.id);if(source?.b.kind!=='etabli'||!source.actual.part||source.actual.part.geometry!==geometry)return;
          if(![up?'nouveau':'base',...(up?['provisoire-II']:[])].includes(stationVisual(s,move.id)))return;
          benchMoveFrame={owner:s,plan,mesh:m,geometry:m.geometry};
        };
      }
    }
    if(g?.kind!=='casier'&&g?.kind!=='etabli'&&g?.kind!=='caillebotis')canvas.dataset.atelierPreviewVariant='aucun';
    if(g?.kind==='jardin')preloadGarden();
    const gardenPreview=g?.kind==='jardin'?canvas.dataset.potager:'aucun';
    if(canvas.dataset.potagerPreview!==gardenPreview)canvas.dataset.potagerPreview=gardenPreview;
    if(g?.kind==='scierie')preloadSawmill();
    const sawPreview=g?.kind==='scierie'?canvas.dataset.scierie:'aucun';
    if(canvas.dataset.scieriePreview!==sawPreview)canvas.dataset.scieriePreview=sawPreview;
    if(g?.kind==='scierie'){
      const model=sawmillModel?.model;
      // Ordinary new placement remains level I. A relocation must match the
      // actual native source level; never display the fallback as confirmable.
      const source=g.move&&g.move.owner===s?sawmillMoveSource(s,g.move.id):undefined;
      const part=g.move?source?.part:model?.base;
      sawGhost.visible=bladeGhost.visible=!!part&&!!model;
      if(part&&model){sawGhost.geometry=part.geometry;bladeGhost.geometry=model.blade.geometry;}
      else if(g.move)preview.visible=false;
    }
    if(!g){delete canvas.dataset.floorPreview;return;}
    const {x,z}=g.p;
    const supported=g.floorId?floorPreview(s,g.floorId,{x,z,a:g.a}):null;
    const benchPose={x,z,a:g.a},benchBase=constructionGround(s,x,z),benchSupport=g.kind==='etabli'&&benchNeedsAssises(benchPose,benchBase,(u,v)=>constructionGround(s,u,v));
    if(benchSupport){
     void benchAssiseAsset.request();const q=benchAssiseDisplay.mount('preview',atelierGhosts.etabli?.visible?benchAssiseAsset.asset()?.pack:undefined,benchPose,benchBase,(u,v)=>constructionGround(s,u,v),previewMat,s.seed+':'+(s.cite?.ouvrage??''));
     if(q.plan.ok&&q.mounted===q.plan.feet.reduce((n,f)=>n+1+Number(f.lengthIndex!==null),0))benchAssisePreviewKey=benchAssisePoseKey(benchPose,benchBase);
    }else if(g.kind==='etabli')benchAssiseDisplay.remove('preview');
    preview.position.set(x,supported?supported.ghostY:g.kind==='fenetre'||benchSupport?benchBase:Math.max(.06,constructionGround(s,x,z))+.028,z);
    if(g.floorId&&(!supported||canvas.dataset.ateliers!=='blender'||canvas.dataset.casier!=='blender'))preview.visible=false;
    if(supported){
      const f=selectedSquare(s,supported.id)!;
      floorOutline.visible=preview.visible;floorOutline.position.set(f.x,supported.level+.018,f.z);floorOutline.rotation.y=f.a;
      if(preview.visible)canvas.dataset.floorPreview=JSON.stringify({id:supported.id,x,z,y:supported.level,a:g.a});else delete canvas.dataset.floorPreview;
    }else delete canvas.dataset.floorPreview;preview.rotation.y=g.kind==='mur'||g.kind==='porte'||g.kind==='fenetre'?-g.a:g.a;
    previewMat.color.setHex(g.valid?0x58d9a8:0xe37c6c);previewClothMat.color.copy(previewMat.color);signalMat.color.setHex(g.valid?0xa2f9cf:0xffa08b);
    goodLine.visible=g.valid;badLine.visible=!g.valid;
    ghostMark.scale.set((g.kind==='mur'||g.kind==='porte'||g.kind==='fenetre')?1.48:g.kind==='toit'?1.81:g.kind==='auvent'?2.1:.86,1,(g.kind==='mur'||g.kind==='porte'||g.kind==='fenetre')?.53:g.kind==='toit'?1.34:g.kind==='auvent'?1.9:.86);
    for(const k of Object.keys(ghosts) as Kind[])ghosts[k].visible=k===g.kind&&(k!=='feu'||hearthReady())&&(k!=='toit'||roofReady())&&(k!=='auvent'||!!canopyGhost)&&(k!=='fenetre'||!!fenetreGhost);
    if(g.kind==='scierie'&&g.move?.owner===s&&g.move.plan&&g.valid){
      const source=sawmillMoveSource(s,g.move.id),model=sawmillModel?.model;
      if(source&&model)sawmillMoveWitness.begin({owner:s,source:source.b,plan:g.move.plan,level:!!source.b.improved,part:source.part,bladePart:model.blade,y:Math.max(.06,constructionGround(s,x,z))+.028});
    }
    if(g.kind==='casier'&&g.move?.owner===s&&g.move.plan&&g.valid&&!g.floorId){
      const source=crateMoveSource(s,g.move.id),mesh=atelierGhosts.casier;
      if(source&&mesh)crateMoveWitness.begin({owner:s,source:source.b,plan:g.move.plan,part:source.part,mesh,y:Math.max(.06,constructionGround(s,x,z))+.028});
    }
  }
  let pending:Action|undefined,owner:State|undefined,action:ActionPose;
  function gesture(s:State,kind:Gesture,target?:Point,node?:string){
    owner=s;
    // Décider au départ : le chargement du pic ne change pas une pose en cours.
    pending={kind:kind==='mine'&&!hero?.hasPic?'pickup':kind,node,target:target&&{x:target.x,z:target.z},start:s.t};
  }
  const chips=new T.InstancedMesh(new T.BoxGeometry(.115,.046,.066),masonry,8);
  chips.frustumCulled=false;
  stage.add(chips);
  for(let i=0;i<chips.count;i++)chips.setColorAt(i,ink(i%2?0xffd791:0xcb8246));
  function woodChips(s:State){
    const pin=action?.target;
    chips.visible=false;
    if(reduced||!pin||action?.kind!=='chop'||action.t<.51)return;
    const h=worldHeight(s.seed,pin.x,pin.z)+1.08,t=(action.t-.51)/.49;
    chips.visible=true;
    for(let i=0;i<chips.count;i++){
      const a=i*2.4,r=.19+t*(.62+.19*(i%4));
      const y=h+t*(.52+i*.14)-2.65*t*t;
      chips.setMatrixAt(i,placeMatrix(pin.x+r*Math.sin(a),y,pin.z+r*Math.cos(a),a+t*7,1-t*t)
        .multiply(tmpTilt.makeRotationX(a+t*9)));
    }
    chips.instanceMatrix.needsUpdate=true;
  }
  const walking=makeWalkingPose();
  let patelleRoot:T.Group|undefined,patelleTilt:T.Group|undefined;
  let patelle:Awaited<ReturnType<typeof makePatelleBlender>>|undefined;
  let patelleLoading=false,patelleAttempted=false,patelleAttempts=0;
  canvas.dataset.patelleModele="attente";
  const creteRockMat=new T.MeshStandardMaterial({color:0x9a9682,roughness:.92});
  let relicMesh:T.Mesh|undefined,relicPlanted=false;
  let lisiere:Awaited<ReturnType<typeof makeLisiereBlender>>|undefined;
  let lisiereLoading=false,lisiereAttempted=false,lisiereAttempts=0;
  const lisierePose=createLisierePose();
  const lisiereMark=(name:'lisiereVisible'|'lisiereAlerte'|'lisierePince',value:string)=>{
    if(canvas.dataset[name]!==value)canvas.dataset[name]=value;
  };
  function preloadLisiere(retry=false){
    if(dead||lisiere||lisiereLoading||(lisiereAttempted&&!retry))return;
    lisiereAttempted=lisiereLoading=true;canvas.dataset.lisiere='chargement';
    const attempt=++lisiereAttempts;
    void lisiereDeadline(()=>makeLisiereBlender(lisiereRetryUrl(new URL('./assets/bete-lisiere.glb',import.meta.url).href,attempt))).then(asset=>{
      if(dead){asset.dispose();return;}
      asset.scene.visible=false;stage.add(asset.scene);lisiere=asset;
      canvas.dataset.lisiere='blender';
    }).catch(()=>{if(!dead)canvas.dataset.lisiere='indisponible';})
      .finally(()=>{lisiereLoading=false;});
  }
  preloadLisiere();
  function syncLisiere(s:State,dt=0,hidden=false){
    const site=hidden?null:activeLisiere(s);
    const visible=!!(lisiere&&site&&dist(s.player,site)<=30&&(s.lisiere?.rest??0)<=10);
    const pose=lisierePose(s,site,visible,dt,reduced);
    lisiereMark('lisiereVisible',String(visible));
    lisiereMark('lisiereAlerte',String(pose.alert));
    lisiereMark('lisierePince',String(pose.pinch));
    if(!lisiere)return null;
    lisiere.scene.visible=visible;
    lisiere.pose(pose);
    if(!visible||!site)return null;
    lisiere.scene.position.set(site.x,heightAt(s.seed,site.x,site.z),site.z);
    lisiere.scene.rotation.y=Math.atan2(s.player.x-site.x,s.player.z-site.z);
    return site;
  }
  function preloadPatelle(retry=false){
    if(dead||patelle||patelleLoading||(patelleAttempted&&!retry))return;
    patelleAttempted=patelleLoading=true;canvas.dataset.patelleModele='chargement';
    const attempt=++patelleAttempts;
    void lisiereDeadline(()=>makePatelleBlender(lisiereRetryUrl(new URL('./assets/patelle-de-veille.glb',import.meta.url).href,attempt))).then(asset=>{
      if(dead){asset.dispose();return;}
      patelle=asset;patelleTilt!.add(asset.scene);
      canvas.dataset.patelleModele='blender';
    }).catch(()=>{if(!dead)canvas.dataset.patelleModele='indisponible';}).finally(()=>{patelleLoading=false;});
  }
  let shellDefeat:ReturnType<typeof defeatMotion>|undefined;
  function syncPatelle(s:State,dt:number){
    const active=s.region==='shoal'&&s.shoalVisited&&!atSea(s);
    if(patelleRoot)patelleRoot.visible=active&&s.patelle?.phase!=='vaincue';
    if(!active)shellDefeat?.(s,dt,true,reduced);
    if(relicMesh)relicMesh.visible=active&&relicPlanted;
    if(!active)return;
    const site=worldPatelleSite(s), phase=s.patelle?.phase??'calme';
    preloadVestiges();
    if(dist(s.player,site.relic)<15){
      if(!relicMesh){
        relicMesh=new T.Mesh(new T.BufferGeometry(),creteRockMat);
        relicMesh.visible=false;
        stage.add(relicMesh);
      }
      const model=vestigesAsset?.model;
      if(model&&!relicPlanted){
        const shape=mergeVestiges(model,[
          {kind:'Ashlar',tint:0x8e8a75,pos:[-.37,.25,0],scale:[.72,.51,.51],rotation:[.05,-.13,-.09]},
          {kind:'Slab',tint:0xa3a284,pos:[.35,.27,0],scale:[.75,.52,.45],rotation:[-.11,.14,.12]},
          {kind:'Cap',tint:0xb5ab87,pos:[-.32,.51,-.04],scale:[.38,.13,.28],rotation:[.05,0,.06]},
        ]);
        relicMesh.geometry.dispose();relicMesh.geometry=shape;
        relicMesh.material=model.material;relicMesh.scale.setScalar(1);
        relicPlanted=true;relicMesh.visible=true;canvas.dataset.creteVestige="blender";
      }
      relicMesh.position.set(site.relic.x,worldHeight(s.seed,site.relic.x,site.relic.z)+(relicPlanted?0:.18),site.relic.z);
    }else if(relicMesh)relicMesh.visible=false;
    if(!patelleRoot){
      patelleRoot=new T.Group();patelleTilt=new T.Group();patelleRoot.add(patelleTilt);
      stage.add(patelleRoot);shellDefeat=defeatMotion(patelleRoot);
    }
    const {x,z}=site.origin,y=worldHeight(s.seed,x,z);
    patelleRoot.position.set(x,y+.015,z);
    const heading=s.patelle&&'heading' in s.patelle?s.patelle.heading:site.guardHeading;
    patelleRoot.rotation.y=heading;
    const slope=(a:number)=>{
      const dx=.45*Math.sin(a),dz=.45*Math.cos(a);
      return T.MathUtils.clamp((worldHeight(s.seed,x+dx,z+dz)-worldHeight(s.seed,x-dx,z-dz))/.9,-.15,.15);
    };
    patelleTilt!.rotation.set(-Math.atan(slope(heading)),0,Math.atan(slope(heading+Math.PI/2)));
    preloadPatelle();
    const remaining=s.patelle&&'remaining' in s.patelle?s.patelle.remaining:0;
    patelle?.pose(phase,remaining,reduced);
    patelleRoot.visible=phase!=='vaincue';
    shellDefeat?.(s,dt,!patelle,reduced);
    canvas.dataset.patellePhase=phase;
  }
  function syncCarrelet(s:State, player:Point&{a:number}, dt:number){
    const near=s.shoalVisited&&(s.region==='shoal'&&!atSea(s)&&s.carrelet?.state.block.place==='held'||Math.hypot(s.chart.centers.shoal.x-player.x,s.chart.centers.shoal.z-player.z)<65);
    const data=near?worldCarreletStatus(s):null;
    if(data&&!carreletScene){carreletScene=createCarreletScene(()=>{
      const model=carreletScene;if(!model)return;
      const {rack,weight}=model.statuses();canvas.dataset.carreletStructure=rack;canvas.dataset.contrepoidsModele=weight;
      if(model.root.visible)canvas.dataset.carreletModele=rack==='blender'&&weight==='blender'?'blender':rack==='indisponible'||weight==='indisponible'?'indisponible':'chargement';
      canvas.dispatchEvent(new Event('carrelet-model-status'));
    });stage.add(carreletScene.root);}
    const status=carreletScene?.sync(data,p=>worldHeight(s.seed,p.x,p.z),player,dt,reduced,s.carrelet?.state.net?.elapsed??0);
    if(!status)return;
    const marks={carreletModele:status.model,contrepoidsPhase:status.phase,carreletFilet:status.filet,carreletBanc:status.banc};
    for(const [key,value] of Object.entries(marks))if(canvas.dataset[key]!==value)canvas.dataset[key]=value;
  }
  function animateActors(s:State, player:Point&{a:number}, y:number, dt:number,cloches?:{atSea:boolean;alpineZone?:'dent'|'massif'}){
    const hit=s.hit??0, sailing=cloches?.atSea??atSea(s);
    const {speed:travelSpeed}=walking(player,elapsed,sailing);
    const speed=travelSpeed*turnStride(heading,player.a);
    entity.model.visible=true;
    const modern=heroDisplay.model();
    hero=modern?loadedHeroes.get(modern):undefined;
    entity.model.position.set(player.x,y+.032,player.z);
    const goal=action?.target;
    const turnTo=goal?Math.atan2(goal.x-player.x,goal.z-player.z)-heading:0;
    const facing=heading+Math.atan2(Math.sin(turnTo),Math.cos(turnTo))*(action?.face??0);
    entity.model.rotation.y=facing;
    // The seat stays on the same boat transform even when the hull is moving.
    const carryWeight=s.carrelet?.state.block.place==='held'&&!sailing&&!cloches?.alpineZone;
    if(!cloches)syncCarrelet(s,{x:player.x,z:player.z,a:facing},dt);
    playerShadow.visible=!sailing;
    if(sailing){
      entity.model.position.y=skiff.group.position.y+.10;
      entity.model.rotation.y=player.a;
    }else if(cloches){playerShadow.position.set(player.x,y+.035,player.z);if(cloches.alpineZone)playerShadow.rotation.set(0,0,0);}
    else if(s.j2?.on||s.buildings.some(b=>b.floorBearing&&floorContains(b,player))){playerShadow.position.set(player.x,y+.035,player.z);playerShadow.rotation.set(0,0,0);}
    else alignToGround(s,player.x,player.z,playerShadow);
    const applied:HeroFrame|null=modern&&hero?{x:player.x,y,z:player.z,heading:sailing?player.a:facing,zone:s.seed+'/'+(cloches?.alpineZone??(cloches?'cloches':s.region)),
      dt,speed,reduced,action,carryWeight,supportHeight:cloches||sailing?undefined:visualFootSupport(s),oars:skiff.oars,stroke:skiff.stroke,armed:!!s.axe,lame:s.atelier?.lame,axe2:s.atelier?.axe2,pick2:s.atelier?.pick2,jacket2:s.atelier?.jacket2,equippedPic:s.atelier?.pic,equippedCape:s.atelier?.cape,elapsed,seat:sailing?skiff.group:undefined}:null;
    if(applied&&hero)hero.update(applied);
    if(s.j2?.on&&!cloches&&hero)canvas.dataset.j2ActorRenderY=String(hero.scene.getWorldPosition(new T.Vector3()).y);else delete canvas.dataset.j2ActorRenderY;
    const axeMode=hero?hero.axeMode:'none';
    if(canvas.dataset.axe!==axeMode)canvas.dataset.axe=axeMode;
    for(const [key,value] of Object.entries({axeVersion:s.axe?hero?.actualGear.axe??'none':'none',picVersion:s.atelier?.pic?hero?.actualGear.pic??'none':'none',capeVersion:s.atelier?.cape?hero?.actualGear.cape??'none':'none'}))if(canvas.dataset[key]!==value)canvas.dataset[key]=value;
    const capeMode=!s.atelier?.cape?'none':modern&&hero?.capeVisible?'blender':'secours';
    if(canvas.dataset.cape!==capeMode)canvas.dataset.cape=capeMode;
    const picMode=!s.atelier?.pic?'none':hero?.hasPic?'blender':'secours';
    const picVisible=modern&&hero?.picVisible?'oui':'non';
    if(canvas.dataset.pic!==picMode)canvas.dataset.pic=picMode;
    if(canvas.dataset.picVisible!==picVisible)canvas.dataset.picVisible=picVisible;
    const picModelStatus=gearVisualStatus(!!s.atelier?.pic,!!s.atelier?.pick2,hero?.actualGear.pic,hero?.picStatus,hero?.upgradeStatus);
    const capeModelStatus=gearVisualStatus(!!s.atelier?.cape,!!s.atelier?.jacket2,hero?.actualGear.cape,hero?.capeStatus,hero?.upgradeStatus);
    if(canvas.dataset.picModelStatus!==picModelStatus)canvas.dataset.picModelStatus=picModelStatus;
    if(canvas.dataset.capeModelStatus!==capeModelStatus)canvas.dataset.capeModelStatus=capeModelStatus;
    const e=cloches?null:s.enemy;beast.group.visible=enemyShadow.visible=!!(fend&&e&&e.hp>0);
    defeat(s,dt,!!cloches||!fend,reduced);
    if(!fend||!e||e.hp<=0){fendWorld=undefined;beast.warning.visible=false;return modern&&hero?applied:null;}
    const pose=sampleFendSelPose(e.phase,elapsed,reduced);
    const hy=heightAt(s.seed,e.x,e.z);
    beast.group.position.set(e.x,hy+.026,e.z);beast.group.rotation.y=e.a;
    {
      const duration=e.phase==='alerte'?1.05:e.phase==='charge'?.67:0;
      const age=Math.max(0,duration-e.timer);
      fendGroundSeed=s.seed;
      if(fendWorld!==s){fend.update.reset();fendWorld=s;fendClock=s.t;}
      fendMotion.dt=clamp(s.t-fendClock,0,.075);fendClock=s.t;
      fend.update(e.phase,age,reduced,fendMotion);
    }
    beast.warning.visible=pose.cue;
    beast.warning.position.y=(heightAt(s.seed,e.x+Math.sin(e.a)*2.12,e.z+Math.cos(e.a)*2.12)-hy)*.80;
    alignToGround(s,e.x,e.z,enemyShadow);return modern&&hero?applied:null;
  }
  function drawTitle(s:State,box:DOMRectReadOnly){
    invalidateOrdinaryRenderProof();ordinaryDisplayBinding=undefined;
    delete canvas.dataset.canotAmarrage;
    if(alpineShown)clearAlpineDisplay();
    benchAssiseDisplay.clear();benchAssiseFrameOwner=undefined;benchAssiseFrameKey=benchAssisePreviewKey='';
    if(j6Lab)j6Runtime?.clear();
    crateMoveWitness.clear();delete canvas.dataset.casierMovePreview;
    clearFloorSnapshot();
    entity.model.visible=false;
    stoneBurst.begin();syncLisiere(s,0,true);canvas.dataset.lisiereRoseaux='normaux';
    setChalk([],()=>0,"title");setFerrures([],[],false,"title");
    cleanCloches();delete canvas.dataset.gesteCloches;delete canvas.dataset.gouletExcursion;delete canvas.dataset.foursModele;delete canvas.dataset.ferrureModele;
    if(dead||!sizeCanvas())return false;
    const canvasBox=canvas.getBoundingClientRect();
    const x=clamp(Math.round(box.left-canvasBox.left),0,viewWidth),y=clamp(Math.round(canvasBox.bottom-box.bottom),0,viewHeight);
    const w=Math.min(Math.round(box.width),viewWidth-x),h=Math.min(Math.round(box.height),viewHeight-y);
    if(w<2||h<2)return false;
    const next=[s.seed,x,y,w,h,viewWidth,viewHeight,pixel].join(':');
    if(next===titleFrame)return true;
    if(s.seed!==stateSeed)loadLand(s);
    j2Root.visible=j2GhostRoot.visible=j3Root.visible=false;j3Ghost=null;clearOwnedJ3();clearGhostJ3();
    syncQuay();
    const yaw=.49,pitch=1.09,cos=Math.cos(yaw),sin=Math.sin(yaw),rise=Math.sin(pitch),run=Math.cos(pitch);
    const right=v3(cos,0,-sin), up=v3(-sin*rise,run,-cos*rise);
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(let i=0;i<96;i++){
      const a=i/96*TAU,r=radiusAt(s.seed,a),px=Math.cos(a)*r,pz=Math.sin(a)*r;
      const rx=px*cos-pz*sin,ry=-(px*sin+pz*cos)*rise;
      minX=Math.min(minX,rx);maxX=Math.max(maxX,rx);minY=Math.min(minY,ry);maxY=Math.max(maxY,ry);
    }
    const units=Math.max((maxX-minX)/(w*.82),(maxY-minY+3)/(h*.74));
    const center=right.multiplyScalar((minX+maxX)*.5).addScaledVector(up,(minY+maxY+3)*.5);
    postcardLens.position.copy(center).addScaledVector(v3(sin*run,rise,cos*run),83);
    postcardLens.lookAt(center);postcardLens.updateMatrixWorld(true);
    postcardLens.left=-units*w*.5;postcardLens.right=units*w*.5;postcardLens.top=units*h*.5;postcardLens.bottom=-units*h*.5;
    postcardLens.updateProjectionMatrix();
    // Same island, freed of small details unreadable at this scale. Neither the game's camera nor its clock is advanced here.
    seaMat.uniforms.uSprayRain.value=0;
    syncSky(0,0,0,.24);
    renderer.setScissorTest(false);
    renderer.setViewport(0,0,viewWidth,viewHeight);
    renderer.setClearColor(0x243b40,1);renderer.clear();
    renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.setScissorTest(true);
    try{renderer.render(stage,postcardLens);}
    finally{renderer.setScissorTest(false);renderer.setViewport(0,0,viewWidth,viewHeight);}
    titleFrame=next;
    return true;
  }
  let clochesFrameOwner:State|undefined;
  function cleanCloches(){
    clochesFrameOwner=undefined;
    if(!clochesRender)return;
    const relief=clochesRender.relief;relief.removeFromParent();relief.geometry.dispose();(relief.material as T.Material).dispose();
    clochesRender.dock.dispose();delete canvas.dataset.quaiCloches;delete canvas.dataset.quaiClochesPose;delete canvas.dataset.quaiClochesScreen;delete canvas.dataset.quaiClochesCount;
    clochesRender.visual.dispose();clochesRender.fours?.dispose();clochesRender=undefined;delete canvas.dataset.calcaireLame;syncCalcaireStatus();
  }
  function mountedGouletDetail():GouletExcursionDetail{
    return shoalScene?.parent===stage&&shoalScene.visible&&seaScenery?.parent===stage&&seaScenery.visible&&pier?.parent===seaScenery&&pier?.visible?shoalDetail??'absent':'absent';
  }
  /** A late model can arrive with the simulation/frame clock stopped. Present
   * the same already framed excursion once, not a new simulation or camera step. */
  function presentMountedPier(s:State){
    const current=!dead&&hasFrame&&clochesFrameOwner===s&&pierState===s&&stateSeed===s.seed&&clochesRender?.seed===s.seed&&canvas.dataset.gesteCloches!==undefined&&canvas.dataset.pontonSeed===String(s.seed)&&canvas.dataset.ponton==='blender';
    return presentLatePierFrame(current,mountedGouletDetail(),canvas.dataset.gouletExcursion,()=>{invalidateOrdinaryRenderProof();renderWorld();},detail=>{canvas.dataset.gouletExcursion=detail;});
  }
  function drawCloches(s:State,v:NonNullable<ReturnType<typeof presentationCloches>>,dt:number,pose:MotionPose,chalkSource?:Point,forge?:{sites:ReturnType<typeof forgeSites>;view:FoursView}){
    invalidateOrdinaryRenderProof();
    delete canvas.dataset.canotAmarrage;
    benchAssiseDisplay.clear();benchAssiseFrameOwner=undefined;benchAssiseFrameKey=benchAssisePreviewKey='';
    if(j6Lab)j6Runtime?.clear();
    crateMoveWitness.clear();delete canvas.dataset.casierMovePreview;
    if(dead)return;
    delete canvas.dataset.canotAmarrage;
    if(alpineShown)clearAlpineDisplay();
    clearFloorSnapshot();
    clearWindowIIUpgrade();delete canvas.dataset.fenetreMounted;delete canvas.dataset.fenetreIIMounted;
    if(titleFrame)titleFrame='';
    j2Root.visible=j2GhostRoot.visible=j3Root.visible=false;j3Ghost=null;clearOwnedJ3();clearGhostJ3();delete canvas.dataset.j2Actor;
    stoneBurst.begin();syncLisiere(s,0,true);canvas.dataset.lisiereRoseaux='normaux';
    if(stateSeed!==s.seed)loadLand(s);
    if(!canotAttempted)preloadCanot();
    const rebuildExcursion=clochesRender?.seed!==s.seed||clochesRender?.wind!==v.wind;
    const enteringExcursion=rebuildExcursion||clochesFrameOwner!==s;
    if(rebuildExcursion){
      cleanCloches();
      const visual=makeClochesVisual({fins:[{at:v.site.center,height:2.1,width:1.75,yaw:.3}],
        vents:[{at:{x:v.site.center.x-2,z:v.site.center.z+1},bearing:v.wind==='east'?Math.PI/2:-Math.PI/2}],ground:v.height},'near');
      const relief=makeClochesRelief(v.site.center,v.height,'near',chalkSource);
      const dock=makeClochesQuayView(v.site.dock.berth);
      stage.add(relief,visual.group,dock.group);void quaiClochesAsset.request();
      const fours=forge?makeFoursScene(v.height,forge.sites):undefined;if(fours)stage.add(fours.group);
      clochesRender={seed:s.seed,wind:v.wind,relief,visual,dock,fours};
    }
    dt=clamp(Number.isFinite(dt)?dt:0,0,.08);elapsed+=dt;
    void calcaireAsset.request();const calcaireLame=calcaireAsset.model()?.LameCalcaire;canvas.dataset.calcaireLame=calcaireLame?String(clochesRender!.visual.useCalcaire(calcaireLame).count):'0';syncCalcaireStatus();
    clochesRender!.visual.update(elapsed,reduced);
    const dock=clochesRender!.dock;dock.sync(quaiClochesAsset.model());canvas.dataset.quaiCloches=dock.model()?'blender':quaiClochesAsset.status();canvas.dataset.quaiClochesCount=String(dock.group.children.length);if(dock.model())canvas.dataset.quaiClochesPose=JSON.stringify([...dock.group.position.toArray(),dock.group.rotation.y]);else delete canvas.dataset.quaiClochesPose;
    if(forge&&clochesRender!.fours){clochesRender!.fours.sync(forge.view);canvas.dataset.foursModele=clochesRender!.fours.status();}
    action=undefined;pending=undefined;owner=undefined;preview.visible=false;floorOutline.visible=false;clearAssistFrame();constructionClueDisplay.clear();clueOwner=undefined;delete canvas.dataset.floorTargets;delete canvas.dataset.floorPreview;delete canvas.dataset.floorCrates;fireShadow.visible=false;
    const h=v.height(pose.x,pose.z);
    const snap=!init||Math.hypot(focus.x-pose.x,focus.z-pose.z)>11;
    focus.lerp(face.set(pose.x,h+.39,pose.z),snap||reduced?1:1-Math.exp(-dt*9));
    const turn=Math.atan2(Math.sin(pose.a-heading),Math.cos(pose.a-heading));
    heading+=turn*(ordinaryAlpineDrawing||ordinaryProofDrawing||snap||reduced?1:1-Math.exp(-dt*20));
    azimuth=mix(azimuth,angleTarget,reduced?1:1-Math.exp(-dt*17));
    zoomFactor=mix(zoomFactor,zoomTarget,reduced?1:1-Math.exp(-dt*17));
    if(!fit(zoomFactor*(v.atSea?1.39:1)))return;
    const p=.785,horizontal=Math.cos(p)*62;
    // The projected excursion keeps the historical shore in the same sea.
    // Direct resume does not pass through draw(), so it needs the same real meshes.
    // Do not keep full historical scenery when the actual camera is far away.
    const reach=Math.hypot(lens.right,lens.top/Math.sin(p));
    // Un nouveau contexte Cloches n’hérite pas de la LOD de la rive précédente.
    const detail=excursionShoalDetail(pose,s.chart.centers.shoal,reach,shoalDetail,enteringExcursion);
    if(detail==='absent'){
      if(shoalScene)cleanShoal();if(seaScenery)cleanSeaScenery();
      seaMat.uniforms.uShoalEnabled.value=0;
    }else showShoal(s,elapsed,detail);
    lens.position.set(focus.x+Math.sin(azimuth)*horizontal,focus.y+Math.sin(p)*62,focus.z+Math.cos(azimuth)*horizontal);
    lens.lookAt(focus);lens.updateMatrixWorld(true);
    skiff.group.visible=!!canotModel;
    skiff.group.position.x=v.atSea?pose.x:v.boat.x;skiff.group.position.z=v.atSea?pose.z:v.boat.z;
    skiff.group.rotation.y=v.atSea?pose.a:v.boat.heading;
    animateSkiff(skiff,elapsed,v.boat.speed,0,reduced);
    if(waterHull!==skiff.rooflessHull.geometry){waterHull=skiff.rooflessHull.geometry;waterSlices=skiffSlices(waterHull);}
    skiff.group.updateWorldMatrix(true,false);
    seaMat.uniforms.uSkiffOn.value=canotModel?1:0;
    seaMat.uniforms.uSkiffCenter.value.set(skiff.group.position.x,skiff.group.position.z);
    seaMat.uniforms.uSkiffLocal.value.copy(skiff.group.matrixWorld).invert();
    skiffWaterSpans(waterSlices,skiff.group.matrixWorld,seaMat.uniforms.uSkiffSpans.value);
    const weather=seaWeather(s.t),cycle=s.t%900;
    syncSky(elapsed,cycle>=694?.8:0,weather.storm,cycle>=560&&cycle<650?.5:0);
    syncRain(s,cycle>=610&&cycle<873?weather.storm:0,h,pose);
    const applied=animateActors(s,pose,h,dt,v);
    init=true;hasFrame=true;
    canvas.dataset.gesteCloches=v.atSea?'ramer':'marcher';
    const quayScreen=dock.model()?screenOfPoint(v3(v.site.dock.berth.x,.56,v.site.dock.berth.z+2.1)):null;if(quayScreen)canvas.dataset.quaiClochesScreen=JSON.stringify(quayScreen);else delete canvas.dataset.quaiClochesScreen;
    renderWorld();
    clochesFrameOwner=s;canvas.dataset.gouletExcursion=mountedGouletDetail();
    return !renderer.getContext().isContextLost()?applied:null;
  }
  /** Scoped alpine display on the existing renderer/actor/skiff. The scene
   * owns the stage through the admitted runtime, never through this draw. */
  function clearAlpineDisplay(){
    if(alpineLab)resetMountain();
    if(!alpineShown)return;
    for(const [o,was] of alpineHidden)if(o.parent===stage)o.visible=was;
    alpineHidden.clear();if(alpineShown.parent===stage)alpineShown.visible=false;alpineShown=null;alpineActorGround=null;alpineSea?.clear();
    seaMat.uniforms.uShoalEnabled.value=alpineShoreBefore;seaMat.uniforms.uSprayRain.value=alpineSprayBefore;
    delete canvas.dataset.alpinePose;delete canvas.dataset.alpineFrame;delete canvas.dataset.alpineGear;if(alpineLab)delete canvas.dataset.massifSurface;init=false;
  }
  let ordinaryAlpineDrawing=false,ordinaryAlpineFrame:HeroFrame|null=null;
  let ordinaryCiteFrame:{world:State;anchor:T.Mesh}|null=null,ordinaryCiteSeen:T.Mesh|null=null;
  function ordinaryCiteParts(w:State){
    const model=citeAsset.model(),hall=halleAsset.model(),root=citeScene?.root;if(!model||!hall||!root||root.parent!==shoalScene||!root.visible||groundState!==w||footInteraction(w).kind!=='cite-caisson')return null;
    const appui=lectureChantierCite(w);if(!appui)return null;const anchorKey=appui==='ponton'?'CiteAnneauAppui':appui==='terrasses'?'CiteMuretAppui':'CiteTreuilAppui',anchorName=anchorKey==='CiteTreuilAppui'?'CiteTreuil':anchorKey==='CiteAnneauAppui'?'CiteAnneau':'CiteMuret';
    const anchor=root.getObjectByName(anchorName),caisson=root.getObjectByName('CiteCaissonModele'),portique=root.getObjectByName('HallePortique');
    if(!(anchor instanceof T.Mesh)||anchor.parent!==root||!anchor.visible||anchor.geometry!==model[anchorKey].geometry||anchor.material!==model[anchorKey].material||!(caisson instanceof T.Mesh)||caisson.parent?.parent!==root||caisson.geometry!==model.CiteCaisson.geometry||caisson.material!==model.CiteCaisson.material||!(portique instanceof T.Mesh)||portique.parent!==root||portique.geometry!==hall.HallePortique.geometry||portique.material!==hall.HallePortique.material)return null;
    return {anchor,caisson,portique};
  }
  // Main's ordinary comparison is not the legacy alpine host's render proof.
  // Retain a separate witness only for a current native permanent-choice intent.
  function visibleOuvragePart(part:T.Object3D){
    for(let o:T.Object3D|null=part;o;o=o.parent){if(!o.visible)return false;if(o===shoalScene)return true;}return false;
  }
  function localOuvrageParts(w:State){
    if(dead||groundState!==w||!shoalScene||!shoalScene.visible||renderer.getContext().isContextLost())return null;
    if(w.chantierCite?.confirmation){const parts=ordinaryCiteParts(w);if(!parts)return null;const meshes=[parts.anchor,parts.caisson,parts.portique];return meshes.every(visibleOuvragePart)?{kind:'cite-'+w.chantierCite.confirmation,parts:meshes,witness:parts.anchor}:null;}
    const choice=apercuClaie(w);if(!choice)return null;
    const target=footInteraction(w).kind;if(target!==(choice==='ponton'?'veillemer-ponton':'veillemer'))return null;
    const model=aulnaieAsset.model(),root=gouletOuvrages?.group,raised=root?.getObjectByName('claie-relevee'),rail=raised?.getObjectByName('ClaieLisseHauteUnit');
    if(!model||!root||root.parent!==shoalScene||!root.visible||!raised?.visible||!(rail instanceof T.InstancedMesh)||rail.parent!==raised||rail.geometry!==model.ClaieLisseHauteUnit.geometry||rail.material!==model.ClaieLisseHauteUnit.material)return null;
    const parts:T.Mesh[]=[rail];
    if(choice==='ponton'){
      const gm=gestesAsset.model(),gr=gouletGestes?.group,cord=gr?.getObjectByName('cordage-veillemer'),mesh=cord?.getObjectByName('VeillemerCordage');
      if(!gm||!gr||gr.parent!==shoalScene||!gr.visible||!cord?.visible||!(mesh instanceof T.Mesh)||mesh.parent!==cord||mesh.geometry!==gm.VeillemerCordage.geometry||mesh.material!==gm.VeillemerCordage.material)return null;
      parts.push(mesh);
    }
    return parts.every(visibleOuvragePart)?{kind:'claie-'+choice,parts,witness:parts[parts.length-1]}:null;
  }
  let localOuvrageFrame:{world:State;kind:string;parts:T.Mesh[];witness:T.Mesh}|null=null;
  function ouvrageConfirmationReady(w:State,kind:string){
    const now=localOuvrageParts(w),last=localOuvrageFrame;
    return !!last&&!!now&&last.world===w&&last.kind===kind&&now.kind===kind&&last.witness===now.witness&&last.parts.length===now.parts.length&&last.parts.every((part,i)=>part===now.parts[i]);
  }
  function ordinaryCiteCurrent(session:ExpeditionSession){const w=session.cloches.world,parts=ordinaryCiteParts(w);return !!parts&&ordinaryCiteFrame?.world===w&&ordinaryCiteFrame.anchor===parts.anchor&&!renderer.getContext().isContextLost();}
  type OrdinaryHearthRequest={session:ExpeditionSession;point:Readonly<Point>;angle:number};
  let ordinaryHearthRequested:OrdinaryHearthRequest|null=null,ordinaryHearthSeen:OrdinaryHearthRequest|null=null,ordinaryHearthFrame:OrdinaryHearthRequest|null=null;
  const ordinaryHearthVisual=(q:OrdinaryHearthRequest)=>!!hearthModel&&groundState===q.session.cloches.world&&ghost?.kind==='feu'&&ghost.valid&&ghost.p.x===q.point.x&&ghost.p.z===q.point.z&&ghost.a===q.angle&&preview.parent===stage&&preview.visible&&ghosts.feu.visible&&fireGhost.visible&&fireGhost.parent===ghosts.feu&&fireGhost.geometry===hearthModel.base.geometry&&preview.position.x===q.point.x&&preview.position.z===q.point.z&&Math.abs(preview.rotation.y-q.angle)<1e-8;
  if(alpineLab)fireGhost.onAfterRender=(r,sc,c,g)=>{const q=ordinaryHearthRequested;if(ordinaryAlpineDrawing&&q&&r===renderer&&sc===stage&&c===lens&&g===hearthModel?.base.geometry&&ordinaryHearthVisual(q))ordinaryHearthSeen=q;};
  const ordinaryHearthPort={
   camera(){if(!hasFrame||dead||renderer.getContext().isContextLost())return null;const b=canvas.getBoundingClientRect();return JSON.stringify([lens.uuid,lens.projectionMatrix.elements,lens.matrixWorldInverse.elements,b.x,b.y,b.width,b.height]);},
   pick(session:ExpeditionSession,x:number,y:number){return groundState===session.cloches.world?aim(x,y):null;},
   preview(session:ExpeditionSession,point:Point,angle:number,valid:boolean){if(dead||groundState!==session.cloches.world)return false;ordinaryHearthSeen=ordinaryHearthFrame=null;ordinaryHearthRequested={session,point:{x:point.x,z:point.z},angle};ghost={kind:'feu',p:{x:point.x,z:point.z},a:angle,valid};preloadHearth();return !!hearthModel;},
   current(session:ExpeditionSession,point:Point,angle:number){const q=ordinaryHearthRequested;return !!q&&ordinaryHearthFrame===q&&q.session===session&&q.point.x===point.x&&q.point.z===point.z&&q.angle===angle&&!renderer.getContext().isContextLost()&&ordinaryHearthVisual(q);},
   clear(){if(ordinaryHearthRequested&&ghost?.kind==='feu')ghost=null;ordinaryHearthRequested=ordinaryHearthSeen=ordinaryHearthFrame=null;}
  };

  function drawAlpine(session:ExpeditionSession,v:CanonicalAlpineProjection,dt:number,group:T.Object3D):HeroFrame|null{
    invalidateOrdinaryRenderProof();ordinaryDisplayBinding=undefined;
    delete canvas.dataset.canotAmarrage;
    if(dead||renderer.getContext().isContextLost()||!labReader||!alpineSea||group.parent!==stage||!group.visible||alpineShown&&alpineShown!==group)return null;
    if('ordinary'in v){
      // Dormant expedition keeps its existing ordinary renderer, materials,
      // actor and native boat. The neutral stage is an authority marker only.
      clearAlpineDisplay();alpineSea.clear();ordinaryAlpineDrawing=true;ordinaryAlpineFrame=null;
      try{const trip=presentationCloches(session.cloches),world=session.cloches.world;if(trip){ordinaryAlpineFrame=drawCloches(world,trip,dt,{...trip.player,zone:trip.atSea?'cloches-sea':'cloches'},chalkSite(world.seed),{sites:forgeSites(world.seed),view:forgeView(session.cloches)})??null;}else draw(world,dt);const frame=ordinaryAlpineFrame as HeroFrame|null;if(!frame||renderer.getContext().isContextLost()||renderer.info.render.calls<1||group.parent!==stage||!group.visible)return null;
       const p=v.player;canvas.dataset.alpineFrame=trip?'cloches':session.cloches.world.region==='shoal'?'goulet':'rivage';canvas.dataset.alpinePose=JSON.stringify({x:p.x,z:p.z,y:v.height(p.x,p.z),actorY:entity.model.position.y,atSea:v.atSea,boatX:skiff.group.position.x,boatZ:skiff.group.position.z});canvas.dataset.alpineGear=JSON.stringify(hero?.actualGear??{});return frame;
      }finally{ordinaryAlpineDrawing=false;ordinaryAlpineFrame=null;}
    }
    const s=session.cloches.world,p=v.player,zone=session.massif?.trip?'massif':'dent';
    if(alpineLab){mountainEligible=zone==='massif'&&!v.atSea;if(!mountainEligible)resetMountain();}
    if(stateSeed!==s.seed)loadLand(s);cleanCloches();if(titleFrame)titleFrame='';
    const entering=!alpineShown;if(entering){alpineShown=group;alpineShoreBefore=seaMat.uniforms.uShoalEnabled.value;alpineSprayBefore=seaMat.uniforms.uSprayRain.value;
      // A receipt issued in the ordinary Camp cannot survive entry into the LAB scope.
      groundState=undefined;ghost=null;clearFloorSnapshot();clearWindowIIUpgrade();sawmillMoveWitness.clear();delete canvas.dataset.scierieMovePreview;crateMoveWitness.clear();delete canvas.dataset.casierMovePreview;clearManualDeckFrame();benchAssiseDisplay.clear();benchAssiseFrameOwner=undefined;benchMoveFrame=undefined;benchAssiseFrameKey=benchAssisePreviewKey='';delete canvas.dataset.benchAssisesMounted;delete canvas.dataset.benchAssisesPreview;
      delete canvas.dataset.fenetreMounted;delete canvas.dataset.fenetreIIMounted;delete canvas.dataset.floorTargets;delete canvas.dataset.floorPreview;delete canvas.dataset.floorCrates;
    }
    if(!alpineSea.sync(session,v))return null;alpineActorGround=v.height;
    dt=clamp(Number.isFinite(dt)?dt:0,0,.08);elapsed+=dt;
    action=undefined;pending=undefined;owner=undefined;preview.visible=false;floorOutline.visible=false;clearAssistFrame();constructionClueDisplay.clear();clueOwner=undefined;
    const h=v.height(p.x,p.z),snap=entering||!init||Math.hypot(focus.x-p.x,focus.z-p.z)>11;
    focus.lerp(face.set(p.x,h+.39,p.z),snap||reduced||dt<=0?1:1-Math.exp(-dt*9));heading=p.a;
    azimuth=mix(azimuth,angleTarget,reduced||snap||dt<=0?1:1-Math.exp(-dt*17));zoomFactor=mix(zoomFactor,zoomTarget,reduced||snap||dt<=0?1:1-Math.exp(-dt*17));
    if(!fit(zoomFactor*(v.atSea?1.39:1)))return null;const angle=.785,horizontal=Math.cos(angle)*62,reach=Math.hypot(lens.right,lens.top/Math.sin(angle));
    const detail=zone==='dent'?excursionShoalDetail(p,s.chart.centers.shoal,reach,shoalDetail,entering):'absent';
    if(detail==='absent'){if(shoalScene)cleanShoal();if(seaScenery)cleanSeaScenery();seaMat.uniforms.uShoalEnabled.value=0;}else showShoal(s,elapsed,detail);
    // Keep only actual scope components visible. Remember ordinary visibility
    // and restore it exactly on exit; do not dispose unrelated scene objects.
    const allowed=new Set<T.Object3D>([group,sea,sun,fill,lantern,entity.model,skiff.group,playerShadow,rain.obj]);if(shoalScene)allowed.add(shoalScene);if(seaScenery)allowed.add(seaScenery);
    for(const o of stage.children){if(!allowed.has(o)){if(!alpineHidden.has(o))alpineHidden.set(o,o.visible);o.visible=false;}else if(alpineHidden.has(o)){o.visible=alpineHidden.get(o)!;alpineHidden.delete(o);}}
    lens.position.set(focus.x+Math.sin(azimuth)*horizontal,focus.y+Math.sin(angle)*62,focus.z+Math.cos(azimuth)*horizontal);lens.lookAt(focus);lens.updateMatrixWorld(true);
    skiff.group.visible=!!canotModel;skiff.group.position.set(v.boat.x,skiff.group.position.y,v.boat.z);skiff.group.rotation.y=v.boat.heading;animateSkiff(skiff,elapsed,v.boat.speed,0,reduced);
    if(waterHull!==skiff.rooflessHull.geometry){waterHull=skiff.rooflessHull.geometry;waterSlices=skiffSlices(waterHull);}
    skiff.group.updateWorldMatrix(true,false);seaMat.uniforms.uSkiffOn.value=canotModel?1:0;seaMat.uniforms.uSkiffCenter.value.set(skiff.group.position.x,skiff.group.position.z);seaMat.uniforms.uSkiffLocal.value.copy(skiff.group.matrixWorld).invert();skiffWaterSpans(waterSlices,skiff.group.matrixWorld,seaMat.uniforms.uSkiffSpans.value);
    const cycle=((s.t%900)+900)%900,weather=seaWeather(s.t);seaMat.uniforms.uSprayRain.value=0;
    syncSky(elapsed,cycle>=694?.8:0,weather.storm,cycle>=560&&cycle<650?.5:0);syncRain(s,cycle>=610&&cycle<873?weather.storm:0,h,p);
    const applied=animateActors(s,p,h,dt,{atSea:v.atSea,alpineZone:zone});if(!applied)return null;
    if(alpineLab&&mountainEligible)applyAlpineMountain();
    init=true;hasFrame=true;const endSurface=labSurface?.beginMassifSurfaceFrame(group,renderer,stage,lens);try{renderWorld();}finally{const count=endSurface?.()??0;if(count>0&&labSurface&&!renderer.getContext().isContextLost())canvas.dataset.massifSurface=labSurface.massifSurfaceSourceSHA+':'+count;else delete canvas.dataset.massifSurface;}if(renderer.getContext().isContextLost()||renderer.info.render.calls<1)return null;
    canvas.dataset.alpineFrame=zone;canvas.dataset.alpinePose=JSON.stringify({x:p.x,z:p.z,y:h,actorY:entity.model.position.y,atSea:v.atSea,boatX:skiff.group.position.x,boatZ:skiff.group.position.z});canvas.dataset.alpineGear=JSON.stringify(hero?.actualGear??{});
    return applied;
  }
  function labAlpineHost():Promise<CanonicalAlpineHost|null>{
    if(!labReader||dead)return Promise.resolve(null);
    return labHostPromise??=Promise.all([import('./canonical-alpine-host.ts'),import('./canonical-alpine-sea.ts'),import('./massif-surface-material.ts')]).then(([models,water,surface])=>{
      if(dead)return null;labSurface=surface;alpineSea=water.createCanonicalAlpineSea(sea,seaMat);
      return labHost=models.createCanonicalAlpineHost({reader:labReader,scene:stage,actorCarrier:entity.model,boatGroup:skiff.group,boatMeshes:canotMeshes,
       ordinaryHearth:ordinaryHearthPort,ordinaryCiteCurrent,
       campCamera:()=>{const v=labMountainView().snapshot();return v?.mode==='close'?{cameraId:v.cameraId,projection:v.projection,inverse:v.inverse,width:v.width,height:v.height}:null;},
       campHit:(x,y)=>labMountainView().mode()==='close'?labMountainView().pick(x,y):null,
       hero:()=>{const model=heroDisplay.model();return model?loadedHeroes.get(model):undefined;},boat:()=>canotModel,
       requestModels(retry){void heroDisplay.request(retry);preloadCanot(retry);},modelsFailed:()=>heroDisplay.status()==='indisponible'||!canotModel&&canotAttempted&&!canotLoading&&canvas.dataset.canot==='indisponible',draw:drawAlpine,disposeDisplay:()=>{invalidateOrdinaryRenderProof();clearAlpineDisplay();}});
    });
  }
  function draw(s:State,dt:number,presentation?:MotionPose){
    localOuvrageFrame=null;invalidateOrdinaryRenderProof();
    clearManualDeckFrame();
    sawmillMoveWitness.clear();delete canvas.dataset.scierieMovePreview;crateMoveWitness.clear();delete canvas.dataset.casierMovePreview;benchMoveFrame=undefined;
    if(dead)return;
    if(alpineShown)clearAlpineDisplay();
    cleanCloches();delete canvas.dataset.gesteCloches;delete canvas.dataset.foursModele;delete canvas.dataset.gouletExcursion;
    const metal=ferrures.counts();canvas.dataset.ferrurePieds=String(metal.placedCount);canvas.dataset.ferrurePreview=String(metal.previewCount);if(ferrures.wanted())canvas.dataset.ferrureModele=ferrures.status();else delete canvas.dataset.ferrureModele;
    groundState=s;
    if(titleFrame)titleFrame='';
    if(stateSeed!==s.seed)loadLand(s);
    // Les pièces fusionnées dépendent du relief. Ne reconstruire que ces lots.
    if(refreshSites&&land&&landmarks){
      land.remove(landmarks.out);
      disposeTree(landmarks.out);
      landmarks.rope.material.map?.dispose();landmarks.rope.material.dispose();
      landmarks=sites(s,dock,parts.reef,loadedParts,debrisParts);
      land.add(landmarks.out);
      cleanSeaScenery();
      refreshSites=false;
    }
    syncQuay();
    syncVestiges(s);
    dt=Number.isFinite(dt)?clamp(dt,0,.08):0;elapsed+=dt;
    const elevated=!!s.j2?.on||j6Lab&&s.j6?.version===2&&!!s.j6.on;
    const p=elevated?{...(presentation??s.player),x:s.player.x,z:s.player.z}:presentation??s.player,
      h=elevated?playerFootHeight(s):walkingHeight(s,p.x,p.z),sailing=atSea(s);
    if(s.j2?.on)canvas.dataset.j2Actor=JSON.stringify({id:s.j2.on.id,part:s.j2.on.part,y:h});else delete canvas.dataset.j2Actor;
    if(s!==owner||sailing)pending=undefined;
    action=pending&&actionPose(pending,s.t,reduced);
    if(!action){pending=undefined;owner=undefined;}
    woodChips(s);
    const gestureName=sailing&&boatPose(s).speed!==0?'row':action?.kind??'none';
    if(canvas.dataset.gesture!==gestureName)canvas.dataset.gesture=gestureName;
    if(action?.target)canvas.dataset.gestureTarget=JSON.stringify(action.target);else delete canvas.dataset.gestureTarget;
    const unlocked=navigationUnlocked(s),boatExpected=canotDisplayExpected(s);
    skiff.group.visible=boatExpected&&!!canotModel;
    seaMat.uniforms.uSkiffOn.value=skiff.group.visible?1:0;
    if(boatExpected){
      if(!canotAttempted)preloadCanot();
      const v=boatPose(s);
      skiff.group.position.x=sailing?p.x:v.x;skiff.group.position.z=sailing?p.z:v.z;skiff.group.rotation.y=sailing?p.a:v.heading;
      animateSkiff(skiff,elapsed,v.speed,0,reduced);
      if(waterHull!==skiff.rooflessHull.geometry){
        waterHull=skiff.rooflessHull.geometry;waterSlices=skiffSlices(waterHull);
      }
      skiff.group.updateWorldMatrix(true,false);
      seaMat.uniforms.uSkiffCenter.value.set(skiff.group.position.x,skiff.group.position.z);
      seaMat.uniforms.uSkiffLocal.value.copy(skiff.group.matrixWorld).invert();
      skiffWaterSpans(waterSlices,skiff.group.matrixWorld,seaMat.uniforms.uSkiffSpans.value);
    }
    if(unlocked)showShoal(s,elapsed);else{
      if(shoalScene)cleanShoal();
      if(seaScenery)cleanSeaScenery();
      seaMat.uniforms.uShoalEnabled.value=0;
    }
    if(s.sailCarried&&s.region==='home'&&dist(s.player,s.shelter)<38&&!recoveredAttempted)preloadRecovered();
    preloadResources();applyResourceLooks();
    const build=s.cameraMode==='construction';
    const snap=!init||Math.hypot(focus.x-p.x,focus.z-p.z)>11;
    if(snap){focus.set(p.x,h+.39,p.z);heading=p.a;}
    const alpha=dt>0?1-Math.exp(-dt*(build?15:8.5)):1;
    focus.lerp(face.set(p.x,h+.39,p.z),alpha);
    const deltaA=Math.atan2(Math.sin(p.a-heading),Math.cos(p.a-heading));
    if(alpineLab&&ordinaryAlpineDrawing){heading=p.a;action=undefined;pending=undefined;owner=undefined;}else heading+=deltaA*(dt>0?1-Math.exp(-dt*20):1);
    const damp=reduced||snap||dt<=0?1:1-Math.exp(-dt*17);
    azimuth=mix(azimuth,angleTarget,damp); zoomFactor=mix(zoomFactor,zoomTarget,damp);
    if(Math.abs(angleTarget)>TAU*3){azimuth-=Math.round(angleTarget/TAU)*TAU;angleTarget-=Math.round(angleTarget/TAU)*TAU;}
    pitchNow=mix(pitchNow,build?.96:.785,anchorWasBuild!==build&&reduced?1:damp);anchorWasBuild=build;
    if(!fit(zoomFactor*(build?.93:sailing?1.39:1)))return;
    const horizontal=Math.cos(pitchNow)*62;
    lens.position.set(focus.x+Math.sin(azimuth)*horizontal,focus.y+Math.sin(pitchNow)*62,focus.z+Math.cos(azimuth)*horizontal);
    lens.lookAt(focus);lens.updateMatrixWorld(true);
    const cycle=((s.t%900)+900)%900, wetNow=cycle>=610&&cycle<873;
    if(s.enemy||(s.region==='home'&&!s.dawn&&cycle>=600))preloadFend();
    const twilight=fade(507,598,cycle)*(1-fade(613,722,cycle));
    const dark=Math.max(fade(638,748,cycle)*(1-.58*fade(870,900,cycle)),1-fade(0,39,cycle))*(cycle<39?.47:1);
    const storm=wetNow ? .52+.44*fade(610,663,cycle) : .11*(1-fade(873,897,cycle))*Number(cycle>=873);
    // Le centre du récif est hors de son ombre et à plus de 13 m des deux mouillages.
    // Son exposition donne la force météo, à appliquer au champ normalisé.
    if(wetNow&&sailing){
      if(!seaMat.uniforms.uReefFoam.value)setReefFoam(s.chart);
      seaMat.uniforms.uSprayRain.value=waterExposure(s.chart,s.chart.reef.center,seaWeather(s.t));
    }else seaMat.uniforms.uSprayRain.value=0;
    syncElevated(s);frameJ2Preview();frameJ3Preview();
    const visibleLisiere=syncLisiere(s,dt);
    syncSky(elapsed,dark,storm,twilight);
    const clearedReeds=syncSlots(stoneBurst,lens,slots,s,p,azimuth,pitchNow,dt,reduced||snap,action,visibleLisiere);
    canvas.dataset.lisiereRoseaux=clearedReeds?'bas':'normaux';
    syncSites(s);syncBuildings(s,storm);
    for(const structure of structures.values())structure.root.traverseVisible(castSolid);
    syncPatelle(s,dt);const ordinaryApplied=animateActors(s,p,h,dt);syncRain(s,wetNow?storm:0,h);syncGhost(s);
    init=true;hasFrame=true;
    const floorTargets=s.buildings.filter(b=>b.kind==='caillebotis'&&b.angleSol===undefined&&canvas.dataset.ateliers==='blender'&&dist(b,s.player)<=9).flatMap(b=>{
      const root=structures.get(b.id)?.root, y=buildingBaseHeight(s,b)+SQUARE_WALK_SURFACE.y;
      const screen=root&&screenOfPoint(v3(b.x,y,b.z));return screen?[{id:b.id,screen,y}]:[];
    });
    const crateRoots=s.buildings.filter(b=>b.support&&canvas.dataset.casier==='blender').map(b=>{const obj=structures.get(b.id)?.root;return {id:b.id,y:obj?.position.y,a:obj?.rotation.y};});
    if(floorTargets.length)canvas.dataset.floorTargets=JSON.stringify(floorTargets);else delete canvas.dataset.floorTargets;
    if(crateRoots.length)canvas.dataset.floorCrates=JSON.stringify(crateRoots);else delete canvas.dataset.floorCrates;
    const endJ6=j6Lab?j6Runtime?.beginFrame(s,renderer,lens):undefined;
    if(alpineLab&&ordinaryAlpineDrawing){ordinaryHearthSeen=ordinaryHearthFrame=null;ordinaryCiteSeen=ordinaryCiteFrame=null;const part=ordinaryCiteParts(s)?.anchor;if(part)part.onAfterRender=(r,sc,c,g)=>{if(ordinaryAlpineDrawing&&r===renderer&&sc===stage&&c===lens&&g===part.geometry&&ordinaryCiteParts(s)?.anchor===part)ordinaryCiteSeen=part;};}
    const mg=ghost,mesh=atelierGhosts.caillebotis,key=mg?.manualDeck;
    let renderedManual=false;
    const eligible=!!key&&mg?.kind==='caillebotis'&&mg.valid&&preview.visible&&ghosts.caillebotis.visible&&!!mesh?.visible&&canvas.dataset.caillebotisPreview==='blender';
    const oldAfter=mesh?.onAfterRender;
    if(eligible&&mesh)mesh.onAfterRender=function(...args){oldAfter?.apply(this,args);if(args[1]===stage&&args[2]===lens&&args[3]===mesh.geometry&&args[4]===mesh.material)renderedManual=true;};
    const endConstructionClues=constructionClueDisplay.beginFrame(renderer,lens);
    const ag=ghost,assist=ag?.assist,assistParts=ag?constructionAssistParts(ag):[];
    const endAssist=assist&&assistParts.length?assistWitness.begin(s,assist.key,preview,assistParts,renderer,lens):undefined;
    if(!endAssist)clearAssistFrame();
    const mooredMesh=canotMeshes.hull,mooredAfter=mooredMesh.onAfterRender;
    const mooredEligible=!!canotModel&&skiff.group.visible&&!sailing&&mooredMesh.geometry===canotModel.parts.hull.geometry;
    let mooredDrawn=false;
    if(mooredEligible)mooredMesh.onAfterRender=function(...args){mooredAfter.apply(this,args);if(args[1]===stage&&args[2]===lens&&args[3]===canotModel?.parts.hull.geometry&&args[4]===canotModel?.parts.hull.material)mooredDrawn=true;};
    const localParts=localOuvrageParts(s),localWitness=localParts?.witness,localAfter=localWitness?.onAfterRender;
    let localDrawn=false;
    if(localWitness&&localAfter)localWitness.onAfterRender=function(...args){localAfter.apply(this,args);if(args[0]===renderer&&args[1]===stage&&args[2]===lens&&args[3]===localWitness.geometry&&args[4]===localWitness.material&&visibleOuvragePart(localWitness))localDrawn=true;};
    let j6Drawn=false;try{try{renderWorld();j6Drawn=!renderer.getContext().isContextLost();}finally{if(eligible&&mesh&&oldAfter)mesh.onAfterRender=oldAfter;endJ6?.(j6Drawn);endConstructionClues(j6Drawn);const drawnClues=constructionClueDisplay.drawnClues();if(drawnClues.length)canvas.dataset.constructionClues=JSON.stringify(drawnClues);else delete canvas.dataset.constructionClues;const j6Clues=j6Runtime?.drawnClues();if(j6Clues?.length)canvas.dataset.j6ConstructionClues=JSON.stringify(j6Clues);else delete canvas.dataset.j6ConstructionClues;if(endAssist&&ag&&assist){const visible=constructionAssistCanvasHit(ag,assistParts);if(endAssist(j6Drawn&&ghost===ag,visible))canvas.dataset.constructionAssistPreview=JSON.stringify({kind:ag.kind,pose:{...ag.p,a:ag.a},choice:assist.choice,parts:assistParts.length});else clearAssistFrame();}}}finally{if(mooredEligible)mooredMesh.onAfterRender=mooredAfter;if(localWitness&&localAfter)localWitness.onAfterRender=localAfter;}
    if(j6Drawn&&localDrawn&&localParts){const parts=localOuvrageParts(s);if(parts&&parts.witness===localWitness&&parts.kind===localParts.kind&&parts.parts.every((part,i)=>part===localParts.parts[i]))localOuvrageFrame={world:s,...parts};}
    if(mooredDrawn&&j6Drawn)canvas.dataset.canotAmarrage=JSON.stringify({x:skiff.group.position.x,z:skiff.group.position.z,a:skiff.group.rotation.y});else delete canvas.dataset.canotAmarrage;
    if(renderedManual&&mesh&&key&&mg===ghost){const center=screenOfPoint(v3(mg.p.x,preview.position.y+.06,mg.p.z));if(center&&document.elementFromPoint(center.x,center.y)===canvas){manualDeckFrame={owner:s,key,mesh,geometry:mesh.geometry};canvas.dataset.manualDeckPreview='blender';}}
    sawmillMoveWitness.seal();crateMoveWitness.seal();
    benchAssiseFrameOwner=renderer.getContext().isContextLost()?undefined:s;benchAssiseFrameKey=benchAssisePreparedKey;
    canvas.dataset.benchAssisesMounted=benchAssiseFrameKey;canvas.dataset.benchAssisesPreview=benchAssisePreviewKey;

    if(j6Lab){const ready=j6Runtime?.paidDrawn(s);canvas.dataset.j6PaidFrame=String(!!ready);canvas.dataset.j6Actor=JSON.stringify({refId:s.j6?.version===2?s.j6.on?.refId??null:null,surface:s.j6?.version===2?s.j6.on?.surfaceId??'ground':'ground',y:h,actorX:entity.model.position.x,actorY:entity.model.position.y,actorZ:entity.model.position.z,x:s.player.x,z:s.player.z});}
    if(ghost?.move?.plan&&crateMoveReady(s,ghost.move.plan))canvas.dataset.casierMovePreview='blender';
    if(alpineLab&&ordinaryAlpineDrawing&&!renderer.getContext().isContextLost()){ordinaryAlpineFrame=ordinaryApplied;const q=ordinaryHearthRequested;if(q&&ordinaryHearthSeen===q&&ordinaryHearthVisual(q))ordinaryHearthFrame=q;const parts=ordinaryCiteParts(s);if(parts&&ordinaryCiteSeen===parts.anchor)ordinaryCiteFrame={world:s,anchor:parts.anchor};}
    if(ghost?.move?.plan&&sawmillMoveReady(s,ghost.move.plan))canvas.dataset.scierieMovePreview=s.buildings.find(b=>b.id===ghost!.move!.id)?.improved?'II':'I';
    const floorEntries=s.buildings.filter(b=>b.kind==='caillebotis'&&b.angleSol===undefined&&legacyBuildingShore(b)===s.region).map(b=>[b.id,floorVisual(s,b.id)]);
    const floorKey=JSON.stringify(floorEntries);
    if(canvas.dataset.floorBearingMounts!==floorKey)canvas.dataset.floorBearingMounts=floorKey;
    if(floorSnapshotOwner!==s||floorKey!==floorMountSnapshot){floorSnapshotOwner=s;floorMountSnapshot=floorKey;queueMicrotask(()=>{if(!dead)canvas.dispatchEvent(new Event('floor-bearing-mounted-status'));});}
    const stationCounts={Mur:[0,0,0],Etabli:[0,0,0],Scierie:[0,0,0],Jardin:[0,0,0]};
    const entries=s.buildings.flatMap(b=>{
      const name:StationUpgradeName|undefined=b.kind==='mur'?'Mur':b.kind==='etabli'?'Etabli':b.kind==='scierie'?'Scierie':b.kind==='jardin'?'Jardin':undefined;
      if(!name)return [];
      const visual=stationVisual(s,b.id),up=!!(b.braced||b.improved||benchPhysicalII(s,b));
      if(up)stationCounts[name][visual==='nouveau'?0:visual.startsWith('provisoire')?1:2]++;
      return [[b.id,visual,stationPurchaseReady(s,b.kind==='mur'?'brace':b.kind==='etabli'?'bench2':'improve',b.id)]];
    });
    for(const [name,count] of Object.entries(stationCounts)){const key='stationUpgrade'+name,value=count.join('|');if(canvas.dataset[key]!==value)canvas.dataset[key]=value;}
    const stationKey=JSON.stringify(entries);
    if(stationSnapshotOwner!==s||stationKey!==stationMountSnapshot){stationSnapshotOwner=s;stationMountSnapshot=stationKey;queueMicrotask(()=>{if(!dead)canvas.dispatchEvent(new Event('station-mounted-status'));});}
    return !renderer.getContext().isContextLost()?ordinaryApplied:null;
  }
  /** One frozen ordinary checkpoint, observed by the actual renderer. This
   * never acquires an adventure, writes a pair, or grants main input authority.
   * The matching native owner must separately retire its canonical stage and
   * freeze all ordinary mutation before prepare, then retain that freeze. */
  const identifiedOrdinaryCheckpoint:IdentifiedOrdinaryRenderCheckpoint=Object.freeze({
    async prepare(binding:IdentifiedOrdinaryRenderBinding,retry=false):Promise<IdentifiedOrdinaryRenderReceipt|null>{
      if(!labReader||dead||ordinaryProofPreparing||document.hidden||typeof retry!=='boolean'||!binding||typeof binding!=='object'||!Object.isFrozen(binding))return null;
      const keys=['session','identity','lease','claim','writerRef'];
      if(Reflect.ownKeys(binding).length!==keys.length||keys.some(k=>!Object.hasOwn(binding,k)||!('value'in Object.getOwnPropertyDescriptor(binding,k)!)))return null;
      const startGeneration=ordinaryProofGeneration;ordinaryProofPreparing=true;
      try{
        const [{identityOf,sameIdentity},{claimBelongsToLease},{captureFrozenNativeFacts},{presentationNativeAlpineBorrowable},{isCanonicalLabHero},{isCanonicalLabBoat}]=await Promise.all([
          import('./adventure-codec.ts'),import('./adventure-ownership.ts'),import('./identified-native-facts.ts'),import('./alpine-ordinary-projection.ts'),import('./heros-blender.ts'),import('./canot-blender.ts')]);
        const {session,identity,lease,claim,writerRef}=binding,native=identityOf(session),world=session.cloches.world;
        if(!native||(native.stage!=='massif'&&native.stage!=='dent')||!sameIdentity(native,identity)||!claimBelongsToLease(claim,lease))return null;
        // Dent-only borrowing is permitted solely for a dormant, genuinely
        // identified Dent session, never an ordinary slot or synthetic Massif.
        const ordinaryNative=()=>native.stage==='massif'||native.stage==='dent'&&!!session.dent&&!session.dent.trip&&!session.massif&&!session.massifCamp&&!session.massifChantier;
        if(!ordinaryNative())return null;
        const ownerCurrent=()=>!dead&&!document.hidden&&!renderer.getContext().isContextLost()&&!alpineShown&&
          // The renderer observes absence only; runtime owns real canonical retirement.
          !stage.children.some(o=>o.name==='alpine-static-stage'||o.name==='alpine-ordinary-owner')&&
          binding.session===session&&binding.identity===identity&&binding.lease===lease&&binding.claim===claim&&binding.writerRef===writerRef&&
          identityOf(session)===native&&sameIdentity(native,identity)&&session.cloches.world===world&&ordinaryNative()&&!!presentationNativeAlpineBorrowable(session)&&
          lease.current()&&lease.slot()===null&&claim.matches(native.stageId,session,writerRef);
        if(ordinaryProofGeneration!==startGeneration||!ownerCurrent()||ordinaryDisplayBinding&&ordinaryDisplayBinding!==binding&&ordinaryDisplayBinding.claim.current())return null;
        const facts=captureFrozenNativeFacts(session);if(!facts||!facts())return null;
        invalidateOrdinaryRenderProof();const beforeDraw=ordinaryProofGeneration;
        const frozen=()=>ordinaryProofGeneration===beforeDraw&&ownerCurrent()&&facts();
        if(!frozen())return null;
        // Canonical mount already qualified these two owned base packs. Any
        // subsequent normal gear purchase uses its own newly prepared proof.
        await heroDisplay.request(retry);if(!frozen())return null;
        if(!canotModel){preloadCanot(retry);return null;}
        const model=heroDisplay.model(),h=model&&loadedHeroes.get(model),boat=canotModel;
        if(!h||!isCanonicalLabHero(h,labReader)||!isCanonicalLabBoat(boat,labReader))return null;
        const gear=()=>({armed:!!world.axe,lame:!!world.atelier?.lame,axe2:!!world.atelier?.axe2,equippedPic:!!world.atelier?.pic,pick2:!!world.atelier?.pick2,equippedCape:!!world.atelier?.cape,jacket2:!!world.atelier?.jacket2});
        const under=(o:T.Object3D,p:T.Object3D)=>{for(let node:T.Object3D|null=o;node;node=node.parent)if(node===p)return true;return false;};
        const base=()=>heroDisplay.model()===model&&hero===h&&canotModel===boat&&labReader.valid(h.scene,'hero',true)&&labReader.valid(boat.source,'boat',true)&&
          stage.parent===null&&entity.model.parent===stage&&h.scene.parent===entity.model&&entity.model.children.length===1&&entity.model.children[0]===h.scene&&skiff.group.parent===stage&&
          (['hull','port','starboard'] as const).every(k=>{const target=canotMeshes[k],part=boat.parts[k];return !!part&&target.geometry===part.geometry&&target.material===part.material&&under(target,skiff.group);});
        // The actual loaded hero may not yet be selected by animateActors;
        // only its post-draw receipt requires that exact rendered selection.
        const proof=await h.prepareOwnedGear(gear(),retry);if(!proof||!frozen()||!h.validGearProof(proof,gear(),true))return null;
        const v=presentationNativeAlpineBorrowable(session);if(!v)return null;
        const bodies=labReader.sourceMeshes(h.scene),drawn=new Set<T.Mesh>();if(!bodies.length)return null;
        const callbacks=bodies.map(mesh=>{const prior=mesh.onAfterRender;const witness:typeof prior=function(r,sc,c,g,mat,group){prior.call(mesh,r,sc,c,g,mat,group);if(ordinaryProofDrawing&&r===renderer&&sc===stage&&c===lens&&g===mesh.geometry&&under(mesh,h.scene))drawn.add(mesh);};return {mesh,prior,witness};});
        const hull=canotMeshes.hull,oldHull=hull.onAfterRender;let hullDrawn=false;
        const hullWitness:typeof oldHull=function(r,sc,c,g,mat,group){oldHull.call(hull,r,sc,c,g,mat,group);if(ordinaryProofDrawing&&r===renderer&&sc===stage&&c===lens&&g===hull.geometry)hullDrawn=true;};
        let frame:HeroFrame|null|undefined;ordinaryDisplayBinding=binding;ordinaryProofDrawing=true;
        try{for(const r of callbacks)r.mesh.onAfterRender=r.witness;hull.onAfterRender=hullWitness;
          const trip=presentationCloches(session.cloches);
          frame=trip?drawCloches(world,trip,0,{...trip.player,zone:trip.atSea?'cloches-sea':'cloches'},chalkSite(world.seed),{sites:forgeSites(world.seed),view:forgeView(session.cloches)}):draw(world,0);
        }finally{ordinaryProofDrawing=false;for(const r of callbacks)if(r.mesh.onAfterRender===r.witness)r.mesh.onAfterRender=r.prior;if(hull.onAfterRender===hullWitness)hull.onAfterRender=oldHull;}
        const generation=ordinaryProofGeneration;if(generation!==beforeDraw+1||!frame||!drawn.size||v.atSea&&!hullDrawn||renderer.info.render.calls<1||!ownerCurrent()||!facts()||!base()||!h.presentedGear(proof,frame,true))return null;
        const f=frame,near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<.00001,angleNear=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.00001;
        const visible=(o:T.Object3D)=>{for(let n:T.Object3D|null=o;n;n=n.parent)if(!n.visible)return false;return true;};
        const poseCurrent=()=>{const p=v.player,y=v.height(p.x,p.z),boatExpected=!!session.cloches.excursion||canotDisplayExpected(world),bx=v.atSea?p.x:v.boat.x,bz=v.atSea?p.z:v.boat.z,ba=v.atSea?p.a:v.boat.heading;
          return near(f.x,p.x)&&near(f.z,p.z)&&near(f.y,y)&&near(entity.model.position.x,p.x)&&near(entity.model.position.z,p.z)&&near(entity.model.position.y,v.atSea?skiff.group.position.y+.1:y+.032)&&angleNear(entity.model.rotation.y,f.heading)&&entity.model.visible&&
            (v.atSea?f.seat===skiff.group&&angleNear(f.heading,p.a):!f.seat)&&skiff.group.visible===boatExpected&&(!boatExpected||near(skiff.group.position.x,bx)&&near(skiff.group.position.z,bz)&&angleNear(skiff.group.rotation.y,ba))&&
            [...drawn].every(mesh=>visible(mesh)&&under(mesh,h.scene));};
        if(!poseCurrent())return null;
        // Hold exact post-render actor/boat object tree, including bones and
        // mounted gear, and real camera/viewport. No caller-supplied stamp.
        const transforms:Readonly<{o:T.Object3D;parent:T.Object3D|null;children:T.Object3D[];values:number[];visible:boolean}>[]=[];
        const values=(o:T.Object3D)=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()];
        for(const root of [entity.model,skiff.group])root.traverse(o=>transforms.push({o,parent:o.parent,children:o.children.slice(),values:values(o),visible:o.visible}));
        const equal=(a:readonly number[],b:readonly number[])=>a.length===b.length&&a.every((x,i)=>Object.is(x,b[i]));
        const camera=()=>{const b=canvas.getBoundingClientRect();return [...lens.matrixWorld.elements,...lens.projectionMatrix.elements,b.x,b.y,b.width,b.height,canvas.width,canvas.height];};
        const cameraState=camera(),context=renderer.getContext();
        const current=()=>ordinaryProofGeneration===generation&&ownerCurrent()&&facts()&&renderer.getContext()===context&&!context.isContextLost()&&equal(cameraState,camera())&&base()&&poseCurrent()&&h.presentedGear(proof,f,true)&&
          transforms.every(r=>r.o.parent===r.parent&&r.o.children.length===r.children.length&&r.o.children.every((o,i)=>o===r.children[i])&&r.o.visible===r.visible&&equal(r.values,values(r.o)))&&ownerCurrent()&&facts()&&ordinaryProofGeneration===generation;
        if(!current())return null;
        const receipt=Object.freeze({}) as IdentifiedOrdinaryRenderReceipt;ordinaryProof=Object.freeze({binding,receipt,current});return receipt;
      }catch{return null;}finally{ordinaryProofPreparing=false;}
    },
    current(binding:IdentifiedOrdinaryRenderBinding,receipt:unknown){const p=ordinaryProof;if(!p||p.binding!==binding||p.receipt!==receipt)return false;let ok=false;try{ok=p.current()&&ordinaryProof===p;}catch{}if(!ok&&ordinaryProof===p)invalidateOrdinaryRenderProof();return ok;},
    invalidate:invalidateOrdinaryRenderProof,
    retire(binding){if(ordinaryDisplayBinding!==binding)return false;ordinaryDisplayBinding=undefined;invalidateOrdinaryRenderProof();
      // Ordinary display belongs to the main renderer. Hide this departed
      // actor and preview, never dispose shared authored assets or terrain.
      entity.model.visible=false;preview.visible=false;floorOutline.visible=false;hasFrame=false;return true;
    }
  });
  if(labReader)checkpointHosts.set(identifiedOrdinaryCheckpoint,()=>dead?null:labHost??null);
  function aim(clientX:number,clientY:number,onFloor=false):Point|null {
    if(!hasFrame||dead||!Number.isFinite(clientX+clientY))return null;
    const b=canvas.getBoundingClientRect();
    if(b.width<1||b.height<1||clientX<b.left||clientY<b.top||clientX>b.right||clientY>b.bottom)return null;
    cursor.set(2*(clientX-b.left)/b.width-1,1-2*(clientY-b.top)/b.height);
    cast.setFromCamera(cursor,lens);
    const {origin:o,direction:d}=cast.ray;
    if(d.y>=-.01)return null;
    const start=Math.max(0,(22-o.y)/d.y), end=(.024-o.y)/d.y+.04;
    const height=(x:number,z:number)=>groundState?constructionGround(groundState,x,z):worldHeight(liveSeed,x,z);
    const alt=(r:number)=>o.y+d.y*r - Math.max(.024,height(o.x+d.x*r,o.z+d.z*r));
    for(let f=start;f<=end+1.24;f+=1.24){
      const p=Math.min(f,end);
      if(alt(p)>.003)continue;
      let lo=Math.max(0,p-1.24),hi=p;
      for(let i=0;i<11;i++){const m=(lo+hi)*.5;if(alt(m)>0)lo=m;else hi=m;}
      const x=o.x+d.x*hi,z=o.z+d.z*hi;
      if(onFloor){
        if(!groundState||canvas.dataset.ateliers!=='blender')return null;
        const chosen=floorRayHit(groundState,o,d,hi+.002);if(!chosen)return null;
        const blockers=[...structures.values()].filter(item=>item.b.kind!=='caillebotis'&&item.root.visible).map(item=>item.root);
        const hidden=cast.intersectObjects(blockers,true).some(hit=>hit.distance<chosen.distance-.01&&hit.object.visible&&hit.object.parent?.visible);
        return hidden?null:{x:chosen.x,z:chosen.z,floorId:chosen.id};
      }
      if(height(x,z)<.30)return null;
      return {x,z};
    }
    return null;
  }
  /** Small, read-only protection sample for an active passive notice. The
   * hero box is deliberately conservative relative to the bind GLB (2.347m,
   * x ±.633, z -.489…+.344), with walking/equipment margin. It is not a
   * measured animated skin silhouette. The other boxes come from the actual
   * mounted visible meshes, with the final camera used for this frame. */
  function passiveNoticeBounds(s:State):Array<{kind:string;rect:{left:number;right:number;top:number;bottom:number}}>|null{
    if(!hasFrame||dead||!heroDisplay.model()||!entity.model.visible)return null;
    const viewport=canvas.getBoundingClientRect();
    if(viewport.width<1||viewport.height<1)return null;
    type Rect={left:number;right:number;top:number;bottom:number};
    const projected=new T.Vector3();
    function projectBox(box:T.Box3,matrix:T.Matrix4):Rect|null{
      if(box.isEmpty())return null;
      let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
      for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
        projected.set(x,y,z).applyMatrix4(matrix).project(lens);
        if(!Number.isFinite(projected.x+projected.y+projected.z)||Math.abs(projected.z)>1)return null;
        const sx=viewport.left+(1+projected.x)*viewport.width*.5,sy=viewport.top+(1-projected.y)*viewport.height*.5;
        left=Math.min(left,sx);right=Math.max(right,sx);top=Math.min(top,sy);bottom=Math.max(bottom,sy);
      }
      return right>left&&bottom>top?{left,right,top,bottom}:null;
    }
    const join=(a:Rect,b:Rect)=>({left:Math.min(a.left,b.left),right:Math.max(a.right,b.right),top:Math.min(a.top,b.top),bottom:Math.max(a.bottom,b.bottom)});
    function meshTree(root:T.Object3D):Rect|null{
      if(!root.visible)return null;let bounds:Rect|null=null,invalid=false;
      // Traverse only the chosen small ghost subtree, never the whole world.
      root.traverseVisible(node=>{
        if(!(node instanceof T.Mesh||node instanceof T.LineLoop))return;
        const geometry=node.geometry,positions=geometry.getAttribute('position');
        if(!positions?.count)return;
        if(!geometry.boundingBox)geometry.computeBoundingBox();
        const box=geometry.boundingBox,r=box&&projectBox(box,node.matrixWorld);
        if(!r){invalid=true;return;}bounds=bounds?join(bounds,r):r;
      });
      return invalid?null:bounds;
    }
    const heroRect=projectBox(new T.Box3(v3(-1.10,-.20,-1.10),v3(1.10,2.80,1.10)),entity.model.matrixWorld);
    if(!heroRect)return null;
    const result=[{kind:'hero-root-estimate',rect:heroRect}];
    if(ghost){
      // A ring alone is not a model: require a real visible ghost group first.
      const authored=meshTree(ghosts[ghost.kind]),all=meshTree(preview);
      if(!preview.visible||!authored||!all)return null;
      let bounds=join(authored,all);
      if(floorOutline.visible){const floor=meshTree(floorOutline);if(!floor)return null;bounds=join(bounds,floor);}
      result.push({kind:'ordinary-ghost',rect:bounds});
    }
    if(j2Ghost){
      const bounds=j2GhostRoot.visible&&j2GhostMounted?projectJ2Bounds(j2GhostRoot,lens,viewport):undefined;
      if(!bounds)return null;result.push({kind:'j2-ghost',rect:bounds});
    }
    if(j3Ghost){
      const bounds=j3GhostRoot.visible&&j3GhostMounted?projectJ2Bounds(j3GhostRoot,lens,viewport):undefined;
      if(!bounds)return null;result.push({kind:'j3-ghost',rect:bounds});
    }
    if(s.j2?.on){
      const owner=s.j2.kits.find(k=>k.id===s.j2!.on!.id);if(!owner)return null;
      const parent=owner.extension?j3Root:j2Root;
      const root=parent.visible?parent.children.find(g=>g.name===owner.id&&g.visible):undefined;
      const bounds=root instanceof T.Group?projectJ2Bounds(root,lens,viewport):undefined;
      if(!bounds)return null;result.push({kind:owner.extension?'j3-owned':'j2-owned',rect:bounds});
    }
    return result;
  }
  function screenOfPoint(point:T.Vector3):{x:number,y:number}|null{
    if(!hasFrame||dead)return null;
    const bounds=canvas.getBoundingClientRect();
    if(bounds.width<1||bounds.height<1)return null;
    point.project(lens);
    if(Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1)return null;
    return {x:bounds.left+(1+point.x)*bounds.width*.5,y:bounds.top+(1-point.y)*bounds.height*.5};
  }
  function screenOf(p:Point){
    if(!Number.isFinite(p.x+p.z))return null;
    const b=groundState?.buildings.find(b=>b.support&&b.x===p.x&&b.z===p.z);
    const y=groundState&&b?buildingBaseHeight(groundState,b):groundState&&p===groundState.player?playerFootHeight(groundState):worldHeight(liveSeed,p.x,p.z);
    return screenOfPoint(face.set(p.x,y+1.62,p.z));
  }
  function floorCandidates():Point[]{
    if(!groundState||canvas.dataset.ateliers!=='blender')return [];
    return groundState.buildings.flatMap(b=>{
      if(!selectedSquare(groundState!,b.id)||dist(b,groundState!.player)>9)return [];
      const y=buildingBaseHeight(groundState!,b)+SQUARE_WALK_SURFACE.y;
      const center=screenOfPoint(v3(b.x,y,b.z));if(!center)return [];
      const hit=aim(center.x,center.y,true);return hit?.floorId===b.id?[hit]:[];
    });
  }
  /** J5 only: verify the exact genuine mounted parts at the chosen immutable IDs. */
  function stationParts(s:State,id:string){
    const b=s.buildings.find(o=>o.id===id),o=structures.get(id);
    if(dead||!hasFrame||groundState!==s||clochesFrameOwner===s||!b||!o)return;
    const pack=stationUpgradeAsset.asset()?.parts,up=!!(b.braced||b.improved||benchPhysicalII(s,b));
    const name:StationUpgradeName|undefined=b.kind==='mur'?'Mur':b.kind==='etabli'?'Etabli':b.kind==='scierie'?'Scierie':b.kind==='jardin'?'Jardin':undefined;
    if(!name)return;
    const bench=b.kind==='etabli'?atelierVariant('etabli',up,{bench:benchAsset.asset()?.model,pack:ateliersAsset.asset()?.model}):undefined;
    const base=b.kind==='mur'?(up&&constructionModel?constructionModel.parts.WallII:wallModel?.panel??(loadedParts?{geometry:fencing,material:masonry}:undefined)):
      b.kind==='etabli'?bench?.part:b.kind==='scierie'?sawmillModel?.model.base:gardenModel?.model.bed;
    const mesh=b.kind==='mur'?o.wall:b.kind==='etabli'?o.atelier:b.kind==='scierie'?o.saw:o.garden;
    const eligible=b.kind==='mur'?!!constructionModel:b.kind==='etabli'?bench?.label==='II':true;
    const actual=stationVariant(name,up,base,pack,eligible);
    return {b,name,base,actual,up,pack,mounted:{b:o.b,root:o.root,mesh}};
  }
  function stationVisual(s:State,id:string):StationVisual{
    const p=stationParts(s,id);if(!p)return 'aucun';
    const visible=(part:typeof p.base)=>mountedStationPart({stage,owner:groundState,state:s,id,mounted:p.mounted,part,y:buildingBaseHeight(s,p.b)});
    if(p.actual.label==='nouveau'&&visible(p.actual.part))return 'nouveau';
    if(p.up&&((p.name==='Mur'&&visible(constructionModel?.parts.WallII))||(p.name==='Etabli'&&visible(ateliersAsset.asset()?.model.WorkbenchII))))return 'provisoire-II';
    const baseI=p.name==='Mur'?wallModel?.panel:p.name==='Etabli'?benchAsset.asset()?.model:p.base;
    if(visible(baseI)||p.name==='Mur'&&loadedParts&&visible({geometry:fencing,material:masonry}))return p.up?'provisoire-I':'base';
    return 'aucun';
  }
  function sawmillMoveSource(s:State,id:string){
    const p=stationParts(s,id),model=sawmillModel?.model,o=structures.get(id),blade=o?.cutter;
    if(titleFrame||!p||p.b.kind!=='scierie'||p.b.batch||!model||!p.actual.part||stationVisual(s,id)!==(p.b.improved?'nouveau':'base')||!blade||blade.parent!==o?.root||!blade.visible||blade.geometry!==model.blade.geometry||blade.material!==model.blade.material||blade.position.x!==0||blade.position.y!==bladeHeight||blade.position.z!==0||blade.rotation.x!==0||blade.rotation.y!==0||blade.rotation.z!==0||blade.scale.x!==1||blade.scale.y!==1||blade.scale.z!==1)return;
    return {b:p.b,part:p.actual.part};
  }
  function sawmillMoveSourceReady(s:State,id:string){return !!sawmillMoveSource(s,id);}
  function sawmillMoveReady(s:State,plan:BuildingMovePlan){
    const source=sawmillMoveSource(s,plan.id);
    return !!source&&ghost?.move?.owner===s&&ghost.move.plan===plan&&ghost.move.id===plan.id&&sawGhost.geometry===source.part.geometry&&bladeGhost.geometry===sawmillModel?.model.blade.geometry&&sawmillMoveWitness.ready(s,plan);
  }
  function crateMoveSource(s:State,id:string){
    const b=s.buildings.find(o=>o.id===id&&o.kind==='casier'),part=casierAsset.asset()?.model;
    if(dead||!hasFrame||titleFrame||groundState!==s||clochesFrameOwner===s||!b||b.support||casierAsset.status()!=='blender'||!part||!mountedSupplyPart(stage,structures.get(id),b,buildingBaseHeight(s,b),part))return;
    return {b,part};
  }
  function crateMoveSourceReady(s:State,id:string){return !!crateMoveSource(s,id);}
  function crateMoveReady(s:State,plan:BuildingMovePlan){
    const source=crateMoveSource(s,plan.id);
    return !!source&&ghost?.kind==='casier'&&ghost.move?.owner===s&&ghost.move.plan===plan&&ghost.move.id===plan.id&&atelierGhosts.casier?.geometry===source.part.geometry&&crateMoveWitness.ready(s,plan);
  }
  function stationPurchaseReady(s:State,action:'brace'|'improve'|'bench2',id?:string){
    const ids=id?[id]:action==='bench2'?(trainingBench(s)?[trainingBench(s)!.id]:[]):[];
    return ids.some(id=>{
      const p=stationParts(s,id);if(!p||stationUpgradeAsset.status()!=='blender')return false;
      const historic=action==='bench2'?ateliersAsset.status()==='blender'&&!!ateliersAsset.asset()?.model.WorkbenchII:action==='brace'?!!constructionModel:true;
      return stationUpgradeMounted({stage,owner:groundState,state:s,id,action,mounted:p.mounted,base:p.base,target:p.pack?.[p.name],pack:p.pack,historic});
    });
  }
  function retryStationModels(s:State,id?:string){
    void stationUpgradeAsset.request(true);
    const b=id?s.buildings.find(x=>x.id===id):undefined;
    if(!b||b.kind==='etabli'){void benchAsset.request(true);void ateliersAsset.request(true);}
    if(b?.kind==='mur'){preloadWall(true);preloadConstruction(true);}
    if(b?.kind==='scierie')preloadSawmill(true);
    if(b?.kind==='jardin')preloadGarden(true);
  }
  function clearFloorSnapshot(){
    delete canvas.dataset.floorBearingMounts;floorSnapshotOwner=undefined;floorMountSnapshot='';
  }
  function floorReceipt(s:State,id:string){
    if(dead||!hasFrame||groundState!==s||clochesFrameOwner===s||titleFrame)return;
    return {stage,owner:groundState,state:s,id,mounted:structures.get(id),pack:ateliersAsset.asset()?.model,porter:floorBearingAsset.asset()};
  }
  function floorVisual(s:State,id:string):FloorVisual{
    const receipt=floorReceipt(s,id);return receipt?floorMountState(receipt):'aucun';
  }
  function retryFloorModel(s:State,id:string){
    if(!floorReceipt(s,id)||atSea(s))return;
    const b=s.buildings.find(o=>o.id===id&&o.kind==='caillebotis'&&o.angleSol===undefined&&legacyBuildingShore(o)===s.region);
    if(!b)return;
    if(ateliersAsset.status()!=='blender')void ateliersAsset.request(true);
    if(b.floorBearing)void floorBearingAsset.request(true);
  }
  function localSupplyAssets(s:State,benchId:string,crateId:string){
    const unavailable={bench:false,crate:false,floor:false};
    if(dead||!hasFrame||groundState!==s||clochesFrameOwner===s)return unavailable;
    const bench=s.buildings.find(b=>b.id===benchId&&b.kind==='etabli'),crate=s.buildings.find(b=>b.id===crateId&&b.kind==='casier');
    if(!bench||!crate)return unavailable;
    const up=benchPhysicalII(s,bench),base=atelierVariant('etabli',up,{bench:benchAsset.asset()?.model,pack:ateliersAsset.asset()?.model}),
      expected=stationVariant('Etabli',up,base.part,stationUpgradeAsset.asset()?.parts,base.label==='II').part;
    const benchReady=statusOfAtelier('etabli',up)==='blender'&&mountedSupplyPart(stage,structures.get(benchId),bench,buildingBaseHeight(s,bench),expected);
    const ids=crate.support?.floors;if(crate.support&&(!Array.isArray(ids)||ids.length!==1))return unavailable;
    const floor=ids?.length===1?s.buildings.find(b=>b.id===ids[0]&&b.kind==='caillebotis'&&b.floorBearing&&b.angleSol===undefined):undefined;
    const crateReady=casierAsset.status()==='blender'&&mountedSupplyPart(stage,structures.get(crateId),crate,buildingBaseHeight(s,crate),casierAsset.asset()?.model);
    const receipt=floor?floorReceipt(s,floor.id):undefined;
    const floorReady=!crate.support||!!receipt&&floorSupplyReady(receipt);
    return {bench:benchReady,crate:crateReady,floor:floorReady};
  }
  /** A3 payment checks actual work parts, including a running lot and the
   * authentic historical base of an already acquired II, not the move gate. */
  function sawmillPaymentAssets(s:State,sawId:string,crateId?:string){
    const unavailable={saw:false,crate:false,floor:false,canopy:false};
    if(dead||!hasFrame||titleFrame||groundState!==s||clochesFrameOwner===s||document.hidden||renderer.getContext().isContextLost())return unavailable;
    const p=stationParts(s,sawId),model=sawmillModel?.model,o=structures.get(sawId),blade=o?.cutter;
    const saw=!!p&&p.b.kind==='scierie'&&!!model&&stationVisual(s,sawId)!=='aucun'&&!!blade&&blade.parent===o?.root&&blade.visible&&blade.geometry===model.blade.geometry&&blade.material===model.blade.material&&blade.position.x===0&&blade.position.y===bladeHeight&&blade.position.z===0&&blade.rotation.x===0&&blade.rotation.y===0&&Number.isFinite(blade.rotation.z)&&blade.scale.x===1&&blade.scale.y===1&&blade.scale.z===1;
    const box=crateId?s.buildings.find(b=>b.id===crateId&&b.kind==='casier'):undefined,ids=box?.support?.floors;
    const crate=!crateId||!!box&&casierAsset.status()==='blender'&&mountedSupplyPart(stage,structures.get(crateId),box,buildingBaseHeight(s,box),casierAsset.asset()?.model);
    const floor=ids?.length===1?floorReceipt(s,ids[0]):undefined;
    const parts=canopyAsset.asset()?.parts;
    const canopy=canopyAsset.status()==='blender'&&!!parts&&!!p&&s.buildings.some(b=>{
      if(b.kind!=='auvent'||canopyWorkingSaw(s,b)!==p.b)return false;const mounted=structures.get(b.id),root=mounted?.root,rig=mounted?.canopy;if(!mounted||mounted.b!==b||!root||!rig||!root.visible||root.parent!==stage||!stage.visible)return false;
      const {frame,cloth}=rig,y=buildingBaseHeight(s,b),eps=1e-5;
      return frame.parent===root&&cloth.parent===root&&frame.visible&&cloth.visible&&frame.geometry===parts.CanopyFrame.geometry&&frame.material===parts.CanopyFrame.material&&cloth.geometry===parts.CanopyCloth.geometry&&(cloth.material===parts.CanopyCloth.material||cloth.material===canopyVeil)&&Math.abs(root.position.x-b.x)<eps&&Math.abs(root.position.y-y)<eps&&Math.abs(root.position.z-b.z)<eps&&Math.abs(root.rotation.y-b.a)<eps&&root.scale.x===1&&root.scale.y===1&&root.scale.z===1;
    });
    return {saw,crate,floor:!crateId||!!box&&(!box.support||!!floor&&floorSupplyReady(floor)),canopy};
  }
  function screenCargo(){
    return landmarks?.cargo.visible?screenOfPoint(landmarks.cargo.localToWorld(face.set(0,.92,0))):null;
  }
  // Loss and restoration of the real page/GL surface are irreversible for
  // any earlier frame receipt, even if no caller checks while interrupted.
  if(labReader){window.addEventListener('pagehide',invalidateOrdinaryRenderProof);window.addEventListener('pageshow',invalidateOrdinaryRenderProof);document.addEventListener('visibilitychange',invalidateOrdinaryRenderProof);canvas.addEventListener('webglcontextlost',invalidateOrdinaryRenderProof);canvas.addEventListener('webglcontextrestored',invalidateOrdinaryRenderProof);}
  return {
    loadJ6Lab,j6Controller:()=>j6Runtime,
    ...(labReader?{labAlpineHost}:{}),...(labReader?{identifiedOrdinaryCheckpoint}:{}),...(alpineLab&&labReader?{labMountainView}:{}),
    requestBenchAssises(retry=false){void benchAssiseAsset.request(retry);},
    benchAssisesReady(s:State,key:string){return !dead&&groundState===s&&benchAssiseFrameOwner===s&&benchAssiseFrameKey===key;},
    benchAssisePreviewReady(s:State,p:{x:number;z:number;a:number}){return !dead&&groundState===s&&benchAssiseFrameOwner===s&&benchAssisePreviewKey===benchAssisePoseKey(p,constructionGround(s,p.x,p.z))&&ghost?.kind==='etabli'&&ghost.p.x===p.x&&ghost.p.z===p.z&&ghost.a===p.a;},
    benchMoveReady(s:State,plan:BuildingMovePlan){
      const f=benchMoveFrame;if(dead||titleFrame||document.hidden||renderer.getContext().isContextLost()||groundState!==s||clochesFrameOwner===s||!f||f.owner!==s||f.plan!==plan||ghost?.kind!=='etabli'||!ghost.valid||ghost.move?.owner!==s||ghost.move.plan!==plan||ghost.move.id!==plan.id)return false;
      const source=stationParts(s,plan.id),visual=stationVisual(s,plan.id);if(source?.b.kind!=='etabli'||source.actual.part?.geometry!==f.geometry||!(source.up?visual==='nouveau'||visual==='provisoire-II':visual==='base'))return false;
      const p=plan.pose,ground=constructionGround(s,p.x,p.z),y=benchNeedsAssises(p,ground,(x,z)=>constructionGround(s,x,z))?ground:Math.max(.06,ground)+.028;
      return ghost.p.x===p.x&&ghost.p.z===p.z&&ghost.a===p.a&&preview.position.x===p.x&&preview.position.y===y&&preview.position.z===p.z&&preview.rotation.y===p.a&&preview.parent===stage&&f.mesh===atelierGhosts.etabli&&f.mesh.parent===ghosts.etabli&&f.mesh.geometry===f.geometry&&f.mesh.material===previewMat&&f.mesh.visible&&preview.visible&&ghosts.etabli.visible;
    },
    draw,drawCloches,drawTitle,gesture,ouvrageConfirmationReady,aim,floorCandidates,screenOf,screenCargo,passiveNoticeBounds,localSupplyAssets,sawmillPaymentAssets,floorVisual,retryFloorModel,stationPurchaseReady,stationVisual,sawmillMoveSourceReady,sawmillMoveReady,crateMoveSourceReady,crateMoveReady,retryStationModels,retryModels,requestBenchUpgrade:()=>{void ateliersAsset.request();},requestRecovered:()=>{if(!recoveredReady())preloadRecovered();},setChalk,setFerrures,presentMountedPier,invalidateCableSnapshot,
    turn(delta:number){if(Number.isFinite(delta)){invalidateOrdinaryRenderProof();angleTarget+=delta;}},
    dragTurn(delta:number){if(Number.isFinite(delta)){invalidateOrdinaryRenderProof();azimuth=(azimuth+delta)%TAU;angleTarget=azimuth;}},
    viewAngle(){return azimuth;},
    zoom(delta:number){if(Number.isFinite(delta)){invalidateOrdinaryRenderProof();zoomTarget=clamp(zoomTarget*Math.exp(clamp(delta,-2,2)*.145),.42,1.29);}},
    requestFenetre(retry=false){void fenetreAsset.request(retry);},
    requestFenetreII(retry=false){void fenetreIIAsset.request(retry);},stageWindowIIUpgrade,windowIIUpgradeReady,windowIIOwnedReady,clearWindowIIUpgrade,invalidateFenetre,
    presentFenetre(s:State){if(!dead&&groundState===s&&clochesFrameOwner!==s)syncFenetre(s);},
    requestJ2(){void j2Asset.request();},
    presentJ2:syncElevated,presentJ3:syncElevated,
    requestJ3(){void j2Asset.request();void j3Asset.request();},
    setJ3Ghost(parentId:string|null,platform:Platform|null,valid:boolean){j3Ghost=parentId&&platform?{parentId,platform,valid}:null;if(!j3Ghost)clearGhostJ3();else{j2Ghost=null;clearJ2(j2GhostRoot);j2GhostMounted='';delete canvas.dataset.j2Preview;delete canvas.dataset.j2PreviewKey;delete canvas.dataset.j2PreviewPoses;delete canvas.dataset.j2PreviewBounds;delete canvas.dataset.j2PreviewFrame;}},
    invalidateJ2(){j2Root.clear();j2Mounted='';delete canvas.dataset.j2Mounted;delete canvas.dataset.j2Rendus;delete canvas.dataset.j2Poses;j3Ghost=null;clearOwnedJ3();clearGhostJ3();},
    setJ2Ghost(platform:Platform|null,ramp:boolean,rampOnly:boolean,valid:boolean){if(platform){j3Ghost=null;clearGhostJ3();}j2Ghost=platform?{platform,ramp,rampOnly,valid}:null;if(!j2Ghost){clearJ2(j2GhostRoot);j2GhostMounted='';delete canvas.dataset.j2Preview;delete canvas.dataset.j2PreviewKey;delete canvas.dataset.j2PreviewPoses;delete canvas.dataset.j2PreviewBounds;delete canvas.dataset.j2PreviewFrame;}},
    requestFloorModels(){void ateliersAsset.request();void casierAsset.request();},
    manualDeckReady(s:State,key:object){const f=manualDeckFrame;return !dead&&!document.hidden&&groundState===s&&!!f&&f.owner===s&&f.key===key&&ghost?.manualDeck===key&&ghost.valid&&f.mesh===atelierGhosts.caillebotis&&f.mesh.geometry===f.geometry&&f.mesh.visible&&preview.visible&&ghosts.caillebotis.visible;},
    constructionAssistReady(s:State,key:object){const g=ghost;return !dead&&!document.hidden&&groundState===s&&!!g&&g.assist?.key===key&&g.valid&&assistWitness.ready(s,key,preview,constructionAssistParts(g));},
    constructionAssistViewStamp(s:State){
      if(dead||document.hidden||!hasFrame||groundState!==s||renderer.getContext().isContextLost())return null;
      const b=canvas.getBoundingClientRect(),values=[...lens.projectionMatrix.elements,...lens.matrixWorldInverse.elements,azimuth,angleTarget,zoomFactor,zoomTarget,b.x,b.y,b.width,b.height,canvas.width,canvas.height,devicePixelRatio];
      return b.width>0&&b.height>0&&values.every(Number.isFinite)?JSON.stringify(values):null;
    },
    setConstructionClues(s:State,clues:readonly ConstructionClue[]){clueOwner=s;constructionClues=clues;if(!clues.length){constructionClueDisplay.clear();delete canvas.dataset.constructionClues;}},
    setGhost(kind:Kind|null,p:Point|null,a:number,valid:boolean,floorId?:string|null,move?:{owner:State;id:string;plan?:BuildingMovePlan},manualDeck?:object,assist?:{key:object;choice:'primary'|'alternative'}){clearManualDeckFrame();sawmillMoveWitness.clear();delete canvas.dataset.scierieMovePreview;crateMoveWitness.clear();delete canvas.dataset.casierMovePreview;benchMoveFrame=undefined;if(!assist||ghost?.assist?.key!==assist.key||ghost.kind!==kind||!p||ghost.p.x!==p.x||ghost.p.z!==p.z||ghost.p.angleSol!==p.angleSol||ghost.a!==a||!valid)clearAssistFrame();ghost=kind&&p&&Number.isFinite(p.x+p.z+a)?{kind,p:{...p},a,valid,...(floorId?{floorId}:{}),...(move?{move}:{}),...(manualDeck?{manualDeck}:{}),...(assist?{assist}:{})}:null;},
    stats(){return {drawCalls:renderer.info.render.calls, triangles:renderer.info.render.triangles, width:canvas.width, height:canvas.height};},
    dispose(){
      if(dead)return;invalidateOrdinaryRenderProof();dead=true;if(labReader){window.removeEventListener('pagehide',invalidateOrdinaryRenderProof);window.removeEventListener('pageshow',invalidateOrdinaryRenderProof);document.removeEventListener('visibilitychange',invalidateOrdinaryRenderProof);canvas.removeEventListener('webglcontextlost',invalidateOrdinaryRenderProof);canvas.removeEventListener('webglcontextrestored',invalidateOrdinaryRenderProof);}labHost?.dispose();clearAlpineDisplay();
      benchAssiseDisplay.clear();benchAssiseAsset.dispose();clearAssistFrame();constructionClueDisplay.dispose();
      if(j6Lab)j6Runtime?.dispose();
      sawmillMoveWitness.dispose();crateMoveWitness.dispose();
      chalkBatch.dispose();ferrures.dispose();
      heroDisplay.dispose();
      stoneBurst.dispose();fend?.dispose();
      patelle?.dispose();
      lisiere?.dispose();
      carreletScene?.dispose();
      relicMesh?.geometry.dispose();creteRockMat.dispose();
      cleanShoal();cleanSeaScenery();
      citeAsset.dispose();halleAsset.dispose();aulnaieAsset.dispose();gestesAsset.dispose();poissonsAsset.dispose();optiqueAsset.dispose();
      pierAsset?.dispose();
      if(reserveAsset){shared.delete(reserveAsset.model.geometry);reserveAsset.dispose();}
      cableStationAsset?.dispose();
      cableBasketAsset?.dispose();
      tetherAsset?.dispose();
      vestigesAsset?.dispose();
      if(land){stage.remove(land);disposeTree(land);landmarks?.rope.material.map?.dispose();landmarks?.rope.material.dispose();}
      cleanCloches();quaiClochesAsset.dispose();calcaireAsset.dispose();j2Root.clear();j2GhostRoot.clear();clearOwnedJ3();clearGhostJ3();disposeTree(stage);
      const upgradeParts=stationUpgradeAsset.asset()?.parts;
      if(upgradeParts)for(const part of Object.values(upgradeParts))shared.delete(part.geometry);
      stationUpgradeAsset.dispose();
      quayModel?.dispose();
      if(canotModel){
        for(const part of Object.values(canotModel.parts))shared.delete(part.geometry);
        canotModel.dispose();
      }
      if(resourceAsset){
        for(const part of Object.values(resourceAsset.model.parts))shared.delete(part.geometry);
        resourceAsset.dispose();
      }
      if(shelterModel){
        shared.delete(shelterModel.parts.Frame.geometry);shared.delete(shelterModel.parts.Cloth.geometry);
        shelterModel.dispose();
      }
      if(recoveredModel){
        shared.delete(recoveredModel.parts.Frame.geometry);shared.delete(recoveredModel.parts.Cloth.geometry);
        recoveredModel.dispose();
      }
      sailVeil?.material.dispose();
      if(winchModel){
        for(const part of Object.values(winchModel.parts))shared.delete(part.geometry);
        winchModel.dispose();
      }
      const canopyParts=canopyAsset.asset()?.parts;
      if(canopyParts)for(const part of Object.values(canopyParts))shared.delete(part.geometry);
      canopyAsset.dispose();canopyVeil?.dispose();
      const fenetrePart=fenetreAsset.asset()?.panel;if(fenetrePart)shared.delete(fenetrePart.geometry);fenetreAsset.dispose();clearWindowIIUpgrade();const rigII=fenetreIIAsset.asset()?.rig;if(rigII)for(const p of [rigII.frame,rigII.left,rigII.right])shared.delete(p.geometry);fenetreIIAsset.dispose();
      if(constructionModel){
        for(const part of Object.values(constructionModel.parts))shared.delete(part.geometry);
        constructionModel.dispose();
      }
      if(wallModel){
        shared.delete(wallModel.panel.geometry);
        wallModel.dispose();
      }
      if(hearthModel){
        shared.delete(hearthModel.base.geometry);
        hearthModel.dispose();
      }
      if(gardenModel){
        for(const part of Object.values(gardenModel.model))shared.delete(part.geometry);
        gardenModel.dispose();
      }
      if(sawmillModel){
        for(const part of Object.values(sawmillModel.model))shared.delete(part.geometry);
        sawmillModel.dispose();
      }
      if(refugeModel){
        shared.delete(refugeModel.model.body.geometry);shared.delete(refugeModel.model.roof.geometry);
        refugeModel.dispose();
      }
      for(const g of ownedAtelierGeometries)shared.delete(g);
      casierAsset.dispose();benchAsset.dispose();ateliersAsset.dispose();floorBearingAsset.dispose();trianglesAsset.dispose();j2Root.clear();j2GhostRoot.clear();j2Asset.dispose();j2GhostMat.dispose();j3Asset.dispose();j3GhostMat.dispose();
      for(const g of shared)g.dispose();
      groundShadows.dispose();shadowMat.dispose();roofVeil.dispose();previewMat.dispose();previewClothMat.dispose();signalMat.dispose();windGrass.material.dispose();windCrown.material.dispose();
      seaMat.uniforms.uTide.value?.dispose();seaMat.uniforms.uShoalTide.value?.dispose();seaMat.uniforms.uReefFoam.value?.dispose();seaMat.dispose();
      rain.obj.geometry.dispose();rain.obj.material.dispose();sparks.obj.geometry.dispose();sparks.obj.material.dispose();
      soilPaint.map?.dispose();soilPaint.dispose();finish.dispose();sun.shadow.dispose();renderer.dispose();stage.clear();structures.clear();
    },
  };
}
