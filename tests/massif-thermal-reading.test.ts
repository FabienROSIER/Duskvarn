import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {massifThermalReading,localMassifFrame} from '../src/massif-thermal-reading.ts';
import {readNativeMassifCampSave,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {combeGeometry,gatherNativeCombe,placeNativeMassifCamp,nativeCampFireBurns} from '../src/expedition-massif-camp.ts';
import {dist,isWet} from '../src/world.ts';
const input={atSea:false,ready:true,wet:false,covered:false,fire:false,leeward:false,rate:-1.44,temp:100,hp:100};
test('Massif thermal reading is progressive, hysteretic, never spams a stable band or claims a false shelter',()=>{
 let r=massifThermalReading(input,'none');assert.equal(r.band,'none');assert.equal(r.notice,null);
 r=massifThermalReading({...input,temp:48},r.band);assert.equal(r.band,'caution');assert.match(r.notice!,/Froid/);
 r=massifThermalReading({...input,temp:50},r.band);assert.equal(r.band,'caution');assert.equal(r.notice,null);
 assert.equal(massifThermalReading({...input,temp:71,wet:true},'none').band,'caution');
 r=massifThermalReading({...input,temp:29,wet:true},r.band);assert.equal(r.band,'danger');assert.match(r.notice!,/pluie|Pluie/);assert.match(r.notice!,/refuge/);
 r=massifThermalReading({...input,temp:13,hp:72,wet:true},r.band);assert.equal(r.band,'critical');assert.match(r.notice!,/Vie|vie/);
 r=massifThermalReading({...input,temp:13,hp:72,rate:2.8,covered:true},r.band);assert.equal(r.band,'recovery');assert.equal(r.shelter,'À couvert');assert.match(r.notice!,/remonte/);
 r=massifThermalReading({...input,temp:75,rate:14,fire:true,covered:true},r.band);assert.equal(r.band,'none');assert.equal(r.shelter,'À couvert · foyer actif');
 r=massifThermalReading({...input,temp:75,rate:-1.44,wet:true},r.band);assert.equal(r.shelter,null);
 r=massifThermalReading({...input,temp:10,atSea:true},'critical');assert.equal(r.band,'none');assert.equal(r.notice,null);
 assert.equal(massifThermalReading({...input,temp:10,ready:false},'critical').band,'none');
});
test('Massif frame keeps a nearby genuine landmark and player in view, no far waypoint and no mutation',()=>{
 const player={x:170,z:-165},near={x:169,z:-166},far={x:124,z:-234},before={...player};
 const q=localMassifFrame(player,[near,far],false);assert.ok(dist(q,player)>.05&&dist(q,player)<=1.2);assert.ok(dist(q,near)<dist(player,near));assert.deepEqual(player,before);
 assert.deepEqual(localMassifFrame(player,[far],false),player);assert.deepEqual(localMassifFrame(player,[near],true),player);
});
const raw=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['317-quay'];
const f=massifIsland(317,initialMassifProfile(317)),g=combeGeometry(f),idle={steer:0,throttle:0};
function genuine317(delay:number,dwell:number,retreatAtWarning=false){
 const opened=readNativeMassifCampSave(raw);assert.ok(opened.kind==='composite');const s=opened.session,w=s.cloches.world,v=()=>presentationNativeMassif(s)!;
 function tick(sec:number,dir={x:0,z:0}){let remain=sec;while(remain>1e-8){const dt=Math.min(.25,remain),before=w.t;stepExpeditionSession(s,dt,idle,dir);assert.ok(Math.abs(w.t-before-dt)<1e-8,'one clock exactly');remain-=dt;assert.equal(w.died,0,'native death not a passing recovery path');}}
 function foot(q:{x:number;z:number},gap=.48){for(let i=0;i<160;i++){const p=v().player,L=dist(p,q);if(L<gap)return;const ms=Math.max(75,Math.min(1900,Math.floor((L-.16)/4.7*1000)));tick(ms/1000,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});tick(dwell);}assert.fail('native point blocked '+JSON.stringify(q));}
 function warm(){for(let i=0;w.player.temp<96&&i<1600;i++)tick(.25);assert.ok(w.player.temp>=96);}
 function node(index:number){const n=s.massifCamp!.nodes![index]!;foot(g.center);const q=index<2?{x:n.x+(index===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};foot(q,.22);for(let i=0;n.left&&i<35;i++){gatherNativeCombe(s,n.id);tick(Math.max(.5,dwell));}assert.equal(n.left,0);}
 const reading=(prev:'none'|'caution'|'danger'|'critical'|'recovery'='none')=>{const p=v(),before=saveExpedition(s),r=massifThermalReading({atSea:p.atSea,ready:true,wet:isWet(w.t),covered:p.exposure.covered,fire:'fire' in p.exposure&&p.exposure.fire===true,leeward:p.exposure.leeward,rate:p.thermalRate,temp:w.player.temp,hp:w.player.hp},prev);assert.equal(saveExpedition(s),before);return r;};
 foot(f.shelters[2].approach);foot(f.shelters[2].center);warm();tick(delay);foot(f.shelters[2].approach);
 const visited:{x:number;z:number}[]=[];let retreated=false,warningTemp=0;
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center]){foot(q);visited.push(q);
  if(retreatAtWarning&&reading().band==='caution'){warningTemp=w.player.temp;for(const back of visited.slice(0,-1).reverse())foot(back);foot(f.shelters[2].approach);foot(f.shelters[2].center);retreated=true;break;}
 }
 return {s,w,v,tick,foot,warm,node,reading,retreated,warningTemp};
}
test('real 317 rain: the warning permits a voluntary retreat to an actual refuge before continuing',()=>{
 const r=genuine317(480,.8,true);assert.ok(isWet(r.w.t));assert.equal(r.retreated,true);assert.ok(r.warningTemp>50&&r.warningTemp<=72);const gathered={bois:0,pierre:0,fibre:0,baies:0};
 assert.equal(r.v().exposure.covered,true);const before=r.w.player.temp;const warming=r.reading('caution');if(before<50)assert.equal(warming.band,'recovery');r.warm();assert.equal(r.w.died,0);assert.ok(r.w.player.temp>before);assert.deepEqual(r.w.bag,gathered);assert.equal(r.s.massifCamp?.roof,undefined);assert.equal(r.s.massifCamp?.fire,undefined);
 console.log('317 optional refuge choice',JSON.stringify({warningTemp:r.warningTemp,t:r.w.t,hp:r.w.player.hp,temp:r.w.player.temp,died:r.w.died,bag:r.w.bag}));
});
test('real 317 dry: a light paid hearth is optional before fibre, no free material',()=>{
 const r=genuine317(0,.8);assert.equal(isWet(r.w.t),false);r.node(0);r.node(1);r.node(2);
 for(const q of [g.center,g.approaches[0],f.west[4]])r.foot(q);const target=f.west[4];r.foot({x:target.x+2.7,z:target.z},.22);
 const before={...r.w.bag};assert.ok(placeNativeMassifCamp(r.s,'feu',target).ok);assert.equal(r.w.bag.bois,before.bois-3);assert.equal(r.w.bag.pierre,before.pierre-3);assert.equal(r.w.bag.fibre,before.fibre);assert.equal(r.s.massifCamp?.roof,undefined);assert.ok(nativeCampFireBurns(r.s));assert.equal(r.reading().shelter,'Foyer actif');
 r.foot({x:target.x+1.15,z:target.z},.22);assert.equal(r.v().thermalRate,14);r.warm();assert.equal(r.w.died,0);
 console.log('317 optional light hearth',JSON.stringify({t:r.w.t,hp:r.w.player.hp,temp:r.w.player.temp,died:r.w.died,bag:r.w.bag}));
});
