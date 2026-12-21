import {clochesInset} from './cloches.ts';
import * as T from 'three';
import { shoalWorldHeight as shoalHeight, shoalLandmarks, shoalInland, type ShoalLandmarks, type ShoalPoint } from './shoal.ts';

type Detail = 'silhouette' | 'visite';
type Stamp = { x: number; y: number; z: number; a: number; sx: number; sy: number; sz: number; shade: number };

/** Per island, without the global sea, lighting or a shadow pass. */
export const SHOAL_VISUAL_BUDGET = {
  silhouette: { drawCalls: 1, triangles: 2_000 },
  visite: { drawCalls: 4, triangles: 10_000 },
} as const;

const tau = 2 * Math.PI;
const pigment = {
  shale: new T.Color(0x4c4a55), basalt: new T.Color(0x30374a), cleave: new T.Color(0x546173),
  seam: new T.Color(0x747687), honey: new T.Color(0xb7a381), path: new T.Color(0x93806c),
  wetShingle: new T.Color(0x52636c), frost: new T.Color(0xb7b9b2), lichen: new T.Color(0x858465),
  twig: new T.Color(0x494836), leaf: new T.Color(0x7d8956), tip: new T.Color(0xb3a67a),
};

function roll(seed: number, i: number, channel: number) {
  let x = (seed ^ Math.imul(i + 1, 0x9e3779b9) ^ Math.imul(channel + 1, 0x7feb352d)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
}

const fade = (v: number, lo: number, hi: number) => T.MathUtils.smoothstep(v, lo, hi);

function segmentDistance(x: number, z: number, a: ShoalPoint, b: ShoalPoint) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const t = T.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
}

function cutDistance(x: number, z: number, l: ShoalLandmarks) {
  return Math.min(segmentDistance(x, z, l.landing, l.plateau), segmentDistance(x, z, l.plateau, l.reserve));
}

function incline(seed: number, x: number, z: number) {
  const dx = shoalHeight(seed, x + 0.48, z) - shoalHeight(seed, x - 0.48, z);
  const dz = shoalHeight(seed, x, z + 0.48) - shoalHeight(seed, x, z - 0.48);
  return Math.hypot(dx, dz) / 0.96;
}

function paint(c: T.Color, seed: number, i: number, x: number, y: number, z: number, coast: number, l: ShoalLandmarks) {
  const slope = incline(seed, x, z);
  const warp = Math.sin(x * 0.34 + z * 0.21) * 0.16 + Math.sin(z * 0.91 - x * 0.49) * 0.11;
  const layer = y + x * 0.047 - z * 0.038 + warp;
  const vein = Math.max(1 - fade(Math.abs(layer - 2.85), 0.12, 0.48),
    1 - fade(Math.abs(layer - 5.7), 0.16, 0.57), 1 - fade(Math.abs(layer - 7.72), 0.08, 0.35));
  const wall = Math.max(fade(slope, 0.35, 1.15), fade(y, 4.65, 8.15) * 0.77);
  const dust = (1 - wall) * fade(Math.sin(x * 0.34 - z * 0.41) + Math.cos(x * 0.22 + z * 0.44), -0.15, 1.95);
  c.copy(pigment.shale).lerp(pigment.basalt, wall * 0.94).lerp(pigment.cleave, vein * (0.25 + 0.48 * wall));
  c.lerp(pigment.seam, vein * wall * 0.27).lerp(pigment.lichen, dust * 0.37);
  // The actual landing is a warm fan of shingle, not a flat path decal in the sea.
  const entry = 1 - fade(Math.hypot((x - l.landing.x) * 0.67, (z - l.landing.z) * 1.21), 1.5, 6.7);
  const lip = (1 - fade(coast, 0.8, 4.5)) * (1 - wall * 0.65);
  c.lerp(pigment.honey, Math.max(lip * 0.33, entry * (1 - fade(y, 0.78, 1.53)) * 0.91));
  c.lerp(pigment.wetShingle, 0.63 * (1 - fade(y, 0.06, 0.4)));
  const trail = (1 - fade(cutDistance(x, z, l) + warp * 1.15, 0.6, 2.35)) * (1 - wall);
  c.lerp(pigment.path, trail * 0.65);
  c.lerp(pigment.frost, fade(y, 8.15, 10.1) * (1 - wall * 0.61) * 0.29);
  c.multiplyScalar(0.9 + roll(seed, i, 4) * 0.19);
}

