import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {Group, Mesh, BoxGeometry, MeshStandardMaterial, Texture} from 'three';
import {createHeroUpgradePack,heroGearSelection,inspectHeroUpgradePack} from '../src/hero-upgrade-native.ts';
const base=()=>new Group();
const pack=()=>{
 const p=new Group();const m=new MeshStandardMaterial({map:new Texture()});
 for(const name of ['Hache1','Hache2','Pic','Veste']){const mesh=new Mesh(new BoxGeometry(),m);mesh.name=name;p.add(mesh);}
 return p;
};
test('native gear selection preserves prerequisites and exclusive action visibility',()=>{
 const f={armed:true,equippedPic:true,equippedCape:true,lame:true,axe2:true,pick2:true,jacket2:true};
 assert.deepEqual(heroGearSelection(f),{axe:'Hache2',pic:'Pic',cape:'Veste',showAxe:true,showPic:false,showCape:true});
 assert.deepEqual(heroGearSelection({...f,armed:false,equippedPic:false,equippedCape:false}),{axe:null,pic:null,cape:null,showAxe:false,showPic:false,showCape:false});
 assert.equal(heroGearSelection({...f,axe2:false}).axe,'Hache1');assert.equal(heroGearSelection({...f,lame:false,axe2:false}).axe,null);
 assert.equal(heroGearSelection({...f,action:{kind:'mine',showAxe:false}}).showPic,true);
 for(const hidden of [{seated:true},{carryWeight:true}]){const r=heroGearSelection({...f,...hidden,action:{kind:'mine',showAxe:true}});assert.equal(r.showAxe,false);assert.equal(r.showPic,false);assert.equal(r.showCape,true);}
});
test('full replacement only, base remains truthful during failure, retries and disposal release once',async()=>{
 const parent=new Group(),a=base(),b=base(),c=base(),pa=new Group(),pb=new Group(),pc=new Group();parent.add(pa,pb,pc);pa.add(a);pb.add(b);pc.add(c);
 let finish!:(x:Group)=>void;const first=pack(),second=pack();const released:Group[]=[];const tries:number[]=[];
 const slot=createHeroUpgradePack({axe:pa,pic:pb,cape:pc},n=>{tries.push(n);return n===1?new Promise<Group>(r=>finish=r):Promise.resolve(second);},m=>released.push(m as Group),5);
 const state={armed:true,equippedPic:true,equippedCape:true,lame:true,axe2:true,pick2:true,jacket2:true,action:{kind:'mine',showAxe:false}} as const;
 const sync=()=>slot.apply(heroGearSelection(state),{axe:a,pic:b,cape:c});
 const loading=slot.request();assert.equal(slot.status(),'chargement');assert.deepEqual(sync(),{axe:'base',pic:'base',cape:'base'});await loading;
 assert.equal(slot.status(),'indisponible');assert.equal(b.visible,true);assert.equal(c.visible,true);
 await slot.request();assert.deepEqual(tries,[1]);await slot.request(true);assert.deepEqual(tries,[1,2]);
 assert.deepEqual(sync(),{axe:'Hache2',pic:'Pic',cape:'Veste'});assert.equal(a.visible,false);assert.equal(b.visible,false);assert.equal(c.visible,false);
 assert.equal(pb.children.filter(x=>x.visible).map(x=>x.name).join(),'Pic');assert.equal(pc.children.filter(x=>x.visible).map(x=>x.name).join(),'Veste');
 const before=pb.children[1];sync();assert.equal(pb.children[1],before);
 const down=heroGearSelection({...state,axe2:false,pick2:false,jacket2:false});slot.apply(down,{axe:a,pic:b,cape:c});assert.equal(b.visible,true);assert.equal(pb.children.length,1);
 finish(first);await new Promise(r=>setTimeout(r,0));assert.deepEqual(released,[first]);slot.dispose();assert.deepEqual(released,[first,second]);assert.deepEqual(pa.children,[a]);
});

