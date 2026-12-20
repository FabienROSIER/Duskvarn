import type {P} from './world.ts';

export const impactLabel={
  'fend-sel':'Fend-Sel touché',
  patelle:'Patelle touchée',
  survivor:'Tu es touché',
} as const;
type Target=keyof typeof impactLabel;

export function makeCombatImpact(node:HTMLElement){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let expires:number|null=null,contact:P|null=null,lastPosition='';
  return {
    show(target:Target,point:P|null){
      node.dataset.target=target;
      node.textContent=impactLabel[target];
      contact=point&&{x:point.x,z:point.z};
      expires=0;
    },
    clear(){
      expires=null;contact=null;node.hidden=true;
    },
    draw(project:(p:P)=>{x:number,y:number}|null){
      if(expires===null)return;
      // Do not count frames spent loading or rendering before the badge could be seen.
      const now=performance.now();
      if(expires===0)expires=now+1950;
      if(now>=expires){this.clear();return;}
      const p=contact&&!reduced.matches?project(contact):null;
      // Use the HUD if the point is off-screen, over the readouts or down among the controls.
      const nearby=p&&p.x>=30&&p.x<=innerWidth-30&&p.y>=innerHeight*.28&&p.y<=innerHeight*.67;
      const where=nearby?'nearby':'hud';
      if(node.dataset.placement!==where)node.dataset.placement=where;
      const style=nearby?
        'translate3d('+Math.round(Math.max(72,Math.min(innerWidth-72,p.x)))+'px,'+Math.round(p.y-7)+'px,0) translate(-50%,-100%)':'';
      if(lastPosition!==style){node.style.transform=style;lastPosition=style;}
      node.hidden=false;
    },
  };
}
