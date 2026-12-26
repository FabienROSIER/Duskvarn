import {siteCite} from './cite.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import { heightAt, radiusAt } from './terrain.ts';
import {shoalHeight,shoalRadius} from './shoal.ts';
import {rivageGouletLine} from './navigation.ts';
import { atSea, boatPose, CAMP_REACH, crateResources, currentRivageGouletLeg, dist, FIRE_COVER_RADIUS, REFUGE_FIRE_RADIUS, islandRadius, islandToLocal, islandToWorld, navigationUnlocked, placedCounterweightMark, production, worldCableStatus, type Building, type IslandId, type Passage, type P, type State } from './world.ts';

export type CarnetRepere = 'refuge' | 'treuil' | 'stèle' | 'camp';
type Mark = { id: string; x: number; y: number; label: string };
type Geometry = { coast: string; contours: readonly string[] };
type Sample = P & { h: number };

const width = 200, height = 180, radius = 74;
const scale = (height - 24) / (radius * 2);
const seenLabels = { refuge: 'Refuge', treuil: 'Treuil', stèle: 'Stèle', camp: 'Camp' } as const;
// Grouper les abris voisins au lieu de multiplier les pastilles autour de Camp.
const WORKSITE_MAP_GAP=13;
const geometryBySeed = new Map<number, Geometry>();

function axis(value: number, size: number) {
  // Keep the marker visible on an imported save whose position falls outside the island.
  const pixel = Number.isFinite(value) ? size / 2 + value * scale : size / 2;
  return Math.round(Math.max(6, Math.min(size - 6, pixel)) * 100) / 100;
}

function project({ x, z }: P) {
  return { x: axis(x, width), y: axis(z, height) }; // The world uses negative Z for north.
}

function coords(point: P) {
  const { x, y } = project(point);
  return `${x} ${y}`;
}

function traceTriangle(sides: readonly Sample[], level: number, path: string[], projectCoord:(p:P)=>string) {
  const crossing: string[] = [];
  for (let i = 0; i < 3; i++) {
    const a = sides[i], b = sides[(i + 1) % 3];
    if ((a.h < level) === (b.h < level)) continue;
    const f = (level - a.h) / (b.h - a.h);
    crossing.push(projectCoord({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f }));
  }
  if (crossing.length === 2 && crossing[0] !== crossing[1]) path.push(`M${crossing[0]}L${crossing[1]}`);
}

function relief(seed: number, extent=72, step=3, readHeight=heightAt, projectCoord=coords, levels=[4,7]) {
  // One coarse height grid for both elevations, only calculated when a seed first needs the map.
  const size = 1 + 2 * extent / step;
  const grid = Array.from({ length: size * size }, (_, i) => {
    const x = (i % size) * step - extent, z = Math.floor(i / size) * step - extent;
    return { x, z, h: readHeight(seed, x, z) };
  });
  return levels.map(level => {
    const path: string[] = [];
    for (let row = 0; row < size - 1; row++) {
      for (let col = 0; col < size - 1; col++) {
        const i = row * size + col;
        const a = grid[i], b = grid[i + 1], c = grid[i + size], d = grid[i + size + 1];
        if (Math.max(a.h, b.h, c.h, d.h) < level || Math.min(a.h, b.h, c.h, d.h) >= level) continue;
        traceTriangle([a, b, d], level, path,projectCoord);
        traceTriangle([a, d, c], level, path,projectCoord);
      }
    }
    return path.join('');
  });
}

function geometry(seed: number): Geometry {
  const previous = geometryBySeed.get(seed);
  if (previous) return previous;
  const coast = Array.from({ length: 96 }, (_, i) => {
    const angle = i * Math.PI / 48, r = radiusAt(seed, angle);
    return `${i === 0 ? 'M' : 'L'}${coords({ x: Math.cos(angle) * r, z: Math.sin(angle) * r })}`;
  }).join('') + 'Z';
  const fresh = { coast, contours: relief(seed) };
  geometryBySeed.set(seed, fresh);
  if (geometryBySeed.size > 12) {
    const oldest = geometryBySeed.keys().next();
    if (!oldest.done) geometryBySeed.delete(oldest.value);
  }
  return fresh;
}

