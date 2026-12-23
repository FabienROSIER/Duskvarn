import {test} from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {massifIsland,initialMassifProfile,type MassifSite} from '../src/massif-terrain.ts';import {dentIsland} from '../src/dent-terrain.ts';
import {makeAlpineReliefTile,type AlpineSite} from '../src/massif-native-terrain.ts';
import {Vector3} from 'three';
const base=massifIsland(42),p=base.center;
const controlled=(y:number,slope=0):MassifSite=>({...base,height:(q)=>y+slope*(q.x-p.x)});
function sample(site:AlpineSite,x=p.x,z=p.z){
 const mesh=makeAlpineReliefTile(site,x,z,'near'),geo=mesh.geometry,positions=geo.attributes.position!,colors=geo.attributes.color!;
 try{for(let i=0;i<positions.count;i++)if(positions.getX(i)===x&&positions.getZ(i)===z)return new Vector3(colors.getX(i),colors.getY(i),colors.getZ(i));throw Error('sample absent');}
 finally{geo.dispose();mesh.material.dispose();}
}
test('Massif visual snowline is a continuous pigment transition, not a hard height band',()=>{
 const below=sample(controlled(base.snowline-.01)),above=sample(controlled(base.snowline+.01));assert.ok(below.distanceTo(above)<.06,`abrupt pigment step ${below.distanceTo(above)}`);
});
test('actual steep snowy grade exposes neutral slate; gentle grade keeps snow, no extra geometry',()=>{
 const flat=sample(controlled(28)),steep=sample(controlled(28,1.3));
 assert.ok(flat.z-flat.x>.06,'gentle snow has a cold tone');assert.ok(steep.z-steep.x<.08,`steep grade remains painted blue snow: ${steep.toArray()}`);
 assert.ok(flat.length()>steep.length()*1.7,'exposed rock face clearly darker than accumulated snow');
});
const expected={
 '42-massif-near':'58c5d520a7ee270959b4787844d8ea3d5f4c16c12b6169f883e5b28f016089a5',
 '42-massif-distant':'155bea45eb861f9a7234ee0775bfd661c82bf3552dda1d53b02bad268eef0c8e',
 '42-dent-near':'99c7433aefea0145567569de9406b2d2ad8144464814da7940f4448b37f769a2',
 '42-dent-distant':'12068db72d9e663bc88b93c15d05e0f1d0745161319a3de4388b8dda5745f0a2',
 '317-massif-near':'e3a9403dac9bb6bc0a4ec91c61ad3e43f3bc4f554e4522a3e9dc8f69a1ff9710',
 '317-massif-distant':'f77fdf6bc55cc76d3386e196fcd25d70215adf6eda1f0a505ccc7439842bb3e4',
 '317-dent-near':'281620e0b793656ec3808356d192342b7121834e2700f6b53ae4e6c9955d70ac',
 '317-dent-distant':'09da91b17b25ef7eb6216cd39ef22c2a6f4f5c56868fe5f83c0e5b9751b2f8e3',
} as const;
test('near/far native Massif geometry and entire Dent tile bytes remain exactly as parent',()=>{
 for(const seed of [42,317] as const)for(const kind of ['massif','dent'] as const)for(const detail of ['near','distant'] as const){
  const site=kind==='massif'?massifIsland(seed,initialMassifProfile(seed)):dentIsland(seed),mesh=makeAlpineReliefTile(site,site.center.x-24,site.center.z,detail),g=mesh.geometry;
  try{const hash=createHash('sha256');for(const a of [g.attributes.position!,g.attributes.normal!,g.index!,...(kind==='dent'?[g.attributes.color!]:[])])hash.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));assert.equal(hash.digest('hex'),expected[`${seed}-${kind}-${detail}`]);}
  finally{g.dispose();mesh.material.dispose();}
 }
});
test('native world-space pigment is identical at shared near/distant tile boundaries in both profiles',()=>{
 for(const seed of [42,317]){const site=massifIsland(seed,initialMassifProfile(seed)),x0=site.center.x-24,z0=site.center.z;
  const near=makeAlpineReliefTile(site,x0,z0,'near'),far=makeAlpineReliefTile(site,x0+24,z0,'distant');
  function edge(mesh:typeof near){const p=mesh.geometry.attributes.position!,c=mesh.geometry.attributes.color!,o=new Map<number,number[]>();for(let i=0;i<p.count;i++)if(p.getX(i)===x0+24)o.set(p.getZ(i),[p.getY(i),c.getX(i),c.getY(i),c.getZ(i)]);return o;}
  try{const a=edge(near),b=edge(far);assert.equal(a.size,25);assert.equal(b.size,25);for(const [z,c] of a)assert.deepEqual(b.get(z),c,`seam at ${seed}/${z}`);}finally{near.geometry.dispose();far.geometry.dispose();near.material.dispose();far.material.dispose();}
 }
});
