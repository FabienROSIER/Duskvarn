import type {Node,P} from './world.ts';

const durations={punch:.43,slash:.54,chop:.69,mine:.74,pickup:.74,pluck:.60,use:.54,build:.68,craft:.86,eat:.84};
export type Gesture=keyof typeof durations;
export type Action={kind:Gesture;target?:P;node?:string;start:number};

export function harvestGesture(node:Node,armed:boolean,pic=false):Gesture{
  if(node.kind==='pierre'&&pic)return 'mine';
  if(node.kind==='bois'&&node.max>=5)return armed?'chop':'pluck';
  return node.kind==='fibre'||node.kind==='baies'?'pluck':'pickup';
}
function ease(a:number,b:number,x:number){
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return u*u*(3-2*u);
}

// Positive pitch leans the spine forward. Negative arm pitch raises the hand.
// All offsets are relative to the moving pose, including during recovery.
export function actionPose(action:Action,now:number,reduced=false){
  const {kind,target,node}=action;
  const t=Math.max(0,(now-action.start)/durations[kind]);
  if(t>=1)return;
  const strength=reduced ? .28:1;
  const pulse=(a:number,b:number,c:number,d:number)=>ease(a,b,t)*(1-ease(c,d,t))*strength;
  const weight=pulse(0,.27,.68,1),reach=pulse(.12,.48,.56,.95);
  const wind=pulse(0,.26,.28,.53),hit=pulse(.26,.51,.56,1);
  let lean=0,twist=0,drop=0,roll=0,right=0,left=0,elbow=0,other=0,wrist=0,spread=0;
  switch(kind){
    case 'chop':
    case 'slash':
    case 'punch':{
      const chop=kind==='chop', punch=kind==='punch';
      twist=(chop?-.68:-.47)*wind+(chop ? .43:.61)*hit;
      roll=.14*wind-.16*hit;
      lean=-.14*wind+(chop ? .53:.27)*hit;
      drop=.06*wind+(chop ? .19:.09)*hit;
      right=-(chop?2.24:punch ? .46:1.55)*wind-(chop?1.72:1.87)*hit;
      elbow=-(punch?1.54:.91)*wind+(punch ? .10:.27)*hit;
      wrist=punch ? 0 : .42*wind+.50*hit;
      spread=-(chop ? .31:.64)*wind+.12*hit;
      left=-.94*wind+.42*hit;other=-.63*weight;
      break;
    }
    case 'mine':{
      twist=-.48*wind+.30*hit;roll=.08*wind-.10*hit;
      drop=.06*wind+.30*hit;lean=-.10*wind+.68*hit;
      right=-2.56*wind-(reduced?1.86:1.42)*hit;elbow=-.73*wind-.12*hit;
      wrist=-.06*wind+(reduced?1.4:.60)*hit;spread=reduced?-.55*weight:.30*wind+.16*hit;
      left=-.72*wind+.21*hit;other=-.53*weight;
      break;
    }
    case 'pickup':
    case 'pluck':{
      const low=kind==='pickup';
      drop=(low ? .43:.25)*weight;lean=(low?1.03:.73)*weight;
      twist=.35*reach;roll=-.13*reach;
      right=-(low?1.27:1.53)*reach;
      elbow=-.82*pulse(.48,.68,.71,.95);
      left=.42*weight-.88*reach;other=-.36*weight;
      break;
    }
    case 'eat':
      right=-.84*weight;elbow=-.95*weight;
      lean=.12*reach;twist=.06*weight;left=-.32*weight;
      break;
    case 'craft':{
      const tap=pulse(.15,.27,.29,.43)+pulse(.44,.55,.57,.72);
      drop=.12*weight;lean=.39*weight;left=-1.14*weight;other=-.62*weight;
      right=-1.53*weight+.55*tap;elbow=-.71*weight+.32*tap;
      spread=.42*weight;twist=.15*tap;
      break;
    }
    case 'build':
    case 'use':
      lean=.43*reach;drop=(kind==='build' ? .29:.09)*reach;
      right=-1.82*reach;left=kind==='build'?-1.69*reach:.32*reach;
      twist=kind==='use' ? .42*reach:0;elbow=-.63*wind;
  }
  return {kind,target,node,t,weight,grip:kind==='mine'?(reduced?-.9*weight:.93*wind+.86*hit):kind==='chop'||kind==='slash'?1.06*wind+1.00*hit:0,lean,twist,drop,roll,right,left,elbow,other,wrist,spread,
    face:reduced?0:ease(0,.28,t)*(1-ease(.68,1,t)),
    showAxe:kind==='chop'||kind==='slash'};
}
export type ActionPose=ReturnType<typeof actionPose>;