/** A known construction, stable in placement order and independent of lot maturity. */
function rivageWorksite(s:State,firstFire:P):P|undefined{
  const land=s.buildings.filter(b=>legacyBuildingShore(b)==='home'&&heightAt(s.seed,b.x,b.z)>=.36);
  const posts=land.filter(b=>b.kind==='jardin'||b.kind==='scierie');
  if(!posts.length)return;
  const atWorksite=(cover:P)=>dist(firstFire,cover)>=WORKSITE_MAP_GAP&&posts.some(b=>dist(cover,b)<=CAMP_REACH);
  const roofs=land.filter(b=>b.kind==='toit'&&atWorksite(b));
  const knownRock=atWorksite(s.shelter);
  for(const fire of land){
    if(fire.kind!=='feu'||dist(firstFire,fire)<WORKSITE_MAP_GAP)continue;
    if(knownRock&&dist(s.shelter,fire)<REFUGE_FIRE_RADIUS)return s.shelter;
    const roof=roofs.find(roof=>dist(roof,fire)<FIRE_COVER_RADIUS);
    if(roof)return roof;
  }
}

/** Supplies geometry and fixed labels, not markup or positional information about undiscovered landmarks. */
export function mapSheet(s: State, seen: ReadonlySet<CarnetRepere>): { coast: string; contours: string[]; marks: Mark[] } {
  const { coast, contours } = geometry(s.seed >>> 0);
  const marks: Mark[] = [{ id: 'joueur', label: 'Toi', ...project(s.player) }];
  const add = (id: CarnetRepere, point: P) => {
    if (seen.has(id)) marks.push({ id, label: seenLabels[id], ...project(point) });
  };
  add('refuge', s.shelter);
  add('treuil', s.rack);
  add('stèle', s.ruins);
  if (seen.has('camp')) {
    const camp = s.buildings.find(b => b.kind === 'feu' && heightAt(s.seed, b.x, b.z) >= 0.36);
    if (camp) {
      add('camp', camp);
      const workshop=rivageWorksite(s,camp);
      if(workshop)marks.push({id:'atelier-rivage',label:'Atelier du Rivage',...project(workshop)});
    }
  }
  // The caller can restyle or replace its own contour list without mutating the cache.
  return { coast, contours: [...contours], marks };
}

const atlasWidth = 286, atlasHeight = 176;
// World metres mapped uniformly to SVG units; north is negative Z on both sheets.
export function atlasPoint(p: P) { return { x: 82 + p.x, y: 88 + p.z }; }

export function atlasPath(points: readonly P[], closed = false) {
  const round = (n: number) => Math.round(n * 100) / 100;
  return points.map((p, i) => {
    const { x, y } = atlasPoint(p);
    return `${i === 0 ? 'M' : 'L'}${round(x)} ${round(y)}`;
  }).join('') + (closed ? 'Z' : '');
}

export type ArchipelagoSheet = {
  width: number;
  height: number;
  left?: number;
  coasts: { id: IslandId; path: string }[];
  reef: string;
  route: { passage: Passage; path: string; label: string };
  alternative: { passage: Passage; path: string; label: string };
  marks: Mark[];
};

/** Navigation overview. The detailed shoreline sheet keeps its own projection and discoveries. */
export function archipelagoSheet(s: State): ArchipelagoSheet | null {
  if (!navigationUnlocked(s)) return null;
  const { centers, reef, forward, side } = s.chart;
  const coasts = (['home', 'shoal'] as const).map(id => ({
    id,
    path: atlasPath(Array.from({ length: 96 }, (_, i) => {
      const a = i * Math.PI / 48, r = islandRadius(s.seed, id, a), c = centers[id];
      return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r };
    }), true),
  }));
  const reefPath = atlasPath(Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12;
    const u = Math.cos(a) * reef.alongRadius, v = Math.sin(a) * reef.acrossRadius;
    return { x: reef.center.x + forward.x * u + side.x * v, z: reef.center.z + forward.z * u + side.z * v };
  }), true);
  const leg=currentRivageGouletLeg(s);
  const trace = (passage: Passage) => ({
    passage, path:atlasPath(rivageGouletLine(s.chart,leg,passage)), label:passage==='large'?'Passe du large':'Chenal sous le vent'
  });
  const edge=atSea(s)&&atlasPoint(boatPose(s)).x<8?8:0;
  return {
    ...(edge?{left:-edge}:{}),
    width: edge+(s.cite?.ouvrage==='ponton'||atSea(s)&&atlasPoint(boatPose(s)).x>atlasWidth-8?302:atlasWidth), height: atlasHeight, coasts, reef: reefPath,
    route:trace(s.passage),alternative:trace(s.passage==='large'?'chenal':'large'),
    marks: [
      { id: 'joueur', label: 'Toi', ...atlasPoint(atSea(s) ? boatPose(s) : s.player) },
      { id: 'rivage', label: 'Le Rivage', ...atlasPoint(centers.home) },
      { id: 'autre-cote', label: s.shoalVisited ? s.shoal.name : 'Côte inconnue', ...atlasPoint(centers.shoal) },
      ...(s.shoalVisited&&(s.aiguillesCitySeen||s.cite)?[{
        id:'cite',label:s.cite?.ouvrage==='ponton'?'Ponton de Duskvarn':s.cite?.ouvrage==='terrasses'?'Terrasses de Duskvarn':'Duskvarn',
        ...atlasPoint(islandToWorld(s.seed,'shoal',s.cite?.ouvrage==='ponton'?siteCite(s.seed).mouillage:siteCite(s.seed).halle)),
      }]:[]),
    ],
  };
}


