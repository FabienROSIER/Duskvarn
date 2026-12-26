import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {massifIsland} from '../src/massif-terrain.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {makeAlpineReliefTile,makeAlpineTerrainLayer} from '../src/massif-native-terrain.ts';
import {MASSIF_SURFACE_BASE64,MASSIF_SURFACE_SHA,MASSIF_SURFACE_PNG_SHA} from '../src/massif-surface-baked.ts';
import {createMassifSurfaceMaterial,hasMassifSurface,massifMaterialCurrent,massifSurfaceMeshCurrent,MASSIF_SURFACE_PERIOD} from '../src/massif-surface-material.ts';
const sha=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const bytes=(a:ArrayBufferView)=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
test('authored Blender mask exact bytes, RG neutral mean, true repeat',()=>{
 const raw=Buffer.from(MASSIF_SURFACE_BASE64,'base64');assert.equal(raw.length,512*512*2);assert.equal(sha(raw),MASSIF_SURFACE_SHA);
 assert.equal(sha(readFileSync(new URL('../art/massif-surface-v3/surface-rg.png',import.meta.url))),MASSIF_SURFACE_PNG_SHA);
 for(const k of [0,1]){let mean=0,ss=0;for(let i=k;i<raw.length;i+=2){mean+=raw[i]!;ss+=raw[i]!**2;}mean/=512*512;ss=Math.sqrt(ss/(512*512)-mean*mean);assert.ok(Math.abs(mean-127.5)<.2);assert.ok(ss>35&&ss<55);}
 const m=createMassifSurfaceMaterial();assert.equal(massifMaterialCurrent(m,true),true);assert.equal(hasMassifSurface(m),true);const old=m.onBeforeCompile;m.onBeforeCompile=()=>{};assert.equal(massifMaterialCurrent(m),false);m.onBeforeCompile=old;assert.equal(massifMaterialCurrent(m,true),true);m.dispose();assert.equal(massifMaterialCurrent(m),false);
});
test('Massif actual texture UV/cover on unchanged native near/distant tiles and exact shared coordinates; Dent remains ordinary',()=>{
 for(const seed of [42,317]){
 const site=massifIsland(seed,'legacy'),p=site.at(-31,65),layer=makeAlpineTerrainLayer(site,'massif');layer.sync(p,35);
 const tiles=layer.group.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[];assert.ok(tiles.length>10);
 const shared=new Map<string,number[]>();let count=0;
 for(const mesh of tiles){assert.ok(hasMassifSurface(mesh.material));assert.ok(massifMaterialCurrent(mesh.material,true));assert.ok(massifSurfaceMeshCurrent(mesh));
 const match=mesh.name.match(/massif-alpine-terrain-([^:]+):(.+)-(near|distant)$/)!;assert.ok(match);
 const original=makeAlpineReliefTile(site,Number(match[1]),Number(match[2]),match[3] as 'near'|'distant');
 for(const k of ['position','normal','color'])assert.equal(sha(bytes(mesh.geometry.getAttribute(k).array)),sha(bytes(original.geometry.getAttribute(k).array)),mesh.name+' '+k);
 assert.equal(sha(bytes(mesh.geometry.index!.array)),sha(bytes(original.geometry.index!.array)));
 const g=mesh.geometry,pos=g.getAttribute('position'),uv=g.getAttribute('massifUv'),weights=g.getAttribute('massifWeights');assert.equal(uv.count,pos.count);assert.equal(weights.count,pos.count);
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),k=x+':'+z,value=[uv.getX(i),uv.getY(i),weights.getX(i),weights.getY(i)];assert.ok(Math.abs(value[0]!-(x-site.center.x)/MASSIF_SURFACE_PERIOD)<.00001);assert.ok(Math.abs(value[1]!-(z-site.center.z)/MASSIF_SURFACE_PERIOD)<.00001);assert.ok(value[2]!>=0&&value[2]!<=1);const previous=shared.get(k);if(previous){assert.deepEqual(value,previous,k);count++;}else shared.set(k,value);}
 original.geometry.dispose();original.material.dispose();
 }
 assert.ok(count>100);const m=tiles[0]!,old=m.onAfterRender;m.onAfterRender=()=>{};assert.equal(massifSurfaceMeshCurrent(m),false);m.onAfterRender=old;layer.dispose();
 }
 const dent=dentIsland(42),layer=makeAlpineTerrainLayer(dent,'dent');layer.sync(dent.shelter.center,35);for(const mesh of layer.group.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]){assert.ok(!hasMassifSurface(mesh.material));assert.equal(mesh.geometry.getAttribute('massifUv'),undefined);}layer.dispose();
});