/** Canonicaliser par triangles/positions plutôt que supposer l'ordre Blender des sommets. */
function trianglesAvecUV(mesh:Mesh,remap=false){
 const g=mesh.geometry,p=g.getAttribute('position'),u=g.getAttribute('uv'),ix=g.index!;
 const facts=new Map<string,number[][]>();
 for(let k=0;k<ix.count;k+=3){
  const vertices=[0,1,2].map(j=>{const i=ix.getX(k+j),point=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e6)).join(',');return {point,uv:[u.getX(i),remap?2*u.getY(i)-1:u.getY(i)]};});
  vertices.sort((a,b)=>a.point.localeCompare(b.point)||a.uv[0]-b.uv[0]||a.uv[1]-b.uv[1]);
  const key=vertices.map(v=>v.point).join('|'),value=vertices.flatMap(v=>v.uv),list=facts.get(key)??[];list.push(value);facts.set(key,list);
 }
 for(const list of facts.values())list.sort((a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;});
 return facts;
}
// Empreinte de chaque vrai triangle glTF, indépendamment de l'ordre des sommets
// d'export Blender. Conserve les bits Float32 (y compris les UV et normales).
function trianglePayload(mesh:Mesh,fields:readonly ('position'|'normal'|'uv')[]){
 const g=mesh.geometry,ix=g.index!;assert.ok(ix&&ix.count%3===0);
 const attrs=fields.map(name=>{const a=g.getAttribute(name);assert.ok(a.array instanceof Float32Array);return {bytes:Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength),stride:a.itemSize*4};});
 const counts=new Map<string,number>();
 for(let i=0;i<ix.count;i+=3){
  const vertices=[0,1,2].map(j=>{const k=ix.getX(i+j);return attrs.map(a=>a.bytes.subarray(k*a.stride,(k+1)*a.stride).toString('hex')).join(':');}).sort();
  const key=vertices.join('|');counts.set(key,(counts.get(key)??0)+1);
 }
 return counts;
}
function sharedTriangles(a:Map<string,number>,b:Map<string,number>){
 let n=0;for(const [key,count] of a)n+=Math.min(count,b.get(key)??0);return n;
}
function embeddedPng(b:Buffer){
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(16),0x4e4f534a);
 const len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len).toString('utf8')),bin=28+len;
 assert.equal(b.readUInt32LE(bin-4),0x004e4942);assert.equal(j.images.length,1);assert.equal(j.images[0].mimeType,'image/png');
 const view=j.bufferViews[j.images[0].bufferView];assert.equal(view.buffer,0);
 const start=bin+(view.byteOffset??0);assert.ok(start+view.byteLength<=b.length);
 return b.subarray(start,start+view.byteLength);
}
test('export Blender réel : quatre modèles complets distincts et budget atlas validé par le chargeur Three',async()=>{
 const {readFileSync}=await import('node:fs');const {createHash}=await import('node:crypto');const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const root=new URL('../src/assets/',import.meta.url),bytes=readFileSync(new URL('heros-lisibilite-v2.glb',root)),archivedV2=readFileSync(new URL('../art/heros-lisibilite-v2/heros-lisibilite-v2.glb',import.meta.url)),previous=readFileSync(new URL('heros-lisibilite.glb',root)),old=readFileSync(new URL('heros-ameliorations.glb',root));
 const historicalC=readFileSync(new URL('../art/heros-outils-lecture-v4/hero-pack-C-reference.glb',import.meta.url));assert.equal(createHash('sha256').update(historicalC).digest('hex'),'6b0dd086ce39fe93fe437af865871b1a6185f4514f1075c5a21723a5cccd0e55');assert.equal(historicalC.length,190528);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'9923d9181663e8878a758140b47a3e186313edaff26d0bdf24c6d0479d0179f0');assert.equal(bytes.length,190864);assert.ok(bytes.length<old.length);
 assert.equal(createHash('sha256').update(readFileSync(new URL('../art/heros-outils-lecture-v4/HerosOutils-V4.blend',import.meta.url))).digest('hex'),'2706fdbe2a5099490928e2b1f72847141dc84cde11a576e3264003d5fa02ad81');
 assert.equal(createHash('sha256').update(archivedV2).digest('hex'),'0526f750c7752b845954d31b2c022f6fafcde0d1a2700a600c77fe249d8c9313');assert.equal(archivedV2.length,190452);
 assert.equal(createHash('sha256').update(readFileSync(new URL('../art/heros-haches-v3/HerosSilhouettes-C.blend',import.meta.url))).digest('hex'),'b50086028e7249f835cc0ba79c2e67ad0332e4240fa91fbf1297feca2a68ce80');
 const atlas=embeddedPng(bytes);assert.deepEqual(atlas,embeddedPng(archivedV2));assert.equal(createHash('sha256').update(atlas).digest('hex'),'53563001f00d28d86fecf62565ac273d95ed87cd532337fbe9de077d0d31dfa4');
 assert.equal(createHash('sha256').update(previous).digest('hex'),'4290d103d8a65c65ec45aa2715087a2899487dac7b84e2ef320f1c4c47de9e07');assert.equal(previous.length,191344);
 assert.equal(createHash('sha256').update(old).digest('hex'),'0443b41d0e9592dfb153cbada1c74e71ad6b07b1b4bfa8d1e6684a755ff1b914');
 // Node vérifie le vrai GLB; seul le décodage bitmap (API navigateur) est remplacé.
 const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:512,height:256,close(){}});
 try{
  const load=(b:Buffer)=>new GLTFLoader().parseAsync(Uint8Array.from(b).buffer,'');
  const {scene,animations}=await load(bytes),prior=(await load(old)).scene,priorV1=(await load(previous)).scene,archive=(await load(archivedV2)).scene,c=(await load(historicalC)).scene;
  assert.equal(animations.length,0);assert.equal(inspectHeroUpgradePack(scene),true);assert.equal(scene.children.length,4);assert.equal(inspectHeroUpgradePack(prior),false);assert.equal(inspectHeroUpgradePack(priorV1),false);
  // L'ancien vrai V2 reste structurellement compatible; le chemin réutilisé
  // est livré sous le hash Vite du contenu, pas sous une nouvelle autorité runtime.
  assert.equal(inspectHeroUpgradePack(archive),true);
  for(const [name,common,total] of [['Hache1',230,278],['Hache2',242,324]] as const){
   const old=archive.getObjectByName(name) as Mesh,now=scene.getObjectByName(name) as Mesh;
   assert.ok(old instanceof Mesh&&now instanceof Mesh);assert.deepEqual(old.matrixWorld.elements,now.matrixWorld.elements);
   assert.equal(old.geometry.index!.count/3,total);assert.equal(now.geometry.index!.count/3,total);
   assert.equal(old.geometry.getAttribute('position').count,now.geometry.getAttribute('position').count);
   old.geometry.computeBoundingBox();now.geometry.computeBoundingBox();
   assert.deepEqual(old.geometry.boundingBox!.min.toArray(),now.geometry.boundingBox!.min.toArray());
   assert.deepEqual(old.geometry.boundingBox!.max.toArray(),now.geometry.boundingBox!.max.toArray());
   assert.deepEqual(trianglePayload(old,['uv']),trianglePayload(now,['uv']),name+' tous les triangles UV conservés');
   assert.equal(sharedTriangles(trianglePayload(old,['position','normal','uv']),trianglePayload(now,['position','normal','uv'])),common,name+' vrai delta partiel sculpté');
   assert.equal(sharedTriangles(trianglePayload(old,['position']),trianglePayload(now,['position'])),common,name+' vraie géométrie différente');
  }
  assert.equal(scene.getObjectByName('Hache1') instanceof Mesh,true);assert.equal((scene.getObjectByName('Hache1') as Mesh).geometry.index!.count/3,278);
  assert.equal((scene.getObjectByName('Hache2') as Mesh).geometry.index!.count/3,324);
  for(const name of ['Hache1','Hache2']){
   const ref=c.getObjectByName(name) as Mesh,now=scene.getObjectByName(name) as Mesh;
   for(const a of ['position','normal','uv'])assert.deepEqual(now.geometry.getAttribute(a).array,ref.geometry.getAttribute(a).array,name+' C exact '+a);assert.deepEqual(now.geometry.index!.array,ref.geometry.index!.array);assert.deepEqual(now.userData,ref.userData);
  }
  for(const name of ['Pic','Veste']){
   const v1=(priorV1.getObjectByName(name) as Mesh).geometry,v2=(c.getObjectByName(name) as Mesh).geometry;
   const before=archive.getObjectByName(name) as Mesh,after=c.getObjectByName(name) as Mesh;
   assert.ok(before instanceof Mesh&&after instanceof Mesh);assert.deepEqual(after.matrixWorld.elements,before.matrixWorld.elements);assert.deepEqual(after.userData,before.userData);
   for(const a of ['position','normal','uv'])assert.deepEqual(v2.getAttribute(a).array,before.geometry.getAttribute(a).array,name+' archive V2 exact '+a);
   assert.deepEqual(v2.index!.array,before.geometry.index!.array,name+' archive V2 exact indices');
   for(const a of ['position','normal','uv'])assert.deepEqual(v2.getAttribute(a).array,v1.getAttribute(a).array,name+' '+a+' unchanged V1');
   assert.deepEqual(v2.index!.array,v1.index!.array,name+' indices unchanged V1');
   const original=trianglesAvecUV(prior.getObjectByName(name) as Mesh),actual=trianglesAvecUV(c.getObjectByName(name) as Mesh,true);
   assert.deepEqual([...actual.keys()].sort(),[...original.keys()].sort());
   for(const [key,expected] of original){const found=actual.get(key)!;assert.equal(found.length,expected.length);for(let i=0;i<found.length;i++)for(let j=0;j<found[i].length;j++)assert.ok(Math.abs(found[i][j]-expected[i][j])<1e-6,`${name} ${key}`);}
  }
  // V4 : les preuves de C restent ci-dessus intactes ; nouveau delta seulement Pic et Veste.
  for(const [name,commonGeom,commonPayload,commonUV,total] of [['Pic',185,185,226,232],['Veste',962,672,672,1008]] as const){
   const ref=c.getObjectByName(name) as Mesh,now=scene.getObjectByName(name) as Mesh;assert.ok(ref instanceof Mesh&&now instanceof Mesh);
   assert.deepEqual(now.matrixWorld.elements,ref.matrixWorld.elements);assert.equal(now.geometry.index!.count/3,total);assert.equal(now.geometry.getAttribute('position').count,ref.geometry.getAttribute('position').count);
   ref.geometry.computeBoundingBox();now.geometry.computeBoundingBox();assert.deepEqual(now.geometry.boundingBox!.min.toArray(),ref.geometry.boundingBox!.min.toArray());assert.deepEqual(now.geometry.boundingBox!.max.toArray(),ref.geometry.boundingBox!.max.toArray());
   assert.equal(sharedTriangles(trianglePayload(ref,['position']),trianglePayload(now,['position'])),commonGeom);
   assert.equal(sharedTriangles(trianglePayload(ref,['position','normal','uv']),trianglePayload(now,['position','normal','uv'])),commonPayload);
   assert.equal(sharedTriangles(trianglePayload(ref,['uv']),trianglePayload(now,['uv'])),commonUV);
   assert.equal(typeof now.userData['Planche prospective V4'],'string');
  }
  const baseBytes=readFileSync(new URL('hache.glb',root));assert.equal(createHash('sha256').update(baseBytes).digest('hex'),'81bb0e425bf894b77e3016e85daf4ae6d6324573d649401ce32ea5c5cd34ac33');
  const originalAxe=(await load(baseBytes)).scene,originalPic=(await load(readFileSync(new URL('pic-carrier.glb',root)))).scene,originalCape=(await load(readFileSync(new URL('cape-doublee.glb',root)))).scene;
  const carriers={axe:new Group(),pic:new Group(),cape:new Group()},baseModels={axe:originalAxe,pic:originalPic,cape:originalCape};
  for(const key of ['axe','pic','cape'] as const)carriers[key].add(baseModels[key]);
  const slot=createHeroUpgradePack(carriers,async()=>scene,()=>{});const state={armed:true,lame:true,axe2:false,equippedPic:true,pick2:true,equippedCape:true,jacket2:true};
  const waiting=slot.request();assert.deepEqual(slot.apply(heroGearSelection(state),baseModels),{axe:'base',pic:'base',cape:'base'});await waiting;
  assert.deepEqual(slot.apply(heroGearSelection(state),baseModels),{axe:'Hache1',pic:'Pic',cape:'Veste'});
  assert.equal(originalAxe.visible,false);assert.equal((carriers.axe.getObjectByName('Hache1') as Mesh).geometry,(scene.getObjectByName('Hache1') as Mesh).geometry);
  assert.deepEqual(slot.apply(heroGearSelection({...state,axe2:true}),baseModels),{axe:'Hache2',pic:'Pic',cape:'Veste'});
  assert.equal(carriers.axe.getObjectByName('Hache1'),undefined);assert.equal((carriers.axe.getObjectByName('Hache2') as Mesh).geometry,(scene.getObjectByName('Hache2') as Mesh).geometry);
  assert.deepEqual(slot.apply(heroGearSelection({...state,armed:false,pick2:false,jacket2:false}),baseModels),{axe:'base',pic:'base',cape:'base'});
  assert.equal(carriers.axe.visible,false);assert.equal(carriers.axe.children.length,1);slot.dispose();
  scene.getObjectByName('Hache1')!.name='Hache2';assert.equal(inspectHeroUpgradePack(scene),false);
 }finally{delete env.createImageBitmap;delete env.self;}
 const runtime=readFileSync(new URL('../src/heros-blender.ts',import.meta.url),'utf8');
 assert.match(runtime,/assets\/heros-lisibilite-v2\.glb/);assert.doesNotMatch(runtime,/assets\/heros-(?:ameliorations|lisibilite)\.glb/);
});

