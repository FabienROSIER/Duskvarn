/** Les sons sont synthétisés : aucune piste téléchargée, aucun média en lecture automatique. */
export type SoundId = 'outil'|'silex'|'bois'|'poser'|'caisse'|'signal'|'frappe'|'erreur'|'aube';
export type AcousticFrame = {wet:boolean;night:boolean;paused:boolean;shore:number};
type Voice={source:AudioScheduledSourceNode;nodes:AudioNode[]};
const SILENCE=.00001;
const unit=(x:number)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;

export function createSoundscape(){
  let ctx:AudioContext|undefined,bus:GainNode|undefined;
  let wind:GainNode|undefined,breakers:GainNode|undefined,rain:GainNode|undefined;
  let swell:BiquadFilterNode|undefined;
  let grain:AudioBuffer|undefined,air:AudioBufferSourceNode|undefined;
  let lastFrame:AcousticFrame={paused:true,wet:false,night:false,shore:0};
  let muted=false,disposed=false,open=false,age=0,modAt=-10;
  let cleanup:AudioNode[]=[];
  const voices=new Set<Voice>(), cooldown=new Map<SoundId,number>();
  const hidden=()=>typeof document!=='undefined'&&document.hidden;

  function stopVoices(){
    for(const v of voices){try{v.source.stop();}catch{}}
    voices.clear();cooldown.clear();
  }
  function audible(){return !!ctx&&!disposed&&!muted&&!lastFrame.paused&&!hidden();}
  function sync(force=false){
    if(!ctx||!bus||disposed)return;
    const okay=audible();
    if(okay===open&&!force)return;
    open=okay;
    const c=ctx,now=c.currentTime;
    bus.gain.cancelScheduledValues(now);
    if(!okay){
      bus.gain.setValueAtTime(0,now);
      stopVoices();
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
        air!.connect(filter);filter.connect(g);g.connect(bus!);
        cleanup.push(filter,g);return {g,filter};
      };
      wind=branch('lowpass',320,.52).g;
      const coast=branch('bandpass',820,.73);breakers=coast.g;swell=coast.filter;
      rain=branch('highpass',2100,.56).g;
      air.start();sync(true);
    }catch{if(ctx){void ctx.close().catch(()=>{});ctx=undefined;}open=false;}
  }
  function update(frame:AcousticFrame,dt:number){
    const was=lastFrame;
    lastFrame={...frame,shore:unit(frame.shore)};sync();
    if(!ctx||!audible()||!wind||!breakers||!rain||!swell)return;
    age+=Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));
    if(age-modAt<.15&&frame.night===was.night&&frame.wet===was.wet&&Math.abs(lastFrame.shore-was.shore)<.10)return;
    modAt=age;
    const t=ctx.currentTime,shore=lastFrame.shore;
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
    o.connect(v);v.connect(bus!);track(o,[v],start,stop);
  }
  function rustle(center:number,Q:number,when:number,duration:number,level:number){
    const c=ctx!,o=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain(),start=c.currentTime+when,stop=start+duration;
    o.buffer=grain!;f.type='bandpass';f.frequency.value=center;f.Q.value=Q;
    v.gain.setValueAtTime(SILENCE,start);v.gain.linearRampToValueAtTime(level,start+.009);
    v.gain.exponentialRampToValueAtTime(SILENCE,stop);
    o.connect(f);f.connect(v);v.connect(bus!);track(o,[f,v],start,stop,(age*.31)%3.5);
  }
  function play(id:SoundId){
    if(!ctx||!grain||!audible()||ctx.state!=='running')return;
    const now=ctx.currentTime;
    const gap=id==='signal'?.8:id==='aube'?2:id==='erreur'?.30:.085;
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
      case 'signal': // Le Fend-Sel soulève sa carapace : deux claquements secs, puis une réponse creuse.
        strike('triangle',345,174,0,.114,.133);strike('triangle',295,142,.15,.13,.122);
        strike('sine',202,86,.34,.235,.105);rustle(1230,1.1,.143,.09,.084);break;
      case 'frappe':
        rustle(1120,.68,0,.129,.15);strike('triangle',205,79,.07,.159,.119);break;
      case 'erreur':strike('sine',234,192,0,.112,.040);break;
      case 'aube': // Trois notes uniquement au retour du jour, jamais en boucle.
        strike('sine',294,294,0,.45,.050);strike('sine',440,440,.16,.51,.041);
        strike('sine',493.88,493.88,.34,.58,.033);break;
    }
  }
  const visibility=()=>sync();
  if(typeof document!=='undefined')document.addEventListener('visibilitychange',visibility);
  return {
    unlock,update,play,
    setMuted(m:boolean){muted=m;sync();},
    dispose(){
      if(disposed)return;disposed=true;
      if(typeof document!=='undefined')document.removeEventListener('visibilitychange',visibility);
      stopVoices();try{air?.stop();}catch{}
      air?.disconnect();for(const n of cleanup)n.disconnect();cleanup=[];
      bus?.disconnect();if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});
      ctx=undefined;grain=undefined;
    }
  };
}
