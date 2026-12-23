import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {makeTouchSailPilot} from '../experiments/expedition-massif-e2/sail-pilot.ts';
import {readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';
import {interactNativeDent,poseNativeDent} from '../src/expedition-dent.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {dentIsland} from '../src/dent-terrain.ts';import {nativeMassifPassage} from '../src/expedition-massif.ts';
const raw=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8')).find((f:any)=>f.seed===317).quay;
const d=dentIsland(317),idle={steer:0,throttle:0};
for(const scale of [.2,.25,.65,1,1.4])test('Dent native touch pilot measured timing '+scale,()=>{
 const r=readNativeDentSave(raw);assert.ok(r.kind==='composite');const s=r.session,w=s.cloches.world;assert.ok(interactNativeDent(s).ok);
 function tick(sec:number,input=idle){let remain=sec;while(remain>1e-8){const dt=Math.min(.25,remain),before=w.t;stepExpeditionSession(s,dt,input);assert.ok(Math.abs(w.t-before-dt)<1e-8);remain-=dt;}}
 let pulses=0;for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}]){
  const pilot=makeTouchSailPilot(q);let done=false;
  for(let i=0;i<80;i++){const p=poseNativeDent(s),before=saveExpedition(s),cmd=pilot.next(p);assert.equal(saveExpedition(s),before);if(cmd.kind==='done'){done=true;assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1.35);assert.ok(Math.abs(p.speed)<.48);break;}
   assert.notEqual(cmd.kind,'stalled');if(cmd.kind==='stalled')throw Error('pilot stalled');const k=scale*(1+.25*Math.sin(++pulses*2.15));tick(cmd.ms/1000*k,cmd.helm);tick(cmd.settleMs/1000*scale+.7);pilot.observe(p,poseNativeDent(s),cmd);
  }assert.ok(done,'native point must be reached, no setter '+JSON.stringify(q));
 }assert.ok(nativeMassifPassage(s));assert.equal(w.died,0);console.log('measured pilot',JSON.stringify({scale,pulses,pose:poseNativeDent(s),t:w.t}));
});
test('pilot fails closed if repeated real readbacks do not move or turn',()=>{const p={x:140,z:-68.8,heading:0,speed:0},pilot=makeTouchSailPilot({x:166,z:-68.8});let failed=false;for(let i=0;i<15;i++){const cmd=pilot.next(p);if(cmd.kind==='stalled'){failed=true;break;}if(cmd.kind==='done')throw Error('false arrival');pilot.observe(p,p,cmd);}assert.ok(failed);});
