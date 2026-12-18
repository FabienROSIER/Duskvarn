import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {Bone,Group,Vector3} from 'three';
import {bindFendActor} from '../src/fend-sel-actor.ts';

function fixture(){
  const root=new Group();root.position.set(13,1,-2);root.rotation.y=.78;
  const make=(name:string,x:number,y:number,z:number,parent:Group|Bone)=>{
    const b=new Bone();b.name=name;b.position.set(x,y,z);parent.add(b);return b;
  };
  const anchor=make('Anchor',0,0,0,root),body=make('Body',0,.8,0,anchor);
  make('Plate_Center',0,.45,0,body);
  for(const [side,x] of [['L',1],['R',-1]] as const){
    const p=make('Plate_'+side,x*.36,.35,0,body);
    p.rotation.set(0,.27,x*.12);
    const arm=make('Arm_'+side,x*.54,0,.4,body);
    const claw=make('Claw_'+side,x*.3,.16,.28,arm);
    make('Jaw_'+side,x*.15,.12,.17,claw);
    for(const [key,z] of [['F',.64],['B',-.64]] as const){
      const leg=make('Leg_'+key+side,x*.42,.63,z,anchor);
      const shin=make('Shin_'+key+side,x*.51,-.08,z*.23,leg);
      make('Sole_'+key+side,x*.37,-.55,z*.11,shin);
    }
  }
  root.updateMatrixWorld(true);
  return root;
}
const plan=(r:Group,part:string)=>r.getObjectByName(part)!.getWorldPosition(new Vector3());
const originalWidth=(r:Group)=>plan(r,'Plate_L').distanceTo(plan(r,'Plate_R'));

test('les deux valves s’écartent et aucune patte ne quitte le sol durant l’alerte',()=>{
  const r=fixture(),start=originalWidth(r),origin=r.position.clone();
  const names=['Sole_FL','Sole_FR','Sole_BL','Sole_BR'];
  const points=names.map(n=>plan(r,n));
  bindFendActor(r)('alerte',.2,false);
  assert.ok(originalWidth(r)>start+.15);
  for(let i=0;i<names.length;i++)assert.ok(plan(r,names[i]).distanceTo(points[i])<1e-8);
  assert.ok(r.position.equals(origin));
});
test('la pose réduite est immédiatement lisible et ne dérive pas à la répétition',()=>{
  const r=fixture(),update=bindFendActor(r),start=originalWidth(r);
  update('alerte',0,true);const opened=originalWidth(r);
  update('alerte',.5,true);assert.ok(Math.abs(originalWidth(r)-opened)<1e-9);
  assert.ok(opened>start+.15);
  update('traque',0,true);assert.ok(Math.abs(originalWidth(r)-start)<1e-9);
});
