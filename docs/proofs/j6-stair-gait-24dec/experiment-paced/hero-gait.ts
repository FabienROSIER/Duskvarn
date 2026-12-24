/** Presentation only: coordinates in metres, +Y up, +Z forward at heading 0. */
export type V3={x:number;y:number;z:number};
export type GaitRoot=Readonly<V3&{heading:number;zone:string}>;
export type LegRig=Readonly<{
  thigh:number;shin:number;
  restHip:Readonly<V3>;restSole:Readonly<V3>;
  ankleFromSole:Readonly<V3>;
  /** Preferred direction of the bend, in actor space, not an Euler axis. */
  kneePole:Readonly<V3>;
  /** Conservative contact hull recovered from the authored low boot vertices. */
  soleHull?:readonly Readonly<V3>[];
}>;
export type LegSolution={knee:V3;ankle:V3;limited:boolean};
type GaitLeg=LegSolution&{sole:V3;target:V3;planted:boolean;lift:number;supportNormal?:V3};
type SupportPlane=Readonly<{height:number;slopeX:number;slopeZ:number}>;
type GaitFrame={phase:number;stride:number;hasPose:boolean;legs:[GaitLeg,GaitLeg]};
type GaitMode='walk'|'reduced'|'seated';
type Terrain=(x:number,z:number)=>number;

const SETTLE=.14, RESUME=.40;
const TAU=Math.PI*2;
const point=():V3=>({x:0,y:0,z:0});
const result=():GaitLeg=>({knee:point(),ankle:point(),sole:point(),target:point(),limited:false,planted:false,lift:0});
const clamp=(t:number,a:number,b:number)=>Math.min(b,Math.max(a,t));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(t:number)=>t*t*(3-2*t);
const finite=(p:Readonly<V3>)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
const difference=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const copy=(to:V3,from:V3)=>{to.x=from.x;to.y=from.y;to.z=from.z;};
const validLength=(n:number)=>Number.isFinite(n)&&n>0;

/** Two real lengths in any plane. The caller owns an output to avoid frame allocations. */
export function solveTwoSegments(hip:Readonly<V3>,target:Readonly<V3>,pole:Readonly<V3>,
  thigh:number,shin:number,out:LegSolution):void{
  if(!validLength(thigh)||!validLength(shin))throw new RangeError('Longueur de jambe invalide');
  if(!finite(hip)||!finite(target)||!finite(pole))throw new RangeError('Point d’appui invalide');
  const dx=target.x-hip.x,dy=target.y-hip.y,dz=target.z-hip.z;
  const length=Math.hypot(dx,dy,dz);
  const x=length>1e-9?dx/length:0,y=length>1e-9?dy/length:-1,z=length>1e-9?dz/length:0;
  // Avoid the two singular radii and keep the sign of the preferred bend.
  const pad=Math.min(thigh,shin)*1e-5;
  const radius=clamp(length,Math.abs(thigh-shin)+pad,thigh+shin-pad);
  const along=(thigh*thigh-shin*shin+radius*radius)/(2*radius);
  const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along));
  let dot=pole.x*x+pole.y*y+pole.z*z, nx=pole.x-dot*x,ny=pole.y-dot*y,nz=pole.z-dot*z;
  let n=Math.hypot(nx,ny,nz);
  if(n<1e-9){
    const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);
    const bx=Number(ax<=ay&&ax<=az),by=Number(!bx&&ay<=az),bz=1-bx-by;
    dot=bx*x+by*y+bz*z;nx=bx-dot*x;ny=by-dot*y;nz=bz-dot*z;
    n=Math.hypot(nx,ny,nz);
  }
  out.knee.x=hip.x+x*along+nx/n*bend;
  out.knee.y=hip.y+y*along+ny/n*bend;
  out.knee.z=hip.z+z*along+nz/n*bend;
  out.ankle.x=hip.x+x*radius;out.ankle.y=hip.y+y*radius;out.ankle.z=hip.z+z*radius;
  out.limited=Math.abs(length-radius)>1e-7;
}

