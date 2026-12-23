import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { shoalWorldHeight as shoalHeight, shoalLandmarks, shoalRadius, type ShoalPoint } from '../src/shoal.ts';
import { makeShoalVisual as makeNativeShoalVisual } from '../src/shoal-visual.ts';
import {aiguillesCalcaireName} from '../src/calcaire-visual.ts';
import {loadCalcaire} from './calcaire-fixture.ts';
const {model}=await loadCalcaire();
const makeShoalVisual=(seed:number,detail:'visite'|'silhouette')=>makeNativeShoalVisual(seed,detail,undefined,model.AiguilleCalcaire);

const meshes = (g: T.Group) => g.children.filter(o => o instanceof T.Mesh);
function counts(g: T.Group) {
  return meshes(g).reduce((a, m) => ({
    calls: a.calls + 1,
    triangles: a.triangles + (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3
      * (m instanceof T.InstancedMesh ? m.count : 1),
  }), { calls: 0, triangles: 0 });
}

test('la silhouette ne rend que le relief ; la visite ajoute trois lots instanciés sous budget', () => {
  const far = makeShoalVisual(42, 'silhouette'), near = makeShoalVisual(42, 'visite');
  const a = counts(far), b = counts(near);
  assert.ok(a.calls === 1 && a.triangles > 1_000 && a.triangles <= 2_000);
  assert.ok(b.calls === 4 && b.triangles > a.triangles && b.triangles <= 10_000);
  assert.equal(meshes(near).filter(m => m instanceof T.InstancedMesh && m.count > 0).length, 3);
  for (const mesh of [...meshes(far), ...meshes(near)]) {
    assert.ok(!mesh.castShadow && !Array.isArray(mesh.material));
    assert.equal(Boolean((mesh.material as T.MeshStandardMaterial).map),mesh.name===aiguillesCalcaireName,'seul vrai GLB calcaire utilise son atlas');
  }
});

test('les sommets suivent les hauteurs réelles, avec une vraie rive et un parcours visible sans trou', () => {
  for (const seed of [0, 21, 42]) {
    const far = makeShoalVisual(seed, 'silhouette'), near = makeShoalVisual(seed, 'visite');
    for (const group of [far, near]) {
      assert.deepEqual(group.position.toArray(), [0, 0, 0]);
      const terrain = meshes(group)[0], p = terrain.geometry.attributes.position;
      let shoreCount = 0, max = 0;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const error = Math.abs(y - shoalHeight(seed, x, z));
        assert.ok(error < 0.00005, `graine ${seed}, sommet ${i}, erreur de hauteur ${error}`);
        if (y < 0.0001 && Math.abs(Math.hypot(x, z) - shoalRadius(seed, Math.atan2(z, x))) < 0.003) shoreCount++;
        max = Math.max(max, y);
      }
      assert.ok(shoreCount > 50 && max > 8, `graine ${seed}: rive ou crête perdue`);
      const tris = terrain.geometry.index;
      assert.ok(tris);
      for (let i = 0; i < tris.count; i += 3) {
        const face = [0, 1, 2].map(j => {
          const v = tris.getX(i + j);
          return { x: p.getX(v), z: p.getZ(v) };
        });
        if (face.some(v => Math.hypot(v.x, v.z) > 4)) continue;
        const sides = face.map((v, j) => Math.hypot(v.x - face[(j + 1) % 3].x, v.z - face[(j + 1) % 3].z));
        assert.ok(Math.min(...sides) / Math.max(...sides) > 0.37, 'facette en aiguille au centre du goulet');
      }
    }
    const { landing, plateau, reserve } = shoalLandmarks(seed), ray = new T.Raycaster();
    const terrain = meshes(near)[0];
    near.updateMatrixWorld(true);
    for (const [a, b] of [[landing, plateau], [plateau, reserve]]) {
      for (let i = 0; i <= 25; i++) {
        const x = T.MathUtils.lerp(a.x, b.x, i / 25), z = T.MathUtils.lerp(a.z, b.z, i / 25);
        ray.set(new T.Vector3(x, 20, z), new T.Vector3(0, -1, 0));
        const hits = ray.intersectObject(terrain);
        assert.ok(hits[0], `graine ${seed}: trou au sol en ${x}, ${z}`);
        assert.ok(Math.abs(hits[0].point.y - shoalHeight(seed, x, z)) < 0.16);
      }
    }
  }
});

