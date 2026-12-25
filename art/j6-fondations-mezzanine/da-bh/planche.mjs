import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const out=process.argv[2]||'.', data=JSON.parse(readFileSync(join(out,'cotes.json'))), S=data.states;
const C={paper:'#101b20',panel:'#18282d',line:'#385257',white:'#f7ebd2',muted:'#a7c0b8',gold:'#e8b56f',teal:'#86c6b7',wood:'#b07a49',dark:'#634632',edge:'#382c25',green:'#507c70'};
let svg=[];
const add=s=>svg.push(s);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const txt=(x,y,s,sz=19,col=C.white,w=400,anc='start')=>add(`<text x="${x}" y="${y}" font-size="${sz}" fill="${col}" font-weight="${w}" text-anchor="${anc}">${esc(s)}</text>`);
const rect=(x,y,w,h,f,r=0,stroke='none')=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${stroke}"/>`);
const path=(p,col=C.teal,width=2,dash='')=>add(`<path d="${p}" fill="none" stroke="${col}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${dash?'stroke-dasharray="'+dash+'"':''}/>`);
const poly=(ps,fill,stroke=C.edge,sw=.65)=>add(`<polygon points="${ps.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`);
function start(title,sub,index){svg=[];add('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200" font-family="DejaVu Sans, sans-serif">');rect(0,0,1600,1200,C.paper);rect(30,28,1540,112,C.panel,14);txt(54,62,'DUSKVARN   /   LAB CONSTRUCTION J6   /   AVANT FABRICATION',15,C.teal,700);txt(54,103,title,31,C.white,700);txt(1550,63,index,15,C.gold,700,'end');txt(1550,104,sub,16,C.muted,400,'end');}
const panel=(x,y,w,h,title,sub)=>{rect(x,y,w,h,C.panel,13,C.line);txt(x+18,y+31,title,20,C.white,700);if(sub)txt(x+18,y+54,sub,14,C.muted)};
function finish(name){txt(42,1173,'PROSPECTIF • SVG original cotable • P0c fd77ae8 • D/L/P28 existants 271df59 • pas un rendu Blender, pas une validation jeu.',15,C.muted);add('</svg>');writeFileSync(join(out,name+'.svg'),svg.join('\n')+'\n');}
function box(x0,x1,y0,y1,z0,z1,k='wood'){return {x0,x1,y0,y1,z0,z1,k}}
function components(state){
 let b=[];
 for(const v of state.solids){
  const dx=v.x1-v.x0,dz=v.z1-v.z0,dy=v.y1-v.y0,israil=dy>.9;
  if(!israil){
    const count=Math.ceil(dx/.23);
    for(let i=0;i<count;i++)b.push(box(v.x0+dx*i/count,v.x0+dx*(i+1)/count,v.y0,v.y1,v.z0,v.z1,/^(low|high):/.test(v.id)?'step':'wood'));
  } else {
    const axis=dx>dz?'x':'z',lo=axis==='x'?v.x0:v.z0,hi=axis==='x'?v.x1:v.z1,len=hi-lo;
    const span=(a,d,y0,y1,k)=>axis==='x'?box(a,d,y0,y1,v.z0,v.z1,k):box(v.x0,v.x1,y0,y1,a,d,k);
    const cap=v.id.endsWith('-cap'),k=cap?'cap':'rail',step=/^(low|high):/.test(v.id);
    // Each stair bay is .32: two end stiles meet neighbouring stiles at seam, while horizontal bands stay within owned bay.
    const w=Math.min(.075,len/3), count=Math.max(1,Math.ceil((len-w)/.48)), h=v.y1;
    for(let i=0;i<=count;i++){const a=lo+(len-w)*i/count;b.push(span(a,a+w,v.y0,h,k))}
    b.push(span(lo,hi,h-.115,h,k));b.push(span(lo,hi,v.y0+.035,v.y0+.135,'dark'));
    if(step)b.push(span(lo,hi,v.y0+.43,v.y0+.49,'dark'));
  }
 }
 for(const s of state.stacks){const half=s.family==='P18'?.09:.14;for(const p of s.parts)b.push(box(s.x-half,s.x+half,p.y0,p.y1,s.z-half,s.z+half,p.variant.includes('segment')?'wood':'iron'))}
 return b;
}
const palette={wood:['#b48555','#885c39','#65452f'],step:['#c2935d','#986b43','#715039'],rail:['#699485','#476b5d','#355448'],dark:['#95653d','#684729','#513622'],cap:['#e2b271','#a16f3c','#78502d'],iron:['#76847a','#505c55','#3c4841']};
function iso(state,X,Y,W,H,flip=false,ground=true,reverse=false){
 const vs=components(state), xs=vs.flatMap(v=>[v.x0,v.x1]),zs=vs.flatMap(v=>[v.z0,v.z1]);
 const xm=Math.min(...xs)-.17,xM=Math.max(...xs)+.17,zm=Math.min(...zs)-.17,zM=Math.max(...zs)+.17;
 const raw=(x,y,z)=>[(flip?-1:1)*.88*x+.57*(reverse?-1:1)*z,.30*(flip?-1:1)*x-.46*(reverse?-1:1)*z-y];
 const base=[[xm,-.05,zm],[xM,-.05,zm],[xM,-.05,zM],[xm,-.05,zM]], all=vs.flatMap(v=>[v.x0,v.x1].flatMap(x=>[v.y0,v.y1].flatMap(y=>[v.z0,v.z1].map(z=>raw(x,y,z))))).concat(ground?base.map(v=>raw(...v)):[]);
 const minX=Math.min(...all.map(v=>v[0])),maxX=Math.max(...all.map(v=>v[0])),minY=Math.min(...all.map(v=>v[1])),maxY=Math.max(...all.map(v=>v[1]));
 const scale=Math.min(W/(maxX-minX),H/(maxY-minY)),px=X+(W-(maxX-minX)*scale)/2-minX*scale,py=Y+(H-(maxY-minY)*scale)/2-minY*scale;
 const p=(x,y,z)=>{let [a,b]=raw(x,y,z);return [px+scale*a,py+scale*b]};
 if(ground)poly(base.map(v=>p(...v)),'#223b3a','#48615c',1);
 let faces=[];
 for(const v of vs){
   const {x0:a,x1:b,y0:c,y1:d,z0:e,z1:f,k}=v;
   let fs=[[[a,d,e],[b,d,e],[b,d,f],[a,d,f]],flip?[[a,c,e],[a,d,e],[a,d,f],[a,c,f]]:[[b,c,e],[b,d,e],[b,d,f],[b,c,f]],reverse?[[a,c,f],[b,c,f],[b,d,f],[a,d,f]]:[[a,c,e],[b,c,e],[b,d,e],[a,d,e]]];
   for(let i=0;i<3;i++){const q=fs[i],dep=q.reduce((t,[x,y,z])=>t+(flip?-1:1)*x*.57-(reverse?-1:1)*z*.88+y*.57,0)/4;faces.push({dep,q,k,i})}
 }
 faces.sort((a,b)=>a.dep-b.dep);
 for(const f of faces)poly(f.q.map(q=>p(...q)),palette[f.k][f.i],C.edge,.45);
 return p;
}
start('VOLÉES B + H  /  bois assemblé et garde-corps étagés','Feuille 01 · étude DA et états de pose','01 / 02');
panel(30,160,990,686,'U complet  ·  D + L + B + H','10 + 11 nez de marche, deux vrais appuis latéraux, aucun limon fictif.');
const p=iso(S.DLBH,65,234,920,548);
txt(57,809,'P28 existants : dalle + palier    /    P18 nouveaux : B1, B5, H1, H5, H9 (deux par rangée)',16,C.muted);
const lab=(x,y,s,point)=>{path(`M${x} ${y+8} L${point[0]} ${point[1]}`,C.gold,1.5);rect(x-6,y-17,s.length*8.4+12,27,'#152126',5);txt(x,y,s,15,C.gold,700)};
lab(827,265,'D · +3,15',p(.65,3.15,-.5));lab(75,428,'L · +1,50',p(-1.7,1.5,-6.6));lab(80,640,'B · 10 marches',p(-1.37,.9,-4));lab(785,560,'H · 11 marches',p(.65,2.55,-2.78));
panel(1036,160,534,330,'B monté · H absent','L haut fermé par le vrai cap ambre.');iso(S.LB,1054,224,500,230,true,true,true);txt(1054,470,'LB : une montée réelle vers L, aucun H fantôme.',15,C.muted);
panel(1036,508,534,338,'H monté · B absent','D/L raccordés; L bas fermé; accès élevé isolé.');iso(S.DLH,1054,574,500,234);txt(1054,826,'DLH : aucune accessibilité depuis le sol revendiquée.',14,C.muted);
panel(30,865,1540,270,'Vocabulaire de fabrication','Teal vieilli des garde-corps, tabliers miel et chants sombres, fer patiné; atlas pigment J2/D/L conservé.');
const p2=iso({solids:S.DLBH.solids.filter(v=>/^low:[45](?:$|-)/.test(v.id)),stacks:S.DLBH.stacks.filter(v=>v.owner==='low:5')},60,938,384,176,true,false,true);
txt(470,956,'Joues : chant plein 0,10 dans la marche.',20,C.gold,700);
txt(470,987,'Rails 0,10 × 0,96 ; deux montants de bout',17,C.white);
txt(470,1014,'au contact, main courante étagée, lisse basse.',17,C.white);
txt(470,1041,'Aucune poutre inclinée ou contremarche hors volume.',17,C.muted);
txt(470,1068,'Le décroché .05 entre marches est natif ; ne pas combler.',17,C.muted);
rect(1075,944,32,25,palette.step[0],4);txt(1122,963,'platelage miel',17);rect(1075,982,32,25,palette.rail[0],4);txt(1122,1001,'bois teal patiné',17);rect(1075,1020,32,25,palette.iron[0],4);txt(1122,1039,'collier fer sourd',17);rect(1075,1058,32,25,palette.cap[0],4);txt(1122,1077,'cap ambre (D/L existant)',17);
finish('planche-bh-01-etats');
start('COTES  /  assises véritables, portail et fondations P18','Feuille 02 · géométrie native hors jeu','02 / 02');
panel(30,160,746,445,'Plan XZ · repère G commun','Traits pleins = limites réelles; aucun volume réservé.');
const sc=38,OX=399,OZ=532,mp=(x,z)=>[OX+sc*x,OZ+sc*z];
for(const v of S.DLBH.solids){let [x,y]=mp(v.x0,v.z0);rect(x,y,(v.x1-v.x0)*sc,(v.z1-v.z0)*sc,v.y1-v.y0>.9?C.green:/^low:/.test(v.id)?'#a57b4c':/^high:/.test(v.id)?'#c3985d':'#8d7a57',0,C.edge);}
for(const s of S.DLBH.stacks){let [x,y]=mp(s.x,s.z);const a=s.family==='P18'?.18:.28;rect(x-a*sc/2,y-a*sc/2,a*sc,a*sc,C.gold,0,C.paper)}
for(const [x,z] of [[-1.37,-2.22],[.65,-5.02]]){const [a,b]=mp(x,z);path(`M${a} ${b}`,C.teal)}
const mpts=[[-1.37,-2.22],[-1.37,-6.62],[.65,-6.62],[.65,.1]].map(q=>mp(...q));path('M'+mpts.map(p=>p.join(' ')).join(' L'),C.teal,2,'5 4');
for(const [x,z,label] of [[-1.37,-3.70,'B'],[.65,-3.35,'H'],[-1.3,-6.4,'L'],[0,0,'D']]){const [a,b]=mp(x,z);txt(a,b,label,18,C.white,700,'middle')}
txt(48,260,'B axe x = −1,37',15,C.white);txt(48,283,'H axe x = +0,65',15,C.white);txt(48,306,'Entre axes : 2,02',15,C.muted);txt(48,329,'L virage z −6,62',15,C.muted);txt(48,352,'G (0,0)',15,C.muted);
txt(533,266,'B : z −2,22 → −5,42',15,C.white);txt(533,290,'H : z −5,02 → −1,50',15,C.white);txt(533,314,'Marches 2,00 × 0,32',15,C.muted);txt(533,338,'Clair 1,80 ; rails .10',15,C.muted);txt(533,362,'P18 = carrés ambre',15,C.gold);txt(533,386,'P28 = carrés larges',15,C.gold);
panel(790,160,780,445,'Élévation latérale développée','Y relatif à G; rails étagés réels, soulèvement natif .05.');
const sx=84,sy=73, yb=540,xb=825;const e=(s,y)=>[xb+sx*s,yb-sy*y];
path(`M${xb} ${yb} H1535`,C.muted,1);
function elev(prefix,start,count,base,dir){
 for(let i=0;i<count;i++){const x=start+i*.32,y=base+(i+1)*.15;let [a,b]=e(x,y);rect(a,b,.32*sx,.10*sy,palette.step[0],0,C.edge);rect(a,b-.96*sy,.075*sx,.96*sy,C.green,0,C.edge);rect(a+.245*sx,b-.96*sy,.075*sx,.96*sy,C.green,0,C.edge);rect(a,b-.96*sy,.32*sx,.115*sy,C.teal,0,C.edge);rect(a,b-.135*sy,.32*sx,.10*sy,palette.dark[0],0,C.edge);
   if((prefix==='low'?[0,4]:[0,4,8]).includes(i)){const [q,t]=e(x+.16-.09,y-.1);rect(q,t,.18*sx,(y-.05)*sy,palette.wood[0],0,C.edge);}
 } }
