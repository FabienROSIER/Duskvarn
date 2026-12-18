import assert from 'node:assert/strict';
import test from 'node:test';
import {createHeroGait, solveTwoSegments, type GaitRoot, type LegRig, type LegSolution, type V3} from '../src/hero-gait.ts';
import {newWorld,step,worldHeight} from '../src/world.ts';

const v=(x=0,y=0,z=0):V3=>({x,y,z});
const separation=(a:V3,b:V3)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const level=()=>0;
const close=(a:number,b:number,eps=1e-7)=>assert.ok(Math.abs(a-b)<=eps,`${a} != ${b} (tol. ${eps})`);
const segmentOut=():LegSolution=>({knee:v(),ankle:v(),limited:false});
const anatomy=(side:number):LegRig=>({
  thigh:.50,shin:.46,restHip:v(side*.20,.87),restSole:v(side*.22,0,.09),
  ankleFromSole:v(.008*side,.125,-.07),kneePole:v(.11*side,-.17,1)
});
const specs=[anatomy(1),anatomy(-1)] as const;
const hips=(p:GaitRoot):[V3,V3]=>specs.map(({restHip:h})=>
  v(p.x+h.x*Math.cos(p.heading)+h.z*Math.sin(p.heading),p.y+h.y,
    p.z-h.x*Math.sin(p.heading)+h.z*Math.cos(p.heading))) as [V3,V3];
const root=(x=0,y=0,z=0,heading=0,zone='home'):GaitRoot=>({x,y,z,heading,zone});

test('la jambe garde les deux longueurs et prend son plan du côté du genou fourni',()=>{
  const h=v(2,3,-4),a=v(2,3,-1),out=segmentOut();
  solveTwoSegments(h,a,v(1,0,.4),5,4,out);
  assert.deepEqual(out.ankle,a);assert.deepEqual(out.knee,v(6,3,-1));assert.equal(out.limited,false);
  solveTwoSegments(h,a,v(0,1,.4),5,4,out);
  assert.deepEqual(out.knee,v(2,7,-1));
  assert.deepEqual(h,v(2,3,-4));assert.deepEqual(a,v(2,3,-1));
});

test('cible hors de portée, repli sur la hanche et axe colinéaire restent finis et sans étirement',()=>{
  const h=v(1,2,-3), out=segmentOut();
  for(const a of [v(16,2,-3),h,v(1,2,-2.95)]){
    solveTwoSegments(h,a,v(1,0,0),.55,.34,out);
    assert.ok(out.limited);
    assert.ok(Object.values(out.knee).concat(Object.values(out.ankle)).every(Number.isFinite));
    close(separation(out.knee,h),.55);
    close(separation(out.knee,out.ankle),.34);
  }
  solveTwoSegments(h,v(1.7,2,-3),v(1,0,0),.55,.34,out);
  assert.ok(!out.limited);
  close(separation(out.knee,h),.55);close(separation(out.knee,out.ankle),.34);
  assert.throws(()=>solveTwoSegments(h,h,v(),0,.5,out),RangeError);
});

test('sur le rivage réellement marché en 0.1.4, la semelle en appui ne glisse plus avec la racine',()=>{
  const s=newWorld(42),floor=(x:number,z:number)=>worldHeight(s.seed,x,z);
  const c=createHeroGait(specs,floor);
  const first=root(s.player.x,floor(s.player.x,s.player.z),s.player.z,Math.PI/2);
  c.sample(first,hips(first),0);
  let plant:V3|undefined,startRoot=0,full=0,maxSlip=0;
  let minClearance=Infinity,maxClearance=-Infinity;
  for(let i=0;i<105;i++){
    step(s,1/60,{x:1,z:0});
    const p=root(s.player.x,floor(s.player.x,s.player.z),s.player.z,s.player.a);
    const frame=c.sample(p,hips(p),1/60),[left,right]=frame.legs;
    assert.ok(left.planted||right.planted,'au moins un appui sur le replat');
    if(left.planted){
      if(!plant){plant={...left.sole};startRoot=p.x;}
      maxSlip=Math.max(maxSlip,Math.hypot(plant.x-left.sole.x,plant.z-left.sole.z));
      const d=left.sole.y-floor(left.sole.x,left.sole.z);
      minClearance=Math.min(minClearance,d);maxClearance=Math.max(maxClearance,d);
    }else if(plant){
      if(p.x-startRoot>.43)full++;
      plant=undefined;
    }
  }
  // 0.1.4 : sur sol plat en régime de marche, racine = 2,48 × .58 m/appui.
  // La pointe recule de 2 × .78 × sin(.43) m, donc ~0,79 m d'avance nette.
  const baselineSlip=2.48*.58-2*.78*Math.sin(.43);
  assert.ok(baselineSlip>.75&&baselineSlip<.81);
  assert.ok(full>=4,'la comparaison couvre plusieurs appuis complets et pas seulement des poses arrêtées');
  assert.ok(maxSlip<.03&&maxSlip<baselineSlip*.05,`glissement ${maxSlip} m`);
  assert.ok(minClearance>=-.015&&maxClearance<=.035,`jeu de semelle [${minClearance},${maxClearance}] m`);
});

