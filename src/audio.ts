import {DEFAULT_MIX,type Mix} from './settings.ts';
/** Synthèse originale du jeu : aucun thème, enregistrement ou échantillon tiers. */
export type CableSoundId='cable-depart'|'cable-arrivee'|'cable-frein';
export type SoundId = 'outil'|'silex'|'bois'|'poser'|'caisse'|'signal'|'frappe'|'impact-carapace'|'impact-joueur'|'erreur'|'aube'|CableSoundId;
/** The caller reads actual health and the combat cooldown, not the wording of a hit. */
export function swingCue(result:{ok:boolean;why:string},swing:boolean,touched:boolean):SoundId{
  if(touched)return 'impact-carapace';
  if(result.ok||swing&&!result.why.endsWith(' intercepte le coup.'))return 'frappe';
  return 'erreur';
}

export function worldCue(condition:string,chargeHit:boolean,wallConfirmed:boolean,dawnCrossed=false):SoundId|undefined{
  if(chargeHit)return 'impact-joueur';
  if(condition.includes('caisse'))return 'caisse';
  if(dawnCrossed)return 'aube';
  if(condition&&!wallConfirmed)return 'signal';
}

export type AcousticFrame = {wet:boolean;night:boolean;paused:boolean;shore:number;warmShelter?:boolean;danger?:boolean};
export type ScoreMood='exploration'|'refuge'|'tension';
type Note={at:number;pitch:number;duration:number;strength:number};
const scoreRoots:Record<ScoreMood,readonly number[]>={
  exploration:[50,48,45,43,50,53,48,52],refuge:[55,57,53,55,60,57,53,55],tension:[38,45,36,39,41,38,44,40],
};
/** Quintes ouvertes et espacées. Au danger, des demi-tons sans cadence martiale. */
export function scorePhrase(mood:ScoreMood,number:number){
  const i=number>>>0;
  let noise=Math.imul(i+19,0x45d9f3b)>>>0;
  const rand=()=>{noise^=noise<<13;noise^=noise>>>17;noise^=noise<<5;return (noise>>>0)/4294967296;};
  const root=scoreRoots[mood][i%scoreRoots[mood].length],notes:Note[]=[];
  const note=(at:number,pitch:number,duration:number,strength:number)=>notes.push({at,pitch,duration,strength});
  if(mood==='refuge'){
    note(0,root,3.8,.027);note(.7+rand()*.45,root+7,2.4,.026);
    note(2.4+rand()*.55,root+[14,12,16,19][i%4],1.85,.017);
    if(rand()>.26)note(5.3+rand()*1.7,root+[7,9,12][i%3],2.65,.018);
    return {notes,length:11.4+rand()*3.8};
  }
  if(mood==='tension'){
    note(0,root,4.35,.034);note(1.6+rand()*.45,root+[6,1,7,13][i%4],3.55,.023);
    if(rand()>.14)note(6.1+rand()*1.2,root+(i%2===0?13:1),2.6,.019);
    return {notes,length:10.4+rand()*3.75};
  }
  note(0,root,4.8,.023);note(2+rand()*.65,root+(i%3===0?19:12),2.15,.016);
  if(rand()>.38)note(6.2+rand()*2.2,root+(i%2===0?7:14),3,.014);
  return {notes,length:14+rand()*4.6};
}
type Voice={source:AudioScheduledSourceNode;nodes:AudioNode[]};
type ScoreVoice=Voice&{envelope:AudioParam;starts:number};
const SILENCE=.00001;
const unit=(x:number)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;

