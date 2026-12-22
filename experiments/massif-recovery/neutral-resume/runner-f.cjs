const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),readline=require('node:readline'),{createHash}=require('node:crypto');
const [repo,archive,out,port0]=process.argv.slice(2),seed='317';
if(!repo||!archive||!out||!port0)throw Error('Usage: runner-f.cjs <clone-gelé> <archive-F> <nouveau-dossier> <port>');
const root=path.resolve(repo),dir=path.resolve(out),port=Number(port0),dist=path.join(root,'dist');
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('port invalide');
const {execFileSync}=require('node:child_process'),hash=x=>createHash('sha256').update(x).digest('hex');
const expectedTree='e04e2d4a494b8cdff71331da248cfefb185b0180',archiveSha='20cfeb1b2e97bfb2fe97a1087b1be8ae3d6bb090ad017843a67c3b5b95abd383',key='duskvarn-v1-1',expected={ [key]:'dba8d0ba08ca353a7139e8d9f7829ec9ce44de42f2aa81b7c03ffd5fcee1e7f6',[key+'-backup']:'bb3df8524443b392d72e8de3e3d556037f34147c95f0656661c3cc947bd576ec'};
if(execFileSync('git',['-C',root,'rev-parse','HEAD^{tree}'],{encoding:'utf8'}).trim()!==expectedTree)throw Error('Arbre du jeu non gelé');
if(execFileSync('git',['-C',root,'diff','--name-only','HEAD'],{encoding:'utf8'}).trim())throw Error('Sources de jeu modifiées');
const archivePath=path.resolve(archive),original=fs.readFileSync(archivePath);if(hash(original)!==archiveSha)throw Error('Archive originale F différente');
const initial=JSON.parse(original.toString('utf8')).bytes;
if(Object.keys(initial).length!==2||Object.entries(expected).some(([k,h])=>typeof initial[k]!=='string'||hash(initial[k])!==h))throw Error('Les deux copies initiales diffèrent');
if(fs.existsSync(dir))throw Error('Dossier déjà présent : prendre un nouveau dossier');
if(process.argv[6]==='--verify-only'){console.log(JSON.stringify({tree:expectedTree,archiveSha256:archiveSha,initialSha256:expected,verified:true}));process.exit(0);}
fs.mkdirSync(dir,{recursive:true,mode:0o700});fs.writeFileSync(path.join(dir,'evaluator-only-initial.json'),original,{flag:'wx',mode:0o600});
const {chromium}=require(path.join(root,'node_modules','playwright'));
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
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/dusk-chromium-npm/native/chromium',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const viewport={width:844,height:390};
 ctx=await browser.newContext({viewport,hasTouch:true,isMobile:true});
 page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.message)));
 cdp=await ctx.newCDPSession(page);
 const url='http://127.0.0.1:'+port+'/?massif-lab=1&chantier-lab=1&combe-lab=1&assises-lab=1&frein-lab=1';
 await page.addInitScript(({initial,origin})=>{if(location.origin!==origin||localStorage.getItem('qa-neutral-seeded'))return;for(const [k,v]of Object.entries(initial)){if(localStorage.getItem(k)!==null)throw Error('Carnet déjà présent au démarrage');localStorage.setItem(k,v);}localStorage.setItem('qa-neutral-seeded','yes');},{initial,origin:new URL(url).origin});
 ledger({op:'start',seed,viewport,url,tree:expectedTree,initialArchiveSha256:archiveSha,initialSha256:expected});
 await page.goto(url);
 // Evaluation setup ONLY: verify bytes before the actual Reprendre gesture. No save reads during play.
 const stored=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(expected));
 if(Object.entries(expected).some(([k,h])=>typeof stored[k]!=='string'||hash(stored[k])!==h))throw Error('Copies initiales navigateur différentes');
 ledger({op:'initial-verify',verified:true,initialSha256:expected});
 const ready=page.locator('#massif-load-status').filter({hasText:'Massif laboratoire · modèles Blender disponibles'}).filter({hasText:'Terrasses disponibles.'}).filter({hasText:'Chantier disponible.'}).filter({hasText:'Griffe disponible.'}).filter({hasText:'Combe disponible.'});await ready.waitFor({state:'visible',timeout:30000});
 const continueButton=page.locator('#continue');await continueButton.waitFor({state:'visible',timeout:30000});
 const menuFile=path.join(dir,'evaluator-only-menu.png');await page.screenshot({path:menuFile});ledger({op:'menu-visible',file:path.basename(menuFile)});
 await continueButton.tap();ledger({op:'resume-native-button'});
 await page.locator('#scene[data-massif-scene="ready"]').waitFor({state:'visible',timeout:30000});
 await snapshot('partie-reprise');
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
   else if(op==='finish'){await snapshot('finish');const bytes=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('duskvarn-v1-')).map(k=>[k,localStorage.getItem(k)])));const finalSha256=Object.fromEntries(Object.entries(bytes).map(([k,v])=>[k,hash(v)]));fs.writeFileSync(path.join(dir,'evaluator-only-save.json'),JSON.stringify({bytes,errors},null,2),{flag:'wx',mode:0o600});if(hash(fs.readFileSync(archivePath))!==archiveSha)throw Error('Archive initiale modifiée');ledger({op:'finish',durationMs:Date.now()-tick,save:'evaluator-only-save.json',initialSha256:expected,finalSha256,originalIntact:true});console.log('FINI : captures et carnet à évaluer dans '+dir);break;}
   else throw Error('Commande inconnue. help');
   ledger({op,args:a,durationMs:Date.now()-tick});await sleep(250);await snapshot(op);
 }catch(e){ledger({op,args:a,error:String(e.message)});console.error('ERREUR '+e.message);}}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{try{if(browser)await browser.close();}finally{server.close();}});
