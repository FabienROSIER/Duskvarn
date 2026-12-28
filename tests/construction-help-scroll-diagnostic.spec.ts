import {expect,test,type Page,type CDPSession} from '@playwright/test';
import {newWorld,stock,place,canPlace,dist,serialize,restore,constructionGround} from '../src/world.ts';
import {floorSurface} from '../src/construction-support.ts';
import {waitRefugeReady} from './refuge-ready.ts';

const key='duskvarn-v1-1';
const tails={
 auvent:'Coupe la pluie sous la toile. Au sec, tu reprends lentement de la chaleur. Aucun feu fourni. Scierie bien alignée : durée du nouveau débit −10 %, fixée au lancement du lot.',
 scierie:'bien aligné, il réduit de 10 % la durée du nouveau débit, fixée au lancement.',
 casier:'Si non porteur, quitte-le : la pose l’active sans surcoût.'
} as const;
type Kind=keyof typeof tails;
function fixture(kind:Kind){
 if(kind!=='casier'){
  const s=newWorld(118);s.t=450;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...stock(s),planche:20,corde:20,bench2:true};Object.assign(s.player,{x:-9,z:19.8,a:Math.PI});return s;
 }
 const s=newWorld(42);s.atelier={...stock(s),bench2:true};s.bag={bois:20,pierre:8,fibre:4,baies:0};
 for(let x=-25;x<=25;x+=.5)for(let z=-25;z<=25;z+=.5){
  const f={id:'pose-1',kind:'caillebotis',x,z,a:0};
  if(!floorSurface(f,(x,z)=>constructionGround(s,x,z))||dist(f,s.shelter)<6||dist(f,s.ruins)<5||dist(f,s.rack)<5||s.nodes.some(n=>n.left&&n.max>=5&&dist(n,f)<3))continue;
  Object.assign(s.player,{x:x+.6,z:z+2.2,a:Math.PI});
  if(!place(s,'caillebotis',f,0).ok)continue;
  if(canPlace(s,'casier',f,0,false,false,{kind:'floor',ids:[f.id]}).ok)return s;
  s.buildings.length=0;s.serial=0;s.bag={bois:20,pierre:8,fibre:4,baies:0};
 }
 throw Error('Aucun terrain porteur réel');
}
async function saved(p:Page){return restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!},key))!;}
async function snapshot(p:Page,phrase:string){
 return p.locator('#build-help-text').evaluate((el,phrase)=>{
  const t=el.firstChild;if(!t||t.nodeType!==Node.TEXT_NODE||!t.textContent?.endsWith(phrase))throw Error('texte final réel inattendu : '+el.textContent);
  const clipper=el.closest<HTMLElement>('#build-options')!;
  type Box={left:number;right:number;top:number;bottom:number};
  const box=(r:DOMRect):Box=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom});
  let clip:Box={left:0,right:innerWidth,top:0,bottom:innerHeight};
  const ancestors=[];
  for(let a=el.parentElement;a;a=a.parentElement){
   const c=getComputedStyle(a),r=a.getBoundingClientRect(),left=r.left+a.clientLeft,top=r.top+a.clientTop;
   const x=c.overflowX!=='visible',y=c.overflowY!=='visible';
   if(x){clip.left=Math.max(clip.left,left);clip.right=Math.min(clip.right,left+a.clientWidth);}
   if(y){clip.top=Math.max(clip.top,top);clip.bottom=Math.min(clip.bottom,top+a.clientHeight);}
   if(x||y)ancestors.push({id:a.id,overflowX:c.overflowX,overflowY:c.overflowY,rect:box(r),clientWidth:a.clientWidth,clientHeight:a.clientHeight});
  }
  const records=[];
  const ix=t.textContent.length-phrase.length;
  for(let i=0;i<phrase.length;i++){
   if(/\s/u.test(phrase[i]))continue;
   const range=document.createRange();range.setStart(t,ix+i);range.setEnd(t,ix+i+1);
   const rects=[...range.getClientRects()].map(r=>{const rect=box(r),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return {...rect,inside:r.width>0&&r.height>0&&r.left>=clip.left&&r.right<=clip.right&&r.top>=clip.top&&r.bottom<=clip.bottom,hit:!!hit&&el.contains(hit)};});
   records.push({index:i,char:phrase[i],rects,visible:rects.length>0&&rects.every(r=>r.inside&&r.hit)});
  }
  const controls=['cancel-build','snap','rotate','place'].map(id=>{
    const e=document.getElementById(id)!,r=e.getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    return {id,hidden:e.hidden,rect:box(r),w:r.width,h:r.height,hit:!!hit&&e.contains(hit),inViewport:r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight};
  });
  const r=clipper.getBoundingClientRect();
  return {text:t.textContent,phrase,clip,ancestors,records,controls,scroll:{client:clipper.clientHeight,height:clipper.scrollHeight,top:clipper.scrollTop,max:clipper.scrollHeight-clipper.clientHeight,rect:box(r)}};
 },phrase);
}
type Snapshot=Awaited<ReturnType<typeof snapshot>>;
async function swipe(p:Page,session:CDPSession,snap:Snapshot,direction:1|-1){
 const {clip}=snap;
 const x=Math.floor((clip.left+clip.right)/2);
 const upper=clip.top+3,lower=clip.bottom-3;
 expect(lower-upper,'le conteneur a une surface tactile réelle').toBeGreaterThan(10);
 const from=direction===1?lower:upper,to=direction===1?upper:lower;
 const hit=await p.evaluate(({x,y})=>{const e=document.elementFromPoint(x,y);return !!e&&!!e.closest('#build-options')},{x,y:from});
 expect(hit,'démarrage réel dans #build-options').toBe(true);
 const send=(type:'touchStart'|'touchMove'|'touchEnd',y?:number)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y===undefined?[]:[{x,y,id:1}]});
 await send('touchStart',from);
 for(let i=1;i<=6;i++){await send('touchMove',from+(to-from)*i/6);await p.waitForTimeout(33);}
 // Hold as a finger at rest to avoid a high-velocity fling before the next measurement.
 await p.waitForTimeout(240);await send('touchEnd');await p.waitForTimeout(120);
}
for(const viewport of [{width:320,height:480},{width:844,height:390}])for(const kind of ['auvent','scierie','casier'] as const){
 test('aide réelle défilable · '+viewport.width+'×'+viewport.height+' · '+kind,async({browser},info)=>{
  test.setTimeout(180000);
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
   const p=await c.newPage(),s=fixture(kind);
   await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
   await p.goto('/');await p.locator('#continue').tap();await waitRefugeReady(p);
   await p.locator('#build').tap();await p.locator('[data-build="'+kind+'"]').tap();
   const scene=p.locator('#scene');
   if(kind==='casier'){
    await p.locator('#build-floor').tap();await expect(scene).toHaveAttribute('data-casier','blender');await expect(scene).toHaveAttribute('data-floor-targets',/pose-1/);
    const targets=JSON.parse((await scene.getAttribute('data-floor-targets'))!);const point=targets.find((t:any)=>t.id===s.buildings[0].id).screen;
    const exposed=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',point);
    if(exposed)await p.touchscreen.tap(point.x,point.y);else await p.locator('#floor-next').tap();
    await expect(p.locator('#build-placement-status')).toContainText('Caillebotis n° 1');
    await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
   }
   await expect(scene).toHaveAttribute('data-'+kind+'-preview','blender',{timeout:14000});
   await expect(p.locator('#build-help-text')).toContainText(tails[kind]);
   const input=await c.newCDPSession(p),seen=new Set<number>(),samples:Snapshot[]=[];
   async function readSample(){
    const x=await snapshot(p,tails[kind]);samples.push(x);
    for(const glyph of x.records)if(glyph.visible)seen.add(glyph.index);
    await info.attach('mesures-scroll-'+samples.length,{body:JSON.stringify(x,null,2),contentType:'application/json'});
    console.log('scroll',JSON.stringify({viewport,kind,sample:samples.length,clip:x.clip,scroll:x.scroll,visible:x.records.filter(g=>g.visible).length,required:x.records.length,seen:seen.size,last:x.records.at(-1),controls:x.controls}));
    await p.screenshot({path:info.outputPath('scroll-'+samples.length+'.png')});
    return x;
   }
   let x=await readSample(),stuck=0;
   // Start at the actual current scroll position. If the selected card moved the
   // list near its end, reverse only if required glyphs precede the clip.
   for(let attempt=0;attempt<20&&seen.size<x.records.length;attempt++){
    const missing=x.records.filter(g=>!seen.has(g.index));
    const first=missing[0].rects[0];
    const direction=first&&first.top<x.clip.top&&x.scroll.top>0?-1:1;
    const previous=x.scroll.top;
    await swipe(p,input,x,direction);x=await readSample();
    if(x.scroll.top===previous){if(++stuck===2)break;}else stuck=0;
   }
   await info.attach('mesures-completes',{body:JSON.stringify({samples,seen:[...seen]},null,2),contentType:'application/json'});
   // Real native action targets remain outside the list clip and hit-testable.
   for(const sample of samples)for(const ctl of sample.controls){
    if(ctl.hidden)continue;
    expect([ctl.w>=44,ctl.h>=44,ctl.hit,ctl.inViewport],ctl.id+' accessible').toEqual([true,true,true,true]);
   }
   const endVisible=samples.some(sample=>sample.records.at(-1)?.visible);
   const allSame=samples.some(sample=>sample.records.every(g=>g.visible));
   console.log('RESULT',JSON.stringify({viewport,kind,seen:seen.size,required:x.records.length,endVisible,allSame,scrollTops:samples.map(s=>s.scroll.top)}));
   const after=await saved(p);expect(after.bag).toEqual(s.bag);expect(after.buildings).toEqual(s.buildings);
   await p.locator('#cancel-build').tap();await expect(p.locator('#build-panel')).toBeHidden();
   expect(endVisible,'dernier glyphe entier dans clip réel et hit').toBe(true);
   expect(seen.size,'chaque glyphe final lu dans au moins un état de scroll réel').toBe(x.records.length);
  }finally{await c.close();}
 });
}
