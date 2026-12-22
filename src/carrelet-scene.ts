import * as T from 'three';
import {makeCarreletBlender,makeContrepoidsBlender} from './carrelet-blender.ts';
import {BLOC_PORTE,sillageCarrelet} from './carrelet-sillage.ts';

type Point=Readonly<{x:number;z:number}>;
type Block='ground'|'held'|'descending'|'received'|'mounted';
export type CarreletVisualState=Readonly<{
  site:Readonly<{lever:Point;net:Point}>;
  phase:Block;
  blockAt:Point|null;
  pose:Readonly<{x:number;z:number;y:number}>|null;
  net:Readonly<{phase:'unavailable'|'raised'|'submerged';school:null|'approche'|'sur-filet'|'éloigné'}>;
}>;
const atlas=new URL('./assets/carrelet-goulet.glb',import.meta.url).href;
const weightAtlas=new URL('./assets/contrepoids-goulet.glb',import.meta.url).href;

export function createCarreletScene(){
  const root=new T.Group(),rack=new T.Group(),weight=new T.Group(),pool=new T.Group();
  root.add(rack,weight,pool);root.visible=false;
  let arm:Awaited<ReturnType<typeof makeCarreletBlender>>|undefined;
  let block:Awaited<ReturnType<typeof makeContrepoidsBlender>>|undefined;
  let started=false,dead=false,amount=0,haloAge=0;
  let visibleNet:CarreletVisualState['net']['phase']='unavailable',sceneKey='';
  // Geometry-only fallback. The authored asset takes over atomically.
  const rockGeo=new T.DodecahedronGeometry(.35,0),rockMat=new T.MeshStandardMaterial({color:0x52766b,roughness:.93});
  const rock=new T.Mesh(rockGeo,rockMat);rock.position.y=.23;rock.scale.set(1,.79,.8);weight.add(rock);
  // Un repère dans le décor : les objets opaques l’occultent normalement.
  const haloGeo=new T.RingGeometry(.39,.48,32),haloMat=new T.MeshBasicMaterial({
    color:0xffd998,transparent:true,opacity:.58,depthTest:true,depthWrite:false,side:T.DoubleSide});
  const halo=new T.Mesh(haloGeo,haloMat);
  halo.name='repere-contrepoids';halo.rotation.x=-Math.PI/2;halo.position.y=.17;
  halo.visible=false;weight.add(halo);
  const woodGeo=new T.BoxGeometry(1,1,1),woodMat=new T.MeshStandardMaterial({color:0x786146,roughness:.96});
  const wood=new T.Mesh(woodGeo,woodMat);wood.position.set(0,.69,1.51);wood.scale.set(.67,1.38,.29);
  const boom=new T.Mesh(woodGeo,woodMat);boom.position.set(0,1.39,2.38);boom.scale.set(.14,.14,3.8);
  rack.add(wood,boom);
  // Three fine crests distinguish the shoal of fish from the large navigation buoys.
  const foam=new T.BufferGeometry();
  foam.setAttribute('position',new T.Float32BufferAttribute([-.17,0,-.26, 0,0,.25, .17,0,-.26, 0,0,.09],3));
  foam.setIndex([0,2,3,0,3,1,1,3,2]);
  const foamMat=new T.MeshBasicMaterial({color:0xc2ded3,side:T.DoubleSide,transparent:true,opacity:.87,depthWrite:false});
  for(const [x,z,k] of [[0,.23,1],[-.37,-.31,.76],[.32,-.49,.62]]){
    const trail=new T.Mesh(foam,foamMat);trail.position.set(x,0,z);trail.scale.setScalar(k);pool.add(trail);
  }
  pool.visible=false;
  async function begin(){
    started=true;
    const checks=await Promise.allSettled([makeCarreletBlender(atlas,weightAtlas),makeContrepoidsBlender(weightAtlas)]);
    if(checks[0].status==='fulfilled'){
      if(dead)checks[0].value.dispose();
      else{arm=checks[0].value;rack.add(arm.scene);wood.visible=boom.visible=false;}
    }
    if(checks[1].status==='fulfilled'){
      if(dead)checks[1].value.dispose();
      else{block=checks[1].value;weight.add(block.scene);rock.visible=false;}
    }
  }
  return {root,
    sync(data:CarreletVisualState|null,ground:(p:Point)=>number,player:Point&{a:number},dt:number,reduced:boolean,netAge:number){
      root.visible=!!data;
      if(!data)return {model:'masqué',phase:'aucune',filet:'aucun',banc:'aucun'};
      if(!started)void begin();
      const {lever,net}=data.site,nextKey=lever.x+'/'+lever.z;
      const heading=Math.atan2(net.x-lever.x,net.z-lever.z);
      rack.position.set(lever.x,ground(lever),lever.z);rack.rotation.y=heading;
      const target=Number(data.net.phase==='submerged');
      if(sceneKey!==nextKey||reduced){sceneKey=nextKey;amount=target;}
      else if(visibleNet==='unavailable'&&data.net.phase==='raised')amount=0;
      else amount+=Math.max(-dt*3.2,Math.min(dt*3.2,target-amount));
      visibleNet=data.net.phase;
      arm?.pose(amount,data.phase==='mounted');
      boom.rotation.x=-.23+.58*amount;
      weight.visible=!!data.blockAt&&data.phase!=='mounted';
      halo.visible=weight.visible&&(data.phase==='ground'||data.phase==='received');
      haloAge=(haloAge+Math.max(0,dt))%2.1;
      const breath=reduced?0:Math.sin(haloAge*(2*Math.PI/2.1));
      // In the receiving tray the low ring would be hidden by its wooden rim.
      const inTray=data.phase==='received';
      halo.position.y=inTray?.46:.17;
      halo.scale.setScalar((inTray?1.18:1)*(1+breath*.08));haloMat.opacity=.58+breath*.14;
      const p=data.blockAt;
      if(p){
        if(data.phase==='held'){
          weight.position.set(player.x+BLOC_PORTE.forward*Math.sin(player.a),ground(player)+BLOC_PORTE.bottom,
            player.z+BLOC_PORTE.forward*Math.cos(player.a));
          weight.rotation.y=player.a;
        }else if(data.pose){weight.position.set(data.pose.x,data.pose.y+.03,data.pose.z);weight.rotation.y=heading;}
        else{weight.position.set(p.x,ground(p)+.02,p.z);weight.rotation.y=heading+.14;}
      }
      const show=sillageCarrelet(lever,net,netAge,data.net.school,reduced);
      pool.visible=!!show;
      if(show){
        // Slightly above the water surface (.024), not a 3D fish painted on the land.
        pool.position.set(show.x,.044,show.z);
        pool.rotation.y=show.angle;
        pool.scale.setScalar(show.onNet?1.18:1);
        foamMat.opacity=show.onNet?.96:.61;
      }
      return {model:arm&&block?'blender':'secours',phase:data.phase,filet:data.net.phase,banc:data.net.school??'aucun'};
    },
    dispose(){
      if(dead)return;dead=true;
      arm?.dispose();block?.dispose();rockGeo.dispose();rockMat.dispose();haloGeo.dispose();haloMat.dispose();woodGeo.dispose();woodMat.dispose();foam.dispose();foamMat.dispose();root.clear();
    }
  };
}