test('la hache effectivement possédée peut être le GLB complet même si le transport de base échoue',async()=>{
 const {desiredAxeUpgrade,effectiveAxeStatus}=await import('../src/hero-upgrade-native.ts');
 assert.equal(desiredAxeUpgrade(false,true,true),null);assert.equal(desiredAxeUpgrade(true,false,false),null);
 assert.equal(desiredAxeUpgrade(true,true,false),'Hache1');assert.equal(desiredAxeUpgrade(true,true,true),'Hache2');
 for(const name of ['Hache1','Hache2'] as const){
  assert.equal(effectiveAxeStatus('indisponible','blender',name),'blender');
  assert.equal(effectiveAxeStatus('chargement','blender',name),'blender');
  assert.equal(effectiveAxeStatus('blender','indisponible',name),'blender');
  assert.equal(effectiveAxeStatus('indisponible','chargement',name),'chargement');
  assert.equal(effectiveAxeStatus('chargement','indisponible',name),'chargement');
  assert.equal(effectiveAxeStatus('indisponible','attente',name),'attente');
  assert.equal(effectiveAxeStatus('indisponible','indisponible',name),'indisponible');
 }
 assert.equal(effectiveAxeStatus('indisponible','blender',null),'indisponible');
 assert.equal(effectiveAxeStatus('chargement','blender',null),'chargement');
 const {newWorld,serialize,gather,attack}=await import('../src/world.ts');const {axeUnavailable}=await import('../src/axe-display.ts');
 const s=newWorld(42);s.axe=true;const wood=s.nodes.find(n=>n.id==='wild-10')!;wood.left=1;Object.assign(s.player,{x:wood.x,z:wood.z-1.36,a:0});
 const before=serialize(s);if(!axeUnavailable(s,{kind:'gather',resource:'bois'},effectiveAxeStatus('indisponible','indisponible','Hache1')))gather(s);assert.equal(serialize(s),before);
 const ready=effectiveAxeStatus('indisponible','blender','Hache1');assert.equal(axeUnavailable(s,{kind:'strike'},ready),false);assert.equal(axeUnavailable(s,{kind:'recipe',id:'planche'},ready),false);assert.equal(axeUnavailable(s,{kind:'recipe',id:'axe2'},ready),false);
 if(!axeUnavailable(s,{kind:'gather',resource:'bois'},ready))gather(s);assert.equal(s.bag.bois,1);assert.equal(wood.left,0);assert.notEqual(serialize(s),before);
 const stamina=s.player.stamina;if(!axeUnavailable(s,{kind:'strike'},ready))attack(s);assert.equal(s.player.stamina,stamina-12);assert.equal(s.fight,.60);
 s.axe=false;assert.equal(axeUnavailable(s,{kind:'recipe',id:'axe'},effectiveAxeStatus('indisponible','blender',desiredAxeUpgrade(false,true,true))),true);
});

