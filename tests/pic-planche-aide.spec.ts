import {expect,test,type Browser,type TestInfo} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {canPlace,place,restore,serialize,step,stock,workshopNear,type State} from '../src/world.ts';

// Vrai carnet de preuve .90 : après première aube authentique, trois pierres
// récoltées et établi + corde payés au moteur. Aucun stock n’a été forcé.
const initial=readFileSync(new URL('./fixtures/pic-planche-etabli.v1.json',import.meta.url),'utf8');
const key='duskvarn-v1-1',phrase='Outils → Planche taillée · 2 bois';

function prepared(variant:'seule planche'|'bois épuisé'|'établi loin'){
  const s=restore(initial)!;expect(s).toBeTruthy();
  expect(stock(s)).toMatchObject({corde:1,planche:0,pic:false});
  expect(s.bag).toMatchObject({bois:6,pierre:3});
  expect(workshopNear(s)).toBe(true);
  if(variant==='bois épuisé'){
    // Deux vraies poses à proximité : elles ne touchent ni la pierre ni la corde.
    for(const [x,z] of [[-8,20],[-5,21],[-7,21],[-4,23],[-1,20],[-3,21],[0,20]]){
      const site={x,z};
      if(s.bag.bois&&canPlace(s,'mur',site,0).ok)expect(place(s,'mur',site,0).ok).toBe(true);
    }
    expect(s.bag.bois).toBe(0);
    expect(workshopNear(s)).toBe(true);
  }
  if(variant==='établi loin'){
    for(let i=0;i<90&&workshopNear(s);i++)step(s,1/60,{x:0,z:1});
    expect(workshopNear(s)).toBe(false);
  }
  return s;
}

async function ouverte(browser:Browser,info:TestInfo,width:number,height:number,s:State){
  const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  await p.locator('#continue').tap();
  await p.getByRole('button',{name:'Fabriquer',exact:true}).tap();
  const book=p.locator('#workshop'),nav=book.getByRole('navigation',{name:'Familles de recettes'});
  const button=(id:string)=>book.locator('button[data-recipe="'+id+'"]');
  const pic=book.locator('article').filter({has:p.locator('button[data-recipe="pic"]')});
  const tab=(label:string)=>nav.getByRole('button',{name:label,exact:true}).tap();
  const capture=async(name:string)=>{
    const {data}=await input.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
  };
  const carnet=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  const revealPlank=async()=>{
    const full=()=>button('planche').evaluate(el=>{
      const r=el.getBoundingClientRect(), l=document.getElementById('recipes')!.getBoundingClientRect();
      return r.top>=l.top-.5&&r.bottom<=l.bottom+.5;
    });
    if(await full())return;
    const b=(await book.locator('#recipes').boundingBox())!;
    const x=b.x+b.width*.54, start=b.y+b.height-16, end=b.y+20;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start,id:1}]});
    for(let i=1;i<=7;i++){
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start+(end-start)*i/7,id:1}]});
      await p.waitForTimeout(20);
    }
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect.poll(full).toBe(true);
  };
  return {c,errors,book,tab,button,pic,capture,carnet,revealPlank};
}

for(const [width,height] of [[320,480],[844,390]])test(`${width}×${height} : le Pic indique la planche manuelle, puis le vrai trajet la fabrique`,async({browser},info)=>{
  const {c,errors,tab,button,pic,capture,carnet,revealPlank}=await ouverte(browser,info,width,height,prepared('seule planche'));
  try{
    await tab('Établi');
    await expect(pic.locator('.short')).toHaveText('planche 0/1');
    await expect(pic).toContainText('corde 1/1');
    await expect(pic).toContainText('pierres 3/3');
    await expect(button('pic')).toHaveText('Matériaux manquants');
    await expect(button('pic')).toBeDisabled();
    await capture('01-pic-bloque');
    const hint=pic.getByText(phrase,{exact:true});
    await expect(hint).toBeVisible({timeout:2600}); // RED sur le panneau .90/.91 de départ.
    await expect(button('pic')).toHaveAccessibleDescription(phrase);
    await expect(pic.getByRole('button')).toHaveCount(1);
    const geometry=await hint.evaluate(el=>{
      const row=el.closest('article')!,list=row.closest('#recipes')!, range=document.createRange();
      range.selectNodeContents(el);
      const text=range.getBoundingClientRect(), box=row.getBoundingClientRect(),clip=list.getBoundingClientRect();
      const others=[...row.querySelectorAll('strong, span, button, p')].filter(o=>o!==el);
      const intersection=others.some(item=>{
        const r=item.getBoundingClientRect();return text.left<r.right-.5&&text.right>r.left+.5&&text.top<r.bottom-.5&&text.bottom>r.top+.5;
      });
      return {lines:range.getClientRects().length,fully:
        text.left>=Math.max(box.left,clip.left,0)-.5&&text.right<=Math.min(box.right,clip.right,innerWidth)+.5&&
        text.top>=Math.max(box.top,clip.top,0)-.5&&text.bottom<=Math.min(box.bottom,clip.bottom,innerHeight)+.5,
        intersection,height:text.height,y:text.y};
    });
    expect(geometry).toMatchObject({lines:1,fully:true,intersection:false});
    await writeFile(info.outputPath('géométrie.json'),JSON.stringify(geometry));
    await tab('Outils');await revealPlank();
    const plank=button('planche');
    await expect(plank).toBeEnabled();
    await capture('02-planche-manuelle');
    await plank.tap();
    const mid=await carnet();
    expect(mid.bag).toMatchObject({bois:4,pierre:3});
    expect(stock(mid)).toMatchObject({corde:1,planche:1,pic:false});
    await tab('Établi');
    await expect(hint).toHaveCount(0);
    await expect(button('pic')).toHaveText('Fabriquer');
    await button('pic').tap();
    const end=await carnet();
    expect(end.bag).toMatchObject({bois:4,pierre:0});
    expect(stock(end)).toMatchObject({corde:0,planche:0,pic:true});
    expect(end.buildings.some(b=>b.kind==='scierie')).toBe(false);
    expect(end.t).toBe(mid.t);
    await expect(button('pic')).toHaveText('Équipé');
    await expect(hint).toHaveCount(0);
    await capture('03-pic-equipe-sans-scierie');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

for(const mode of ['bois épuisé','établi loin'] as const)test(`320×480 : pas de faux accès à la planche si ${mode}`,async({browser},info)=>{
  const {c,errors,tab,button,pic,capture}=await ouverte(browser,info,320,480,prepared(mode));
  try{
    await tab('Établi');
    await expect(button('pic')).toHaveText(mode==='bois épuisé'?'Matériaux manquants':'Établi à proximité requis');
    await expect(button('pic')).toBeDisabled();
    await expect(pic.locator('.short')).toHaveText('planche 0/1');
    await expect(pic.getByText(phrase,{exact:true})).toHaveCount(0);
    await expect(button('pic')).not.toHaveAttribute('aria-describedby',/.+/);
    await capture('04-aucun-faux-recours');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
