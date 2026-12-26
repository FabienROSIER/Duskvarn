/** Native terrain sample, studio evidence only. No runtime mesh or engine edits. */
import {readFileSync,writeFileSync} from 'node:fs';
import {massifBaseSite,readMassifSession} from '../../src/massif.ts';
const d=new URL('../../experiments/assises-pente/',import.meta.url),m=JSON.parse(readFileSync(new URL('MESURES.json',d),'utf8'));
const site=massifBaseSite(readMassifSession(readFileSync(new URL('fixtures/terrasse.json',d),'utf8'))!),a=m.deck.geometry[0].assise,c=Math.cos(a.a),s=Math.sin(a.a),points:number[][]=[];
const nx=69,nz=45;
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
 const u=-1.4+i*.075,v=-1.1+j*.075;points.push([u,-v,site.height({x:a.x+u*c+v*s,z:a.z-u*s+v*c})-a.top]);
}
writeFileSync(new URL('studio-ground.json',import.meta.url),JSON.stringify({nx,nz,points}));