function relief(seed: number, l: ShoalLandmarks, detail: Detail) {
  const step = detail === 'silhouette' ? 1.74 : 0.84;
  // Cover the east quay through x=44 with one extra cell for coast clipping.
  const cols = Math.ceil(90 / step) + 1, rows = Math.ceil(85 / step) + 1;
  const positions: number[] = [], colors: number[] = [], index: number[] = [];
  const tint = new T.Color();
  const chalk=new T.Color(0xdfc380), strata=new T.Color(0xf8e7af);
  const inland = (x: number, z: number) => shoalInland(seed,x,z);
  const push = (x: number, z: number, coast: number) => {
    const vertex = positions.length / 3;
    const height = shoalHeight(seed, x, z);
    paint(tint, seed, vertex, x, height, z, coast, l);
    if(x>26&&height<1.6)tint.lerp(new T.Color(0xd0c3a0),Math.min(1,(x-26)/7)*.85);
    if(z>15&&height<1.6)tint.lerp(new T.Color(0x7f8e59),Math.min(1,(z-15)/9)*.82);
    const dale=clochesInset(x,z);
    if(dale>0)tint.lerp(chalk,Math.min(1,dale/2.5)*.8).lerp(strata,Math.max(0,Math.sin(height*7+x*.19))*.24);
    positions.push(x, height, z);
    colors.push(tint.r, tint.g, tint.b);
    return vertex;
  };

  // Clip short, nearly isotropic grid faces at the actual shore, rather than fanning skinny triangles from the centre.
  const samples = Array.from({ length: cols * rows }, (_, i) => {
    // Offset the near samples so the eastern quay slope is represented before the clip.
    const x = (i % cols - (cols - 1) / 2 + (roll(seed, i, 0) - 0.5) * 0.23) * step + (detail === 'visite' ? .22 : 0);
    const z = (Math.floor(i / cols) - (rows - 1) / 2 + (roll(seed, i, 1) - 0.5) * 0.23) * step;
    const coast = inland(x, z);
    return { x, z, coast, vertex: coast > 0 ? push(x, z, coast) : -1 };
  });
  const edges = new Map<number, number>();
  const crossing = (i: number, j: number) => {
    const key = Math.min(i, j) * samples.length + Math.max(i, j);
    const previous = edges.get(key);
    if (previous !== undefined) return previous;
    const [a, b] = samples[i].coast > 0 ? [samples[i], samples[j]] : [samples[j], samples[i]];
    let land = 0, sea = 1;
    for (let n = 0; n < 16; n++) {
      const t = (land + sea) / 2;
      if (inland(T.MathUtils.lerp(a.x, b.x, t), T.MathUtils.lerp(a.z, b.z, t)) > 0) land = t;
      else sea = t;
    }
    const t = (land + sea) / 2;
    const v = push(T.MathUtils.lerp(a.x, b.x, t), T.MathUtils.lerp(a.z, b.z, t), 0);
    edges.set(key, v);
    return v;
  };
  const face = (a: number, b: number, c: number) => {
    const va = samples[a].vertex, vb = samples[b].vertex, vc = samples[c].vertex;
    if (va >= 0 && vb >= 0 && vc >= 0) { index.push(va, vb, vc); return; }
    if (va < 0 && vb < 0 && vc < 0) return;
    const triangle = [a, b, c], inside: number[] = [];
    for (let i = 0; i < 3; i++) {
      const from = triangle[i], to = triangle[(i + 1) % 3];
      const vertex = samples[from].vertex;
      if (vertex >= 0) inside.push(vertex);
      if ((vertex >= 0) !== (samples[to].vertex >= 0)) inside.push(crossing(from, to));
    }
    index.push(inside[0], inside[1], inside[2]);
    if (inside.length === 4) index.push(inside[0], inside[2], inside[3]);
  };
  for (let z = 0; z < rows - 1; z++) {
    for (let x = 0; x < cols - 1; x++) {
      const a = z * cols + x, b = a + cols, c = a + 1, d = b + 1;
      if ((x + z) % 2) { face(a, b, c); face(b, d, c); }
      else { face(a, b, d); face(a, d, c); }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, flatShading: true }));
  mesh.name = 'Goulet noir / relief';
  return mesh;
}

