import {steleInscription} from './world.ts';
import {atlasCloches,clochesLabelY,positionAtlasCloches} from './cloches-atlas.ts';
import {nomsExcursion,presentationCloches,chooseClochesCap,type ClochesCap,type ClochesSession} from './cloches-session.ts';
import {homeMapScale,inkRelief,mapAzimuth,mapHeading,mapRange,mapSheet,relayLotText,shoreRelays,shoalSheet} from './carnet.ts';
import {atSea,islandHeight,navigationUnlocked,passagePreview,surLeChantierCite,voyageStatus,type IslandId,type State,type VoyageStatus} from './world.ts';

/** Only advisory text; neither the chart nor this label changes the helm. */
export function maritimePassageDirection(v:VoyageStatus){
  return v.pontonCite?'Repère vers Duskvarn':v.destination==='shoal'?'Repères vers le Goulet':'Repères vers le Rivage';
}
export function maritimeChartCopy(s:ClochesSession,sea:boolean){
  if(s.excursion)return {aria:s.seen?'Archipel et quai des Cloches.':'Archipel · au large du Goulet.',note:'La passe historique du Rivage et du Goulet ne guide pas ce trajet.'};
  return sea?{aria:'Archipel : repères conseillés, navigation libre près des côtes.',note:'Navigation libre près des côtes. Le pointillé indique des repères conseillés, pas un trajet obligatoire.'}:
    {aria:'Archipel : Large et Chenal contournent le récif, repères pas obligatoires.',note:'Repères conseillés, choix à la cale. Chaleur perdue en points à allure régulière.'};
}

