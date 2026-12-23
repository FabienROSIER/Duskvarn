import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canPlace,newWorld,place,step,warmth} from '../src/world.ts';

function glb(name:string){
  const b=readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url));
  const len=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+len));
  function read(i:number){
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
    const fields:Record<string,number>={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},n=fields[a.type];
    const f=a.componentType===5126?[4,(off:number)=>b.readFloatLE(off)] as const:
      a.componentType===5125?[4,(off:number)=>b.readUInt32LE(off)] as const:
      a.componentType===5123?[2,(off:number)=>b.readUInt16LE(off)] as const:
        [1,(off:number)=>b.readUInt8(off)] as const;
    const start=28+len+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??n*f[0];
    return Array.from({length:a.count},(_,j)=>Array.from({length:n},(_,k)=>f[1](start+j*stride+k*f[0])));
  }
  return {doc,read};
}

test('la vraie base UV du foyer conserve ses neuf pierres, trois bûches et cendres, sans lumière intégrée',()=>{
  const {doc,read}=glb('foyer'),orig=glb('rivage').doc;
  const old=orig.accessors[orig.meshes[orig.nodes.find((x:any)=>x.name==='hearth').mesh].primitives[0].attributes.POSITION];
  assert.equal(doc.nodes.length,1);assert.equal(doc.meshes.length,1);
  assert.equal(doc.materials.length,1);assert.equal(doc.images.length,1);
  const n=doc.nodes[0];assert.equal(n.name,'Hearth');
  assert.deepEqual(n.translation??[0,0,0],[0,0,0]);
  assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(n.scale??[1,1,1],[1,1,1]);
  const m=doc.materials[0];assert.deepEqual(m.emissiveFactor??[0,0,0],[0,0,0]);assert.equal(m.emissiveTexture,undefined);
  assert.equal(m.pbrMetallicRoughness.baseColorTexture.index,0);
  assert.equal(doc.meshes[0].primitives.length,1);
  const p=doc.meshes[0].primitives[0],attr=doc.accessors[p.attributes.POSITION];
  assert.ok(attr.min.every((x:number,i:number)=>x>=old.min[i]-.000015),JSON.stringify(attr.min));
  assert.ok(attr.max.every((x:number,i:number)=>x<=old.max[i]+.000015),JSON.stringify(attr.max));
  assert.ok(attr.max[0]-attr.min[0]>=1.50&&attr.max[2]-attr.min[2]>=1.50);
  assert.ok(attr.max[1]>=.34&&attr.min[1]<-.07);
  assert.equal(doc.accessors[p.attributes.TEXCOORD_0].count,attr.count);
  assert.equal(doc.accessors[p.attributes.NORMAL].count,attr.count);
  const v=read(p.attributes.POSITION).map(x=>x.map(c=>c.toFixed(5)).join(','));
  const ind=read(p.indices).map(([i])=>v[i]);
  assert.ok(ind.length/3<=668);
  const links=new Map<string,Set<string>>();
  for(let i=0;i<ind.length;i+=3)for(let k=0;k<3;k++){
    const a=ind[i+k],connect=links.get(a)??new Set<string>();
    for(let j=0;j<3;j++)if(j!==k)connect.add(ind[i+j]);
    links.set(a,connect);
  }
  const islands:string[][]=[];
  for(const key of links.keys()){
    const vox=[key];links.has(key)&&islands.push(vox);
    for(let i=0;i<vox.length;i++){
      const s=links.get(vox[i]);if(!s)continue;
      links.delete(vox[i]);
      for(const q of s)if(links.has(q)&&!vox.includes(q))vox.push(q);
    }
  }
  assert.equal(islands.length,13);
});

test('la même base reçoit un feu sec, noyé puis protégé sans déplacer la cellule',()=>{
  const s=newWorld(42),fire={x:-8,z:8};
  s.bag={bois:12,pierre:8,fibre:4,baies:0};
  Object.assign(s.player,{x:-8,z:5.2,a:0,temp:67});
  s.t=609;s.dawn=true;
  assert.ok(canPlace(s,'feu',fire).ok);assert.ok(place(s,'feu',fire,0).ok);
  assert.deepEqual(warmth(s),{covered:false,fire:true});
  for(let i=0;i<80;i++)step(s,1/60,{x:0,z:0});
  assert.deepEqual(warmth(s),{covered:false,fire:false});
  assert.ok(place(s,'toit',fire,0).ok);
  assert.deepEqual(warmth(s),{covered:false,fire:true});
  assert.equal(s.buildings.filter(b=>b.kind==='feu').length,1);
  assert.deepEqual(s.bag,{bois:5,pierre:5,fibre:1,baies:0});
});

test('un foyer peut être construit allumé au-delà de son rayon de chauffe',()=>{
  const s=newWorld(233);
  s.t=950;s.region='shoal';s.nav={version:1,dock:'shoal',mode:'moored'};
  s.bag={bois:3,pierre:3,fibre:0,baies:0};
  Object.assign(s.player,{x:147.10,z:3.972});
  const result=place(s,'feu',{x:140,z:4},0);
  assert.equal(result.ok,true);
  assert.equal(result.why,'Le foyer est allumé.');
  assert.equal(warmth(s).fire,false);
  Object.assign(s.player,{x:142.40,z:3.972});
  assert.equal(warmth(s).fire,true);
});

test('ancien foyer sans base visible : garde avant rayon de chauffe, sans mutation du carnet',async()=>{
  const {productionAssetBarrier}=await import('../src/construction-display.ts');
  const s=newWorld(42);s.bag={bois:12,pierre:8,fibre:4,baies:0};
  Object.assign(s.player,{x:-8,z:5.2,a:0,temp:55});
  assert.ok(place(s,'feu',{x:-8,z:8},0).ok);
  const ready={jardin:true,scierie:true,feu:false},before=JSON.stringify(s);
  assert.equal(productionAssetBarrier(s,ready,false),true);
  assert.equal(productionAssetBarrier(s,{...ready,feu:true},false),false);
  assert.equal(productionAssetBarrier(s,ready,true),false);
  assert.equal(JSON.stringify(s),before);
  s.player.z=14.01;assert.equal(productionAssetBarrier(s,ready,false),false);
  s.player.z=5.2;s.region='shoal';assert.equal(productionAssetBarrier(s,ready,false),false);
});
