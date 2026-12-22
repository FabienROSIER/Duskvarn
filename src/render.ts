import {makeMassifCombeView} from './massif-combe-visual.ts';
import {makeMassifAnchorView} from './massif-frein-visual.ts';
import {massifAnchorVisual} from './massif-frein.ts';
import {massifChantierGeometry} from './ancien-chantier.ts';
import {makeMassifChantierView} from './massif-chantier-visual.ts';
import {makeMassifAssisesView} from './massif-assises-visual.ts';
import type {AssisesPreview} from './massif-assises-app.ts';
import type {PilotageWarning} from './massif-sled.ts';
import {makeMassifCampView,type MassifCampPreview} from './massif-camp-visual.ts';
import {massifAssetState,type AssetGateState} from './massif-da-gate.ts';
import {massifIsland} from './massif-terrain.ts';
import {dentIsland} from './dent-terrain.ts';
import {makeMassifStage,extendMassifSea} from './massif-visual.ts';
import {presentationMassif,previewMassifMount,massifBaseSite,type MassifSession} from './massif.ts';
import {skidPoint} from './massif-sled.ts';
import {makeDentVisual} from './dent-visual.ts';
import type {presentationDent} from './dent.ts';
import {createChalkBatch,type ChalkVisualMark,type ChalkGround} from './chalk-visual.ts';
import {makeFoursScene,type FoursView} from './fours-visual.ts';
import {makeFerrureBatch,type FerrureVisualFoot} from './ferrures-visual.ts';
import type {forgeSites} from './fours.ts';
import {makeClochesRelief,makeClochesVisual} from './cloches-visual.ts';
import type {presentationCloches} from './cloches-session.ts';
import {DIGUE_MANIVELLE,VEILLEMER_PASSAGE} from './aulnaie.ts';
import {makeGouletOuvrages} from './goulet-ouvrages-visual.ts';
import {clochesVents,clochesDrift} from './cloches.ts';
import {aiguillesService} from './aiguilles.ts';
import {makeCiteScene} from './cite-scene.ts';
import {createCarreletScene} from './carrelet-scene';
import {actionPose,type Action,type Gesture,type ActionPose} from './hero-action.ts';
import {sampleFendSelPose,fendVisualMaySwap} from './fend-sel-pose.ts';
import * as T from 'three';
import {makePatelleBlender} from './patelle-blender.ts';
import type {MotionPose} from './presentation.ts';
import { activeLisiere,hearthBurns,production,worldCablePose,worldCableRoute,WINCH_SECONDS,atSea,boatPose,navigationUnlocked,quayCargoReady,worldHeight,walkingHeight,constructionGround,seaWeather,worldCarreletStatus,worldPatelleSite,islandRadius,islandHeight,type IslandId,heightAt,radiusAt } from './world';
import {makeSkiff,animateSkiff} from './skiff-visual.ts';
import {turnStride} from './turn-stride.ts';
import {seaHeight,skiffWaterCount,skiffWaterMin,skiffWaterMax,skiffSlices,skiffWaterSpans} from './skiff-waterline.ts';
import {waterExposure,type NavigationMap} from './navigation.ts';
import {makeReefFoamField,REEF_FOAM_SIZE} from './embruns-visuels.ts';
import type {makeCanot} from './canot-blender.ts';
import {makeShoalVisual,basaltSliver,bentTuft} from './shoal-visual.ts';
import {excursionShoalDetail} from './cloches-shore-visual.ts';
import {tileShoreDebris} from './shore-debris.ts';
import {makeCableRig,basketGeometry} from './cable-visual.ts';
import type {makeCableBasket} from './bac-cable-blender.ts';
import type {makeRivageResources} from './ressources-rivage-blender.ts';
import type {ResourceLookKey} from './ressources-rivage-modele.ts';
import {createHeroDisplay} from './heros-display.ts';
import type {makeCrate} from './casier-blender.ts';
import type {makeWorkbench} from './etabli-blender.ts';
import type {makeGarden} from './potager-blender.ts';
import {gardenSoil} from './potager-modele.ts';
import type {makeSawmill} from './scierie-blender.ts';
import {bladeHeight,sawPose,sawStockY} from './scierie-modele.ts';
import type {makePier,pierGeometry} from './ponton-blender.ts';
import type {makeRockRefuge} from './refuge-blender.ts';
import type {makeReserveBasalte} from './reserve-basalte-blender.ts';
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
import {boardTilt,pierLayout,types as pierSizes} from './ponton-modele.ts';
import type {makeBlenderHero} from './heros-blender.ts';
import type { State } from './world';

