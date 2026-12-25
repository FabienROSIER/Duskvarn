import * as T from '../dusk-massif-reparent-130-25dec/node_modules/three/build/three.module.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {readNativeMassifCampSave} from '../dusk-massif-reparent-130-25dec/src/expedition-save.ts';
import {presentationNativeMassif} from '../dusk-massif-reparent-130-25dec/src/expedition-massif.ts';
import {massifIsland} from '../dusk-massif-reparent-130-25dec/src/massif-terrain.ts';
import {makeAlpineTerrainLayer} from '../dusk-massif-reparent-130-25dec/src/massif-native-terrain.ts';
import {seaWeather} from '../dusk-massif-reparent-130-25dec/src/world.ts';
const ROOT=new URL('../dusk-massif-reparent-130-25dec/',import.meta.url),out=new URL('./',import.meta.url);
const load=p=>readFileSync(new URL(p,ROOT));
const git=b=>createHash('sha1').update(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])).digest('hex');
const check={'src/render.ts':'0f84d0ac02899bd172476037b21bbcca73aea334','src/massif-native-terrain.ts':'807263d35c405f15f7fb43f857a170f97c053769','src/massif-terrain.ts':'cf7b3f71599b3f71599b3e07dc09006522d6f038b86391eb','src/canonical-alpine-host.ts':'7738ad3b8191aa815d3dfc116474b062b67ea72d','src/alpine-static-stage.ts':'bd7326e87dfbf7baa10d45b79df7f6a45da31639'};
check['src/massif-terrain.ts']='cf7b3f71599b3e07dc09006522d6f038b86391eb';
for(const [p,h] of Object.entries(check))if(git(load(p))!==h)throw Error('source not exact '+p);
const s=readNativeMassifCampSave(JSON.parse(load('experiments/massif-native-render/fixtures.json'))['317-camp']).session,v=presentationNativeMassif(s),p=v.player,site=massifIsland(s.cloches.world.seed,s.massif.profile),h=site.height(p);
const layer=makeAlpineTerrainLayer(site,'massif');layer.sync(p,35);layer.group.updateMatrixWorld(true);
const ratio=1100/704;
function camera(y){const c=new T.OrthographicCamera(-y*ratio,y*ratio,y,-y,.18,176),focus=new T.Vector3(p.x,h+.39,p.z);c.position.copy(focus).add(new T.Vector3(0,Math.sin(.785)*62,Math.cos(.785)*62));c.lookAt(focus);c.updateProjectionMatrix();c.updateMatrixWorld(true);return c}
function stageCamera(){const q=s.massifCamp.roof,focus=new T.Vector3(q.x,site.height(q)+1,q.z),aspect=1100/669,c=new T.OrthographicCamera(-14*aspect,14*aspect,14,-14,.1,550);c.position.copy(focus).add(new T.Vector3(19,22,25));c.lookAt(focus);c.updateProjectionMatrix();c.updateMatrixWorld(true);return c}
const nativeSlope=q=>Math.hypot((site.height({x:q.x+.3,z:q.z})-site.height({x:q.x-.3,z:q.z}))/.6,(site.height({x:q.x,z:q.z+.3})-site.height({x:q.x,z:q.z-.3}))/.6);
function hash(x,z){const h=Math.imul(x,374761393)+Math.imul(z,668265263)|0,n=Math.imul(h^(h>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),u=T.MathUtils.smoothstep(x-ix,0,1),v=T.MathUtils.smoothstep(z-iz,0,1);return T.MathUtils.lerp(T.MathUtils.lerp(hash(ix,iz),hash(ix+1,iz),u),T.MathUtils.lerp(hash(ix,iz+1),hash(ix+1,iz+1),u),v)}
// PROSPECTIVE mathematical candidate; this does not alter any game source.
function candidate(q){const x=q.x-site.center.x,z=q.z-site.center.z,g=nativeSlope(q),coarse=noise(x*.105+19,z*.105-31),fine=noise(x*.27-53,z*.27+47),micro=noise(x*.52+89,z*.52-19),patch=.55*coarse+.3*fine+.15*micro;
 const exposed=T.MathUtils.smoothstep(g,.36,1.08),cover=T.MathUtils.smoothstep(q.y-site.snowline+(patch-.5)*1.1,-.9,.9)*(1-exposed*.97);
 const rock=new T.Color(0x626c72).lerp(new T.Color(0x848174),coarse*.20).lerp(new T.Color(0x404b55),exposed*.66),snow=new T.Color(0xe7f0f7).lerp(new T.Color(0x9fb5ca),.12+T.MathUtils.smoothstep(patch,.2,.85)*.30+exposed*.1);
 const c=rock.lerp(snow,cover);if(q.y<.6)c.lerp(new T.Color(0x6a7268),.45);return c.multiplyScalar(.88+.16*micro+.08*fine);
}
const ray=new T.Raycaster(),hex=c=>'#'+c.getHexString(),lum=c=>c.r*.2126+c.g*.7152+c.b*.0722,percent=(a,n)=>[...a].sort((x,y)=>x-y)[Math.floor((a.length-1)*n)],range=a=>[Math.min(...a),Math.max(...a)];
function sample(c,nx,ny){const rows=[];for(let iz=0;iz<ny;iz++){let row=[];for(let ix=0;ix<nx;ix++){
 ray.setFromCamera(new T.Vector2((ix+.5)/nx*2-1,1-(iz+.5)/ny*2),c);const hit=ray.intersectObject(layer.group,true)[0];if(!hit){row.push(null);continue}
 const q=hit.point,pos=hit.object.geometry.attributes.position,col=hit.object.geometry.attributes.color,f=hit.face;
 const a=new T.Vector3().fromBufferAttribute(pos,f.a),b=new T.Vector3().fromBufferAttribute(pos,f.b),d=new T.Vector3().fromBufferAttribute(pos,f.c),w=new T.Triangle(a,b,d).getBarycoord(q,new T.Vector3());
 const old=new T.Color(...[0,1,2].map(k=>col.array[f.a*3+k]*w.x+col.array[f.b*3+k]*w.y+col.array[f.c*3+k]*w.z));
 const cand=candidate(a).multiplyScalar(w.x).add(candidate(b).multiplyScalar(w.y)).add(candidate(d).multiplyScalar(w.z));row.push({point:q,depth:-q.clone().applyMatrix4(c.matrixWorldInverse).z,slope:nativeSlope(q),old,cand});
 }rows.push(row)}return rows}
function metrics(rows){const flat=rows.flat().filter(Boolean),metric=k=>{let l=flat.map(q=>lum(q[k])),gradient=[];for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){const v=rows[j][i];if(!v)continue;if(i+1<rows[j].length&&rows[j][i+1])gradient.push(Math.abs(lum(v[k])-lum(rows[j][i+1][k])));if(j+1<rows.length&&rows[j+1][i])gradient.push(Math.abs(lum(v[k])-lum(rows[j+1][i][k])))}return {range:range(l),p10:percent(l,.1),p90:percent(l,.9),p95Gradient:percent(gradient,.95)}};return {hit:flat.length,total:rows.length*rows[0].length,height:range(flat.map(q=>q.point.y)),slope:range(flat.map(q=>q.slope)),depth:range(flat.map(q=>q.depth)),snow:flat.filter(q=>q.point.y>=site.snowline).length,old:metric('old'),candidate:metric('cand')}}
const near=camera(8.694),large=camera(24),stage=stageCamera(),grid=[64,41],nrows=sample(near,...grid),orows=sample(large,...grid);
const m={source:'bef73c5e222966d7882468e7e63131283de85fa8',seed:s.cloches.world.seed,profile:s.massif.profile,actor:{x:p.x,z:p.z,y:h},snowline:site.snowline,weather:seaWeather(s.cloches.world.t),matches:check,previous21:{canon:metrics(sample(near,21,21)),stage:metrics(sample(stage,21,21)),overview:metrics(sample(large,21,21))},prospective64:{canon:metrics(nrows),overview:metrics(orows)}};
writeFileSync(new URL('ray-pigment-metrics.json',out),JSON.stringify(m,null,2)+'\n');
const W=1000,H=750,pw=460,ph=294,left=20,right=520,top=78,bottom=432;
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="100%" height="100%" fill="#14232e"/><g fill="#e6eff7" font-family="system-ui,sans-serif"><text x="20" y="24" font-size="18" font-weight="bold">Massif 317 — pigment prospectif, géométrie native et caméra réelles</text><text x="20" y="45" font-size="12">Couleur non éclairée, grille 64×41, sans objet ajouté. Ce n’est pas une capture Chromium.</text><circle cx="765" cy="43" r="4" fill="none" stroke="#f4bf55" stroke-width="2"/><text x="776" y="47" font-size="12">Camp</text><circle cx="841" cy="43" r="4" fill="none" stroke="#55e4d8" stroke-width="2"/><text x="852" y="47" font-size="12">Acteur</text>';
function panel(rows,k,x,y,cam,label){svg+='<text x="'+x+'" y="'+(y-5)+'" font-size="14">'+label+'</text>';for(let z=0;z<rows.length;z++)for(let j=0;j<rows[z].length;j++){const q=rows[z][j];if(!q)continue;svg+='<rect x="'+(x+j*pw/rows[z].length).toFixed(2)+'" y="'+(y+z*ph/rows.length).toFixed(2)+'" width="'+(pw/rows[z].length+.8).toFixed(2)+'" height="'+(ph/rows.length+.8).toFixed(2)+'" fill="'+hex(q[k])+'"/>'}for(const [q,name] of [[p,'Acteur'],[s.massifCamp.roof,'Camp']]){const v=new T.Vector3(q.x,site.height(q)+.03,q.z).project(cam),px=x+(v.x+1)*pw/2,py=y+(1-v.y)*ph/2;if(Math.abs(v.x)<=1&&Math.abs(v.y)<=1)svg+='<circle cx="'+px+'" cy="'+py+'" r="'+(name==='Camp'?5:3)+'" fill="none" stroke="'+(name==='Camp'?'#f4bf55':'#55e4d8')+'" stroke-width="2"/>';}svg+='<rect x="'+x+'" y="'+y+'" width="'+pw+'" height="'+ph+'" fill="none" stroke="#d1e2e8"/>'}
panel(nrows,'old',left,top,near,'Proche actuelle · y8,694 · palette existante');panel(nrows,'cand',right,top,near,'Proche actuelle · pigment proposé');panel(orows,'old',left,bottom,large,'Vue montagne possible · y24 · palette existante');panel(orows,'cand',right,bottom,large,'Vue montagne possible · pigment proposé');svg+='</g></svg>';writeFileSync(new URL('planche-pigment-prospective.svg',out),svg);layer.dispose();console.log(JSON.stringify(m.prospective64,null,1));
