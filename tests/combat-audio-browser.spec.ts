import {waitFendReady} from './fend-ready.ts';
import {expect,test,type Page,type TestInfo} from '@playwright/test';
import {newWorld,place,serialize,type State} from '../src/world.ts';

const SAVE='duskvarn-v1-1';
const portrait={viewport:{width:320,height:568},hasTouch:true,isMobile:true};
const shell=[782,1354],received=[151,366],warning=[345,295,202];
type Oscillation={frequency:number;kind:OscillatorType;state:AudioContextState};
type TracedWindow=Window&{combatOscillators:Oscillation[]};

function observeAudio(){
  const initial=new WeakMap<AudioParam,number>();
  const result:Oscillation[]=[];
  (window as unknown as TracedWindow).combatOscillators=result;
  // Read only WebAudio scheduling. Keep the original calls and the actual browser audio graph.
  const value=AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime=function(v,time){
    const target=value.call(this,v,time);initial.set(this,v);return target;
  };
  const launch=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(when){
    launch.call(this,when);
    result.push({frequency:initial.get(this.frequency)??this.frequency.value,kind:this.type,state:this.context.state});
  };
}

function encounter(mode:'action'|'charge'|'mur'){
  const s=newWorld(42);
  s.t=736;s.axe=true;s.player.a=0;s.enemySeen=true;s.player.temp=100;
  if(mode==='mur'){
    s.bag.bois=3;s.bag.fibre=1;
    const wall={x:s.spawn.x,z:s.spawn.z+1.3};
    if(!place(s,'mur',wall,0).ok)throw Error('Pose de la palissade impossible.');
    Object.assign(s.player,{x:wall.x,z:wall.z-.58});
    s.enemy={x:wall.x,z:wall.z+1.55,a:Math.PI,hp:42,phase:'alerte',timer:3,spent:false};
  }else if(mode==='charge'){
    s.enemy={x:s.player.x,z:s.player.z+2.7,a:Math.PI,hp:42,phase:'charge',timer:.65,spent:false};
  }else{
    s.enemy={x:s.player.x,z:s.player.z+1.75,a:Math.PI,hp:42,phase:'alerte',timer:4.7,spent:false};
  }
  return s;
}

async function boot(page:Page,s:State){
  await page.addInitScript(observeAudio);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
  await page.goto('/');
  await page.locator('#continue').tap();if(s.enemy)await waitFendReady(page);
}
const sound=(p:Page)=>p.evaluate(()=>(window as unknown as TracedWindow).combatOscillators);
const frequencies=async(p:Page)=> (await sound(p)).map(n=>n.frequency);
const saved=(p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),SAVE);
const attach=async(p:Page,info:TestInfo)=>{
  await info.attach('ordonnancement-web-audio',{body:JSON.stringify(await sound(p)),contentType:'application/json'});
};
function noImpact(notes:number[]){
  for(const f of [...shell,...received])expect(notes).not.toContain(f);
}

test('la touche du joueur baisse les PV et programme le timbre de carapace',async({browser},info)=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage();
  try{
    await boot(p,encounter('action'));
    const attackButton=p.locator('#attack');
    // La fuite ne dure que 0,65 s. Une vraie nouvelle attaque peut être
    // annoncée pendant les échanges Playwright, sans provenir de ce coup.
    // Échantillonner le son AVANT et APRÈS le même clic, sans tick entre les deux.
    await attackButton.evaluate(button=>{
      const trace=(window as unknown as TracedWindow).combatOscillators;
      let from=0;
      button.addEventListener('click',()=>{from=trace.length;},{capture:true,once:true});
      button.addEventListener('click',()=>{
        const notice=document.querySelector('#notice')?.textContent;
        (button as HTMLElement).dataset.testImpact=JSON.stringify({notice,notes:trace.slice(from)});
      },{once:true});
    });
    await attackButton.tap();
    const {notice,notes}=JSON.parse(await attackButton.getAttribute('data-test-impact')!) as {notice:string;notes:Oscillation[]};
    expect(notice).toContain('Fend-Sel repoussé.');
    expect((await saved(p)).enemy.hp).toBe(19);
    expect(notes.map(n=>n.frequency)).toEqual(expect.arrayContaining(shell));
    for(const f of [...received,...warning])expect(notes.map(n=>n.frequency)).not.toContain(f);
    expect(notes.filter(n=>shell.includes(n.frequency)).every(n=>n.state==='running')).toBe(true);
    await attach(p,info);
  }finally{await ctx.close();}
});

test('la vraie charge reçue donne un choc, pas une nouvelle alerte',async({browser},info)=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage();
  try{
    await boot(p,encounter('charge'));
    await expect(p.locator('#vitals')).toContainText('Vie 80');
    await expect(p.locator('#notice')).toContainText('Le choc te coupe le souffle.');
    await expect.poll(()=>frequencies(p)).toEqual(expect.arrayContaining(received));
    const notes=await frequencies(p);
    for(const f of [...shell,...warning])expect(notes).not.toContain(f);
    expect(notes.filter(n=>n===received[0])).toHaveLength(1);
    await p.locator('#pause').tap();
    expect((await saved(p)).player.hp).toBe(80);
    await attach(p,info);
  }finally{await ctx.close();}
});

test('une charge reçue par le mur ne programme aucun oscillateur d’impact',async({browser},info)=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage();
  try{
    await boot(p,encounter('mur'));
    await p.locator('#attack').tap();
    await expect(p.locator('#notice')).toHaveText('Le mur intercepte le coup.');
    await expect.poll(()=>frequencies(p)).toContain(234); // Le refus historique prouve que le son était disponible.
    await expect(p.locator('#notice')).toHaveText('La palissade arrête la charge.',{timeout:15_000});
    noImpact(await frequencies(p));
    await p.locator('#pause').tap();
    const s=await saved(p);
    expect(s.player.hp).toBe(100);expect(s.enemy.hp).toBe(42);
    await attach(p,info);
  }finally{await ctx.close();}
});

test('le vrai coup est bien enregistré sous mute sans nouvel oscillateur',async({browser},info)=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage();
  try{
    await boot(p,encounter('action'));
    await p.locator('#pause').tap();
    await p.locator('#mute').tap();
    await expect(p.locator('#mute')).toHaveAttribute('aria-pressed','true');
    const before=(await sound(p)).length;
    await p.locator('#resume').tap();
    await p.locator('#attack').tap();
    await expect(p.locator('#notice')).toContainText('Fend-Sel repoussé.');
    expect((await saved(p)).enemy.hp).toBe(19);
    expect((await sound(p)).slice(before)).toEqual([]);
    await attach(p,info);
  }finally{await ctx.close();}
});
