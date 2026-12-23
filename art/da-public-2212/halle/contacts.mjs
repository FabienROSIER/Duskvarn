/** Native shoal and terrace surfaces, unchanged .109/.111. Verify both sign transforms. */
import {shoalWorldHeight} from '../../../src/shoal.ts';
import {heightOuvrageCite} from '../../../src/cite.ts';
import fs from 'node:fs';import{gzipSync}from'node:zlib';
const old=[
 ['pilierA',32.15,7.15,.62,.61,1.20,3.00],
 ['pilierB',32.15,9.42,.62,.61,1.20,3.00],
 ['fragmentEst',38.95,6.20,.19,2.13,1.25,1.55],
 ['seuilOuest',33.50,7.00,2.55,.24,1.22,1.40],
 ['fragmentNord',41.60,17.40,2.40,.41,1.195,1.525],
 ['pilastreNord',43,17.45,.36,.36,1.185,2.015]
];
let report=[];
for(const [id,x,z,w,d,bottom,top] of old){
 let lo=Infinity,hi=-Infinity,variation=0;const samples=[];
 for(let i=0;i<17;i++)for(let j=0;j<17;j++){
  const px=x+w*(i/16-.5),pz=z+d*(j/16-.5),v=Array.from({length:512},(_,seed)=>shoalWorldHeight(seed,px,pz*(seed%2===0?1:-1)));
  const a=Math.min(...v),b=Math.max(...v);lo=Math.min(lo,a);hi=Math.max(hi,b);variation=Math.max(variation,b-a);samples.push([px,pz,a,b]);
 }
 report.push({id,x,z,w,d,bottom,top,lo,hi,variation,newBase:Math.floor((lo-.04)*1000)/1000,samples});
}
let gardenMin=Infinity,gardenMax=-Infinity;
for(let seed=0;seed<512;seed++){const s=seed%2===0?1:-1;for(let i=0;i<17;i++)for(let j=0;j<17;j++){
 const x=33.8+6.45*i/16,z=(12.25+2.95*j/16)*s;const h=Math.max(shoalWorldHeight(seed,x,z),heightOuvrageCite(seed,x,z,'terrasses'));gardenMin=Math.min(gardenMin,h);gardenMax=Math.max(gardenMax,h);
}}
if(report.some(q=>q.variation!==0)||gardenMin!==1.25||gardenMax!==1.25)throw Error('géométrie native non invariante');
let summary={blocks:report.map(({samples,...q})=>q),garden:{min:gardenMin,max:gardenMax,footprint:[33.8,40.25,12.25,15.2]}};
fs.writeFileSync(new URL('contacts.json',import.meta.url),JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary,null,2));
const sites=[];
for(const seed of [42,317])for(const mode of [undefined,'terrasses']){
 const sign=seed%2===0?1:-1,grid=[];
 for(let i=0;i<=72;i++)for(let j=0;j<=96;j++){
  const x=28+19*i/72,z=1+19*j/96,worldZ=z*sign;
  grid.push([x,Math.max(shoalWorldHeight(seed,x,worldZ),heightOuvrageCite(seed,x,worldZ,mode)),worldZ]);
 }
 sites.push({seed,mode:mode??'noye',sign,grid});
}
fs.writeFileSync(new URL('terrain.json.gz',import.meta.url),gzipSync(JSON.stringify({report,sites}),{level:9}));
