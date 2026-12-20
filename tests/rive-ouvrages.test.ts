import assert from 'node:assert/strict';
import test from 'node:test';
import {legacyBuildingShore} from '../src/rive-ouvrages.ts';
import {shoreRelays} from '../src/carnet.ts';
import {canPlace,dist,newWorld,place,restore,serialize,transferCrate,worldHeight,type Build,type P,type State} from '../src/world.ts';

const ulp=2**-46; // Distance exacte entre deux doubles consécutifs autour de 110.
test('x=110 reste au Rivage pour un ouvrage historique ; ce seuil ne mesure pas le sol',()=>{
  assert.equal(legacyBuildingShore({x:110-ulp}),'home');
  assert.equal(legacyBuildingShore({x:110}),'home');
  assert.equal(legacyBuildingShore({x:110+ulp}),'shoal');
  // L'ouvrage historique est classé par abscisse ; ces deux points sont pourtant en mer.
  assert.equal(worldHeight(42,110,0),0);
  assert.equal(worldHeight(42,110+ulp,0),0);
});

function mark(s:State,kind:Build,near?:P){
  const p={...s.player};
  for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
    const q={x:p.x+dx,z:p.z+dz};
    if(dist(p,q)<=1.2||dist(p,q)>3.5||near&&dist(near,q)>3.5)continue;
    if(canPlace(s,kind,q).ok)return q;
  }
  assert.fail('Aucun sol constructible proche pour '+kind+' · '+s.seed+'/'+s.region);
}

test('la pose, le financement et le carnet laissent chaque casier sur sa rive',()=>{
  for(const seed of [42,233,317]){
    const s=newWorld(seed);
    s.axe=s.dawn=s.visits.ruins=true;
    s.bag={bois:18,pierre:20,fibre:12,baies:5};
    const home=mark(s,'casier');
    assert.ok(place(s,'casier',home,0).ok);
    const homeId=s.buildings[0].id;
    assert.ok(transferCrate(s,homeId,'pierre','deposit').ok);
    assert.match(canPlace(s,'casier',home).why,/déjà un casier/);

    // Checkpoint à terre au Goulet, sans changer l'abscisse des ouvrages posés.
    s.region='shoal';s.shoalVisited=true;s.nav={version:1,mode:'moored',dock:'shoal'};
    Object.assign(s.player,s.shoal.plateau);
    const shoal=mark(s,'casier');
    assert.ok(place(s,'casier',shoal,0).ok,'un casier au Rivage ne bloque pas celui du Goulet');
    const shoalId=s.buildings[1].id;
    assert.match(canPlace(s,'casier',shoal).why,/déjà un casier/);
    const fire=mark(s,'feu',shoal);
    for(const k of ['bois','pierre'] as const)for(let i=0;i<3;i++)assert.ok(transferCrate(s,shoalId,k,'deposit').ok);

    s.bag.bois=s.bag.pierre=0;
    const before=serialize(s);
    assert.equal(canPlace(s,'feu',fire).ok,false);
    assert.equal(canPlace(s,'feu',fire,0,true).ok,true);
    assert.equal(serialize(s),before);
    assert.ok(place(s,'feu',fire,0,true).ok);
    const resumed=restore(serialize(s));
    assert.ok(resumed);
    assert.deepEqual(shoreRelays(resumed)?.map(r=>[r.id,r.stock]),[
      ['home',{bois:0,pierre:1,fibre:0}],['shoal',{bois:0,pierre:0,fibre:0}]
    ]);
    assert.deepEqual(resumed.buildings.map(b=>[b.kind,b.x,b.z]),[
      ['casier',home.x,home.z],['casier',shoal.x,shoal.z],['feu',fire.x,fire.z]
    ]);
  }
});

test('la lecture v1 conserve sa classification de doublons de part et d’autre de la frontière',()=>{
  // Négatif de compatibilité construit en mémoire : le lecteur v1 historique ne teste pas le sol des ouvrages.
  // Le jeu en marche ne laisse pas réellement poser un casier en mer.
  const legacy=JSON.parse(serialize(newWorld(42)));
  assert.equal(legacy.version,1);
  legacy.buildings=[{id:'pose-1',kind:'casier',a:0,x:110,z:0},{id:'pose-2',kind:'casier',a:0,x:110+ulp,z:1}];
  legacy.serial=2;
  assert.ok(restore(JSON.stringify(legacy)));
  legacy.buildings[0].x=110+ulp;
  assert.equal(restore(JSON.stringify(legacy)),null);
});