/** Island-local detail: both shoreline and contour lines use the same metre projection. */
const shoalGeometry = new Map<number, Geometry>();
const roundCoord=(n:number)=>Math.round(n*100)/100;
function shoalPoint(p:P){return {x:roundCoord(100+p.x*3),y:roundCoord(64+p.z*3)};}
export function shoalSheet(s:State):ReturnType<typeof mapSheet>|null{
  if(!s.shoalVisited||!navigationUnlocked(s))return null;
  let shape=shoalGeometry.get(s.seed);
  if(!shape){
    const fmt=(p:P)=>{const a=shoalPoint(p);return a.x+' '+a.y;};
    const coast=Array.from({length:96},(_,i)=>{const a=i*Math.PI/48,r=shoalRadius(s.seed,a);
      return (i?'L':'M')+fmt({x:r*Math.cos(a),z:r*Math.sin(a)});}).join('')+'Z';
    shape={coast,contours:relief(s.seed,32,.8,shoalHeight,fmt,[2,4,7])};
    shoalGeometry.set(s.seed,shape);
    if(shoalGeometry.size>12)shoalGeometry.delete(shoalGeometry.keys().next().value!);
  }
  const marks:Mark[]=[];
  const add=(id:string,label:string,p:P)=>marks.push({id,label,...shoalPoint(islandToLocal(s.seed,'shoal',p))});
  if(s.region==='shoal'&&!atSea(s))add('joueur','Toi',s.player);
  add('ponton','Ponton',s.shoal.landing);
  if(knownBasalt(s)!==null)add('basalte','Réserve de basalte',s.shoal.reserve);
  const centre=s.chart.centers.shoal;
  const onShoal=(p:P)=>shoalHeight(s.seed,p.x-centre.x,p.z-centre.z)>=.36;
  const fires=s.buildings.filter(b=>b.kind==='feu'&&onShoal(b));
  // Keep one marker. The dry camp takes priority over an older exposed fire.
  const halt=fires.length?s.buildings.find(b=>b.kind==='toit'&&onShoal(b)&&
    fires.some(f=>dist(f,b)<FIRE_COVER_RADIUS)):undefined;
  if(halt)add('camp','Halte sous toit',halt);
  else if(fires.length)add('camp','Camp',fires[0]);
  const block=placedCounterweightMark(s);
  if(block)add('contrepoids','Contrepoids posé',block);
  return {...shape,contours:[...shape.contours],marks};
}
function knownBasalt(s:State):number|null{
  const reserve=s.shoal.nodes.find(n=>n.id===s.shoal.reserve.id);
  return reserve&&(s.shoalReserveSeen||reserve.left<reserve.max||(s.cable&&s.cable.phase!=='aReparer'))?reserve.left:null;
}
type RelayRecipe=NonNullable<ReturnType<typeof production>>['recipe'];
export type RelayLot={job:RelayRecipe['job'];name:RelayRecipe['name'];output:RelayRecipe['output'];amount:number;count:number;minSeconds:number;maxSeconds:number};
/** Observe already paid lots only. Maturity is not a promise of collection,
 * access or capacity; all transfers still require the native local action. */
