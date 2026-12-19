import {test} from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE,WALL,lineBlocked,sweep} from '../src/solides.ts';
import {attack,canPlace,dist,newWorld,place,restore,serialize,step,warmth,type P,type State} from '../src/world.ts';
const idle={x:0,z:0};
function run(s:State,dir:P,n=35,dt=1/60){for(let i=0;i<n;i++)step(s,dt,dir,true);}
function wall(angle:number){
  const s=newWorld(42),p={x:s.spawn.x,z:s.spawn.z+2.2};
  s.bag.bois=3;s.bag.fibre=1;assert.ok(place(s,'mur',p,angle).ok);
  const c=Math.cos(angle),q=Math.sin(angle);
  const at=(u:number,v:number)=>({x:p.x+c*u-q*v,z:p.z+q*u+c*v});
  const local=(b:P)=>({u:(b.x-p.x)*c+(b.z-p.z)*q,v:(b.z-p.z)*c-(b.x-p.x)*q});
  return {s,at,local,front:{x:q,z:-c},back:{x:-q,z:c}};
}
for(const angle of [0,Math.PI/4,Math.PI/2]){
  test('palissade '+Math.round(angle*180/Math.PI)+'° : arrêt au milieu et à chaque bout, détour libéré',()=>{
    for(const offset of [0,1.36,-1.36])for(const side of [-1,1]){
      const {s,at,local,front,back}=wall(angle);
      Object.assign(s.player,at(offset,side*1.6));run(s,side>0?front:back);
      const n=side*local(s.player).v;
      assert.ok(n>(side>0?.49:.42)&&n<.69,'contact '+JSON.stringify({angle,offset,side,n}));
    }
    const {s,at,local,front}=wall(angle);
    Object.assign(s.player,at(1.82,1.6));run(s,front);
    assert.ok(local(s.player).v<-1,'un détour à 44 cm après le bout reste praticable');
  });
  test('une charge à '+Math.round(angle*180/Math.PI)+'° ne saute pas le bout visible, même sur un pas de 250 ms',()=>{
    const {s,at,local}=wall(angle);
    s.t=720;s.enemySeen=true;Object.assign(s.player,at(1.36,-.49));
    s.enemy={...at(1.36,1.77),a:Math.PI-angle,hp:42,phase:'charge',timer:.67,spent:false};
    run(s,idle,3,.25);
    assert.ok(local(s.enemy).v>.18,'la bête doit rester du côté de l’abord');
    assert.equal(s.player.hp,100);
  });
}
function ref(s:State,x:number,z:number){return {x:s.shelter.x+x,z:s.shelter.z+z};}
for(const seed of [42,118,117]){
  test('refuge graine '+seed+' : l’entrée naturelle reste accessible tandis que les piliers et le dos bloquent',()=>{
    const s=newWorld(seed);s.t=650;
    const cases=[[2.12,1,0,-1,'pilier droit'],[-2.2,1,0,-1,'pilier gauche'],[0,-4,0,1,'dos']] as const;
    for(const [x,z,dx,dz,part] of cases){
      Object.assign(s.player,ref(s,x,z));run(s,{x:dx,z:dz});
      const v=s.player.z-s.shelter.z;
      assert.ok(dz>0?v<-2.80:v>-.75,part+' traversé : '+v);
    }
    for(const [x,dir] of [[3.6,-1],[-3.8,1]]){
      Object.assign(s.player,ref(s,x,-1.23));run(s,{x:dir,z:0});
      assert.ok(-dir*(s.player.x-s.shelter.x)>2.35,'roche franchie depuis le côté');
    }
    Object.assign(s.player,ref(s,0,2.4));run(s,{x:0,z:-1},16,1/60);
    assert.ok(Math.abs(s.player.z-s.shelter.z)<1.58);assert.ok(warmth(s).covered);
    run(s,{x:0,z:1},22,1/60);assert.ok(!warmth(s).covered);
  });
}
test('une charge et la hache n’atteignent pas l’autre côté d’un pilier',()=>{
  const s=newWorld(42);s.t=720;s.enemySeen=true;s.axe=true;
  Object.assign(s.player,ref(s,2.12,-.25),{a:Math.PI,temp:100});
  s.enemy={...ref(s,2.12,-1.95),a:0,phase:'charge',timer:.67,hp:42,spent:false};
  const hit=attack(s);
  assert.equal(hit.ok,false);assert.equal(s.enemy.hp,42);
  run(s,idle,3,.25);assert.equal(s.player.hp,100);
  assert.ok(s.enemy.z-s.shelter.z<-.72);
});
test('les anciennes sauvegardes déjà dans un pilier ou un mur peuvent sortir, mais pas rentrer de nouveau',()=>{
  const old=wall(Math.PI/4);Object.assign(old.s.player,old.at(0,0));
  const w=restore(serialize(old.s))!;run(w,old.back,24);
  assert.ok(old.local(w.player).v>1.3);
  run(w,old.front,48);assert.ok(old.local(w.player).v>0);
  const oldRock=newWorld(42);Object.assign(oldRock.player,ref(oldRock,2.12,-1.19));
  const rock=restore(serialize(oldRock))!;run(rock,{x:0,z:1},28);
  assert.ok(rock.player.z-rock.shelter.z>.8);
  run(rock,{x:0,z:-1},48);assert.ok(rock.player.z-rock.shelter.z>-.75);
});

