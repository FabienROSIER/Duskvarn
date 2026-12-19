import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as audio from '../src/audio.ts';
import {attack,newWorld,place,step,WALL_CHARGE_CONFIRMED,type State} from '../src/world.ts';

const {swingCue,worldCue}=audio;

function setup(wall=false){
 const s=newWorld(42);s.t=736;s.axe=true;s.player.a=0;s.enemySeen=true;s.player.temp=100;
 const b={x:s.spawn.x,z:s.spawn.z+1.3};
 if(wall){
   s.bag.bois=3;s.bag.fibre=1;
   assert.ok(place(s,'mur',b,0).ok);
   Object.assign(s.player,{x:b.x,z:b.z-.49});
 }
 s.enemy={x:b.x,z:b.z+(wall?1.55:.45),a:Math.PI,hp:42,phase:'charge',timer:.67,spent:false};
 return s;
}
function swing(s:State){
 const foe=s.enemy,before=foe?.hp??0,windup=s.fight,result=attack(s);
 return swingCue(result,s.fight>windup,!!foe&&foe.hp<before);
}
function charge(s:State){
 const route:({cue:string;hp:number;why:string})[]=[];
 for(let i=0;i<75;i++){
   const strike=s.enemy?.phase==='charge'&&!s.enemy.spent?s.enemy:null;
   step(s,1/60,{x:0,z:0});
   const cue=worldCue(s.condition,!!strike?.spent,s.condition.includes(WALL_CHARGE_CONFIRMED));
   if(cue)route.push({cue,hp:s.player.hp,why:s.condition});
   s.condition='';
 }
 return route;
}

test('la carapace ne résonne qu’avec une vraie perte de PV',()=>{
 const s=setup();
 assert.equal(swing(s),'impact-carapace');
 assert.equal(s.enemy?.hp,19);
 const lethal=setup();lethal.enemy!.hp=7;
 assert.equal(swing(lethal),'impact-carapace');
 assert.equal(lethal.enemy,null);
});
test('un geste dans le vide garde le souffle ; blocage et refus conservent le retour existant',()=>{
 const empty=setup();empty.enemy=null;
 const stamina=empty.player.stamina;
 assert.equal(swing(empty),'frappe');assert.equal(empty.player.stamina,stamina-12);
 assert.equal(swing(empty),'erreur');
 const wood=setup(true);
 assert.equal(swing(wood),'erreur');assert.equal(wood.enemy?.hp,42);
});
test('une charge reçue donne un seul choc, pas l’avertissement même si elle est fatale',()=>{
 const s=setup();
 assert.deepEqual(charge(s),[{cue:'impact-joueur',hp:80,why:'Le choc te coupe le souffle.'}]);
 const lethal=setup();lethal.player.hp=15;
 const cues=charge(lethal);
 assert.equal(lethal.died,1);
 assert.deepEqual(cues.map(x=>x.cue),['impact-joueur']);
});
test('le mur et le raté adverse n’ajoutent aucun son, l’annonce conserve son timbre',()=>{
 const wide=setup();wide.player.x+=3;
 assert.deepEqual(charge(wide),[]);assert.equal(wide.player.hp,100);
 const sheltered=setup(true);
 assert.deepEqual(charge(sheltered),[]);assert.equal(sheltered.player.hp,100);
 assert.equal(worldCue('Le Fend-Sel ouvre sa carapace. Écarte-toi !',false,false),'signal');
 assert.equal(worldCue('La caisse du treuil a touché le quai. '+WALL_CHARGE_CONFIRMED,false,true),'caisse');
});

class Param{
 value=0;
 setValueAtTime(v:number){this.value=v;}
 linearRampToValueAtTime(v:number){this.value=v;}
 exponentialRampToValueAtTime(v:number){this.value=v;}
 setTargetAtTime(v:number){this.value=v;}
 cancelScheduledValues(){}
}
class Bus{
 gain=new Param();frequency=new Param();Q=new Param();type='';onended?:()=>void;
 links:Bus[]=[];
 connect(node:Bus){this.links.push(node);}
 disconnect(){}
}
class Source extends Bus{
 trace:Source[];
 constructor(trace:Source[]){super();this.trace=trace;}
 start(){this.trace.push(this);}
 stop(){}
}
class Context{
 static active:Context|undefined;
 state='running';currentTime=1;destination=new Bus();sources:Source[]=[];buses:Bus[]=[];
 constructor(){Context.active=this;}
 createGain(){const out=new Bus();this.buses.push(out);return out;}
 createBuffer(_n:number,frames:number){const signal=new Float32Array(frames);return {getChannelData:()=>signal};}
 createBufferSource(){return new Source(this.sources);}
 createBiquadFilter(){return new Bus();}
 createOscillator(){return new Source(this.sources);}
 async close(){this.state='closed';}
 async resume(){this.state='running';}
 async suspend(){this.state='suspended';}
}
test('les deux impacts jouent sur Effets, jamais avant un geste, sous mute ni avec Effets à zéro',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'AudioContext');
 const navigator=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'AudioContext',{value:Context,configurable:true});
 let activation=false;
 Object.defineProperty(globalThis,'navigator',{value:{userActivation:{get isActive(){return activation;}}},configurable:true});
 const sounds=audio.createSoundscape(),rain={paused:false,night:true,wet:true,shore:.7};
 const shell='impact-carapace', received='impact-joueur';
 try{
   sounds.update(rain,.16);sounds.play(shell);sounds.unlock();
   assert.equal(Context.active,undefined);
   activation=true;sounds.unlock();activation=false;
   const ctx=Context.active! as Context;
   assert.ok(ctx);
   sounds.setLevels({music:0});sounds.update(rain,.16);
   const from=ctx.sources.length; const effectsBus=ctx.buses[2];
   sounds.play(shell);
   const notes=ctx.sources.slice(from);
   assert.ok(notes.length>0&&notes.length<=4,'un vrai son court a été émis par WebAudio');
   function routes(source:Bus,destination:Bus):boolean{
     return source===destination||source.links.some(n=>routes(n,destination));
   }
   assert.ok(notes.every(note=>routes(note,effectsBus)),'ni ambiance ni musique');
   ctx.currentTime+=.25;
   sounds.play(received);
   assert.ok(ctx.sources.length>from+notes.length);
   const audible=ctx.sources.length;
   sounds.setLevels({effects:0});
   sounds.update(rain,.16);sounds.play(shell);sounds.play(received);
   assert.equal(ctx.sources.length,audible);
   sounds.setLevels({effects:.8});sounds.setMuted(true);sounds.play(shell);sounds.play(received);
   assert.equal(ctx.sources.length,audible);assert.equal(ctx.state,'suspended');
 }finally{
   sounds.dispose();
   if(descriptor)Object.defineProperty(globalThis,'AudioContext',descriptor);else Reflect.deleteProperty(globalThis,'AudioContext');
   if(navigator)Object.defineProperty(globalThis,'navigator',navigator);else Reflect.deleteProperty(globalThis,'navigator');
 }
});
