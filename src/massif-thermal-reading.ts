/** LAB-only perception; reads the native presentation without advancing clock, editing vitals, or prescribing a route. */
export type MassifColdBand='none'|'caution'|'danger'|'critical'|'recovery';
type Thermal={atSea:boolean;ready:boolean;wet:boolean;covered:boolean;fire:boolean;leeward:boolean;rate:number|null;temp:number;hp:number};
const rank={none:0,caution:1,danger:2,critical:3,recovery:0} as const;
export function massifThermalReading(v:Thermal,previous:MassifColdBand='none'){
 const none={band:'none' as const,notice:null,shelter:null,hint:null};
 if(!v.ready||v.atSea||v.rate===null||!Number.isFinite(v.temp+v.hp+v.rate))return none;
 const shelter=v.covered?(v.fire?'À couvert · foyer actif':'À couvert'):v.fire?'Foyer actif':v.leeward?'Sous le vent':null;
 let band:MassifColdBand='none';
 if(v.rate<0){
  if(v.temp<=18||v.hp<=45||previous==='critical'&&v.temp<=22)band='critical';
  else if(v.temp<=32||previous==='danger'&&v.temp<=37||previous==='critical'&&v.temp<=37)band='danger';
  // Wet travel can spend up to 1.44 heat/s outside lee; warn before a modest return consumes the reserve.
  else if(v.temp<=(v.wet?72:50)||rank[previous]>0&&v.temp<=(v.wet?78:56))band='caution';
 }else if(v.rate>0&&v.temp<50&&(v.covered||v.fire||rank[previous]>0||previous==='recovery'))band='recovery';
 const hint=band==='caution'?(v.wet?'Pluie froide : abrite-toi ou prépare un foyer couvert.':'Froid : abrite-toi ou allume un feu.'):
  band==='danger'?(v.wet?'Pluie froide : la chaleur baisse. Gagne un refuge ou abrite un foyer.':'Froid : la chaleur baisse. Gagne un refuge ou allume un feu.'):
  band==='critical'?(v.wet?'Froid intense : vie en danger. Cherche un refuge ou un foyer couvert.':'Froid intense : vie en danger. Cherche un abri ou un feu.'):
  band==='recovery'?'La chaleur remonte. Tu peux reprendre ton souffle.':null;
 // Only a new or worsening warning, or transition to real warming, enters the recent-feedback log.
 const notice=band==='recovery'&&previous!=='recovery'||rank[band]>rank[previous]?hint:null;
 return {band,notice,shelter,hint};
}
type Point={x:number;z:number};
/** A modest composition adjustment near an already authored visible landmark, never a beacon or navigation target. */
export function localMassifFrame(player:Point,landmarks:readonly Point[],building:boolean):Point{
 const p={x:player.x,z:player.z};
 if(building)return p;
 let nearest:Point|null=null,best=10;
 for(const q of landmarks){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<best){best=d;nearest=q;}}
 if(!nearest||best<.1)return p;
 const amount=Math.min(1.2,best*.18)*(1-Math.max(0,best-7)/3);
 return {x:p.x+(nearest.x-p.x)*amount/best,z:p.z+(nearest.z-p.z)*amount/best};
}
