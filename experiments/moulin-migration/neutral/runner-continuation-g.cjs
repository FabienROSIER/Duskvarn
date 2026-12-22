const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),readline=require('node:readline'),{createHash}=require('node:crypto');
const [out,port0,size='portrait']=process.argv.slice(2);
const port=Number(port0),root=path.resolve(__dirname,'../../..');
if(!out||!Number.isInteger(port)||port<1024||port>65535||!['portrait','paysage'].includes(size))
 throw Error('Usage: runner-continuation-g.cjs <dossier-sortie-neuf> <port> [portrait|paysage]');
const dir=path.resolve(out),dist=path.join(root,'dist-moulin-migration'),fixture=path.join(root,'docs','proofs','moulin-neutre-G','evaluator-only-export.json');
const fixtureSha=createHash('sha256').update(fs.readFileSync(fixture)).digest('hex');
if(fixtureSha!=='ace9bc10cd1ce60092277e77100fe55a274e01988dea16bf666e0a2212059108')throw Error('Export authentique G différent.');
if(!fs.existsSync(path.join(dist,'index.html')))throw Error('Le proctor doit préparer le build de test avant le démarrage.');
const {chromium}=require(path.join(root,'node_modules','playwright'));
if(fs.existsSync(dir))throw Error('Dossier déjà utilisé : prendre un nouveau dossier.');
fs.mkdirSync(dir,{recursive:true});
const type={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8',
 '.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml',
 '.glb':'model/gltf-binary','.woff2':'font/woff2','.wasm':'application/wasm','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=http.createServer((req,res)=>{try{
 const url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const asset=path.resolve(dist,'.'+(url==='/'?'/index.html':url));
 if(!asset.startsWith(dist+path.sep)||!fs.statSync(asset).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':type[path.extname(asset)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(asset).pipe(res);
}catch{res.writeHead(404);res.end();}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),started=Date.now();
let sequence=0,browser,ctx,page,cdp,errors=[];
const ledger=data=>fs.appendFileSync(path.join(dir,'traces.jsonl'),JSON.stringify({
 wall:new Date().toISOString(),elapsedMs:Date.now()-started,...data
})+'\n');
async function snapshot(op){
 const file=path.join(dir,String(++sequence).padStart(3,'0')+'.png');
 await page.screenshot({path:file});ledger({op:'capture',after:op,file:path.basename(file)});console.log('IMAGE '+file);
}
const n=(x,min,max)=>{const a=Number(x);if(!Number.isFinite(a)||a<min||a>max)throw Error('paramètre hors limite');return a;};
async function setup(url){
 await page.goto(url);
 // No scripts, query flags, save writes, or clock stubs: normal title, actual file input and Reprendre.
 await page.locator('#manage-saves').tap();
 await page.locator('#carnet-import').setInputFiles(fixture);
 await page.getByText('Partie importée', {exact:false}).first().waitFor();
 const imported=await readCaptured();
 const bytes=fs.readFileSync(fixture,'utf8');
 if(!Array.isArray(imported.derived)||imported.derived.length!==1||
    imported.derived[0].primary!==bytes||imported.derived[0].backup!==bytes||
    imported.derived[0].revision!==1||imported.derived[0].origin!==undefined||
    Object.values(imported.legacy).some(v=>v!==null))throw Error('Copie importée non conforme ; ne pas passer la main.');
 fs.writeFileSync(path.join(dir,'evaluator-only-imported-before-resume.json'),JSON.stringify(imported,null,2));
 await page.locator('#moulin-derives').getByRole('button',{name:'Reprendre la copie',exact:true}).tap();
 await page.locator('#intro').waitFor({state:'hidden'});
 await page.locator('#pack-bois').waitFor();
 for(const [name,quantity] of [['bois','0'],['pierre','0'],['fibre','4'],['baies','1']]){
  const visible=page.locator('#pack-'+name);await visible.waitFor();
  if((await visible.textContent()).trim()!==quantity)throw Error('Inventaire de départ visible différent.');
 }
}
// Read-only evidence: one import snapshot BEFORE resume, then one after finish. Never expose to player.
async function readCaptured(){
 return page.evaluate(async()=>{
  const keys=['duskvarn-lab-migration-v9-1','duskvarn-lab-migration-v9-1-backup'];
  const legacy=Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
  const derived=await new Promise((resolve,reject)=>{
   const q=indexedDB.open('duskvarn-lab-migration-stable-v10');
   q.onupgradeneeded=()=>q.transaction?.abort();
   q.onerror=()=>q.error?.name==='AbortError'?resolve([]):reject(q.error);
   q.onsuccess=()=>{
    const db=q.result;
    if(!db.objectStoreNames.contains('carnets')){db.close();resolve([]);return;}
    const r=db.transaction('carnets').objectStore('carnets').getAll();
    r.onerror=()=>{db.close();reject(r.error);};r.onsuccess=()=>{db.close();resolve(r.result);};
   };
  }).catch(()=>null);
  return {legacy,derived};
 });
}
async function finish(){
 await snapshot('finish');
 const captured=await readCaptured();
 let exported=null;
 // Once the player ends, first save and export with UI when a game is still open; do not navigate.
 try{
  if(!await page.locator('#intro').isVisible()){
   if(await page.locator('#workshop').isVisible())await page.locator('#close-book').tap({timeout:1800});
   if(!await page.locator('#pause-panel').isVisible()){
    await page.locator('#pause').tap({timeout:1800});
    await page.locator('#pause-panel').waitFor({timeout:1800});
   }
   await page.locator('#save').tap({timeout:1800});
   try{await page.locator('#pause-feedback').filter({hasText:/enregistrée|inchangé/}).waitFor({timeout:2000});}catch{}
   const downloading=page.waitForEvent('download',{timeout:3000});
   await page.locator('#export').tap({timeout:1800});const selected=await downloading;
   exported='evaluator-only-export.json';await selected.saveAs(path.join(dir,exported));
  }
 }catch(e){ledger({op:'finish-export-unavailable',error:String(e.message)});}
 fs.writeFileSync(path.join(dir,'evaluator-only-state-before-final-save.json'),JSON.stringify({captured,exported,errors},null,2));
 ledger({op:'finish',exported});console.log('FINI : images et trace conservées.');
}
async function run(){
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const viewport=size==='portrait'?{width:320,height:480}:{width:844,height:390};
 ctx=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.message)));
 cdp=await ctx.newCDPSession(page);
 await setup('http://127.0.0.1:'+port+'/');
 ledger({op:'start',viewport,initialSha256:fixtureSha,setup:'import UI exact export G v10 : nouvelle copie sans origin (pas même ligne IDB) puis vraie reprise'});
 await snapshot('start');
 // The player receives only this instruction and the screenshot; no ledger or setup state.
 console.log('Tu peux reprendre là où tu t’es arrêté, ou arrêter si tu préfères.');
 const rl=readline.createInterface({input:process.stdin,output:process.stdout,terminal:false});
 for await(const line of rl){
  const [op,...a]=line.trim().split(/\s+/);if(!op)continue;
  const tick=Date.now();
  try{
   if(op==='help'){console.log('tap x y | drag x1 y1 x2 y2 ms | wait ms | shot | key Touche | hold Touche ms | reload | finish');continue;}
   if(op==='tap')await page.touchscreen.tap(n(a[0],0,viewport.width-1),n(a[1],0,viewport.height-1));
   else if(op==='drag'){
    const x=n(a[0],0,viewport.width-1),y=n(a[1],0,viewport.height-1);
    const x2=n(a[2],0,viewport.width-1),y2=n(a[3],0,viewport.height-1),ms=n(a[4],80,15000);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    try{
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x2,y:y2}]});await sleep(ms);
    }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   }else if(op==='wait')await sleep(n(a[0],0,15000));
   else if(op==='key')await page.keyboard.press(a[0]);
   else if(op==='hold'){
    await page.keyboard.down(a[0]);
    try{await sleep(n(a[1],80,15000));}finally{await page.keyboard.up(a[0]);}
   }else if(op==='reload')await page.reload();
   else if(op==='shot'){}
   else if(op==='finish'){await finish();break;}
   else throw Error('Commande inconnue. help');
   ledger({op,args:a,durationMs:Date.now()-tick});await sleep(250);await snapshot(op);
  }catch(e){ledger({op,args:a,error:String(e.message)});console.error('ERREUR '+e.message);}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{try{if(browser)await browser.close();}finally{server.close();}});