export function basaltSliver() {
  const geo = new T.CylinderGeometry(0.60, 0.83, 1, 7, 2);
  const pos = geo.attributes.position, ink = new T.Color(), colors: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x);
    const chipped = 0.94 + Math.sin(a * 3 + 0.64) * 0.13 + Math.cos(a * 5 + 0.37) * 0.07;
    const top = y + 0.5;
    pos.setXYZ(i, x * chipped + top * 0.20, y * 0.76 + 0.27 + top * (x * 0.18 - z * 0.18), z * chipped - top * 0.10);
    ink.copy(pigment.basalt).lerp(pigment.cleave, 0.25 + top * 0.37 + Math.cos(a * 2) * 0.13);
    if (top > 0.35 && top < 0.75) ink.lerp(pigment.seam, 0.23);
    colors.push(ink.r, ink.g, ink.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.clearGroups();
  geo.computeVertexNormals();
  return geo;
}

export function bentTuft() {
  const points: number[] = [], colors: number[] = [], index: number[] = [];
  const tint = new T.Color();
  for (let blade = 0; blade < 7; blade++) {
    const a = blade * 2.399963, ca = Math.cos(a), sa = Math.sin(a), base = points.length / 3;
    const height = 0.42 + 0.30 * Math.cos(blade * 1.16) ** 2;
    for (let row = 0; row <= 3; row++) {
      const t = row / 3;
      const tipward = t * t;
      const x = (0.095 + 0.28 * t) * ca + 0.12 * tipward, z = (0.095 + 0.21 * t) * sa + 0.49 * tipward;
      const half = [0.038, 0.081, 0.048, 0.005][row];
      tint.copy(pigment.twig).lerp(pigment.leaf, fade(t, 0, 0.68)).lerp(pigment.tip, fade(t, 0.55, 1) * 0.72);
      for (const sign of [-1, 1]) {
        points.push(x + sa * half * sign, t * height, z - ca * half * sign);
        colors.push(tint.r, tint.g, tint.b);
      }
      const i = base + row * 2;
      if (row < 3) index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function canDress(x: number, z: number, l: ShoalLandmarks) {
  if (Math.abs(x - l.plateau.x) < l.plateau.halfWidth + 1.45 && Math.abs(z - l.plateau.z) < l.plateau.halfDepth + 1.45) return false;
  return cutDistance(x, z, l) > 3.25 && Math.hypot(x - l.landing.x, z - l.landing.z) > 3.6
    && Math.hypot(x - l.reserve.x, z - l.reserve.z) > 3.2;
}

function stoneStamps(seed: number, l: ShoalLandmarks): Stamp[] {
  const result: Stamp[] = [];
  for (let i = 0; i < 114 && result.length < 39; i++) {
    const north = i % 3 !== 0, across = roll(seed, i, 5);
    const x = -17 + across * 34;
    const z = north ? l.ridge.z + (x - l.ridge.x) * Math.tan(l.ridge.bearing) + (roll(seed, i, 6) - 0.5) * 5.3
      : 7.65 + (roll(seed, i, 6) - 0.5) * 3.0;
    const y = shoalHeight(seed, x, z);
    if (y < (north ? 3.3 : 1.9) || !canDress(x, z, l) || result.some(p => Math.hypot(p.x - x, p.z - z) < 0.87)) continue;
    const scale = 0.35 + roll(seed, i, 7) * 0.47;
    result.push({ x, y: y - 0.14, z, a: tau * roll(seed, i, 8), sx: scale * 1.22, sz: scale * 0.77,
      sy: scale * (1.19 + roll(seed, i, 9) * 0.43), shade: 0.80 + roll(seed, i, 10) * 0.35 });
  }
  return result;
}

function tuftStamps(seed: number, l: ShoalLandmarks): Stamp[] {
  const result: Stamp[] = [];
  for (let i = 0; i < 175 && result.length < 14; i++) {
    const x = -21 + roll(seed, i, 11) * 43;
    const z = (i % 3 === 0 ? -1 : 1) * (3.3 + roll(seed, i, 12) * 7.9);
    const y = shoalHeight(seed, x, z);
    if (y < 0.63 || y > 3.64 || incline(seed, x, z) > 0.74 || !canDress(x, z, l) ||
      result.some(p => Math.hypot(p.x - x, p.z - z) < 1.3)) continue;
    const scale = 0.60 + roll(seed, i, 13) * 0.56;
    result.push({ x, y: y - 0.018, z, a: (roll(seed, i, 14) - 0.5) * 0.67, sx: scale, sy: scale, sz: scale,
      shade: 0.84 + roll(seed, i, 15) * 0.31 });
  }
  return result;
}

function batch(name: string, geo: T.BufferGeometry, stamps: Stamp[], leaves = false) {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true,
    side: leaves ? T.DoubleSide : T.FrontSide });
  const mesh = new T.InstancedMesh(geo, mat, stamps.length);
  const pose = new T.Object3D(), tint = new T.Color();
  mesh.name = name;
  mesh.userData.decorationOnly = true;
  mesh.raycast = () => {}; // These meshes are scenic; they are never picking or collision targets.
  for (const [i, stamp] of stamps.entries()) {
    pose.position.set(stamp.x, stamp.y, stamp.z);
    pose.rotation.y = stamp.a;
    pose.scale.set(stamp.sx, stamp.sy, stamp.sz);
    pose.updateMatrix();
    mesh.setMatrixAt(i, pose.matrix);
    mesh.setColorAt(i, tint.setScalar(stamp.shade));
  }
  mesh.computeBoundingSphere();
  return mesh;
}

/** Builds scenery at the local origin. Caller supplies sea and lights and owns GPU resource disposal. */
export function makeShoalVisual(seed: number, detail: Detail, models?:{basalt:T.BufferGeometry,bent:T.BufferGeometry}): T.Group {
  seed >>>= 0;
  const group = new T.Group(), l = shoalLandmarks(seed);
  group.name = `${l.name} / ${detail}`;
  group.add(relief(seed, l, detail));
  if (detail === 'visite') {
    const side=(seed>>>0)%2===0?1:-1;
    const stone=new T.MeshStandardMaterial({color:0xf2e5bc,roughness:.92,flatShading:true});
    const pillars=new T.InstancedMesh(new T.CylinderGeometry(.24,.62,1,6),stone,3);
    const shape=new T.Object3D();
    for(const [i,[x,z,h]] of [[19,-5.7,2.4],[32,-7.2,3.8],[36,-7.2,2.85]].entries()){
      shape.position.set(x,shoalHeight(seed,x,z*side)+h/2-.2,z*side);
      shape.scale.set(1,h,1);shape.rotation.z=(i-1)*.11;shape.updateMatrix();pillars.setMatrixAt(i,shape.matrix);
    }
    pillars.name='Aiguilles blanches · bord extérieur de la corniche';
    pillars.raycast=()=>{};group.add(pillars);

    group.add(batch('Basalte ébréché', models?.basalt??basaltSliver(), stoneStamps(seed, l)),
      batch('Herbes couchées vers le sud', models?.bent??bentTuft(), tuftStamps(seed, l), true));
  }
  return group;
}