elev('low',0,10,0,1);let [a,b]=e(3.2,1.5);rect(a,b,.9*sx,.18*sy,palette.wood[0],0,C.edge);elev('high',4.1,11,1.5,1);[a,b]=e(7.62,3.15);rect(a,b,.80*sx,.18*sy,palette.wood[0],0,C.edge);
txt(825,563,'B: 10 × .15 = 1.50',15,C.white);txt(1095,563,'L',15,C.white);txt(1190,563,'H: 11 × .15 = 1.65',15,C.white);txt(1518,296,'D',15,C.white);
panel(30,623,746,507,'Détails de jonction / section frontale','Aucune épaisseur ajoutée, aucun support hors plan.');
function detail(x,y,title,leftTop,rightTop,seat){
 txt(x,y,title,16,C.white,700);const k=100,cy=y+104;rect(x,cy-leftTop*k,120,(seat?.10:.18)*k,seat?palette.step[0]:palette.wood[0],0,C.edge);rect(x+120,cy-rightTop*k,90,(seat?.18:.10)*k,seat?palette.wood[0]:palette.step[0],0,C.edge);
 path(`M${x+120} ${cy-35} V${cy+35}`,C.gold,1,'4 3');
 txt(x,cy+43,seat?'assise latérale .10 × 2.00':'portail +.15 : jour vertical .05',13,C.gold);
}
detail(52,703,'B10 / L · z −5,42',0,0,true);detail(302,703,'L.high / H1 · z −5,02',0,.15,false);detail(552,703,'H11 / D · z −1,50',0,0,true);
txt(52,881,'Section d’une marche : couloir et enveloppe historique',17,C.white,700);
const cx=228,base=1080,k=61;rect(cx-k,base,2*k,.10*k,palette.step[0],0,C.edge);rect(cx-k,base-.96*k,.10*k,.96*k,C.green,0,C.edge);rect(cx+.9*k,base-.96*k,.10*k,.96*k,C.green,0,C.edge);
const h=2.732*k,head=base-h;
rect(cx-.29*k,head,.58*k,h,'#47635e',12);
add(`<circle cx="${cx}" cy="${head+12}" r="10" fill="${C.muted}"/>`);path(`M${cx} ${head+26} V${base-55} M${cx-14} ${head+48} H${cx+14} M${cx} ${base-55} L${cx-11} ${base} M${cx} ${base-55} L${cx+11} ${base}`,C.muted,6);
path(`M${cx-.9*k} ${base+20} H${cx+.9*k}`,C.teal,2);txt(cx,base+39,'1,80 clair',14,C.teal,700,'middle');
txt(360,933,'Enveloppe historique : Ø .58 ; H 2,732.',16,C.white);txt(360,958,'Hauteur exigée 2,782 avec marge .05.',16,C.white);txt(360,983,'Demi-outil .81805, marge axe .08195.',16,C.white);txt(360,1008,'Corps historique à l’échelle du profil, outil non dessiné.',14,C.muted);txt(360,1033,'Axe rectiligne des volées ; pas de mouvement qualifié.',14,C.muted);
panel(790,623,780,507,'Catalogue P18 · 8 pièces rigides','Section .18 × .18 ; pivot face basse ; aucun scale, aucune rallonge.');
const lengths=[.06,.04,.05,.10,.20,.40,.80,1.60];const labels=['base','coiffe','05','10','20','40','80','160'];
for(let i=0;i<8;i++){let x=856+i*91,y=955,h=lengths[i]*130;rect(x,y-h,23.4,h,i<2?palette.iron[0]:palette.wood[0],0,C.edge);if(i>4){rect(x,y-h,23.4,5,palette.iron[0]);rect(x,y-5,23.4,5,palette.iron[0])}txt(x+11.7,980,labels[i],14,C.white,700,'middle');txt(x+11.7,1001,(lengths[i]*100).toFixed(0)+' cm',12,C.muted,400,'middle')}
txt(813,1032,'B : x −2,22 / −.52  ·  z −2,38 / −3,66  ·  sockets .05 / .65.',15,C.white);
txt(813,1056,'H : x −.20 / 1,50  ·  z −4,86 / −3,58 / −2,30  ·  sockets 1,55 / 2,15 / 2,75.',15,C.white);
txt(813,1080,'64 longueurs 0,10–3,25 par 0,05 ; exemple sol plat : .10/.70/1.60/2.20/2.80.',14,C.gold);
txt(813,1105,'P18 = 10 appuis réels au total, embout −.05 en exemple plat. Pas de calcul structurel.',14,C.muted);
finish('planche-bh-02-cotes');
