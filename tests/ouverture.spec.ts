import { expect,test,type Page,type Locator } from '@playwright/test';
import { newWorld,serialize } from '../src/world.ts';

const initial = (page:Page)=>page.evaluate(()=>{
  const raw=localStorage.getItem('duskvarn-v1-1');
  return raw?JSON.parse(raw):null;
});
async function colors(page:Page, view:Locator) {
  const bytes=await view.screenshot();
  return page.evaluate(async encoded=>{
    const picture=new Image();picture.src='data:image/png;base64,'+encoded;await picture.decode();
    const map=document.createElement('canvas');map.width=picture.width;map.height=picture.height;
    const ctx=map.getContext('2d')!;ctx.drawImage(picture,0,0);
    function region(l:number,t:number,w:number,h:number, predicate:(r:number,g:number,b:number)=>boolean){
      const p=ctx.getImageData(Math.round(l*map.width),Math.round(t*map.height),Math.round(w*map.width),Math.round(h*map.height)).data;
      let yes=0;
      for(let i=0;i<p.length;i+=4)if(predicate(p[i],p[i+1],p[i+2]))yes++;
      return yes/(p.length/4);
    }
    const water=(r:number,g:number,b:number)=>g>r+13&&b>r+12;
    const land=(r:number,g:number,b:number)=>g>b+12&&g>42&&r>b+8;
    return { top:region(.3,.08,.4,.095,water),left:region(.055,.32,.11,.32,water),right:region(.835,.32,.11,.32,water),bottom:region(.3,.78,.4,.095,water),middle:region(.38,.37,.24,.25,land) };
  },bytes.toString('base64'));
}

async function movingPixels(page:Page, before:Buffer, after:Buffer){
  return page.evaluate(async ([a,b])=>{
    const images=[];
    for(const encoded of [a,b]){
      const image=new Image();image.src='data:image/png;base64,'+encoded;await image.decode();
      const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
      const context=canvas.getContext('2d')!;context.drawImage(image,0,0);
      images.push(context.getImageData(0,0,image.width,image.height));
    }
    const [left,right]=images;
    if(left.width!==right.width||left.height!==right.height)return -1;
    let changed=0;
    for(let i=0;i<left.data.length;i+=4){
      // Chromium compositing can re-round a colour channel by one level with a completely fixed image.
      if([0,1,2].some(j=>Math.abs(left.data[i+j]-right.data[i+j])>2))changed++;
    }
    return changed;
  },[before.toString('base64'),after.toString('base64')]);
}

test('la fenêtre montre le vrai relief bordé par la mer sur les deux formats tactiles',async({browser,baseURL})=>{
  for(const [width,height,seed] of [[320,568,42],[844,390,29039]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:seed===42?'no-preference':'reduce'});
    try{
      const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
      await p.goto(baseURL!);
      await p.locator('#seed').fill(String(seed));await p.locator('#seed').blur();
      const view=p.locator('#opening-view');await expect(view).toBeVisible();await expect(view).toHaveAttribute('data-presented',String(seed));
      const first=await view.boundingBox(),control=await p.locator('#start').boundingBox();
      expect(first!.width).toBeGreaterThan(180);expect(first!.height).toBeGreaterThan(120);
      if(width<height)expect(first!.y+first!.height).toBeLessThan(control!.y);
      else expect(first!.x+first!.width).toBeLessThan(control!.x);
      const sea=await colors(p,view);
      expect(sea.middle).toBeGreaterThan(.30);
      for(const ratio of [sea.top,sea.left,sea.right,sea.bottom])expect(ratio).toBeGreaterThan(.38);
      if(seed===29039){const before=await view.screenshot();await p.waitForTimeout(180);expect(await movingPixels(p,before,await view.screenshot())).toBe(0);}
      await expect(p.locator('#start')).toBeEnabled();expect(await initial(p)).toBeNull();
      expect(errors).toEqual([]);
    }finally{await p.close();}
  }
});

test('attendre ou changer de graine au titre ne déplace pas le joueur et le premier appui joue aussitôt',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await page.goto('/');
  const view=page.locator('#opening-view');await expect(view).toHaveAttribute('data-presented','42');
  const d=await page.locator('#opening-coast').getAttribute('d');
  await page.locator('#seed').fill('29039');await page.locator('#seed').blur();
  await expect(view).toHaveAttribute('data-presented','29039');
  expect(await page.locator('#opening-coast').getAttribute('d')).not.toBe(d);
  await page.keyboard.press('d');expect(await initial(page)).toBeNull();
  await page.locator('#start').click();await expect(page.locator('#intro')).toBeHidden();
  const started=await initial(page),original=newWorld(29039);
  expect(started.t).toBe(498);
  expect(started.player).toEqual(original.player);
  // An ordinary keyboard press moves right on the very first gameplay camera, not on the preview bearing.
  await page.keyboard.down('d');await page.waitForTimeout(390);await page.keyboard.up('d');
  await page.keyboard.press('Escape');
  const moved=await initial(page);
  expect(moved.player.x).toBeGreaterThan(original.player.x+.12);
  expect(moved.player.z).toBeCloseTo(original.player.z,5);
});

test('la reprise depuis le titre conserve une partie et le repli reste la côte de la graine sans WebGL',async({browser,baseURL})=>{
  const resume=await browser.newPage({viewport:{width:844,height:390},reducedMotion:'reduce'});
  const game=newWorld(29039);game.t=648;game.player.x+=3.25;
  try{
    await resume.addInitScript(raw=>localStorage.setItem('duskvarn-v1-1',raw),serialize(game));await resume.goto(baseURL!);
    await expect(resume.locator('#opening-view')).toHaveAttribute('data-presented','42');
    await resume.locator('#continue').click();
    await expect(resume.locator('#intro')).toBeHidden();
    const w=await initial(resume);expect(w.t).toBe(648);expect(w.player).toEqual(game.player);
  }finally{await resume.close();}
  const fallback=await browser.newPage({viewport:{width:320,height:568}});
  try{
    await fallback.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,mode:string,...options:unknown[]){
        if(mode==='webgl'||mode==='webgl2'||mode==='experimental-webgl')return null;
        return Reflect.apply(get,this,[mode,...options]);
      } as typeof get;
    });
    await fallback.goto(baseURL!);
    const d=await fallback.locator('#opening-coast').getAttribute('d');
    expect(d).toMatch(/^M.*Z$/);await expect(fallback.locator('#opening-outline')).toBeVisible();
    await expect(fallback.locator('#start')).toBeDisabled();
  }finally{await fallback.close();}
});
