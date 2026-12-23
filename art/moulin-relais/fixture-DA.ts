/** Reconstructs the sealed native test fixtures only; no allocation/production runtime changes. */
import {writeFileSync} from 'node:fs';
import {newWorld,stock,place,canPlace,dist,islandToWorld,constructionGround,type P} from '../../src/world.ts';
import {moulinLinkClear,moulinExposure,moulinWind} from '../../src/lab-moulin-relais.ts';
const cases=[];
for(const seed of [42,233])for(const shade of [false,true]){
 const s=newWorld(seed);s.t=1120;s.dawn=s.shoalVisited=s.axe=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...stock(s),planche:20,corde:20,cape:true};Object.assign(s.player,s.chart.docks.shoal.land,{temp:100});
 if(shade&&seed===42)Object.assign(s.player,islandToWorld(seed,'shoal',{x:-21,z:0}));const p={...s.player},candidates:P[]=[];
 for(let dx=-3.3;dx<=3.3;dx+=.4)for(let dz=-3.3;dz<=3.3;dz+=.4)if(Math.hypot(dx,dz)<=3.3)candidates.push({x:p.x+dx,z:p.z+dz});
 const saw=shade?islandToWorld(seed,'shoal',seed===42?{x:-21,z:-2}:{x:-22.5,z:-.5}):{x:p.x-.1,z:p.z-.9};if(!place(s,'scierie',saw,0).ok)throw Error('saw');
 const box=candidates.find(q=>dist(q,saw)<=3.5&&moulinLinkClear(s,saw,q)&&canPlace(s,'casier',q,0).ok)!;if(!box||!place(s,'casier',box,0).ok)throw Error('box');
 const bench=candidates.find(q=>dist(q,saw)<=3.5&&canPlace(s,'etabli',q,0).ok&&Math.abs((q.x-saw.x)*(box.z-saw.z)-(q.z-saw.z)*(box.x-saw.x))/dist(saw,box)>1.05)!;if(!bench||!place(s,'etabli',bench,0).ok)throw Error('bench');
 const o=(q:P)=>({...q,a:0,y:constructionGround(s,q.x,q.z)});const exposure=moulinExposure(s,saw);if(exposure.clearFraction!==(shade?0:1))throw Error('exposure');
 cases.push({seed,shade,saw:o(saw),crate:o(box),bench:o(bench),link:dist(saw,box),exposure,powerDry:moulinWind(s,saw,1120).power,powerRain:moulinWind(s,saw,1570).power});
 const nx=91,nz=101,points:number[][]=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const u=-4.5+i*.1,v=-4+j*.1;points.push([u,-v,constructionGround(s,saw.x+u,saw.z+v)-constructionGround(s,saw.x,saw.z)]);}
 writeFileSync(`/tmp/moulin-ground-${seed}-${shade?'ombre':'vent'}.json`,JSON.stringify({nx,nz,points}));
}
writeFileSync(new URL('MESURES-DA.json',import.meta.url),JSON.stringify({source:'fixture native de préqualification, matériaux injectés avant pose; aucune preuve durée humaine',cases},null,2)+'\n');
