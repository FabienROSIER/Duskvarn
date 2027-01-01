import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {shoreRelays} from '../src/carnet.ts';
import {atSea,boatPose,footInteraction,production,restore,serialize,worldCableStatus,worldCarreletStatus} from '../src/world.ts';

const fixture=(name:string)=>readFileSync(new URL('./fixtures/carnets-historiques/'+name+'.json',import.meta.url),'utf8');
const hex=(float:number)=>{
  const bits=Buffer.alloc(8);
  bits.writeDoubleBE(float);
  return bits.toString('hex');
};

const corpus=[
  {name:'v2-mer',version:2,seed:42,sha:'865b0301b81bcd551fbd261090e3eb6810dd23d35dd7c3979b2695a3ec845a37',
    bits:['40901ffffffffff8','4053095837964afc','4020f35417dac6f4','4045800000000100'],
    bag:{bois:13,pierre:4,fibre:6,baies:2}},
  {name:'v3-cable',version:3,seed:233,sha:'5c1abebb4c9a9af9f42de2485e9e0a669ed2eb5a361c96b7cf256812443bf34f',
    bits:['40901e555555554f','40652aaf8ec06333','401b06b5bba947ae','4045b55555555620'],
    bag:{bois:6,pierre:4,fibre:3,baies:2}},
  {name:'v4-contrepoids',version:4,seed:317,sha:'14d234895259d41d63b3bf4db31dc9d47ceb47d083a8d1302175b434cdadcb6f',
    bits:['409019dddddddddc','4064c30832247290','400d3977c0be147a','4046444444444480'],
    bag:{bois:9,pierre:4,fibre:5,baies:2}},
] as const;

for(const sample of corpus)test('export historique '+sample.name+' : reprise sans normalisation ni temps avancé',()=>{
  const raw=fixture(sample.name);
  assert.equal(createHash('sha256').update(raw).digest('hex'),sample.sha,'ne pas régénérer ce fichier avec le lecteur courant');
  assert.equal(JSON.parse(raw).version,sample.version);
  const s=restore(raw);
  assert.ok(s);
  assert.equal(s.seed,sample.seed);
  assert.equal(serialize(s),raw,'tous les enregistrements (y compris les champs optionnels) doivent rester intacts');
  assert.equal(s.dawn&&s.axe&&s.visits.ruins,true);
  assert.deepEqual(s.bag,sample.bag);
  const mill=s.buildings.find(b=>b.kind==='scierie');
  assert.ok(mill);
  assert.deepEqual({x:mill.x,z:mill.z,a:mill.a},{x:-1,z:8,a:0});
  assert.deepEqual(mill.batch,{job:'sciage',start:1030});
  const lot=production(mill,s.t);
  assert.equal(lot?.recipe.output,'planche');
  assert.equal(lot?.recipe.amount,3);
  assert.ok(lot&&lot.remaining>0,'la scierie ne doit rien produire tant que le jeu est fermé');
  assert.deepEqual([s.t,s.player.x,s.player.z,lot.remaining].map(hex),sample.bits);
  switch(sample.version){
    case 2:
      assert.equal(atSea(s),true);
      assert.equal(s.region,'home','en mer, la région reste la rive de départ');
      assert.equal(s.passage,'chenal');
      assert.equal(s.shoalVisited,false);
      assert.ok(s.nav.mode==='sailing'&&s.nav.lastDock==='home');
      assert.deepEqual(boatPose(s),{x:s.player.x,z:s.player.z,heading:s.player.a,speed:5.203541416566627});
      assert.equal(shoreRelays(s),null);
      break;
    case 3: {
      assert.equal(atSea(s),false);
      assert.equal(s.region,'shoal');
      assert.equal(s.shoalVisited&&s.shoalReserveSeen,true);
      assert.equal(s.shoal.nodes.find(n=>n.id==='goulet-noir:basalte-haut')?.left,0);
      assert.deepEqual(s.cable,{phase:'descente',load:4,elapsed:1.1166666666666676,braked:false});
      const {reserve,enTrajet,auQuai,dansSac}=worldCableStatus(s);
      assert.deepEqual([reserve,enTrajet,auQuai,dansSac],[0,4,0,4]);
      const relays=shoreRelays(s);
      assert.deepEqual(relays?.map(r=>[r.id,r.stock]),[
        ['home',{bois:1,pierre:0,fibre:0}],['shoal',{bois:0,pierre:0,fibre:1}]
      ]);
      assert.equal(s.carrelet,undefined);
      break;
    }
    case 4:
      assert.equal(s.region,'shoal');
      assert.equal(s.shoalVisited,true);
      assert.deepEqual(s.carrelet?.state.block,{place:'held',safe:{x:11.094750472246687,z:3.4490650765970345}});
      assert.equal(worldCarreletStatus(s)?.phase,'held');
      assert.equal(footInteraction(s).label,'Poser');
      assert.equal(s.carrelet?.caught,false);
      assert.equal(s.cable,undefined);
      assert.equal(s.shoal.reserve.left,4);
      break;
  }
});

test('les trois exports ne tolèrent ni pose nautique, bilan de charge, ni ancrage contradictoires',()=>{
  // Négatifs synthétiques distincts des trois fichiers historiques, laissés intacts.
  const sea=JSON.parse(fixture('v2-mer'));
  sea.voyage.nav.x+=.125;
  const cable=JSON.parse(fixture('v3-cable'));
  cable.bag.pierre++;
  const block=JSON.parse(fixture('v4-contrepoids'));
  block.carrelet.state.seed++;
  for(const invalid of [sea,cable,block])assert.equal(restore(JSON.stringify(invalid)),null);
});

import {readCarnetBytes} from '../src/carnets-accueil.ts';
test('deux vrais carnets de graines différentes dans une paire historique : aucune reprise ou rotation implicite',()=>{
 const first=fixture('v2-mer'),second=fixture('v3-cable');
 for(const [raw,backup] of [[first,second],[second,first]]){
  const pair={raw,backup},q=readCarnetBytes(pair,true);
  const plain=readCarnetBytes(pair);assert.equal(plain.divergent,true);assert.equal(plain.state,null);assert.equal(plain.canRotate(raw),false);assert.deepEqual(plain.candidates.map(c=>c.raw),[raw,backup]);
  assert.equal(q.future,false);
  assert.equal(q.divergent,true,'deux mondes natifs incompatibles ne sont pas deux révisions');
  assert.equal(q.state,null);assert.equal(q.selectedRaw,null);assert.equal(q.canRotate(raw),false);assert.equal(q.canRotate(backup),false);
  assert.deepEqual(q.bytes,pair);assert.deepEqual(q.candidates.map(c=>c.raw),[raw,backup]);
  assert.match(q.candidates[0].label,new RegExp('graine '+JSON.parse(raw).seed,'i'));
  assert.match(q.candidates[1].label,new RegExp('graine '+JSON.parse(backup).seed,'i'));
  for(const copy of [raw,backup]){const separate=readCarnetBytes({raw:copy,backup:null},true);assert.equal(separate.selectedRaw,copy);assert.equal(serialize(separate.state!),copy);}
 }
 const same=readCarnetBytes({raw:first,backup:first},true);assert.equal(same.divergent,false);assert.equal(same.selectedRaw,first);assert.equal(same.canRotate(first),true);
});