type Kind = State['buildings'][number]['kind'];
type Node = State['nodes'][number];
type Point = { x: number; z: number };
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
const ground = new T.MeshStandardMaterial({ vertexColors: true, roughness: .97 });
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
const ghostMat = new T.MeshBasicMaterial({ color: 0x70e2ae, transparent: true, opacity: .43, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const glintMat = new T.MeshBasicMaterial({ color: 0xefd5a2, transparent: true, opacity: .72, depthWrite: false });
const warnMat = new T.MeshBasicMaterial({ color: 0xfb9870, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide });

// The drawing kit turns each sculpted asset into one vertex-colour mesh. No asset network requests.
const cube = new T.BoxGeometry(1, 1, 1);
const peb = new T.DodecahedronGeometry(1, 0);
const sharp = new T.IcosahedronGeometry(1, 0);
const rounded = new T.IcosahedronGeometry(1, 1);
const shaft = new T.CylinderGeometry(.40, .52, 1, 6, 1);
const post = new T.CylinderGeometry(.50, .50, 1, 8, 1);
const acorn = new T.OctahedronGeometry(1);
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
  beam(a: T.Vector3, b: T.Vector3, radius: number, tint: RGB, g: T.BufferGeometry = shaft) {
    const d = b.clone().sub(a);
    return this.posed(g, tint, a.clone().lerp(b, .5), new T.Quaternion().setFromUnitVectors(pivotY, d.clone().normalize()), v3(radius * 2, d.length(), radius * 2));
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
function coastline(s: State, paths: [Point, Point][]) {
  const seed = s.seed;
  const span = 81, res = 106, step = span * 2 / res;
  const g = new T.BufferGeometry();
  const p: number[] = [], rgb: number[] = [], tris: number[] = [];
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
    p.push(x, h > 0 ? h : -.043 + Math.min(0,inward)*.125, z); rgb.push(c.r,c.g,c.b);
    if(ix===res || iz===res)continue;
    const i=iz*(res+1)+ix, a=i+1, b=i+res+1, d=b+1;
    if ((ix+iz)%2) tris.push(i,b,a,b,d,a); else tris.push(i,b,d,i,d,a);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(tris); g.computeVertexNormals();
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
    patch.setIndex(sub);patch.boundingBox=bound;patch.boundingSphere=bound.getBoundingSphere(new T.Sphere());
    chunks.add(mesh(patch,ground));
  }
  g.dispose();
  return chunks;
}
function makeSea() {
  const mat = new T.ShaderMaterial({
    uniforms: {
      uTime:{value:0}, uTide:{value:null as T.DataTexture|null}, uShoalTide:{value:null as T.DataTexture|null}, uShoalCenter:{value:new T.Vector2()}, uShoalEnabled:{value:0},uDentEnabled:{value:0},uDentCenter:{value:new T.Vector2()},uDentRadii:{value:new T.Vector2(17,20)},uMassifEnabled:{value:0},uMassifCenter:{value:new T.Vector2()},uMassifRadii:{value:new T.Vector2(100,137)}, uNight:{value:0}, uStorm:{value:0},
      uReefFoam:{value:null as T.DataTexture|null}, uSprayRain:{value:0}, uReefOrigin:{value:new T.Vector2()},
      uReefForward:{value:new T.Vector2()}, uReefSide:{value:new T.Vector2()}, uReefRect:{value:new T.Vector4()},
      uSkiffOn:{value:0},uSkiffCenter:{value:new T.Vector2()},uSkiffLocal:{value:new T.Matrix4()},uSkiffSpans:{value:Array.from({length:skiffWaterCount},()=>new T.Vector2())},
      uDeep:{value:color(swatch.deep)}, uShallow:{value:color(swatch.shallows)},
      uBrine:{value:color(0x376f72)}, uFoam:{value:color(swatch.salt)}, uFog:{value:color(0xabb7b5)},
    },
    vertexShader: `varying vec3 vWorld; varying float vDepth;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vec4 p=viewMatrix*w;
      vWorld=w.xyz; vDepth=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 vWorld; varying float vDepth;
      uniform float uTime,uNight,uStorm; uniform vec3 uDeep,uShallow,uBrine,uFoam,uFog; uniform sampler2D uTide,uShoalTide; uniform vec2 uShoalCenter; uniform float uShoalEnabled,uDentEnabled,uMassifEnabled; uniform vec2 uDentCenter,uDentRadii,uMassifCenter,uMassifRadii;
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
        if(uDentEnabled>.5){
          vec2 off=p-uDentCenter;
          float normalized=length(off/uDentRadii);
          float shoreDist=(normalized-1.)*length(off)/max(.0001,normalized);
          if(shoreDist<ed){ed=shoreDist;a=atan(off.y,off.x);}
        }
        if(uMassifEnabled>.5){vec2 off=p-uMassifCenter;float n=length(off/uMassifRadii);float sd=(n-1.)*length(off)/max(.0001,n);if(sd<ed){ed=sd;a=atan(off.y,off.x);}}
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
        col+=vec3(.039,.070,.077)*glint*nearGlint*(1.-uNight*.73)*(1.-uStorm*.57);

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
function knot(n = 0) {
  const c = new Clay();
  for (let i=0;i<5;i++) {
    const a=i/5*TAU+n;
    c.beam(v3(Math.cos(a)*.74,-.08,Math.sin(a)*.65),v3(.13,.63,-.08),.13,i%2?0x524c36:0x66573c);
  }
  c.beam(v3(0,-.17,0),v3(.12,1.49,-.13),.42,0x76513a)
    .beam(v3(.12,1.46,-.13),v3(.43,2.77,-.27),.31,0x845d43)
    .beam(v3(.43,2.74,-.27),v3(1.05,3.98,-.46),.23,0x967454)
    .beam(v3(.22,1.99,-.11),v3(-.84,3.25,.25),.22,0x8c654a)
    .beam(v3(-.83,3.22,.25),v3(-1.22,3.64,.52),.14,0xa37c5a)
    .beam(v3(.54,3.07,-.32),v3(1.69,3.58,-.34),.125,0x6a4934)
    .beam(v3(.09,.28,.32),v3(.29,1.05,.34),.09,0xb39363);
  return c.geometry();
}
function leaf() {
  const c=new Clay();
  c.shape(peb,0x365840,1.18,3.74,-.42,1.81,.49,1.48,-.10,.44,-.15,.25)
    .shape(sharp,0x466b4d,1.44,4.17,-.55,1.63,.69,1.22,.24,.52,-.21,.26)
    .shape(peb,0x60875d,1.52,4.36,-.68,1.24,.56,1.01,.32,.80,-.20,.20)
    .shape(sharp,0x7d9965,1.82,4.53,-.90,.82,.39,.61,-.23,-.25,-.19,.13)
    .shape(peb,0x395e47,-1.10,3.42,.51,1.19,.47,.91,.11,.73,.11,.21)
    .shape(sharp,0x527b55,-1.18,3.71,.56,1.04,.55,.83,.31,-.26,.15,.23)
    .shape(peb,0x719168,-1.36,3.90,.37,.75,.35,.63,.24,.54,.07);
  return c.geometry();
}
function stump() {
  const c=new Clay();
  c.beam(v3(0,-.16,0),v3(.085,.51,-.015),.325,0x725440);
  c.shape(post,0xc0a37a,.085,.51,-.015,.38,.032,.37,0,.4,-.14);
  for(let i=0;i<3;i++){const a=i/3*TAU+.3;c.beam(v3(Math.cos(a)*.55,-.03,Math.sin(a)*.59),v3(0,.29,0),.11,0x655343);}
  return c.geometry();
}
function dryWood() {
  const c=new Clay();
  for(let i=0;i<2;i++){
    const a=v3(-.39-i*.19,.14,.12+i*.26), b=v3(.56-i*.09,.24,i*.24-.11);
    c.beam(a,b,.12,0x836044);
    for(const [p,o] of [[a,b],[b,a]]) {
      c.posed(post,0xdfc79a,p.clone().lerp(o,-.016),new T.Quaternion().setFromUnitVectors(pivotY,o.clone().sub(p).normalize()),v3(.17,.023,.17));
    }
    c.beam(a.clone().lerp(b,.62),b.clone().add(v3(-.24,.29,-.15)),.065,0x705038);
  }
  return c.geometry();
}
function shalePile() {
  return new Clay().shape(peb,0x5c6970,-.28,.22,.11,.48,.42,.49,.43,.67,-.63,.23)
    .shape(sharp,0x829298,.21,.38,.09,.43,.56,.47,.18,-.34,.46,.24)
    .shape(peb,0xa8aaa0,-.05,.47,-.25,.45,.18,.32,.39,1.55,-.16,.13)
    .shape(sharp,0xc9c3aa,.53,.18,.26,.23,.22,.20,.31,.16,-.29).geometry();
}
function fibre() {
  const c=new Clay();
  for(let i=0;i<8;i++){
    const a=i*2.3999, r=.28+((i*57)%7)*.043;
    const p=v3(Math.sin(a)*r,-.025,Math.cos(a)*r), k=p.clone().multiplyScalar(1.26);
    k.y=.55+(i%3)*.12;
    const t=p.clone().multiplyScalar(i%2 === 0 ? 2.01 : 1.75);t.y=k.y+.42+(i%2)*.079;
    c.beam(p,k,.040, i%2?0x767d53:0x627b50);
    c.beam(k,t,.027,0xbbbc89);
    c.shape(sharp,i%3?0xf8ebc8:0xe9e5be,t.x,t.y-.025,t.z,.107,.232,.119,Math.sin(a)*-.42,0,Math.cos(a)*.45);
    const d=v3(Math.cos(a)*.10,0,-Math.sin(a)*.10);
    c.tri(p,p.clone().add(d),k.clone().add(d),0x6a8255);
  }
  return c.geometry();
}
function berry() {
  const c=new Clay();
  c.shape(sharp,0x476547,0,.24,0,.52,.33,.51,.21,.25,.19);
  for(let i=0;i<5;i++){
    const a=i*2.3999,r=.29;
    const x=Math.cos(a)*r,z=Math.sin(a)*r,y=.43+(i%3)*.07;
    c.shape(sharp,i%2?0x6b865b:0x456c4b,x,y-.11,z,.34,.27,.25,.4,a,.2);
    c.shape(acorn,i%3?0xc66f60:0xe98e6f,x*.95,y+.05,z*.92,.096,.11,.098,a,0,.4);
  }
  return c.geometry();
}
function bladeTuft() {
  const c=new Clay();
  for(let i=0;i<6;i++){
    const a=i*2.39,x=Math.cos(a),z=Math.sin(a),w=.065,h=.15+i*.045;
    const b=v3(x*.14,-.035,z*.14),l=b.clone().add(v3(z*w,0,-x*w)),r=b.clone().add(v3(-z*w,0,x*w));
    c.tri(l,r,v3(x*(.38+i*.018),h,z*(.38+i*.018)),i%3===0?0x85905b:i%2?0x697d52:0x60764f);
  }
  return c.geometry();
}
function beachShard() {
  return new Clay().shape(peb,0x756f5f,-.2,.085,.07,.29,.12,.19,.3,-.56,.04)
    .shape(sharp,0xa9a48d,.15,.067,-.12,.17,.12,.13,.8,-.27,.13)
    .shape(sharp,0x72787a,.37,.045,-.13,.14,.08,.105,.2,.77,.13).geometry();
}

const hipHeight=.88, legSwing=.43;
function makeSoleCompensation(geometry:T.BufferGeometry){
  // Bake the lowest point of this exact shoe at a few angles; no allocations or skinning per frame.
  const pos=geometry.getAttribute('position'), half=12;
  const floors=Array.from({length:half*2+1},(_,i)=>{
    const angle=(i-half)/half*legSwing, cos=Math.cos(angle), sin=Math.sin(angle);
    let level=Infinity;
    for(let j=0;j<pos.count;j++)level=Math.min(level,pos.getY(j)*cos-pos.getZ(j)*sin);
    return level;
  });
  return (angle:number)=>{
    const index=clamp(angle/legSwing,-1,1)*half+half,i=Math.floor(index);
    return floors[half]-mix(floors[i],floors[Math.min(2*half,i+1)],index-i);
  };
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
function makePlayer() {
  const model=new T.Group(), limbs=new T.Group(), upper=new T.Group(), mantle=new T.Group();
  model.add(limbs,upper);upper.add(mantle); mantle.position.set(0,1.77,-.21);
  const torso=new Clay();
  torso.shape(peb,0x76513c,0,.92,0,.47,.29,.31,0,0,.04)
    .shape(peb,0xa18356,0,1.43,0,.56,.58,.34,.11,.08,.04)
    .shape(sharp,0x9b622f,0,1.78,-.01,.50,.23,.33,.15,-.25,.04)
    .shape(peb,0x7d5031,0,2.045,-.02,.37,.391,.332,.18,.1,-.04)
    .shape(peb,0xe0c699,.012,2.05,.14,.26,.282,.235,.12,.17,-.07)
    .shape(sharp,0xd3984b,.012,2.26,.085,.31,.155,.25,.25,.18,-.045)
    .shape(cube,0x4e3e32,-.08,2.09,.343,.066,.055,.023,0,.1,0)
    .shape(cube,0x4e3e32,.10,2.087,.334,.063,.050,.024,0,-.17,0)
    .shape(peb,0x634638,.56,1.13,-.04,.36,.38,.28,-.19,-.3,-.24)
    .shape(sharp,0xb18457,.57,1.25,-.145,.32,.23,.19,-.2,0,-.33)
    .shape(cube,0xe7d59f,.59,1.18,-.30,.096,.088,.034,-.2,.12,-.12)
    .shape(cube,0x654730,-.10,1.36,-.337,.105,.68,.054,.21,.03,.53)
    .shape(cube,0xd9ab63,-.11,1.45,.31,.105,.62,.066,-.13,.14,.57)
    .shape(sharp,0xd88845,-.35,1.70,.037,.24,.14,.20,.16,.28,.20);
  upper.add(sculpt(torso));
  const a=v3(-.44, .020, -.11), b=v3(.43,.025,-.10), c=v3(.19,-.74,-.28), d=v3(-.72,-.99,-.48);
  const fold=v3(-.15,-.62,-.38), top=v3(-.06,.035,-.23);
  mantle.add(sculpt(new Clay().tri(a,d,fold,0xbe7938).tri(a,fold,top,0xe4a64a).tri(top,fold,c,0xd58d40)
    .tri(top,c,b,0xf1ba60).tri(fold,d,c,0xc58237).tri(a,top,fold,0xd69a53).tri(b,c,top,0xe4a64a)
    .tri(fold,d,a,0xae6b36).tri(d,fold,c,0xac6c37)
    .tri(d,v3(-.696,-.92,-.55),c,0xfbe0a4)));
  const boots:T.Group[] = [], arms:T.Group[]=[], soles:Array<(angle:number)=>number>=[];
  for(const sign of [-1,1]){
    const leg=new T.Group();leg.position.set(.235*sign,hipHeight,0); limbs.add(leg);boots.push(leg);
    const shoe=sculpt(new Clay().beam(v3(0, .04, 0),v3(.01*sign,-.56,.014),.139,0x4d5650)
      .shape(peb,0x47473a,0,-.71,.075,.195,.194,.277,0,sign*.08,0)
      .shape(peb,0x6e5e45,0,-.78,.11,.192,.093,.24,0,sign*.08,0)
      .shape(cube,0xcaa16b,0,-.622,.19,.195,.069,.086,.16,sign*.08,0));
    soles.push(makeSoleCompensation(shoe.geometry));leg.add(shoe);
    const arm=new T.Group();arm.position.set(.45*sign,1.68,0);upper.add(arm);arms.push(arm);
    arm.rotation.z=sign*.14;
    arm.add(sculpt(new Clay().beam(v3(0,.01,0),v3(sign*.10,-.43,.017),.16,0xba8d54)
      .beam(v3(sign*.10,-.41,.016),v3(sign*.108,-.63,.042),.128,0x77614a)
      .shape(peb,0xd2b083,sign*.108,-.673,.044,.126,.148,.115,0,sign*.44,0)));
  }
  const tool=new Clay().beam(v3(0,-.38,.05),v3(0,.27,.12),.043,0x6b4c37)
    .shape(peb,0xb0bec0,.060,.265,.143,.205,.135,.087,.15,0,-.3)
    .shape(post,0xc1ac8d,0,.17,.109,.126,.062,.133,.05,.1,0);
  const axe=sculpt(tool);axe.position.set(.08,-.676,.073);axe.rotation.z=-.66; arms[1].add(axe);
  return {model,limbs,upper,mantle,boots,arms,soles,axe};
}
function makeIntruder() {
  const group=new T.Group(), body=new T.Group(), halves:T.Group[]=[], ankles:T.Group[]=[];
  group.add(body);
  const belly=new Clay().shape(peb,0x383c55,0,.94,-.03,.86,.48,1.14,.20,.4,0)
    .shape(sharp,0x525d72,0,1.08,.90,.65,.31,.62,-.23,.20,0)
    .shape(sharp,0x777e8d,0,1.05,1.23,.34,.23,.39,-.30,0,0)
    .shape(cube,0xd5947e,-.228,1.04,1.49,.18,.08,.05,.06,.23,-.33)
    .shape(cube,0xd5947e,.228,1.04,1.49,.18,.08,.05,.06,-.23,.33);
  body.add(sculpt(belly));
  const split=sculpt(new Clay().shape(sharp,0xfbd6aa,0,1.21,.04,.205,.42,1.11)
    .shape(acorn,0xe58a70,0,1.37,.13,.099,.27,1.05),lampMat);
  body.add(split);
  for(const k of [-1,1]){
    const lid=new T.Group();lid.position.set(k*.60,1.01,0);body.add(lid);halves.push(lid);
    lid.add(sculpt(new Clay().shape(peb,0x4c5869,-k*.12,.34,-.16,.52,.52,1.08,.16,.15*k,-.20*k,.16)
      .shape(sharp,0x778497,-k*.21,.65,-.10,.36,.32,.81,-.31,-.1*k,.19*k,.16)
      .shape(sharp,0x9c9b9d,-k*.32,.92,-.38,.19,.11,.52,.14,-k*.18,-k*.29)
      .shape(sharp,0x566868,k*.25,.23,-.53,.39,.39,.57,-.19,.47*k,-.24*k)));
    const knee=new T.Group();knee.position.set(k*.45,.67,.16);group.add(knee);ankles.push(knee);
    const leg=new Clay().beam(v3(0,.66,-.41),v3(k*.68,.57,.04),.25,0x596378)
      .beam(v3(k*.67,.58,.04),v3(k*.79,-.56,.26),.17,0x515e71)
      .shape(sharp,0x8e93a2,k*.69,.51,.08,.26,.27,.31,.25,-k*.25,k*.2)
      .shape(peb,0x444f63,k*.79,-.59,.48,.21,.17,.43,.27,.26*k,-k*.18)
      .shape(sharp,0x70798b,k*.83,-.65,.78,.18,.12,.26,.2,.11*k,.08*k);
    knee.add(sculpt(leg));
  }
  const marks=new Clay();
  for(let i=0;i<2;i++){
    const z=1.94+i*.40, w=.65-i*.12;
    for (const q of [-1,1]) {
      const a=v3(0,.064,z+.18), b=v3(q*w,.064,z-.15), c=v3(q*w,.064,z-.01),d=v3(0,.064,z+.30);
      marks.tri(a,b,c,swatch.alert).tri(a,c,d,swatch.alert);
    }
  }
  const warning=sculpt(marks,warnMat); group.add(warning);
  return {group,body,halves,ankles,split,warning};
}
function roof() {
  const c=new Clay();
  for(const q of [-1,1]){
    c.beam(v3(1.7*q,-.23,-1.23),v3(1.7*q,2.47,-1.23),.10,0x7d553e);
    c.beam(v3(1.69*q,-.23,1.24),v3(1.69*q,1.94,1.24),.108,0x916345);
    c.beam(v3(1.75*q,2.47,-1.35),v3(1.74*q,1.95,1.34),.091,0xa17b57);
    for(const t of [-1,1])c.shape(post,0xc6a577,1.70*q,t<0?2.45:1.93,1.23*t,.25,.126,.24,.04,.14,.04);
  }
  c.beam(v3(-1.85,2.46,-1.24),v3(1.85,2.46,-1.24),.102,0x956646);
  c.beam(v3(-1.85,1.96,1.25),v3(1.85,1.96,1.25),.082,0x8c644b);
  const skin=new Clay();
  for(let i=0;i<5;i++) {
    const x=-1.85+i*.74, X=x+.74, y=2.49-.05*Math.sin(i/5*PI),Y=2.49-.05*Math.sin((i+1)/5*PI);
    const a=v3(x,y,-1.34),b=v3(X,Y,-1.34),d=v3(x,1.995,.14),e=v3(X,1.995,.14);
    const f=v3(x,1.97,1.33),g=v3(X,1.97,1.33),r=i%2===0?0xcfad79:0xedcc91;
    skin.tri(a,d,b,r).tri(b,d,e,r).tri(d,f,g,r).tri(d,g,e,r);
    skin.tri(b,d,a,0x846443).tri(e,d,b,0x926e4a).tri(g,f,d,0x846443).tri(e,g,d,0x926e4a);
    skin.tri(f,v3(x+.08,1.79,1.35),g,i%2?0xa66046:0xcb8659);
  }
  return [c.geometry(),skin.geometry()] as const;
}
function farmParts(){
  const bed=new Clay(),mill=new Clay(),blade=new Clay(),crops=new Clay(),flax=new Clay(),berries=new Clay(),stack=new Clay();
  bed.shape(cube,0x56392a,0,.13,0,1.9,.34,1.32);
  for(const side of [-1,1]){
    bed.shape(cube,0xa46b42,0,.21,.69*side,2.1,.42,.12);
    bed.shape(cube,0xb47c48,side,.21,0,.12,.42,1.38);
    for(const z of [-.68,.68]){
      bed.shape(cube,0x694533,side,.26,z,.18,.6,.18);
      bed.shape(cube,0x328c84,side,.46,z,.19,.09,.19);
    }
    for(const x of [-.65,0,.65]){
      crops.shape(post,0x63833c,x,.32,.32*side,.045,.66,.045);
      for(const d of [-1,1])crops.shape(peb,d===1?0x9aba47:0x528845,x+d*.13,.47,.32*side,.4,.14,.23,0,0,d*.68);
      flax.beam(v3(x,0,.32*side),v3(x+.06,.74,.36*side),.038,0x748e52,post);
      flax.shape(peb,0x87a162,x-.065,.365,.32*side,.20,.048,.077,0,0,-.55);
      flax.shape(peb,0xb1a3db,x+.06,.74,.36*side,.16,.09,.16);
      berries.shape(peb,0xde4843,x,.7,.32*side,.18,.21,.18);
    }
    for(const z of [-.39,.39])mill.shape(cube,0x775134,.85*side,.5,z,.19,1.2,.19);
    mill.shape(cube,0xbd844c,0,.95,.37*side,2.26,.19,.3);
    mill.shape(cube,0x276d72,.85*side,1.53,0,.17,1.18,.18);
    for(let i=0;i<3;i++)stack.shape(cube,0xd4a15f,0,.24+i*.14,.16*side,1.92,.124,.28);
  }
  mill.shape(cube,0xe3aa56,0,2.07,0,2.1,.17,.24);
  mill.beam(v3(-1.13,1.18,.17),v3(1.13,1.18,.17),.16,0x956039);
  blade.shape(post,0x98afb2,0,0,0,.86,.09,.86,Math.PI/2);
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    blade.shape(cube,0xbad1d2,.43*Math.cos(a),.43*Math.sin(a),0,.14,.12,.08,0,0,a+.55);
  }
  blade.shape(post,0xc17b35,0,0,0,.24,.25,.24,Math.PI/2);
  return [bed,mill,blade,crops,flax,berries,stack].map(c=>c.geometry());
}
function bench(){
  const c=new Clay();
  for(const x of [-.78,.78])for(const z of [-.33,.33]){
    c.shape(cube,0x714939,x,.44,z,.17,1.08,.17);
    c.shape(cube,0x306767,x,.78,z,.19,.15,.19);
  }
  for(const z of [-.36,0,.36])c.shape(cube,0xb67a48,0,1,z,2.1,.14,.34);
  c.shape(cube,0x78492d,0,.29,0,1.75,.12,.65);
  for(let i=0;i<4;i++)c.shape(cube,0xd49961,.41,1.13+i*.08,.04,.89,.075,.29,0,i*.09);
  for(const y of [1.12,1.21,1.3])c.shape(post,0xe6b660,-.65,y,.15,.42,.09,.42);
  c.beam(v3(-.26,1.13,.37),v3(.04,1.13,-.25),.055,0x684431);
  c.shape(cube,0x516575,.04,1.17,-.25,.38,.18,.16,0,-.43);
  return c.geometry();
}
function crateSilhouette(){
  const c=new Clay();
  for(const x of [-.38,.38])c.shape(cube,0x523c28,x,.045,0,.15,.09,.67);
  c.shape(cube,0x80552f,0,.31,0,1.116,.44,.67);
  c.shape(cube,0xa87936,0,.575,0,1.10,.10,.65);
  return c.geometry();
}
function wall() {
  const c=new Clay();
  for(let i=0;i<8;i++){
    const x=-1.15+i*.329,y=.90 + (i*37%7)*.036;
    c.shape(cube,[0x855b41,0xa47c55,0x795b43,0xb18a5e][i%4],x,y,-.021+.025*(i%3),.302, y*2+.06,.164,.021,(i%3-1)*.063,(i%3-1)*.032);
  }
  for(const x of [-1.25,1.25])c.beam(v3(x,-.20,.12),v3(x,2.02,.10),.095,0x68513e);
  for(const z of [-.135,.135])c.beam(v3(-1.38,.63,z),v3(1.37,.63,z),.082,0xbe9865,cube);
  c.beam(v3(-1.28,.32,.14),v3(1.205,1.7,.14),.069,0x966948,cube);
  return c.geometry();
}
function hearth() {
  const c=new Clay();
  for(let i=0;i<9;i++){
    const a=i/9*TAU;
    c.shape(peb,i%2===0?0x64716e:0x9e9a80,Math.cos(a)*.56,.126,Math.sin(a)*.56,.245,.21,.20,.28,a*.73,-.14,.19);
  }
  for(let i=0;i<3;i++){
    const a=i*PI/3+.33;
    c.beam(v3(-Math.cos(a)*.32,.11,-Math.sin(a)*.36),v3(Math.cos(a)*.35,.20,Math.sin(a)*.36),.075,0x4d3b31);
  }
  c.shape(sharp,0x8f4e3f,0,.078,0,.36,.08,.37);
  return c.geometry();
}
function flameMesh() {
  return new Clay().shape(sharp,0xef7537,-.14,.56,.015,.27,.56,.235,.13,.15,.25)
    .shape(sharp,0xe56b32,.16,.62,.006,.225,.61,.215,.05,.24,-.26)
    .shape(sharp,0xffa64a,-.06,.58,-.02,.282,.55,.249,.23,.19,-.17)
    .shape(sharp,0xffd791,.11,.50,.113,.141,.477,.155,-.10,.26,-.26)
    .shape(sharp,0xffe6a3,-.091,.34,.144,.146,.271,.171,.16,.12,.26).geometry();
}

function landmarkModels(){
  const ledge=new Clay(),stele=new Clay();
  ledge.shape(peb,0x737d76,-.49,2.36,-.66,2.38,.565,1.72,-.09,.21,.03,.17)
       .shape(sharp,0xb7b095,-.81,2.65,-.65,2.12,.36,1.37,.13,.3,-.06,.15);
  stele.shape(peb,0x898c7e,0,.24,0,.74,.32,.78,.26,.42,.18)
       .shape(cube,0xbfb799,-.03,.89,-.17,.95,1.41,.28,.18,.17,-.125)
       .shape(sharp,0xcac2a3,.21,1.50,-.17,.43,.29,.21,.2,-.26,-.59);
  for(let i=0;i<4;i++)stele.shape(cube,0x767566,-.11+.025*i,1.15-i*.14,.065-(1.15-i*.14)*.168,.39-(i%3)*.066,.034,.027,.19,.15,-.15);

  const timber=new Clay();
  for(const x of [-1.18,1.18]) {
    timber.beam(v3(x,-.25,.48),v3(x,2.89,.48),.17,0x79543d,cube);
    timber.beam(v3(x,-.12,-.71),v3(x,2.84,.48),.12,0xa27855,cube);
    timber.beam(v3(x,-.18,1.55),v3(x,2.80,.48),.12,0x935e42,cube);
    timber.shape(sharp,0xb19a71,x,2.86,.48,.293,.156,.23,.27,.12,-.12);
  }
  timber.beam(v3(-1.26,2.79,.48),v3(1.26,2.79,.48),.14,0x9f7756);
  timber.beam(v3(0,2.68,.54),v3(0,1.64,.64),.034,0xc8aa72,cube);
  timber.shape(post,0xbc9b68,0,1.63,.65,.38,.35,.37,0,.1,PI/2);
  timber.shape(post,0x876349,0,1.64,.65,.49,.115,.49,0,.1,PI/2);
  timber.beam(v3(.65,1.60,.65),v3(.65,1.26,.41),.047,0xad8a65,cube);
  const sail=new Clay();
  sail.beam(v3(-1.16,0,0),v3(1.17,0,0),.044,0x6f5845);
  const a=v3(-1.1,-.04,.04),b=v3(1.1,-.04,.04),c=v3(-.75,-1.30,.25),d=v3(.81,-1.43,.22),mid=v3(.09,-.62,.45);
  sail.tri(a,c,mid,0xd7b978).tri(a,mid,b,0xe7d2a4).tri(b,mid,d,0xcb9e66).tri(c,d,mid,0xc58859)
      .tri(a,mid,c,0xc2a376).tri(a,b,mid,0xcdb484).tri(b,d,mid,0xbb9664).tri(c,mid,d,0xa66c4e);
  const cargo=new Clay().shape(cube,0xae804e,0,.26,0,.76,.53,.78,.024,.10,.01)
    .shape(cube,0xcdab70,0,.57,0,.81,.12,.82,.08,.10,.027)
    .shape(cube,0xe2c585,-.24,.343,.005,.105,.65,.84,.04,.10,.022)
    .shape(cube,0xe2c585,.24,.338,.005,.105,.65,.84,.04,.10,.022);
  return {ledge:ledge.geometry(),stele:stele.geometry(),winch:timber.geometry(),sail:sail.geometry(),cargo:cargo.geometry()};
}

function sceneryParts(){
  return {
    cliff:new T.BufferGeometry(),ashlar:new T.BufferGeometry(),plank:new T.BufferGeometry(),
    reef:new T.BufferGeometry(),wreck:new T.BufferGeometry(),lantern:new T.BufferGeometry(),
    fork:new T.BufferGeometry(),diamond:new T.BufferGeometry()
  };
}

function sites(s: State,dock:ReturnType<typeof landmarkModels>,parts?:ReturnType<typeof sceneryParts>) {
  const seed=s.seed, home=s.shelter, ruin=s.ruins, rack=s.rack;
  const out=new T.Group(), stone=new Clay();
  const at=(p:Point, x=0, z=0) => heightAt(seed,p.x+x,p.z+z);
  // The shallow apron can be stood on; tall faces are behind the actual sheltered spot.
  for(const [x,z,r,h,angle] of [[-2.25,-1.7,1.48,1.52,.62],[.47,-2.36,1.72,1.75,-.16],[2.28,-2.13,1.03,1.34,.34],[-2.9,-1.48,1.13,.77,-.44]]){
    const [X,Z]=[home.x+x,home.z+z],Y=at(home,x,z);
    stone.shape(parts?.cliff??peb,0x697778,X,Y+h*.39-.12,Z,r,h,r*.91,-.24,angle,.24,.20)
      .shape(peb,0x909a8c,X-.11,Y+h-.13,Z-.13,r*.83,h*.45,r*.69,.28,angle+.14,.12,.17)
      .shape(sharp,0xa5ad87,X-.16,Y+h*1.22-.08,Z-.12,r*.68,.21,r*.56,.35,angle,-.22,.19);
  }
  const homeRoof=mesh(dock.ledge);
  homeRoof.position.set(home.x,at(home),home.z);
  out.add(homeRoof);
  for(let i=0;i<8;i++){
    const a=PI*.02+i*.37,x=Math.cos(a)*2.34,z=Math.sin(a)*1.80;
    stone.shape(peb,0xb1a582,home.x+x,at(home,x,z)+.02,home.z+z,.25,.13,.26,.4,a,.24);
  }
  const stamps=vestigePlacements(seed,ruin,at,hash);
  const ruined=new Clay();
  for(const p of stamps){
    const legacy=p.kind==='SplitRock'?peb:p.kind==='Cap'||p.kind==='Chip'?sharp:(parts?.ashlar??cube);
    ruined.shape(legacy,p.tint,...p.pos,...p.scale,...p.rotation,p.fleck);
  }
  const ruinStones=sculpt(ruined);
  const stele=mesh(dock.stele);
  stele.position.set(ruin.x,at(ruin),ruin.z);
  out.add(stele,ruinStones);
  const skerry=new Clay();
  const shoreAngle=Math.atan2(rack.z,rack.x), coast=radiusAt(seed,shoreAngle), sway=shoreAngle+.115;
  for(let i=0;i<7;i++){
    const d=coast+9.4+i*.48, h=1.18+Math.sin(PI*i/6)*1.25;
    const x=Math.cos(sway+i*.021)*d,z=Math.sin(sway+i*.021)*d;
    const aspect=.85+hash(i,43,seed)*.35;
    skerry.shape(parts?.reef??peb,0x596a76,x,.14,z,aspect,h,aspect*.87,.43,-.50+i*.13,-.31,.27);
    skerry.shape(sharp,0xa3a694,x-.12,h*.68+.21,z-.14,aspect*.64,.21,aspect*.67,.15,.4,-.23,.16);
    skerry.shape(peb,0xcfcebb,x-.44,.035,z+.21,aspect*.84,.074,aspect*.62,0,sway,.01,.16);
  }
  const homeStone=sculpt(stone);
  out.add(homeStone,sculpt(skerry));

  const quay=new T.Group(), timber=new Clay(), hull=new Clay();
  const quayL=quayLayout(rack,(x,z)=>heightAt(seed,x,z));
  quay.position.set(...quayL.origin);quay.rotation.y=quayL.yaw;
  const boardTint={DeckA:0x875e45,DeckB:0xa27855,DeckC:0xb68b60,DeckD:0x936b52};
  for(const p of quayL.boards)timber.shape(parts?.plank??cube,boardTint[p.part],...p.at,...p.scale,...p.rotation);
  for(const p of quayL.piles)timber.beam(v3(...p.from),v3(...p.to),p.radius,0x68513e);
  for(const p of quayL.heads)timber.shape(post,0xb59669,...p.at,...p.scale);
  for(const p of quayL.wreck)hull.shape(parts?.wreck??cube,p.part==='BorderB'?0x655b46:0x887252,...p.at,...p.scale,...p.rotation);
  for(const p of quayL.ribs)hull.beam(v3(...p.from),v3(...p.to),p.radius,0x806950,cube);
  const quayWood=[sculpt(timber),sculpt(hull)] as const;
  quay.add(...quayWood);out.add(quay);
  const cloth=new T.Group(); cloth.position.set(-.03,2.66,1.37);quay.add(cloth);
  const sail=mesh(dock.sail);cloth.add(sail);
  const cargo=mesh(dock.cargo),winch=mesh(dock.winch);
  quay.add(winch,cargo);
  const rope=new T.Mesh(new T.BoxGeometry(.035,.035,1),new T.MeshStandardMaterial({color:0xbba17d,roughness:1}));quay.add(rope);
  return {out,homeRoof,homeStone,cloth,sail,cargo,winch,rope,quay,quayL,quayWood,quayFinished:false,ruinStones,stamps};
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
      grasses.setMatrixAt(ind,placeMatrix(x,h,z,a,.62+hash(i,914,seed)*.88));
      grasses.setColorAt(ind,ink(accents[i%accents.length]));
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
type NodeShape={ x:number; z:number; y:number; scale:number; angle:number; id:string; decor:boolean };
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
function syncSlots(camera:T.OrthographicCamera,slots:Slot[], s:State, p:Point, a:number, pitch:number, dt:number, spatialOnly:boolean, action:ActionPose){
  const nodes=new Map(s.nodes.map(n=>[n.id,n.left]));
  const sn=Math.sin(a), cs=Math.cos(a), slope=Math.sin(pitch), up=Math.cos(pitch);
  const h=worldHeight(s.seed,p.x,p.z);
  const reveal=1-Math.exp(-dt*10), conceal=1-Math.exp(-dt*18);
  // Les indices GPU changent avec le cadrage. La transparence reste liée au pin.
  const projected=new T.Vector3();
  for(const {shapes,alive,spent,crown,cutMark,coverage,opacity,tints} of slots){
    let live=0,stumps=0,marks=0;
    for(let i=0;i<shapes.length;i++){
      const n=shapes[i], active=action?.node===n.id;
      // Preserve the last resource until the hand or blade makes contact.
      const taken=!n.decor&&!(nodes.get(n.id)!>0)&&!(active&&action.t<.51);
      if(taken&&!spent)continue;
      const tree=crown&&!taken;
      projected.set(n.x,n.y+(tree?3:.45)*n.scale,n.z).applyMatrix4(camera.matrixWorldInverse);
      const margin=(tree?4.3:1.8)*n.scale;
      if(Math.abs(projected.x)>camera.right+margin||Math.abs(projected.y)>camera.top+margin)continue;
      const matrix=placeMatrix(n.x,n.y,n.z,n.angle,n.scale);
      if(active&&!spatialOnly&&tree&&action.kind==='chop'&&action.t>.51){
        const recoil=(action.t-.51)/.49;
        matrix.multiply(tmpTilt.makeRotationX(.075*Math.sin(recoil*PI*3)*(1-recoil)));
      }
      if(taken){
        spent!.setMatrixAt(stumps++,matrix);
        continue;
      }
      if(cutMark&&!n.decor)cutMark.setMatrixAt(marks++,matrix);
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

export function makeRenderer(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping; renderer.toneMappingExposure=1.07;
  const stage=new T.Scene(), sky=color(0xa6b8ad), fog=new T.Fog(0x9caea6,65,136);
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
  stage.add(sun,fill,lantern);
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
  let gouletOuvrages:ReturnType<typeof makeGouletOuvrages>|undefined;
  let groundState:State|undefined;
  let cableRig:ReturnType<typeof makeCableRig>|undefined;
  let cableBasketAsset:Awaited<ReturnType<typeof makeCableBasket>>|undefined;
  let basketAttempted=false,basketLoading=false;
  canvas.dataset.bacCable='aucun';
  canvas.dataset.bacPierres='0';
  canvas.dataset.bacVisible='non';
  function preloadCableBasket(retry=false){
    if(dead||cableBasketAsset||basketLoading||(basketAttempted&&!retry))return;
    basketAttempted=basketLoading=true;
    void import('./bac-cable-blender.ts').then(async({makeCableBasket})=>{
      const asset=await makeCableBasket(new URL('./assets/bac-cable.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      cableBasketAsset=asset;
    }).catch(()=>{/* Le bac de Rivage et le secours initial restent indépendants. */})
      .finally(()=>{basketLoading=false;});
  }
  function basketStatus(mode:string,count='0',visible='non'){
    if(canvas.dataset.bacCable!==mode)canvas.dataset.bacCable=mode;
    if(canvas.dataset.bacPierres!==count)canvas.dataset.bacPierres=count;
    if(canvas.dataset.bacVisible!==visible)canvas.dataset.bacVisible=visible;
  }
  let cableStationAsset:Awaited<ReturnType<typeof makeCableStations>>|undefined;
  let stationLoadAttempted=false,stationLoading=false;
  canvas.dataset.stationsCable='secours';
  function preloadCableStations(retry=false){
    if(dead||cableStationAsset||stationLoading||(stationLoadAttempted&&!retry))return;
    stationLoadAttempted=stationLoading=true;
    void import('./stations-blender.ts').then(async({makeCableStations})=>{
      const asset=await makeCableStations(new URL('./assets/stations-cable.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      cableStationAsset=asset;
    }).catch(()=>{/* Stations de secours ; le câble et les commandes demeurent utilisables. */})
      .finally(()=>{stationLoading=false;});
  }

  let pier: T.Mesh|undefined;
  let pierAsset:Awaited<ReturnType<typeof makePier>>|undefined;
  let buildPier:typeof pierGeometry|undefined;
  let pierAttempted=false,pierLoading=false;
  canvas.dataset.ponton='secours';
  function preloadPier(retry=false){
    if(dead||pierAsset||pierLoading||(pierAttempted&&!retry))return;
    pierAttempted=pierLoading=true;
    void import('./ponton-blender.ts').then(async({makePier,pierGeometry})=>{
      const asset=await makePier(new URL('./assets/ponton-goulet.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      pierAsset=asset;buildPier=pierGeometry;
    }).catch(()=>{/* Le ponton de secours et la navigation restent disponibles. */})
      .finally(()=>{pierLoading=false;});
  }
  function applyPier(s:State){
    if(!pier||!pierAsset||!buildPier||pier.material===pierAsset.model.PlankA.material)return;
    try{
      const dock=s.chart.docks.shoal,g=buildPier(pierAsset.model,dock);
      pier.geometry.dispose();pier.geometry=g;pier.material=pierAsset.model.PlankA.material;
      pier.position.set(dock.land.x,0,dock.land.z);
      canvas.dataset.ponton='blender';
    }catch(error){
      pierAsset.dispose();pierAsset=undefined;buildPier=undefined;
      console.warn('Ponton de secours conservé',error);
    }
  }
  let reserveAsset:Awaited<ReturnType<typeof makeReserveBasalte>>|undefined;
  let reserveAttempted=false,reserveLoading=false;
  canvas.dataset.reserveHauteModele='secours';
  function preloadReserve(retry=false){
    if(dead||reserveAsset||reserveLoading||(reserveAttempted&&!retry))return;
    reserveAttempted=reserveLoading=true;
    void import('./reserve-basalte-blender.ts').then(async({makeReserveBasalte})=>{
      const asset=await makeReserveBasalte(new URL('./assets/reserve-basalte.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      reserveAsset=asset;shared.add(asset.model.geometry);
    }).catch(()=>{/* Les pierres Blender du Rivage, puis le secours initial, restent utilisables. */})
      .finally(()=>{reserveLoading=false;});
  }
  function cleanCable(){if(cableRig){stage.remove(cableRig.root);cableRig.dispose();cableRig=undefined;canvas.dataset.stationsCable='secours';canvas.dataset.stationsMotion='repos';basketStatus('aucun');}}
  function cleanShoal(){
    if(shoalScene){
      stage.remove(shoalScene);disposeTree(shoalScene);
      const mats=new Set<T.Material>();
      shoalScene.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);});
      for(const m of mats)m.dispose();
      shoalScene=undefined;
    }
    citeScene=undefined;gouletOuvrages=undefined;delete canvas.dataset.citeCaisson;shoalDetail=null;
  }
  function cleanSeaScenery(){cleanCable();if(seaScenery){stage.remove(seaScenery);disposeTree(seaScenery);seaScenery=undefined;shoreFox=undefined;pier=undefined;canvas.dataset.ponton='secours';canvas.dataset.reserveHaute='masquee';canvas.dataset.reserveHauteModele='secours';}}
  function seaMarks(s:State){
    const c=new Clay(), glints=new Clay(), parts=loadedParts;
    const stone=s.chart.reef;
    for(let i=0;i<8;i++){
      const angle=i*TAU/8, dx=s.chart.forward.x*Math.cos(angle)*stone.alongRadius*.70+s.chart.side.x*Math.sin(angle)*stone.acrossRadius*.58;
      const dz=s.chart.forward.z*Math.cos(angle)*stone.alongRadius*.70+s.chart.side.z*Math.sin(angle)*stone.acrossRadius*.58;
      c.shape(parts?.reef??peb,i%3?0x515e69:0x626e76,stone.center.x+dx,.23+hash(i,8,s.seed)*.45,stone.center.z+dz,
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
    const dock=s.chart.docks.shoal,tow=v3(dock.berth.x,.18,dock.berth.z),landing=dock.land;
    const legacyPier=new Clay(),layout=pierLayout(dock);
    for(const l of layout.stringers)legacyPier.beam(v3(...l.from),v3(...l.to),.08,0x7d694b,cube);
    for(const l of layout.piles)legacyPier.beam(v3(...l.from),v3(...l.to),.12,0x735640,cube);
    for(const [i,b] of layout.boards.entries())
      legacyPier.shape(cube,i%3?0x9e7954:0xb69267,...b.at,...pierSizes[b.part],...boardTilt);
    pier=sculpt(legacyPier);
    const bearing=dock.departHeading,sn=Math.sin(bearing),cs=Math.cos(bearing);
    // The amber pair sits to seaward, within the real berth envelope. Leave a visible opening for the skiff.
    for(const sign of [-1,1]){
      // Stagger the pair slightly so it still reads as two posts from the default, nearly side-on camera.
      const seaward=1.53+sign*.56;
      const x=tow.x+sn*seaward+cs*1.29*sign,z=tow.z+cs*seaward-sn*1.29*sign;
      if(parts)c.shape(parts.lantern,0xffffff,x,0,z,1,1,1,0,bearing,0,0);
      else {
        c.shape(post,0x524a43,x,.08,z,.64,.50,.64,0,bearing,0);
        c.beam(v3(x,-.22,z),v3(x,2.01,z),.15,0x745744,cube);
        c.shape(cube,0x866447,x,1.73,z,.62,.54,.35,0,bearing,.13*sign);
        c.shape(peb,0x927c62,x,2.54,z,.40,.12,.34,.12,bearing,.13*sign);
      }
      glints.shape(cube,0xe4b972,x,2.23,z,.60,.52,.49,0,bearing,.13*sign,0)
        .shape(cube,0xc58b53,x,1.69,z,.66,.14,.40,0,bearing,.13*sign,0);
    }
    for(const [name,route] of Object.entries(s.chart.routes))for(const b of route){
      if(parts)c.shape(name==='chenal'?parts.fork:parts.diamond,0xffffff,b.x,0,b.z,1,1,1,0,0,0,0);
      else {
        c.shape(post,0x3e555a,b.x,.23,b.z,.79,.51,.79,.08,0,.07);
        c.beam(v3(b.x,.26,b.z),v3(b.x,1.7,b.z),.105,name==='chenal'?0x567c80:0x957052);
      }
      if(name==='chenal'){
        // Splayed crown readable as a fork from either direction. The large route keeps a single diamond.
        for(let i=0;i<3;i++){
          const a=.27+i*TAU/3,dx=Math.cos(a),dz=Math.sin(a);
          if(!parts)c.beam(v3(b.x+dx*.13,1.36,b.z+dz*.13),v3(b.x+dx*.77,2.53,b.z+dz*.77),.116,0x5c878a,cube);
          glints.beam(v3(b.x+dx*.44,1.92,b.z+dz*.44),v3(b.x+dx*.80,2.58,b.z+dz*.80),.135,0xa0d4c9,cube);
        }
      }else{
        if(!parts)c.shape(acorn,0xa48460,b.x,1.8,b.z,.48,.63,.48,0,.785,.02);
        glints.shape(acorn,0xd4ae7b,b.x,2.07,b.z,.30,.335,.30,0,.785,.02,0);
      }
    }
    seaScenery=new T.Group();seaScenery.add(mesh(c.geometry()),mesh(glints.geometry(),lampMat),pier);
    shoreFox=mesh(foliage.rocks);seaScenery.add(shoreFox);
    shoreFox.position.set(s.shoal.reserve.x,worldHeight(s.seed,s.shoal.reserve.x,s.shoal.reserve.z),s.shoal.reserve.z);
    stage.add(seaScenery);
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
        const site=aiguillesService(s.seed);
        const v=VEILLEMER_PASSAGE;
        gouletOuvrages=makeGouletOuvrages(s.seed);shoalScene.add(gouletOuvrages.group);
        const banc=new T.InstancedMesh(new T.IcosahedronGeometry(.28,0),new T.MeshStandardMaterial({color:0x76d0b1,emissive:0x1d665b}),9);
        banc.name='banc-veillemer';
        const fish=new T.Object3D();
        for(let i=0;i<9;i++){
          fish.position.set(-5.6+(i%3)*.65,.15,v.z+1.6+Math.floor(i/3)*.45);
          fish.scale.set(1.45,.38,.72);fish.rotation.y=.3*(i%3);fish.updateMatrix();banc.setMatrixAt(i,fish.matrix);
        }
        shoalScene.add(banc);
        const poles=new T.InstancedMesh(new T.CylinderGeometry(.13,.25,1.3,5),new T.MeshStandardMaterial({color:0x57704b}),3);
        const pole=new T.Object3D();
        for(const [i,[px,pz]] of [[DIGUE_MANIVELLE.x,DIGUE_MANIVELLE.z],[-15,33],[15,35]].entries()){
          pole.position.set(px,1.17,pz);pole.updateMatrix();poles.setMatrixAt(i,pole.matrix);
        }
        shoalScene.add(poles);
        const lever=new T.Mesh(new T.BoxGeometry(.4,1.4,.4),new T.MeshStandardMaterial({color:0xc38d49}));
        lever.position.set(site.lever.x,1.5,site.lever.z-1.0);shoalScene.add(lever);
        citeScene=makeCiteScene(s.seed);shoalScene.add(citeScene.root);
        const air=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffe6a3}),clochesVents.length*4);
        air.name='cloches-courants';air.frustumCulled=false;air.raycast=()=>{};shoalScene.add(air);

      }
      shoalScene.position.set(x,0,z);stage.add(shoalScene);shoalDetail=detail;
    }
    gouletOuvrages?.sync(s,loadedParts?.lantern);
    const banc=shoalScene?.getObjectByName('banc-veillemer');
    if(banc)banc.visible=!s.veillemerPassage&&!s.veillemerPonton;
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
    if(citeScene){const place=citeScene.sync(s,loadedParts?.lantern);if(canvas.dataset.citeCaisson!==place)canvas.dataset.citeCaisson=place;}
    if(!seaScenery)seaMarks(s);
    if(detail==='visite')preloadPier();
    applyPier(s);
    if(local&&s.shoal.reserve.left>0)preloadReserve();
    if(shoreFox){
      if(reserveAsset&&shoreFox.geometry!==reserveAsset.model.geometry){
        shoreFox.geometry=reserveAsset.model.geometry;
        shoreFox.material=reserveAsset.model.material;
        canvas.dataset.reserveHauteModele='blender';
      }
      shoreFox.visible=s.shoal.reserve.left>0&&detail==='visite';
    }
    const reserve=shoreFox?.visible?'visible':'masquee';
    if(canvas.dataset.reserveHaute!==reserve)canvas.dataset.reserveHaute=reserve;
    if(detail==='visite'){
      if(!cableRig){cableRig=makeCableRig(worldCableRoute(s),shoalModels.basket);stage.add(cableRig.root);}
      cableRig.root.visible=true;
      if(local)preloadCableBasket();
      if(cableBasketAsset)cableRig.setBasket(cableBasketAsset.model);
      preloadCableStations();
      if(cableStationAsset&&canvas.dataset.stationsCable!=='blender'){
        if(cableRig.setStations(cableStationAsset.model))canvas.dataset.stationsCable='blender';
        else{cableStationAsset.dispose();cableStationAsset=undefined;}
      }
      const c=s.cable,phase=c?.phase,braked=!!c&&(c.phase==='descente'||c.phase==='retour')&&c.braked;
      const pose=worldCablePose(s);
      const motion=cableRig.update(pose,phase,braked,reduced);
      basketStatus(cableBasketAsset?'blender':'secours',pose.visible?String(pose.load):'0',pose.visible?'oui':'non');
      if(canvas.dataset.stationsMotion!==motion)canvas.dataset.stationsMotion=motion;
    }else if(cableRig){
      cableRig.root.visible=false;basketStatus('aucun');
      if(canvas.dataset.stationsMotion!=='repos')canvas.dataset.stationsMotion='repos';
    }
    seaMat.uniforms.uShoalEnabled.value=1;
  }
  const entity=makePlayer(), beast=makeIntruder();stage.add(entity.model,beast.group);
  const playerShadow=mesh(disk,shadowMat), enemyShadow=mesh(disk,shadowMat), fireShadow=mesh(disk,shadowMat);
  playerShadow.scale.set(2.07,1,1.45);enemyShadow.scale.set(3.43,1,2.18);fireShadow.scale.set(2.82,1,2.52);
  stage.add(playerShadow,enemyShadow,fireShadow);
  const rain=rainMesh(), sparks=sparkMesh();stage.add(rain.obj,sparks.obj);
  const cutMark=new Clay().beam(v3(.08,.98,-.10),v3(.10,1.10,-.10),.49,0xeccd8b)
    .beam(v3(.10,1.20,-.11),v3(.105,1.28,-.11),.47,0xd3a96c).geometry();
  // Keep the GLB model contract separate from procedural harvest accents.
  const foliage={trunk:knot(),crown:leaf(),stump:stump(),logs:dryWood(),rocks:shalePile(),reeds:fibre(),berry:berry()};
  const [bed,mill,blade,crops,flax,berries,stack]=farmParts();
  const table=bench(),crateBase=crateSilhouette(),covers=roof(), fencing=wall(), base=hearth(), flame=flameMesh();
  const roofVeil=masonry.clone();roofVeil.transparent=true;roofVeil.opacity=.31;roofVeil.depthWrite=false;
  const dock=landmarkModels();
  const shoalModels={basalt:basaltSliver(),bent:bentTuft(),basket:basketGeometry()};
  const ground={grass:bladeTuft(),shingle:beachShard()};
  const shared=new Set([bed,mill,blade,crops,flax,berries,stack,table,crateBase,disk,...Object.values(shoalModels),...Object.values(dock),...Object.values(ground),...Object.values(foliage),...covers,fencing,base,flame]);
  const decking=new Clay();
  for(let i=0;i<8;i++)decking.shape(cube,i%2?0xa57a4e:0x977044,0,.065,-.651+i*.186,1.5,.095,.167);
  const deckGeo=decking.geometry();
  shared.add(deckGeo);
  const previewMat=ghostMat.clone(), signalMat=glintMat.clone();
  const preview=new T.Group();stage.add(preview);preview.visible=false;
  const ringGeo=new T.RingGeometry(.96,1.018,24,1);ringGeo.rotateX(-PI/2);
  const crossGeo=new T.RingGeometry(.83,.90,4,1);crossGeo.rotateX(-PI/2);
  const goodLine=mesh(ringGeo,signalMat),badLine=mesh(crossGeo,signalMat);
  goodLine.position.y=.075;badLine.position.y=.076;badLine.rotation.y=PI/4;
  const ghostMark=new T.Group();ghostMark.add(goodLine,badLine);preview.add(ghostMark);
  const ghosts:Record<Kind,T.Group>={caillebotis:new T.Group(),casier:new T.Group(),jardin:new T.Group(),scierie:new T.Group(),etabli:new T.Group(),feu:new T.Group(),mur:new T.Group(),porte:new T.Group(),toit:new T.Group()};
  ghosts.caillebotis.add(mesh(deckGeo,previewMat));
  const fireGhost=mesh(base,previewMat);
  ghosts.feu.add(fireGhost,mesh(flame,previewMat));
  const gardenGhost=mesh(bed,previewMat);
  const sawGhost=mesh(mill,previewMat),bladeGhost=mesh(blade,previewMat);
  bladeGhost.position.y=bladeHeight;
  ghosts.jardin.add(gardenGhost);ghosts.scierie.add(sawGhost,bladeGhost);
  ghosts.casier.add(mesh(crateBase,previewMat));
  ghosts.etabli.add(mesh(table,previewMat));
  const dp=new Clay(),dl=new Clay();
  dp.shape(cube,0x8f6e48,0,0,0,.265,1.8,.22);
  for(let i=0;i<8;i++)dl.shape(cube,i%2?0xa57a4e:0x977044,-.945+i*.27,0,0,.255,1.59,.15);
  for(const z of [-.09,.09])for(const y of [-.52,.52])dl.shape(cube,0x694e37,0,y,z,2.1,.10,.055);
  const doorPost=dp.geometry(),doorLeaf=dl.geometry();
  shared.add(doorPost);shared.add(doorLeaf);
  function doorParts(root:T.Group,material:T.Material){
    for(const x of [-1.25,1.25]){const p=mesh(doorPost,material);p.position.set(x,.9,.03);root.add(p);}
    const hinge=new T.Group();hinge.position.set(-1.11,0,.03);
    const leaf=mesh(doorLeaf,material);leaf.position.set(1.08,.88,0);hinge.add(leaf);root.add(hinge);return hinge;
  }
  doorParts(ghosts.porte,previewMat);
  const wallGhost=mesh(fencing,previewMat);ghosts.mur.add(wallGhost);
  const roofGhostFrame=mesh(covers[0],previewMat),roofGhostCloth=mesh(covers[1],previewMat);
  const previewClothMat=previewMat.clone();previewClothMat.side=T.DoubleSide;previewClothMat.forceSinglePass=true;
  ghosts.toit.add(roofGhostFrame,roofGhostCloth);
  for(const g of Object.values(ghosts)) {g.visible=false;g.renderOrder=5;preview.add(g);}
  const structures=new Map<string,{b:State['buildings'][number],root:T.Group,crate?:T.Mesh,bench?:T.Mesh,garden?:T.Mesh,saw?:T.Mesh,cutter?:T.Mesh,produce?:T.Mesh,fruit?:T.Mesh,roof?:T.Mesh,roofFrame?:T.Mesh,fire?:T.Mesh,hearth?:T.Mesh,wall?:T.Mesh,door?:T.Group}>();
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let land:T.Group|null=null, slots:Slot[]=[], landmarks:ReturnType<typeof sites> | undefined;
  let stateSeed=-1, liveSeed=-1, azimuth=0, angleTarget=0, zoomFactor=.84, zoomTarget=.84, viewWidth=-1,viewHeight=-1,pixel=-1;
  let elapsed=0,heading=0,init=false,hasFrame=false,dead=false,anchorWasBuild=false, pitchNow=.76;
  let fendGroundSeed=0,fendClock=0,fendWorld:State|undefined;
  const fendMotion={dt:0,ground:(x:number,z:number)=>heightAt(fendGroundSeed,x,z)};
  const fendDisplay=createHeroDisplay(beast.group,[beast.body,...beast.ankles]);
  let fend:Awaited<ReturnType<typeof import('./fend-sel-blender.ts')['makeBlenderFend']>>|undefined;
  let fendRequested=false;
  canvas.dataset.fendSel='secours';
  function preloadFend(){
    if(fendRequested)return;
    fendRequested=true;
    void fendDisplay.load(async()=>{
      const {makeBlenderFend}=await import('./fend-sel-blender.ts');
      const asset=new URL('./assets/fend-sel.glb',import.meta.url).href;
      const decoded=await makeBlenderFend(asset);
      if(dead){decoded.dispose();throw Error('Rendu fermé');}
      fend=decoded;
      return decoded.scene;
    });
  }
  let crateModel:Awaited<ReturnType<typeof makeCrate>>|undefined;
  let crateWanted=false,crateLoading=false,crateAttempted=false;
  canvas.dataset.casier='secours';
  function preloadCrate(retry=false){
    crateWanted=true;
    if(crateModel||crateLoading||dead||(crateAttempted&&!retry))return;
    crateAttempted=crateLoading=true;
    void import('./casier-blender.ts').then(async({makeCrate})=>{
      const asset=await makeCrate(new URL('./assets/casier.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      crateBase.dispose();crateBase.copy(asset.model.geometry);
      crateModel=asset;canvas.dataset.casier='blender';
    }).catch(()=>{/* Le casier reste utilisable avec la silhouette de secours. */})
      .finally(()=>{crateLoading=false;});
  }
  let benchModel:Awaited<ReturnType<typeof makeWorkbench>>|undefined;
  let benchWanted=false, benchLoading=false, benchAttempted=false;
  canvas.dataset.bench='secours';
  function preloadBench(retry=false){
    benchWanted=true;
    if(benchModel||benchLoading||dead||(benchAttempted&&!retry))return;
    benchAttempted=benchLoading=true;
    void import('./etabli-blender.ts').then(async ({makeWorkbench})=>{
      const asset=await makeWorkbench(new URL('./assets/etabli.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      table.dispose();table.copy(asset.model.geometry);
      benchModel=asset;canvas.dataset.bench='blender';
    }).catch(()=>{/* Le poste et les recettes restent disponibles sur le modèle de secours. */})
      .finally(()=>{benchLoading=false;});
  }
  let gardenModel:Awaited<ReturnType<typeof makeGarden>>|undefined;
  let gardenWanted=false,gardenLoading=false,gardenAttempted=false;
  canvas.dataset.potager='secours';
  function preloadGarden(retry=false){
    gardenWanted=true;
    if(gardenModel||gardenLoading||dead||(gardenAttempted&&!retry))return;
    gardenAttempted=gardenLoading=true;
    void import('./potager-blender.ts').then(async({makeGarden})=>{
      const asset=await makeGarden(new URL('./assets/potager.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      gardenModel=asset;
      gardenGhost.geometry=asset.model.bed.geometry;
      for(const part of Object.values(asset.model))shared.add(part.geometry);
      canvas.dataset.potager='blender';
    }).catch(()=>{/* Le bac de secours et la production restent utilisables. */})
      .finally(()=>{gardenLoading=false;});
  }
  let sawmillModel:Awaited<ReturnType<typeof makeSawmill>>|undefined;
  let sawmillWanted=false,sawmillLoading=false,sawmillAttempted=false;
  canvas.dataset.scierie='secours';
  function preloadSawmill(retry=false){
    sawmillWanted=true;
    if(sawmillModel||sawmillLoading||dead||(sawmillAttempted&&!retry))return;
    sawmillAttempted=sawmillLoading=true;
    void import('./scierie-blender.ts').then(async({makeSawmill})=>{
      const asset=await makeSawmill(new URL('./assets/scierie.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      sawmillModel=asset;
      sawGhost.geometry=asset.model.base.geometry;bladeGhost.geometry=asset.model.blade.geometry;
      for(const part of Object.values(asset.model))shared.add(part.geometry);
      canvas.dataset.scierie='blender';
    }).catch(()=>{/* Le débit reste utilisable avec la scierie de secours. */})
      .finally(()=>{sawmillLoading=false;});
  }
  let vestigesAsset:Awaited<ReturnType<typeof makeVestiges>>|undefined;
  let vestigesLoading=false,vestigesAttempted=false;
  canvas.dataset.vestiges='aucun';
  function preloadVestiges(retry=false){
    if(vestigesAsset||vestigesLoading||dead||(vestigesAttempted&&!retry))return;
    vestigesAttempted=vestigesLoading=true;
    void import('./vestiges-blender.ts').then(async({makeVestiges})=>{
      const asset=await makeVestiges(new URL('./assets/vestiges-rivage.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      vestigesAsset=asset;
    }).catch(()=>{/* Les pierres existantes et la stèle restent jouables. */})
      .finally(()=>{vestigesLoading=false;});
  }
  function syncVestiges(s:State){
    const near=s.region==='home'&&!atSea(s)&&dist(s.player,s.ruins)<20;
    if(near)preloadVestiges();
    const model=vestigesAsset?.model;
    if(near&&model&&landmarks&&landmarks.ruinStones.material!==model.material){
      const shape=mergeVestiges(model,landmarks.stamps);
      landmarks.ruinStones.geometry.dispose();
      landmarks.ruinStones.geometry=shape;
      landmarks.ruinStones.material=model.material;
    }
    const mode=near?(model?'blender':'secours'):'aucun';
    if(canvas.dataset.vestiges!==mode)canvas.dataset.vestiges=mode;
  }
  let refugeModel:Awaited<ReturnType<typeof makeRockRefuge>>|undefined;
  let refugeAttempted=false,refugeLoading=false;
  canvas.dataset.refugeRoche='secours';
  function preloadRefuge(retry=false){
    if(dead||refugeModel||refugeLoading||(refugeAttempted&&!retry))return;
    refugeAttempted=refugeLoading=true;
    void import('./refuge-blender.ts').then(async({makeRockRefuge})=>{
      const asset=await makeRockRefuge(new URL('./assets/refuge-roche.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      refugeModel=asset;
      shared.add(asset.model.body.geometry);shared.add(asset.model.roof.geometry);
    }).catch(()=>{/* Le refuge d'origine reste visible ; sa protection est indépendante du modèle. */})
      .finally(()=>{refugeLoading=false;});
  }
  let hearthModel:Awaited<ReturnType<typeof makeHearth>>|undefined;
  let hearthWanted=false,hearthLoading=false,hearthAttempted=false;
  canvas.dataset.foyer='secours';
  canvas.dataset.foyerPreview='aucun';
  canvas.dataset.foyerFlamme='aucune';
  function preloadHearth(retry=false){
    hearthWanted=true;
    if(dead||hearthModel||hearthLoading||(hearthAttempted&&!retry))return;
    hearthAttempted=hearthLoading=true;
    void import('./foyer-blender.ts').then(async({makeHearth})=>{
      const asset=await makeHearth(new URL('./assets/foyer.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      hearthModel=asset;shared.add(asset.base.geometry);
      // Seule la base est concernée : l'aperçu garde son matériau de pose.
      fireGhost.geometry=asset.base.geometry;
      canvas.dataset.foyer='blender';
    }).catch(()=>{/* Le foyer, la chaleur et le signal restent indépendants de son atlas. */})
      .finally(()=>{hearthLoading=false;});
  }
  let shelterModel:Awaited<ReturnType<typeof makeShelter>>|undefined;
  let shelterLoading=false,shelterAttempted=false;
  canvas.dataset.toit='secours';
  canvas.dataset.toitPreview='aucun';
  function preloadShelter(retry=false){
    if(dead||shelterModel||shelterLoading||(shelterAttempted&&!retry))return;
    shelterAttempted=shelterLoading=true;
    void import('./toit-blender.ts').then(async({makeShelter})=>{
      const asset=await makeShelter(new URL('./assets/abri.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      shelterModel=asset;
      shared.add(asset.parts.Frame.geometry);shared.add(asset.parts.Cloth.geometry);
      roofGhostFrame.geometry=asset.parts.Frame.geometry;roofGhostCloth.geometry=asset.parts.Cloth.geometry;
      roofGhostCloth.material=previewClothMat;
      canvas.dataset.toit='blender';
    }).catch(()=>{/* Les toits Rivage restent disponibles et la protection ne dépend pas du GLB. */})
      .finally(()=>{shelterLoading=false;});
  }
  let recoveredModel:Awaited<ReturnType<typeof makeShelter>>|undefined;
  let recoveredLoading=false,recoveredAttempted=false;
  canvas.dataset.voileRefuge='aucun';
  function preloadRecovered(retry=false){
    if(dead||recoveredModel||recoveredLoading||(recoveredAttempted&&!retry))return;
    recoveredAttempted=recoveredLoading=true;
    void import('./toit-blender.ts').then(async({makeShelter})=>{
      const asset=await makeShelter(new URL('./assets/voile-refuge.glb',import.meta.url).href,true);
      if(dead){asset.dispose();return;}
      recoveredModel=asset;
      shared.add(asset.parts.Frame.geometry);shared.add(asset.parts.Cloth.geometry);
    }).catch(()=>{/* Le premier toit Rivage continue à signaler le véritable couvert. */})
      .finally(()=>{recoveredLoading=false;});
  }
  let winchModel:Awaited<ReturnType<typeof makeWinch>>|undefined;
  let winchAttempted=false,winchLoading=false;
  canvas.dataset.treuilRivage='secours';
  function preloadWinch(retry=false){
    if(dead||winchModel||winchLoading||(winchAttempted&&!retry))return;
    winchAttempted=winchLoading=true;
    void import('./treuil-rivage-blender.ts').then(async({makeWinch})=>{
      const asset=await makeWinch(new URL('./assets/treuil-rivage.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      winchModel=asset;
      for(const part of Object.values(asset.parts))shared.add(part.geometry);
    }).catch(()=>{/* Le treuil, la toile et la caisse Rivage restent affichés. */})
      .finally(()=>{winchLoading=false;});
  }
  let wallModel:Awaited<ReturnType<typeof makeWall>>|undefined;
  let wallWanted=false,wallLoading=false,wallAttempted=false;
  canvas.dataset.mur='secours';
  canvas.dataset.murPreview='aucun';
  function preloadWall(retry=false){
    wallWanted=true;
    if(dead||wallModel||wallLoading||(wallAttempted&&!retry))return;
    wallAttempted=wallLoading=true;
    void import('./mur-blender.ts').then(async({makeWall})=>{
      const asset=await makeWall(new URL('./assets/mur.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      wallModel=asset;shared.add(asset.panel.geometry);
      wallGhost.geometry=asset.panel.geometry;
      canvas.dataset.mur='blender';
    }).catch(()=>{/* Le mur Rivage, ou à défaut le mur initial, reste en service. */})
      .finally(()=>{wallLoading=false;});
  }
  let quayModel:Awaited<ReturnType<typeof makeQuay>>|undefined;
  let quayAttempted=false,quayLoading=false;
  canvas.dataset.quaiRivage='secours';
  function preloadQuay(retry=false){
    if(dead||quayModel||quayLoading||(quayAttempted&&!retry))return;
    quayAttempted=quayLoading=true;
    void import('./quai-rivage-blender.ts').then(async({makeQuay})=>{
      const asset=await makeQuay(new URL('./assets/quai-rivage.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      quayModel=asset;
    }).catch(()=>{/* Le treuil, la caisse et le canot restent utilisables. */})
      .finally(()=>{quayLoading=false;});
  }
  function syncQuay(){
    if(!quayAttempted)preloadQuay();
    if(!landmarks||!quayModel||landmarks.quayFinished)return;
    const textured=buildQuay(quayModel.model,landmarks.quayL);
    landmarks.quay.remove(...landmarks.quayWood);
    for(const old of landmarks.quayWood)old.geometry.dispose();
    landmarks.quay.add(...textured);
    landmarks.quayFinished=true;
    canvas.dataset.quaiRivage='blender';
  }
  let resourceAsset:Awaited<ReturnType<typeof makeRivageResources>>|undefined;
  let resourceAttempted=false,resourceLoading=false;
  canvas.dataset.ressources='secours';canvas.dataset.reserveHaute='masquee';
  function preloadResources(retry=false){
    if(dead||resourceAsset||resourceLoading||(resourceAttempted&&!retry))return;
    resourceAttempted=resourceLoading=true;
    void import('./ressources-rivage-blender.ts').then(async({makeRivageResources})=>{
      const asset=await makeRivageResources(new URL('./assets/ressources-rivage.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      resourceAsset=asset;
      for(const part of Object.values(asset.model.parts))shared.add(part.geometry);
    }).catch(()=>{/* Le Rivage aux pigments ou les formes procédurales restent jouables. */})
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
    if(!reserveAsset&&shoreFox&&shoreFox.material!==model.material){
      shoreFox.geometry=model.parts.rocks.geometry;
      shoreFox.material=model.material;
    }
    if(canvas.dataset.ressources!=='blender')canvas.dataset.ressources='blender';
  }
  let canotModel:Awaited<ReturnType<typeof makeCanot>>|undefined;
  let canotAttempted=false,canotLoading=false;
  canvas.dataset.canot='secours';
  function preloadCanot(retry=false){
    if(dead||canotModel||canotLoading||(canotAttempted&&!retry))return;
    canotAttempted=canotLoading=true;
    void import('./canot-blender.ts').then(async({makeCanot})=>{
      const asset=await makeCanot(new URL('./assets/canot.glb',import.meta.url).href);
      if(dead){asset.dispose();return;}
      canotModel=asset;
      // Le Rivage peut encore arriver en parallèle : garder ses géométries cibles
      // d'origine, et ne jamais remplacer les trois objets animés auxquels s'accrochent les mains.
      for(const k of ['hull','port','starboard'] as const){
        const target=canotMeshes[k],part=asset.parts[k];
        shared.add(target.geometry);shared.add(part.geometry);
        target.geometry=part.geometry;target.material=part.material;
      }
      canvas.dataset.canot='blender';
    }).catch(()=>{/* Le canot Rivage, ou à défaut le canot initial, reste pilotable. */})
      .finally(()=>{canotLoading=false;});
  }
  canvas.dataset.rivage='secours';
  const parts=sceneryParts();
  let loadedParts:typeof parts|undefined,refreshSites=false;
  const models={...parts,...foliage,...ground,...dock,...shoalModels,
    frame:covers[0],canvas:covers[1],wall:fencing,hearth:base,flame,
    hull:skiff.rooflessHull.geometry,port:skiff.oars[0].geometry,starboard:skiff.oars[1].geometry};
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
      refreshSites=!!land;
      titleFrame='';
      canvas.dataset.rivage='blender';
    }catch(error){console.warn('Décor procédural conservé',error);}
    finally{loadingRivage=false;}
  }
  const heroDisplay=createHeroDisplay(entity.model,[entity.limbs,entity.upper]);
  let hero:Awaited<ReturnType<typeof makeBlenderHero>>|undefined;
  canvas.dataset.hero='secours';
  function retryModels(){
    void loadDecor();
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
    hero?.retryPic();
    hero?.retryCape();
    if(crateWanted)preloadCrate(true);
    if(benchWanted)preloadBench(true);
    if(gardenWanted)preloadGarden(true);
    if(sawmillWanted)preloadSawmill(true);
    if(canvas.dataset.vestiges==='secours')preloadVestiges(true);
    if(pierAttempted)preloadPier(true);
    if(reserveAttempted)preloadReserve(true);
    if(stationLoadAttempted)preloadCableStations(true);
    if(basketAttempted)preloadCableBasket(true);
    void heroDisplay.load(async()=>{
      const {makeBlenderHero}=await import('./heros-blender.ts');
      const asset=new URL('./assets/naufrage.glb',import.meta.url).href;
      hero=await makeBlenderHero(asset,(x,z)=>massifRender?massifRender.height(x,z):dentRender?dentRender.height(x,z):worldHeight(liveSeed,x,z),entity.axe);
      if(dead){disposeTree(hero.scene);throw new Error('Rendu fermé');}
      return hero.scene;
    });
  }
  retryModels();
  const focus=v3(0,0,0), face=v3(0,0,0), cast=new T.Raycaster(), cursor=new T.Vector2();
  const sailRay=new T.Raycaster(undefined,undefined,0,6);
  const sailSight=v3(0,0,0),sailRayStart=v3(0,0,0),sailHits:T.Intersection[]=[];
  let sailVeil:{source:T.Material;material:T.Material}|undefined;
  let ghost:{kind:Kind,p:Point,a:number,valid:boolean}|null=null;
  const day=ink(0xa8bbaf), evening=ink(0xb7a7a5), blue=ink(0x384766), wet=ink(0x71899a);
  const lightDay=ink(0xffe9c6), lightEvening=ink(0xffb477), lightRain=ink(0xbdcddd), lightNight=ink(0xa6bce5);
  const skyDay=ink(0xe4e9dc), skyNight=ink(0xa0b2d8), skyWet=ink(0xc0c8ce);
  const fillGroundDay=ink(0x899282),fillGroundNight=ink(0x616d83);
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
    if(land){stage.remove(land);disposeTree(land);landmarks?.rope.material.dispose();}
    cleanShoal();cleanSeaScenery();
    for(const b of structures.values())stage.remove(b.root);
    structures.clear();
    const paths=pathways(s);
    land=new T.Group();
    const terrain=coastline(s,paths);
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
      land.add(n.alive);
      if(n.spent)land.add(n.spent);
      if(n.cutMark)land.add(n.cutMark);
      if(n.crown){n.alive.layers.enable(titleLayer);n.crown.layers.enable(titleLayer);land.add(n.crown);}
    }
    landmarks=sites(s,dock,loadedParts);land.add(landmarks.out);refreshSites=false;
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
  function fit(spread:number,alpineCamp=false,alpinePrepare=false){
    if(!sizeCanvas())return false;
    const a=viewWidth/viewHeight;
    const y=clamp(23.9+(1-a)*7.4,20.7,28.7)*spread*.5;
    // On a portrait screen the build sheet occupies the zone below the player.
    // Reframe with the same projection used for picking; ease with the build pitch.
    const buildLift=viewWidth<590&&viewHeight>viewWidth?(alpineCamp?.32:alpinePrepare?(viewHeight<520?.26:.12):clamp((pitchNow-.785)/(.96-.785),0,1)*.29)*y:0;
    lens.left=-y*a;lens.right=y*a;lens.top=y-buildLift;lens.bottom=-y-buildLift;lens.updateProjectionMatrix();
    return true;
  }
  function syncSky(t:number, night:number, rainLevel:number, dusk:number){
    sky.copy(day).lerp(evening,dusk*.69).lerp(wet,rainLevel*.48).lerp(blue,night*.78);
    fog.color.copy(sky);fog.near=67-night*3-rainLevel*4;fog.far=142-night*18-rainLevel*25;
    sun.color.copy(lightDay).lerp(lightEvening,dusk*.77).lerp(lightRain,rainLevel*.59).lerp(lightNight,night*.96);
    sun.intensity=2.16-dusk*.18-rainLevel*.68-night*.88;
    sun.position.set(-25-night*11,35-dusk*17+night*9,37-night*59);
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
      landmarks.homeRoof.geometry=roof.geometry;
      landmarks.homeRoof.material=roof.material;
    }
    landmarks.homeRoof.visible=naturalLedgeVisible(distance);
    const refuge=refugeModel?'blender':'secours',ledge=landmarks.homeRoof.visible?'visible':'masque';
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
    const treuil=parts?'blender':'secours';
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
  function syncBuildings(s:State, wind:number){
    const active=new Set<string>();let bladeMoving=false,best=1e9, hot:State['buildings'][number]|undefined;
    let hasHearth=false,burningHearth=false;
    const chosen=firstChoiceShelterId(s);
    let roofsBlender=0,roofsRivage=0,chosenRoof=false,nearRoof='aucun';
    for(const b of s.buildings){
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
        if(b.kind==='casier'){o.crate=mesh(crateBase,crateModel?.model.material);root.add(o.crate);preloadCrate();}
        if(b.kind==='etabli'){o.bench=mesh(table,benchModel?.model.material);root.add(o.bench);preloadBench();}
        if(b.kind==='caillebotis')root.add(mesh(deckGeo,masonry));
        if(b.kind==='porte')o.door=doorParts(root,masonry);
        if(b.kind==='mur'){
          o.wall=mesh(wallModel?.panel.geometry??fencing,wallModel?.panel.material??masonry);
          root.add(o.wall);preloadWall();
        }
        if(b.kind==='toit'){
          o.roofFrame=mesh(covers[0]);o.roof=mesh(covers[1]);root.add(o.roofFrame,o.roof);
        }
        if(b.kind==='feu'){
          o.fire=mesh(flame,lampMat);
          o.hearth=mesh(hearthModel?.base.geometry??base,hearthModel?.base.material??masonry);
          root.add(o.hearth,o.fire);preloadHearth();
        }
      }
      if(o.crate&&crateModel&&o.crate.material!==crateModel.model.material)o.crate.material=crateModel.model.material;
      if(o.bench&&benchModel&&o.bench.material!==benchModel.model.material)o.bench.material=benchModel.model.material;
      if(o.produce){
        const batch=production(b,s.t);
        o.produce.visible=!!batch;
        o.produce.scale.y=.12+.88*(batch?.progress??0);
        if(o.garden&&o.fruit){
          const growingFlax=batch?.recipe.job==='lin',model=gardenModel?.model;
          const plant=growingFlax?model?.flax:model?.berries;
          o.garden.geometry=model?.bed.geometry??bed;
          o.garden.material=model?.bed.material??masonry;
          o.produce.geometry=plant?.geometry??(growingFlax?flax:crops);
          o.produce.material=plant?.material??masonry;
          o.fruit.geometry=model?.ripe.geometry??berries;
          o.fruit.material=model?.ripe.material??masonry;
          o.fruit.visible=batch?.recipe.job==='fruit'&&batch.remaining===0;
        }
        if(o.saw&&o.cutter){
          const {model,stackFloor}=sawmillModel??{};
          o.saw.geometry=model?.base.geometry??mill;
          o.saw.material=model?.base.material??masonry;
          o.cutter.geometry=model?.blade.geometry??blade;
          o.cutter.material=model?.blade.material??masonry;
          const pose=sawPose(batch?.recipe.job==='sciage'&&b.batch?{start:b.batch.start,remaining:batch.remaining}:undefined,s.t,reduced);
          o.cutter.rotation.z=pose.angle;
          bladeMoving ||= pose.moving;
          o.produce.geometry=model?.stack.geometry??stack;
          o.produce.material=model?.stack.material??masonry;
          o.produce.position.y=sawStockY(stackFloor??0,o.produce.scale.y);
        }
      }
      o.b=b;
      const y=constructionGround(s,b.x,b.z);
      if(o.door)o.door.rotation.y=b.doorOpen?Math.PI/2:0;
      o.root.position.set(b.x,y,b.z);o.root.rotation.y=b.kind==='mur'||b.kind==='porte'?-b.a:b.a;
      if(o.roof&&o.roofFrame){
        const original=b.id===chosen;
        if(!original&&!shelterAttempted)preloadShelter();
        if(original&&s.region==='home'&&dist(s.player,b)<38&&!recoveredAttempted)preloadRecovered();
        const used=original?recoveredModel:shelterModel;
        if(original){chosenRoof=true;roofsRivage++;}
        else if(used)roofsBlender++;
        else roofsRivage++;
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
      if(o.wall&&wallModel&&o.wall.geometry!==wallModel.panel.geometry){
        o.wall.geometry=wallModel.panel.geometry;o.wall.material=wallModel.panel.material;
      }
      if(o.hearth&&hearthModel&&o.hearth.geometry!==hearthModel.base.geometry){
        o.hearth.geometry=hearthModel.base.geometry;o.hearth.material=hearthModel.base.material;
      }
      if(o.fire){
        hasHearth=true;
        const burns=hearthBurns(s,b);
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
    for(const [id,b] of structures)if(!active.has(id)){stage.remove(b.root);structures.delete(id);}
    const roofs=roofsBlender+'|'+roofsRivage,first=chosenRoof?'rivage':'aucun';
    if(canvas.dataset.toitRendus!==roofs)canvas.dataset.toitRendus=roofs;
    if(canvas.dataset.toitPremier!==first)canvas.dataset.toitPremier=first;
    const recovered=chosenRoof?(recoveredModel?'blender':'secours'):'aucun';
    if(canvas.dataset.voileRefuge!==recovered)canvas.dataset.voileRefuge=recovered;

    if(canvas.dataset.toitProche!==nearRoof)canvas.dataset.toitProche=nearRoof;
    const fireState=burningHearth?'allumee':hasHearth?'eteinte':'aucune';
    if(canvas.dataset.foyerFlamme!==fireState)canvas.dataset.foyerFlamme=fireState;
    const bladeState=bladeMoving?'active':'immobile';
    if(canvas.dataset.scierieLame!==bladeState)canvas.dataset.scierieLame=bladeState;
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
  function syncGhost(s:State){
    const g=ghost;preview.visible=!!g;
    if(g?.kind==='toit'&&!shelterAttempted)preloadShelter();
    const roofPreview=g?.kind==='toit'?(shelterModel?'blender':'secours'):'aucun';
    const roofPlacement=g?.kind==='toit'?(g.valid?'valide':'refuse'):'aucun';
    if(canvas.dataset.toitPreview!==roofPreview)canvas.dataset.toitPreview=roofPreview;
    if(canvas.dataset.toitPose!==roofPlacement)canvas.dataset.toitPose=roofPlacement;
    if(g?.kind==='mur')preloadWall();
    const wallPreview=g?.kind==='mur'?(wallModel?'blender':'secours'):'aucun';
    if(canvas.dataset.murPreview!==wallPreview)canvas.dataset.murPreview=wallPreview;
    if(g?.kind==='feu')preloadHearth();
    const firePreview=g?.kind==='feu'?(hearthModel?'blender':'secours'):'aucun';
    if(canvas.dataset.foyerPreview!==firePreview)canvas.dataset.foyerPreview=firePreview;
    if(g?.kind==='casier')preloadCrate();
    const cratePreview=g?.kind==='casier'?(crateModel?'blender':'secours'):'aucun';
    if(canvas.dataset.casierPreview!==cratePreview)canvas.dataset.casierPreview=cratePreview;
    if(g?.kind==='etabli')preloadBench();
    const benchPreview=g?.kind==='etabli'?(benchModel?'blender':'secours'):'aucun';
    if(canvas.dataset.benchPreview!==benchPreview)canvas.dataset.benchPreview=benchPreview;
    if(g?.kind==='jardin')preloadGarden();
    const gardenPreview=g?.kind==='jardin'?(gardenModel?'blender':'secours'):'aucun';
    if(canvas.dataset.potagerPreview!==gardenPreview)canvas.dataset.potagerPreview=gardenPreview;
    if(g?.kind==='scierie')preloadSawmill();
    const sawPreview=g?.kind==='scierie'?(sawmillModel?'blender':'secours'):'aucun';
    if(canvas.dataset.scieriePreview!==sawPreview)canvas.dataset.scieriePreview=sawPreview;
    if(!g)return;
    const {x,z}=g.p;
    preview.position.set(x,Math.max(.06,constructionGround(s,x,z))+.028,z);preview.rotation.y=g.kind==='mur'||g.kind==='porte'?-g.a:g.a;
    previewMat.color.setHex(g.valid?0x58d9a8:0xe37c6c);previewClothMat.color.copy(previewMat.color);signalMat.color.setHex(g.valid?0xa2f9cf:0xffa08b);
    goodLine.visible=g.valid;badLine.visible=!g.valid;
    ghostMark.scale.set((g.kind==='mur'||g.kind==='porte')?1.48:g.kind==='toit'?1.81:.86,1,(g.kind==='mur'||g.kind==='porte')?.53:g.kind==='toit'?1.34:.86);
    for(const k of Object.keys(ghosts) as Kind[])ghosts[k].visible=k===g.kind;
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
  let patelleRoot:T.Group|undefined,patelleTilt:T.Group|undefined,patelleFallback:T.Mesh|undefined;
  let patelle:Awaited<ReturnType<typeof makePatelleBlender>>|undefined;
  let patelleRequested=false;
  const creteRockMat=new T.MeshStandardMaterial({color:0x9a9682,roughness:.92});
  let relicMesh:T.Mesh|undefined,relicPlanted=false;
  let lisiere:T.Group|undefined,collerette:T.Group|undefined;
  function syncLisiere(s:State){
    const site=activeLisiere(s);
    if(lisiere)lisiere.visible=!!site;
    if(!site||dist(s.player,site)>30||(s.lisiere?.rest??0)>10){if(lisiere)lisiere.visible=false;return;}
    if(!lisiere){
      lisiere=new T.Group();collerette=new T.Group();
      const pelt=new T.MeshStandardMaterial({color:0x65443f,roughness:.83});
      const shell=new T.Mesh(new T.IcosahedronGeometry(.57,1),pelt);
      shell.position.y=.36;shell.scale.set(1.25,.64,.92);lisiere.add(shell);
      const amber=new T.MeshStandardMaterial({color:0xe9a455,emissive:0x562a0a,roughness:.78});
      const thorn=new T.ConeGeometry(.15,.55,4);
      for(let i=0;i<7;i++){
        const a=i/6*Math.PI-Math.PI/2,mesh=new T.Mesh(thorn,amber);
        mesh.position.set(Math.sin(a)*.5,.67,Math.cos(a)*.43);mesh.rotation.z=-Math.sin(a)*.36;
        collerette.add(mesh);
      }
      lisiere.add(collerette);stage.add(lisiere);
    }
    lisiere.visible=true;lisiere.position.set(site.x,heightAt(s.seed,site.x,site.z),site.z);
    lisiere.rotation.y=Math.atan2(s.player.x-site.x,s.player.z-site.z);
    collerette!.scale.y=s.lisiere?.warning ? 1 : .24;
  }
  function syncPatelle(s:State){
    const active=s.region==='shoal'&&s.shoalVisited&&!atSea(s);
    if(patelleRoot)patelleRoot.visible=active;
    if(relicMesh)relicMesh.visible=active;
    if(!active)return;
    const site=worldPatelleSite(s), phase=s.patelle?.phase??'calme';
    if(dist(s.player,site.relic)<15){
      preloadVestiges();
      if(!relicMesh){
        relicMesh=new T.Mesh(new T.IcosahedronGeometry(.47,0),creteRockMat);
        relicMesh.scale.set(1.7,.7,.52);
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
        relicPlanted=true;
      }
      relicMesh.position.set(site.relic.x,worldHeight(s.seed,site.relic.x,site.relic.z)+(relicPlanted?0:.18),site.relic.z);
    }else if(relicMesh)relicMesh.visible=false;
    if(!patelleRoot){
      patelleRoot=new T.Group();patelleTilt=new T.Group();patelleRoot.add(patelleTilt);
      patelleFallback=new T.Mesh(new T.IcosahedronGeometry(.94,1),new T.MeshStandardMaterial({color:0x54495e,roughness:.86}));
      patelleFallback.position.y=.36;patelleFallback.scale.set(1,.62,1.21);
      patelleTilt.add(patelleFallback);stage.add(patelleRoot);
      canvas.dataset.patelleModele='secours';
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
    if(!patelleRequested){
      patelleRequested=true;
      makePatelleBlender(new URL('./assets/patelle-de-veille.glb',import.meta.url).href).then(asset=>{
        if(dead){asset.dispose();return;}
        patelle=asset;patelleTilt!.add(asset.scene);
        patelleFallback!.visible=false;
        canvas.dataset.patelleModele='blender';
      }).catch(()=>{});
    }
    const remaining=s.patelle&&'remaining' in s.patelle?s.patelle.remaining:0;
    patelle?.pose(phase,remaining,reduced);
    if(!patelle){
      patelleFallback!.rotation.x=phase==='redressement'?-.35:0;
      patelleFallback!.position.y=phase==='redressement'?.52:phase==='vaincue'?.17:.36;
    }
    canvas.dataset.patellePhase=phase;
  }
  let carreletScene:ReturnType<typeof createCarreletScene>|undefined;
  function syncCarrelet(s:State, player:Point&{a:number}, dt:number){
    const near=s.shoalVisited&&Math.hypot(s.chart.centers.shoal.x-player.x,s.chart.centers.shoal.z-player.z)<65;
    const data=near?worldCarreletStatus(s):null;
    if(data&&!carreletScene){carreletScene=createCarreletScene();stage.add(carreletScene.root);}
    const status=carreletScene?.sync(data,p=>worldHeight(s.seed,p.x,p.z),player,dt,reduced,s.carrelet?.state.net?.elapsed??0);
    if(!status)return;
    const marks={carreletModele:status.model,contrepoidsPhase:status.phase,carreletFilet:status.filet,carreletBanc:status.banc};
    for(const [key,value] of Object.entries(marks))if(canvas.dataset[key]!==value)canvas.dataset[key]=value;
  }
  function animateActors(s:State, player:Point&{a:number}, y:number, dt:number,cloches?:Pick<NonNullable<ReturnType<typeof presentationCloches>>,'atSea'|'height'>,excursionZone='cloches'){
    const hit=s.hit??0, sailing=cloches?.atSea??atSea(s);
    const {phase,speed:travelSpeed}=walking(player,elapsed,sailing);
    const speed=travelSpeed*turnStride(heading,player.a);
    const motion=reduced?0:sat(speed*.22), beat=Math.sin(TAU*phase);
    const modern=heroDisplay.tick(hit<=0&&(sailing||travelSpeed<.25));
    const pelvisRise=modern?0:beat*beat*motion*.024;
    entity.model.position.set(player.x,y+.032+pelvisRise,player.z);
    const goal=action?.target;
    const turnTo=goal?Math.atan2(goal.x-player.x,goal.z-player.z)-heading:0;
    const facing=heading+Math.atan2(Math.sin(turnTo),Math.cos(turnTo))*(action?.face??0);
    entity.model.rotation.y=facing;
    // The seat stays on the same boat transform even when the hull is moving.
    const carryWeight=s.carrelet?.state.block.place==='held'&&!sailing;
    if(!cloches)syncCarrelet(s,{x:player.x,z:player.z,a:facing},dt);
    const axeMode=modern&&hero?hero.axeMode:s.axe?'secours':'none';
    if(canvas.dataset.axe!==axeMode)canvas.dataset.axe=axeMode;
    if(modern&&canvas.dataset.hero!=='blender')canvas.dataset.hero='blender';
    if(!modern){
      entity.upper.rotation.z=beat*.065*motion+(action?.roll??0);
      entity.upper.rotation.y=-Math.sin(TAU*(phase-.29))*.17*motion+(action?.twist??0);
      entity.upper.rotation.x=clamp(speed*.033,0,.23)*Number(!reduced)+(action?.lean??0);
      entity.mantle.rotation.x=.066+(reduced?0:Math.sin(elapsed*2.35)*.045)+motion*.18;
      entity.mantle.rotation.z=reduced?0:Math.cos(elapsed*1.66)*.044+beat*.035*motion;
      entity.axe.visible=!!s.axe&&!sailing&&!carryWeight&&(!action||action.showAxe);
      const gx=Math.cos(heading),gz=Math.sin(heading);
      for(let i=0;i<2;i++){
        const k=i?1:-1, t=(phase+i*.5)%1, swing=t>.58, edge=swing?(t-.58)/.42:t/.58;
        const turn=mix(swing?legSwing:-legSwing,swing?-legSwing:legSwing,fade(0,1,edge))*motion;
        const lift=swing?Math.sin(edge*PI)**2*.14*motion:0;
        const toeZ=-.78*Math.sin(turn)+.11*Math.cos(turn), toeX=.235*k;
        const surface=motion>0?clamp((cloches?cloches.height(player.x+toeX*gx+toeZ*gz,player.z-toeX*gz+toeZ*gx):worldHeight(s.seed,player.x+toeX*gx+toeZ*gz,player.z-toeX*gz+toeZ*gx))-y,-.11,.11):0;
        entity.boots[i].position.y=hipHeight+entity.soles[i](turn)+lift-pelvisRise+surface;
        entity.boots[i].rotation.x=turn;
        entity.arms[i].rotation.x=carryWeight?-1.28:-turn*(i===1&&s.axe ? .52 : .90)+((i===1?action?.right:action?.left)??0);
        entity.arms[i].rotation.z=k*(.015+motion*.025)+(i===1?action?.spread??0:0);
      }
    }
    playerShadow.visible=!sailing;
    if(sailing){
      entity.model.position.y=skiff.group.position.y+.10;
      entity.model.rotation.y=player.a;
      if(!modern){
        entity.upper.rotation.x=.24+skiff.stroke*.32;
        entity.boots.forEach(b=>b.rotation.x=-.58);
        entity.arms.forEach((a,i)=>{a.rotation.x=-.42-skiff.stroke*.31;a.rotation.z=(i===0?-1:1)*.52;});
      }
    }else if(cloches)playerShadow.position.set(player.x,y+.035,player.z);
    else alignToGround(s,player.x,player.z,playerShadow);
    if(modern&&hero)hero.update({x:player.x,y,z:player.z,heading:sailing?player.a:facing,zone:s.seed+'/'+(cloches?excursionZone:s.region),
      dt,speed,reduced,action,carryWeight,oars:skiff.oars,stroke:skiff.stroke,armed:!!s.axe,equippedPic:s.atelier?.pic,equippedCape:s.atelier?.cape,elapsed,seat:sailing?skiff.group:undefined});
    const capeMode=!s.atelier?.cape?'none':modern&&hero?.capeVisible?'blender':'secours';
    if(canvas.dataset.cape!==capeMode)canvas.dataset.cape=capeMode;
    const picMode=!s.atelier?.pic?'none':hero?.hasPic?'blender':'secours';
    const picVisible=modern&&hero?.picVisible?'oui':'non';
    if(canvas.dataset.pic!==picMode)canvas.dataset.pic=picMode;
    if(canvas.dataset.picVisible!==picVisible)canvas.dataset.picVisible=picVisible;
    const e=cloches?null:s.enemy;beast.group.visible=enemyShadow.visible=!!e&&e.hp>0;
    const modernFend=fendDisplay.tick(fendVisualMaySwap(e?.phase));
    if(modernFend&&canvas.dataset.fendSel!=='blender')canvas.dataset.fendSel='blender';
    if(!e||e.hp<=0){fendWorld=undefined;beast.warning.visible=false;return;}
    const pose=sampleFendSelPose(e.phase,elapsed,reduced);
    const hy=heightAt(s.seed,e.x,e.z);
    beast.group.position.set(e.x,hy+.026,e.z);beast.group.rotation.y=e.a;
    if(modernFend&&fend){
      const duration=e.phase==='alerte'?1.05:e.phase==='charge'?.67:0;
      const age=Math.max(0,duration-e.timer);
      fendGroundSeed=s.seed;
      if(fendWorld!==s){fend.update.reset();fendWorld=s;fendClock=s.t;}
      fendMotion.dt=clamp(s.t-fendClock,0,.075);fendClock=s.t;
      fend.update(e.phase,age,reduced,fendMotion);
    }else{
      beast.body.position.y=pose.height;
      beast.body.rotation.x=pose.pitch;
      beast.split.visible=pose.seam;beast.split.scale.z=pose.seamScale;
    }
    beast.warning.visible=pose.cue;
    beast.warning.position.y=(heightAt(s.seed,e.x+Math.sin(e.a)*2.12,e.z+Math.cos(e.a)*2.12)-hy)*.80;
    if(!modernFend)for(let i=0;i<2;i++){
      const k=i?1:-1;
      beast.halves[i].rotation.z=-k*pose.shellSpread;
      beast.ankles[i].rotation.z=k*pose.claws;
      beast.ankles[i].rotation.x=pose.steps*k;
    }
    alignToGround(s,e.x,e.z,enemyShadow);
  }
  function drawTitle(s:State,box:DOMRectReadOnly){
    setChalk([],()=>0,"title");setFerrures([],[],false,"title");
    clearMassif();clearDent();cleanCloches();delete canvas.dataset.foursModele;delete canvas.dataset.ferrureModele;
    if(dead||!sizeCanvas())return false;
    const canvasBox=canvas.getBoundingClientRect();
    const x=clamp(Math.round(box.left-canvasBox.left),0,viewWidth),y=clamp(Math.round(canvasBox.bottom-box.bottom),0,viewHeight);
    const w=Math.min(Math.round(box.width),viewWidth-x),h=Math.min(Math.round(box.height),viewHeight-y);
    if(w<2||h<2)return false;
    const next=[s.seed,x,y,w,h,viewWidth,viewHeight,pixel].join(':');
    if(next===titleFrame)return true;
    if(s.seed!==stateSeed)loadLand(s);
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
  let clochesRender:{seed:number;wind:'east'|'west';relief:T.Mesh;visual:ReturnType<typeof makeClochesVisual>;dock:T.Mesh;fours?:ReturnType<typeof makeFoursScene>}|undefined;
  function cleanCloches(){
    if(!clochesRender)return;
    for(const obj of [clochesRender.relief,clochesRender.dock]){
      obj.removeFromParent();obj.geometry.dispose();(obj.material as T.Material).dispose();
    }
    clochesRender.visual.dispose();clochesRender.fours?.dispose();clochesRender=undefined;
  }
  function drawCloches(s:State,v:NonNullable<ReturnType<typeof presentationCloches>>,dt:number,pose:MotionPose,chalkSource?:Point,forge?:{sites:ReturnType<typeof forgeSites>;view:FoursView}){
    if(dead)return;
    clearMassif();clearDent();
    if(stateSeed!==s.seed)loadLand(s);
    if(!canotAttempted)preloadCanot();
    if(clochesRender?.seed!==s.seed||clochesRender?.wind!==v.wind){
      cleanCloches();
      const visual=makeClochesVisual({fins:[{at:v.site.center,height:2.1,width:1.75,yaw:.3}],
        vents:[{at:{x:v.site.center.x-2,z:v.site.center.z+1},bearing:v.wind==='east'?Math.PI/2:-Math.PI/2}],ground:v.height},'near');
      const relief=makeClochesRelief(v.site.center,v.height,'near',chalkSource);
      const berth=v.site.dock.berth,land=v.site.dock.land;
      const dock=new T.Mesh(new T.BoxGeometry(1.9,.2,land.z-berth.z),new T.MeshStandardMaterial({color:0x73583f}));
      dock.position.set(berth.x,.46,(berth.z+land.z)*.5);
      stage.add(relief,visual.group,dock);
      const fours=forge?makeFoursScene(v.height,forge.sites):undefined;if(fours)stage.add(fours.group);
      clochesRender={seed:s.seed,wind:v.wind,relief,visual,dock,fours};
    }
    dt=clamp(Number.isFinite(dt)?dt:0,0,.08);elapsed+=dt;
    clochesRender!.visual.update(elapsed,reduced);
    if(forge&&clochesRender!.fours){clochesRender!.fours.sync(forge.view);canvas.dataset.foursModele=clochesRender!.fours.status();}
    drawExcursion(s,v,dt,pose,'cloches');
  }
  let dentRender:{seed:number;visual:ReturnType<typeof makeDentVisual>;height:(x:number,z:number)=>number}|undefined;
  function dentRenderable(){return !dead&&!gl.isContextLost();}
  function clearDent(){seaMat.uniforms.uDentEnabled.value=0;if(dentRender){dentRender.visual.dispose();dentRender=undefined;}delete canvas.dataset.dentModele;delete canvas.dataset.gesteDent;}
  function drawDent(s:State,v:NonNullable<ReturnType<typeof presentationDent>>,dt:number,pose:MotionPose){
    if(!dentRenderable())return;
    clearMassif();cleanCloches();delete canvas.dataset.gesteCloches;delete canvas.dataset.foursModele;
    if(stateSeed!==s.seed)loadLand(s);
    if(!canotAttempted)preloadCanot();
    if(dentRender?.seed!==s.seed){clearDent();const visual=makeDentVisual(v.site);stage.add(visual.group);dentRender={seed:s.seed,visual,height:v.height};}
    seaMat.uniforms.uDentEnabled.value=1;seaMat.uniforms.uDentCenter.value.set(v.site.center.x,v.site.center.z);seaMat.uniforms.uDentRadii.value.set(v.site.rx,v.site.rz);
    dentRender.visual.sync(pose);canvas.dataset.dentModele='relief-natif-rebuild1';
    dt=clamp(Number.isFinite(dt)?dt:0,0,.08);elapsed+=dt;
    drawExcursion(s,v,dt,pose,'dent');
  }
  let massifRender:{key:string;visual:ReturnType<typeof makeMassifStage>;height:(x:number,z:number)=>number;restoreSea:()=>void;preview:T.Group;points:T.Mesh[];arrow:T.ArrowHelper;dangerMark:T.Mesh<T.RingGeometry,T.MeshBasicMaterial>;settled:boolean}|undefined;
  let massifProbe:ReturnType<typeof makeMassifStage>|undefined,massifPreflight:'idle'|AssetGateState='idle',massifPreflightPromise:Promise<boolean>|undefined;
  // Camp GLBs have independent readiness: no camp slot is opened on fallback.
  let campVisual:ReturnType<typeof makeMassifCampView>|undefined,campState:'idle'|AssetGateState='idle',campPending:Promise<boolean>|undefined;
  function campAssetStatus(){return campState;}
  function campRenderable(){return !dead&&!gl.isContextLost()&&campState==='ready';}
  function prepareCampAssets(retry=false):Promise<boolean>{
    if(dead)return Promise.resolve(false);if(!retry&&campState==='ready')return Promise.resolve(true);if(!retry&&campState==='loading'&&campPending)return campPending;
    campVisual?.dispose();const view=makeMassifCampView();campVisual=view;campState='loading';
    campPending=view.ready.then(()=>{if(dead||campVisual!==view)return false;const {roof,fire}=view.status();campState=roof==='blender'&&fire==='blender'?'ready':'missing';if(campState==='missing'){view.dispose();campVisual=undefined;}return campState==='ready';}).catch(()=>{if(campVisual===view){view.dispose();campVisual=undefined;campState='missing';}return false;});return campPending;
  }
  let assisesVisual:ReturnType<typeof makeMassifAssisesView>|undefined,assisesState:'idle'|AssetGateState='idle',assisesPending:Promise<boolean>|undefined,assisesAttempt=0;
  function assisesAssetStatus(){return assisesState;}
  function assisesRenderable(){return !dead&&!gl.isContextLost()&&assisesState==='ready';}
  function prepareAssisesAssets(retry=false):Promise<boolean>{
    if(dead)return Promise.resolve(false);if(!retry&&assisesState==='ready')return Promise.resolve(true);if(!retry&&assisesState==='loading'&&assisesPending)return assisesPending;
    assisesVisual?.dispose();const view=makeMassifAssisesView(undefined,undefined,{attempt:++assisesAttempt});assisesVisual=view;assisesState='loading';
    assisesPending=view.ready.then(()=>{if(dead||assisesVisual!==view)return false;const {assises,bench}=view.status();assisesState=assises==='blender'&&bench==='blender'?'ready':'missing';if(assisesState==='missing'){view.dispose();assisesVisual=undefined;}return assisesState==='ready';}).catch(()=>{if(assisesVisual===view){view.dispose();assisesVisual=undefined;assisesState='missing';}return false;});return assisesPending;
  }
  let chantierVisual:ReturnType<typeof makeMassifChantierView>|undefined,chantierState:'idle'|AssetGateState='idle',chantierPending:Promise<boolean>|undefined,chantierAttempt=0;
  function chantierAssetStatus(){return chantierState;}
  function chantierRenderable(){return !dead&&!gl.isContextLost()&&chantierState==='ready';}
  function prepareChantierAssets(retry=false):Promise<boolean>{
    if(dead)return Promise.resolve(false);if(!retry&&chantierState==='ready')return Promise.resolve(true);if(!retry&&chantierState==='loading'&&chantierPending)return chantierPending;
    chantierVisual?.dispose();const view=makeMassifChantierView(undefined,undefined,undefined,{attempt:++chantierAttempt});chantierVisual=view;chantierState='loading';
    chantierPending=view.ready.then(()=>{if(dead||chantierVisual!==view)return false;const {panels,kit,bench}=view.status();chantierState=panels==='blender'&&kit==='blender'&&bench==='blender'?'ready':'missing';if(chantierState==='missing'){view.dispose();chantierVisual=undefined;}return chantierState==='ready';}).catch(()=>{if(chantierVisual===view){view.dispose();chantierVisual=undefined;chantierState='missing';}return false;});return chantierPending;
  }
  let anchorVisual:ReturnType<typeof makeMassifAnchorView>|undefined,anchorState:'idle'|AssetGateState='idle',anchorPending:Promise<boolean>|undefined,anchorAttempt=0;
  function anchorAssetStatus(){return anchorState;}
  function anchorRenderable(){return !dead&&!gl.isContextLost()&&anchorState==='ready';}
  function prepareAnchorAssets(retry=false):Promise<boolean>{
    if(dead)return Promise.resolve(false);if(!retry&&anchorState==='ready')return Promise.resolve(true);if(!retry&&anchorState==='loading'&&anchorPending)return anchorPending;
    anchorVisual?.dispose();const view=makeMassifAnchorView(undefined,{attempt:++anchorAttempt});anchorVisual=view;anchorState='loading';
    anchorPending=view.ready.then(()=>{if(dead||anchorVisual!==view)return false;anchorState=view.status()==='blender'?'ready':'missing';if(anchorState==='missing'){view.dispose();anchorVisual=undefined;}return anchorState==='ready';}).catch(()=>{if(anchorVisual===view){view.dispose();anchorVisual=undefined;anchorState='missing';}return false;});return anchorPending;
  }
  let combeVisual:ReturnType<typeof makeMassifCombeView>|undefined,combeState:'idle'|AssetGateState='idle',combePending:Promise<boolean>|undefined,combeAttempt=0;
  function combeAssetStatus(){return combeState;}
  function combeRenderable(){return !dead&&!gl.isContextLost()&&combeState==='ready';}
  function prepareCombeAssets(retry=false):Promise<boolean>{
    if(dead)return Promise.resolve(false);if(!retry&&combeState==='ready')return Promise.resolve(true);if(!retry&&combeState==='loading'&&combePending)return combePending;
    combeVisual?.dispose();const view=makeMassifCombeView(undefined,{attempt:++combeAttempt});combeVisual=view;combeState='loading';
    combePending=view.ready.then(()=>{if(dead||combeVisual!==view)return false;combeState=view.status()==='blender'?'ready':'missing';if(combeState==='missing'){view.dispose();combeVisual=undefined;}return combeState==='ready';}).catch(()=>{if(combeVisual===view){view.dispose();combeVisual=undefined;combeState='missing';}return false;});return combePending;
  }
  function massifAssetStatus(){return massifPreflight;}
  function prepareMassifAssets(retry=false):Promise<boolean>{
    if(dead)return Promise.resolve(false);if(!retry&&massifPreflight==='ready')return Promise.resolve(true);if(!retry&&massifPreflight==='loading'&&massifPreflightPromise)return massifPreflightPromise;
    if(retry)clearMassif();massifProbe?.dispose();const probe=makeMassifStage(massifIsland(42,'legacy'),dentIsland(42),{externalActors:true});massifProbe=probe;massifPreflight='loading';
    massifPreflightPromise=probe.ready.then(()=>{if(dead||massifProbe!==probe)return false;massifPreflight=massifAssetState(probe.status(),true);if(massifPreflight==='missing'){probe.dispose();massifProbe=undefined;}return massifPreflight==='ready';}).catch(()=>{if(massifProbe===probe){probe.dispose();massifProbe=undefined;massifPreflight='missing';}return false;});return massifPreflightPromise;
  }
  function massifRenderable(){return !dead&&!gl.isContextLost()&&massifPreflight==='ready';}
  function massifSceneState(){return massifRender?massifAssetState(massifRender.visual.status(),massifRender.settled):'loading';}
  function clearMassif(){combeVisual?.sync(null);combeVisual?.group.removeFromParent();delete canvas.dataset.massifCombeModel;delete canvas.dataset.massifCombeNodes;delete canvas.dataset.massifCombeScreen;delete canvas.dataset.massifCombeVeil;anchorVisual?.sync(null);anchorVisual?.group.removeFromParent();delete canvas.dataset.massifAnchorModel;delete canvas.dataset.massifAnchorPose;delete canvas.dataset.massifAnchorMethod;delete canvas.dataset.massifAnchorContacts;delete canvas.dataset.massifAnchorScreen;chantierVisual?.sync(null);chantierVisual?.group.removeFromParent();delete canvas.dataset.massifChantierModels;delete canvas.dataset.massifChantierPhase;delete canvas.dataset.massifChantierPanels;delete canvas.dataset.massifChantierSupportY;delete canvas.dataset.massifChantierBaseY;delete canvas.dataset.massifChantierScreen;assisesVisual?.sync(null);assisesVisual?.group.removeFromParent();delete canvas.dataset.massifAssisesModels;delete canvas.dataset.massifAssisesPreview;delete canvas.dataset.massifAssisesCount;delete canvas.dataset.massifSupportY;delete canvas.dataset.massifBaseY;campVisual?.sync(null);campVisual?.group.removeFromParent();delete canvas.dataset.massifCampModels;delete canvas.dataset.massifCampPreview;delete canvas.dataset.massifCampFire;delete canvas.dataset.massifCampRoof;delete canvas.dataset.massifCampVeil;delete canvas.dataset.massifCampPoint; if(!massifRender)return;massifRender.visual.dispose();massifRender.restoreSea();massifRender.preview.removeFromParent();for(const point of massifRender.points){point.geometry.dispose();(point.material as T.Material).dispose();}massifRender.arrow.dispose();massifRender.dangerMark.removeFromParent();massifRender.dangerMark.geometry.dispose();massifRender.dangerMark.material.dispose();delete canvas.dataset.massifHazard;delete canvas.dataset.massifHazardScreen;massifRender=undefined;entity.model.visible=true;seaMat.uniforms.uMassifEnabled.value=0;seaMat.uniforms.uDentEnabled.value=0;delete canvas.dataset.massifModele;delete canvas.dataset.massifRider;delete canvas.dataset.gesteMassif;delete canvas.dataset.massifPrepare;delete canvas.dataset.massifTiles;delete canvas.dataset.massifLandmarks;delete canvas.dataset.massifDentLandmarks;delete canvas.dataset.massifScene;delete canvas.dataset.massifMarkerScreen;delete canvas.dataset.massifPlayerScreen;}
  function drawMassif(wrapper:MassifSession,dt:number,pose:MotionPose,options:{braking?:boolean;prepareHeading?:number;campPreview?:MassifCampPreview|null;assisesPreview?:AssisesPreview|null;campAim?:boolean;campEditing?:boolean;pilotageWarning?:PilotageWarning|null}={}){
    const v=presentationMassif(wrapper);if(!v||!massifRenderable())return;const s=wrapper.core.world;
    clearDent();cleanCloches();delete canvas.dataset.gesteCloches;delete canvas.dataset.foursModele;
    if(stateSeed!==s.seed)loadLand(s);if(!canotAttempted)preloadCanot();
    const key=[s.seed,v.site.center.x,v.site.center.z,v.site.profile].join('/');
    if(massifRender?.key!==key){clearMassif();const reused=!!massifProbe&&s.seed===42&&v.site.profile==='legacy';const visual=reused?massifProbe!:makeMassifStage(massifBaseSite(wrapper),v.dent,{externalActors:true});if(massifProbe&&!reused)massifProbe.dispose();massifProbe=undefined;const preview=new T.Group();preview.visible=false;const points=Array.from({length:4},()=>{const p=new T.Mesh(new T.RingGeometry(.10,.145,12),new T.MeshBasicMaterial({color:0x9fe5a9,side:T.DoubleSide,depthTest:true}));p.rotation.x=-Math.PI/2;preview.add(p);return p;});const arrow=new T.ArrowHelper(new T.Vector3(0,0,1),new T.Vector3(),1.42,0x9fe5a9,.3,.22);preview.add(arrow);const dangerMark=new T.Mesh(new T.RingGeometry(.36,.59,24),new T.MeshBasicMaterial({color:0xffcb70,side:T.DoubleSide,depthTest:true}));dangerMark.rotation.x=-Math.PI/2;dangerMark.visible=false;stage.add(visual.group,preview,dangerMark);massifRender={key,visual,height:v.height,restoreSea:extendMassifSea(sea),preview,points,arrow,dangerMark,settled:reused};void visual.ready.then(()=>{if(massifRender?.visual===visual)massifRender.settled=true;});}
    const m=massifRender;m.height=v.height;seaMat.uniforms.uDentEnabled.value=1;seaMat.uniforms.uDentCenter.value.set(v.dent.center.x,v.dent.center.z);seaMat.uniforms.uDentRadii.value.set(v.dent.rx,v.dent.rz);seaMat.uniforms.uMassifEnabled.value=1;seaMat.uniforms.uMassifCenter.value.set(v.site.center.x,v.site.center.z);seaMat.uniforms.uMassifRadii.value.set(v.site.rx,v.site.rz);
    const statusNow=m.visual.status(),readiness=massifSceneState();canvas.dataset.massifScene=readiness;canvas.dataset.massifLandmarks=statusNow.landmarks.refuge+'/'+statusNow.landmarks.marker;canvas.dataset.massifDentLandmarks=statusNow.dentLandmarks.refuge+'/'+statusNow.dentLandmarks.marker;if(readiness!=='ready'){m.visual.group.visible=false;m.preview.visible=false;m.dangerMark.visible=false;delete canvas.dataset.massifHazard;delete canvas.dataset.massifHazardScreen;return;}
    dt=clamp(Number.isFinite(dt)?dt:0,0,.08);elapsed+=dt;
    m.visual.sync(wrapper,{elapsed,dt,reduced,reach:Math.max(28,Math.hypot(lens.right,lens.top/.707)+10)});const status=m.visual.status();canvas.dataset.massifModele=status.sled;canvas.dataset.massifRider=status.rider;canvas.dataset.massifTiles=String(m.visual.stats().tiles);
    if(campRenderable()&&campVisual){if(campVisual.group.parent!==stage)stage.add(campVisual.group);campVisual.sync(wrapper,options.campPreview??null,!!options.campAim);const stat=campVisual.status();canvas.dataset.massifCampModels=stat.roof+'/'+stat.fire;canvas.dataset.massifCampPreview=options.campPreview?.kind??'';canvas.dataset.massifCampFire=campVisual.group.getObjectByName('massif-camp-flame')?.visible?'allume':'eteint';canvas.dataset.massifCampRoof=campVisual.group.getObjectByName('massif-camp-roof')?.visible?'visible':'absent';const cloth=campVisual.group.getObjectByName('massif-camp-roof-cloth') as T.Mesh|undefined;canvas.dataset.massifCampVeil=cloth&&!Array.isArray(cloth.material)&&cloth.material.transparent?'voile':'opaque';canvas.dataset.massifCampPoint=options.campPreview?JSON.stringify({x:options.campPreview.geometry.x,z:options.campPreview.geometry.z}):'';}
    if(assisesRenderable()&&assisesVisual){if(assisesVisual.group.parent!==stage)stage.add(assisesVisual.group);assisesVisual.sync(wrapper,options.assisesPreview??null);const stat=assisesVisual.status();canvas.dataset.massifAssisesModels=stat.assises+'/'+stat.bench;canvas.dataset.massifAssisesPreview=options.assisesPreview?.kind??'';canvas.dataset.massifAssisesCount=String(wrapper.assises?.decks.length??0);canvas.dataset.massifSupportY=String(v.height(v.player.x,v.player.z));canvas.dataset.massifBaseY=String(massifBaseSite(wrapper).height(v.player));}
    if(chantierRenderable()&&chantierVisual){if(chantierVisual.group.parent!==stage)stage.add(chantierVisual.group);chantierVisual.sync(wrapper);const stat=chantierVisual.status();canvas.dataset.massifChantierModels=stat.panels+'/'+stat.kit+'/'+stat.bench;canvas.dataset.massifChantierPhase=wrapper.chantier?.phase??'';const retained=chantierVisual.group.getObjectByName('chantier-retained'),added=chantierVisual.group.getObjectByName('chantier-added');canvas.dataset.massifChantierPanels=String((retained?.children.length??0)+(added?.visible?added.children.length:0));canvas.dataset.massifChantierSupportY=String(v.height(v.player.x,v.player.z));canvas.dataset.massifChantierBaseY=String(massifBaseSite(wrapper).height(v.player));}
    if(anchorRenderable()&&anchorVisual){if(anchorVisual.group.parent!==stage)stage.add(anchorVisual.group);anchorVisual.sync(wrapper,{sled:m.visual.sled,carriedSled:m.visual.carriedSled});canvas.dataset.massifAnchorModel=anchorVisual.status();canvas.dataset.massifAnchorPose=anchorVisual.pose();canvas.dataset.massifAnchorMethod=wrapper.anchor?.method??'';canvas.dataset.massifAnchorContacts=String(anchorVisual.pose()==='deployed'?(massifAnchorVisual(wrapper)?.contact?.contacts.length??0):0);}
    if(combeRenderable()&&combeVisual){if(combeVisual.group.parent!==stage)stage.add(combeVisual.group);combeVisual.sync(wrapper,v.combe);canvas.dataset.massifCombeModel=combeVisual.status();canvas.dataset.massifCombeNodes=v.combe?JSON.stringify([...v.combe.resources,...v.combe.decorative].map(n=>({id:n.id,model:combeVisual!.model(n.id),x:n.x,y:n.y,z:n.z}))):'[]';}
    const a=options.prepareHeading,p=a===undefined?null:previewMassifMount(wrapper,a);m.preview.visible=!!p;
    if(p&&a!==undefined){const pairs=[[-.45,-.32],[-.45,.32],[.45,-.32],[.45,.32]];pairs.forEach(([l,c],i)=>{const q=skidPoint(v.player,a,l,c),point=m.points[i];point.position.set(q.x,v.site.height(q)+.025,q.z);(point.material as T.MeshBasicMaterial).color.setHex(v.site.standable(q)?0x9fe5a9:0xef7766);});m.arrow.position.set(v.player.x,v.height(v.player.x,v.player.z)+.48,v.player.z);m.arrow.setDirection(new T.Vector3(Math.sin(a),0,Math.cos(a)));m.arrow.setColor(new T.Color(p.ok?(p.steep?0xffbe66:0x9fe5a9):0x9c9b9b));canvas.dataset.massifPrepare=p.ok?'pret':'refuse';}else delete canvas.dataset.massifPrepare;
    const danger=v.mode==='riding'&&options.pilotageWarning?.contact?options.pilotageWarning:null;
    m.dangerMark.visible=!!danger;if(danger?.contact){const q=danger.contact;m.dangerMark.position.set(q.x,v.site.height(q)+.24,q.z);m.dangerMark.material.color.setHex(danger.level==='red'?0xff756b:0xffcb70);canvas.dataset.massifHazard=JSON.stringify({x:q.x,z:q.z,level:danger.level});}else delete canvas.dataset.massifHazard;delete canvas.dataset.massifHazardScreen;
    // Small visual look-ahead toward the real land point at a nearby mouillage only. No change to pose, action range or helm.
    const distTo=(q:Point)=>Math.hypot(v.boat.x-q.x,v.boat.z-q.z),dMassif=distTo(v.site.dock.berth),dDent=distTo(v.dent.dock.berth),other=dDent<dMassif,near=other?v.dent.dock:v.site.dock,d=Math.min(dMassif,dDent),dx=near.land.x-v.boat.x,dz=near.land.z-v.boat.z,L=Math.hypot(dx,dz),k=v.atSea?Math.max(0,1-d/11)*6.5/Math.max(1,L):0;
    const landDock=v.site.dock,landDx=landDock.berth.x-landDock.land.x,landDz=landDock.berth.z-landDock.land.z,landLen=Math.hypot(landDx,landDz),landWeight=v.mode==='walking'?Math.max(0,1-Math.hypot(v.player.x-landDock.land.x,v.player.z-landDock.land.z)/5)*1.5/Math.max(1,landLen):0;
    drawExcursion(s,v,dt,pose,'massif',v.mode==='riding'?{speed:v.speed,focus:m.visual.cameraTarget()}:undefined,{x:v.atSea?dx*k:landDx*landWeight,z:v.atSea?dz*k:landDz*landWeight,marker:v.atSea&&other?'dent':'massif'},!!options.campEditing,a!==undefined);
    if(combeVisual?.group.visible&&v.combe){const screen=Object.fromEntries(combeVisual.group.children.filter(m=>m.visible).map(m=>[m.name,screenBoundsOf(m)]));canvas.dataset.massifCombeScreen=JSON.stringify(screen);}else delete canvas.dataset.massifCombeScreen;
    const anchorMesh=anchorVisual?.model(),abox=anchorMesh?screenBoundsOf(anchorMesh):null;if(abox)canvas.dataset.massifAnchorScreen=JSON.stringify(abox);else delete canvas.dataset.massifAnchorScreen;
    const yard=wrapper.chantier?massifChantierGeometry(wrapper):null;const ybox=yard&&chantierVisual?.group.visible&&v.mode==='walking'&&Math.hypot(yard.full.assise.x-v.player.x,yard.full.assise.z-v.player.z)<=8?screenBoundsOf(chantierVisual.group):null;if(ybox)canvas.dataset.massifChantierScreen=JSON.stringify(ybox);else delete canvas.dataset.massifChantierScreen;
  }
  function drawExcursion(s:State,v:Pick<NonNullable<ReturnType<typeof presentationCloches>>,'height'|'atSea'|'boat'>,dt:number,pose:MotionPose,zone:'cloches'|'dent'|'massif',ride?:{speed:number;focus:T.Vector3},dockLook?:{x:number;z:number;marker:'dent'|'massif'},campEditing=false,alpinePrepare=false){
    if(zone==='massif'&&!v.atSea&&!ride&&s===owner&&pending?.node?.startsWith('combe-')){action=actionPose(pending,s.t,reduced);if(!action){pending=undefined;owner=undefined;}}else{action=undefined;pending=undefined;owner=undefined;}preview.visible=false;fireShadow.visible=false;
    const h=v.height(pose.x,pose.z);
    const snap=!init||Math.hypot(focus.x-pose.x,focus.z-pose.z)>11;
    const look=ride?Math.min(3.2,ride.speed*.42):0;
    focus.lerp(face.set(pose.x+Math.sin(pose.a)*look+(dockLook?.x??0),ride?.focus.y??h+.39,pose.z+Math.cos(pose.a)*look+(dockLook?.z??0)),snap||reduced?1:1-Math.exp(-dt*9));
    const turn=Math.atan2(Math.sin(pose.a-heading),Math.cos(pose.a-heading));
    heading+=turn*(snap||reduced?1:1-Math.exp(-dt*20));
    azimuth=mix(azimuth,angleTarget,reduced?1:1-Math.exp(-dt*17));
    zoomFactor=mix(zoomFactor,zoomTarget,reduced?1:1-Math.exp(-dt*17));
    if(zone!=='cloches'){pitchNow=.785;seaMat.uniforms.uSprayRain.value=0;}
    if(!fit(zoomFactor*(v.atSea?1.39:1),campEditing,alpinePrepare))return;
    const p=.785,horizontal=Math.cos(p)*62;
    // The projected excursion keeps the historical shore in the same sea.
    // Direct resume does not pass through draw(), so it needs the same real meshes.
    // Do not keep full historical scenery when the actual camera is far away.
    const reach=Math.hypot(lens.right,lens.top/Math.sin(p));
    const detail=excursionShoalDetail(pose,s.chart.centers.shoal,reach,shoalDetail);
    if(detail==='absent'){
      if(shoalScene)cleanShoal();if(seaScenery)cleanSeaScenery();
      seaMat.uniforms.uShoalEnabled.value=0;
    }else showShoal(s,elapsed,detail);
    canvas.dataset.gouletExcursion=shoalScene?.parent===stage&&seaScenery?.parent===stage&&pier?shoalDetail??'absent':'absent';
    lens.position.set(focus.x+Math.sin(azimuth)*horizontal,focus.y+Math.sin(p)*62,focus.z+Math.cos(azimuth)*horizontal);
    lens.lookAt(focus);lens.updateMatrixWorld(true);
    skiff.group.visible=true;
    skiff.group.position.x=v.atSea?pose.x:v.boat.x;skiff.group.position.z=v.atSea?pose.z:v.boat.z;
    skiff.group.rotation.y=v.atSea?pose.a:v.boat.heading;
    animateSkiff(skiff,elapsed,v.boat.speed,0,reduced);
    if(waterHull!==skiff.rooflessHull.geometry){waterHull=skiff.rooflessHull.geometry;waterSlices=skiffSlices(waterHull);}
    skiff.group.updateWorldMatrix(true,false);
    seaMat.uniforms.uSkiffOn.value=1;
    seaMat.uniforms.uSkiffCenter.value.set(skiff.group.position.x,skiff.group.position.z);
    seaMat.uniforms.uSkiffLocal.value.copy(skiff.group.matrixWorld).invert();
    skiffWaterSpans(waterSlices,skiff.group.matrixWorld,seaMat.uniforms.uSkiffSpans.value);
    const weather=seaWeather(s.t),cycle=s.t%900;
    syncSky(elapsed,cycle>=694?.8:0,weather.storm,cycle>=560&&cycle<650?.5:0);
    syncRain(s,cycle>=610&&cycle<873?weather.storm:0,h,pose);
    entity.model.visible=!ride;if(ride){playerShadow.visible=false;beast.group.visible=enemyShadow.visible=false;}else animateActors(s,pose,h,dt,v,zone);
    init=true;hasFrame=true;
    canvas.dataset[zone==='massif'?'gesteMassif':zone==='dent'?'gesteDent':'gesteCloches']=ride?'glisser':v.atSea?'ramer':action?.kind??'marcher';
    if(zone==='massif'&&massifRender){const hazard=massifRender.dangerMark.visible?screenBoundsOf(massifRender.dangerMark):null;if(hazard)canvas.dataset.massifHazardScreen=JSON.stringify(hazard);else delete canvas.dataset.massifHazardScreen;const marker=massifRender.visual.group.getObjectByName((dockLook?.marker??'massif')+'-dock-marker'),r=marker?screenBoundsOf(marker):null;if(r)canvas.dataset.massifMarkerScreen=JSON.stringify(r);else delete canvas.dataset.massifMarkerScreen;const p=screenOfPoint(new T.Vector3(pose.x,v.atSea?skiff.group.position.y+.95:v.height(pose.x,pose.z)+.9,pose.z));if(p)canvas.dataset.massifPlayerScreen=JSON.stringify(p);else delete canvas.dataset.massifPlayerScreen;}
    if(zone==='massif'&&combeVisual){const faded=combeVisual.veil(lens,v.atSea?null:new T.Vector3(pose.x,h+.9,pose.z));canvas.dataset.massifCombeVeil=JSON.stringify(faded);}
    renderer.render(stage,lens);
  }
  function draw(s:State,dt:number,presentation?:MotionPose){
    if(dead)return;
    clearMassif();clearDent();cleanCloches();delete canvas.dataset.gesteCloches;delete canvas.dataset.foursModele;delete canvas.dataset.gouletExcursion;
    const metal=ferrures.counts();if(metal.placedCount||metal.previewCount)canvas.dataset.ferrureModele=ferrures.status();else delete canvas.dataset.ferrureModele;
    groundState=s;
    if(titleFrame)titleFrame='';
    if(stateSeed!==s.seed)loadLand(s);
    // Les pièces fusionnées dépendent du relief. Ne reconstruire que ces lots.
    if(refreshSites&&land&&landmarks){
      land.remove(landmarks.out);
      disposeTree(landmarks.out);
      landmarks.rope.material.dispose();
      landmarks=sites(s,dock,loadedParts);
      land.add(landmarks.out);
      cleanSeaScenery();
      refreshSites=false;
    }
    syncQuay();
    syncVestiges(s);
    dt=Number.isFinite(dt)?clamp(dt,0,.08):0;elapsed+=dt;
    const p=presentation??s.player,h=walkingHeight(s,p.x,p.z),sailing=atSea(s);
    if(s!==owner||sailing)pending=undefined;
    action=pending&&actionPose(pending,s.t,reduced);
    if(!action){pending=undefined;owner=undefined;}
    woodChips(s);
    const gestureName=sailing&&boatPose(s).speed!==0?'row':action?.kind??'none';
    if(canvas.dataset.gesture!==gestureName)canvas.dataset.gesture=gestureName;
    const unlocked=navigationUnlocked(s);
    skiff.group.visible=unlocked;
    seaMat.uniforms.uSkiffOn.value=unlocked?1:0;
    if(unlocked){
      if(!canotAttempted)preloadCanot();
      showShoal(s,elapsed);const v=boatPose(s);
      skiff.group.position.x=sailing?p.x:v.x;skiff.group.position.z=sailing?p.z:v.z;skiff.group.rotation.y=sailing?p.a:v.heading;
      animateSkiff(skiff,elapsed,v.speed,0,reduced);
      if(waterHull!==skiff.rooflessHull.geometry){
        waterHull=skiff.rooflessHull.geometry;waterSlices=skiffSlices(waterHull);
      }
      skiff.group.updateWorldMatrix(true,false);
      seaMat.uniforms.uSkiffCenter.value.set(skiff.group.position.x,skiff.group.position.z);
      seaMat.uniforms.uSkiffLocal.value.copy(skiff.group.matrixWorld).invert();
      skiffWaterSpans(waterSlices,skiff.group.matrixWorld,seaMat.uniforms.uSkiffSpans.value);

    }else{
      if(shoalScene)cleanShoal();
      if(seaScenery)cleanSeaScenery();
      seaMat.uniforms.uShoalEnabled.value=0;
    }
    preloadResources();applyResourceLooks();
    const build=s.cameraMode==='construction';
    const snap=!init||Math.hypot(focus.x-p.x,focus.z-p.z)>11;
    if(snap){focus.set(p.x,h+.39,p.z);heading=p.a;}
    const alpha=dt>0?1-Math.exp(-dt*(build?15:8.5)):1;
    focus.lerp(face.set(p.x,h+.39,p.z),alpha);
    const deltaA=Math.atan2(Math.sin(p.a-heading),Math.cos(p.a-heading));
    heading+=deltaA*(dt>0?1-Math.exp(-dt*20):1);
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
    syncSky(elapsed,dark,storm,twilight);syncSlots(lens,slots,s,p,azimuth,pitchNow,dt,reduced||snap,action);syncSites(s);syncBuildings(s,storm);
    syncLisiere(s);syncPatelle(s);animateActors(s,p,h,dt);syncRain(s,wetNow?storm:0,h);syncGhost(s);
    init=true;hasFrame=true;
    renderer.render(stage,lens);
  }
  function aim(clientX:number,clientY:number):Point|null {
    if(!hasFrame||dead||!Number.isFinite(clientX+clientY))return null;
    const b=canvas.getBoundingClientRect();
    if(b.width<1||b.height<1||clientX<b.left||clientY<b.top||clientX>b.right||clientY>b.bottom)return null;
    cursor.set(2*(clientX-b.left)/b.width-1,1-2*(clientY-b.top)/b.height);
    cast.setFromCamera(cursor,lens);
    const {origin:o,direction:d}=cast.ray;
    if(d.y>=-.01)return null;
    const start=Math.max(0,((massifRender?88:22)-o.y)/d.y), end=(.024-o.y)/d.y+.04;
    const height=(x:number,z:number)=>massifRender?massifRender.height(x,z):dentRender?dentRender.height(x,z):groundState?constructionGround(groundState,x,z):worldHeight(liveSeed,x,z);
    const alt=(r:number)=>o.y+d.y*r - Math.max(.024,height(o.x+d.x*r,o.z+d.z*r));
    for(let f=start;f<=end+1.24;f+=1.24){
      const p=Math.min(f,end);
      if(alt(p)>.003)continue;
      let lo=Math.max(0,p-1.24),hi=p;
      for(let i=0;i<11;i++){const m=(lo+hi)*.5;if(alt(m)>0)lo=m;else hi=m;}
      const x=o.x+d.x*hi,z=o.z+d.z*hi;
      if(height(x,z)<.30)return null;
      return {x,z};
    }
    return null;
  }
  function screenBoundsOf(obj:T.Object3D){const b=canvas.getBoundingClientRect();if(b.width<1||b.height<1)return null;obj.updateWorldMatrix(true,true);const box=new T.Box3().setFromObject(obj);if(box.isEmpty())return null;const xs:number[]=[],ys:number[]=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new T.Vector3(x,y,z).project(lens);xs.push(b.left+(1+p.x)*b.width*.5);ys.push(b.top+(1-p.y)*b.height*.5);}return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};}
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
    return screenOfPoint(face.set(p.x,(massifRender?massifRender.height(p.x,p.z):dentRender?dentRender.height(p.x,p.z):worldHeight(liveSeed,p.x,p.z))+1.62,p.z));
  }
  function screenCargo(){
    return landmarks?.cargo.visible?screenOfPoint(landmarks.cargo.localToWorld(face.set(0,.92,0))):null;
  }
  return {
    draw,drawCloches,drawDent,dentRenderable,clearDent,drawMassif,massifRenderable,clearMassif,prepareMassifAssets,massifAssetStatus,massifSceneState,prepareCampAssets,campAssetStatus,campRenderable,prepareAssisesAssets,assisesAssetStatus,assisesRenderable,prepareChantierAssets,chantierAssetStatus,chantierRenderable,prepareAnchorAssets,anchorAssetStatus,anchorRenderable,prepareCombeAssets,combeAssetStatus,combeRenderable,drawTitle,gesture,aim,screenOf,screenCargo,retryModels,setChalk,setFerrures,
    turn(delta:number){if(Number.isFinite(delta))angleTarget+=delta;},
    dragTurn(delta:number){if(Number.isFinite(delta)){azimuth=(azimuth+delta)%TAU;angleTarget=azimuth;}},
    viewAngle(){return azimuth;},
    zoom(delta:number){if(Number.isFinite(delta))zoomTarget=clamp(zoomTarget*Math.exp(clamp(delta,-2,2)*.145),.42,1.29);},
    setGhost(kind:Kind|null,p:Point|null,a:number,valid:boolean){ghost=kind&&p&&Number.isFinite(p.x+p.z+a)?{kind,p:{...p},a,valid}:null;},
    stats(){return {drawCalls:renderer.info.render.calls, triangles:renderer.info.render.triangles, width:canvas.width, height:canvas.height};},
    dispose(){
      if(dead)return;dead=true;
      chalkBatch.dispose();ferrures.dispose();
      hero?.disposeTools();
      fend?.dispose();
      patelle?.dispose();
      carreletScene?.dispose();
      relicMesh?.geometry.dispose();creteRockMat.dispose();
      if(patelleFallback){patelleFallback.geometry.dispose();(patelleFallback.material as T.Material).dispose();}
      crateModel?.dispose();
      benchModel?.dispose();
      cleanShoal();cleanSeaScenery();
      pierAsset?.dispose();
      if(reserveAsset){shared.delete(reserveAsset.model.geometry);reserveAsset.dispose();}
      cableStationAsset?.dispose();
      cableBasketAsset?.dispose();
      vestigesAsset?.dispose();
      if(land){stage.remove(land);disposeTree(land);landmarks?.rope.material.dispose();}
      massifProbe?.dispose();massifProbe=undefined;clearMassif();campVisual?.dispose();campVisual=undefined;assisesVisual?.dispose();assisesVisual=undefined;chantierVisual?.dispose();chantierVisual=undefined;anchorVisual?.dispose();anchorVisual=undefined;combeVisual?.dispose();combeVisual=undefined;clearDent();cleanCloches();disposeTree(stage);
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
      for(const g of shared)g.dispose();
      groundShadows.dispose();shadowMat.dispose();roofVeil.dispose();previewMat.dispose();previewClothMat.dispose();signalMat.dispose();windGrass.material.dispose();windCrown.material.dispose();
      seaMat.uniforms.uTide.value?.dispose();seaMat.uniforms.uShoalTide.value?.dispose();seaMat.uniforms.uReefFoam.value?.dispose();seaMat.dispose();
      rain.obj.geometry.dispose();rain.obj.material.dispose();sparks.obj.geometry.dispose();sparks.obj.material.dispose();
      renderer.dispose();stage.clear();structures.clear();
    },
  };
}
