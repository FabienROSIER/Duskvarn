type P={x:number;z:number};
const distance=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
type SiteSeed={nodes:{kind:string;x:number;z:number}[];spawn:P;rack:P;shelter:P;ruins:P};
const sites=new WeakMap<SiteSeed,P|null>();
const roadDistance=(p:P,a:P,b:P)=>{
  const x=b.x-a.x,z=b.z-a.z,u=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));
  return Math.hypot(p.x-a.x-u*x,p.z-a.z-u*z);
};
export function lisiereSite(s:SiteSeed):P|null{
  if(!sites.has(s))sites.set(s,s.nodes.find(n=>n.kind==='fibre'&&[s.spawn,s.rack,s.shelter,s.ruins].every(p=>distance(n,p)>20)
    &&[s.rack,s.shelter,s.ruins].every(p=>roadDistance(n,s.spawn,p)>10))??null);
  return sites.get(s)!;
}
export type Lisiere={warning:number;rest:number};
export function stepLisiere(old:Lisiere|undefined,dt:number,d:number,enabled:boolean,obstructed:boolean){
  let warning=old?.warning??0,rest=Math.max(0,(old?.rest??0)-dt);
  if(!enabled||obstructed||d>4.5)return {state:{warning:0,rest},hit:false};
  if(rest>0)return {state:{warning:0,rest},hit:false};
  warning=Math.min(1.35,warning+dt);
  const hit=warning>=1.35&&d<=1.55;
  return {state:{warning:hit?0:warning,rest:hit?10:rest},hit};
}
