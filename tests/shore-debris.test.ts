import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { tileShoreDebris } from '../src/shore-debris.ts';

const axis = new T.Vector3(0, 1, 0);
const matrix = new T.Matrix4(), tint = new T.Color(), pos = new T.Vector3();
const at = (mesh: T.InstancedMesh, i: number, x: number, y: number, z: number, angle: number, size: number) => {
  mesh.setMatrixAt(i, matrix.compose(pos.set(x, y, z), new T.Quaternion().setFromAxisAngle(axis, angle),
    new T.Vector3(size, size, size)));
  mesh.setColorAt(i, tint.setRGB(.25 + i / 900, .62 - i / 900, .41 + i / 1400));
};

function signatures(batches: T.InstancedMesh[]) {
  return batches.flatMap(mesh => Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, matrix);
    mesh.getColorAt(i, tint);
    return JSON.stringify([matrix.toArray(), tint.toArray()]);
  })).sort();
}

test('les débris gardent leurs 210 matrices et couleurs bit pour bit, sans créer un matériau', () => {
  const source = new T.InstancedMesh(new T.IcosahedronGeometry(.63, 0), new T.MeshStandardMaterial(), 214);
  for (let i = 0; i < source.count; i++) {
    const x = (i % 23 - 11) * 5.7, z = (Math.floor(i / 23) - 5) * 12.64;
    at(source, i, x, .49 + (i % 7) * .06, z, i * .203, .67 + (i % 17) / 24);
  }
  source.count = 210;
  const before = signatures([source]);
  const tiles = tileShoreDebris(source);
  assert.ok(tiles.length > 10);
  assert.equal(tiles.reduce((sum, tile) => sum + tile.count, 0), 210);
  assert.deepEqual(signatures(tiles), before);
  assert.deepEqual(signatures([source]), before);
  for (const tile of tiles) {
    assert.equal(tile.geometry, source.geometry);
    assert.equal(tile.material, source.material);
    assert.equal(tile.frustumCulled, true);
    const origins = new Set<string>();
    for (let i = 0; i < tile.count; i++) {
      tile.getMatrixAt(i, matrix);
      origins.add(`${Math.floor(matrix.elements[12] / 17)}:${Math.floor(matrix.elements[14] / 17)}`);
    }
    assert.equal(origins.size, 1);
  }
});

test('les tuiles englobent les pointes des débris qui débordent des séparations ±17 m', () => {
  const source = new T.InstancedMesh(new T.BoxGeometry(1.7, .36, 1.1), new T.MeshStandardMaterial(), 4);
  at(source, 0, 16.96, .25, 16.99, .56, 1.05);
  at(source, 1, 17.04, .25, 17.02, .38, 1.04);
  at(source, 2, -17.04, .25, -17.02, -.38, 1.04);
  at(source, 3, -16.96, .25, -16.99, -.56, 1.05);
  const tiles = tileShoreDebris(source);
  assert.equal(tiles.length, 4);
  const viewport = new T.OrthographicCamera(-.24, .24, .24, -.24, .1, 8);
  viewport.up.set(0, 0, -1);
  const clip = new T.Matrix4(), frustum = new T.Frustum();
  const vertices = source.geometry.getAttribute('position');
  let visibleFragments = 0, excludedTests = 0;
  for (const tile of tiles) {
    assert.ok(tile.boundingSphere, 'vue entière, pas de limites de cellule coupant la géométrie');
    tile.updateMatrixWorld(true);
    tile.getMatrixAt(0, matrix);
    const points = Array.from({ length: vertices.count }, (_, i) =>
      new T.Vector3().fromBufferAttribute(vertices, i).applyMatrix4(matrix));
    for (const p of points) {
      assert.ok(tile.boundingSphere.distanceToPoint(p) <= 1e-6);
    }
    for (const side of [-1, 1]) for (let i = 0; i <= 30; i++) {
      const x = side * (15.8 + .08 * i), z = side * (17.7 - .08 * i);
      viewport.position.set(x, 4, z);
      viewport.lookAt(x, 0, z);
      viewport.updateMatrixWorld();
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(viewport.projectionMatrix, viewport.matrixWorldInverse));
      const canDraw = frustum.intersectsObject(tile);
      if (points.some(p => frustum.containsPoint(p))) {
        visibleFragments++;
        assert.ok(canDraw, 'aucune pointe visible ne peut être écartée au passage de la limite');
      }
      if (!canDraw) excludedTests++;
    }
  }
  assert.ok(visibleFragments > 8 && excludedTests > 50, 'le balai traverse les tuiles et teste aussi leur vraie exclusion');
});
