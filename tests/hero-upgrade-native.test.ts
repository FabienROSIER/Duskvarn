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

test('export Blender réel : quatre modèles complets distincts et budget atlas validé par le chargeur Three',async()=>{
 const {readFileSync}=await import('node:fs');const {createHash}=await import('node:crypto');const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const bytes=readFileSync(new URL('../src/assets/heros-ameliorations.glb',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'0443b41d0e9592dfb153cbada1c74e71ad6b07b1b4bfa8d1e6684a755ff1b914');assert.ok(bytes.length<200000);
 // Node vérifie le vrai GLB; seul le décodage de l'image (API navigateur) est remplacé.
 const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:512,height:512,close(){}});
 try{
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  assert.equal(inspectHeroUpgradePack(scene),true);assert.equal(scene.children.length,4);
  scene.getObjectByName('Hache1')!.name='Hache2';assert.equal(inspectHeroUpgradePack(scene),false);
 }finally{delete env.createImageBitmap;delete env.self;}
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