test('à parcours interpolé identique, la foulée et les articulations concordent à 60 et 120 Hz',()=>{
  const snapshots=(hz:number)=>{
    const c=createHeroGait(specs,level),seen:Array<{phase:number;left:V3;right:V3}>=[];
    const p0=root();c.sample(p0,hips(p0),0);
    for(let i=1;i<=hz*3;i++){
      const p=root(0,0,i*4.7/hz), f=c.sample(p,hips(p),1/hz);
      if(i%(hz/12)===0)seen.push({phase:f.phase,left:{...f.legs[0].sole},right:{...f.legs[1].sole}});
    }
    return seen;
  };
  const at60=snapshots(60),at120=snapshots(120);
  at60.forEach((f,i)=>{
    const t=at120[i]; close(f.phase,t.phase);
    assert.ok(separation(f.left,t.left)<1e-6&&separation(f.right,t.right)<1e-6);
  });
  assert.ok(new Set(at60.map(q=>q.phase.toFixed(7))).size>25);
});

test('le pied en appui suit un vrai relief borné sans dépasser deux sondes et un rebord n’étire pas la jambe',()=>{
  let reads=0;
  const terrain=(x:number,z:number)=>.13*z+.08*x+(z>12?3:0);
  const c=createHeroGait(specs,(x,z)=>{reads++;return terrain(x,z);});
  let good=0;
  for(let i=0;i<88;i++){
    const z=i*.08,p=root(0,terrain(0,z),z),h=hips(p);
    reads=0;
    const f=c.sample(p,h,1/60);
    assert.equal(reads,2);
    f.legs.forEach((l,k)=>{
      close(separation(h[k],l.knee),.50);close(separation(l.knee,l.ankle),.46);
      if(!l.planted)return;
      close(l.sole.y-terrain(l.sole.x,l.sole.z),.02);
      good++;
    });
  }
  assert.ok(good>86);
  const edge=root(0,terrain(0,11.98),11.98),h=hips(edge);
  const f=c.sample(edge,h,1/60);
  assert.ok(f.legs.some(l=>l.limited&&!l.planted),'le rebord est hors plage de compensation');
  f.legs.forEach((l,k)=>{
    assert.ok(Math.abs(l.target.y-edge.y)<.22);
    close(separation(h[k],l.knee),.50);close(separation(l.knee,l.ankle),.46);
  });
});

test('une morphologie plus courte impose un pas plus court sans changer les mètres de la racine',()=>{
  const original=createHeroGait(specs,level);
  const short=specs.map(r=>({...r,thigh:.44,shin:.42})) as [LegRig,LegRig];
  const shorter=createHeroGait(short,level),p=root();
  assert.ok(shorter.sample(p,hips(p),0).stride<original.sample(p,hips(p),0).stride*.75);
  const before=structuredClone(p);original.sample(p,hips(p),0);
  assert.deepEqual(p,before);
});

test('téléport et changement de zone oublient les anciens appuis, même si les coordonnées se recouvrent',()=>{
  const c=createHeroGait(specs,level),fresh=createHeroGait(specs,level);
  for(let i=0;i<22;i++){
    const p=root(0,0,i*.083);c.sample(p,hips(p),1/60);
  }
  const jump=root(24,0,-12);
  assert.deepEqual(c.sample(jump,hips(jump),1/60),fresh.sample(jump,hips(jump),1/60));
  for(let i=0;i<14;i++){
    const p=root(24,0,-12+i*.083);c.sample(p,hips(p),1/60);
  }
  const zone=root(24,0,-12+13*.083,.6,'shoal');
  fresh.reset();
  assert.deepEqual(c.sample(zone,hips(zone),1/60),fresh.sample(zone,hips(zone),1/60));
});