type View='rivage'|'archipelago'|'shoal';
type Pin={x:number;y:number};
const svgNS='http://www.w3.org/2000/svg';
const reliefInk=new Map<string,string>();
function reliefImage(seed:number,id:IslandId,w:number,h:number,scale:number,left=0,top=0){
  const key=[seed,id,w,h,left,top].join('/');
  if(reliefInk.has(key))return reliefInk.get(key)!;
  // A small elevation field, sampled once per sheet and seed. Never queried during simulation.
  const canvas=document.createElement('canvas'),nx=112,ny=Math.round(nx*h/w);
  canvas.width=nx;canvas.height=ny;
  const g=canvas.getContext('2d');if(!g)return '';
  const stride=nx+2,delta=w/nx/scale,deltaZ=h/ny/scale,field=new Float32Array(stride*(ny+2));
  for(let j=0;j<ny+2;j++)for(let i=0;i<stride;i++)
    field[j*stride+i]=islandHeight(seed,id,id==='shoal'?(left+(i-.5)*w/nx-100)/scale:(i-.5-nx/2)*delta,
      id==='shoal'?(top+(j-.5)*h/ny-64)/scale:(j-.5-ny/2)*deltaZ);
  const pixels=g.createImageData(nx,ny);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const k=(y+1)*stride+x+1;
    const c=inkRelief(id,field[k],(field[k+1]-field[k-1])/(2*delta),(field[k+stride]-field[k-stride])/(2*deltaZ));
    const at=(y*nx+x)*4;pixels.data[at]=c[0];pixels.data[at+1]=c[1];pixels.data[at+2]=c[2];pixels.data[at+3]=255;
  }
  g.putImageData(pixels,0,0);const uri=canvas.toDataURL();reliefInk.set(key,uri);
  if(reliefInk.size>8)reliefInk.delete(reliefInk.keys().next().value!);return uri;
}
/** A paused, north-up paper chart; opening a page never mutates the game or its discoveries. */
export function setupChart(panel:HTMLElement){
  const el=<T extends Element=HTMLElement>(sel:string)=>panel.querySelector<T>(sel)!;
  const svg=el<SVGSVGElement>('#map-svg'),paper=el('.chart-sheet'),legend=el('#map-legend');
  const nav=el('.chart-tabs'), heading=el('.chart-heading'),note=el('.chart-note');
  const relays=el<HTMLDetailsElement>('#map-relays'), relayRows=el('#map-relay-rows'),piste=el('#map-exploration-hint');
  const tabs:Record<View,HTMLButtonElement>={rivage:el('#map-home'),shoal:el('#map-shoal'),archipelago:el('#map-view')};
  let active:ClochesSession|undefined,northSeen=false;
  const caps=el('#map-cloches-cap'),capButtons:Record<ClochesCap,HTMLButtonElement>={goulet:el('#cap-goulet'),cloches:el('#cap-cloches')};
  for(const cap of ['goulet','cloches'] as const)capButtons[cap].addEventListener('click',()=>{
    if(active&&!panel.hidden&&!caps.hidden&&chooseClochesCap(active,cap))paint(active,'archipelago');
  });

  for(const key of Object.keys(tabs) as View[])tabs[key].addEventListener('click',()=>{if(active&&!panel.hidden)paint(active,key);});
  function paint(active:ClochesSession,view:View){
    const s=active.world,excursion=!!active.excursion;
    const atlas=view==='archipelago'?atlasCloches(active,northSeen):null;
    const goulet=view==='shoal'?shoalSheet(s):null;
    if(!atlas&&!goulet)view='rivage';
    const detail=atlas?null:goulet??mapSheet(s,new Set(s.seen));
    const w=atlas?.width??goulet?.frame.width??200,h=atlas?.height??goulet?.frame.height??180,scale=atlas?1:goulet?3:homeMapScale;
    const left=atlas?.left??goulet?.frame.left??0,top=goulet?.frame.top??0;
    const position=positionAtlasCloches(active,view),sea=position?.atSea??atSea(s);
    const marks=atlas?.marks??detail!.marks,me=position?marks.find(m=>m.id==='joueur'):undefined;
    nav.hidden=!navigationUnlocked(s);
    tabs.shoal.hidden=!s.shoalVisited;for(const k of Object.keys(tabs) as View[])tabs[k].setAttribute('aria-pressed',String(k===view));
    const localCap=atlas&&excursion&&active.seen&&sea?presentationCloches(active)?.cap:null;
    caps.hidden=!localCap;
    piste.hidden=!atlas?.explorationHint;piste.textContent=atlas?.explorationHint??'';
    for(const cap of ['goulet','cloches'] as const)capButtons[cap].setAttribute('aria-pressed',String(cap===localCap));

    paper.classList.toggle('chart-archipelago',!!atlas);
    el('#map-title').textContent=atlas?'Carte de l’archipel':goulet?'Le Goulet noir':'Carte du rivage';
    svg.setAttribute('viewBox',`${left} ${top} ${w} ${h}`);svg.dataset.view=view;
    const maritimeCopy=maritimeChartCopy(active,sea);
    svg.setAttribute('aria-label',atlas?maritimeCopy.aria:"Relief et repères découverts. La légende donne leurs noms.");
    svg.replaceChildren();legend.replaceChildren();
    const shores=atlas&&!sea?shoreRelays(s,excursion):null;
    relays.hidden=!shores;
    relayRows.replaceChildren();
    if(shores)for(const {id,shelter,stock,basalt,dockStones,defile,lots} of shores){
      const row=document.createElement('div'),title=document.createElement('strong');
      row.className='chart-relay-row';row.dataset.relay=id;
      title.textContent=id==='home'?'Le Rivage':'Goulet noir';
      row.append(title,' · '+(shelter==='covered'?'Halte sèche':shelter==='fire'?'Foyer exposé':'Pas de foyer'));
      const supplies=document.createElement('div');
      const amounts=stock?[stock.bois?stock.bois+' bois':'',stock.pierre?stock.pierre+' pierre'+(stock.pierre>1?'s':''):'',
        stock.fibre?stock.fibre+' fibre'+(stock.fibre>1?'s':''):''].filter(Boolean).join(' · '):'';
      supplies.textContent=!stock?'Pas de casier':amounts?'Casier : '+amounts:'Casier vide';
      row.append(supplies);
      if(basalt!==null){
        const deposit=document.createElement('div');
        deposit.textContent=basalt?'Réserve haute : '+basalt+' pierre'+(basalt>1?'s':'')+' de basalte':'Réserve de basalte épuisée';
        row.append(deposit);
      }
      if(dockStones){
        const cargo=document.createElement('div');
        cargo.textContent='Bac à la cale : '+dockStones+' pierre'+(dockStones>1?'s':'');
        row.append(cargo);
      }
      if(defile){
        const path=document.createElement('div');
        path.textContent='Depuis la cale, le défilé bas continue vers l’est.';
        row.append(path);
      }
      for(const lot of lots??[]){
        const line=document.createElement('div');
        line.dataset.relayLot=lot.job;
        line.textContent=relayLotText(lot);
        row.append(line);
      }
      relayRows.append(row);
    }
    function draw<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>,value?:string){
      const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value)n.textContent=value;svg.append(n);return n;
    }
    const coasts=atlas?.coasts??[{id:goulet?'shoal':'home',path:goulet?.extendedCoast??detail!.coast}];
    for(const c of coasts){
      draw('path',{d:c.path,class:'chart-soundings'});
      draw('path',{d:c.path,class:'chart-shelf'});
      draw('path',{d:c.path,class:'coast','data-island':c.id,...(goulet?.extendedCoast?{'fill-rule':'evenodd'}:{})});
    }
    for(const c of coasts){
      if(c.id==='cloches')continue;
      const id:IslandId=c.id==='shoal'?'shoal':'home';
      // Before first landfall the chartmaker only knows the outline across the water.
      if(id==='shoal'&&!s.shoalVisited)continue;
      const ih=goulet?h:id==='shoal'?128:180,sc=id==='shoal'?3:homeMapScale,iwDetail=goulet?w:200;
      const uri=reliefImage(s.seed,id,iwDetail,ih,sc,goulet?left:0,goulet?top:0);
      if(!uri)continue;
      const clipId='chart-relief-'+id,defs=draw('defs',{}),clip=document.createElementNS(svgNS,'clipPath'),path=document.createElementNS(svgNS,'path');
      clip.id=clipId;path.setAttribute('d',c.path);if(goulet?.extendedCoast)path.setAttribute('clip-rule','evenodd');clip.append(path);defs.append(clip);
      const center=s.chart.centers[id],iw=atlas?200/sc:iwDetail,imageHeight=atlas?ih/sc:ih;
      draw('image',{x:atlas?82+center.x-iw/2:goulet?left:0,y:atlas?88+center.z-imageHeight/2:goulet?top:0,width:iw,height:imageHeight,
        href:uri,'data-relief':id,'clip-path':'url(#'+clipId+')',preserveAspectRatio:'none','aria-hidden':'true'});
    }
    if(atlas){
      draw('path',{d:atlas.reef,class:'chart-reef'});
      for(const path of excursion?[]:sea?[atlas.route]:[atlas.alternative,atlas.route])
        draw('path',{d:path.path,class:'chart-route','data-passage':path.passage,'data-selected':String(path===atlas.route)});
      for(const m of marks.filter(m=>m.id!=='joueur')){
        if(m.id==='cite'||m.id==='cloches-quai')draw('circle',{cx:m.x,cy:m.y,r:2.6,class:'chart-buoy',...(m.id==='cloches-quai'?{'data-mouillage':'cloches'}:{})});
        draw('text',{x:m.x,y:m.id==='cloches'?clochesLabelY(m.y):m.y-7,'text-anchor':m.id==='cite'?'end':'middle',class:'chart-shore-label','data-repere':m.id},m.label);
      }
    }else {
      for(const d of goulet?.extendedCoast?goulet.extendedContours:detail!.contours)draw('path',{d,class:'contour'});
      for(const d of goulet?.crossings??[])draw('path',{d,fill:'none',stroke:'#e8c68a','stroke-width':2.8,'data-crossing':'goulet'});
    }
    const nx=(goulet?left:0)+w-13;draw('text',{x:nx,y:top+11,'text-anchor':'middle',class:'chart-inscription'},'N');
    draw('path',{d:`M${nx} ${top+14}l3.3 8-3.3-2-3.3 2Z`,class:'chart-compass'});
    const length=goulet?10:20,bar=length*scale;
    draw('path',{d:`M${(goulet?left:0)+10} ${top+h-10}v3h${bar}v-3`,class:'chart-scale'});
    draw('text',{x:(goulet?left:0)+10,y:top+h-11,class:'chart-inscription'},length+' m');
    const occupied:Pin[]=me?[me]:[];
    const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
    if(!atlas){
      for(const [i,m] of marks.filter(m=>m.id!=='joueur').entries()){
        // Put the numbered badge outside the footprint of "you" or an earlier badge.
        const offsets=[[0,0],[12,-12],[-12,-12],[12,12],[-12,12],[0,-19],[0,19],[22,0],[-22,0]];
        const pos=offsets.map(([x,y])=>({x:clamp(m.x+x,left+7,left+w-7),y:clamp(m.y+y,top+9,top+h-9)})).find(p=>occupied.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>13))??m;
        if(pos.x!==m.x||pos.y!==m.y)draw('path',{d:`M${m.x} ${m.y}L${pos.x} ${pos.y}`,class:'chart-leader'});
        occupied.push(pos);draw('circle',{cx:pos.x,cy:pos.y,r:5.7,class:'chart-index-pin','data-repere':m.id});
        draw('text',{x:pos.x,y:pos.y+2.7,'text-anchor':'middle',class:'chart-index'},String(i+1));
        const row=document.createElement('div');row.className='chart-row';
        const number=document.createElement('span');number.className='chart-badge';number.textContent=String(i+1);
        const name=document.createElement('span');name.textContent=m.label;row.append(number,name);
        if(me){const range=document.createElement('small');range.textContent=mapRange(me,m,scale);row.append(range);}
        legend.append(row);
      }
    }
    heading.classList.toggle('chart-away',!me);
    if(me&&position){
      const a=position.player.a;
      draw('circle',{cx:me.x,cy:me.y,r:5.3,class:'me','data-repere':'joueur'});
      draw('path',{d:'M0 -7L4.1 4.7 0 3 -4.1 4.7Z',transform:`translate(${me.x} ${me.y}) rotate(${mapAzimuth(a)})`,class:'chart-you'});
      heading.style.setProperty('--map-bearing',mapAzimuth(a)+'deg');
      const you=document.createElement('span');you.textContent='Toi';
      heading.replaceChildren(you,' · '+(sea?'En canot':'À pied')+' · Cap '+mapHeading(a));
    }else heading.textContent='Position sur un autre feuillet';
    if(atlas){
      if(excursion){
        legend.textContent=active.seen?'Cloches creuses · quai repéré.':nomsExcursion(active)!.marker;
        note.textContent=maritimeCopy.note;
      }else if(sea){
        legend.textContent=atlas.route.label+(s.passage==='large'?' · bouées claires.':' · bouées bleues.');
        const v=voyageStatus(s),next={x:82+v.target.x,y:88+v.target.z};
        const berth=s.chart.docks[v.destination].berth,atDock=Math.hypot(v.target.x-berth.x,v.target.z-berth.z)<.01;
        draw('circle',{cx:next.x,cy:next.y,r:3.1,class:'chart-buoy'});
        const line=document.createElement('div');line.className='chart-next';line.textContent=(v.pontonCite?'Ponton de Duskvarn':atDock?'Mouillage':'Prochaine balise')+' : '+mapRange(me!,next,1);legend.append(line);
        note.textContent=maritimeCopy.note;
      }else{
        const forecast=passagePreview(s),hint=document.createElement('p');
        hint.className='chart-passage-advice';
        hint.textContent=forecast.recommended==='large'?'Sans pluie · Large conseillé':'Pluie · Chenal conseillé';
        legend.append(hint);
        for(const passage of ['large','chenal'] as const){
          const row=document.createElement('div'),name=document.createElement('span'),readout=document.createElement('small');
          row.className='chart-passage-key';row.dataset.passage=passage;row.dataset.selected=String(passage===s.passage);
          name.textContent=(passage==='large'?'Large':'Chenal')+(passage===s.passage?' · choisi':'');
          const {distance,cooling}=forecast[passage];
          readout.textContent=Math.round(distance)+' m · ≈ −'+Math.round(cooling);
          row.append(name,readout);legend.append(row);
        }
        note.textContent=maritimeCopy.note;
      }
    }else{
      if(!legend.childElementCount)legend.textContent='Pas encore de repère. Approche-toi d’un lieu remarquable pour le noter.';
      note.textContent=me?'Distances à vol d’oiseau. Nord en haut.':'Ici, seuls les lieux déjà repérés sont indiqués.';
      if(!goulet&&s.visits.ruins){const inscription=document.createElement('p');inscription.textContent=steleInscription(s);legend.append(inscription);}
    }
  }
  return (session:ClochesSession,seenNorth=false)=>{const s:State=session.world;active=session;northSeen=seenNorth;relays.open=false;
    paint(session,session.excursion||atSea(s)||surLeChantierCite(s)?'archipelago':s.region==='shoal'?'shoal':'rivage');};
}