test('le renderer natif refuse un ancien pack servi sous la nouvelle URL, modèle de base vrai puis retry distinct',async()=>{
 const {readFile}=await import('node:fs/promises');const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const {makeBlenderHero}=await import('../src/heros-blender.ts');
 const root=new URL('../src/assets/',import.meta.url),load=GLTFLoader.prototype.loadAsync,requests:string[]=[];
 let correct=false;
 GLTFLoader.prototype.loadAsync=async function(url:string){
  const file=new URL(url),name=file.pathname.split('/').at(-1)!;requests.push(file.href);
  const isNew=name==='heros-lisibilite-v2.glb';assert.ok(['naufrage.glb','hache.glb','pic-carrier.glb','cape-doublee.glb','heros-lisibilite-v2.glb'].includes(name),`asset runtime inattendu : ${name}`);
  file.search='';const bytes=await readFile(isNew&&!correct?new URL('heros-lisibilite.glb',root):file);
  this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new Texture({width:isNew?512:256,height:isNew?256:128}));}}));
  return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',file).pathname);
 };
 let h:Awaited<ReturnType<typeof makeBlenderHero>>|undefined;
 try{
  h=await makeBlenderHero(new URL('naufrage.glb',root).href,()=>2);h.requestAxe();h.requestUpgrades();
  const f={x:0,y:2,z:0,heading:0,zone:'hache-lisibilite',dt:1/60,speed:0,reduced:false,elapsed:0,armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true};
  const wait=async(cond:()=>boolean)=>{for(let i=0;i<200;i++){h!.update(f);h!.scene.updateMatrixWorld(true);if(cond())return;await new Promise(r=>setTimeout(r,5));}assert.fail('équipement réel non monté');};
  await wait(()=>h!.axeStatus==='blender'&&h!.upgradeStatus==='indisponible'&&h!.hasPic&&h!.capeVisible);
  assert.deepEqual(h.actualGear,{axe:'base',pic:'base',cape:'base'});
  const visible=()=>{const names:string[]=[];h!.scene.traverseVisible(o=>{if(o instanceof Mesh)names.push(o.name);});return names.sort();};
  assert.deepEqual(visible(),['CapeDoublee','Hache_de_silex','Naufrage']);assert.equal(h.picVisible,false);
  assert.equal(requests.filter(u=>u.includes('heros-lisibilite-v2.glb')).length,1);
  correct=true;h.retryUpgrades();await wait(()=>h!.upgradeStatus==='blender');
  assert.deepEqual(h.actualGear,{axe:'Hache2',pic:'Pic',cape:'Veste'});assert.deepEqual(visible(),['Hache2','Naufrage','Veste']);
  const mounted=h.scene.getObjectByName('Hache2');assert.ok(mounted instanceof Mesh);assert.equal(mounted.geometry.index!.count/3,324);
  h.update({...f,axe2:false});assert.deepEqual(visible(),['Hache1','Naufrage','Veste']);assert.equal(h.scene.getObjectByName('Hache2'),undefined);
  h.update({...f,armed:false});assert.deepEqual(visible(),['Naufrage','Veste']);
  const packs=requests.filter(u=>u.includes('heros-lisibilite-v2.glb'));assert.equal(packs.length,2);assert.equal(new URL(packs[0]).search,'');assert.equal(new URL(packs[1]).search,'?retry=2');
 }finally{h?.disposeTools();GLTFLoader.prototype.loadAsync=load;}
});