export function relayLots(buildings:readonly Building[],time:number):RelayLot[]{
  const groups=new Map<string,RelayLot>();
  for(const b of buildings){
    const lot=production(b,time);
    if(!lot)continue;
    const {recipe}=lot,seconds=Math.ceil(lot.remaining),key=recipe.job+':'+(seconds===0?'mature':'pending');
    const group=groups.get(key);
    if(group){group.count++;group.amount+=recipe.amount;group.minSeconds=Math.min(group.minSeconds,seconds);group.maxSeconds=Math.max(group.maxSeconds,seconds);}
    else groups.set(key,{job:recipe.job,name:recipe.name,output:recipe.output,amount:recipe.amount,count:1,minSeconds:seconds,maxSeconds:seconds});
  }
  return [...groups.values()];
}
export function relayLotText(lot:RelayLot):string{
  const mature=lot.maxSeconds===0,subject=lot.count===1?'Lot'+(mature?' mûr':' en cours'):lot.count+' lots'+(mature?' mûrs':' en cours');
  const output=lot.amount+' '+(lot.output==='baies'?'baies':lot.output+(lot.amount>1?'s':''));
  const range=lot.minSeconds===lot.maxSeconds?String(lot.maxSeconds):lot.minSeconds+'–'+lot.maxSeconds;
  return subject+' · '+lot.name+' · '+output+' · '+(mature?'Retrait sur place, selon place disponible.':range+' s jeu');
}
export function shoreRelays(s:State,excursionActive=false){
  if(excursionActive||!s.shoalVisited||!navigationUnlocked(s)||atSea(s))return null;
  const dockStones=worldCableStatus(s).auQuai;
  return (['home','shoal'] as const).map(id=>{
    const buildings=s.buildings.filter(b=>legacyBuildingShore(b)===id);
    const fires=buildings.filter(b=>b.kind==='feu');
    const covered=fires.some(f=>(id==='home'&&dist(f,s.shelter)<REFUGE_FIRE_RADIUS)||
      buildings.some(b=>b.kind==='toit'&&dist(f,b)<FIRE_COVER_RADIUS));
    const box=buildings.find(b=>b.kind==='casier');
    const stock=box?Object.fromEntries(crateResources.map(k=>[k,box.crate?.[k]??0])) as Record<typeof crateResources[number],number>:null;
    const lots=relayLots(buildings,s.t);
    return {id,shelter:covered?'covered':fires.length?'fire':'none',stock,basalt:id==='shoal'?knownBasalt(s):null,
      ...(lots.length?{lots}:{}),
      ...(id==='shoal'&&dockStones>0?{dockStones}:{}),
      ...(id==='shoal'&&(knownBasalt(s)!==null||s.carrelet?.state.block.place==='mounted')?{defile:true as const}:{})};
  });
}
const compass=['N','NE','E','SE','S','SO','O','NO'];
export function mapAzimuth(a:number){return ((180-a*180/Math.PI)%360+360)%360;}
export function mapHeading(a:number){return compass[Math.round(mapAzimuth(a)/45)%8];}
export function mapRange(me:{x:number;y:number},mark:{x:number;y:number},scale:number){
  const dx=mark.x-me.x,dy=mark.y-me.y,metres=Math.round(Math.hypot(dx,dy)/scale);
  return metres<1?'Ici':metres+' m · '+mapHeading(Math.atan2(dx,dy));
}
export const homeMapScale=scale;

const inks = {
  shoal:[[0,201,187,154],[1.3,154,166,154],[4,110,135,138],[9,193,195,174]],
  home:[[0,220,199,154],[1.5,179,174,128],[4.5,134,148,107],[9,200,189,145]]
} as const;
/** Elevation tint plus NW raking light. Input gradients are metres per horizontal metre. */
export function inkRelief(island:IslandId,h:number,dx:number,dz:number):readonly number[]{
  const ramp=inks[island];
  const i=h<ramp[1][0]?0:h<ramp[2][0]?1:2,lo=ramp[i],hi=ramp[i+1];
  const k=Math.max(0,Math.min(1,(h-lo[0])/(hi[0]-lo[0])));
  const light=32*Math.tanh((dx*.63+dz*.78)*1.5);
  return [1,2,3].map(channel=>Math.max(0,Math.min(255,Math.round(lo[channel]+(hi[channel]-lo[channel])*k+light))));
}