test('arrêt, mode réduit et assise ne rejouent ni foulée, ni sonde de terrain depuis le bateau',()=>{
  let reads=0;
  const c=createHeroGait(specs,()=>{reads++;return 0;});
  let p=root();
  for(let i=0;i<15;i++){
    p=root(0,0,i*.08);c.sample(p,hips(p),1/60);
  }
  let f=c.sample(p,hips(p),1/60);
  for(let i=0;i<24;i++)f=c.sample(p,hips(p),1/60);
  const stop=structuredClone(f);
  assert.ok(f.legs.every(l=>l.planted));
  assert.deepEqual(c.sample(p,hips(p),1/60),stop);
  const short=root(0,0,p.z+.05);
  f=c.sample(short,hips(short),1/60,'reduced');
  assert.ok(f.legs.every(l=>l.planted&&Math.abs(l.sole.y-.02)<1e-8));
  assert.equal(f.phase,stop.phase,'pas de cycle en mouvement réduit');
  reads=0;
  const board=root(0,0,short.z+.03,0,'sea');
  f=c.sample(board,hips(board),1/60,'seated');
  assert.equal(reads,0);assert.equal(f.hasPose,false);
  const home=root(3,0,3,Math.PI/2);
  const fresh=createHeroGait(specs,level);
  assert.deepEqual(c.sample(home,hips(home),1/60),fresh.sample(home,hips(home),1/60));
});

test('la sortie et ses vecteurs sont réutilisés, pas de dérive si la même pose est relue',()=>{
  const c=createHeroGait(specs,level),p=root();
  const a=c.sample(p,hips(p),0),leg=a.legs[0],sole=leg.sole,hip=hips(p);
  const original=structuredClone(a);
  for(let i=0;i<20;i++)assert.equal(c.sample(p,hip,0),a);
  assert.equal(a.legs[0],leg);assert.equal(leg.sole,sole);assert.deepEqual(a,original);
});

test('un bref lâcher suivi d’une reprise ne saute pas de la pose d’arrêt à l’ancien appui',()=>{
  const c=createHeroGait(specs,level);
  const p0=root();c.sample(p0,hips(p0),0);
  for(let i=1;i<=13;i++){
    const p=root(0,0,i*4.7/60);c.sample(p,hips(p),1/60);
  }
  const stop=root(0,0,13*4.7/60);
  c.sample(stop,hips(stop),.05);
  const mid=structuredClone(c.sample(stop,hips(stop),.07));
  const resumed=root(0,0,stop.z+.025);
  const frame=c.sample(resumed,hips(resumed),1/60);
  const jump=Math.max(...frame.legs.map((l,i)=>separation(l.sole,mid.legs[i].sole)));
  assert.ok(jump<.085,`seulement 2,5 cm de mouvement, mais une semelle a sauté de ${jump} m`);
  assert.notEqual(frame.phase,mid.phase);
});

test('un rig presque verrouillé signale le fléchissement nécessaire au lieu de trottiner sur place',()=>{
  const lock=specs.map(r=>({...r,thigh:.473,shin:.347,restHip:{...r.restHip,y:1.04},
    ankleFromSole:{...r.ankleFromSole,y:.225}})) as [LegRig,LegRig];
  const straight=createHeroGait(lock,level), p=root(), q=root(0,0,.3);
  const initial=straight.sample(p,hips(p),0).phase;
  assert.equal(straight.sample(q,hips(q),1/60).phase,initial,'sans débattement, pas de cycle artificiellement très rapide');
  assert.equal(straight.calibration.canWalk,false);
  const down=straight.calibration.hipDrop;
  assert.ok(down!==null&&down>.08&&down<.20);
  const bent=lock.map(r=>({...r,restHip:{...r.restHip,y:r.restHip.y-down-.003}})) as [LegRig,LegRig];
  const ready=createHeroGait(bent,level);
  const joints=(r:GaitRoot):[V3,V3]=>bent.map(({restHip:h})=>({x:r.x+h.x,y:r.y+h.y,z:r.z+h.z})) as [V3,V3];
  assert.ok(ready.calibration.canWalk);
  assert.ok(ready.sample(p,joints(p),0).stride>=1.10-1e-8);
  assert.notEqual(ready.sample(q,joints(q),1/60).phase,initial);
});
