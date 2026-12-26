/** Local geometry for the Aiguilles landing. No save or navigation dependency. */
type Point = Readonly<{x:number;z:number}>;
type Rect = readonly [west:number,east:number,north:number,south:number];
const inside=(p:Point,[w,e,n,s]:Rect)=>p.x>=w&&p.x<=e&&p.z>=n&&p.z<=s;
const exterior:Rect=[-14,-8,-5,5];
const inner:Rect=[5,14,-5,5];
const corniche:Rect=[-10,8,-8,-5];
const northRamp:Rect=[-13,-8,-8,-4];
const eastRamp:Rect=[5,10,-8,-4];
const bridge:Rect=[-8,5,2,4];

export function aiguillesLanding(seed:number){
  const turn=(seed>>>0)%2===0?1:-1;
  const local=(p:Point)=>({x:p.x,z:p.z*turn});
  const world=(x:number,z:number)=>({x,z:z*turn||0});
  return {
    shore:world(-11,0), winch:world(-10,3), destination:world(10,0),
    markers:[world(-10,-8),world(8,-8)] as const,
    height(point:Point,bridgeLowered:boolean){
      const p=local(point);
      if(inside(p,exterior)||inside(p,inner))return 1;
      if(inside(p,northRamp)||inside(p,eastRamp)||inside(p,corniche))return 1;
      if(bridgeLowered&&inside(p,bridge))return 1;
      return 0;
    },
  };
}

/** Return a standable step without allowing a click or long frame to cross an opening. */
export function walkAiguilles(site:ReturnType<typeof aiguillesLanding>,from:Point,to:Point,bridgeLowered:boolean):Point {
  const count=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.2));
  let last=from;
  for(let i=1;i<=count;i++){
    const p={x:from.x+(to.x-from.x)*i/count,z:from.z+(to.z-from.z)*i/count};
    if(site.height(p,bridgeLowered)<.35)break;
    last=p;
  }
  return last;
}

/** Eastern continuation of the Goulet: no new region, dock, or save field. */
export const AIGUILLES_LOCAL_X=30;
export function aiguillesCoast(seed:number,x:number,z:number){
  const sign=(seed>>>0)%2===0?1:-1;
  const p={x:x-AIGUILLES_LOCAL_X,z:z*sign};
  return Math.max(...[exterior,inner,corniche,northRamp,eastRamp,[-13,-7,-3,3] as const].map(([w,e,n,s])=>Math.min(p.x-w,e-p.x,p.z-n,s-p.z)));
}
export function aiguillesService(seed:number){
  const turn=(seed>>>0)%2===0?1:-1;
  return {lever:{x:21,z:3*turn},leverModel:{x:21,z:3*turn-1},terrace:{x:41,z:0},bridge:{x:28.5,z:3*turn,width:17,depth:2.8}};
}
export function aiguillesDeck(seed:number,x:number,z:number){
  const b=aiguillesService(seed).bridge;
  return Math.abs(x-b.x)<=b.width/2&&Math.abs(z-b.z)<=b.depth/2 ? 1.25 : 0;
}
