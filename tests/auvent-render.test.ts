import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,MeshStandardMaterial,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createAtelierAssetSlot} from '../src/ateliers-display.ts';
import {selectCanopy,canopyVisual,canopyAssetBarrier,snapCanopySocket} from '../src/auvent-display.ts';
import {canopyPoint,canopySocketFits} from '../src/construction-auvent.ts';
import {newWorld,stock,serialize,place,canPlace,choose,constructionGround,restore} from '../src/world.ts';
const bytes=readFileSync(new URL('../src/assets/auvent-travail.glb',import.meta.url));
function fixture(a=0){const s=newWorld(118);s.t=650;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...stock(s),planche:20,corde:20,bench2:true};if(a!==0){
  // À 45°, l'emprise rencontre la future voile : résoudre d'abord le choix natif, sans dépense.
  const aim={x:-9,z:17},bag={...s.bag};Object.assign(s.player,{x:aim.x,z:aim.z+2.7});
  assert.equal(canPlace(s,'auvent',aim,a).why,'Laisse libre la future voile du refuge.');
  Object.assign(s.player,s.rack);assert.ok(choose(s,'treuil').ok);assert.deepEqual(s.bag,bag);
 }
 Object.assign(s.player,canopyPoint({x:-9,z:17,a},0,2.7));return s;}
test('export auvent réel : deux meshes UV, quatre appuis, ancrages et géométries partagés en pose/aperçu',async()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'764e193e0494f9b6cf9ecbf28c713f81768374e72c93dd0419f0233cc436ec8e');assert.ok(bytes.length<310000);
 const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:512,height:192,close(){}});
 try{
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');const parts=selectCanopy(scene)!;assert.ok(parts);
  const real=new Group(),ghost=new Group(),tint=new MeshStandardMaterial(),p={x:-9,z:17,a:Math.PI/4};const a=canopyVisual(real,parts),b=canopyVisual(ghost,parts,tint,tint);
  real.position.set(p.x,1,p.z);real.rotation.y=p.a;ghost.position.copy(real.position);ghost.rotation.copy(real.rotation);
  assert.equal(real.children.length,2);assert.equal(ghost.children.length,2);assert.equal(a.frame.geometry,b.frame.geometry);assert.equal(a.cloth.geometry,b.cloth.geometry);assert.equal(b.frame.material,tint);
  const q=canopyPoint(p,1.85,1.60),w=real.localToWorld(new Vector3(1.85,0,1.60));assert.ok(Math.hypot(w.x-q.x,w.z-q.z)<1e-8);
  scene.getObjectByName('CanopyFrame')!.position.x=.01;assert.equal(selectCanopy(scene),null);
 }finally{delete env.self;delete env.createImageBitmap;}
});
for(const a of [0,Math.PI/4])for(const first of ['auvent','scierie'] as const)test('liaison tactile : '+first+' puis second bâti, même orientation '+a,()=>{
 const s=fixture(a),cover={x:-9,z:17,a},saw={...canopyPoint(cover,0,-.45),a};const target=first==='auvent'?cover:saw,second=first==='auvent'?'scierie':'auvent',wanted=second==='auvent'?cover:saw;
 assert.equal(place(s,first,target,a).ok,true);const before=serialize(s);
 const snap=snapCanopySocket(s,second,{x:wanted.x+.43,z:wanted.z-.21},a+.22)!;assert.ok(snap);
 assert.ok(Math.hypot(snap.x-wanted.x,snap.z-wanted.z)<1e-8);assert.equal(snap.a,a);
 assert.equal(snapCanopySocket(s,second,{x:wanted.x+2,z:wanted.z},a),undefined);
 assert.equal(serialize(s),before);assert.equal(place(s,second,snap,snap.a).ok,true);
 assert.ok(canopySocketFits(s.buildings.find(b=>b.kind==='auvent')!,s.buildings.find(b=>b.kind==='scierie')!,(x,z)=>constructionGround(s,x,z)));
 assert.ok(restore(serialize(s)));assert.equal(s.bag.bois,88);assert.equal(s.bag.fibre,94);assert.equal(s.bag.pierre,96);
});
test('garde auvent : portée locale seulement et transport late timeout/retry sans proxy',async()=>{
 const s=fixture();assert.equal(canopyAssetBarrier(s,false,false),false);assert.equal(place(s,'auvent',{x:-9,z:17},0).ok,true);assert.equal(canopyAssetBarrier(s,false,false),true);assert.equal(canopyAssetBarrier(s,true,false),false);assert.equal(canopyAssetBarrier(s,false,true),false);s.player.x+=20;assert.equal(canopyAssetBarrier(s,false,false),false);
 let finish!:(v:{dispose():void})=>void;const gone:number[]=[],attempts:number[]=[];
 const slot=createAtelierAssetSlot(n=>{attempts.push(n);return n===1?new Promise(r=>finish=r):Promise.resolve({dispose(){gone.push(2);}});},()=>{},5);
 await slot.request();assert.equal(slot.status(),'indisponible');await slot.request();assert.deepEqual(attempts,[1]);await slot.request(true);assert.equal(slot.status(),'blender');
 finish({dispose(){gone.push(1);}});await new Promise(r=>setTimeout(r,0));assert.deepEqual(gone,[1]);slot.dispose();assert.deepEqual(gone,[1,2]);
});

test('la lecture du poste ne voile que la toile qui masque une scierie alignée à portée',async()=>{
 const {canopyWorkingSaw,makeCanopySightTest}=await import('../src/auvent-display.ts');
 const s=fixture();assert.equal(place(s,'auvent',{x:-9,z:17},0).ok,true);const cover=s.buildings[0];assert.equal(canopyWorkingSaw(s,cover),undefined);
 const saw={...canopyPoint(cover,0,-.45)};assert.equal(place(s,'scierie',saw,0).ok,true);assert.equal(canopyWorkingSaw(s,cover)?.kind,'scierie');
 const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:512,height:192,close(){}});
 try{
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');const parts=selectCanopy(scene)!;
  const root=new Group(),view=canopyVisual(root,parts);root.position.set(cover.x,constructionGround(s,cover.x,cover.z),cover.z);root.rotation.y=cover.a;
  const cast=makeCanopySightTest(),target=new Vector3(saw.x,constructionGround(s,saw.x,saw.z)+1.55,saw.z);
  assert.equal(cast(view.cloth,new Vector3(0,-1,-1).normalize(),target),true);
  assert.equal(cast(view.cloth,new Vector3(-1,-1,0).normalize(),target),true);
  assert.equal(cast(view.cloth,new Vector3(1,0,0),target),false,'vue latérale sous la toile : aucun voile artificiel');
  assert.equal(view.frame.material,parts.CanopyFrame.material);assert.equal(view.frame.visible,true);
  s.player.z+=10;assert.equal(canopyWorkingSaw(s,cover),undefined,'toile opaque loin du poste');
 }finally{delete env.self;delete env.createImageBitmap;}
});
