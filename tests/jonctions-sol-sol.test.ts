import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,place,canPlace,manage,restore,serialize,step,dist} from '../src/world.ts';
import {joindre,triangle,conflit,contour,type Pose} from '../src/jonctions.ts';
import {frame} from '../src/solides.ts';
function corner(angle:number,sens:number){
 const s=newWorld(118),a=sens*angle*Math.PI/180;
 Object.assign(s.player,{x:-9,z:14.2});
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 s.atelier={...stock(s),bench2:true};
 s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10+1.3*Math.cos(a),z:16+1.3*Math.sin(a),a}];s.serial=2;
 const t=joindre(s,'caillebotis',{x:-10+.88*Math.cos(a/2),z:16+.88*Math.sin(a/2)},0);
 assert.equal(t.angleSol,angle);
 assert.ok(place(s,'caillebotis',t,t.a).ok);
 const f=frame(t,-t.a),demi=triangle(angle).demi;
 const at=(x:number,z:number)=>{const shift=f.normal(x,z);return {x:t.x+shift.x,z:t.z+shift.z};};
 const target={...at(0,demi+.75),a:t.a},aim=at(.08,demi+.75-.12);
 return {s,t,f,demi,at,target,aim};
}
function matchBase(t:Pose,demi:number,p:Pose){
 const local=frame(t,-t.a).local(p);
 assert.ok(Math.abs(local.x)<1e-8,'le carré est centré devant la base');
 assert.ok(Math.abs(local.z-(demi+.75))<1e-8,'le bord est en contact exact');
 assert.equal(p.a,t.a,'la pose reprend le vrai angle du sol, pas la rotation brute');
 assert.equal(p.angleSol,undefined,'le nouveau sol reste carré');
 const points=contour({...p,kind:'caillebotis'}).map(frame(t,-t.a).local);
 assert.ok(Math.abs(Math.min(...points.map(q=>q.z))-demi)<1e-8);
 assert.equal(conflit({...p,kind:'caillebotis'},{...t,kind:'caillebotis'}),false);
}
for(const angle of [90,135])for(const sens of [-1,1])test('raccord carré sur un triangle '+angle+'° côté '+sens+' : aperçu, coût, reprise et marche',()=>{
 const {s,t,demi,target,aim}=corner(angle,sens);
 assert.ok(canPlace(s,'caillebotis',target,target.a).ok,'la pose physique exacte est possible');
 assert.equal(canPlace(s,'caillebotis',aim,0).ok,false,'la position brute chevauche');
 const before=serialize(s),p=joindre(s,'caillebotis',aim,0);
 assert.equal(serialize(s),before,'le calcul d’aperçu ne modifie pas le carnet');
 matchBase(t,demi,p);
 assert.ok(canPlace(s,'caillebotis',p,p.a).ok);
 const bois=s.bag.bois,pierre=s.bag.pierre;
 assert.ok(place(s,'caillebotis',p,p.a).ok);
 assert.equal(s.bag.bois,bois-3);assert.equal(s.bag.pierre,pierre-1);
 const restored=restore(serialize(s))!;
 assert.deepEqual(restored.buildings,s.buildings);
 const saved=serialize(restored);
 assert.equal(place(restored,'caillebotis',p,p.a).ok,false);
 assert.equal(serialize(restored),saved);
 // Les deux pièces restent marchables ; l'approche se fait dans l'axe du passage.
 Object.assign(restored.player,{x:p.x,z:p.z});
 const dir={x:(t.x-p.x)/dist(t,p),z:(t.z-p.z)/dist(t,p)};
 for(let i=0;i<60&&dist(restored.player,t)>.2;i++)step(restored,1/60,dir);
 assert.ok(dist(restored.player,t)<.25,'on passe du carré au triangle sans obstacle nouveau');
});
for(const sens of [-1,1])test('base étroite de 45° côté '+sens+' : jamais de raccord à travers une paroi',()=>{
 const {s,t,demi,target,aim}=corner(45,sens);
 assert.equal(canPlace(s,'caillebotis',target,target.a).ok,false);
 const raw=serialize(s),blocked=joindre(s,'caillebotis',aim,0);
 assert.notDeepEqual(blocked,target);
 assert.equal(canPlace(s,'caillebotis',blocked,blocked.a).ok,false);
 assert.equal(serialize(s),raw);
 // Le même triangle reste raccordable lorsque ses anciens murs sont démontés.
 assert.ok(manage(s,'pose-1','remove').ok);assert.ok(manage(s,'pose-2','remove').ok);
 assert.ok(canPlace(s,'caillebotis',target,target.a).ok);
 const p=joindre(s,'caillebotis',aim,0);
 matchBase(t,demi,p);
 assert.ok(place(s,'caillebotis',p,p.a).ok);
});
test('Libre conserve le choix de pose et ne force pas de raccord ni de dépense',()=>{
 const {s,t,at,demi}=corner(90,1);
 const raw={...at(.05,demi+.75+.2),a:t.a};
 assert.ok(canPlace(s,'caillebotis',raw,raw.a).ok);
 assert.ok(place(s,'caillebotis',raw,raw.a).ok);
 assert.deepEqual(s.buildings.at(-1),{id:'pose-4',kind:'caillebotis',...raw});
});
test('pas d’aimant derrière la pointe ni de raccord au travers d’une porte',()=>{
 const {s,t,demi,at,target,aim}=corner(90,1);
 assert.ok(manage(s,'pose-1','remove').ok);assert.ok(manage(s,'pose-2','remove').ok);
 const tip=at(0,-demi-.1);
 assert.deepEqual(joindre(s,'caillebotis',tip,0),{...tip,a:0});
 // Une ancienne porte ouverte occupe la continuation ; sa zone reste libre.
 s.buildings.push({id:'pose-'+ ++s.serial,kind:'porte',x:target.x,z:target.z,a:-target.a,doorOpen:true});
 assert.equal(canPlace(s,'caillebotis',target,target.a).ok,false);
 assert.notDeepEqual(joindre(s,'caillebotis',aim,0),target);
 assert.equal(restore(serialize(s))?.buildings.at(-1)?.doorOpen,true);
});
