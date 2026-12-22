import {readFileSync} from 'node:fs';
import {readClochesSession} from '../../src/cloches-session.ts';
import {inspectStableMoulin} from '../../src/moulin-migration.ts';
import {moulinView} from '../../src/lab-moulin-relais.ts';
import {atSea,production,stock,type State} from '../../src/world.ts';

const rawBase=readFileSync(new URL('./neutral/carnet-base-42.json',import.meta.url),'utf8');
const read=(raw:string)=>{
 const stable=inspectStableMoulin(raw);
 if(stable.kind==='stable')return {native:stable.session.cloches,moulin:moulinView(stable.session),v10:true};
 const native=readClochesSession(raw);
 if(!native)throw Error('Export illisible ou étranger à la variante ; ne pas déduire le bilan.');
 return {native,moulin:null,v10:false};
};
function portable(w:State){
 const a=stock(w);
 return {...w.bag,planches:a.planche,cordes:a.corde};
}
function view(raw:string){
 const x=read(raw),w=x.native.world,a=stock(w);
 return {seed:w.seed,temps:w.t,lieu:x.native.excursion?'excursion Cloches':atSea(w)?'en mer':w.region,
  santé:w.player.hp,morts:w.died,portable:portable(w),équipement:{
   hache:w.axe,cape:!!a.cape,pic:!!a.pic,atelierII:!!a.bench2
  },ouvrages:w.buildings.map(b=>({id:b.id,kind:b.kind,x:b.x,z:b.z,a:b.a,
   ...(b.crate?{casier:b.crate}:{}),...(b.kind==='scierie'?{palier:b.improved?2:1,lot:production(b,w.t)?.recipe.job??null,
     tempsRestant:production(b,w.t)?.remaining??null}:{})})),v10:x.v10,moulin:x.moulin};
}
const file=process.argv[2];if(!file)throw Error('Passer le fichier exporté après l’arrêt du test.');
const baseline=view(rawBase),end=view(readFileSync(file,'utf8'));
const sameSeed=baseline.seed===end.seed;
console.log(JSON.stringify({cohorte:sameSeed?'graine 42':'hors cohorte de comparaison',
 dureeMonde:sameSeed?end.temps-baseline.temps:null,baseline,fin:end,
 deltaPortable:sameSeed?Object.fromEntries(Object.keys(end.portable).map(k=>{
  const key=k as keyof typeof end.portable;return [k,end.portable[key]-baseline.portable[key]];
 })):null,
 inconnues:['Gestes réels et justificatifs : grille observateur (ne se déduisent pas du delta).','Vrais voyages et motivations : traces et debrief, pas seulement le lieu final.']
},null,2));