export function createSoundscape(){
  let ctx:AudioContext|undefined,bus:GainNode|undefined;
  const levels:Mix={...DEFAULT_MIX};
  const channels:Partial<Record<keyof Mix,GainNode>>={};
  let wind:GainNode|undefined,breakers:GainNode|undefined,rain:GainNode|undefined;
  let swell:BiquadFilterNode|undefined;
  let grain:AudioBuffer|undefined,air:AudioBufferSourceNode|undefined;
  let lastFrame:AcousticFrame={paused:true,wet:false,night:false,shore:0};
  let muted=false,disposed=false,open=false,age=0,modAt=-10;
  let cleanup:AudioNode[]=[];
  const voices=new Set<Voice>(), cooldown=new Map<SoundId,number>(),scoreVoices=new Set<ScoreVoice>();
  let mood:ScoreMood|null=null, waitingMood:ScoreMood|null=null, waitingSince=0;
  let phrase=0, events:Note[]=[], eventIndex=0, phraseStart=0, nextPhrase=0, checkedMusic=-1;
  const hidden=()=>typeof document!=='undefined'&&document.hidden;

  function stopVoices(){
    for(const v of voices){try{v.source.stop();}catch{}}
    voices.clear();cooldown.clear();
  }
  function clearScore(fade=false){
    const t=ctx?.currentTime??0;
    for(const v of scoreVoices){
      try{
        if(fade&&v.starts<=t){
          const p=v.envelope;
          if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(t);
          else {const current=p.value;p.cancelScheduledValues(t);p.setValueAtTime(current,t);}
          p.setTargetAtTime(SILENCE,t,.065);v.source.stop(t+.29);
        }else v.source.stop();
      }catch{}
    }
    if(!fade)scoreVoices.clear();
    events=[];eventIndex=0;mood=null;waitingMood=null;checkedMusic=-1;
  }
  function audible(){
    return !!ctx&&!disposed&&!muted&&!lastFrame.paused&&!hidden()&&(levels.ambience>0||levels.effects>0||levels.music>0);
  }
  function setLevels(values:Partial<Mix>){
    if(disposed)return;
    for(const key of ['ambience','effects','music'] as const){
      const v=values[key];if(typeof v!=='number'||!Number.isFinite(v))continue;
      const next=unit(v);if(next===levels[key])continue;
      levels[key]=next;
      const p=channels[key]?.gain;
      if(p&&ctx){const t=ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(next,t,.033);}
      if(next===0&&key==='music')clearScore(true);
      if(next===0&&key==='effects')stopVoices();
    }
    sync();
  }
  function sync(force=false){
    if(!ctx||!bus||disposed)return;
    const okay=audible();
    if(okay===open&&!force)return;
    open=okay;
    const c=ctx,now=c.currentTime;
    bus.gain.cancelScheduledValues(now);
    if(!okay){
      bus.gain.setValueAtTime(0,now);
      stopVoices();clearScore();
      if(c.state!=='closed')void c.suspend().catch(()=>{});
      return;
    }
    bus.gain.setValueAtTime(0,now);
    bus.gain.linearRampToValueAtTime(.72,now+.03);
    if(c.state!=='closed')void c.resume().catch(()=>{});
    modAt=-10;
  }
  function unlock(){
    if(disposed||muted||hidden())return;
    if(ctx){if(audible()&&ctx.state!=='running')sync(true);return;}
    // Lorsqu’il est présent, le témoin natif refuse même un appel unlock() programmatique.
    if(typeof navigator!=='undefined'&&navigator.userActivation?.isActive===false)return;
    const AC=globalThis.AudioContext??(globalThis as typeof globalThis & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!AC)return;
    try{
      const c=new AC({latencyHint:'interactive'});ctx=c;
      bus=c.createGain();bus.gain.value=0;bus.connect(c.destination);
      for(const key of ['ambience','effects','music'] as const){
        const lane=c.createGain();lane.gain.value=levels[key];lane.connect(bus);channels[key]=lane;
        cleanup.push(lane);
      }
      // Quatre secondes de bruit à faible fréquence d'échantillonnage, partagé par toute la scène.
      const rate=16000;
      grain=c.createBuffer(1,rate*4,rate);
      const data=grain.getChannelData(0);
      let h=0x5E1C0A57;
      for(let i=0;i<data.length;i++){h^=h<<13;h^=h>>>17;h^=h<<5;data[i]=(h>>>0)/2147483648-1;}
      // Évite le clic de couture sur la boucle, sans modulation à fréquence perceptible.
      const stitch=128;
      for(let i=0;i<stitch;i++){
        const w=i/stitch;data[data.length-stitch+i]=data[data.length-stitch+i]*(1-w)+data[i]*w;
      }
      air=c.createBufferSource();air.buffer=grain;air.loop=true;air.loopStart=stitch/rate;
      const branch=(type:BiquadFilterType,f:number,Q:number)=>{
        const filter=c.createBiquadFilter();filter.type=type;filter.frequency.value=f;filter.Q.value=Q;
        const g=c.createGain();g.gain.value=0;
        air!.connect(filter);filter.connect(g);g.connect(channels.ambience!);
        cleanup.push(filter,g);return {g,filter};
      };
      wind=branch('lowpass',320,.52).g;
      const coast=branch('bandpass',820,.73);breakers=coast.g;swell=coast.filter;
      rain=branch('highpass',2100,.56).g;
      air.start();void c.resume().catch(()=>{});sync(true);
    }catch{if(ctx){void ctx.close().catch(()=>{});ctx=undefined;}open=false;}
  }
  function musicVoice(note:Note,starts:number,style:ScoreMood){
    const c=ctx!,o=c.createOscillator(),v=c.createGain(),p=v.gain;
    const end=starts+note.duration,hz=440*Math.pow(2,(note.pitch-69)/12);
    o.type=style==='tension'?'triangle':'sine';
    o.frequency.setValueAtTime(hz,starts);
    if(style==='tension')o.frequency.linearRampToValueAtTime(hz*.985,end);
    p.value=0;p.setValueAtTime(SILENCE,starts);
    p.linearRampToValueAtTime(note.strength,starts+(style==='refuge'?.39:.87));
    p.exponentialRampToValueAtTime(SILENCE,end);
    const voice:ScoreVoice={source:o,nodes:[v],envelope:p,starts};
    o.connect(v);v.connect(channels.music!);scoreVoices.add(voice);
    o.onended=()=>{scoreVoices.delete(voice);o.disconnect();v.disconnect();};
    o.start(starts);o.stop(end+.012);
  }
  function cueScore(t:number,frame:AcousticFrame){
    if(levels.music===0||!channels.music)return;
    const desired:ScoreMood=(frame.danger??(frame.night&&!frame.warmShelter))?'tension':frame.warmShelter?'refuge':'exploration';
    if(waitingMood!==desired){waitingMood=desired;waitingSince=t;}
    if(mood!==desired&&(mood===null||desired==='tension'||t-waitingSince>(mood==='tension'?2.4:1.15))){
      clearScore(true);mood=waitingMood=desired;waitingSince=t;
      nextPhrase=t+(desired==='tension'?.18:.55);
    }
    if(!mood||t-checkedMusic<.125)return;
    checkedMusic=t;
    const lookahead=t+.28;
    if(nextPhrase<=lookahead){
      const result=scorePhrase(mood,phrase++);
      events=result.notes;eventIndex=0;phraseStart=Math.max(nextPhrase,t+.02);nextPhrase=phraseStart+result.length;
    }
    while(eventIndex<events.length&&phraseStart+events[eventIndex].at<=lookahead){
      const event=events[eventIndex++], starts=phraseStart+event.at;
      if(scoreVoices.size<6&&starts>=t-.28)musicVoice(event,Math.max(t+.012,starts),mood);
    }
  }
  function update(frame:AcousticFrame,dt:number){
    const shore=unit(frame.shore);
    const weatherChange=lastFrame.night!==frame.night||lastFrame.wet!==frame.wet||Math.abs(lastFrame.shore-shore)>=.10;
    lastFrame.wet=frame.wet;lastFrame.night=frame.night;lastFrame.paused=frame.paused;lastFrame.shore=shore;
    sync();
    if(!ctx||ctx.state!=='running'||!audible()||!wind||!breakers||!rain||!swell)return;
    const t=ctx.currentTime;
    cueScore(t,frame);
    if(levels.ambience===0)return;
    age+=Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));
    if(age-modAt<.15&&!weatherChange)return;
    modAt=age;
    // Deux houles aux périodes inégales, pour que la côte ne respire pas comme un métronome.
    const tide=.50+.32*Math.sin(age*.78)+.18*Math.sin(age*1.11+.9);
    const gust=.61+.23*Math.sin(age*.29+.4)+.16*Math.sin(age*.48);
    const smooth=(param:AudioParam,target:number)=>param.setTargetAtTime(target,t,.22);
    smooth(wind.gain,(frame.night?.016:.024)*gust+(frame.wet?.013:0));
    smooth(breakers.gain,shore*(.007+.066*tide*tide));
    smooth(swell.frequency,530+650*tide);
    smooth(rain.gain,frame.wet?.026*(.8+.2*gust):0);
  }
  // Une voix possède ses nœuds temporaires. Pas de reverb convolutive, pas de polling audio.
  function track(source:AudioScheduledSourceNode,nodes:AudioNode[],start:number,end:number,offset?:number){
    const voice:Voice={source,nodes};voices.add(voice);
    source.onended=()=>{
      voices.delete(voice);source.disconnect();
      for(const node of nodes)node.disconnect();
    };
    if(offset!==undefined)(source as AudioBufferSourceNode).start(start,offset);
    else source.start(start);
    source.stop(end+.008);
  }
  function strike(type:OscillatorType,f:number,to:number,when:number,duration:number,level:number){
    const c=ctx!,o=c.createOscillator(),v=c.createGain(),start=c.currentTime+when,stop=start+duration;
    o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(to,stop);
    v.gain.setValueAtTime(SILENCE,start);
    v.gain.linearRampToValueAtTime(level,start+Math.min(.013,duration*.15));
    v.gain.exponentialRampToValueAtTime(SILENCE,stop);
    o.connect(v);v.connect(channels.effects!);track(o,[v],start,stop);
  }
  function rustle(center:number,Q:number,when:number,duration:number,level:number){
    const c=ctx!,o=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain(),start=c.currentTime+when,stop=start+duration;
    o.buffer=grain!;f.type='bandpass';f.frequency.value=center;f.Q.value=Q;
    v.gain.setValueAtTime(SILENCE,start);v.gain.linearRampToValueAtTime(level,start+.009);
    v.gain.exponentialRampToValueAtTime(SILENCE,stop);
    o.connect(f);f.connect(v);v.connect(channels.effects!);track(o,[f,v],start,stop,(age*.31)%3.5);
  }
  function play(id:SoundId){
    if(!ctx||!grain||levels.effects===0||!audible()||ctx.state!=='running')return;
    const now=ctx.currentTime;
    const gap=id==='signal'?.8:id==='aube'?2:id==='erreur'?.30:id.startsWith('cable-')?.28:.085;
    if(now-(cooldown.get(id)??-10)<gap||voices.size>16)return;
    cooldown.set(id,now);
    switch(id){
      case 'silex': // Éclats brefs, avec une seconde harmonique non entière.
        strike('sine',1354,1171,0,.085,.064);strike('sine',2140,1870,.018,.075,.026);break;
      case 'outil':
        strike('triangle',358,216,0,.104,.074);rustle(1080,.85,.047,.097,.083);break;
      case 'bois':
        strike('sine',197,95,0,.135,.12);rustle(625,.9,.008,.135,.108);break;
      case 'poser':
        strike('sine',126,78,0,.17,.13);rustle(770,.72,.036,.13,.08);break;
      case 'caisse':
        strike('triangle',153,96,0,.15,.095);strike('sine',292,215,.12,.19,.071);
        rustle(1250,.55,.09,.16,.069);break;
      case 'cable-depart':
        strike('sine',676,478,0,.068,.041);strike('triangle',167,228,.074,.153,.045);
        rustle(1240,.95,.09,.159,.044);break;
      case 'cable-arrivee':
        strike('triangle',158,81,0,.17,.066);strike('sine',310,219,.094,.108,.043);
        rustle(716,.58,.022,.19,.050);break;
      case 'cable-frein':
        rustle(1490,1.12,0,.162,.059);strike('triangle',176,97,.065,.113,.046);break;
      case 'signal': // Le Fend-Sel soulève sa carapace : deux claquements secs, puis une réponse creuse.
        strike('triangle',345,174,0,.114,.133);strike('triangle',295,142,.15,.13,.122);
        strike('sine',202,86,.34,.235,.105);rustle(1230,1.1,.143,.09,.084);break;
      case 'frappe':
        rustle(1120,.68,0,.129,.15);strike('triangle',205,79,.07,.159,.119);break;
      case 'impact-carapace': // Un éclat sec dans le médium, sans double appel d'alerte.
        strike('triangle',782,458,0,.066,.094);strike('sine',1354,910,.013,.047,.045);
        rustle(1510,1.25,0,.072,.077);break;
      case 'impact-joueur': // Choc mat et amorti, avec assez de médium pour un petit haut-parleur.
        strike('triangle',151,79,0,.130,.115);strike('sine',366,189,.009,.090,.061);
        rustle(420,.72,.012,.116,.068);break;
      case 'erreur':strike('sine',234,192,0,.112,.040);break;
      case 'aube': // Trois notes uniquement au retour du jour, jamais en boucle.
        strike('sine',294,294,0,.45,.050);strike('sine',440,440,.16,.51,.041);
        strike('sine',493.88,493.88,.34,.58,.033);break;
    }
  }
  const visibility=()=>sync();
  if(typeof document!=='undefined')document.addEventListener('visibilitychange',visibility);
  return {
    unlock,update,play,setLevels,getLevels:()=>({...levels}),
    setMuted(m:boolean){muted=m;sync();},
    dispose(){
      if(disposed)return;disposed=true;
      if(typeof document!=='undefined')document.removeEventListener('visibilitychange',visibility);
      stopVoices();clearScore();try{air?.stop();}catch{}
      air?.disconnect();for(const n of cleanup)n.disconnect();cleanup=[];
      bus?.disconnect();if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});
      ctx=undefined;grain=undefined;
    }
  };
}
