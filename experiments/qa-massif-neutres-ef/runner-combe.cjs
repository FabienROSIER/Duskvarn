const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),readline=require('node:readline'),{createHash}=require('node:crypto');
const [repo,seed,out,port0]=process.argv.slice(2);
if(!repo||!['42','317'].includes(seed)||!out||!port0)throw Error('Usage: runner.cjs <clone> <42|317> <dossier-sortie> <port>');
const root=path.resolve(repo),dir=path.resolve(out),port=Number(port0),dist=path.join(root,'dist');
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('port invalide');
const {chromium}=require(path.join(root,'node_modules','playwright'));
const raw=fs.readFileSync(path.join(root,'experiments','massif-combe','fixtures',seed+'-quai.json'),'utf8'),key='duskvarn-v1-1';
fs.mkdirSync(dir,{recursive:true});
if(fs.existsSync(path.join(dir,'traces.jsonl')))throw Error('Dossier déjà utilisé : prendre un nouveau dossier');
const type={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary','.woff2':'font/woff2','.wasm':'application/wasm','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=http.createServer((req,res)=>{try{
 const u=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),p=path.resolve(dist,'.'+(u==='/'?'/index.html':u));
 if(!p.startsWith(dist+path.sep)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':type[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(p).pipe(res);
}catch{res.writeHead(404);res.end();}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),started=Date.now();
let sequence=0,browser,ctx,page,cdp,errors=[];
const ledger=message=>fs.appendFileSync(path.join(dir,'traces.jsonl'),JSON.stringify({wall:new Date().toISOString(),elapsedMs:Date.now()-started,...message})+'\n');
async function snapshot(op){const file=path.join(dir,String(++sequence).padStart(3,'0')+'.png');await page.screenshot({path:file});ledger({op:'capture',after:op,file:path.basename(file)});console.log('IMAGE '+file);}
const n=(x,min,max)=>{const a=Number(x);if(!Number.isFinite(a)||a<min||a>max)throw Error('paramètre hors limite');return a;};
async function run(){
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const viewport=seed==='42'?{width:320,height:568}:{width:844,height:390};
 ctx=await browser.newContext({viewport,hasTouch:true,isMobile:true});
 page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.message)));
 cdp=await ctx.newCDPSession(page);
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem('qa-neutral-seeded')){if(!localStorage.getItem(key))localStorage.setItem(key,raw);localStorage.setItem('qa-neutral-seeded','yes');}},{key,raw});
 const url='http://127.0.0.1:'+port+'/?massif-lab=1&chantier-lab=1&combe-lab=1&assises-lab=1&frein-lab=1';
 ledger({op:'start',seed,viewport,url,initialSha256:createHash('sha256').update(raw).digest('hex')});
 await page.goto(url);
 await snapshot('start');
 const rl=readline.createInterface({input:process.stdin,output:process.stdout,terminal:false});
 for await(const line of rl){const [op,...a]=line.trim().split(/\s+/);if(!op)continue;const tick=Date.now();try{
   if(op==='help'){console.log('tap x y | drag x1 y1 x2 y2 ms | wait ms | shot | key Touche | hold Touche ms | reload | finish');continue;}
   if(op==='tap'){await page.touchscreen.tap(n(a[0],0,viewport.width-1),n(a[1],0,viewport.height-1));}
   else if(op==='drag'){
     const x=n(a[0],0,viewport.width-1),y=n(a[1],0,viewport.height-1),x2=n(a[2],0,viewport.width-1),y2=n(a[3],0,viewport.height-1),ms=n(a[4],80,15000);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     try{await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x2,y:y2}]});await sleep(ms);}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   }else if(op==='wait'){await sleep(n(a[0],0,15000));}
   else if(op==='key'){await page.keyboard.press(a[0]);}
   else if(op==='hold'){await page.keyboard.down(a[0]);try{await sleep(n(a[1],80,15000));}finally{await page.keyboard.up(a[0]);}}
   else if(op==='reload'){await page.reload();}
   else if(op==='shot'){}
   else if(op==='finish'){await snapshot('finish');const bytes=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('duskvarn-v1-')).map(k=>[k,localStorage.getItem(k)])));fs.writeFileSync(path.join(dir,'evaluator-only-save.json'),JSON.stringify({bytes,errors},null,2));ledger({op:'finish',durationMs:Date.now()-tick,save:'evaluator-only-save.json'});console.log('FINI : captures et carnet à évaluer dans '+dir);break;}
   else throw Error('Commande inconnue. help');
   ledger({op,args:a,durationMs:Date.now()-tick});await sleep(250);await snapshot(op);
 }catch(e){ledger({op,args:a,error:String(e.message)});console.error('ERREUR '+e.message);}}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{try{if(browser)await browser.close();}finally{server.close();}});