test('les décors sont reproductibles, hors gabarit visuel des trajets et sans prise au pointeur', () => {
  const matrix = new T.Matrix4(), pos = new T.Vector3(), ray = new T.Raycaster();
  const bounds = new T.Box3(), near = (a: T.Vector3, b: ShoalPoint) => Math.hypot(a.x - b.x, a.z - b.z);
  for (const seed of [0, 21, 42, -1]) {
    const { landing, plateau, reserve } = shoalLandmarks(seed);
    const [main, ...batches] = meshes(makeShoalVisual(seed, 'visite'));
    const [other, ...repeat] = meshes(makeShoalVisual(seed, 'visite'));
    assert.deepEqual(main.geometry.attributes.color.array, other.geometry.attributes.color.array);
    for (const [idx, mesh] of batches.entries()) {
      assert.ok(mesh instanceof T.InstancedMesh && mesh.count > 0);
      assert.ok(repeat[idx] instanceof T.InstancedMesh);
      assert.deepEqual(mesh.instanceMatrix.array, (repeat[idx] as T.InstancedMesh).instanceMatrix.array);
      mesh.geometry.computeBoundingBox();
      assert.ok(mesh.geometry.boundingBox);
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        bounds.copy(mesh.geometry.boundingBox).applyMatrix4(matrix).getCenter(pos);
        const hx = Math.max(pos.x - bounds.min.x, bounds.max.x - pos.x);
        const hz = Math.max(pos.z - bounds.min.z, bounds.max.z - pos.z);
        assert.ok(Math.abs(pos.x - plateau.x) - hx > plateau.halfWidth || Math.abs(pos.z - plateau.z) - hz > plateau.halfDepth);
        for (const [a, b] of [[landing, plateau], [plateau, reserve]]) {
          for (let j = 0; j <= 32; j++) {
            const pt = { x: T.MathUtils.lerp(a.x, b.x, j / 32), z: T.MathUtils.lerp(a.z, b.z, j / 32) };
            assert.ok(near(pos, pt) > 1.65 + Math.hypot(hx, hz));
          }
        }
        ray.set(new T.Vector3(pos.x, 20, pos.z), new T.Vector3(0, -1, 0));
        assert.equal(ray.intersectObject(mesh).length, 0);
      }
    }
  }
});

test('32 graines : les côtes ajoutées gardent la silhouette sous 2 000 triangles', ()=>{
  for(let seed=0;seed<32;seed++){
    const far=makeShoalVisual(seed,'silhouette');
    const budget=counts(far);
    assert.equal(budget.calls,1);
    assert.ok(budget.triangles>1_000&&budget.triangles<=2_000,`graine ${seed}: ${budget.triangles}`);
    const mesh=meshes(far)[0], vectors=mesh.geometry.attributes.position;
    let cloches=0,riveBasse=0;
    for(let i=0;i<vectors.count;i++){
      const x=vectors.getX(i),y=vectors.getY(i),z=vectors.getZ(i);
      if(x<-23&&z<-12&&y>4)cloches++;
      if(z>24&&y>.3)riveBasse++;
    }
    assert.ok(cloches>=4&&riveBasse>=4,`graine ${seed}: falaise ${cloches}, rive basse ${riveBasse}`);
    mesh.geometry.dispose();(mesh.material as T.Material).dispose();
  }
});

test('les abords des ouvrages conservent le relief réel et la passe de la Cité reste ouverte',()=>{
  for(const seed of [42,233]){
    const terrain=meshes(makeShoalVisual(seed,'visite'))[0], sign=seed%2===0?1:-1;
    const ray=new T.Raycaster();
    for(const [x,z] of [[-25,-15],[-25,-10],[1,33],[-15,36.4],[34,8.5*sign],[37.1,8.5*sign],[42,8.5*sign],[43.5,17.4*sign]]){
      ray.set(new T.Vector3(x,20,z),new T.Vector3(0,-1,0));
      const hit=ray.intersectObject(terrain)[0];
      assert.ok(hit,`trou à ${seed} ${x}/${z}`);
      assert.ok(Math.abs(hit.point.y-shoalHeight(seed,x,z))<.32,`écart à ${seed} ${x}/${z}`);
    }
    ray.set(new T.Vector3(37.7,20,13.55*sign),new T.Vector3(0,-1,0));
    assert.equal(ray.intersectObject(terrain).length,0);
  }
});
