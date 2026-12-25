import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Bone, Matrix4, Mesh, MeshStandardMaterial, Object3D, Quaternion, SkinnedMesh, Vector3} from 'three';
import type {ActionPose} from "./hero-action.ts";
import type {VisualFootSupport} from './world.ts';
import {createHeroGait,solveTwoSegments, type GaitRoot, type LegRig} from './hero-gait.ts';
import {inspectHeroRig} from './heros-rig.ts';
import {BLOC_PORTE} from './carrelet-sillage.ts';
import {aimLimb} from './heros-pose.ts';
import {releaseStaticModel} from './detruire-maillage.ts';
import {createStrictHeroSlot,heroRetryUrl,type HeroStatus} from './hero-strict-slot.ts';
import {inspectAxeModel} from './axe-model.ts';
import {createHeroUpgradePack,heroGearSelection,inspectHeroUpgradePack,effectiveAxeStatus,desiredAxeUpgrade,type HeroGearFrame} from './hero-upgrade-native.ts';
import {isCanonicalLabReader,type CanonicalLabReader,type CanonicalLabAssetKey} from './canonical-lab-assets.ts';

export type HeroFrame=GaitRoot&{
  dt:number;speed:number;reduced:boolean;armed:boolean;elapsed:number;
  supportHeight?:VisualFootSupport;
  lame?:boolean;axe2?:boolean;pick2?:boolean;jacket2?:boolean;
  equippedPic?:boolean;equippedCape?:boolean;carryWeight?:boolean;seat?:Object3D; oars?:readonly Object3D[]; stroke?:number; action?:ActionPose;
};
const w=(ob:Object3D)=>ob.getWorldPosition(new Vector3());
const spinX=new Vector3(1,0,0),spinY=new Vector3(0,1,0),spinZ=new Vector3(0,0,1);
type Height=(x:number,z:number)=>number;