test('sweep partage le rayon, les coins et le premier impact même pour un segment long',()=>{
  const front={x:1.36,z:1.9},back={x:1.36,z:-2};
  const hit=sweep(WALL,front,back,.29)!;
  assert.ok(hit);assert.ok(Math.abs((front.z+(back.z-front.z)*hit.fraction)-.555)<.004);
  assert.deepEqual([hit.nx,hit.nz],[0,1]);
  // Seul le disque voit ce bord, la hache et la vision ne rencontrent pas un mur élargi.
  assert.equal(lineBlocked(WALL,{x:1.54,z:1},{x:1.54,z:-1}),false);
  assert.ok(sweep(WALL,{x:1.54,z:1},{x:1.54,z:-1},.29));
  assert.equal(sweep(WALL,{x:1.70,z:1},{x:1.70,z:-1},.29),undefined);
});

test('32 graines conservent une ouverture assez large pour marcher à couvert',()=>{
  for(let seed=0;seed<32;seed++){
    const s=newWorld(seed);s.t=650;Object.assign(s.player,ref(s,0,2.4));
    run(s,{x:0,z:-1},17);
    assert.ok(warmth(s).covered,'entrée inaccessible, graine '+seed);
  }
});

test('le fantôme et la pose refusent un bout de palissade tourné sur le joueur sans facturer',()=>{
  const s=newWorld(42),p={x:s.spawn.x,z:s.spawn.z+2.2},a=Math.PI/4;
  const pos=(u:number,v:number)=>({x:p.x+(u-v)*Math.SQRT1_2,z:p.z+(u+v)*Math.SQRT1_2});
  s.bag.bois=6;s.bag.fibre=2;
  for(const [u,v] of [[1.31,.10],[1.54,.12],[-1.60,.01]]){
    Object.assign(s.player,pos(u,v));
    assert.ok(dist(p,s.player)>.9);
    assert.ok(canPlace(s,'mur',p,-a).ok,'la rotation opposée dégage la position du joueur');
    const before=serialize(s);
    assert.equal(canPlace(s,'mur',p,a).why,'Tu te tiens sur l’emplacement');
    assert.equal(place(s,'mur',p,a).ok,false);
    assert.equal(serialize(s),before);
  }
  Object.assign(s.player,pos(0,.88));
  assert.equal(canPlace(s,'mur',p,a).ok,false,'la garde de centre historique reste appliquée');
  Object.assign(s.player,pos(0,1.3));
  assert.ok(place(s,'mur',p,a).ok);
  assert.ok(place(s,'mur',pos(2.6,0),a).ok,'une extension hors du joueur reste posable');
  assert.equal(s.buildings.length,2);
  assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});
});

test('les contours du refuge sont strictement convexes et de sens positif en X/Z',()=>{
  for(const polygon of REFUGE){
    const edges=polygon.edges;
    for(let i=0;i<edges.length;i++){
      const side=edges[i];
      for(let j=0;j<edges.length;j++){
        if(j===i||j===(i+1)%edges.length)continue;
        const vertex=edges[j].a;
        assert.ok((vertex[0]-side.a[0])*side.nx+(vertex[1]-side.a[1])*side.nz<-1e-6);
      }
    }
  }
});