/** Keep one solver per visible actor. Outputs are reused and must be read before the next sample. */
export function createHeroGait(rigs:readonly [LegRig,LegRig],terrain:Terrain,
  options:Readonly<{stance?:number;stride?:number;minimumStride?:number;clearance?:number;maxSlopeOffset?:number;supportPlane?:(x:number,z:number)=>SupportPlane|undefined;rampActive?:()=>boolean;rawTerrain?:Terrain;stairActive?:()=>boolean;stairHeight?:(x:number,z:number)=>number|undefined;stairBlocked?:(x:number,z:number)=>boolean}>={}){
  // Faster gaits spend less of each cycle on the ground.
  const STANCE=options.stance??.58, REST=STANCE*.5;
  if(!(STANCE>0&&STANCE<1))throw new RangeError('Durée d’appui invalide');
  const clearance=options.clearance??.02, slope=options.maxSlopeOffset??.18, desired=options.stride??2.48;
  const minimum=options.minimumStride??Math.min(1.10,desired), gradeMargin=Math.min(.045,slope*.25);
  if(!Number.isFinite(clearance)||clearance<0||!validLength(slope)||!validLength(desired)
    ||!validLength(minimum)||minimum>desired)throw new RangeError('Calage d’appui invalide');
  let stride=desired,hipDrop=0,possible=true;
  for(const rig of rigs){
    if(!validLength(rig.thigh)||!validLength(rig.shin)||!finite(rig.restHip)||!finite(rig.restSole)
      ||!finite(rig.ankleFromSole)||!finite(rig.kneePole))throw new RangeError('Morphologie de jambe invalide');
    const vertical=rig.restHip.y-rig.restSole.y-rig.ankleFromSole.y-clearance;
    const rise=Math.abs(vertical)+gradeMargin;
    const reserve=Math.min(rig.thigh,rig.shin)*.04;
    const reach=rig.thigh+rig.shin-reserve;
    const side=Math.hypot(rig.restHip.x-rig.restSole.x-rig.ankleFromSole.x,
      rig.restHip.z-rig.restSole.z-rig.ankleFromSole.z);
    const safe=Math.sqrt(Math.max(0,reach*reach-rise*rise))-side;
    // Keep margin for a turn or a small grade; refuse an unnaturally short forced stride.
    stride=Math.min(stride,Math.max(0,1.8*safe/STANCE));
    const needed=minimum*STANCE/1.8+side;
    const verticalRoom=Math.sqrt(Math.max(0,reach*reach-needed*needed))-gradeMargin;
    if(verticalRoom<0||vertical< -verticalRoom)possible=false;
    else hipDrop=Math.max(hipDrop,vertical-verticalRoom);
  }
  // An adapter may lower its neutral hips by this offset, rebuild, and re-check. We never move the character root.
  const calibration={canWalk:stride+1e-8>=minimum,hipDrop:possible?hipDrop:null};
  const anchors=[point(),point()], settleFrom=[point(),point()], lastLift=[0,0], settleLift=[0,0];
  const targetAnkle=point(),pole=point();
  const frame:GaitFrame={phase:REST,stride,hasPose:false,legs:[result(),result()]};
  let ready=false, resting=true, elapsed=SETTLE, cycles=REST, resume=RESUME;
  let x=0,z=0,heading=0,zone='',pastMode:GaitMode='walk';
  function reset(){
    ready=false;resting=true;elapsed=SETTLE;cycles=REST;resume=RESUME;
  }
  function seedAnchors(px:number,pz:number,a:number,dx:number,dz:number,stepStride=stride){
    const c=Math.cos(a),q=Math.sin(a);
    for(let i=0;i<2;i++){
      const s=rigs[i].restSole;
      // At rest the left is mid-stance, the right mid-swing. No initial lift.
      const offset=i?-.5*stepStride:0;
      anchors[i].x=px+s.x*c+s.z*q+dx*offset;
      anchors[i].z=pz-s.x*q+s.z*c+dz*offset;
    }
  }
  function solve(i:number,rootY:number,tx:number,tz:number,lift:number,
    contact:boolean,hip:Readonly<V3>,c:number,q:number,rx:number,rz:number){
    const out=frame.legs[i],rig=rigs[i],ankle=rig.ankleFromSole;
    delete out.supportNormal;
    const stairs=options.stairActive?.(),stairHeight=options.stairHeight;
    const support=stairs?(x:number,z:number)=>{const height=stairHeight?.(x,z);return height===undefined?undefined:{height,slopeX:0,slopeZ:0};}:options.supportPlane,ramp=options.rampActive?.(),hull=rig.soleHull??[],rawTerrain=options.rawTerrain??terrain;
    const yaw=(v:Readonly<V3>)=>({x:v.x*c+v.z*q,y:v.y,z:-v.x*q+v.z*c});
    const slopeAt=(x:number,z:number)=>{
      const p=support?.(x,z);if(p)return p;
      if(!ramp&&!stairs)return;
      // A low boot can straddle the real toe while its centre is still on
      // terrain. Discover the actual ramp through the authored contact hull.
      for(const v of hull){const w=yaw(v),side=support?.(x+w.x,z+w.z);if(side&&(stairs||side.slopeX||side.slopeZ))return {...side,height:rawTerrain(x,z)};}
    };
    const surface=slopeAt(tx,tz)??(stairs?slopeAt(rx,rz):undefined);
    // A verified, finite authored plane may use its actual height rather than
    // the historical terrain grade clamp. If reach is insufficient, retract
    // the foot target towards the neutral sole within that same paid support.
    // Ordinary terrain and flat-deck targets retain the exact historical path.
    if(surface&&hull.length>=3&&(surface.slopeX!==0||surface.slopeZ!==0||ramp||stairs)){
      const min=Math.abs(rig.thigh-rig.shin)+Math.min(rig.thigh,rig.shin)*1e-5,max=rig.thigh+rig.shin-Math.min(rig.thigh,rig.shin)*1e-5;
      const offset=yaw(ankle);
      const candidate=(tx:number,tz:number)=>{
        const plane=slopeAt(tx,tz);if(!plane)return;
        const norm=Math.hypot(plane.slopeX,1,plane.slopeZ),nx=-plane.slopeX/norm,ny=1/norm,nz=-plane.slopeZ/norm;
        const tilt=(v:Readonly<V3>)=>{const parallel=(nx*v.x+nz*v.z)/(1+ny);return {x:v.x+nx*(v.y-parallel),y:ny*v.y-nx*v.x-nz*v.z,z:v.z+nz*(v.y-parallel)};};
        const o=tilt(offset);let sy=plane.height,anticipated=false,forbidden=false;
        // Bounded precomputed hull, not a per-frame skin scan. On a continuous
        // plane the same authored height suffices; at the toe/portal sample
        // actual support under each contact corner (ordinary terrain outside).
        for(const v of hull){const w=tilt(yaw(v)),x=tx+w.x,z=tz+w.z,other=support?.(x,z);
          if(stairs&&options.stairBlocked?.(x,z))forbidden=true;
          const height=other?.height??rawTerrain(x,z);if(Number.isFinite(height))sy=Math.max(sy,height-w.y);
        }
        // Discrete experimental swing: clearance over real neighboring tread under
        // a short look-ahead and halfway back toward previous actual sole.
        // Height never changes for points off authored footprint.
        if(stairs){const dx=tx-out.sole.x,dz=tz-out.sole.z,d=Math.hypot(dx,dz);if(d>1e-6&&d<=.28){
          for(const fraction of [-.5,contact?0:Math.min(.65,.06/d)])for(const v of hull){const w=tilt(yaw(v)),other=support?.(tx+w.x+dx*fraction,tz+w.z+dz*fraction);const need=other?.height===undefined?-Infinity:other.height-w.y;if(need>sy){sy=need;anticipated=true;}}
        }}
        sy+=clearance+lift;
        const txa=tx+o.x,tya=sy+o.y,tza=tz+o.z,d=Math.hypot(txa-hip.x,tya-hip.y,tza-hip.z);
        return {tx,tz,sy,ax:o.x,ay:o.y,az:o.z,txa,tya,tza,nx,ny,nz,anticipated,reachable:!forbidden&&d>=min&&d<=max};
      };
      let best=candidate(tx,tz),retracted=false;
      if(!best?.reachable){
        for(let j=1;j<=8;j++){const u=j/8,next=candidate(mix(tx,rx,u),mix(tz,rz,u));if(next?.reachable){best=next;retracted=true;break;}}
      }
      if(best){
        const {tx,tz,sy,ax,ay,az,txa,tya,tza,nx,ny,nz,anticipated}=best;
        out.target.x=tx;out.target.y=sy;out.target.z=tz;targetAnkle.x=txa;targetAnkle.y=tya;targetAnkle.z=tza;
        pole.x=rig.kneePole.x*c+rig.kneePole.z*q;pole.y=rig.kneePole.y;pole.z=-rig.kneePole.x*q+rig.kneePole.z*c;
        solveTwoSegments(hip,targetAnkle,pole,rig.thigh,rig.shin,out);
        out.sole.x=out.ankle.x-ax;out.sole.y=out.ankle.y-ay;out.sole.z=out.ankle.z-az;
        out.supportNormal={x:nx,y:ny,z:nz};out.limited||=retracted||!best.reachable;out.planted=contact&&!out.limited&&!anticipated;out.lift=lastLift[i]=lift;return;
      }
    }
    const h=terrain(tx,tz),valid=Number.isFinite(h);
    const floor=clamp(valid?h:rootY,rootY-slope,rootY+slope);
    const ox=ankle.x*c+ankle.z*q,oz=-ankle.x*q+ankle.z*c;
    out.target.x=tx;out.target.y=floor+clearance+lift;out.target.z=tz;
    targetAnkle.x=tx+ox;targetAnkle.y=out.target.y+ankle.y;targetAnkle.z=tz+oz;
    pole.x=rig.kneePole.x*c+rig.kneePole.z*q;
    pole.y=rig.kneePole.y;pole.z=-rig.kneePole.x*q+rig.kneePole.z*c;
    solveTwoSegments(hip,targetAnkle,pole,rig.thigh,rig.shin,out);
    out.limited||=!valid||Math.abs(h-floor)>1e-7;
    out.sole.x=out.ankle.x-ox;out.sole.y=out.ankle.y-ankle.y;out.sole.z=out.ankle.z-oz;
    out.planted=contact&&!out.limited;
    out.lift=lastLift[i]=lift;
  }
  function sample(p:GaitRoot,hips:readonly [Readonly<V3>,Readonly<V3>],dt:number,mode:GaitMode='walk',
    poseHips?:(angle:number)=>void):GaitFrame{
    if(mode==='seated'||!finite(p)||!Number.isFinite(p.heading)){
      reset();frame.hasPose=false;frame.phase=REST;
      for(const leg of frame.legs)leg.planted=false;
      return frame;
    }
    const c=Math.cos(p.heading),q=Math.sin(p.heading);
    let dx=p.x-x,dz=p.z-z,metres=Math.hypot(dx,dz);
    const a=difference(heading,p.heading);
    if(!ready||zone!==p.zone||metres>1.05||Math.abs(a)>TAU*.28||mode!==pastMode){
      reset();x=p.x;z=p.z;heading=p.heading;dx=0;dz=0;metres=0;
    }
    ready=true;zone=p.zone;pastMode=mode;frame.hasPose=true;
    const stairMode=!!options.stairActive?.(),stepStride=stairMode?Math.min(stride,.64):stride,stance=stairMode?.65:STANCE,rest=stance*.5;
    const walking=mode==='walk'&&calibration.canWalk&&metres>1e-5;
    const old=cycles;
    if(walking){
      dx/=metres;dz/=metres;
      if(resting){
        seedAnchors(x,z,heading,dx,dz,stepStride);resume=RESUME;
      }else if(elapsed>0){
        // A brief release may have started settling. Resume from what was just drawn,
        // not from the old planted target several decimetres away.
        for(let i=0;i<2;i++){copy(settleFrom[i],frame.legs[i].sole);settleLift[i]=lastLift[i];}
        resume=0;
      }
      resume=Math.min(RESUME,resume+metres);
      resting=false;elapsed=0;cycles+=metres/stepStride;
    }else if(!resting&&mode==='walk'){
      if(elapsed===0){
        for(let i=0;i<2;i++){copy(settleFrom[i],frame.legs[i].sole);settleLift[i]=lastLift[i];}
      }
      elapsed=Math.min(SETTLE,elapsed+(Number.isFinite(dt)?clamp(dt,0,.08):0));
      if(elapsed>=SETTLE){resting=true;cycles=REST;}
    }else{
      cycles=REST;
    }
    // Reposition hips at this exact phase before solving both knees.
    poseHips?.((cycles%1-REST)*TAU);
    for(let i=0;i<2;i++){
      const s=rigs[i].restSole, rx=p.x+s.x*c+s.z*q,rz=p.z-s.x*q+s.z*c;
      let tx=rx,tz=rz,lift=0,contact=true;
      if(walking){
        const offset=i*.5, whole=Math.floor(cycles+offset+1e-10);
        const t=Math.max(0,cycles+offset-whole);
        if(whole>Math.floor(old+offset+1e-10)){
          // Put the foot down at the exact fractional crossing, independent of how often the scene renders.
          const f=clamp((whole-offset-old)/(cycles-old),0,1);
          const angle=heading+a*f,cs=Math.cos(angle),sn=Math.sin(angle),lead=stepStride*rest;
          anchors[i].x=mix(x,p.x,f)+s.x*cs+s.z*sn+dx*lead;
          anchors[i].z=mix(z,p.z,f)-s.x*sn+s.z*cs+dz*lead;
        }
        tx=anchors[i].x;tz=anchors[i].z;contact=t<=stance;
        if(!contact){
          const u=(t-stance)/(1-stance),b=ease(u),ahead=stepStride*(1-t+rest);
          tx=mix(tx,rx+dx*ahead,b);tz=mix(tz,rz+dz*ahead,b);
          const rise=Math.sin(Math.PI*u);
          lift=.105*rise*rise*clamp((cycles-REST)*6,0,1);
        }
        if(resume<RESUME){
          const b=ease(resume/RESUME);
          tx=mix(settleFrom[i].x,tx,b);tz=mix(settleFrom[i].z,tz,b);
          lift=mix(settleLift[i],lift,b);contact=contact&&lift<1e-4;
        }
      }else if(!resting&&mode==='walk'){
        const b=ease(elapsed/SETTLE);
        tx=mix(settleFrom[i].x,rx,b);tz=mix(settleFrom[i].z,rz,b);
        lift=settleLift[i]*(1-b);contact=lift<1e-4;
      }
      solve(i,p.y,tx,tz,lift,contact,hips[i],c,q,rx,rz);
    }
    x=p.x;z=p.z;heading=p.heading;frame.phase=cycles%1;
    return frame;
  }
  return {sample,reset,calibration};
}