const canonicalHeroes=new WeakMap<object,CanonicalLabReader>();
export const isCanonicalLabHero=(hero:unknown,reader:CanonicalLabReader)=>!!hero&&typeof hero==='object'&&canonicalHeroes.get(hero)===reader;
export async function makeBlenderHero(url:string,ground:Height,onAxeStatus:(status:HeroStatus)=>void=()=>{},onUpgradeStatus:(status:HeroStatus)=>void=()=>{},reader?:CanonicalLabReader){
  if(reader&&!isCanonicalLabReader(reader))throw Error('Lecteur canonique non émis.');
  const load=(key:CanonicalLabAssetKey,url:string)=>reader?reader.load(key,url):new GLTFLoader().loadAsync(url).then(x=>x.scene);
  const release=(model:Object3D)=>reader?reader.dispose(model):releaseStaticModel(model);
  const scene=await load('hero',url);
  const rig=inspectHeroRig(scene);
  if(!rig.ok){release(scene);throw Error(rig.reason);}
  const {bones,markers}=rig;
  const axis=(bone:Bone,v:Vector3)=>v.clone().applyQuaternion(bone.getWorldQuaternion(new Quaternion()).invert());
  const head=scene.getObjectByName('Head');
  const driven=[bones.Hips,...(head instanceof Bone?[head]:[]),bones.Cape,bones.Spine,bones.Hand_R,bones.UpperArm_L,bones.UpperArm_R,bones.ForeArm_L,bones.ForeArm_R,
    bones.Thigh_L,bones.Thigh_R,bones.Shin_L,bones.Shin_R,bones.Foot_L,bones.Foot_R];
  const poses=new Map(driven.map(b=>[b,{bind:b.quaternion.clone(),x:axis(b,spinX),y:axis(b,spinY),z:axis(b,spinZ)}]));
  const q=new Quaternion(),goalQ=new Quaternion(),sceneQ=new Quaternion(),invQ=new Quaternion();
  const hipBase=bones.Hips.position.clone();
  const actorUp=new Vector3(0,1,0).applyQuaternion(bones.Hips.parent!.getWorldQuaternion(new Quaternion()).invert());
  const actorRight=spinX.clone().applyQuaternion(bones.Hips.parent!.getWorldQuaternion(new Quaternion()).invert());
  function turn(b:Bone,pitch=0,roll=0,yaw=0){
    const p=poses.get(b)!;
    b.quaternion.copy(p.bind);
    if(yaw!==0)b.quaternion.multiply(q.setFromAxisAngle(p.y,yaw));
    if(pitch!==0)b.quaternion.multiply(q.setFromAxisAngle(p.x,pitch));
    if(roll!==0)b.quaternion.multiply(q.setFromAxisAngle(p.z,roll));
  }
  // Derive a small conservative sole contact hull once from the true low
  // vertices dominated by this foot bone in the source skin. No runtime mesh
  // geometry is created, and no skin vertices are scanned per frame.
  const skins:SkinnedMesh[]=[];scene.traverse(o=>{if(o instanceof SkinnedMesh)skins.push(o);});
  function soleHull(foot:Bone,sole:Vector3){
    const points:Vector3[]=[],v=new Vector3();let low=Infinity;
    for(const mesh of skins){const bi=mesh.skeleton.bones.indexOf(foot);if(bi<0)continue;const ix=mesh.geometry.getAttribute('skinIndex'),weights=mesh.geometry.getAttribute('skinWeight');
      for(let i=0;i<ix.count;i++){let weight=0;for(let j=0;j<4;j++)if(ix.getComponent(i,j)===bi)weight+=weights.getComponent(i,j);if(weight<=.5)continue;
        mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).sub(sole);if(v.y>.08||v.y<-.02)continue;low=Math.min(low,v.y);points.push(v.clone());}
    }
    if(points.length<3)return;
    const sorted=[...new Map(points.map(v=>[v.x.toFixed(5)+'|'+v.z.toFixed(5),v])).values()].sort((a,b)=>a.x-b.x||a.z-b.z);
    const cross=(a:Vector3,b:Vector3,c:Vector3)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
    const chain=(vs:Vector3[])=>{const out:Vector3[]=[];for(const v of vs){while(out.length>=2&&cross(out.at(-2)!,out.at(-1)!,v)<=1e-9)out.pop();out.push(v);}return out;};
    const lower=chain(sorted),upper=chain([...sorted].reverse());return [...lower.slice(0,-1),...upper.slice(0,-1)].map(v=>({x:v.x,y:low,z:v.z}));
  }
  const specs=[] as LegRig[], knees=[] as ReturnType<typeof aimLimb>[], ankles=[] as ReturnType<typeof aimLimb>[];
  const hips=[new Vector3(),new Vector3()] as const;
  const footPose:Quaternion[]=[];
  for(const [thigh,shin,foot,sole] of [
    [bones.Thigh_L,bones.Shin_L,bones.Foot_L,markers.Sole_L],
    [bones.Thigh_R,bones.Shin_R,bones.Foot_R,markers.Sole_R],
  ] as const){
    const h=w(thigh),k=w(shin),a=w(foot),s=w(sole);
    const along=new Vector3().subVectors(a,h).normalize();
    const pole=new Vector3().subVectors(k,h);
    pole.addScaledVector(along,-pole.dot(along));
    specs.push({restHip:h,restSole:s,ankleFromSole:a.clone().sub(s),thigh:h.distanceTo(k),shin:k.distanceTo(a),
      kneePole:pole.lengthSq()>1e-8?pole.normalize():new Vector3(0,0,1),soleHull:soleHull(foot,s)});
    knees.push(aimLimb(thigh,shin));ankles.push(aimLimb(shin,foot));
    footPose.push(foot.getWorldQuaternion(new Quaternion()));
  }
  const legs=specs as [LegRig,LegRig],initial=createHeroGait(legs,ground);
  // Only the visible hips are lowered; collision, boat positions and camera stay unchanged.
  const drop=Math.min(.14,Math.max(0,(initial.calibration.hipDrop??0)+.052));
  const adjusted=legs.map(r=>({...r,restHip:{...r.restHip,y:r.restHip.y-drop+.032}})) as [LegRig,LegRig];
  let supportHeight:HeroFrame['supportHeight'];
  const gait=createHeroGait(adjusted,(x,z)=>supportHeight?.(x,z)??ground(x,z),{stance:.30,
    supportPlane:(x,z)=>supportHeight?.planeAt(x,z),rampActive:()=>supportHeight?.part==='ramp',rawTerrain:ground});
  const axe=new Object3D();axe.visible=false;
  let equipped=false,disposed=false,desiredAxe:ReturnType<typeof desiredAxeUpgrade>=null;
  const axeAsset=createStrictHeroSlot(axe,async attempt=>{
    const source=heroRetryUrl(new URL('./assets/hache.glb',import.meta.url).href,attempt);
    const model=await load('axe',source);
    if(!inspectAxeModel(model)){
      release(model);throw Error('Modèle de hache invalide');
    }
    return model;
  },release,12000,onAxeStatus);
  const cape=new Object3D();
  // Le GLB a les coordonnées neutres du Naufragé, pas celles de l’os.
  // Une transformation figée à la pose de référence place la surpièce sur le torse.
  cape.matrixAutoUpdate=false;
  cape.matrix.copy(new Matrix4().copy(bones.Spine.matrixWorld).invert().multiply(scene.matrixWorld));
  cape.visible=false;
  bones.Spine.add(cape);
  let capeModel:Object3D|undefined;
  let capeRequested=false,capeLoading=false,capeAttempts=0,capePending:Promise<void>|undefined;
  async function loadCape(attempt:number){
    const url=new URL('./assets/cape-doublee.glb',import.meta.url).href;
    const model=await load('cape',reader?heroRetryUrl(url,attempt):url);
    const mesh=model.getObjectByName('CapeDoublee');
    if(disposed||!(mesh instanceof Mesh)||!(mesh.material instanceof MeshStandardMaterial)||!mesh.material.map){
      release(model);return;
    }
    capeModel=model;cape.add(model);
  }
  function requestCape(retry=false){if(disposed||capeModel||capeLoading||capeRequested&&!retry)return capePending;capeRequested=capeLoading=true;capePending=loadCape(++capeAttempts).catch(()=>{/* Le vêtement d’origine reste visible. */}).finally(()=>{capeLoading=false;capePending=undefined;});return capePending;}
  function disposeTools(){
    if(capeModel){cape.clear();release(capeModel);capeModel=undefined;}

    disposed=true;
    upgrades.dispose();
    axeAsset.dispose();
    if(picModel){pic.clear();release(picModel);picModel=undefined;}
  }
  const pic=new Object3D();
  pic.visible=false;
  let picModel:Object3D|undefined;
  let picRequested=false,picLoading=false,picAttempts=0,picPending:Promise<void>|undefined;
  async function loadPic(attempt:number){
    const url=new URL('./assets/pic-carrier.glb',import.meta.url).href;
    const model=await load('pic',reader?heroRetryUrl(url,attempt):url);
    const mesh=model.getObjectByName('PicCarrier');
    if(disposed||!(mesh instanceof Mesh)||!(mesh.material instanceof MeshStandardMaterial)||!mesh.material.map){
      release(model);return;
    }
    picModel=model;pic.add(model);
  }
  function requestPic(retry=false){if(disposed||picModel||picLoading||picRequested&&!retry)return picPending;picRequested=picLoading=true;picPending=loadPic(++picAttempts).catch(()=>{/* Le ramassage d'origine reste disponible. */}).finally(()=>{picLoading=false;picPending=undefined;});return picPending;}
  markers.Grip_R.add(axe,pic);
  const upgrades=createHeroUpgradePack({axe,pic,cape},async attempt=>{
    const url=heroRetryUrl(new URL('./assets/heros-ameliorations.glb',import.meta.url).href,attempt);
    const model=await load('upgrades',url);
    if(!inspectHeroUpgradePack(model)){release(model);throw Error('Équipement amélioré invalide');}
    return model;
  },release,12000,onUpgradeStatus);
  let actualGear:ReturnType<typeof upgrades.apply>={axe:'none',pic:'none',cape:'none'};
  const target=new Vector3(),seatFoot=new Vector3(),seatKnee=new Vector3(),supportNormal=new Vector3();
  const surfaceTilt=new Quaternion();
  const feet=[bones.Foot_L,bones.Foot_R] as const;
  function footWorld(i:number,qWorld:Quaternion){
    const f=feet[i];
    f.parent!.getWorldQuaternion(invQ).invert();f.quaternion.copy(invQ.multiply(qWorld));
  }
  // The grip lies beyond the wrist. Solve shoulder–elbow–palm against
  // the actual oar, mirroring Blender's right-hand marker for the left.
  const palm=w(markers.Grip_R);
  const gripAxis=spinX.clone().applyQuaternion(markers.Grip_R.getWorldQuaternion(new Quaternion()).invert());
  const mouth=new Vector3();
  const arms=([1,-1] as const).map(side=>{
    const upper=side===1?bones.UpperArm_L:bones.UpperArm_R;
    const fore=side===1?bones.ForeArm_L:bones.ForeArm_R;
    const tip=new Bone();
    tip.position.copy(fore.worldToLocal(palm.clone().setX(-side*palm.x)));
    return {upper,side,a:fore.position.length(),b:tip.position.length(),
      shoulder:aimLimb(upper,fore),elbow:aimLimb(fore,tip)};
  });
  const shoulder=new Vector3(),pole=new Vector3();
  const armSolution={knee:new Vector3(),ankle:new Vector3(),limited:false};
  function aimPalm(arm:typeof arms[number],eating=false){
      arm.upper.getWorldPosition(shoulder);
      pole.set(.65*arm.side,eating?-1:-.24,eating?.13:-1).applyQuaternion(sceneQ);
      solveTwoSegments(shoulder,target,pole,arm.a,arm.b,armSolution);
      arm.shoulder(armSolution.knee);
      arm.elbow(armSolution.ankle);
  }
  function update(f:HeroFrame){
    supportHeight=f.seat?undefined:f.supportHeight;
    const blend=f.reduced||f.seat?0:Math.min(1,f.speed/4.2);
    const run=Math.min(1,Math.max(0,(f.speed-4.7)/2.6))*blend;
    const act=f.action;
    turn(bones.Hand_R,act?.wrist);
    const gear=heroGearSelection({...f,seated:!!f.seat});
    axe.quaternion.setFromAxisAngle(gripAxis,act?.grip??0);
    pic.quaternion.setFromAxisAngle(gripAxis,act?.kind==='mine'?act.grip:0);
    if(f.equippedCape&&!capeRequested&&!disposed&&!(gear.cape&&upgrades.status()==='blender')){
      void requestCape();
    }
    equipped=f.armed;desiredAxe=gear.axe;
    if(f.equippedPic&&!f.seat&&!picRequested&&!disposed&&!(gear.pic&&upgrades.status()==='blender')){
      void requestPic();
    }
    actualGear=upgrades.apply(gear,{axe:axeAsset.model(),pic:picModel,cape:capeModel});
    scene.getWorldQuaternion(sceneQ);
    if(f.seat){
      gait.sample(f,hips,f.dt,'seated');
      turn(bones.Hips);
      const stroke=f.stroke??0;
      if(head instanceof Bone)turn(head,-.18*stroke);
      turn(bones.Spine,.29+.39*stroke);
      turn(bones.Cape,f.reduced?0:Math.sin(f.elapsed*2.35)*.045);
      turn(bones.UpperArm_L,-.68,.12);
      turn(bones.UpperArm_R,-.68,-.12);
      turn(bones.ForeArm_L,-.32);
      turn(bones.ForeArm_R,-.32);
      target.set(0,.30,-.43);
      f.seat.localToWorld(target);
      bones.Hips.position.copy(bones.Hips.parent!.worldToLocal(target));
      if(f.oars)for(const arm of arms){
        f.oars[arm.side===1?1:0].localToWorld(target.set(-arm.side*.27,0,0));
        aimPalm(arm);
      }
      for(let i=0;i<2;i++){
        const side=i?-1:1;
        seatFoot.set(.21*side,.23,.26);f.seat.localToWorld(seatFoot);
        seatKnee.set(.21*side,.53,.01);f.seat.localToWorld(seatKnee);
        knees[i](seatKnee);ankles[i](seatFoot);
        footWorld(i,goalQ.copy(sceneQ).multiply(footPose[i]));
      }
      return;
    }
    let toePitch=0;
    const g=gait.sample(f,hips,f.dt,f.reduced?'reduced':'walk',angle=>{
      // Left support at zero. The opposite shoulder leads as that foot lands.
      const support=Math.cos(angle)*blend, twist=Math.sin(angle)*blend;
      const swing=Math.sin(angle-.18)*blend, bounce=Math.cos(2*angle)*blend;
      toePitch=.47*twist;
      const lean=.145*blend+.11*run;
      bones.Hips.position.copy(hipBase).addScaledVector(actorUp,-drop+.029*bounce+.04*(1-blend)-(act?.drop??0))
        .addScaledVector(actorRight,.048*support);
      turn(bones.Hips,(act?.lean??0)*.32,.048*support,.155*twist+(act?.twist??0)*.30);
      bones.Thigh_L.getWorldPosition(hips[0]);bones.Thigh_R.getWorldPosition(hips[1]);
      turn(bones.Spine,lean-.026*bounce+(act?.lean??0)*.68,-.117*support+(act?.roll??0),-.34*twist+(act?.twist??0)*.70);
      if(head instanceof Bone)turn(head,-.66*lean-.28*(act?.lean??0),.055*support,.15*twist-.56*(act?.twist??0));
      turn(bones.Cape,.21*blend+(f.reduced?0:Math.sin(f.elapsed*2.35)*.045),.065*swing,.10*twist);

      // Fold the wide bind pose inward, then swing from the shoulder.
      // Keep the tool clear of the hip and let its weight shorten the arc.
      for(const side of [1,-1]){
        const left=side===1, tool=!left&&(axe.visible||pic.visible);
        const drive=side*swing;
        const reach=tool ? .34 : .53+.12*run;
        const bend=.18+.24*blend+.37*run+.24*drive+(tool ? .17 : 0);
        turn(left?bones.UpperArm_L:bones.UpperArm_R,
          .16+.12*blend-reach*drive+((left?act?.left:act?.right)??0),-side*(tool ? .12 : .235)+(left?0:act?.spread??0));
        turn(left?bones.ForeArm_L:bones.ForeArm_R,-bend+((left?act?.other:act?.elbow)??0),side*.075);
      }
    });
    if(!g.hasPose)return;
    if(f.carryWeight){
      for(const arm of arms){
        target.set(-arm.side*BLOC_PORTE.palmX,BLOC_PORTE.palmY,BLOC_PORTE.forward);
        scene.localToWorld(target);
        aimPalm(arm);
      }
    }else if(act?.kind==='eat'&&act.weight>0&&head){
      mouth.set(-.05,.10,.29).applyQuaternion(sceneQ).add(head.getWorldPosition(target));
      markers.Grip_R.getWorldPosition(target).lerp(mouth,act.weight);
      aimPalm(arms[1],true);
    }
    for(let i=0;i<2;i++){
      const leg=g.legs[i];
      target.set(leg.knee.x,leg.knee.y,leg.knee.z);knees[i](target);
      target.set(leg.ankle.x,leg.ankle.y,leg.ankle.z);ankles[i](target);
      // Roll only the free boot and return it flat before contact.
      if(leg.supportNormal){
        supportNormal.set(leg.supportNormal.x,leg.supportNormal.y,leg.supportNormal.z);
        footWorld(i,goalQ.copy(surfaceTilt.setFromUnitVectors(spinY,supportNormal)).multiply(sceneQ).multiply(footPose[i]));
        continue;
      }
      const soleSupport=supportHeight?.(leg.sole.x,leg.sole.z);
      // From a flat paid top, do not roll the free boot across the portal: its neutral
      // sole alignment must survive the ramp/plate junction. Unchanged on
      // level support, on the ramp itself, and all historical terrain.
      const levelChange=supportHeight?.part!=='ramp'&&soleSupport!==undefined&&Math.abs(soleSupport-f.y)>1e-7;
      const roll=levelChange?0:(i?-1:1)*toePitch*leg.lift/.105;
      footWorld(i,goalQ.copy(sceneQ).multiply(q.setFromAxisAngle(spinX,roll)).multiply(footPose[i]));
    }
  }
  /** LAB-only issued asset evidence. This requests owned real parts without
   * moving the player's skeleton or forcing a tool into seated hands. */
  type Gear='axe'|'pic'|'cape';
  const gearNames=['axe','pic','cape'] as const,carriers={axe,pic,cape};
  const wants=(f:HeroGearFrame)=>{const a=heroGearSelection(f);return {axe:f.armed?a.axe??'base':null,pic:f.equippedPic?a.pic??'base':null,cape:f.equippedCape?a.cape??'base':null};};
  type Want=ReturnType<typeof wants>;type EvidencePart={gear:Gear;kind:CanonicalLabAssetKey;root:Object3D;part:Object3D;name:string};
  type Evidence={want:Want;parts:EvidencePart[]};
  type GearProof=Readonly<{axe:string|null;pic:string|null;cape:string|null}>;
  const proofs=new WeakMap<GearProof,Evidence>();
  const originals=()=>({axe:axeAsset.model(),pic:picModel,cape:capeModel});
  const baseNames={axe:'Hache_de_silex',pic:'PicCarrier',cape:'CapeDoublee'} as const;
  function evidence(f:HeroGearFrame,deep=true):Evidence|null{
    if(!reader||disposed||!reader.valid(scene,'hero',deep))return null;const want=wants(f),base=originals(),parts:EvidencePart[]=[];
    for(const gear of gearNames){const name=want[gear];if(!name)continue;const kind=name==='base'?gear:'upgrades',root=name==='base'?base[gear]:upgrades.source();if(!root||!reader.valid(root,kind,deep))return null;
      const part=root.getObjectByName(name==='base'?baseNames[gear]:name);if(!(part instanceof Mesh)||name==='base'&&root.parent!==carriers[gear])return null;parts.push({gear,kind,root,part,name});}
    return {want,parts};
  }
  function validGearProof(proof:GearProof,f:HeroGearFrame,deep=true){const saved=proofs.get(proof),now=evidence(f,deep);return !!saved&&!!now&&JSON.stringify(saved.want)===JSON.stringify(now.want)&&saved.parts.length===now.parts.length&&saved.parts.every((p,i)=>{const n=now.parts[i]!;return p.gear===n.gear&&p.kind===n.kind&&p.root===n.root&&p.part===n.part&&p.name===n.name;});}
  async function prepareOwnedGear(f:HeroGearFrame,retry=false):Promise<GearProof|null>{
    if(!reader||disposed)return null;const want=wants(f),jobs:(Promise<void>|undefined)[]=[];
    if(want.axe==='base')jobs.push(axeAsset.request(retry));
    if(want.pic==='base')jobs.push(requestPic(retry));
    if(want.cape==='base')jobs.push(requestCape(retry));
    if(gearNames.some(k=>want[k]&&want[k]!=='base'))jobs.push(upgrades.request(retry));
    await Promise.all(jobs);const actual=evidence(f,true);if(!actual)return null;const proof=Object.freeze({...actual.want});proofs.set(proof,actual);return proof;
  }
  function presentedGear(proof:GearProof,f:HeroFrame,deep=true){
    if(!reader||!validGearProof(proof,f,deep))return false;
    const saved=proofs.get(proof)!,selection=heroGearSelection({...f,seated:!!f.seat}),show={axe:selection.showAxe,pic:selection.showPic,cape:selection.showCape},allowed=new Set<Mesh>(reader.sourceMeshes(scene)),base=originals();
    for(const gear of gearNames){const wanted=saved.want[gear],record=saved.parts.find(x=>x.gear===gear),carrier=carriers[gear];
      if(carrier.visible!==!!(wanted&&show[gear]))return false;
      if(!wanted)continue;if(!record||actualGear[gear]!==wanted)return false;
      if(wanted==='base'){if(base[gear]!==record.root||!record.root.visible||upgrades.mounted(gear))return false;for(const m of reader.sourceMeshes(record.root))allowed.add(m);}
      else{const clone=upgrades.mounted(gear);if(!(clone instanceof Mesh)||clone.parent!==carrier||!clone.visible||clone.geometry!==(record.part as Mesh).geometry||clone.material!==(record.part as Mesh).material||base[gear]?.visible)return false;allowed.add(clone);}
    }
    let valid=true;scene.traverseVisible(o=>{if(o instanceof Mesh&&!allowed.has(o))valid=false;});return valid;
  }
  const model={scene,update,disposeTools,prepareOwnedGear,validGearProof,presentedGear,requestUpgrades(){void upgrades.request();},retryUpgrades(){void upgrades.request(true);},get upgradeStatus(){return upgrades.status();},get actualGear(){return actualGear;},retryAxe(){void axeAsset.request(true);},requestAxe(){void axeAsset.request();},get axeStatus(){return axeAsset.status();},
    retryCape(){if(!capeModel&&!capeLoading)capeRequested=false;},get capeVisible(){return cape.visible;},
    retryPic(){if(!picModel&&!picLoading)picRequested=false;},get hasPic(){return actualGear.pic!=='none';},get picVisible(){return pic.visible;},get axeMode(){
    if(!equipped)return 'none';
    if(actualGear.axe!=='none')return 'blender';
    const effective=effectiveAxeStatus(axeAsset.status(),upgrades.status(),desiredAxe);
    // La donnée de rendu reste stricte : aucun modèle annoncé avant son montage réel.
    return effective==='blender'?'indisponible':effective;
  },triangles:rig.triangles};
  if(reader)canonicalHeroes.set(model,reader);return model;
}
