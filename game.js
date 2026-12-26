'use strict';
{
const $=i=>document.getElementById(i),{sin,cos,abs,min,max,hypot,PI,floor,round,atan2,exp}=Math;
let rng=Math.random;const random=()=>rng();// en multijugador la ciudad y las curvas usan una semilla comun
const semilla=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,R=(a,b)=>a+random()*(b-a),pick=a=>a[random()*a.length|0],wrap=a=>atan2(sin(a),cos(a)),fmt=n=>round(n).toLocaleString('es-CL');
const PT=64,NX=2,NZ=8,EX=PT*NX,LZ=PT*NZ,LIM=8.6,AV=PT,GATE=PT*4; // cuadricula de calles
const G=ENG;
// ================= atlas de sprites
const UV={},CIU=['mos','kre','lib','cab','eif','gra','esf','pir','arc','far','ads'];
const GRA=G.gl.getParameter(3379)>=4096,AH=4096,AW=3072;
async function buildAtlas(){
 const c=document.createElement('canvas');c.width=AW;c.height=AH;const g=c.getContext('2d');let X=4,Y=4,H=0;
 const put=(n,w,h,f)=>{if(X+w+4>AW){X=4;Y+=H+6;H=0;}g.save();g.beginPath();g.rect(X,Y,w,h);g.clip();g.translate(X,Y);f(g,w,h);g.restore();UV[n]=[X/AW,Y/AH,(X+w)/AW,(Y+h)/AH,w/h];if(Y+h>AH)console.warn('atlas lleno: '+n);X+=w+6;H=max(H,h);};
 const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s;});
 for(const n of['car','wal','por','vol','pay','d2','z1','z2','z3','fly','head','cat','barrel','ref','fla','bun','cem','ang','shi','cra','whe','mut','gt','tru','nig','bus','mot','pic','exe','blo','nre','iro','hel','fir','wal2','doo','bru','mos','kre','lib','cab','eif','gra','esf','pir','fri','arc','far','hon','ads','cal']){const i=await load(IMG[n]);const e=CIU.includes(n)?.8:1,w=round(i.width*e),h=round(i.height*e);put(n,w,h,q=>q.drawImage(i,0,0,w,h));}
 const rad=(st)=>(q,w,h)=>{const r=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);st.forEach(s=>r.addColorStop(s[0],s[1]));q.fillStyle=r;q.fillRect(0,0,w,h);};
 put('glow',128,128,rad([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.45)'],[.6,'rgba(255,255,255,.09)'],[1,'rgba(255,255,255,0)']]));
 put('shade',128,128,rad([[0,'rgba(0,0,0,1)'],[.55,'rgba(0,0,0,.75)'],[1,'rgba(0,0,0,0)']]));
 put('dot',32,32,rad([[0,'#fff'],[.5,'#fff'],[1,'rgba(255,255,255,0)']]));
 const N=(x,y)=>G.noise[((y|0)&255)*256+((x|0)&255)]/.97;
 const px=(n,w,h,f)=>put(n,w,h,q=>{const d=q.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=f((x+.5)/w*2-1,(y+.5)/h,x,y),i=(y*w+x)*4;for(let k=0;k<4;k++)d.data[i+k]=clamp(v[k],0,1)*255;}const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(d,0,0);q.drawImage(t,0,0);});
 for(let k=0;k<4;k++)px('f'+k,96,144,(x,v,i,j)=>{const y=1-v;const w=.72*Math.pow(max(0,1-y),.75)*min(1,y*5+.35),n=N(i*.9+k*61,j*.7+k*37)*.6+N(i*2.3+k*19,j*1.6+k*83)*.4;const sh=x+(N(j*.8+k*50,k*31)-.5)*.8*y;const f=clamp((w-abs(sh))*2.6+(n-.5)*2.6*(y+.15),0,1)*min(1,y*9);return[1,clamp(f*1.05-.12,0,.92),clamp(f*.9-.6,0,.22),Math.pow(f,.8)];});
 px('smoke',128,128,(x,v,i,j)=>{const y=v*2-1,r=hypot(x,y),n=N(i*.8,j*.8);return[1,1,1,clamp((1-r)*1.7+(n-.5)*2.2-.25,0,1)*clamp((1-r)*3,0,1)];});
 // ruedas traseras vistas desde atras: 8 cuadros del dibujo de la goma girando (r entera, m solo la parte de abajo)
 for(const half of[0,1])for(let k=0;k<8;k++)px((half?'rm':'r')+k,72,half?56:88,(x,v,i,j)=>{const y=half?-.1-v*.9:1-2*v,th=Math.asin(clamp(y,-1,1)),t=th*3.1+abs(x)*.55-k/8,q=t-floor(t),lug=clamp((.5-abs(q-.5))*9-1.6,0,1)*(abs(x)<.07?.25:1),sh=.32+.68*Math.pow(max(0,cos(th)),.7),n=.8+.4*N(i*1.3,j*1.3+k*31),e=1-Math.pow(abs(x),7)-(half?0:Math.pow(abs(y),9))*.9;const c=(.045+.30*lug)*sh*n*(1-.35*Math.pow(abs(x),4));return[c*1.12+(1-sh)*.03,c*.98,c*.9,clamp(e*4,0,1)*(half?clamp(v*9,0,1)*clamp((1-v)*14+.2,0,1):1)];});
 for(let k=0;k<2;k++)put('bl'+k,160,160,(q,w)=>{q.fillStyle='#7d0606';q.translate(w/2,w/2);for(let i=0;i<70;i++){const a=R(0,6.28),d=Math.pow(random(),1.6)*70,r=(1-d/76)*R(4,20)+1.2;q.globalAlpha=R(.6,.95);q.beginPath();q.ellipse(cos(a)*d,sin(a)*d,r*(1+d/60),r*.7,a,0,7);q.fill();}});
 const sign=(n,w,h,bg,f)=>put(n,w,h,q=>{q.fillStyle=bg;q.fillRect(0,0,w,h);f(q);q.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=4)q.fillRect(0,y,w,1.4);for(let i=0;i<26;i++){q.fillStyle=`rgba(0,0,0,${R(.05,.3)})`;q.fillRect(R(0,w),R(0,h),R(4,60),R(1,5));}q.strokeStyle='#160808';q.lineWidth=8;q.strokeRect(0,0,w,h);});
 const tx=(q,t,x,y,s,col,w)=>{q.fillStyle=col;q.font=`${s}px Anton,Impact,sans-serif`;q.textAlign='center';q.fillText(t,x,y,w);};
 sign('s0',230,320,'#3a0610',q=>{q.strokeStyle='#ff3a4a';q.lineWidth=7;q.beginPath();q.arc(115,130,82,0,7);q.stroke();q.beginPath();for(let i=0;i<=5;i++){const a=PI/2+i*4*PI/5;q[i?'lineTo':'moveTo'](115+cos(a)*80,130+sin(a)*80);}q.stroke();tx(q,'LA LUNA MANDA',115,285,40,'#ff8a80',205);});
 sign('s1',230,320,'#5c0e08',q=>{q.fillStyle='#ffc7a0';q.beginPath();q.ellipse(115,95,88,48,0,0,7);q.fill();q.fillStyle='#5c0e08';q.beginPath();q.arc(115,95,38,0,7);q.fill();q.fillStyle='#ff5a30';q.beginPath();q.arc(115,95,15,0,7);q.fill();tx(q,'TOQUE',115,215,62,'#ffd8c0');tx(q,'DE QUEDA',115,280,54,'#ffd8c0');});
 sign('s2',330,170,'#2a0636',q=>{tx(q,'CARNE FRESCA',165,85,58,'#f58cff',300);tx(q,'ABIERTO TODA LA NOCHE',165,138,30,'#ffd0ff',290);});
 sign('s3',330,170,'#451003',q=>{tx(q,'SECTOR 7',165,90,76,'#ffb04a',300);tx(q,'SIN SALIDA',165,142,38,'#ff7a30');});
 sign('s4',90,330,'#30042c',q=>{'MOTEL'.split('').forEach((l,i)=>tx(q,l,45,62+i*62,56,'#ff5ae0'));});
 sign('p0',330,170,'#4a2503',q=>{tx(q,'PELIGRO',165,88,76,'#ffc24a',300);tx(q,'INFLAMABLE',165,142,42,'#ff7a30',290);});
 sign('p1',330,170,'#4a0616',q=>{tx(q,'GRAN CIRCO',165,86,64,'#ffd27a',300);tx(q,'DEL HORROR',165,144,50,'#ff6a8a',290);});
 sign('p2',330,170,'#1c0a40',q=>{tx(q,'PASEN',165,86,74,'#e08cff',300);tx(q,'SI SE ATREVEN',165,142,42,'#ffd0ff',290);});
 sign('p3',330,170,'#10202e',q=>{tx(q,'BÚNKER 09',165,88,64,'#d8ecff',300);tx(q,'NO DESPERTAR',165,142,40,'#ff5a4a',290);});
 sign('p4',330,170,'#052a24',q=>{tx(q,'MUELLE 13',165,88,66,'#8affd8',300);tx(q,'AGUA CONTAMINADA',165,140,34,'#d8ff6a',290);});
 sign('p5',230,320,'#5a0614',q=>{q.strokeStyle='#ffb8d8';q.lineWidth=15;for(let i=0;i<3;i++){const a=-PI/2+i*2*PI/3;q.beginPath();q.arc(115+cos(a)*40,125+sin(a)*40,38,a+.7,a-.7+2*PI);q.stroke();}q.beginPath();q.lineWidth=9;q.arc(115,125,30,0,7);q.stroke();tx(q,'CUARENTENA',115,280,44,'#ffb8d8',205);});
 sign('p6',330,170,'#23282e',q=>{tx(q,'Z-13',165,104,96,'#d8dde2',300);tx(q,'NO SALIR DEL AUTO',165,150,32,'#ffb04a',290);});
 const rm=(q,x,y,s,c)=>{q.fillStyle=c;for(let i=0;i<3;i++){const a=-PI/2+PI/3+i*2*PI/3;q.beginPath();q.arc(x,y,s,a-PI/6,a+PI/6);q.arc(x,y,s*.3,a+PI/6,a-PI/6,true);q.fill();}q.beginPath();q.arc(x,y,s*.2,0,7);q.fill();};
 const rot=(q,w,h)=>{q.globalCompositeOperation='destination-out';for(let i=0;i<16;i++){const x=i/15*w;q.beginPath();q.moveTo(x-10,h);q.lineTo(x+R(-6,6),h-R(8,64));q.lineTo(x+10,h);q.fill();}q.globalCompositeOperation='source-over';};
 put('rad',150,300,(q,w,h)=>{q.fillStyle='#5a0f0b';q.fillRect(0,0,w,h);q.fillStyle='#d9a514';q.beginPath();q.arc(75,130,58,0,7);q.fill();rm(q,75,130,50,'#120806');for(let i=0;i<40;i++){q.fillStyle=`rgba(0,0,0,${R(.05,.3)})`;q.fillRect(R(0,w),R(0,h),R(2,8),R(10,70));}rot(q,w,h);});
 put('fra',150,300,(q,w,h)=>{['#1d2c5e','#b9b2aa','#8a1a1c'].forEach((c,i)=>{q.fillStyle=c;q.fillRect(i*50,0,50,h);});for(let i=0;i<40;i++){q.fillStyle=`rgba(0,0,0,${R(.05,.35)})`;q.fillRect(R(0,w),R(0,h),R(2,8),R(10,70));}rot(q,w,h);});
 sign('ny1',330,170,'#40061c',q=>{tx(q,'BROADWAY',165,98,72,'#ff5a8a',300);tx(q,'FUNCIÓN CANCELADA',165,145,32,'#ffd0dc',290);});
 sign('ny2',230,320,'#0a1a4a',q=>{tx(q,'HOTEL',115,110,72,'#7ab8ff',200);tx(q,'SIN',115,200,64,'#fff');tx(q,'SALIDA',115,275,64,'#ff6a5a',205);});
 sign('ny3',330,170,'#4a2a02',q=>{tx(q,'TAXI',165,98,92,'#ffd02a',300);tx(q,'AL INFIERNO',165,146,38,'#fff0c0',290);});
 sign('ny4',90,330,'#2c0438',q=>{'NEÓN'.split('').forEach((l,i)=>tx(q,l,45,78+i*72,64,'#e07aff'));});
 sign('c42',330,120,'#15181c',q=>{tx(q,'42 ST',165,88,76,'#ffb040',300);});
 sign('sti',330,170,'#3a0c08',q=>{tx(q,'PROVIDENCIA',165,86,60,'#f3e6d8',300);tx(q,'EVACUADA',165,144,48,'#ff7a50',290);});
 put('cos',430,210,q=>{q.fillStyle='#0d4a34';q.fillRect(0,0,430,210);q.strokeStyle='#d8e4dc';q.lineWidth=6;q.strokeRect(9,9,412,192);q.fillStyle='#e4ece6';q.font='600 46px Oswald,Arial,sans-serif';q.textAlign='left';['Costanera Norte','Providencia','Vitacura'].forEach((t,i)=>q.fillText(t,32,64+i*55,370));q.lineWidth=11;q.beginPath();q.moveTo(330,176);q.lineTo(384,122);q.moveTo(346,120);q.lineTo(386,120);q.lineTo(386,160);q.stroke();for(let i=0;i<50;i++){q.fillStyle=`rgba(20,8,4,${R(.06,.35)})`;q.fillRect(R(0,430),R(0,210),R(3,16),R(6,60));}});
 sign('and',330,170,'#0d4a34',q=>{tx(q,'LOS ANDES',165,86,64,'#e4ece6',300);tx(q,'SIN RETORNO',165,144,40,'#ffc04a',290);});
 for(const e of[1,-1])put(e>0?'chl':'chr',220,96,q=>{q.fillStyle='#b3120d';q.fillRect(0,0,220,96);q.strokeStyle='#ffe9d8';q.lineWidth=5;q.strokeRect(4,4,212,88);q.lineWidth=17;for(let i=0;i<3;i++){const x=50+i*60;q.beginPath();q.moveTo(x+e*16,18);q.lineTo(x-e*16,48);q.lineTo(x+e*16,78);q.stroke();}});
 put('meta',512,64,q=>{for(let x=0;x<32;x++)for(let y=0;y<4;y++){q.fillStyle=(x+y)&1?'#0c0a0a':'#e9e2da';q.fillRect(x*16,y*16,16,16);}q.fillStyle='#a3110b';q.fillRect(166,0,180,64);tx(q,'META',256,52,54,'#fff');});
 put('skull',128,128,q=>{q.fillStyle='#fff';q.beginPath();q.ellipse(64,52,46,44,0,0,7);q.fill();q.fillRect(38,80,52,34);q.globalCompositeOperation='destination-out';q.beginPath();q.ellipse(45,56,13,15,.2,0,7);q.ellipse(83,56,13,15,-.2,0,7);q.fill();q.beginPath();q.moveTo(64,70);q.lineTo(56,86);q.lineTo(72,86);q.fill();for(let i=0;i<4;i++)q.fillRect(45+i*12,94,3,24);});
 put('kit',128,128,q=>{q.fillStyle='#0c1a10';q.strokeStyle='#58ff8a';q.lineWidth=8;q.beginPath();q.arc(64,64,54,0,7);q.fill();q.stroke();q.fillStyle='#58ff8a';q.fillRect(54,30,20,68);q.fillRect(30,54,68,20);});
 put('saw',128,128,q=>{q.translate(64,64);q.fillStyle='#b9b4b0';q.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283;q.lineTo(cos(a)*60,sin(a)*60);q.lineTo(cos(a+.25)*44,sin(a+.25)*44);}q.fill();q.fillStyle='#5a2018';q.beginPath();q.arc(0,0,22,0,7);q.fill();});
 if(GRA)G.setAtlas(c);else{const k=document.createElement("canvas");k.width=k.height=2048;k.getContext("2d").drawImage(c,0,0,2048,2048);G.setAtlas(k);}
}
// sprite orientado a camara
let cam;
function sp(n,x,y,z,w,h,o={}){const i=G.sn;if(i>=1590)return;const u=UV[n],c=o.c||[1,1,1],a=o.roll||0,r=cam.x,cs=cos(a)*w,sn=sin(a)*w,S=G.spr,k=i*20,ux=-sin(a)*h,uy=cos(a)*h;const cy=o.mid?-.5:0,fl=o.flip?-1:1;
 S[k]=x+(r[0]*ux)*cy;S[k+1]=y+uy*cy;S[k+2]=z+(r[2]*ux)*cy;S[k+3]=r[0]*cs*fl;S[k+4]=sn*fl;S[k+5]=r[2]*cs*fl;S[k+6]=r[0]*ux;S[k+7]=uy;S[k+8]=r[2]*ux;S.set(u.slice(0,4),k+9);S[k+13]=c[0];S[k+14]=c[1];S[k+15]=c[2];S[k+16]=o.a??1;S[k+17]=o.add?1:0;S[k+18]=o.fog??1;S[k+19]=o.wob||0;G.sn=i+1;}
function sq(n,p,r,u,o={}){const i=G.sn;if(i>=1590)return;const S=G.spr,k=i*20,c=o.c||[1,1,1];S.set(p,k);S.set(r,k+3);S.set(u,k+6);S.set(UV[n].slice(0,4),k+9);S.set(c,k+13);S[k+16]=o.a??1;S[k+17]=o.add||0;S[k+18]=o.fog??1;S[k+19]=0;G.sn=i+1;}
// ================= ciudad (tramo de LZ metros que se repite sin fin hacia adelante)
const wd=d=>d-LZ*round(d/LZ),near=(z,c)=>c+wd(z-c),mod=z=>((z%LZ)+LZ)%LZ;
const solids=[],posts=[],ramps=[],barrels=[],signs=[],fires=[];
const I=[1,0,0,0,0,1,0,0,0,0,1,0];
let TW=WORLDS[0],wIdx=-1;
const mat=(x,y,z,a,p=0,r=0)=>{const ca=cos(a),sa=sin(a),cp=cos(p),s2=sin(p),cr=cos(r),sr=sin(r);// Ry*Rx*Rz
 return[ca*cr+sa*s2*sr,-ca*sr+sa*s2*cr,sa*cp,x,cp*sr,cp*cr,-s2,y,-sa*cr+ca*s2*sr,sa*sr+ca*s2*cr,ca*cp,z];};
let S;// listas estaticas
const st=(k,m,x,y,z,w,h,l,c,mt,sd)=>G.push(G.M[k][S],m,x,y,z,w,h,l,c,mt,sd);
const BC=[[.13,.10,.11],[.15,.11,.10],[.10,.085,.10],[.17,.12,.105]];
function carModel(m,col,wreck){
 const D=wreck?[.045,.035,.03]:[.09,.085,.085],W=wreck?0:3;
 st('box',m,0,.62,0,1.9,.44,4.5,col,W);st('taper',m,0,1.12,-.3,1.7,.62,2.5,wreck?[.02,.017,.016]:[.03,.022,.024],W);st('box',m,0,1.44,-.42,1.2,.07,1.3,col,W);
 st('box',m,0,.92,1.5,1.5,.18,1.3,col,W);st('box',m,0,1.08,1.45,.5,.24,.7,D,0);st('box',m,0,.5,-2.3,2.05,.2,.22,D,0);st('wedge',mul3(m,PI),0,.5,-2.55,2.2,.62,.6,D,0);
 for(const s of[-1,1]){st('cyl',m,.92*s,.42,-1.4,.42,.88,.88,[.025,.023,.023],0);st('cyl',m,.92*s,.40,1.45,.38,.8,.8,[.025,.023,.023],0);st('cyl',m,1.14*s,.42,-1.4,.05,.45,.45,D,0);
  if(!wreck){st('box',m,.62*s,.72,-2.27,.48,.13,.06,[2.2,.10,.06],2);st('box',m,.64*s,.74,2.26,.36,.14,.06,[2.2,1.7,1.1],2);st('box',m,1.0*s,.72,0,.07,.34,1.5,D,0);
   for(let i=0;i<3;i++)st('cone',mulz(m,-s*PI/2,s*1.18,.74,-.5+i*.5),0,0,0,.13,.4,.13,D,0);st('cone',m,.55*s,1.65,-.4,.12,.36,.12,D,0);}}
}
function mul3(m,a){const c=cos(a),s=sin(a);return[m[0]*c-m[2]*s,m[1],m[0]*s+m[2]*c,m[3],m[4]*c-m[6]*s,m[5],m[4]*s+m[6]*c,m[7],m[8]*c-m[10]*s,m[9],m[8]*s+m[10]*c,m[11]];}
function mulz(m,a,x,y,z){const c=cos(a),s=sin(a);return[m[0]*c+m[1]*s,-m[0]*s+m[1]*c,m[2],m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*c+m[5]*s,-m[4]*s+m[5]*c,m[6],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*c+m[9]*s,-m[8]*s+m[9]*c,m[10],m[8]*x+m[9]*y+m[10]*z+m[11]];}
const vcyl=(x,y,z,d,h,c,mt=0,sd=0)=>st('cyl',mulz(mat(x,0,z,0),PI/2,0,y,0),0,0,0,h,d,d,c,mt,sd);
const bx_=(x,y,z,w,h,l,c,mt=0,sd)=>st('box',I,x,y,z,w,h,l,c,mt,sd??R(0,40));
const addSign=(n,x,y,z,a,w)=>signs.push({n,x,y,z,rx:cos(a)*w,rz:-sin(a)*w,h:w/UV[n][4]});
const post=(n,cx,cz)=>{for(const s of[-1,1]){const x=cx+s*13;bx_(x-3.6,3.5,cz-17.7,.3,7,.3,[.08,.07,.07]);bx_(x+3.6,3.5,cz-17.7,.3,7,.3,[.08,.07,.07]);if(random()<.55)addSign(pick(n),x,4.4,cz-18,PI,8);}};
const lamp=(x,y,z,c=[2.6,1.5,.6])=>bx_(x,y,z,.7,.35,.7,c,2);
function tower(x,z,w,l,h,c=pick(BC)){const sd=R(0,50),B=(X,Y,Z,W,H,L)=>st('box',I,X,Y,Z,W,H,L,c,1,sd);B(x,h/2,z,w,h,l);
 if(h>22){const h2=h*R(1.15,1.5);B(x,h2/2,z,w*.62,h2,l*.62);st('cone',I,x,h2+h*.16,z,w*.55,h*.32,l*.55,[.07,.05,.06],0);if(h2>62)st('box',I,x,h2+h*.32,z,.5,1.2,.5,[2.5,.15,.1],2);}
 for(const i of[-1,1])for(const j of[-1,1]){const H=h*R(.10,.2)+2;st('box',I,x+i*w*.46,h/2+1,z+j*l*.46,1.8,h+2,1.8,c,0,sd);st('cone',I,x+i*w*.46,h+2+H/2,z+j*l*.46,2.1,H,2.1,[.08,.06,.07],0);}
 st('box',I,x,4.15,z,w+.8,.35,l+.8,[.10,.08,.08],0);}
const rock=(x,z,w,h,c)=>{st(random()<.45?'cone':'taper',mat(x,0,z,R(0,6)),0,h/2-.5,0,w,h,w*R(.7,1.1),c,9,R(0,40));};
// cuatro sectores por manzana; out = borde del mapa
const BUILD={
 city(cx,cz,out){for(const a of[-1,1])for(const b of[-1,1])tower(cx+a*8.6,cz+b*8.6,17,17,out?R(24,78):Math.pow(random(),1.8)*42+11);
  if(!out)for(let k=0,so=random()*4|0;k<3;k++){const s=(so+k)%4,big=random()<.6,n=big?pick(['s0','s1','s4']):pick(['s2','s3']),w=n==='s4'?3.2:big?8:11,t=pick([-8.6,8.6]),a=s*PI/2;addSign(n,cx+sin(a)*17.7+cos(a)*t,R(6,11),cz+cos(a)*17.7-sin(a)*t,a,w);}},
 refinery(cx,cz,out){bx_(cx,1.2,cz,34,2.4,34,[.13,.09,.07]);const M_=[.16,.10,.075];
  for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*8.4,z=cz+b*8.4,k=random()+(out?.25:0);
   if(k<.3){const d=R(11,14),h=R(8,13);vcyl(x,h/2+2,z,d,h,M_,0,k*40);for(let i=0;i<3;i++)vcyl(x,3+i*h/3,z,d+.4,.35,[.09,.06,.05]);lamp(x,h+2.4,z);}
   else if(k<.65){const h=R(24,46);for(const i of[-1,1])for(const j of[-1,1])bx_(x+i*4,h/2,z+j*4,.6,h,.6,[.10,.07,.055]);for(let y=5;y<h;y+=6){bx_(x,y,z,8.6,.4,8.6,[.09,.06,.05]);if(random()<.6)lamp(x+4,y+.5,z-4);}vcyl(x,h*.45,z,5,h*.8,M_,0,k*40);vcyl(x+2.5,h*.55,z-1.500,1.4,h*1.05,[.12,.08,.06]);}
   else if(k<.85){const h=R(34,60);vcyl(x,h/2,z,3.4,h,[.14,.09,.07]);vcyl(x,h,z,4.2,1.5,[.08,.05,.04]);flares.push([x,h+.5,z,R(8,12)]);}
   else tower(x,z,15,15,R(12,30),[.15,.10,.08]);}
  for(let k=0;k<3;k++)bx_(cx,5+k*1.1,cz-17,34,.6,.6,[.19,.10,.06]);if(!out)post(TW.sg,cx,cz);},
 park(cx,cz,out){bx_(cx,.4,cz,34,.8,34,[.09,.07,.09]);
  for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*8.6,z=cz+b*8.6,k=random();
   if(out&&k<.4){tower(x,z,16,16,R(16,40),[.11,.085,.13]);continue;}
   if(k<.62){const d=R(12,16),h=R(4,5.5),t=R(6,10);vcyl(x,h/2+.5,z,d,h,[1,1,1],7);st('cone',I,x,h+t/2+.5,z,d+1.6,t,d+1.6,[1,1,1],7);bx_(x,h+t+1.4,z,.2,2.4,.2,[.1,.08,.08]);bx_(x+.7,h+t+2.2,z,1.3,.7,.1,[1.6,.15,.12],2);
     for(let i=0;i<10;i++){const q=i/10*6.283;bx_(x+sin(q)*(d/2+.6),h+.5,z+cos(q)*(d/2+.6),.32,.32,.32,[2.6,1.3,.4],2);}}
   else if(k<.8){const r=10,y=r+3,cl=pick([[2,.4,2.2],[.4,1,2.6],[2.6,.9,.3]]);for(let i=0;i<20;i++){const q=i/20*6.283;bx_(x+cos(q)*r,y+sin(q)*r,z,.55,.55,.55,cl,2);if(i%2===0){st('box',mulz(mat(x,y,z,0),q,0,0,0),r/2,0,0,r,.16,.16,[.2,.12,.22],0);bx_(x+cos(q)*r,y+sin(q)*r-1.3,z,1.6,1.6,1.4,pick([[.4,.06,.06],[.08,.1,.35],[.4,.3,.05]]));}}for(const e of[-1,1])st('box',mulz(mat(x,0,z+e*1.500,0),0,0,0,0),0,y/2,0,.7,y,.4,[.12,.09,.13],0);}
   else{bx_(x,3,z,15,6,15,[.20,.09,.11],8);st('taper',I,x,8,z,16.500,4,16.500,[1,1,1],7);for(let i=0;i<8;i++)bx_(x-7+i*2,6.2,z-7.7,.35,.35,.35,[2.6,1.4,.4],2);}}
  if(!out)post(TW.sg,cx,cz);},
 arctic(cx,cz,out){const W_=[.30,.35,.42];if(out){for(let i=0;i<5;i++)rock(cx+R(-15,15),cz+R(-15,15),R(16,30),R(14,46),[.14,.17,.21]);}
  for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*8.6,z=cz+b*8.6,k=random();
   if(k<.36){const h=R(6,11);st('taper',I,x,h/2,z,20,h,19,[.16,.18,.21],0,k*30);bx_(x,2.4,z-8.8,5,4.8,1.2,[.10,.11,.13]);bx_(x,2.1,z-9.5,3.6,3.8,.3,[1.8,.10,.06],2);lamp(x-3.4,5.4,z-9.4,[2.4,.2,.1]);if(random()<.4){bx_(x,h+4,z,.4,8,.4,[.2,.22,.25]);lamp(x,h+8.2,z,[2.6,.2,.15]);}}
   else if(k<.8){st('cone',mat(x,0,z,R(0,3)),0,1.500,0,20,R(3,7),20,W_,9);for(let i=0;i<5;i++){const px=x+R(-7,7),pz=z+R(-7,7),h=R(6,13);bx_(px,1,pz,.5,2,.5,[.07,.05,.04]);for(let q=0;q<3;q++)st('cone',I,px,1.500+h*(.2+q*.24),pz,h*(.42-q*.1),h*.42,h*(.42-q*.1),[.05,.085,.08],0,q);}}
   else{vcyl(x,4,z,12,8,[.22,.25,.29],0,k*9);st('taper',I,x,9,z,11,3,11,[.18,.2,.24],0);bx_(x+4,12,z,.3,10,.3,[.2,.2,.22]);lamp(x+4,17,z,[2.6,.2,.15]);}}
  if(!out)post(TW.sg,cx,cz);},
 cemetery(cx,cz,out){const G_=[.13,.135,.15],D_=[.045,.045,.055];if(out){for(const a of[-1,1])for(const b of[-1,1])if(random()<.55)tower(cx+a*8.6,cz+b*8.6,14,14,R(14,38),[.10,.10,.13]);else for(let i=0;i<3;i++)tree(cx+a*8+R(-5,5),cz+b*8+R(-5,5),R(8,14));}
  for(const e of[-17,17]){bx_(cx+e,.4,cz,.5,.8,34,G_);bx_(cx,.4,cz+e,34,.8,.5,G_);bx_(cx+e,2.1,cz,.1,.12,34,D_);bx_(cx,2.1,cz+e,34,.12,.1,D_);for(let i=-17;i<=17;i+=out?8.500:2.830){bx_(cx+e,1.500,cz+i,.09,2.1,.09,D_);bx_(cx+i,1.500,cz+e,.09,2.1,.09,D_);}}
  for(const a of[-1,1])for(const b of[-1,1]){const pw=1.3;bx_(cx+a*17,1.8,cz+b*17,pw,3.6,pw,G_);st('cone',I,cx+a*17,4.2,cz+b*17,1.500,1.4,1.500,D_,0);}
  if(out)return;for(let gx=-14;gx<=14;gx+=4)for(let gz=-14;gz<=14;gz+=4.500){const x=cx+gx+R(-.6,.6),z=cz+gz+R(-.6,.6),k=random(),m=mat(x,0,z,PI+R(-.2,.2),R(-.08,.08),R(-.12,.12));
   if(k<.45){const h=R(1.500,2.500);st('box',m,0,h/2,0,1.500,h,.35,G_,0,k*40);st('box',m,0,h+.15,0,1.1,.4,.33,G_,0,k*40);}
   else if(k<.72){const h=R(2,3.4);st('box',m,0,h/2,0,.35,h,.3,G_,0);st('box',m,0,h*.7,0,1.500,.35,.3,G_,0);}
   else if(k<.8)tree(x,z,R(6,10));else if(k<.86){st('box',m,0,.6,0,1.700,1.2,3,G_,0);st('taper',m,0,2.5,0,.9,2.8,.9,G_,0);}else if(k<.89)fires.push([x,.4,z,1.5]);}
  const x=cx+pick([-1,1])*9,z=cz+pick([-1,1])*9;bx_(x,3,z,7,6,8,[.12,.12,.14],0,3);st('cone',mat(x,0,z,PI/6),0,8,0,10,4.5,10,D_,0);bx_(x,2,z-4.1,2.2,4,.2,[1.3,.45,.12],2);st('cone',I,x,11.5,z,.6,3,.6,D_,0);},
 port(cx,cz,out){const C=[[.30,.08,.05],[.05,.17,.20],[.24,.17,.04],[.06,.14,.08],[.12,.12,.13]];if(out){for(let k=0;k<2;k++)if(random()<.5){const x=cx+R(-8,8),z=cz+(k?9:-9);for(const i of[-1,1])for(const j of[-1,1])bx_(x+i*5,12,z+j*4,1,24,1,[.05,.08,.08]);bx_(x,24,z,14,1.500,9,[.06,.09,.09]);bx_(x+(cx<0?9:-9),25.500,z,34,1.2,1.4,[.07,.10,.10]);lamp(x,25.500,z-4.500);lamp(x+5,18,z-4.500);}for(let i=0;i<7;i++)bx_(cx+(cx<0?16:-16),1,cz-15+i*5,.9,3,.9,[.08,.07,.05]);return;}
  bx_(cx,.3,cz,34.400,.6,34.400,[.10,.11,.11]);for(const a of[-1,1])for(let b=-3;b<=3;b++){const x=cx+a*9.5,z=cz+b*4.700,n=random()*4.4|0;for(let y=0;y<n;y++)bx_(x+R(-.3,.3),2.2+y*3.4,z,13.500,3.2,4.200,pick(C),8);}
  if(random()<.6){for(const i of[-1,1])for(const j of[-1,1])bx_(cx+i*15,10,cz+j*4,.9,20,.9,[.13,.08,.04]);bx_(cx,20.500,cz,33,1.4,2,[.15,.09,.04]);bx_(cx+R(-8,8),18.500,cz,3,2.500,3,[.10,.07,.04]);lamp(cx-15,21.700,cz,[2.6,.3,.15]);lamp(cx+15,21.700,cz,[2.6,.3,.15]);}
  for(const a of[-1,1]){bx_(cx+a*16.500,4.500,cz-16.500,.25,9,.25,[.07,.09,.09]);lamp(cx+a*16.500,9,cz-16.500,[2.4,1.6,.6]);}post(TW.sg,cx,cz);},
 canyon(cx,cz,out){const C=[.19,.095,.065];if(out)for(let i=0;i<5;i++)rock(cx+(cx<0?-4:4)+R(-12,12),cz-14+i*7,R(20,30),R(24,60),C);else{for(let i=0;i<9;i++)rock(cx+R(-10,10),cz+R(-10,10),R(9,16),R(5,24),C);for(const a of[-1,1])for(let i=0;i<5;i++)rock(cx+a*13.500,cz-13+i*6.500,R(6,9),R(3,11),C);if(random()<.5){const h=R(12,20);st('taper',I,cx,h/2,cz,16,h,14,C,9,5);bx_(cx,h/2,cz-6.600,3.200,h,1.6,[2.4,.75,.10],2);flares.push([cx,-.6,cz-8.500,5]);}}},
 zone(cx,cz,out){const C=[.15,.16,.175];for(const e of[-1,1]){if(!out||cx*e<0){}bx_(cx+e*16.700,4,cz,1,8,34.400,C);bx_(cx,4,cz+e*16.700,34.400,8,1,C);for(let i=-2;i<=2;i++){bx_(cx+e*17,4.300,cz+i*8.300,.8,8.600,1.100,[.12,.13,.14]);bx_(cx+i*8.300,4.300,cz+e*17,1.100,8.600,.8,[.12,.13,.14]);}bx_(cx+e*16.700,8.700,cz,.12,1.2,34,[.05,.05,.06]);bx_(cx,8.700,cz+e*16.700,34,1.2,.12,[.05,.05,.06]);}
  if(out)for(const b of[-1,1])tower(cx,cz+b*8.6,22,15,R(16,40),[.11,.12,.14]);else{const x=cx+pick([-1,1])*12,z=cz-12;for(const i of[-1,1])for(const j of[-1,1])bx_(x+i*2.4,8,z+j*2.4,.4,16,.4,[.07,.075,.08]);bx_(x,16.200,z,7,.5,7,[.10,.10,.11]);bx_(x,18,z,5.500,3.200,5.500,[.09,.095,.11]);bx_(x,18.300,z-2.800,4,1.2,.2,[2.2,1.4,.6],2);st('cone',mat(x,0,z,PI/6),0,20.800,0,10,2.400,10,[.06,.06,.07],0);
   for(const a of[-1,1]){bx_(cx+a*15.500,8,cz-15.500,.35,16,.35,[.08,.08,.09]);for(let q=0;q<4;q++)bx_(cx+a*15.500-1+(q&1)*2,16+(q>>1)*1.1,cz-15.800,1.500,.8,.4,[2.600,2.700,3],2);}
   bx_(cx,5,cz+4,20,10,14,[.12,.13,.14],1);for(const a of[-1,1])addSign('p5',cx+a*R(7,10),1.6,cz-17.700,PI,4.600);addSign('p6',cx,2.2,cz-17.700,PI,8);for(const a of[-1,1])addSign('p5',cx+a*17.700,1.6,cz+R(-9,9),a*PI/2,4.600);}},
 portal(cx,cz,out){const C=[.17,.05,.062];if(out)for(let i=0;i<5;i++)rock(cx+(cx<0?-3:3)+R(-12,12),cz-14+i*7,R(12,24),R(18,56),C);else{for(const a of[-1,1])for(let i=0;i<5;i++)rock(cx+a*13,cz-13+i*6.500,R(6,9),R(3,14),C);
   for(let i=0;i<7;i++)st('cone',mat(cx+R(-12,12),0,cz+R(-12,12),0,R(-.2,.2),R(-.25,.25)),0,6,0,R(2.500,5),R(12,28),R(2.500,5),C,9,i);
   for(const s of[-1,1]){bx_(cx+s*5,9,cz-10,3,18,3.500,[.15,.055,.065],0,3);st('cone',I,cx+s*5,20,cz-10,3,4,3,C,0);}bx_(cx-2,17,cz-10,9,2.500,3,[.15,.055,.065],0,4);}
  if(random()<.7)st(pick(['cone','taper']),mat(cx+R(-9,9),R(32,50),cz+R(-9,9),R(0,6),PI+R(-.3,.3)),0,0,0,R(6,11),R(8,14),R(6,11),C,9,2);}};
// ---------------- las cinco ciudades
const luces=[],planos=[];
const onion=(x,y,z,d,c,c2)=>{[.62,.9,1,.96,.8,.56,.3,.12].forEach((r,i)=>vcyl(x,y+d*(.07+i*.135),z,d*r,d*.14,i&1&&c2?c2:c));st('cone',I,x,y+d*1.45,z,d*.12,d*.7,d*.12,[1.1,.75,.2],0);};
const flat=(x,z,w,l,h,c,m=10)=>{bx_(x,h/2,z,w,h,l,c,m);bx_(x,h+.3,z,w+.5,.7,l+.5,[c[0]*.7,c[1]*.7,c[2]*.7]);};
const rubble=(x,z,n,c)=>{for(let i=0;i<n;i++)st('box',mat(x+R(-3,3),R(.1,.6),z+R(-3,3),R(0,6),R(-.6,.6),R(-.6,.6)),0,0,0,R(.7,2.6),R(.3,1),R(.7,2.6),c,0,i);};
const column=(x,z,h,d,c,roto)=>{const H=roto?h*R(.3,.75):h;vcyl(x,H/2,z,d,H,c,0,R(0,40));bx_(x,.5,z,d*1.5,1,d*1.5,c);if(!roto){st('taper',mulz(I,PI,x,h+.6,z),0,0,0,d*1.7,1.3,d*1.7,c,0);}};
const bandera=(n,x,y,z,a,w)=>addSign(n,x,y,z,a,w);
Object.assign(BUILD,{
 mos(cx,cz,out){const r=random(),B=[[.20,.19,.185],[.17,.165,.175],[.21,.165,.14]];
  if(!out&&r<.3){const L=[.26,.075,.055];bx_(cx,4.500,cz,34,9,34,L,11);for(const e of[-1,1])for(let i=-8;i<=8;i++){bx_(cx+e*16.700,9.800,cz+i*2.050,.7,1.700,1.100,L);bx_(cx+i*2.050,9.800,cz+e*16.700,1.100,1.700,.7,L);}
   for(const a of[-1,1])for(const b of[-1,1]){st('taper',I,cx+a*14.500,9,cz+b*14.500,7,18,7,L,11,3);bx_(cx+a*14.500,14,cz+b*14.500,5.500,8,5.500,L,11);st('cone',I,cx+a*14.500,22,cz+b*14.500,6,10,6,[.05,.13,.09],0);bx_(cx+a*14.500,27.300,cz+b*14.500,.9,.9,.9,[2.6,.2,.1],2);}
   flat(cx,cz,16,16,14,[.34,.27,.13],1);bandera('rad',cx+(cx<AV?17.500:-17.500),1.500,cz+R(-7,7),cx<AV?PI/2:-PI/2,3.400);return;}
  if(!out&&r<.52){bx_(cx,1,cz,34,2,34,[.2,.2,.21]);flat(cx,cz,17,17,11,[.30,.11,.075],11);const C=[[[.10,.28,.16],[.42,.36,.24]],[[.12,.20,.42],[.40,.40,.42]],[[.42,.09,.06],[.40,.38,.34]],[[.42,.29,.07],[.14,.3,.18]]];
   for(const a of[-1,1])for(const b of[-1,1]){const h=R(13,19),q=pick(C);vcyl(cx+a*10.500,h/2,cz+b*10.500,5.500,h,[.30,.10,.07],0,h);vcyl(cx+a*10.500,h-.5,cz+b*10.500,6.200,.8,[.5,.48,.45]);onion(cx+a*10.500,h,cz+b*10.500,6.600,q[0],q[1]);}
   vcyl(cx,18,cz,7,20,[.32,.11,.075],0,4);st('cone',I,cx,35,cz,7,16,7,[.32,.12,.08],11);onion(cx,41,cz,3,[.45,.31,.08]);return;}
  for(const a of[-1,1])for(const b of[-1,1]){const h=out?R(18,40):R(11,25);flat(cx+a*8.600,cz+b*8.600,16.500,16.500,h,pick(B));if(random()<.3)vcyl(cx+a*8.600+3,h+3,cz+b*8.600,2.200,6,[.12,.11,.11]);}
  if(!out){for(let k=0;k<2;k++)if(random()<.8)bandera('rad',cx+(cx<AV?17.500:-17.500),R(4,7),cz+(k?8:-8)+R(-3,3),cx<AV?PI/2:-PI/2,4);post(TW.sg.length>1?TW.sg:['s3','p0'],cx,cz);}},
 nyc(cx,cz,out){const B=[[.17,.145,.135],[.13,.135,.15],[.19,.12,.095],[.15,.14,.14]];
  for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*8.600,z=cz+b*8.600,c=pick(B),h=out?R(40,95):Math.pow(random(),1.5)*42+16;flat(x,z,17,17,h*.62,c);if(random()<.75){flat(x,z,12.500,12.500,h*.86,c);flat(x,z,7.500,7.500,h,c);if(h>40){st('cone',I,x,h+7,z,2.400,14,2.400,[.10,.10,.11],0);bx_(x,h+14,z,.6,.6,.6,[2.6,.2,.12],2);}}
   else{const y=h*.62;for(const i of[-1,1])for(const j of[-1,1])bx_(x+i*1.300+3,y+1.300,z+j*1.300,.3,2.600,.3,[.08,.07,.06]);vcyl(x+3,y+4.200,z,4,3.400,[.17,.10,.06]);st('cone',I,x+3,y+6.700,z,4.500,1.700,4.500,[.08,.07,.07],0);}}
  if(!out){for(let k=0;k<4;k++){const s=k%4,n=pick(TW.sg),w=n==='ny4'?3.200:n==='ny2'?8:12,t=pick([-8.600,8.600]),a=s*PI/2;addSign(n,cx+sin(a)*17.700+cos(a)*t,R(5.500,12),cz+cos(a)*17.700-sin(a)*t,a,w);}rubble(cx+(cx<AV?15:-15),cz+R(-10,10),0,B[0]);}},
 par(cx,cz,out){const C=[[.30,.265,.225],[.27,.235,.205],[.33,.29,.24]],T_=[.085,.095,.115];
  for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*8.600,z=cz+b*8.600,c=pick(C),h=R(13,17)+(out?R(0,8):0),k=random();bx_(x,h/2,z,17,h,17,c,1);for(const y of[4.200,h*.62,h])bx_(x,y,z,17.700,.35,17.700,[c[0]*.75,c[1]*.75,c[2]*.75]);
   if(k<.78){bx_(x,h+1.900,z,15.500,3.800,15.500,T_,8);bx_(x,h+4,z,13.500,.6,13.500,[.06,.065,.08]);for(let i=0;i<4;i++){bx_(x-5+i*3.400,h+5,z+pick([-5,5]),1.300,2.600,1.700,[.20,.12,.09]);bx_(x-5+i*3.400,h+1.900,z-7.900,1.500,2.300,.5,i&1?[.02,.02,.025]:[1,.45,.13],i&1?0:2);}}else{for(let i=0;i<5;i++)bx_(x+R(-7,7),h+R(0,1.500),z+pick([-7.500,7.500]),R(2,4),R(2,5),1,c,1);fires.push([x,h-.5,z-7,4]);}
   if(!out&&random()<.35){vcyl(x-a*0,h+1,z,5,4,T_);st('cone',I,x,h+8,z,5.500,8,5.500,T_,0);}}
  if(!out){const s=cx<AV?17.400:-17.400,g=cx<AV?PI/2:-PI/2;for(const t of[-9,0,9])bandera('fra',cx+s,6.500,cz+t+R(-1,1),g,2.600);}},
 stg(cx,cz,out){const B=[[.20,.205,.215],[.25,.235,.215],[.17,.19,.21],[.27,.215,.17]];
  for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*8.600,z=cz+b*8.600,h=out?R(16,46):Math.pow(random(),1.4)*30+8,c=pick(B);if(random()<.14&&!out){bx_(cx+a*8.600,.4,z,16,.8,16,[.09,.11,.075]);for(let i=0;i<5;i++)arbol(x+R(-6,6),z+R(-6,6),R(6,10));continue;}
   flat(x,z,16,16,h,c);if(h>26)flat(x,z,9,9,h+5,c);for(let y=6;y<h-2&&random()<.5;y+=3.100)bx_(x,y,z-8.300,13,.25,1.300,[.3,.3,.3]);if(random()<.4)bx_(x+4,h+4,z,.2,8,.2,[.1,.1,.1]);}
  if(!out){const s=cx<AV?1:-1;for(const t of[-13,-4,6,14])if(random()<.6)arbol(cx+s*18.600,cz+t,R(5,8));addSign('sti',cx+s*17.700,5,cz+R(-8,8),s*PI/2,9);if(random()<.5)addSign(pick(['s3','p0']),cx+pick([-8.600,8.600]),6,cz-17.700,PI,9);}},
 cai(cx,cz,out){const C=pick([[.42,.29,.175],[.46,.32,.19],[.38,.26,.16]]),r=random();
  if(out){for(const b of[-1,1]){const h=R(5,13);bx_(cx,h/2,cz+b*8.600,R(14,26),h,14,C,1);}if(r<.35)st('cone',mat(cx,0,cz,PI/4),0,12,0,42,24,42,C,9,2);return;}
  bx_(cx,.5,cz,34.400,1,34.400,C,9);
  if(r<.36){for(let i=-2;i<=2;i++)for(const e of[-1,1]){column(cx+e*13.500,cz+i*7.200,15,3,C,random()<.3);if(Math.abs(i)<2&&random()<.7)bx_(cx+e*13.500,16.700,cz+i*7.200,3.600,1.900,7.300,C,9);}st('taper',I,cx,6,cz,15,12,24,C,9,3);const s=cx<AV?16.500:-16.500;planos.push(['far',cx+s*1.06,1,cz-R(0,6),13]);}
  else if(r<.6){flat(cx,cz,22,22,10,C,1);[1,.97,.88,.72,.5,.25].forEach((q,i)=>vcyl(cx,10.800+i*1.500,cz,17*q,1.550,[.40,.30,.2]));for(const a of[-1,1]){vcyl(cx+a*14,13,cz-13,3,26,C,0,a*7);vcyl(cx+a*14,20,cz-13,4.300,.8,C);vcyl(cx+a*14,26,cz-13,3.900,.8,C);st('cone',I,cx+a*14,30,cz-13,3.200,8,3.200,[.30,.22,.14],0);}}
  else{for(const a of[-1,1])for(const b of[-1,1]){const h=R(4,11),x=cx+a*8.600,z=cz+b*8.600;if(random()<.2){rubble(x,z,8,C);continue;}bx_(x,h/2,z,R(12,16),h,R(12,16),C,1);if(random()<.5)bx_(x+R(-3,3),h+1.600,z,6,3.200,6,C,1);for(let i=0;i<3;i++)bx_(x-5+i*5,h-1,z,.35,.35,17.500,[.12,.07,.04]);}
   const s=cx<AV?17.800:-17.800;st('taper',I,cx+s*.93,9,cz+9,2.200,18,2.200,C,9,1);st('cone',mat(cx+s*.93,0,cz+9,PI/6),0,18.700,0,1.700,1.500,1.700,[.6,.42,.15],0);}
  if(random()<.6){const s=cx<AV?1:-1;for(const e of[-1,1])bx_(cx+s*16.800+0,6,cz-9+e*2.400,.4,12,.4,[.12,.07,.045]);bandera('rad',cx+s*17.300,3.600,cz-9,s*PI/2,4.200);}}});
function arbol(x,z,h){bx_(x,h*.25,z,.35,h*.5,.35,[.09,.06,.04]);for(let i=0;i<3;i++)st('box',mat(x,h*.45,z,i*2.1,0,.6),0,h*.16,0,.13,h*.4,.13,[.08,.055,.04],0);for(let i=0;i<13;i++)st('cone',mat(x+R(-.2,.2)*h,h*R(.5,.95),z+R(-.2,.2)*h,R(0,6),R(-1,1),R(-1,1)),0,0,0,h*.2,h*.13,h*.2,pick([[.065,.075,.03],[.085,.09,.035],[.11,.085,.035]]),9,R(0,30));}
// tunel sobre la avenida central, entre z0 y z1
function tunel(z0,z1,c,o={}){const L=z1-z0,zc=(z0+z1)/2;for(const s of[-1,1]){bx_(AV+s*14.200,3.500,zc,1.600,7,L,c,9);solids.push([AV+s*14.200-.8,z0,AV+s*14.200+.8,z1]);st('box',mat(AV+s*10.900,9,zc,0,0,-s*.72),0,0,0,8,.9,L,c,9,3+s);
  for(let z=z0+4;z<z1;z+=o.p||13){bx_(AV+s*13,3.500,z,.9,7,1.100,o.r||c);st('box',mat(AV+s*10.600,8.700,z,0,0,-s*.72),0,0,0,7.800,.8,1.100,o.r||c,0);const y=o.y||8.300,X=AV+s*(o.x||9.800);bx_(X,y,z+6,o.x?.5:1.500,o.x?.7:.25,o.x?.5:3,o.l,2);luces.push([X-s,y-.6,z+6,o.li||13,...o.lc]);if(o.x)fires.push([X,y-.3,z+6,.8]);}}
 bx_(AV,11.700,zc,17,.9,L,c,9);for(const z of[z0,z1])for(const s of[-1,1]){bx_(AV,14.500,z,30.500,6.500,1.500,o.f||c,9);st('box',mat(AV+s*12.800,10.800,z,0,0,-s*.72),0,0,0,9.500,5,1.500,o.f||c,9);bx_(AV+s*15,6,z,2.600,12,2,o.f||c,9);}if(o.s)addSign(o.s,AV,12.200,z0-1,PI,o.w||12);}
const ARC={
 mos(z){const F=[.085,.08,.085],L=[.26,.075,.055];if(z<PT*3){for(let i=0;i<=NX;i++){const x=i*PT;for(const s of[-1,1]){posts.push([x+s*13,z,1.800]);bx_(x+s*13.200,9,z,5.500,18,8,L,11);bx_(x+s*13.200,18.500,z,6.300,1,8.800,[.5,.5,.52]);st('taper',I,x+s*13.200,22,z,5,6.500,6,L,11,1);st('cone',I,x+s*13.200,30,z,5,11,5,[.05,.14,.10],0);bx_(x+s*13.200,35.800,z,1.100,1.100,1.100,[2.8,.2,.1],2);}bx_(x,14.500,z,22,5,6,L,11);for(let q=-5;q<=5;q++)bx_(x+q*2.050,17.700,z-2.600,1.100,1.500,.8,L);}return;}
  for(const s of[-1,1])for(let i=-10;i<=10;i++){const u=i/10,y=19*(1-u*u)+1.500,zz=z+u*78;st('box',mat(AV+s*12.800,y,zz,0,Math.atan(38*u/78),0),0,0,0,1,1.500,8.200,F,0,1);if(i%2===0){bx_(AV+s*12.800,y/2,zz,.35,y,.35,F);if(y>10)bx_(AV,y,zz,26,.6,.6,F);}}
  for(const s of[-1,1])bx_(AV+s*12.800,1.300,z,.6,.5,156,F);},
 nyc(z){const C=[.20,.165,.14],F=[.06,.055,.06];if(z>PT*3){tunel(PT*4+20,PT*5+44,[.115,.11,.12],{r:[.07,.07,.08],l:[1.500,.7,2.600],lc:[.6,.3,1],s:'c42',w:13});return;}
  for(const s of[-1,1]){posts.push([AV+s*12.400,z,2.400]);bx_(AV+s*12.600,14,z,5,28,7,C,11);bx_(AV+s*6.200,24,z,9,8,6,C,11);st('box',mat(AV+s*7.600,19.500,z,0,0,s*.75),0,0,0,8.500,3,6,C,11);
   for(let k=1;k<=1;k++)for(const e of[-1,1]){for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,Y=t=>5+24*(1-t)*(1-t),y0=Y(a),y1=Y(b),l=Math.hypot(8.500,y0-y1);st('box',mat(AV+s*12.600,(y0+y1)/2,z+e*(a+b)/2*68,0,e*Math.atan((y0-y1)/8.500),0),0,0,0,.55,.55,l+.3,F,0,1);bx_(AV+s*12.600,y1/2,z+e*b*68,.13,y1,.13,F);if(i<6)st('box',mat(AV+s*12.600,(27+3)/2,z+e*(4+i*3.500),0,e*Math.atan(24/(8+i*7)),0),0,0,0,.12,.12,Math.hypot(24,8+i*7),F,0,1);}}}
  bx_(AV,29,z,31,2.200,8,C,11);bx_(AV,31,z,28,1.500,7,C,11);},
 par(z){if(z<PT*3){planos.push(['arc',AV+1.500,-.5,z,72,1]);return;}tunel(PT*4+20,PT*5+44,[.17,.115,.07],{r:[.13,.09,.06],l:[2.600,1.200,.3],lc:[1,.5,.16],x:12.600,y:5.200,li:16});for(let q=PT*4+24;q<PT*5+42;q+=9.500)for(const s of[-1,1])if(s>0||(q/9.500|0)%3)addSign('cal',AV+s*13.250,.1,q,-s*PI/2,5.600);},
 stg(z){const C=[.17,.165,.16];if(z>PT*3){tunel(PT*4+20,PT*5+44,[.14,.13,.12],{r:[.10,.09,.085],l:[2.700,1.500,.55],lc:[1,.6,.25],s:'and',w:9});for(let q=0;q<6;q++)addSign(q&1?'chr':'chl',AV+(q&1?13.300:-13.300),1.200,PT*4+28+q*12,q&1?-PI/2:PI/2,3.600);return;}
  bx_(EX/2,13.500,z+6,EX+PT*2,1.800,11,C);for(const s of[-5,5])bx_(EX/2,15,z+6+s,EX+PT*2,1.300,.4,[.22,.215,.21]);for(let x=PT/4;x<EX;x+=PT/2){bx_(x,6.500,z+6,2.400,13,3,C);posts.push([x,z+6,1.700]);bx_(x,12.300,z+6,3,1.300,12,C);}
  for(let i=0;i<=NX;i++){const x=i*PT;for(const y of[8.500,14])bx_(x,y,z-16,27,.35,.5,[.10,.10,.105]);for(let q=-6;q<=6;q++)st('box',mat(x+q*2.100,11.200,z-16,0,0,q&1?.35:-.35),0,0,0,.18,5.700,.3,[.10,.10,.105],0);for(const s of[-1,1])bx_(x+s*13.300,7,z-16,.7,14.500,.7,[.10,.10,.105]);addSign('cos',x+1.500,8,z-16.700,PI,13);}},
 cai(z){const C=[.44,.31,.185];for(let i=0;i<=NX;i++){const x=i*PT;for(const s of[-1,1]){posts.push([x+s*13,z,2.200]);st('taper',I,x+s*14.200,11,z,11,22,9,C,9,2);bx_(x+s*14,22.300,z,9,1.200,6.500,C);}bx_(x,15,z,18,3.600,6,C,9);bx_(x,17.300,z,19,1,7,C);if(z>PT*3)for(const s of[-1,1])fires.push([x+s*11,1.500,z-6,2.400]);}
  if(z>PT*3)for(const s of[-1,1])for(let q=0;q<5;q++)for(const d of[1])column(AV+s*11.600,z+14+q*9,16,2.600,C,q===3&&s<0),posts.push([AV+s*11.800,z+14+q*9,1.200]);}};
function tree(x,z,h){const m=mat(x,0,z,R(0,6),R(-.1,.1),R(-.1,.1)),c=[.045,.04,.045];st('cone',m,0,h/2,0,.9,h,.9,c,0);for(let i=0;i<5;i++){const q=mulz(m,(i&1?1:-1)*R(.6,1.1),0,h*(.35+i*.1),0);st('cone',i>2?mul3(q,PI/2):q,0,h*.2,0,.3,h*.42,.3,c,0);}}
// arco que cruza la avenida
function arch(z){if(ARC[TW.b])return ARC[TW.b](z);const b=TW.b,L=EX+PT*2;
 if(b==='city'||b==='zone'||b==='refinery'){const c=b==='refinery'?[.13,.085,.065]:[.12,.11,.115];
  if(b==='refinery'){for(let k=0;k<3;k++)st('cyl',I,EX/2,13.500+k*1.700,z+(k-1)*2,L,1.300,1.300,[.17,.10,.07],0,k);bx_(EX/2,12.500,z,L,.4,7,c);}else{bx_(EX/2,15,z,L,1.500,9,c);for(const s of[-4.4,4.4])bx_(EX/2,16.200,z+s,L,1,.3,[.09,.08,.08]);}
  for(let x=PT/4;x<EX;x+=PT/2)for(const s of[-12.6,12.6]){bx_(x,7,z+s,1.700,14.400,1.700,c);posts.push([x,z+s,1.4]);}for(let x=PT/4;x<EX;x+=PT/2)bx_(x,13.200,z,2,1.500,27,c);
  if(b==='zone')for(let i=0;i<=NX;i++)addSign('p6',i*PT,13.300,z-4.800,PI,7);return;}
 if(b==='arctic')return;const c={park:[.22,.08,.12],cemetery:[.11,.11,.135],port:[.17,.10,.045],canyon:[.19,.095,.065],portal:[.16,.05,.062]}[b];
 for(let i=0;i<=NX;i++){const x=i*PT;for(const s of[-1,1]){posts.push([x+s*12.800,z,1.500]);
   if(b==='canyon'){st('taper',I,x+s*13.500,8.500,z,8,18,8,c,9,i);}else bx_(x+s*12.800,7,z,1.900,14,1.900,c);if(b==='cemetery'||b==='portal')st('cone',I,x+s*12.800,16.500,z,2.300,5,2.300,c,0);if(b==='park'){st('cone',I,x+s*12.800,15.800,z,3.200,3.600,3.200,[1,1,1],7);}}
  if(b==='canyon'){st('box',mat(x,16.500,z,.1,0,.05),0,0,0,30,4,7,c,9,i);}else bx_(x,13,z,25,b==='port'?1.400:1.800,1.700,c);
  if(b==='park'){addSign('p1',x,11.200,z-1.200,PI,9);for(let q=-6;q<=6;q++)bx_(x+q*1.9,14.300,z,.4,.4,.4,q&1?[2.6,1.2,.3]:[2.4,.3,1.8],2);}
  if(b==='port'){bx_(x+R(-6,6),11.400,z,2.600,2,2.600,[.08,.08,.07]);lamp(x-6,14,z);lamp(x+6,14,z);}
  if(b==='portal')for(let q=-5;q<=5;q++)st('cone',mulz(I,PI,x+q*2.200,11,z),0,0,0,.9,2.600,.9,c,0);
  if(b==='cemetery'){st('cone',I,x,16,z,5,5,1.700,c,0);bx_(x,14.500,z-1,.3,2.800,.2,[2.2,.35,.25],2);bx_(x,15.100,z-1,1.500,.3,.2,[2.2,.35,.25],2);}}}
const flares=[];
function buildWorld(l){const w=(l-1)%WORLDS.length;if(w===wIdx)return;wIdx=w;TW=WORLDS[w];G.setTheme(TW);S='S';for(const a of[solids,posts,ramps,barrels,signs,fires,flares,luces,planos])a.length=0;for(const k in G.M)G.M[k].S.length=0;
 const rp=TW.b==='arctic'||TW.b==='mos'?[.22,.26,.31]:TW.b==='cai'?[.40,.27,.16]:TW.pa[3]===2?[.17,.075,.06]:[.15,.10,.085];
 for(let i=-1;i<=NX;i++)for(let j=0;j<NZ;j++){const cx=(i+.5)*PT,cz=(j+.5)*PT,out=i<0||i>=NX;
  if(!out&&((i*3+j*5)%7===3)){for(let k=0;k<2;k++)addRamp(cx+(k?8:-8),cz+(k?9:-9)*.4,k*PI,7,13,3.6);for(let k=0;k<4;k++)addBarrel(cx+(k&1?19:-19),cz+(k&2?19:-19));continue;}
  solids.push([cx-17.2,cz-17.2,cx+17.2,cz+17.2]);BUILD[TW.b](cx,cz,out);}
 for(const z of[2*PT,6*PT])arch(z);
 for(let k=0;k<NZ;k++)for(const e of[-LIM-2.6,EX+LIM+2.6])st('box',I,e,.8,k*PT,.8,1.6,22,[1,1,1],5);
 if(TW.b==='port')for(const e of[-LIM-3.500,EX+LIM+3.500])for(let k=0;k<32;k++)bx_(e,.35,k*16+8,1,.7,16.3,[.12,.12,.11]);
 const prop=(x,z)=>{const r=random();if(r<.4){const a=R(0,6.28),up=random()<.25;carModel(mat(x,up?1.5:-.08,z,a,0,up?PI*.97:R(-.05,.05)),TW.b==='zone'?[.07,.085,.06]:pick([[.09,.05,.035],[.06,.05,.045],[.12,.04,.03]]),true);posts.push([x,z,1.9]);if(up||random()<.35)fires.push([x,up?1.1:.9,z,2.6]);}else if(r<.85)addBarrel(x,z);};
 for(let i=0;i<=NX;i++)for(let j=0;j<NZ;j++){prop(i*PT-9.6,j*PT+R(18,30));prop(i*PT+9.6,j*PT+R(34,46));if((j+i)%3===1&&j)addRamp(i*PT+pick([-4,4]),j*PT+32,0,6.5,12,3);}
 for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)prop(i*PT+R(18,46),j*PT+pick([-9.6,9.6]));
 for(const k in G.M)G.upload(k,'st',G.M[k].S);
}
function addRamp(x,z,a,w,l,h){ramps.push({x,z,a,w,l,h});const m=mat(x,0,z,a);st('wedge',m,0,h/2,0,w,h,l,[.15,.10,.085],4);for(const s of[-1,1])for(let i=0;i<3;i++)st('cone',m,s*(w/2),h*(.3+i*.33)+.4,l*(-.2+i*.33),.3,1.1,.3,[.12,.1,.1],0);}
function addBarrel(x,z){barrels.push({x,z,on:true});}
function groundAt(x,z){let h=0,r=null;for(const q of ramps){const dx=x-q.x,dz=wd(z-q.z);if(abs(dx)>9||abs(dz)>9)continue;const lx=dx*cos(q.a)-dz*sin(q.a),lz=dx*sin(q.a)+dz*cos(q.a);if(abs(lx)<q.w/2&&abs(lz)<q.l/2){const y=q.h*(lz/q.l+.5);if(y>h){h=y;r=q;}}}return{h,r};}
// empuja un circulo fuera de edificios; devuelve la normal si hubo choque
function collide(o,r){let hit=null;const oz=floor(o.z/LZ)*LZ;o.z-=oz;
 for(const s of solids){if(s[0]>o.x+r+1||s[2]<o.x-r-1||s[1]>o.z+r+1||s[3]<o.z-r-1)continue;const cx=clamp(o.x,s[0],s[2]),cz=clamp(o.z,s[1],s[3]);let dx=o.x-cx,dz=o.z-cz,d=hypot(dx,dz);if(d<r){if(d<1e-4){const e=[o.x-s[0],s[2]-o.x,o.z-s[1],s[3]-o.z],k=e.indexOf(min(...e));[dx,dz]=[[-1,0],[1,0],[0,-1],[0,1]][k];d=1;o.x+=dx*(e[k]+r);o.z+=dz*(e[k]+r);}else{o.x+=dx/d*(r-d);o.z+=dz/d*(r-d);}hit=[dx/d,dz/d];}}
 if((o.y||0)<2)for(const p of posts){const dx=o.x-p[0],dz=wd(o.z-p[1]),d=hypot(dx,dz),q=r*.8+p[2];if(d<q&&d>0){o.x+=dx/d*(q-d);o.z+=dz/d*(q-d);hit=[dx/d,dz/d];}}
 o.z+=oz;if(o.x<-LIM){o.x=-LIM;hit=[1,0];}if(o.x>EX+LIM){o.x=EX+LIM;hit=[-1,0];}return hit;}
// ================= sonido
let ac,au={},mute=false;
function audio(){if(ac){ac.resume();return;}try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
 const m=au.m=ac.createGain();m.gain.value=mute?0:.55;const cp=ac.createDynamicsCompressor();m.connect(cp);cp.connect(ac.destination);
 const nb=au.nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;
 const f=au.ef=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=400;const g=au.eg=ac.createGain();g.gain.value=0;const ws=ac.createWaveShaper(),cu=new Float32Array(257);for(let i=0;i<257;i++)cu[i]=Math.tanh((i/128-1)*3);ws.curve=cu;
 au.o=[1,.5,1.01].map(k=>{const o=ac.createOscillator();o.type='sawtooth';o.k=k;o.connect(ws);o.start();return o;});ws.connect(f);f.connect(g);g.connect(m);
 const dr=ac.createOscillator(),dg=au.dg=ac.createGain(),df=ac.createBiquadFilter();dr.type='sawtooth';dr.frequency.value=36.7;df.type='lowpass';df.frequency.value=160;dg.gain.value=.12;dr.connect(df);df.connect(dg);dg.connect(m);dr.start();}
function noiz(d,f,v,q=1,ty='lowpass',f2){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=au.nb;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(au.m);s.start(t,random());s.stop(t+d);}
function tone(f,f2,d,v,ty='square'){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(au.m);o.start(t);o.stop(t+d);}
const snd={splat(){noiz(.22,900,.7,2,'lowpass',160);tone(120,45,.15,.4,'sine');},crash(v){noiz(.4,2600,min(.9,v),1,'lowpass',200);noiz(.15,4000,.25*v,6,'bandpass');},boom(){noiz(1.3,1400,1,1,'lowpass',50);tone(90,28,.9,.8,'sine');},gun(){noiz(.08,3000,.35,1,'highpass');tone(240,70,.07,.25);},flame(){noiz(.16,900,.22,1,'bandpass');},shot(){noiz(.7,600,.5,2,'bandpass',2600);},saw(){tone(900,500,.7,.12,'sawtooth');},pick(){tone(440,880,.18,.2,'triangle');setTimeout(()=>tone(660,1320,.25,.2,'triangle'),90);},roar(){tone(95,42,1,.35,'sawtooth');noiz(.9,380,.35,4,'bandpass',140);},skull(){tone(60,400,.5,.3,'sawtooth');}};
// ================= estado
let P,Zs,Ds,Rs,Ts,Ks,parts,decals,bodies,shots,Lt,run=false,paused=false,over=true,view=0,level=1,dif=1,score=0,T=0,tm=0,best=0,shake=0,flash=0,combo=0,comboT=0,cp=0,Z0=0,hz=null,zk,dk,tk,rk,GO,wfx=[],hints=0,bikes;
try{best=+localStorage.getItem('am_best')||0;view=+localStorage.getItem('am_view')||0;}catch(e){}
// avance guardado en este navegador: nivel alcanzado y puntos con que se llego
var sv={l:1,p:0};try{const q=JSON.parse(localStorage.getItem('am_save')||'null');if(q&&q.l>=1)sv={l:min(9,q.l|0),p:+q.p||0};else if(best>=250000)sv={l:2,p:0};}catch(e){}
const save=()=>{try{localStorage.setItem('am_save',JSON.stringify(sv));}catch(e){}};
// ---- vehiculos: v velocidad, ac aceleracion, ar blindaje, g giro; cam = altura y distancia extra; tl luces y ex escapes en fraccion del dibujo
const VEH=[
{k:'car',n:'Ravager V8',rd:{lv:.26,al:.95,x:.365,a:.19},v:41,ac:17,ar:1,g:1.6,w:3.15,cam:[0,0],tl:[[-.31,.41],[.31,.41]],ex:[[-.28,.06],[-.21,.06],[.267,.06],[.343,.06]]},
{k:'mut',n:'Mutilator',rd:{fr:.555,x:.325,a:.2},v:40,ac:22,ar:.95,g:1.65,w:3.1,cam:[.1,.2],tl:[[-.148,.28],[.148,.28]],ex:[[-.29,.80],[.29,.80]],up:1},
{k:'gt',n:'Apocalypse GT',rd:{lv:.12,al:.8,x:.375,a:.2},v:43,ac:18,ar:.85,g:1.7,w:2.75,cam:[0,0],tl:[[-.22,.29],[.22,.29]],ex:[[-.29,.05],[-.225,.05],[.18,.05],[.25,.05]]},
{k:'tru',n:'Wartruck',rd:{lv:.12,fr:.1,x:.35,a:.235,m:1},v:39,ac:14,ar:1.6,g:1.35,w:2.55,cam:[1.0,1.6],tl:[[-.385,.16],[.385,.16]],ex:[[-.36,.96],[.36,.96]],up:1},
{k:'mot',n:'Hellrider',v:42.5,ac:22,ar:.75,g:1.9,w:2.15,cam:[-.1,-.4],tl:[],ex:[[-.24,.11]],bike:1},
{k:'nig',n:'Nightreaver Moto',rd:{fr:.262,x:0,a:.4,m:1},v:45,ac:23,ar:.65,g:1.95,w:.92,cam:[-.1,-.5],tl:[[0,.5]],ex:[[-.24,.38],[.24,.38]],bike:1},
{k:'bus',n:'Demonwagon',rd:{lv:.26,al:.9,x:.33,a:.24},v:39.5,ac:15,ar:2.1,g:1.3,w:2.4,cam:[1.5,2.2],tl:[[-.39,.22],[.39,.22]],ex:[[-.31,.05],[.31,.05]],cost:600000},
{k:'pic',n:'Camioneta',v:40,ac:16,ar:1.2,g:1.5,w:2.7,cam:[0,0],tl:[[-.3,.5],[.2,.42]],ex:[]},
{k:'nre',n:'Nightreaver',rd:{lv:.14,al:.85,x:.39,a:.17},v:44,ac:20,ar:.8,g:1.75,w:3.0,cam:[0,0],tl:[[-.21,.35],[.21,.35]],ex:[[-.09,.2],[.09,.2]]},
{k:'exe',n:'Executioner',rd:{lv:.12,al:.85,x:.38,a:.19},v:41.5,ac:18,ar:1.05,g:1.6,w:2.8,cam:[.2,.2],tl:[[-.27,.24],[.27,.24]],ex:[[-.28,.04],[-.22,.04],[.22,.04],[.28,.04]]},
{k:'blo',n:'Bloodsport 77',rd:{lv:.12,al:.82,x:.375,a:.2},v:42.5,ac:20,ar:.9,g:1.7,w:2.8,cam:[0,0],tl:[[-.26,.28],[.26,.28]],ex:[[-.28,.04],[-.2,.04],[.2,.04],[.28,.04]]},
{k:'iro',n:'Ironbeast',rd:{fr:.45,x:.365,a:.255},v:40,ac:18,ar:1.4,g:1.5,w:3.5,cam:[.7,1.2],tl:[[-.27,.54],[.27,.54]],ex:[[-.12,.30],[.12,.30]]},
{k:'hel',n:'Hellhauler',rd:{fr:.094,x:.348,a:.262,m:1},v:41,ac:16,ar:1.5,g:1.35,w:2.6,cam:[1.1,1.8],tl:[[-.34,.12],[.34,.12]],ex:[[-.42,.98],[.36,.98]],up:1},
{k:'fir',n:'Firetank',rd:{fr:.094,x:.348,a:.262,m:1},v:39.5,ac:14,ar:1.55,g:1.3,w:2.6,cam:[1.3,2],tl:[[-.35,.14],[.35,.14]],ex:[[-.4,.98],[.38,.98]],up:1},
{k:'wal2',n:'Warlord',rd:{fr:.094,x:.348,a:.262,m:1},v:39.5,ac:15,ar:1.6,g:1.3,w:2.6,cam:[1.2,1.9],tl:[[-.35,.13],[.35,.13]],ex:[[-.42,.98],[.36,.98]],up:1},
{k:'doo',n:'Doomrig',rd:{fr:.1,x:.31,a:.228,m:1},v:39,ac:14,ar:1.8,g:1.25,w:2.8,cam:[1.5,2.3],tl:[[-.34,.13],[.34,.13]],ex:[[-.3,.04],[.3,.04]]},
{k:'bru',n:'Brutus MK-II',rd:{fr:.4,x:.382,a:.17,x2:.212},v:38.5,ac:14,ar:2.0,g:1.25,w:4.2,cam:[1.8,3],tl:[[-.15,.29],[.13,.29]],ex:[[-.12,.2],[.12,.2]]}];
const CAT=[['Autos',[0,2,1,8,9,10]],['Camiones',[11,12,13,14,15,16,3]],['Motos',[4,5]],['Especial',[6]]],ORD=CAT.flatMap(c=>c[1]),CI=ORD.length&&[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]; // CI: posicion de la foto segun ORD

const CH=[['La Ciudad Central',1],['Muelles Muertos',6],['Refinería del Infierno',2],['El Cementerio',5],['Zona Z-13',8],['El Portal',9],['Moscú',10],['Nueva York',11],['París',12],['Santiago',13],['El Cairo',14]];
const PIL=['Cráneo','La Viuda','Bulldog','Ceniza','Sierra','Perro Loco','Níquel'];
const UPG=[['m','Motor','Más velocidad y aceleración'],['b','Blindaje','Recibes menos daño'],['t','Turbo','Dura más'],['w','Armas','Recargan antes y pegan más']];
let G_={ch:1,sk:best,ge:200,veh:0,bus:0,up:{m:0,b:0,t:0,w:0}};try{const q=JSON.parse(localStorage.getItem('is_save')||'null');if(q&&q.up)G_={...G_,...q,up:{...G_.up,...q.up}};}catch(e){}
const saveG=()=>{try{localStorage.setItem('is_save',JSON.stringify(G_));}catch(e){}};
let mode='sup',CV=VEH[G_.veh]||VEH[0],chap=1,cdn=0,lapN=1,rank=8,NZM=80,DN=2,s0=0;const LAP=LZ*2,LAPS=3;
const W=[{cd:2.6},{cd:7},{cd:4.5},{cd:5},{cd:20}].map(w=>({...w,t:0}));
// ---- curvas repentinas: cada una suma pendiente S a lo largo de len metros
let CUR=[];const C_=(z,o)=>{let v=0;for(const c of CUR){const t=(z-c.z)/c.len;if(t<=0)continue;const u=min(t,1);// o: 0 posicion, 1 pendiente, 2 curvatura
  if(o===2)v+=t<1?2*c.S/c.len*sin(PI*u)**2:0;else if(o===1)v+=c.S*(u-sin(2*PI*u)/(2*PI));else v+=c.S*c.len*(u*u/2+(cos(2*PI*u)-1)/(4*PI*PI))+(t>1?c.S*(z-c.z-c.len):0);}return v;};
function makeCurves(z,total){CUR=[];let a=z+R(300,380),d=random()<.5?1:-1;while(a<z+total){const len=R(140,200);CUR.push({z:a,len,S:d*R(.55,.85)});d*=random()<.65?-1:1;a+=len+R(280,520);}}
const bendAt=(z,z0)=>C_(z,0)-C_(z0,0)-C_(z0,1)*(z-z0);
// punto en la avenida del jugador (a veces en una paralela), delante de el
const fwd=()=>cos(P.a)>=-.3?1:-1;
function streetPos(a,b,side=.2){for(let k=0;k<30;k++){const l=random()<side?floor(R(0,NX+1)):clamp(round(P.x/PT),0,NX),x=l*PT+R(-8,8),z=P.z+fwd()*R(a,b);if(groundAt(x,z).h>0)continue;return[x,z];}return[P.x,P.z+b*fwd()];}
const CD=()=>chap>6?3.4+(chap-6)*.7:chap;
function start(l,keep,race){mode=race?'race':'sup';level=l;$('hint').textContent=gir&&!TVA?'Inclina el celular para doblar. Desliza hacia abajo para retroceder':'Desliza a los lados para girar y hacia abajo para retroceder';dif=l>9?l-7:l;buildWorld(l);if(!keep){score=0;}s0=score;CV=VEH[G_.veh];const rc=mode==='race';NZM=rc?48:80;if(TVA)NZM=round(NZM*.3);DN=rc?(chap>3?1:0):2+(dif>3)+(dif>7);cdn=rc?3.4:0;lapN=1;rank=5;P={x:PT,z:PT-28,y:0,vy:0,vx:0,vz:0,a:0,ca:0,st:0,far:0,arm:100,tur:100,air:0,roll:0,spd:0,f:0};
 GO={z:TVA?round((200+50*dif)*.03)*10:200+50*dif,d:4+dif,t:dif<4?3:dif<7?4:5,km:3.5+dif*.5};zk=dk=tk=rk=0;tm=rc?0:75;Z0=P.z;cp=rc?Z0+LAP:GATE;P.yaw=0;P.cw=0;makeCurves(Z0,rc?LAP*LAPS+300:GO.km*1000);if(rc)GO.t=0;hz=null;Zs=[];Ds=[];Rs=[];Ts=[];Ks=[];parts=[];decals=[];bodies=[];shots=[];Lt=[];combo=0;W.forEach(w=>w.t=0);barrels.forEach(b=>b.on=true);
 for(let i=0;i<NZM;i++)spawnZ(24,200);for(let i=0;i<DN;i++)spawnD(90,230);if(!rc)for(let i=0;i<3;i++)spawnR();else{const ks=[...ORD,7].filter(k=>k!==G_.veh&&k!==6).sort(()=>random()-.5);for(let i=0;i<7;i++){const row=i<4?2-(i>>1):-1-((i-4)>>1),v=VEH[ks[i]];Rs.push({rc:1,k:ks[i],n:PIL[i],x:AV+(i&1?4:-4)*(i===6?-1:1),z:P.z+row*9,y:0,vy:0,a:0,v:0,vx:0,hp:120+CD()*15,mh:120+CD()*15,bs:35.8+CD()*.42+(i-3)*.7+(v.v-41)*.15,lt:R(1,3),tx:AV+R(-7,7),cd:0,hit:0,tint:pick([[1,1,1],[.8,.95,1.1],[1.1,.85,.7],[.85,1.05,.8]])});}}
 for(let i=0;i<GO.t;i++)Ts.push({x:AV+R(-6,6),z:P.z+GO.km*1000*.8*(i+1)/GO.t+R(-40,40)});for(let i=0;i<8;i++){const p=streetPos(70+i*85,120+i*85,0);Ks.push({x:p[0],z:p[1]});}
 for(const k in K)K[k]=0;tuH=0;bh=0;DE.clear();dedos();au_=PD.key&&PD.on!=='si'&&!CEL.on?1:0;document.activeElement?.blur();sal(0);$('bP').textContent='Pausa';over=false;run=true;paused=false;document.body.classList.add('play');$('menu').style.display='none';hints=6;document.body.classList.toggle('race',rc);$('hO').textContent='';setView(view);card(l);if(!rc)objs();}
function horde(a,b){if(!hz||hz.n<=0||hz.z*fwd()<(P.z+20*fwd())*fwd()){const p=streetPos(a,b);hz={x:p[0],z:p[1],n:R(5,13)|0};}hz.n--;const l=clamp(round(hz.x/PT),0,NX)*PT;return[clamp(hz.x+R(-6,6),l-9,l+9),hz.z+R(-7,7)];}
function spawnZ(a=110,b=215){const[x,z]=horde(a,b);Zs.push({x,z,k:pick(['z1','z2','z2','z3']),s:R(.92,1.1),v:R(2.2,5)*(1+dif*.04),f:random()<.5,t:R(0,9),h:R(0,6)});}
function spawnD(a,b){const[x,z]=streetPos(a,b);Ds.push({x,z,hp:100,t:R(0,9),cd:0,hit:0,kx:0,kz:0});}
function spawnR(){const p=streetPos(60,160,.4),x=p[0],z=P.z+(p[1]-P.z)*(random()<.5?-1:1);Rs.push({x,z,y:0,a:P.a,v:20,hp:100,col:pick([[.32,.22,.03],[.10,.16,.06],[.26,.05,.30],[.30,.28,.26]]),tgt:null,cd:0,hit:0});}
let msgT=0;function say(t){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=1.1;}
function pt(x,y,z,o){if(parts.length<420)parts.push(Object.assign({x,y,z,vx:0,vy:0,vz:0,l:1,s:1,gs:0,n:'dot',c:[1,1,1],a:1,g:0,add:0,rot:0,vr:0,L:0},o,{L:o.l||1}));}
function blood(x,y,z,n=16,vx=0,vz=0){if(TVA)n>>=1;for(let i=0;i<n;i++)pt(x,y,z,{vx:vx*R(.3,1)+R(-5,5),vy:R(1,8),vz:vz*R(.3,1)+R(-5,5),l:R(.4,.9),s:R(.08,.3),c:[.42,.015,.015],g:18});for(let i=0;i<3;i++)pt(x,y,z,{vx:vx*.4+R(-2,2),vy:R(1,3),vz:vz*.4+R(-2,2),l:.45,s:R(1,1.7),gs:2.5,n:'bl'+(i&1),a:.85,rot:R(0,6)});decals.push({n:'bl'+(random()*2|0),x:x+vx*.06,z:z+vz*.06,s:R(2,4.6),r:R(0,6)});if(decals.length>70)decals.shift();}
function boom(x,y,z,r,dmg,own){snd.boom();const d=hypot(x-P.x,z-P.z);shake=max(shake,clamp(1.4-d/40,0,1));Lt.push({x,y:y+2,z,i:260,c:[1,.5,.18],l:.5,L:.5});
 for(let i=0;i<16;i++)pt(x+R(-1,1),y+R(0,1.5),z+R(-1,1),{vx:R(-6,6),vy:R(2,9),vz:R(-6,6),l:R(.35,.8),s:R(2,4),gs:4,n:'f'+(i&3),add:1,a:.5,c:[1,.62,.35],rot:R(0,6),vr:R(-2,2)});for(let i=0;i<8;i++)pt(x,y+1,z,{vx:R(-3,3),vy:R(2,6),vz:R(-3,3),l:R(1,2.2),s:3,gs:3,n:'smoke',c:[.07,.05,.05],a:.75,rot:R(0,6),vr:R(-1,1)});for(let i=0;i<22;i++)pt(x,y+1,z,{vx:R(-15,15),vy:R(3,15),vz:R(-15,15),l:R(.4,1.1),s:R(.08,.2),c:[1,.6,.2],add:1,g:20});
 area(x,z,r,dmg);if(own&&d<r)hurt((1-d/r)*own);
 for(const b of barrels){const d=hypot(b.x-x,wd(b.z-z));if(b.on&&d<r*.8&&d>.1){b.on=false;const bz=near(b.z,z);setTimeout(()=>run&&boom(b.x,0,bz,7,60,8),160);}}}
function area(x,z,r,d){for(const q of[...Zs])if(hypot(q.x-x,q.z-z)<r)killZ(q,(q.x-x)*2,(q.z-z)*2);for(const q of[...Ds])if(hypot(q.x-x,q.z-z)<r+1.5)hitD(q,d);for(const q of[...Rs])if(hypot(q.x-x,q.z-z)<r+1)hitR(q,d);}
function add(p,t){score+=p;if(mode==='sup')tm=min(tm+t,599);}
const CT=['','','Doble','Triple','Masacre','Carnicería','Matanza total'];
function killZ(q,vx,vz,car){const i=Zs.indexOf(q);if(i<0)return;Zs.splice(i,1);zk++;P.arm=min(100,P.arm+.3);combo++;comboT=1.6;add(100*min(combo,8),.07);blood(q.x,1.1,q.z,14,vx,vz);snd.splat();
 bodies.push({x:q.x,y:1,z:q.z,vx:vx*.7+R(-3,3),vy:R(4,8)+hypot(vx,vz)*.12,vz:vz*.7+R(-3,3),r:0,vr:R(-9,9),l:2.2});if(car&&view)splatScreen();if(combo>1&&(combo<6||combo%20===0))say((CT[min(combo,6)]||'')+' ×'+combo);spawnZ();objs();}
function hitD(q,d){q.hp-=d;q.hit=.18;for(let i=0;i<6;i++)pt(q.x+R(-1,1),R(1,4),q.z+R(-1,1),{vx:R(-4,4),vy:R(1,6),vz:R(-4,4),l:.6,s:R(.1,.3),c:[1,.35,.08],add:1,g:14});
 if(q.hp<=0){const i=Ds.indexOf(q);if(i<0)return;Ds.splice(i,1);dk++;add(2500,5);snd.roar();blood(q.x,2.5,q.z,34);say(mode==='race'?'Demonio destruido':'Demonio destruido +5 s');boom(q.x,1,q.z,4,0);if(Ds.length<DN&&(dk+Ds.length<GO.d||Ds.length<1))spawnD(120,240);objs();}}
function hitR(q,d){if(q.net){if(!q.wr){const e=q.bot?d:d*.45;NET.dm[q.net]=rd((NET.dm[q.net]||0)+e,10);q.hp-=e;}}else q.hp-=d;q.hit=.15;for(let i=0;i<8;i++)pt(q.x,1,q.z,{vx:R(-7,7),vy:R(2,7),vz:R(-7,7),l:.5,s:R(.06,.16),c:[1,.7,.3],add:1,g:18});
 if(q.net){q.hp=max(1,q.hp);return;}
 if(q.hp<=0){const i=Rs.indexOf(q);if(i<0)return;Rs.splice(i,1);rk++;add(3000,15);say(q.rc?'¡'+q.n+' eliminado!':'Rival eliminado +15 s');fires.push([q.x,.9,q.z,2.8,18]);bodies.push({car:q,x:q.x,y:.2,z:q.z,vx:sin(q.a)*q.v*.5,vy:8,vz:cos(q.a)*q.v*.5,r:0,vr:R(-4,4),l:14,a:q.a});boom(q.x,.5,q.z,7,40,6);if(!q.rc)spawnR();}}
function hurt(d){if(over||P.wr>0)return;d/=CV.ar*(1+G_.up.b*.15);P.arm-=d;flash=min(1,flash+d*.05);if(P.arm<=0){P.arm=0;boom(P.x,.5,P.z,1,0);if(mode==='race'){P.wr=2.4;say('¡Destruido! Reparando…');return;}end(false,'Tu auto quedó hecho chatarra.');}}
function end(win,t){if(over)return;over=true;const tot=score+(win?round(tm)*50:0);score=tot;if(win&&level<9&&level+1>=sv.l){sv={l:level+1,p:tot};save();}sel=win&&level<=9?min(9,level+1):level;if(tot>best){best=tot;try{localStorage.setItem('am_best',best);}catch(e){}}
 const ge=round(zk/10)+dk*5+rk*5+(win?40+dif*15:0);G_.ge+=ge;G_.sk+=max(0,tot-s0);saveG();
 setTimeout(()=>{if(!over)return;pg=md='sup';showMenu(win?(level>9?WORLDS[level-1].n+' superada':'Nivel '+level+' superado'):'Fin del camino',`${t}\nZombis ${zk} · Demonios ${dk} · Rivales ${rk}\nPuntos ${fmt(tot)} · +${ge} engranajes${win&&level===9?'\n¡Completaste los nueve mundos!':''}`,win);},win?900:1500);}
const PRZ=[300,220,160,110,80,60,40,25];
function endRace(){if(over)return;over=true;if(NET.on){NET.fin=rd(max(.01,tm));NET.res=1;NET.sent=0;}const p=rank,win=p<=3,ge=PRZ[p-1]+rk*15,last=chap,sk=max(0,score-s0)+(9-p)*2500;G_.ge+=ge;G_.sk+=sk;let t='';if(md==='car'){if(win&&chap===G_.ch&&G_.ch<=CH.length){G_.ch++;t=G_.ch>CH.length?'\n¡Completaste la campaña!':'\nCapítulo '+G_.ch+' abierto.';}else if(!win)t='\nLlega entre los 3 primeros para avanzar.';}saveG();snd.pick();say(p===1?'¡Ganaste!':'Llegaste '+p+'º');
 const time=$('hT').textContent;setTimeout(()=>{if(!over)return;if(md==='car'&&win)chap=min(CH.length,last+1);if(NET.on){NET.sent=0;netTick(0);NET.on=false;NET.sig='';pg='mul';if(NET.host){NET.race=null;status();}}showMenu(p+'º lugar',`Tiempo ${time}${t}\nRivales eliminados ${rk} · Zombis ${zk}\n+${ge} engranajes · +${fmt(sk)} calaveras`,win);},NET.on?3200:1900);}
const chk=()=>{if(mode==='sup'&&zk>=GO.z&&dk>=GO.d&&tk>=GO.t)end(true,'Cumpliste todos los objetivos.');};
// ================= armas
const inFront=(q,r,c)=>{const dx=q.x-P.x,dz=q.z-P.z,d=hypot(dx,dz);return d<r&&(dx*sin(P.a)+dz*cos(P.a))/d>c?d:0;};
function target(r,c,big){let b=null,m=1e9;for(const[l,w]of[[Ds,big?.3:1],[Rs,big?.3:1],[Zs,1]])for(const q of l){const d=inFront(q,r,c);if(d&&d*w<m){m=d*w;b=q;}}return b;}
const dmgAny=(q,d)=>{d*=1+G_.up.w*.12;return Ds.includes(q)?hitD(q,d):Rs.includes(q)?hitR(q,d):killZ(q,sin(P.a)*12,cos(P.a)*12);};
function fire(i){const w=W[i];if(!run||paused||over||w.t>0||cdn>0||P.wr>0)return;w.t=w.cd*(1-G_.up.w*.08);if(NET.on)NET.sh=[NET.sh[0]+1,i];const s=sin(P.a),c=cos(P.a);
 if(i===0)wfx.push({k:0,t:1.4,n:0});if(i===1)wfx.push({k:1,t:2.4,n:0});
 if(i===2){snd.shot();shots.push({k:2,x:P.x+s*3,y:P.y+1.3,z:P.z+c*3,a:P.a,v:P.f+42,t:2.6,q:target(110,.75,true)});}
 if(i===3){snd.saw();shots.push({k:3,x:P.x+s*3,y:P.y+.8,z:P.z+c*3,a:P.a,v:P.f+30,t:2.4,hit:new Set()});}
 if(i===4){snd.skull();shake=1;say('¡Calavera!');Lt.push({x:P.x,y:3,z:P.z,i:700,c:[.9,.12,.6],l:.8,L:.8});for(let k=0;k<60;k++){const a=k/60*6.283;pt(P.x,1,P.z,{vx:sin(a)*48,vz:cos(a)*48,vy:R(0,2),l:.6,s:2.4,gs:3,n:'f'+(k&3),c:[1,.35,.9],add:1});}pt(P.x,3,P.z,{vy:14,l:1,s:4,gs:9,n:'skull',c:[1,.25,.35],add:.4});area(P.x,P.z,30,70);chk();}}
function weapons(dt){for(const w of W)w.t=max(0,w.t-dt);const s=sin(P.a),c=cos(P.a);
 for(const f of[...wfx]){f.t-=dt;f.n-=dt;if(f.t<=0||over){wfx.splice(wfx.indexOf(f),1);continue;}
  if(f.n<=0&&f.k===0){f.n=.085;snd.gun();const q=target(75,.90),sx=P.x+s*2.4,sz=P.z+c*2.4,tx=q?q.x:P.x+s*70,tz=q?q.z:P.z+c*70,d=hypot(tx-sx,tz-sz);for(let k=0;k<3;k++)pt(sx+(tx-sx)*k*.1,P.y+1.2,sz+(tz-sz)*k*.1,{vx:(tx-sx)/d*130,vz:(tz-sz)/d*130,l:d/130,s:.35,c:[1,.75,.3],add:1});Lt.push({x:sx,y:1.5,z:sz,i:60,c:[1,.7,.3],l:.05,L:.05});if(q)dmgAny(q,7);}
  if(f.n<=0&&f.k===1){f.n=.04;if(random()<.4)snd.flame();for(let k=0;k<3;k++){const a=P.a+R(-.16,.16);pt(P.x+s*2.6,P.y+1,P.z+c*2.6,{vx:sin(a)*R(24,32)+P.vx,vz:cos(a)*R(24,32)+P.vz,vy:R(-1,2.5),l:R(.4,.65),s:.8,gs:7,a:.6,c:[1,.75,.45],n:'f'+(random()*4|0),add:1,rot:R(0,6),vr:R(-3,3)});}Lt.push({x:P.x+s*8,y:2,z:P.z+c*8,i:120,c:[1,.45,.12],l:.08,L:.08});
   for(const q of[...Zs])if(inFront(q,19,.87))killZ(q,s*5,c*5);for(const q of[...Ds])if(inFront(q,20,.8))hitD(q,2.2);for(const q of[...Rs])if(inFront(q,20,.8))hitR(q,2);}}
 for(const q of[...shots]){q.t-=dt;if(q.k===2){if(q.q&&(q.q.hp>0||Zs.includes(q.q))){const a=atan2(q.q.x-q.x,q.q.z-q.z);q.a+=clamp(wrap(a-q.a),-3.2*dt,3.2*dt);}pt(q.x,q.y,q.z,{l:.7,s:.7,gs:1.8,n:'smoke',c:[.25,.2,.2],a:.5});pt(q.x,q.y,q.z,{l:.15,s:1.3,n:'glow',c:[1,.6,.2],add:1});}
  q.x+=sin(q.a)*q.v*dt;q.z+=cos(q.a)*q.v*dt;let dead=q.t<=0;
  if(q.k===2){for(const l of[Ds,Rs,Zs])for(const e of l)if(hypot(e.x-q.x,e.z-q.z)<(l===Zs?1.3:2.4))dead=true;const mz=mod(q.z);for(const b of solids)if(q.x>b[0]&&q.x<b[2]&&mz>b[1]&&mz<b[3])dead=true;if(dead)boom(q.x,1,q.z,9,75,0);}
  else if(q.k===3){for(const e of[...Zs])if(hypot(e.x-q.x,e.z-q.z)<2.2)killZ(e,sin(q.a)*14,cos(q.a)*14);for(const l of[Ds,Rs])for(const e of[...l])if(!q.hit.has(e)&&hypot(e.x-q.x,e.z-q.z)<3){q.hit.add(e);dmgAny(e,45);}const o={x:q.x,z:q.z,y:0},n=collide(o,.7);if(n){const vx=sin(q.a),vz=cos(q.a),k=vx*n[0]+vz*n[1];if(k<0)q.a=atan2(vx-2*k*n[0],vz-2*k*n[1]);q.x=o.x;q.z=o.z;snd.crash(.2);}}
  if(dead)shots.splice(shots.indexOf(q),1);}}
// ================= entrada
const K={},In={s:0,b:0,r:0,d:0,t:0,id:null,x0:0};
// ---- control remoto, teclado y joystick
// PD: lo que pide el joystick. au: avance fijo del control remoto (arriba lo activa, abajo lo suelta).
const PD={s:0,g:0,r:0,t:0,on:'',b:[],n:0},KC={13:'Enter',23:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',179:'MediaPlayPause'};
let au_=0,tuH=0,rb=0;try{rb=+localStorage.getItem('am_rb')||0;}catch(e){}document.body.classList.toggle('norb',!rb);
const code=e=>e.code&&e.code!=='Unidentified'?(e.code==='NumpadEnter'?'Enter':e.code):KC[e.keyCode]||e.key||'';
const padUI=v=>document.body.classList.toggle('pad',v);
const smart=()=>{for(const i of[0,2,1,3,4])if(W[i].t<=0){fire(i);return;}};
const inMenu=()=>!run||paused;
// mueve el foco al boton mas cercano en la direccion pedida
function nav(dx,dy){const sc=fuera?$('adi'):CEL.ver?$('cel'):run?$('tb'):$('menu'),gar=!run&&pg==='gar';const L=[...sc.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent!==null&&!(gar&&b.closest('#ml,#mm,#vs')));if(!L.length)return;
 const box=b=>{const q=b.getBoundingClientRect(),A=loc({clientX:q.left,clientY:q.top}),B=loc({clientX:q.right,clientY:q.bottom});return[min(A[0],B[0]),min(A[1],B[1]),max(A[0],B[0]),max(A[1],B[1])];};
 const f=document.activeElement;if(!L.includes(f)){foco(run?$('bP'):L.find(b=>b.id==='go')||L.find(b=>b.id==='g2')||L[0]);return;}
 const a=box(f);let best_=null,m=1e9;for(const b of L){if(b===f)continue;const q=box(b);const gap=dx>0?q[0]-a[2]:dx<0?a[0]-q[2]:dy>0?q[1]-a[3]:a[1]-q[3];if(gap<-6)continue;const cx=(q[0]+q[2]-a[0]-a[2])/2,cy=(q[1]+q[3]-a[1]-a[3])/2;const off=dx?max(0,q[1]-a[3],a[1]-q[3]):max(0,q[0]-a[2],a[0]-q[2]);if(dx&&off>4)continue;const d=max(0,gap)+off*3+(dx?abs(cy):abs(cx))*.25;if(d<m){m=d;best_=b;}}
 if(best_)foco(best_);}
function foco(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'});}
// al redibujar el menu se conserva el boton enfocado
const fkey=()=>{const f=document.activeElement;if(!f||!$('menu').contains(f))return null;if(f.id)return'#'+f.id;for(const k in f.dataset)return`${f.closest('#gg')?'#gg':f.closest('#ml')?'#ml':f.closest('#mt')?'#mt':f.closest('#vs')?'#vs':'#rp'} [data-${k}="${f.dataset[k]}"]`;return null;};
function press(){const f=document.activeElement;if(f&&f.tagName==='BUTTON'&&f.offsetParent!==null)f.click();else nav(0,0);}
function back(){if(CEL.ver){celCierra();return;}if(run){if(paused)pause();return;}if(pg==='gar'||pg==='mej'||pg==='opt'){pg=md;$('mr').hidden=true;menu();}foco($('go'));}
addEventListener('keydown',e=>{const c=code(e),ar=/^Arrow/.test(c);if(e.target.tagName==='INPUT'){if(c==='Enter')e.target.blur();return;}if(ar||c==='Enter'||c==='Space'||c==='MediaPlayPause')e.preventDefault();
 if(ar||c==='Enter')padUI(true);
 if(c==='KeyP'||c==='MediaPlayPause'){if(!e.repeat)pause();if(paused)foco($('bP'));return;}
 if(inMenu()){if(ar)nav((c==='ArrowRight')-(c==='ArrowLeft'),(c==='ArrowDown')-(c==='ArrowUp'));else if(c==='Enter'&&!e.repeat){PD.key=1;press();}else if(c==='Escape'||c==='GoBack')back();return;}
 if(!K[c]&&!e.repeat){if(c==='ArrowUp'){if(au_)tuH=1;au_=1;}if(c==='ArrowDown')au_=0;if(c==='Enter')smart();if(c==='Escape'||c==='GoBack'){if(NET.on)$('bS').click();else{pause();foco($('bP'));}}if(/^Digit[1-5]$/.test(c))fire(+c[5]-1);if(c==='KeyC')setView(1-view);}
 K[c]=1;});
addEventListener('keyup',e=>{const c=code(e);K[c]=0;if(c==='ArrowUp')tuH=0;});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){padUI(false);PD.key=0;au_=0;}},true);
// joystick: palanca o cruceta gira; RT/A avanza; LT/B retrocede; RB turbo; X, Y, LB, cruceta arriba y abajo disparan
function pad(dt){celPaso(dt);let g=window.TVP||null;if(!g)try{const L=navigator.getGamepads?navigator.getGamepads():null;if(!L){PD.on='no';return;}for(const q of L)if(q&&q.connected&&q.buttons.length>5){g=q;break;}}catch(e){PD.on='no';return;}
 if(!g){if(PD.on==='si')Object.assign(PD,{s:0,g:0,r:0,t:0,b:[]});PD.on='';return;}PD.on='si';
 const v=i=>g.buttons[i]?g.buttons[i].value||+g.buttons[i].pressed:0,B=i=>v(i)>.35,hit=i=>B(i)&&!PD.b[i];let x=g.axes[0]||0,y=g.axes[1]||0;
 let hx=(B(15)?1:0)-(B(14)?1:0),hy=(B(13)?1:0)-(B(12)?1:0);if(g.mapping!=='standard'&&g.axes.length>7){hx=hx||Math.sign(round(g.axes[6]));hy=hy||Math.sign(round(g.axes[7]));}
 const dead=abs(x)<.14?0:(abs(x)-.14)/.86*Math.sign(x);if(g.buttons.some(b=>b.pressed)||dead||hx||hy)padUI(true);
 if(inMenu()){PD.s=PD.g=PD.r=PD.t=0;const mx=hx||(abs(x)>.55?Math.sign(x):0),my=hy||(abs(y)>.55?Math.sign(y):0);PD.n-=dt;if(mx||my){if(PD.n<=0||!PD.m){nav(abs(mx)&&!(hy)?mx:0,mx&&!hy?0:my);PD.n=PD.m?.16:.38;}PD.m=1;}else{PD.m=0;PD.n=0;}
  if(hit(0)){PD.key=1;press();}if(hit(1))back();if(hit(9)&&run)pause();}
 else{PD.s=hx?hx*.9:Math.sign(dead)*Math.pow(abs(dead),1.4);PD.g=B(7)||B(0);PD.r=B(6)||B(1)||(y>.55&&!PD.g);PD.t=B(5);if(hit(2))fire(0);if(hit(4))fire(1);if(hit(3))fire(2);if(g.mapping==='standard'){if(hit(12))fire(3);if(hit(13))fire(4);}if(hit(8))setView(1-view);if(hit(9)){if(NET.on)$('bS').click();else{pause();foco($('bP'));}}}
 PD.b=g.buttons.map((_,i)=>B(i));}
// ---- celular como control de la TV: llega su estado completo; los botones son contadores para no perder toques
const TVA=/[?&]tv=1/.test(location.search),CEL={s:0,b:0,r:0,t:0,h:-1,on:false,m:null,l:null,v:0,o:0,ver:false};let celC='';try{celC=localStorage.getItem('am_cel')||'';}catch(e){}
function celDato(d){if(d.v!==1||!Array.isArray(d.f)||!Array.isArray(d.n))return;const n=(v,a,b)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):0,L=CEL.l;CEL.l={f:d.f.slice(0,5).map(v=>n(v,0,1e6)),n:d.n.slice(0,9).map(v=>n(v,0,1e6)),o:(Array.isArray(d.o)?d.o:[]).slice(0,8).map(v=>n(v,0,1e6))};CEL.v=performance.now();CEL.s=n(d.s,-1,1);CEL.b=d.b?1:0;CEL.r=d.r?1:0;CEL.t=d.t?1:0;CEL.h=n(d.h,-1,4)|0;celAvance(d.c);if(!L)return;
 CEL.l.f.forEach((v,i)=>{if(v!==L.f[i])fire(i);});const k=i=>CEL.l.n[i]!==undefined&&CEL.l.n[i]!==L.n[i];if([0,1,2,3,4,5].some(k))padUI(true);if(inMenu()){if(k(0))nav(0,-1);if(k(1))nav(0,1);if(k(2))nav(-1,0);if(k(3))nav(1,0);if(k(4)){PD.key=0;press();}if(k(5)&&!k(6))back();}
 if(k(6)&&run){pause();if(paused)foco($('bP'));}if(k(7)&&run)setView(1-view);if(k(8)&&run)$('bS').click();
 CEL.l.o.forEach((v,i)=>{if(L.o[i]===undefined||v===L.o[i]||(OPC[i]==='e'&&run))return;if(!opcion(OPC[i])&&!run&&!CEL.ver)menu();CEL.o=0;});}
// avance que llega desde el celular: se carga una vez por envio y nunca en medio de una carrera
let avId=0,avR=0;function celAvance(c){if(!c||typeof c.t!=='string'||c.t.length>900||!Number.isSafeInteger(c.i)||c.i<1||c.i===avId)return;avId=c.i;if(run)avR=3;else{avR=cargaCodigo(c.t)?1:2;if(avR===1&&!CEL.ver)menu();}CEL.o=0;}
function celEstado(e){CEL.on=e==='si';CEL.l=null;CEL.s=CEL.b=CEL.r=CEL.t=0;CEL.h=-1;if(CEL.on){padUI(true);au_=0;PD.key=0;try{localStorage.setItem('am_cel',celC);}catch(_){}if(CEL.ver)setTimeout(()=>CEL.on&&celCierra(),900);}else if(run&&!paused&&!NET.on&&CEL.ha){pause();foco($('bP'));say('Celular desconectado');}CEL.ha=CEL.on;celPinta();}
const celPinta=()=>{$('cE').textContent=CEL.on?'¡Celular conectado!':'Esperando al celular…';$('cE').classList.toggle('gold',CEL.on);};
function celUne(){if(CEL.m||!window.MANDO)return;if(!/^\d{6}$/.test(celC)){const a=crypto.getRandomValues(new Uint32Array(1))[0];celC=String(100000+a%900000);}CEL.m=MANDO.abre('tv',celC,{dato:celDato,estado:celEstado});}
function celAbre(){celUne();const b=location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'')+'control.html',m=MANDO.qr(b+'#'+celC),c=$('cQ'),z=8;if(m){c.width=c.height=(m.length+8)*z;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';m.forEach((f,i)=>f.forEach((v,j)=>{if(v)g.fillRect((j+4)*z,(i+4)*z,z,z);}));}$('cC').textContent=celC.slice(0,3)+' '+celC.slice(3);$('cU').textContent=b.replace(/^https?:\/\//,'');CEL.ver=true;$('cel').hidden=false;celPinta();foco($('cX'));}
function celCierra(){CEL.ver=false;$('cel').hidden=true;menu();if(document.body.classList.contains('pad'))foco($('go'));}
function celPaso(rt){if(!CEL.on)return;if(performance.now()-CEL.v>1300){CEL.s=CEL.b=CEL.r=CEL.t=0;CEL.h=-1;}if((CEL.o-=rt)>0)return;CEL.o=.2;CEL.m.enviar({v:1,z:zur?1:0,k:[avId,avR,G_.ch],o:[mute?0:1,cal,G.LIG?1:0,view?1:0,zur?1:0,aut?1:0,rb?1:0,gir?1:0],r:run?1:0,m:inMenu()&&!(run&&paused)||over?1:run&&paused?1:0,p:paused?1:0,q:$('bS').classList.contains('seg')?1:0,a:round(P.arm),t:round(P.tur||0),w:W.map(w=>round(w.t/w.cd*100)/100)});}
// botones que manda la app de la TV
window.tvTecla=(c,d,rp)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,repeat:!!rp,bubbles:true,cancelable:true}));
window.tvJoy=(a,b)=>{window.TVP=a?{connected:true,mapping:'standard',axes:a,buttons:b.map(v=>({pressed:v>.35,value:v}))}:null;};
let rot=false,VW=1,VH=1;const loc=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const stg=$('st');stg.addEventListener('pointerdown',e=>{if(!run||(e.target.closest('button')&&!(zur&&e.target.closest('#wp'))))return;const[x,y]=loc(e);if(x>VW*.55||In.id!==null)return;In.id=e.pointerId;In.x0=x;In.y0=y;In.d=0;In.s=0;hints=min(hints,1.5);const s=$('stk');s.style.display='block';s.style.left=x+'px';s.style.top=y+'px';s.firstChild.style.left='50%';});
addEventListener('pointermove',e=>{if(e.pointerId!==In.id)return;const[x,y]=loc(e);let d=(x-In.x0)/52;{const h=y-In.y0;if(h>34&&h>abs(x-In.x0))In.d=1;else if(h<20)In.d=0;if(h>70)In.y0=y-70;if(h<-20)In.y0=y+20;$('stk').classList.toggle('dn',!!In.d);}if(abs(d)>1.15)In.x0=x-Math.sign(d)*52*1.15;d=clamp(d,-1,1);In.s=Math.sign(d)*Math.pow(abs(d),1.25);$('stk').firstChild.style.left=50+d*32+'%';});
const upS=e=>{if(e.pointerId===In.id){In.id=null;In.s=0;In.d=0;$('stk').classList.remove('dn');$('stk').style.display='none';}};addEventListener('pointerup',upS);addEventListener('pointercancel',upS);
for(const[b,k]of[['bR','r']]){const el=$(b),f=v=>e=>{e.preventDefault();In[k]=v;el.classList.toggle('on',!!v);if(v)try{el.setPointerCapture(e.pointerId);}catch(_){}};el.addEventListener('pointerdown',f(1));for(const q of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(q,f(0));}
// pulgar derecho: g indica que ese dedo ya venia acelerando, asi no se corta al pasar a un arma
const DE=new Map(),WB=[];let bh=0,zur=0,aut=0;try{zur=+localStorage.getItem('am_zur')||0;}catch(e){}try{aut=+localStorage.getItem('am_aut')||0;}catch(e){}
const queBoton=(x,y)=>{const q=document.elementFromPoint(x,y)?.closest?.('button');return!q?'':q.id==='bB'?'b':q.id==='bT'?'t':WB.indexOf(q)>=0?WB.indexOf(q):'';};
function dedos(){let b=0,t=0;const v=new Set();for(const q of DE.values()){if(q.g)b=1;if(q.k==='t')t=1;if(typeof q.k==='number')v.add(q.k);}In.b=b;In.t=t;$('bB').classList.toggle('on',!!b);$('bT').classList.toggle('on',!!t);WB.forEach((w,i)=>w.classList.toggle('on',v.has(i)));}
addEventListener('pointerdown',e=>{if(!run||paused)return;const k=queBoton(e.clientX,e.clientY);if(k==='')return;e.preventDefault();DE.set(e.pointerId,{k,g:k==='b'||bh>0||In.b});if(typeof k==='number')fire(k);dedos();});
addEventListener('pointermove',e=>{const q=DE.get(e.pointerId);if(!q||(e.pointerId===In.id&&typeof q.k==='number'))return;const k=queBoton(e.clientX,e.clientY);if(k===q.k)return;q.k=k;if(k==='b')q.g=1;if(typeof k==='number')fire(k);dedos();});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{const q=DE.get(e.pointerId);if(!q)return;DE.delete(e.pointerId);if(q.g&&!In.d&&!In.r)bh=1;dedos();});
// si el dedo sigue sobre el arma, vuelve a disparar apenas recarga
const manten=rt=>{if(CEL.h>=0)fire(CEL.h);bh=max(0,bh-rt);for(const q of DE.values())if(typeof q.k==='number')fire(q.k);};
addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault();});
IMG&&[0,1,2,3,4].forEach(i=>{const b=document.createElement('button');b.setAttribute('aria-label',['Ametralladora','Lanzallamas','Misil','Sierra','Calavera'][i]);b.innerHTML='<img alt=""><i></i>';b.firstChild.src=IMG['w'+i];WB.push(b);$('wp').append(b);W[i].el=b.lastChild;});
function setView(v){view=v;try{localStorage.setItem('am_view',v);}catch(e){}const on=run&&v,b=CV.bike;$('cab').src=IMG[b?'tank':'dash'];$('cab').style.display=$('hnd').style.display=on?'block':'none';document.body.classList.toggle('int',on);$('mir').style.display=on&&!b?'block':'none';bx.clearRect(0,0,bl.width,bl.height);}
// ================= multijugador
// Cada celular publica su estado; nadie manda sobre los demas. El anfitrion mueve los autos sin jugador.
// Lo que llega de otros se trata como dato: numeros acotados y texto escapado.
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const nick=t=>typeof t==='string'?t.replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14):'';
const NET={r:null,st:'',rm:null,host:false,w:1,race:null,on:false,fin:null,dm:{},got:{},sent:0,sh:[0,0],sig:'',res:null};
let nm_='';try{nm_=nick(localStorage.getItem('is_nm')||'');}catch(e){}if(!nm_)nm_='Piloto '+(10+Math.floor(Math.random()*89));
const others=()=>NET.r?NET.r.peers().filter(p=>p.kind==='viewer'&&!p.sameTab&&p.presence&&p.presence.v===1):[],meP=()=>NET.r&&NET.r.peers().find(p=>p.isMe&&p.sameTab);
const inRoom=()=>NET.rm?others().filter(p=>p.presence.rm===NET.rm):[],hostP=()=>inRoom().find(p=>p.presence.h===1);
const send=o=>{if(NET.r)NET.r.presence(o).catch(()=>{});};
const status=()=>send({v:1,nm:nm_,rm:NET.rm,h:NET.host?1:0,w:NET.w,k:sv2,go:NET.host?NET.race:null});
async function netInit(){if(NET.st)return;NET.st='busca';let ns=null;try{ns=await Promise.race([window.SALA?SALA.use():window.claude?.use?window.claude.use('room'):null,new Promise(q=>setTimeout(()=>q(null),20000))]);}catch(e){}
 if(!ns){NET.st='no';if(pg==='mul'&&!run)menu();return;}NET.r=ns;NET.st='si';const er=()=>{NET.st='no';NET.r=null;if(pg==='mul'&&!run)menu();};
 ns.onPeers(netPeers,er);ns.onConnection(()=>{if(pg==='mul'&&!run)menu();},er);status();if(pg==='mul'&&!run)menu();}
function netPeers(){if(NET.rm&&!NET.host&&!NET.on){const h=hostP();
  if(h){NET.lost=0;const w=num(h.presence.w,1,WORLDS.length,1)|0;if(w!==NET.w){NET.w=w;if(md==='mul'&&!run)world();}
   const g=h.presence.go;if(g&&typeof g==='object'&&typeof g.id==='string'&&g.id!==NET.last&&Array.isArray(g.o)&&meP()&&g.o.includes(meP().peer)){NET.last=g.id;netStart(g);return;}}}
 if(pg==='mul'&&!run){const sg=JSON.stringify([NET.rm,NET.w,others().map(p=>[p.peer,p.presence.nm,p.presence.rm,p.presence.h,p.presence.w,p.presence.k,p.presence.go?.id,p.presence.fin])]);if(sg!==NET.sig&&document.activeElement?.id!=='nm'){NET.sig=sg;menu();}}}
function room(id,host){NET.rm=id;NET.host=host;NET.race=null;NET.last=null;NET.res=null;if(host)NET.w=rw;send({p:null,b:null,dm:null,sh:null,fin:null,id:null});status();world();}
function leaveRoom(){NET.rm=null;NET.host=false;NET.race=null;NET.on=false;NET.res=null;send({p:null,b:null,dm:null,sh:null,fin:null,id:null});status();}
function hostGo(){const me=meP();if(!me)return;const o=[me.peer,...inRoom().map(p=>p.peer)].slice(0,8);NET.race={id:Date.now().toString(36)+Math.floor(Math.random()*999),s:Math.floor(Math.random()*1e9),w:NET.w,o};NET.last=NET.race.id;status();netStart(NET.race);}
function netStart(g){const me=meP();if(!me)return;md='mul';pg='mul';NET.on=true;NET.go=g;NET.fin=null;NET.dm={};NET.got={};NET.sh=[0,0];NET.seen={};NET.res=null;score=0;const sd=num(g.s,0,1e9)|0,w=num(g.w,1,WORLDS.length,1)|0;NET.w=w;
 $('mr').hidden=true;wIdx=-1;rng=semilla(sd);buildWorld(w);rng=Math.random;const c0=chap;chap=3;audio();start(w,true,true);chap=c0;Ds=[];DN=0;
 rng=semilla(sd+7);makeCurves(Z0,LAP*LAPS+300);const ks=[...ORD,7].filter(k=>k!==6).map(k=>[random(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);rng=Math.random;
 const put=(q,i)=>{q.x=AV+(i&1?4:-4);q.z=Z0-(i>>1)*9;q.y=0;};Rs=[];const o=g.o.slice(0,8).filter(q=>typeof q==='string'),ps=new Map(others().map(p=>[p.peer,p]));
 o.forEach((id,i)=>{if(id===me.peer){put(P,i);return;}const p=ps.get(id);if(!p)return;const q={rc:1,net:id,k:clamp(num(p.presence.k,0,16)|0,0,16),n:nick(p.presence.nm)||'Jugador',a:0,v:0,vx:0,vy:0,hp:100,mh:100,cd:0,hit:0,tint:[1,1,1],t:0};put(q,i);q.nx=q.x;q.nz=q.z;q.nv=0;q.nu=0;Rs.push(q);});
 for(let i=o.length;i<8;i++){const k=ks[i],v=VEH[k];const q={rc:1,bot:'b'+i,k,n:PIL[i-1],a:0,v:0,vx:0,vy:0,hp:150,mh:150,bs:37+(i-4)*.6+(v.v-41)*.15,lt:R(1,3),tx:AV+R(-7,7),cd:0,hit:0,tint:[1,1,1],t:0};if(!NET.host)q.net=q.bot;put(q,i);q.nx=q.x;q.nz=q.z;q.nv=0;q.nu=0;Rs.push(q);}
 rank=1+Rs.reduce((n,q)=>n+(q.z>P.z),0);NET.sent=0;}
const rd=(x,k=100)=>round(x*k)/k;
// publica mi auto y lee los demas (unas 14 veces por segundo)
function netTick(dt){if(!NET.on||!NET.r)return;const id=NET.go.id;
 for(const p of inRoom()){const q=Rs.find(q=>q.net===p.peer),d=p.presence;if(d.id!==id)continue;
  if(q&&Array.isArray(d.p)&&NET.seen[p.peer]!==d.p){NET.seen[p.peer]=d.p;const a=d.p;q.nx=num(a[0],-20,EX+20,q.nx);q.nz=num(a[1],-200,9000,q.nz);q.ny=num(a[2],0,30);q.na=num(a[3],-99,99);q.nu=num(a[4],-40,40);q.nv=num(a[5],-40,75);q.tu=a[6]&1;const w=a[6]&2;if(w&&!q.wr)boom(q.x,.5,q.z,1,0);q.wr=w;q.hp=num(a[7],0,100,100);q.t=0;}
  if(q&&Array.isArray(d.sh)&&d.sh[0]!==q.sh){if(q.sh!==undefined)netShot(q,num(d.sh[1],0,4)|0);q.sh=d.sh[0];}
  const m=d.dm;if(m&&typeof m==='object'){const k=meP()?.peer,t=num(m[k],0,1e6),l=NET.got[p.peer]||0;if(t>l){NET.got[p.peer]=t;if(t-l<400){hurt(min(45,t-l));shake=max(shake,.5);}}
   if(NET.host)for(const b of[...Rs])if(b.bot){const t=num(m[b.bot],0,1e6),kk=p.peer+b.bot,l=NET.got[kk]||0;if(t>l){NET.got[kk]=t;b.hp-=t-l;b.hit=.15;if(b.hp<=0)wreck(b);}}}
  if(!NET.host&&d.h===1&&Array.isArray(d.b)&&NET.seen.b!==d.b){NET.seen.b=d.b;const al=new Set();for(const a of d.b.slice(0,8)){if(!Array.isArray(a))continue;const b=Rs.find(q=>q.bot==='b'+a[0]);al.add('b'+a[0]);if(!b)continue;b.nx=num(a[1],-20,EX+20,b.nx);b.nz=num(a[2],-200,9000,b.nz);b.ny=num(a[3],0,30);b.nu=num(a[4],-40,40);b.nv=num(a[5],-40,75);b.hp=num(a[6],0,300,150);b.na=atan2(b.nu,max(8,b.nv));b.t=0;}
   for(const b of[...Rs])if(b.bot&&!al.has(b.bot)){if((NET.dm[b.bot]||0)>50){rk++;add(3000,0);say('¡'+b.n+' eliminado!');}wreck(b);}}}
 const here=new Set(inRoom().map(p=>p.peer));for(const q of[...Rs])if(q.net&&!q.bot&&!here.has(q.net)&&(q.gone=(q.gone||0)+dt)>4){Rs.splice(Rs.indexOf(q),1);say(q.n+' se desconectó');}
 if((NET.sent-=dt)>0)return;NET.sent=.07;const o={id,p:[rd(P.x),rd(P.z),rd(P.y),rd(P.a,1000),rd(P.vx,10),rd(P.vz,10),(P.tu?1:0)|(P.wr>0?2:0),round(P.arm)],dm:Object.keys(NET.dm).length?{...NET.dm}:null,sh:NET.sh.slice(),fin:NET.fin};
 if(NET.host)o.b=Rs.filter(q=>q.bot).map(q=>[+q.bot.slice(1),rd(q.x),rd(q.z),rd(q.y),rd(q.vx,10),rd(q.v,10),round(q.hp)]);send(o);}
function wreck(q){const i=Rs.indexOf(q);if(i<0)return;Rs.splice(i,1);fires.push([q.x,.9,q.z,2.8,18]);bodies.push({car:q,x:q.x,y:.2,z:q.z,vx:0,vy:8,vz:q.v*.5,r:0,vr:R(-4,4),l:14,a:q.a});boom(q.x,.5,q.z,1,0);}
// movimiento suave entre dos avisos del otro celular
function netMove(q,dt){q.t+=dt;const h=min(q.t,.6);const px=q.x;q.x+=q.nu*dt;q.z+=q.nv*dt;const k=min(1,dt*9),tx=q.nx+q.nu*h,tz=q.nz+q.nv*h;if(abs(tz-q.z)>25){q.x=tx;q.z=tz;}q.x+=(tx-q.x)*k;q.z+=(tz-q.z)*k;q.y=max(groundAt(q.x,q.z).h,q.y+((q.ny||0)-q.y)*min(1,dt*12));q.a+=wrap((q.na||0)-q.a)*k;q.vx=(q.x-px)/dt;q.vx=clamp(q.vx,-12,12);q.v=q.nv;}
function netShot(q,w){const s=sin(q.a),c=cos(q.a);if(w===4){for(let k=0;k<40;k++){const a=k/40*6.283;pt(q.x,1,q.z,{vx:sin(a)*40,vz:cos(a)*40,l:.6,s:2.2,gs:3,n:'f'+(k&3),c:[1,.35,.9],add:1});}}else for(let k=0;k<(w===1?26:12);k++)pt(q.x+s*2.6,q.y+1.2,q.z+c*2.6,{vx:(s+R(-.15,.15))*(w===1?30:80),vz:(c+R(-.1,.1))*(w===1?30:80)+q.v*.6,vy:R(-.5,1.5),l:R(.3,.7),s:w===1?.9:.4,gs:w===1?6:0,n:w===1?'f'+(k&3):'glow',c:[1,.65,.3],add:1});if(abs(q.z-P.z)<90)[snd.gun,snd.flame,snd.shot,snd.saw,snd.skull][w]();}
const corren=()=>inRoom().some(p=>typeof p.presence.id==='string'&&p.presence.id&&!p.presence.fin);
const refZ=()=>{if(!NET.on)return P.z;let a=P.z,n=1;for(const q of Rs)if(q.net&&!q.bot){a+=q.z;n++;}return a/n;};
const lista=()=>{const L=[{n:nm_+' (tú)',f:NET.fin},...inRoom().filter(p=>NET.go&&p.presence.id===NET.go.id).map(p=>({n:nick(p.presence.nm)||'Jugador',f:num(p.presence.fin,0,9999,0)||null}))];return L.sort((a,b)=>(a.f||1e9)-(b.f||1e9));};
const mmss=t=>floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0').replace('.',',');
function mulPanel(){let h='<h2>Multijugador</h2>';if(!NET.st)netInit();
 if(NET.st==='busca')return h+'<p>Conectando…</p>';if(NET.st==='no'&&window.SALA&&!SALA.conf)return h+'<p>Falta conectar las salas: pon los datos de Supabase en config.js.</p>';if(NET.st==='no')return h+'<p>No se pudo conectar. '+(window.SALA?'Revisa tu internet.':'Abre el juego desde Claude, con tu cuenta iniciada y con internet.')+'</p><button class="up" data-n="retry">Intentar de nuevo</button>';
 const row=(n,k,x)=>`<div class="pl"><span>${esc(n)}</span><em>${VEH[clamp(num(k,0,16)|0,0,16)].n}</em>${x||''}</div>`;
 if(!NET.rm){const R_=others().filter(p=>p.presence.h===1&&typeof p.presence.rm==='string');h+=`<label class="nl">Tu nombre<input id="nm" maxlength="14" autocomplete="off" value="${esc(nm_)}"></label><button class="up hi" data-n="new">Crear sala</button>${window.SALA?'<button class="up" data-n="inv">Invitar amigos<b>Mandar link</b></button>':''}`;
  h+=R_.map(p=>{const n=1+others().filter(q=>q.presence.rm===p.presence.rm&&q!==p).length;return`<button class="up" data-n="join" data-r="${esc(p.presence.rm)}"><span><b>Sala de ${esc(nick(p.presence.nm)||'Jugador')}</b><small>${n} en la sala · ${WORLDS[(num(p.presence.w,1,WORLDS.length,1)|0)-1].n}</small></span><span class="gold">Entrar</span></button>`;}).join('');
  if(!R_.length)h+=`<p>${others().length?others().length+' conectado'+(others().length>1?'s':'')+'. Crea una sala y les aparecerá aquí.':'No hay salas abiertas. Crea una y aparecerá sola en los otros celulares que tengan el juego abierto.'}</p>`;return h;}
 const I_=inRoom();h+=`<div class="ps">${row(nm_+' (tú)',sv2,NET.host?'<b>Anfitrión</b>':'')}${I_.map(p=>row(nick(p.presence.nm)||'Jugador',p.presence.k,p.presence.h===1?'<b>Anfitrión</b>':'')).join('')}</div>`;
 if(NET.res&&NET.go)h+='<p class="gold">Última carrera</p>'+lista().map((q,i)=>`<div class="pl"><span>${i+1}. ${esc(q.n)}</span><em>${q.f?mmss(q.f):'corriendo'}</em></div>`).join('');
 h+=NET.host?`<button class="up" data-n="w">Mundo<b>${WORLDS[NET.w-1].n} ›</b></button>`:`<p>${hostP()?'Mundo: '+WORLDS[NET.w-1].n+'. Parte cuando el anfitrión aprieta Iniciar.':'El anfitrión salió. Entra a otra sala o crea una.'}</p>`;
 return h+'<button class="up" data-n="leave">Salir de la sala</button><p>Los puestos vacíos los llenan autos del juego hasta completar 8.</p>';}
// nombres sobre los autos de los otros jugadores
const TAG=[];function tags(){let i=0;if(NET.on&&run){const V=cam.VP;for(const q of Rs){if(!q.net||q.bot)continue;const x=q.x+bendAt(q.z,cam.pos[2]),y=q.y+VEH[q.k].w/UV[VEH[q.k].k][4]+.9,z=q.z,w=V[3]*x+V[7]*y+V[11]*z+V[15];if(w<2||w>170)continue;const X=(V[0]*x+V[4]*y+V[8]*z+V[12])/w,Y=(V[1]*x+V[5]*y+V[9]*z+V[13])/w;if(abs(X)>1||abs(Y)>1)continue;const e=TAG[i]||(TAG[i]=$('tg').appendChild(document.createElement('b')));i++;e.hidden=false;e.textContent=q.n;e.style.transform=`translate(-50%,-100%) translate(${(X*.5+.5)*VW}px,${(.5-Y*.5)*VH}px)`;}}for(;i<TAG.length;i++)TAG[i].hidden=true;}
// ================= avance: se copia como codigo para llevarlo a otro celular o link
const codigo=()=>'ISR1.'+btoa(JSON.stringify({g:G_,s:sv,b:best}));
function cargaCodigo(t){try{t=t.trim();if(!t.startsWith('ISR1.'))return false;const q=JSON.parse(atob(t.slice(5))),n=(v,b)=>num(v,0,b)|0,g=q.g,u=g.up;G_={ch:max(1,n(g.ch,CH.length+1)),sk:round(num(g.sk,0,1e9)),ge:n(g.ge,1e7),veh:n(g.veh,16),bus:g.bus?1:0,up:{m:n(u.m,5),b:n(u.b,5),t:n(u.t,5),w:n(u.w,5)}};if(G_.veh===7||(G_.veh===6&&!G_.bus))G_.veh=0;sv={l:max(1,n(q.s.l,9)),p:round(num(q.s.p,0,1e9))};best=round(num(q.b,0,1e9));sv2=G_.veh;chap=min(G_.ch,CH.length);sel=sv.l;saveG();save();try{localStorage.setItem('am_best',best);}catch(e){}return true;}catch(e){return false;}}
// ================= menu principal
const IC={cel:'M6 1h12v22H6zm2 3v14h8V4zm3 15.500h2v2h-2z',exit:'M3 2h11v4h-3V5H6v14h5v-1h3v4H3zm12 5l6 5-6 5v-3.500H8v-3h7z',flag:'M3 2h2v20H3zM6 3h5v4H6zm5 4h5v4h-5zm5-4h5v4h-5zM6 11h5v4H6zm10 0h5v4h-5z',people:'M8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm9 1a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zM1 21v-3c0-3 3-5 7-5s7 2 7 5v3zm16 0v-3c0-2-.7-3.500-2-4.600 4-.8 8 .9 8 4.600v3z',clock:'M10 1h4v2h-1v2a8.500 8.500 0 1 1-2 0V3h-1zm1 7v6h5v-2h-3V8z',skull:'M12 1C6 1 2 5 2 11c0 3 1 5 4 6v5h3v-3h2v3h2v-3h2v3h3v-5c3-1 4-3 4-6 0-6-4-10-10-10zM8 9a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zm8 0a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',gear:'M10 1h4l.6 3 2 .9 2.700-1.700 2.700 2.800-1.700 2.700.8 2 3 .6v4l-3 .6-.8 2 1.700 2.700-2.800 2.700-2.700-1.700-2 .8-.5 3h-4l-.6-3-2-.8-2.700 1.700-2.700-2.800 1.700-2.700-.9-2-3-.6v-4l3-.6.9-2L2 5.900l2.800-2.700 2.700 1.700 2-.9zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',lock:'M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10zm3 0h6V7a3 3 0 0 0-6 0z',ok:'M3 3h18v18H3zm4 9l4 5 7-10-2-1.500-5 7-2-2.500z',play:'M6 3l14 9-14 9z',car:'M3 13l3-6h10l3 5 3 1v5h-2a2.500 2.500 0 0 1-5 0H9a2.500 2.500 0 0 1-5 0H2v-5zm5-4l-1.500 4H11V9zm5 0v4h4l-2-4z'};
const ico=n=>`<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${IC[n]}"/></svg>`;
let sel=1,pg='car',md='car',rw=1,sv2=G_.veh; // pg: panel visible, md: modo de juego
const LEFT=[['car','Modo carrera','flag'],['rap','Carrera rápida','clock'],['sup','Supervivencia','skull'],['mul','Multijugador','people'],['opt','Opciones','gear'],['sal','Salir','exit']],TABS=[['car','Carrera','flag'],['gar','Garage','car'],['mej','Mejoras','gear']];
const cost=u=>100+G_.up[u]*120,owned=i=>!VEH[i].cost||G_.bus;
if(TVA&&window.MANDO)LEFT.splice(4,0,['ctl','Usar celular','cel']);
function world(){buildWorld(md==='car'?CH[chap-1][1]:md==='rap'?rw:md==='mul'?NET.w:sel);}
// foto de cada vehiculo dentro de la lamina de 4x4
const FOTO=[0,2,1,8,9,10,11,12,13,14,15,16,3,4,5,6],pos_=i=>{const k=FOTO.indexOf(i);return`${k%4/3*100}% ${(k/4|0)/3*100}%`;};
function menu(){const fk=fkey(),race=['car','rap','sup','mul'].includes(pg);if(race)md=pg;
 $('menu').classList.toggle('gar',pg==='gar');$('ml').innerHTML=LEFT.map(q=>`<button data-p="${q[0]}" class="${pg===q[0]?'on':''}">${ico(q[2])}${q[1]}</button>`).join('');
 $('mt').innerHTML=TABS.map(q=>`<button data-p="${q[0]==='car'?md:q[0]}" class="${(q[0]==='car'?race:pg===q[0])?'on':''}">${ico(q[2])}<span>${q[1]}</span></button>`).join('');
 $('mc').innerHTML=`<span>${ico('skull')}${fmt(G_.sk)}</span><span class="gold">${ico('gear')}${fmt(G_.ge)}</span>`;
 let h='';const v=VEH[sv2],tb=(f,lk,a,b)=>`<div class="lv">${WORLDS.slice(a,b).map((w,k)=>{const i=a+k,c=i>8,L=lk&&!c&&i>=sv.l;return`<button data-w="${i+1}" class="${i+1===f?'on':''}${L?' lk':''}" aria-label="${w.n}${L?' (bloqueado)':''}" style="background-image:url(${c?IMG.lv2:IMG.lv});${c?`background-size:500% 100%;background-position:${(i-9)*25}% 0`:`background-position:${i%3*50}% ${(i/3|0)*50}%`}">${c?'':`<b>${i+1}</b>`}${L?ico('lock'):''}</button>`;}).join('')}</div>`,tl=(f,lk)=>`<h3>Ciudades</h3>${tb(f,lk,9,14)}<h3>Mundos</h3>${tb(f,lk,0,9)}<p>${WORLDS[f-1].n}. ${WORLDS[f-1].s}.</p>`;
 if(pg==='car'){const pc=round((G_.ch-1)/CH.length*100);h=`<h2>Modo carrera</h2><div class="pr"><i style="width:${pc}%"></i></div><small class="pc">Campaña ${pc}%</small>`+CH.map((c,i)=>`<button class="cp ${i+1===chap?'on':''}${i>=G_.ch?' lk':''}" data-c="${i+1}">${ico(i>=G_.ch?'lock':i+1<G_.ch?'ok':'play')}Cap. ${i+1} - ${c[0]}</button>`).join('');}
 if(pg==='rap')h='<h2>Carrera rápida</h2>'+tl(rw,0);if(pg==='sup')h='<h2>Supervivencia</h2>'+tl(sel,1);
 if(pg==='gar'){const b=(n,x)=>`<div class="st"><span>${n}</span><div><i style="width:${clamp(x,.08,1)*100}%"></i></div></div>`;h=`<h2>${v.n}</h2>`+b('Velocidad',(v.v-35)/10)+b('Aceleración',(v.ac-11)/12)+b('Blindaje',v.ar/2.1)+b('Giro',(v.g-1.1)/.85)+(owned(sv2)?'<button id="g2">Correr</button>':`<button class="buy" data-b="1" ${G_.sk<v.cost?'disabled':''}>Comprar: ${fmt(v.cost)} calaveras</button>${G_.sk<v.cost?`<p>Te faltan ${fmt(v.cost-G_.sk)}. Las ganas jugando.</p>`:''}`);}
 if(pg==='mul')h=mulPanel();
 if(pg==='mej')h='<h2>Mejoras</h2>'+UPG.map(u=>{const l=G_.up[u[0]],c=cost(u[0]);return`<button class="up" data-u="${u[0]}" ${l>=5||G_.ge<c?'disabled':''}><span><b>${u[1]}</b><em>${[0,1,2,3,4].map(i=>`<i class="${i<l?'f':''}"></i>`).join('')}</em></span><span class="gold">${l>=5?'Máximo':c+' '+ico('gear')}</span></button>`;}).join('');
 if(pg==='opt')h=`<h2>Opciones</h2><button class="up" data-o="s">Sonido<b>${mute?'No':'Sí'}</b></button><button class="up" data-o="q">Calidad de imagen<b>${CAL[cal][0]}</b></button><button class="up" data-o="e">Efectos<b>${G.LIG?'Ligeros':'Completos'}</b></button><button class="up" data-o="v">Vista al empezar<b>${view?'Cabina':'Exterior'}</b></button><button class="up" data-o="z">Armas<b>${zur?'Izquierda':'Derecha'}</b></button>${window.MANDO?'<button class="up" data-o="c">Usar celular como control<b>Abrir</b></button>':''}<button class="up" data-o="g">Doblar inclinando el celular<b>${gir?'Sí':'No'}</b></button><button class="up" data-o="a">Avanzar solo<b>${aut?'Sí':'No'}</b></button><button class="up" data-o="r">Botón ATRÁS<b>${rb?'Sí':'No'}</b></button><button class="up" data-o="cp">Mi avance<b>Copiar código</b></button><label class="nl"><input id="cod" placeholder="Pega aquí un código" autocomplete="off"><button data-o="cl">Cargar</button></label><button class="up" data-o="j">Joystick<b>${PD.on==='si'?'Conectado':PD.on==='no'?'No permitido aquí':'Aprieta un botón'}</b></button><p><b>Táctil</b>: a la izquierda, desliza a los lados para girar y hacia abajo para retroceder. A la derecha, mantén AVANZAR y desliza el pulgar a un arma o al turbo.</p><p><b>Celular en la TV</b>: con Usar celular escaneas un código y juegas con tu teléfono.</p><p><b>Control remoto</b>: ▲ avanza solo, ▼ frena y retrocede, ◀ ▶ giran, OK dispara. ▲ mantenido es turbo.</p><p><b>Joystick</b>: palanca gira, RT o A avanza, palanca atrás, LT o B retrocede, RB turbo, X Y LB y cruceta disparan, Start pausa.</p>`;
 $('rp').innerHTML=h;const vb=i=>{const k=ORD.indexOf(i);return`<button data-v="${i}" class="${i===sv2?'on':''}"><i style="background-image:url(${IMG.cards2});background-position:${pos_(i)}"></i>${owned(i)?'':ico('lock')}<b>${VEH[i].n}</b></button>`;};
 const vs=$('vs'),gg=$('gg'),l0=vs.scrollLeft,t0=gg.scrollTop;vs.innerHTML=ORD.map(vb).join('');vs.scrollLeft=l0;gg.hidden=pg!=='gar';gg.innerHTML=pg==='gar'?CAT.map(c=>`<h3>${c[0]} <small>${c[1].filter(owned).length}/${c[1].length}</small></h3><div>${c[1].map(vb).join('')}</div>`).join(''):'';gg.scrollTop=t0;
 CV=VEH[sv2];$('go').textContent=!owned(sv2)?'Vehículo bloqueado':md==='car'?'Correr capítulo '+chap:md==='rap'?'Correr':md==='mul'?(!NET.rm?'Crear sala':NET.host?(corren()?'Aún están corriendo':'Iniciar carrera'):'Esperando al anfitrión'):sel>9?'Jugar en '+WORLDS[sel-1].n:'Jugar nivel '+sel;$('go').disabled=!owned(sv2)||(md==='mul'&&((NET.rm&&(!NET.host||corren()))||NET.st!=='si'));if(fk){const b=document.querySelector(fk);if(b&&b!==document.activeElement)b.focus({preventScroll:true});}}
function showMenu(t,x,win){run=false;paused=false;document.body.classList.remove('play');setView(view);$('menu').style.display='grid';$('mT').textContent=t||'';$('mX').textContent=x||'';$('mr').hidden=!t&&!x;P={x:AV,z:PT-28,y:0,a:0,ca:0,vx:0,vz:0,spd:0,roll:0,arm:100,st:0,f:0};CUR=[];world();menu();if(document.body.classList.contains('pad'))foco($('go'));if(ac)au.eg.gain.value=0;}
$('menu').addEventListener('input',e=>{if(e.target.id==='nm'){nm_=nick(e.target.value)||nm_;try{localStorage.setItem('is_nm',nm_);}catch(_){}status();}});
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='vol')return;const d=b.dataset;if(b.id==='cX'){celCierra();return;}if(d.p==='ctl'){celAbre();return;}if(d.p==='sal'){salirJuego();return;}
 if((b.id==='go'||b.id==='g2')&&md==='mul'){audio();full();if(b.id==='g2'&&!NET.host){pg='mul';menu();return;}if(!NET.rm)room('s'+Date.now().toString(36)+Math.floor(Math.random()*1e4),true);else if(NET.host){hostGo();return;}pg='mul';menu();return;}
 if(b.id==='go'||b.id==='g2'){audio();full();$('mr').hidden=true;if(md==='sup'){score=sel===sv.l?sv.p:0;start(sel,true);}else{score=0;if(md==='rap')chap=min(6,G_.ch);start(md==='car'?CH[chap-1][1]:rw,true,true);}return;}
 const note=(t,x)=>{$('mr').hidden=false;$('mT').textContent=t;$('mX').textContent=x;};$('mr').hidden=true;
 if(d.n==='inv'){const u=location.origin+location.pathname+'#multi',x='Corre conmigo en Infierno sobre Ruedas';if(navigator.share)navigator.share({title:'Infierno sobre Ruedas',text:x,url:u}).catch(()=>{});else navigator.clipboard?.writeText(u).then(()=>note('Link copiado',u),()=>note('Tu link',u));return;}
 if(d.n){audio();if(d.n==='retry'){NET.st='';}if(d.n==='new')room('s'+Date.now().toString(36)+Math.floor(Math.random()*1e4),true);if(d.n==='join')room(d.r,false);if(d.n==='leave')leaveRoom();if(d.n==='w'){NET.w=NET.w%WORLDS.length+1;rw=NET.w;status();world();}NET.sig='';menu();if(d.n==='join')netPeers();return;}
 if(d.p){if(d.p!=='mul'&&NET.rm&&['car','rap','sup'].includes(d.p))leaveRoom();pg=d.p;if(pg==='car')chap=min(chap,min(G_.ch,CH.length));world();}
 if(d.c){if(+d.c>G_.ch){note('Bloqueado',`Llega entre los 3 primeros en el capítulo ${d.c-1}.`);return;}chap=+d.c;world();}
 if(d.w){if(pg==='sup'){if(+d.w>sv.l&&+d.w<10){note('Bloqueado',`Pasa el nivel ${d.w-1} de Supervivencia.`);return;}sel=+d.w;}else rw=+d.w;world();}
 if(d.v){sv2=+d.v;if(owned(sv2)){G_.veh=sv2;saveG();if(NET.rm)status();}else pg='gar';}
 if(d.b&&G_.sk>=VEH[sv2].cost){G_.sk-=VEH[sv2].cost;G_.bus=1;G_.veh=sv2;saveG();}
 if(d.u&&G_.up[d.u]<5&&G_.ge>=cost(d.u)){G_.ge-=cost(d.u);G_.up[d.u]++;saveG();}
 if(d.o==='cp'){const t=codigo();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note('Código copiado','Pégalo en Opciones del otro lugar.'),()=>{const c=$('cod');c.value=t;c.select();note('Copia el código','Está en el cuadro de Opciones.');});return;}
 if(d.o==='cl'){if(!$('cod').value.trim()&&navigator.clipboard&&navigator.clipboard.readText&&!TVA){navigator.clipboard.readText().then(t=>{$('cod').value=t.trim()||'-';$('rp').querySelector('[data-o=cl]').click();},()=>note('Falta el código','Pégalo en el cuadro y toca Cargar.'));return;}const ok=cargaCodigo($('cod').value);if(ok)menu();note(ok?'Avance cargado':'Código no válido',ok?'Capítulo '+min(G_.ch,CH.length)+', nivel '+sv.l+' de Supervivencia.':'Copia el código completo e intenta de nuevo.');return;}
 if(d.o==='c'){celAbre();return;}if(opcion(d.o))return;menu();});
// una opcion se cambia igual desde el menu o desde el celular que hace de control
const OPC=['s','q','e','v','z','a','r','g'];
// inclinar el celular para doblar: en la TV solo se avisa al control, el sensor esta en el celular
let gir=0;const GI=window.GIRO||{s:0,pon(){},pide(){}};GI.rot=()=>rot;GI.falla=()=>{gir=0;GI.pon(0);try{localStorage.setItem('am_gir',0);}catch(e){}$('mr').hidden=false;$('mT').textContent='Sin sensor';$('mX').textContent='Este aparato no avisa cuando lo inclinas. Sigue doblando con el dedo.';if(!run)menu();};try{gir=+localStorage.getItem('am_gir')||0;}catch(e){}if(!TVA)GI.pon(gir);
function opcion(o){const g=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};if(o==='s')$('bM').click();if(o==='q')calSig();if(o==='v')setView(1-view);if(o==='g'){gir=gir?0:1;g('am_gir',gir);if(!TVA)GI.pon(gir);}if(o==='z'){zur=zur?0:1;g('am_zur',zur);layout();}if(o==='a'){aut=aut?0:1;g('am_aut',aut);}if(o==='r'){rb=rb?0:1;g('am_rb',rb);document.body.classList.toggle('norb',!rb);}
 if(o==='e'){g('am_lig',G.LIG?0:1);location.reload();return true;}return false;}
let ESC=-1;const escena=()=>ESC>=0?ESC:mode==='race'?clamp(lapN-1,0,2):floor(max(0,P&&P.far||0)/500)%3;
let cT=0;function card(l){const w=WORLDS[(l-1)%WORLDS.length];$('cd').innerHTML=`<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${w.ic}"/></svg><div><b>${mode==='race'&&md==='car'?CH[chap-1][0]:w.n}</b><span>${mode==='race'?(md==='car'?'Capítulo '+chap+' · ':'')+(NET.on?'Multijugador · ':'')+'3 vueltas · 8 corredores':(l>9?'':'Nivel '+l+' · ')+w.s}</span></div>`;$('cd').style.opacity=1;cT=3.6;}
// salir del juego: deja la sala, suelta la pantalla completa e intenta cerrar la ventana
let fuera=false;function salirJuego(){fuera=true;if(NET.rm)leaveRoom();if(ac)ac.suspend();try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}$('adi').hidden=false;foco($('vol'));setTimeout(()=>{try{window.TV?window.TV.salir():window.close();}catch(e){}},250);}
$('vol').onclick=()=>{fuera=false;$('adi').hidden=true;if(ac)ac.resume();menu();};
function pause(){if(over||!run)return;if(NET.on){say('Aquí no hay pausa');return;}paused=!paused;$('bP').textContent=paused?'Seguir':'Pausa';if(paused)say('Pausa');msgT=paused?1e9:.3;if(ac)paused?ac.suspend():ac.resume();}
$('bV').onclick=()=>setView(1-view);$('bP').onclick=pause;$('bM').onclick=()=>{mute=!mute;if(au.m)au.m.gain.value=mute?0:.55;$('bM').textContent=mute?'Sin sonido':'Sonido';};
// en plena carrera hay que tocar Salir dos veces
let slT=0;const sal=v=>{clearTimeout(slT);const b=$('bS');b.classList.toggle('seg',!!v);b.textContent=v?'¿Seguro?':'Salir';if(v)slT=setTimeout(()=>sal(0),3000);};
$('bS').onclick=()=>{if(!paused&&!over&&!$('bS').classList.contains('seg')){sal(1);return;}sal(0);if(NET.on){NET.on=false;leaveRoom();pg='mul';}over=true;paused=false;msgT=0;$('bP').textContent='Pausa';if(ac)ac.resume();showMenu();};document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!paused&&!NET.on)pause();});
function full(){GI.pide();try{const p=document.documentElement.requestFullscreen?.();p?.then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{});}catch(e){}}
// ================= simulacion
function step(dt){
 T+=dt;if(cdn>0){const a=Math.ceil(cdn);cdn-=dt;if(Math.ceil(cdn)!==a||a===4){if(cdn<=0){say('¡Ya!');tone(880,880,.5,.25);}else if(Math.ceil(cdn)<=3&&Math.ceil(cdn)!==a){say(String(Math.ceil(cdn)));tone(440,440,.18,.2);}}return;}
 if(P.wr>0&&(P.wr-=dt)<=0){P.arm=70;say('¡Sigue!');}
 if(!over&&mode==='race')tm+=dt;else if(!over){tm-=dt;if(tm<=0){tm=0;end(false,'Se acabó el tiempo. Atropella y destruye para ganar segundos.');}}
 comboT-=dt;if(comboT<0)combo=0;
 const kS=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),s=clamp(In.s+kS*.85+PD.s+CEL.s+(TVA?0:GI.s),-1,1),ok=!over&&!(P.wr>0),rv=ok&&(In.r||In.d||PD.r||CEL.r||K.ArrowDown||K.KeyS),br=!over&&!rv&&(K.Space||P.wr>0),tu=ok&&!br&&!rv&&(In.t||PD.t||CEL.t||tuH||K.ShiftLeft||K.ShiftRight)&&P.tur>1,go=ok&&!rv&&!br&&(In.b||CEL.b||bh>0||aut||PD.g||au_||K.KeyW||tu);
 P.st+=(s-P.st)*min(1,dt*9);const g=groundAt(P.x,P.z),air=P.y>g.h+.15;let sa=sin(P.a),ca=cos(P.a);let f=P.vx*sa+P.vz*ca,l=P.vx*-ca+P.vz*sa;
 if(!air){const mu=1+G_.up.m*.022,mx=(tu?CV.v+15:CV.v)*mu,ac=CV.ac*(1+G_.up.m*.05);if(over)f*=exp(-dt*1.2);else if(rv)f=f>0?f-55*dt:max(-28,f-22*dt);else if(!go&&!br)f*=exp(-dt*.35);else if(br)f=f>0?max(0,f-38*dt):min(0,f+38*dt);else f+=f<0?40*dt:f<mx?(tu?ac+13:ac)*(1-f/mx*.75)*dt:-(f-mx)*1.5*dt;
  P.a-=P.st*CV.g*clamp(f/11,-1,1)*(1-.5*clamp(f/57,0,1))*(br&&f>8?1.35:1)*dt;if(abs(s)<.08&&abs(f)>5){const t=round(P.a/(PI/2))*PI/2,e=wrap(t-P.a);if(abs(e)<.7)P.a+=e*min(1,dt*2.2);}const gr=br&&abs(P.st)>.4&&f>10?2:6.5;l*=exp(-dt*gr);if(abs(l)>4.5&&f>8&&random()<.7){for(const q of[-1,1])pt(P.x-sa*1.6-ca*q,.2,P.z-ca*1.6+sa*q,{vy:1,l:.8,s:.9,gs:3,n:'smoke',c:[.3,.2,.2],a:.28});}}
 P.tur=clamp(P.tur+(tu?-26*(1-G_.up.t*.09):7+G_.up.t)*dt,0,100);P.tu=tu;sa=sin(P.a);ca=cos(P.a);
 const oa=[f,l];P.vx=sa*f-ca*l;P.vz=ca*f+sa*l;P.f=f;
 const px=P.x,pz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;const g2=groundAt(P.x,P.z);
 if(g2.h>P.y+1.1){P.x=px;P.z=pz;crash(abs(f));P.vx*=-.35;P.vz*=-.35;}
 else{if(!air&&g2.h>0){const vy=(g2.h-P.y)/dt;P.vy=clamp(vy,-10,15);P.y=g2.h;}else{P.vy-=26*dt;P.y+=P.vy*dt;if(P.y<=g2.h){if(P.vy<-7){shake=max(shake,.5);snd.crash(.35);if(P.at>.9)
   {add(500,3);say('Gran salto +3 s');}}P.y=g2.h;P.vy=0;P.at=0;}else P.at=(P.at||0)+dt;}}
 const n=collide(P,1.5);if(n){const k=P.vx*n[0]+P.vz*n[1];if(k<0){P.vx-=n[0]*k*1.12;P.vz-=n[1]*k*1.12;crash(-k);}}
 {const k=C_(P.z,2),f=P.vz;if(!air&&abs(f)>8&&abs(P.x-AV)<14)P.x-=k*f*abs(f)*.25*dt;P.yaw=(P.yaw+k*f*dt)*exp(-.55*dt);P.lean=k*f*1.6;const c=CUR.find(q=>q.z>P.z&&q.z-P.z<95);if(c&&P.cw!==c.z&&f>10){P.cw=c.z;say(c.S>0?'‹‹ ¡Curva!':'¡Curva! ››');}}
 P.spd=hypot(P.vx,P.vz);P.ca+=wrap(P.a-P.ca)*min(1,dt*7);P.roll+=(P.st*clamp(P.spd/25,0,1)-P.roll)*min(1,dt*6);
 const lp=(o)=>{const dx=o.x-P.x,dz=o.z-P.z;return[dx*-ca+dz*sa,dx*sa+dz*ca];};
 // en carrera, vuelve solo a la pista si queda trabado o fuera de la avenida
 if(mode==='race'&&!over&&!(P.wr>0)){P.out=P.spd<4||abs(P.x-AV)>15?(P.out||0)+dt:0;if(P.out>3){P.out=0;P.x=AV;P.a=P.ca=0;P.vx=0;P.vz=12;P.y=groundAt(AV,P.z).h;say('¡De vuelta a la pista!');}}
 // aviso si el auto queda trabado
 P.stk=!over&&P.spd<3&&go?(P.stk||0)+dt:0;if(P.stk>1.1){P.stk=-2;say(document.body.classList.contains('pad')?'Atrás para salir':'Desliza hacia abajo para salir');}
 // zombis
 for(const z of[...Zs]){z.t+=dt;const dx=P.x-z.x,dz=P.z-z.z,d=hypot(dx,dz);if(-dz*fwd()<-28||d>250){const p=horde(110,215);z.x=p[0];z.z=p[1];continue;}
  const h=d<48?atan2(dx,dz):z.h+sin(z.t*.3);z.x+=sin(h)*z.v*(d<48?1:.4)*dt;z.z+=cos(h)*z.v*(d<48?1:.4)*dt;if(d<60)collide(z,.5);
  if(P.y<1.6){const[a,b]=lp(z);if(abs(a)<1.55&&abs(b)<2.9){if(P.spd>6){killZ(z,P.vx,P.vz,b>0);P.vx*=.994;P.vz*=.994;shake=max(shake,.22);}else{hurt(1.4*dt);z.x-=dx/d*dt*z.v;z.z-=dz/d*dt*z.v;}}}}
 // demonios
 for(const q of[...Ds]){q.t+=dt;q.cd-=dt;q.hit-=dt;const dx=P.x-q.x,dz=P.z-q.z,d=hypot(dx,dz);if(-dz*fwd()<-45||d>290){const p=streetPos(140,240,0);q.x=p[0];q.z=p[1];continue;}const v=d<75?6.5+dif*.25:1.5,h=d<75?atan2(dx,dz):q.t*.2;q.x+=(sin(h)*v+q.kx)*dt;q.z+=(cos(h)*v+q.kz)*dt;q.kx*=exp(-3*dt);q.kz*=exp(-3*dt);collide(q,1.6);
  if(d<60&&d>12&&q.cd<0&&!over){q.cd=R(2.2,3.6);snd.roar();const a=atan2(dx+P.vx*.6,dz+P.vz*.6);shots.push({k:9,x:q.x,y:3,z:q.z,a,v:30,t:2.4});}
  if(d<3.4&&P.y<3){if(P.spd>9){hitD(q,P.spd*2.2);q.kx=P.vx*1.1;q.kz=P.vz*1.1;P.vx*=.7;P.vz*=.7;hurt(4);snd.crash(.8);shake=.9;q.x+=q.kx*.08;q.z+=q.kz*.08;}else if(q.cd<1.4){q.cd=2;hurt(6);shake=.8;snd.crash(.6);P.vx-=dx/d*-9;P.vz-=dz/d*-9;}}}
 for(const s of[...shots])if(s.k===9){pt(s.x,s.y,s.z,{l:.35,s:1.5,gs:-2,n:'f'+(random()*4|0),add:1,rot:R(0,6)});if(hypot(s.x-P.x,s.z-P.z)<2.3&&P.y<4){s.t=0;hurt(6);shake=.7;snd.crash(.5);for(let i=0;i<8;i++)pt(s.x,1.5,s.z,{vx:R(-6,6),vy:R(0,6),vz:R(-6,6),l:.5,s:1.6,n:'f'+(i&3),add:1});}s.y=max(1.2,s.y-dt*1.4);}
 // rivales
 for(const q of[...Rs]){q.cd-=dt;q.hit-=dt;const dx=P.x-q.x,dz=P.z-q.z,d=hypot(dx,dz);if(q.net)netMove(q,dt);else if(q.rc)raceAI(q,dt);else{if(d>270){const p=streetPos(70,150,.3);q.x=p[0];q.z=P.z+(p[1]-P.z)*(random()<.6?-1:1);q.a=P.a;q.v=25;q.tgt=null;continue;}let tx=P.x,tz=P.z;const same=(abs(P.x-q.x)<15&&abs(q.x-round(q.x/PT)*PT)<11)||(abs(P.z-q.z)<15&&abs(q.z-round(q.z/PT)*PT)<11)||d<20;
  if(!same){if(!q.tgt||hypot(q.tgt[0]*PT-q.x,q.tgt[1]*PT-q.z)<9){const i=clamp(round(q.x/PT),0,NX),j=round(q.z/PT);let b=1e9;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,c=j+v;if(a<0||a>NX)continue;const e=hypot(a*PT-P.x,c*PT-P.z)+R(0,25);if(e<b){b=e;q.tgt=[a,c];}}}tx=q.tgt[0]*PT;tz=q.tgt[1]*PT;}else q.tgt=null;const ah=-dz*fwd();if(same&&ah>9){tx=clamp(P.x,q.x-3,q.x+3);tz=q.z+20*fwd();}
  const da=wrap(atan2(tx-q.x,tz-q.z)-q.a);q.a+=clamp(da,-1.9*dt,1.9*dt)*clamp(q.v/8,0,1);const vm=abs(da)>1?14:ah>9?24+dif*.7:min(46,max(27,P.spd+6));q.v+=clamp(vm-q.v,-25*dt,13*dt);if(q.back>0){q.back-=dt;q.v=-8;q.a+=1.4*dt;}
  q.x+=sin(q.a)*q.v*dt;q.z+=cos(q.a)*q.v*dt;const c=collide(q,1.5);if(c&&q.v>0&&sin(q.a)*c[0]+cos(q.a)*c[1]<-.5){q.v*=.3;q.back=.9;}}
  for(const o of Rs)if(o!==q){const a=q.x-o.x,b=q.z-o.z,e=hypot(a,b);const m=q.rc?2.9:4;if(e<m&&e>0){q.x+=a/e*(m-e)*.5;q.z+=b/e*(m-e)*(q.rc?.1:.5);}}
  if(d<(q.rc?3.1:3.7)&&P.y<1.6&&q.y<1.6){const nx=dx/d,nz=dz/d,rv=(P.vx-sin(q.a)*q.v)*nx+(P.vz-cos(q.a)*q.v)*nz;{const m=(q.rc?3.1:3.7)-d;P.x+=nx*m;P.z+=nz*m;}if(rv<-3&&q.cd<0){q.cd=.5;const pw=-(P.vx*nx+P.vz*nz),rw=sin(q.a)*q.v*nx+cos(q.a)*q.v*nz;hitR(q,max(4,pw*1.7));hurt(clamp(rw*(.2+dif*.015),1,8));{const k=min(-rv*.28,9);P.vx+=nx*k;P.vz+=nz*k;}q.x-=nx*.8;q.z-=nz*.8;q.v*=.35;snd.crash(1);shake=.8;for(let i=0;i<14;i++)pt(P.x-nx*2,1,P.z-nz*2,{vx:R(-9,9),vy:R(2,8),vz:R(-9,9),l:.6,s:R(.06,.16),c:[1,.7,.3],add:1,g:18});}}}
 // objetos
 for(const b of barrels){const e=wd(b.z-P.z);if(!b.on){if(abs(e)>225)b.on=true;}else if(P.y<1.5&&hypot(b.x-P.x,e)<2.3&&P.spd>4){b.on=false;boom(b.x,.3,P.z+e,8,60,5);add(150,0);}}
 for(const t of[...Ts])if(hypot(t.x-P.x,t.z-P.z)<3.4){Ts.splice(Ts.indexOf(t),1);tk++;add(2000,10);snd.pick();say('Tótem recogido +10 s');for(let i=0;i<20;i++)pt(t.x,2,t.z,{vx:R(-6,6),vy:R(0,9),vz:R(-6,6),l:.9,s:.4,n:'glow',c:[.8,.2,1],add:1});objs();}
 for(const t of Ks)if(hypot(t.x-P.x,t.z-P.z)<4){P.arm=min(100,P.arm+40);P.tur=100;snd.pick();say('Energía +40');const p=streetPos(600,680,0);t.x=p[0];t.z=p[1];}
 for(const t of Ts)if((t.z-P.z)*fwd()<-50&&fwd()>0){t.z=P.z+R(250,420);t.x=AV+R(-6,6);}for(const t of Ks)if(t.z<P.z-40){const p=streetPos(590,680,0);t.x=p[0];t.z=p[1];}
 P.far=max(P.far,P.z-Z0);if(mode==='race'){if(!over){rank=1+Rs.reduce((n,q)=>n+(q.z>P.z),0);if(P.z>cp){cp+=LAP;lapN++;if(lapN>LAPS)endRace();else{say(lapN===LAPS?'¡Última vuelta!':'Vuelta '+lapN+' de '+LAPS);if(TW.es&&lapN<=LAPS)setTimeout(()=>run&&say(TW.es[lapN-1].n),1700);snd.pick();P.tur=100;}}else if(!Rs.length){rank=1;endRace();}}}else if(P.z>cp){cp+=GATE;add(500,5);snd.pick();say(fmt(P.far)+' metros +5 s');if(ac===undefined){}}if(mode==='sup'&&P.far>=GO.km*1000)end(true,'Llegaste al final del recorrido.');
 weapons(dt);chk();
 if(tu&&random()<.9){}if(P.arm<35&&random()<.4)pt(P.x+sa*1.4,P.y+1.2,P.z+ca*1.4,{vy:2.5,l:1.1,s:.8,gs:2,n:'smoke',c:[.06,.05,.05],a:.6});}
// pilotos de la carrera: buscan carril, esquivan barriles y no se escapan demasiado
function raceAI(q,dt){const rel=q.z-refZ(),ts=q.bs*(rel>120?.84:rel>45?.93:rel<-90?1.17:rel<-35?1.07:1);q.v+=clamp(ts-q.v,-22*dt,(13-q.v*.12)*dt);q.lt-=dt;
 if(q.lt<=0){q.lt=R(.8,2.6);q.tx=abs(rel)<14&&random()<.3+CD()*.05?P.x:AV+R(-7,7);}
 for(const b of barrels){if(!b.on)continue;const e=wd(b.z-q.z);if(e>0&&e<24&&abs(b.x-q.x)<2.3)q.tx=AV+(b.x>AV?-4:4);}
 if(abs(q.x-AV)>9&&q.lt>.4)q.tx=AV+R(-5,5);q.vx+=(clamp((q.tx-q.x)*1.3,-7,7)-q.vx)*min(1,dt*4);q.x=clamp(q.x+q.vx*dt,AV-8.4,AV+8.4);q.z+=q.v*dt;q.a=atan2(q.vx,max(8,q.v));
 const g=groundAt(q.x,q.z);if(g.h>=q.y-.05){q.vy=clamp((g.h-q.y)/dt,-8,13);q.y=g.h;}else{q.vy-=26*dt;q.y=max(g.h,q.y+q.vy*dt);}
 if(abs(rel)<130&&q.y<1)for(const z of[...Zs])if(abs(z.z-q.z)<2&&abs(z.x-q.x)<1.5){const p=horde(110,215);blood(z.x,1,z.z,8,q.vx,q.v*.6);bodies.push({x:z.x,y:1,z:z.z,vx:q.vx+R(-4,4),vy:R(5,9),vz:q.v*.7,r:0,vr:R(-9,9),l:1.6});z.x=p[0];z.z=p[1];}}
function crash(v){if(v>7){snd.crash(clamp(v/28,.2,1));shake=max(shake,clamp(v/30,0,1));if(v>12)hurt((v-10)*.25);for(let i=0;i<10;i++)pt(P.x+sin(P.a)*2,P.y+.8,P.z+cos(P.a)*2,{vx:R(-8,8),vy:R(1,7),vz:R(-8,8),l:.5,s:R(.05,.14),c:[1,.7,.3],add:1,g:18});}}
function fxStep(dt){for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts[i]=parts[parts.length-1];parts.pop();continue;}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s=max(.02,p.s+p.gs*dt);p.rot+=p.vr*dt;if(p.y<.05&&p.g){p.y=.05;p.vx*=.5;p.vz*=.5;p.vy=0;}}
 for(let i=bodies.length;i--;){const b=bodies[i];b.l-=dt;b.vy-=20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<(b.car?.1:.45)){b.y=b.car?.1:.45;b.vy=abs(b.vy)>4?-b.vy*.3:0;b.vx*=.6;b.vz*=.6;b.vr*=.4;}b.r+=b.vr*dt;if(b.l<=0)bodies.splice(i,1);}
 for(let i=Lt.length;i--;){Lt[i].l-=dt;if(Lt[i].l<=0)Lt.splice(i,1);}for(let i=fires.length;i--;)if(fires[i][4]!==undefined&&(fires[i][4]-=dt)<=0)fires.splice(i,1);
 shake=max(0,shake-dt*2.2);flash=max(0,flash-dt*1.6);}
// ================= dibujo
const EN={hp:[0,0,0],hd:[0,0,1],lights:[],t:0,blur:0,nw:0};
function flame(x,y,z,s,ph){const t=T*9+ph;for(let k=0;k<2;k++){const i=floor(t+k*1.5),f=(t+k*1.5)%1;sp('f'+(i&3),x,y+f*.12*s,z,s*(.72+.1*k),s*(1.05+.35*sin(t*1.3+k)*.4+.2*k),{add:1,a:k?.7:.95,flip:i&1});}}
let RT=0;
function drawVeh(v,x,y,z,o){const w=v.w,h=w/UV[v.k][4],X=cam.x,gh=o.gh??groundAt(x,z).h;sq('shade',[x,gh+.05,z-2.4],[w*1.12,0,0],[0,0,o.me?5.6:4.4],{a:.95*clamp(1-(y-gh)*.12,.3,1)});
 const cr=cos(o.roll||0),sr=sin(o.roll||0),at=(fx,fy)=>{const a=fx*w*(o.flip?-1:1),b=fy*h;return[x+X[0]*(a*cr-b*sr),y+a*sr+b*cr,z+X[2]*(a*cr-b*sr)];};
 const rd=v.rd,y0=y;let rue=null;if(rd&&(o.me||z-cam.pos[2]<85)){const b=o.ob;b.rp=((b.rp||0)+RT*(o.vl<0?-11:11)*(1-exp(-abs(o.vl)/9)))%1;if(b.rp<0)b.rp++;const n=(rd.m?'rm':'r')+(floor(b.rp*8)&7),al=rd.fr?h*rd.fr+(rd.lv||0):rd.al;rue=()=>{for(const e of rd.x2?[-rd.x,-rd.x2,rd.x2,rd.x]:rd.x?[-rd.x,rd.x]:[0]){const a=e*w,l=rd.x?0:o.roll||0;sp(n,x+X[0]*a,y0,z+X[2]*a,rd.a*w,al,{c:o.c,fog:o.fog,roll:l});}};}
 if(rd&&rd.lv)y+=rd.lv;if(rue&&!rd.fr)rue();sp(v.k,x,y,z,w,h,{roll:o.roll,c:o.c,fog:o.fog,flip:o.flip});if(rue&&rd.fr)rue();for(const t of v.tl)sp('glow',...at(...t),o.br?2.4:1.3,o.br?1.5:.9,{mid:1,add:1,a:.6,c:[1,.1,.05]});
 if(o.ex)for(const e of v.ex){const q=at(...e);if(o.tu){const f=R(.8,1.25);sp('f'+(random()*4|0),q[0],q[1]+(v.up?0:.06),q[2],.42*f,1.05*f,{add:1,roll:(v.up?0:PI)+R(-.1,.1)});sp('glow',...q,1.1,1.1,{mid:1,add:1,a:.6,c:[1,.5,.15]});}else sp('glow',...q,.5,.5,{mid:1,add:1,a:.5+.3*random(),c:[1,.4,.1]});}}
function draw(rt){RT=run&&!paused?rt:0;
 const mn=!run;let pos,dir,fov=1.15,off=0,roll=0;const sx=shake*R(-1,1)*.16,sy=shake*R(-1,1)*.12;
 if(mn){const a=sin(T*.35)*.16;pos=[P.x-sin(a)*(7+CV.cam[1]),2.5+CV.cam[0]*.6,P.z-cos(a)*(7+CV.cam[1])];dir=[sin(a),-.05,cos(a)];fov=1.05;off=.30;}
 else if(view){const s=sin(P.a),c=cos(P.a);pos=[P.x+s*.5+sx,P.y+1.75+sy,P.z+c*.5];dir=[s,-.03+clamp(P.vy*.012,-.12,.16),c];roll=P.roll*.03;fov=1.22;const ih=VW*.5628,cr=max(0,ih-VH);if(CV.bike)off=.22;else off=1-2*clamp((355/941*ih-cr)/VH+.1,.25,.48);}
 else{const s=sin(P.ca),c=cos(P.ca),d=6.0+CV.cam[1]+P.spd*.018;pos=[P.x-s*d+sx,P.y*.85+2.75+CV.cam[0]+sy,P.z-c*d];for(let k=1;k>.3;k-=.12){const o={x:P.x-s*d*k,z:P.z-c*d*k,y:9};if(!collide(o,.5)||k<.45){pos[0]=P.x-s*d*k+sx;pos[2]=P.z-c*d*k;break;}}dir=[s,-.085,c];roll=P.roll*.035-(P.lean||0)*.22;fov=1.12+P.spd*.003+(P.tu?.06:0);}
 const asp=VW/VH;if(asp<1.4)fov*=1.1;cam=G.camera(pos,dir,roll,fov,asp,off);
 {const k=floor(pos[2]/LZ),m=pos[2]-k*LZ;EN.zo=[k*LZ];if(m<200)EN.zo.push((k-1)*LZ);if(m>LZ-420)EN.zo.push((k+1)*LZ);}
 {const z=pos[2],b0=EN.b0=z-150;EN.bd=EN.bd||new Float32Array(64);const c0=C_(z,0),c1=C_(z,1);for(let i=0;i<64;i++){const q=b0+i*10;EN.bd[i]=C_(q,0)-c0-c1*(q-z);}const y=EN.yaw=mn?0:-(P.yaw||0),m=TW.mo;EN.mo=[m[0]*cos(y)+m[2]*sin(y),m[1],m[2]*cos(y)-m[0]*sin(y),m[3]];}
 const bz=z=>bendAt(z,pos[2]);const nz=z=>near(z,pos[2]);
 // geometria dinamica
 for(const k in G.M)G.M[k].D.length=0;S='D';if(!mn){for(const q of Rs)if(!q.rc&&hypot(q.x-pos[0],q.z-pos[2])<230)carModel(mat(q.x,0,q.z,q.a,0,0),q.hit>0?[1,.5,.4]:q.col);for(const b of bodies)if(b.car)carModel(mat(b.x,b.y,b.z,b.a+b.r*.3,b.r*.2,0),[.05,.04,.035],true);
  for(const t of Ts){const m=mat(t.x,0,t.z,T*1.2);st('box',m,0,.3,0,1.5,.6,1.5,[.14,.10,.12],0);st('taper',m,0,1.6,0,1,2,1,[.16,.10,.14],0);for(const s of[-1,1])st('cone',mulz(m,-s*.7,s*.6,2.9,0),0,0,0,.35,1.3,.35,[.3,.22,.18],0);}
  const m=mat(AV,0,cp,0);if(mode==='race'){for(const a of[-11.5,11.5])st('box',m,a,4,0,1,8,1,[1,1,1],5);}else for(const a of[-1,1])for(const b of[-1,1])st('box',m,a*11,2.2,b*11,.9,4.4,.9,[1,1,1],5);}
 for(const k in G.M)G.upload(k,'dy',G.M[k].D);
 // luces cercanas
 const Ls=[];for(const b of barrels)if(b.on)Ls.push([b.x,2,nz(b.z),30*(.85+.15*sin(T*11+b.x)),1,.42,.12]);for(const f of fires)Ls.push([f[0],2.2,nz(f[2]),46*(.85+.15*sin(T*9+f[0])),1,.42,.12]);for(const f of luces)Ls.push([f[0],f[1],nz(f[2]),f[3],f[4],f[5],f[6]]);for(const t of Ts||[])Ls.push([t.x,3,t.z,30,.7,.2,1]);
 const fw=[pos[0]+dir[0]*10,pos[2]+dir[2]*10];Ls.sort((a,b)=>hypot(a[0]-fw[0],a[2]-fw[1])-hypot(b[0]-fw[0],b[2]-fw[1]));const ex=(Lt||[]).slice(-3).map(l=>[l.x,l.y,l.z,l.i*l.l/l.L,...l.c]);if(!mn&&P.tu)ex.push([P.x-sin(P.a)*3.5,.8,P.z-cos(P.a)*3.5,18,1,.45,.15]);EN.lights=[...ex,...Ls].slice(0,6).map(l=>[l[0]+bz(l[2]),...l.slice(1)]);
 if(mn){EN.hp=[0,-999,0];}else{EN.hp=[P.x+sin(P.a)*2,P.y+1.0,P.z+cos(P.a)*2];EN.hd=G.norm([sin(P.a),-.045,cos(P.a)]);}
 // sprites ordenados de lejos a cerca
 G.sn=0;const L=[],q=(x,z,f,far=170,b=0)=>{const dx=x-pos[0],dz=z-pos[2],d=dx*cam.z[0]+dz*cam.z[2];if((d>-2||view)&&abs(d)<far)L.push([d+b,f]);};
 for(const m of TW.es?TW.es[escena()].lm:TW.lm){const u=UV[m[0]];sp(m[0],pos[0]+m[1]+(AV-pos[0])*.25+Math.tan(clamp(EN.yaw,-1.2,1.2))*m[3]-bz(pos[2]+m[3]),m[2],pos[2]+m[3],m[4]*u[4],m[4],{fog:m[5],c:m[0]==='head'?[1.35,1.2,1.2]:m[0]==='hon'?[.86,.78,.74]:[1.12,1.12,1.12],flip:m[6],add:m[0]==='whe'});}
 for(const g of planos){const z=nz(g[3]);if(z<pos[2]-3)continue;q(g[1],z,()=>g[5]?sq(g[0],[g[1],g[2],z],[g[4]*UV[g[0]][4],0,0],[0,g[4],0],{c:[1.1,1.05,1.05]}):sp(g[0],g[1],g[2],z,g[4]*UV[g[0]][4],g[4],{c:[1.15,1.05,1],flip:g[1]>AV}),420,0);}
 for(const g of signs){const s={...g,z:nz(g.z)},ex=-s.rz,ez=s.rx;if((pos[0]-s.x)*ex+(pos[2]-s.z)*ez<0)continue;q(s.x,s.z,()=>sq(s.n,[s.x,s.y,s.z],[s.rx,0,s.rz],[0,s.h,0],{fog:.7,c:[1.25,1.25,1.25],a:1}),240);}
 if(!mn)for(const c of CUR)if(c.z<pos[2]+260&&c.z+c.len>pos[2]-5)for(let z=c.z;z<c.z+c.len;z+=24){const x=AV-Math.sign(c.S)*10.6;q(x,z,()=>{sq('dot',[x,0,z],[-.18,0,0],[0,2,0],{c:[.12,.1,.1]});sq(c.S>0?'chl':'chr',[x,1.3,z-.1],[-3.4,0,0],[0,1.5,0],{fog:.5,c:[1.25,1.25,1.25]});},260);}
 for(const d of decals||[])q(d.x,d.z,()=>sq(d.n,[d.x-sin(d.r)*d.s/2,.03,d.z-cos(d.r)*d.s/2],[cos(d.r)*d.s,0,-sin(d.r)*d.s],[sin(d.r)*d.s,0,cos(d.r)*d.s],{c:[.5,.4,.4],a:.9}),90,60);
 for(const g of barrels)if(g.on){const b={x:g.x,z:nz(g.z)};q(b.x,b.z,()=>{sp('glow',b.x,1.9,b.z,6,6,{mid:1,add:1,a:.35,c:[1,.4,.12]});sp('barrel',b.x,0,b.z,1.15,2.15);flame(b.x,1.15,b.z,1.7,b.x+g.z);});}
 for(const g of fires){const f=[g[0],g[1],nz(g[2]),g[3]];q(f[0],f[2],()=>{sp('glow',f[0],2,f[2],10,10,{mid:1,add:1,a:.35,c:[1,.4,.12]});flame(f[0],f[1]-.5,f[2],f[3]*1.3,f[0]);flame(f[0]+.9,f[1]-.6,f[2]+.4,f[3],f[2]);sp('smoke',f[0]+.6,f[1]+5+sin(T)*.3,f[2],5,7,{mid:1,c:[.05,.035,.035],a:.55,roll:T*.2});});}
 for(const f of flares){const z=nz(f[2]);q(f[0],z,()=>{sp('glow',f[0],f[1]+f[3]*.5,z,f[3]*4,f[3]*4,{mid:1,add:1,a:.5,fog:.5,c:[1,.4,.1]});flame(f[0],f[1],z,f[3],f[0]);},380);}
 if(TW.mist)for(let i=0;i<26;i++){const z=pos[2]+((i*37.7-pos[2])%150+150)%150-10,x=((i*53.3)%150)-11;q(x,z,()=>sp('smoke',x+sin(T*.1+i)*4,1.2,z,26,6,{mid:1,c:TW.mist,a:.22,fog:.5}));}
 if(!mn){
 for(const z of Zs)q(z.x,z.z,()=>{const u=UV[z.k],h=1.95*z.s,b=abs(sin(z.t*z.v*1.6)),fl=(floor(z.t*z.v*.5)&1)!==0^z.f;sq('shade',[z.x,.04,z.z-.6],[1.3,0,0],[0,0,1.2],{a:.6});sp(z.k,z.x,b*.12-.02,z.z,h*u[4],h,{flip:z.k==='z1'?z.f:fl,roll:sin(z.t*z.v*1.6)*.07,wob:.06,c:TW.zt});});
 for(const d of Ds)q(d.x,d.z,()=>{const h=5.4,st=abs(sin(d.t*3.4));sq('shade',[d.x,.05,d.z-2],[5,0,0],[0,0,4],{a:.8});sp('glow',d.x,3,d.z,10,10,{mid:1,add:1,a:.3,c:[1,.25,.08]});sp('d2',d.x,-.25+st*.25,d.z,h*UV.d2[4],h,{roll:sin(d.t*3.4)*.05,c:d.hit>0?[2.2,1.4,1.2]:[1.15,1.05,1.05],wob:.12});flame(d.x-.7,-.1,d.z,1.3,d.x);flame(d.x+.8,-.1,d.z,1.2,d.z);if(d.hp<100){sq('dot',[d.x,h+.35,d.z],[cam.x[0]*3*d.hp/100,0,cam.x[2]*3*d.hp/100],[0,.22,0],{c:[1,.15,.1]});}});
 for(const r of Rs)if(r.rc)q(r.x,r.z,()=>{drawVeh(VEH[r.k],r.x,r.y,r.z,{roll:-r.vx*.018+C_(r.z,2)*r.v*.8,c:r.wr?[.2,.17,.16]:r.hit>0?[2,1.2,1]:r.tint,fog:1,tu:r.tu,ex:r.tu,flip:r.k===7&&r.x<P.x,sh:1,ob:r,vl:r.v});if(r.hp<r.mh*.4)flame(r.x,r.y+1,r.z,1.4,r.x);if(abs(r.z-P.z)<60)sq('dot',[r.x,r.y+VEH[r.k].w/UV[VEH[r.k].k][4]+.25,r.z],[cam.x[0]*2*r.hp/r.mh,0,cam.x[2]*2*r.hp/r.mh],[0,.15,0],{c:[1,.75,.1]});},330);else q(r.x,r.z,()=>{sq('shade',[r.x-sin(r.a)*2.8,.04,r.z-cos(r.a)*2.8],[cos(r.a)*2.8,0,-sin(r.a)*2.8],[sin(r.a)*5.6,0,cos(r.a)*5.6],{a:.85});for(const s of[-.62,.62])for(const e of[-1,1])sp('glow',r.x+sin(r.a)*2.3*e+cos(r.a)*s,.75,r.z+cos(r.a)*2.3*e-sin(r.a)*s,1.5,1.5,{mid:1,add:1,a:.6,c:e>0?[1,.8,.5]:[1,.12,.06]});if(r.hp<50)flame(r.x+sin(r.a)*1.4,1,r.z+cos(r.a)*1.4,1.3,r.x);if(r.hp<100)sq('dot',[r.x,2.4,r.z],[cam.x[0]*2*r.hp/100,0,cam.x[2]*2*r.hp/100],[0,.16,0],{c:[1,.75,.1]});});
 for(const b of bodies)if(!b.car)q(b.x,b.z,()=>sp('fly',b.x,b.y,b.z,2.5,1.95,{mid:1,roll:b.r,a:min(1,b.l*2)}));
 for(const t of Ts)q(t.x,t.z,()=>{sp('glow',t.x,2.9,t.z,7,7,{mid:1,add:1,a:.6,c:[.7,.2,1]});sp('glow',t.x,0,t.z,2.4,60,{add:1,a:.6,fog:.3,c:[.7,.2,1]});sp('skull',t.x,2.6+sin(T*2)*.15,t.z,1.5,1.5,{c:[1,.85,1]});},420);
 for(const t of Ks)q(t.x,t.z,()=>{sp('glow',t.x,1.3,t.z,4,4,{mid:1,add:1,a:.5,c:[.2,1,.4]});sp('kit',t.x,.6+sin(T*3)*.12,t.z,1.3,1.3);});
 {const x=AV,z=cp;q(x,z,()=>{if(mode==='race'){sq('meta',[x,6.4,z-.6],[-23,0,0],[0,2.8,0],{fog:.5});for(const a of[-11.5,11.5])flame(x+a,7.8,z,2.4,a);return;}for(const a of[-11,11])for(const b of[-11,11])flame(x+a,4.2,z+b,2.2,a+b);sp('glow',x,-4,z,9,95,{add:1,a:.42,fog:.2,c:[1,.75,.1]});},500);}
 for(const s of shots)q(s.x,s.z,()=>{if(s.k===3)sp('saw',s.x,s.y,s.z,1.9,1.9,{mid:1,roll:T*26});else sp('glow',s.x,s.y,s.z,s.k===9?4:2.4,s.k===9?4:2.4,{mid:1,add:1,c:[1,.45,.12]});});
 for(const p of parts)q(p.x,p.z,()=>sp(p.n,p.x,p.y,p.z,p.s,p.n[0]==='f'?p.s*1.3:p.s,{mid:1,c:p.c,a:p.a*min(1,p.l/p.L*1.6),add:p.add,roll:p.rot}));}
 L.sort((a,b)=>b[0]-a[0]);for(const e of L)e[1]();EN.nw=G.sn;
 if(TW.wx){const w=TW.wx,B=44,h=20,md=(v,m)=>((v%m)+m)%m;for(let i=0;i<w.n;i++){const a=i*127.1%B,b=i*311.7%h,c=i*74.7%B;sp('dot',pos[0]+md(a+T*w.vx-pos[0],B)-B/2,md(b+T*w.vy*(1+(i%5)*.12),h),pos[2]+md(c-pos[2],B)-B/2,w.s*(1+i%3*.4),w.s*(w.l||1)*(1+i%3*.4),{mid:1,c:w.c,a:w.a||.9,add:w.add?1:0,fog:.3});}}
 if(!view||mn){const s=sin(P.a),c=cos(P.a),gh=groundAt(P.x,P.z).h,dr=wrap(P.a-P.ca),X=cam.x,sh=clamp(P.spd/20,0,1);
  const o=dr*.9;drawVeh(CV,P.x+X[0]*o-(mn?0:s*1.2),P.y+.06+sin(T*31)*.012*sh,P.z+X[2]*o-(mn?0:c*1.2),{roll:-P.roll*(CV.bike?.24:.075)+(P.lean||0)*(CV.bike?.9:.35)-dr*.22,c:P.wr>0||P.arm<=0?[.2,.17,.16]:[1.08,1.05,1.05],fog:0,tu:P.tu,br:In.r||In.d||PD.r||CEL.r||K.ArrowDown||K.Space,ex:1,gh,me:1,ob:P,vl:P.f});}
 EN.t=T;EN.blur=mn?0:clamp((P.spd-14)/40,0,1)*(P.tu?1.25:.75);
 let bk=null,mr=null;if(run&&view&&!CV.bike){const s=sin(P.a),c=cos(P.a);bk=G.camera([P.x-s*1.5,P.y+2,P.z-c*1.5],[-s,-.03,-c],0,.62,2.45,0);const u=VW/1672;mr=[1-(330+290)*u/VW,1-215*u/VH,272*u/VW,111*u/VH];}
 G.render(cam,EN,bk,mr);}
// ================= tablero
const bl=$('bl'),bx=bl.getContext('2d'),mp=$('mp'),mx_=mp.getContext('2d'),spc=$('sp'),sx_=spc.getContext('2d');let dirt=[];
function splatScreen(){const n=5+random()*6|0,cx=R(.25,.8)*bl.width,cy=R(.12,.4)*bl.height;for(let i=0;i<n;i++)dirt.push({x:cx+R(-.16,.16)*bl.width,y:cy+R(-.18,.18)*bl.height,s:R(.02,.10)*bl.width,r:R(0,6),l:R(2,4.5),k:random()*2|0});if(dirt.length>40)dirt.splice(0,dirt.length-40);}
const blob=[0,1].map(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.translate(64,64);for(let i=0;i<46;i++){const a=R(0,6.28),d=Math.pow(random(),1.5)*54;q.fillStyle=`rgba(${110+random()*50|0},4,4,${R(.6,.95)})`;q.beginPath();q.ellipse(cos(a)*d,sin(a)*d,((1-d/60)*R(3,16)+1)*(1+d/50),(1-d/60)*R(2,10)+1,a,0,7);q.fill();}return c;});
function drawDirt(dt){if(!dirt.length&&!bl.d)return;bl.d=dirt.length;bx.clearRect(0,0,bl.width,bl.height);if(!view||!run){dirt=[];return;}for(let i=dirt.length;i--;){const d=dirt[i];d.l-=dt;d.y+=dt*6;if(d.l<=0){dirt.splice(i,1);continue;}bx.globalAlpha=min(.9,d.l*.6);bx.setTransform(cos(d.r)*d.s/64,sin(d.r)*d.s/64,-sin(d.r)*d.s/64,cos(d.r)*d.s/64,d.x,d.y);bx.drawImage(blob[d.k],-64,-64);}bx.setTransform(1,0,0,1,0,0);bx.globalAlpha=1;}
function drawMap(){const s=mp.width,c=s/2,g=mx_,k=c/105;g.clearRect(0,0,s,s);g.save();g.beginPath();g.arc(c,c,c*.95,0,7);g.fillStyle='#0b0809f0';g.fill();g.clip();const a=P.a,X=(x,z)=>{const dx=x-P.x+bendAt(z,P.z),dz=z-P.z;return[c+(-dx*cos(a)+dz*sin(a))*k,c-(dx*sin(a)+dz*cos(a))*k];};
 g.strokeStyle='#5f5857';g.lineWidth=17*k;const ln=(a,b)=>{g.beginPath();g.moveTo(...X(...a));g.lineTo(...X(...b));g.stroke();};const pl=x=>{g.beginPath();for(let q=-150;q<=150;q+=20)g[q>-150?'lineTo':'moveTo'](...X(x,P.z+q));g.stroke();};for(let i=0;i<=NX;i++)pl(i*PT);for(let j=floor(P.z/PT)-2;j<=P.z/PT+3;j++)ln([-8,j*PT],[EX+8,j*PT]);
 g.strokeStyle='#c9c0ba';g.lineWidth=4*k;pl(AV);
 const dot=(q,r,col,cl)=>{let[x,y]=X(q.x,q.z);const d=hypot(x-c,y-c),m=c*.84;if(d>m){if(!cl)return;x=c+(x-c)/d*m;y=c+(y-c)/d*m;}g.fillStyle=col;g.beginPath();g.arc(x,y,r*c/60,0,7);g.fill();return[x,y];};
 for(const z of Zs)dot(z,1.7,'#e01b14');for(const t of Ks)dot(t,3,'#58ff8a');for(const r of Rs)dot(r,3.6,'#ff9a1f',1);for(const t of Ts)dot(t,4.2,'#c45aff',1);
 for(const d of Ds){const p=dot(d,6.2,'#e8180f',1);g.fillStyle='#160304';for(const e of[-1,1]){g.beginPath();g.arc(p[0]+e*2.2*c/60,p[1]-c/60,1.4*c/60,0,7);g.fill();}}
 dot({x:AV,z:cp},5.4,'#ffcf1f',1);
 g.restore();g.fillStyle='#ffd21f';g.beginPath();g.moveTo(c,c-9*c/60);g.lineTo(c+6*c/60,c+7*c/60);g.lineTo(c,c+3.500*c/60);g.lineTo(c-6*c/60,c+7*c/60);g.fill();g.strokeStyle='#8f8783';g.lineWidth=2.500*c/60;g.beginPath();g.arc(c,c,c*.95,0,7);g.stroke();}
function drawSpeed(){const w=spc.width,h=spc.height,g=sx_,u=w/300,cx=178*u,cy=128*u,r=108*u;g.clearRect(0,0,w,h);g.fillStyle='#0a0708e0';g.beginPath();g.arc(cx,cy,r*1.06,0,7);g.fill();
 g.fillStyle='#6f6660';for(let i=0;i<5;i++){const a=PI*(.93+i*.12);g.beginPath();g.moveTo(cx+cos(a-.05)*r*1.05,cy+sin(a-.05)*r*1.05);g.lineTo(cx+cos(a)*r*1.24,cy+sin(a)*r*1.24);g.lineTo(cx+cos(a+.05)*r*1.05,cy+sin(a+.05)*r*1.05);g.fill();}
 const A=v=>PI*(.80+1.4*v),km=P.spd*3.6,v=clamp(km/220,0,1);for(let i=0;i<=22;i++){const a=A(i/22),b=i%2?.91:.85;g.strokeStyle=i>16?'#ff2a1c':'#efe6e0';g.lineWidth=(i%2?2:3.4)*u;g.beginPath();g.moveTo(cx+cos(a)*r,cy+sin(a)*r);g.lineTo(cx+cos(a)*r*b,cy+sin(a)*r*b);g.stroke();}
 g.strokeStyle='#8f8783';g.lineWidth=3*u;g.beginPath();g.arc(cx,cy,r*1.05,0,7);g.stroke();g.strokeStyle='#ff2a1c';g.lineWidth=7*u;g.beginPath();g.arc(cx,cy,r*.77,A(0),A(v));g.stroke();
 const a=A(v);g.lineWidth=4*u;g.beginPath();g.moveTo(cx+cos(a)*r*.55,cy+sin(a)*r*.55);g.lineTo(cx+cos(a)*r*.95,cy+sin(a)*r*.95);g.stroke();
 g.textAlign='center';g.fillStyle='#fff';g.font=`${60*u}px Anton,Impact,sans-serif`;g.fillText(round(km),cx,cy+14*u);g.font=`700 ${19*u}px Oswald,sans-serif`;g.fillText('KM/H',cx,cy+38*u);g.font=`${28*u}px Anton,Impact,sans-serif`;g.fillText(P.f<-1?'R':clamp(1+floor(km/36),1,6),cx,cy+72*u);
 const y=216*u;g.fillStyle='#0a0708f0';g.strokeStyle='#8f8783';g.lineWidth=2.500*u;g.beginPath();g.moveTo(40*u,y);g.lineTo(296*u,y);g.lineTo(284*u,y+30*u);g.lineTo(28*u,y+30*u);g.closePath();g.fill();g.stroke();for(let i=0;i<12;i++){if(P.tur/100*12<=i)break;g.fillStyle=i<9?`rgb(255,${130+i*12},20)`:'#ff3a1c';const x=(58+i*18.500)*u;g.fillRect(x,y+6*u,15.500*u,18*u);}
 g.fillStyle='#120c0c';g.beginPath();g.arc(30*u,y+15*u,24*u,0,7);g.fill();g.stroke();g.fillStyle='#ffcf1f';g.beginPath();[[36,-16],[18,3],[28,3],[23,18],[43,-3],[32,-3]].forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]*u,y+(15+q[1])*u));g.fill();}
function objs(){if(mode==='race')return;$('hO').innerHTML=[[`Aplasta ${GO.z} zombis`,zk,GO.z],[`Destruye ${GO.d} demonios`,dk,GO.d],[`Recoge ${GO.t} tótems`,tk,GO.t]].map(o=>`<div class="r"><span class="${o[1]>=o[2]?'ok':''}">${o[1]>=o[2]?'☑':'☐'} ${o[0]}</span><b>${min(o[1],o[2])}/${o[2]}</b></div>`).join('');$('hZ').textContent=zk+' / '+GO.z;$('hD').textContent=dk+' / '+GO.d;}
let WA=0;// angulo del volante
let hc=0;function hudRace(dt){$('hR').innerHTML=rank+'<small>/8</small>';$('hV').textContent=min(lapN,LAPS)+' / '+LAPS;if((hc-=dt)>0)return;hc=.3;const L=[...Rs.map(q=>({n:q.n,z:q.z})),{n:'Tú',z:P.z,me:1}].sort((a,b)=>b.z-a.z),i=L.findIndex(q=>q.me),nf=document.body.classList.contains('pad')?4:3,a=clamp(i-1,0,max(0,L.length-nf));$('hO').innerHTML=L.slice(a,a+nf).map((q,k)=>`<div class="r${q.me?' me':''}"><span>${a+k+1}. ${esc(q.n)}</span><b>${q.me?'':(q.z>P.z?'+':'−')+round(abs(q.z-P.z))+' m'}</b></div>`).join('');}
let hn=0;function hud(dt){hn=(hn+1)%4;const todo=!G.LIG;// con efectos ligeros el tablero se redibuja cada 4 cuadros, por turnos
 if(todo||hn===0){$('hP').textContent=fmt(score);if(mode==='race')hudRace(todo?dt:dt*4);else $('hV').textContent=(P.far/1000).toFixed(1).replace('.',',')+' / '+String(GO.km).replace('.',',')+' km';$('hA').textContent=round(P.arm)+'%';$('hK').textContent=round(abs(P.f)*3.6);$('bT').style.setProperty('--t',P.tur+'%');$('arm').firstChild.style.width=P.arm+'%';const s=max(0,tm);$('hT').textContent=`${String(floor(s/60)).padStart(2,'0')}:${String(floor(s%60)).padStart(2,'0')}.${String(floor(s*100%100)).padStart(2,'0')}`;$('hT').style.color=s<20&&mode==='sup'?'#ff2a1c':'';
 for(const w of W)w.el.style.height=min(1,w.t/w.cd)*100+'%';}if(todo||hn===1)drawMap();if(todo||hn===3)drawSpeed();if(view){const b=CV.bike;WA+=(clamp(P.st+clamp((P.lean||0)*-1.4,-.35,.35),-1.1,1.1)*(b?.30:.62)+sin(T*31)*.006*clamp(P.spd/30,0,1)-WA)*min(1,dt*11);if(HANDS)HANDS.draw(b,WA,b?[1.45,1.4,1.4]:[1,1,1]);const c=$('cab');c.style.transform=$('hnd').style.transform=`translate(calc(-50% + ${(P.roll*-9+shake*R(-6,6)).toFixed(1)}px),${(sin(T*27)*clamp(P.spd/40,0,1)*1.2+shake*R(-5,5)+3).toFixed(1)}px) rotate(${(P.roll*(b?2.2:.9)-(b?(P.lean||0)*14:0)).toFixed(2)}deg)`;}
 if(ac){const km=P.spd*3.6,gr=clamp(floor(km/36),0,5),k=(km-gr*36)/36;const f=42+k*52+gr*7+(P.tu?16:0);au.o.forEach(o=>o.frequency.setTargetAtTime(f*o.k,ac.currentTime,.04));au.ef.frequency.setTargetAtTime(260+km*6+(P.tu?700:0),ac.currentTime,.05);au.eg.gain.setTargetAtTime(over?0:.10+(P.tu?.05:0),ac.currentTime,.1);}}
// ================= tamaño y bucle
// calidad de imagen: 0 automatica (baja sola si va lento) o una cantidad fija de lineas, sin pasar la resolucion real de la pantalla
const CAL=[['Automática',0],['Normal',540],['Alta',720],['Máxima',1080]];let cal=0,lento=0;try{cal=clamp(+localStorage.getItem('am_cal')||0,0,3)|0;}catch(e){}
let scale=TVA?min(devicePixelRatio||1,.8):min(devicePixelRatio||1,1.5),avg=16,since=0,auto0=scale;
const fija=()=>{if(CAL[cal][1])scale=min(devicePixelRatio||1,CAL[cal][1]/VH);};
function calSig(){cal=(cal+1)%4;try{localStorage.setItem('am_cal',cal);}catch(e){}if(!cal)scale=auto0;avg=16;since=0;lento=0;layout();}
let cart=false;// cartel de Netlify abajo a la derecha: se deja libre ese espacio
const hayCartel=()=>{const f=document.querySelector('#nl-badge-frame,body>iframe');return!!f&&f.getClientRects().length>0;};
setInterval(()=>{const c=hayCartel();if(c!==cart){cart=c;layout();}},700);
function layout(){const w=innerWidth,h=innerHeight;rot=h>w;document.body.classList.toggle('nb',cart&&!rot);VW=rot?h-(cart?60:0):w;VH=rot?w:h;document.body.classList.toggle('na',VW<700);stg.style.width=VW+'px';stg.style.height=VH+'px';stg.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'';fija();const u=VW/1672;stg.style.setProperty('--u',u+'px');stg.style.setProperty('--h',VH+'px');
 G.resize(max(64,round(VW*scale)),max(36,round(VH*scale)));bl.width=round(VW*.6);bl.height=round(VH*.6);const cw=max(VW,VH*1.7768),c=$('cab');c.style.width=cw*1.03+'px';c.style.bottom=-.1*VH+'px';c.style.transform='translateX(-50%)';{const n=$('hnd'),k=min(devicePixelRatio||1,1.5);n.style.width=c.style.width;n.style.bottom=c.style.bottom;n.style.transform=c.style.transform;const w=min(1672,round(cw*1.03*k));n.width=w;n.height=round(w*741/1672);n.style.height=cw*1.03*741/1672+'px';}
 const mi=$('mir');mi.style.right=(330+290-272-8)*u-0+'px';mi.style.top=(104-8)*u+'px';mi.style.width=(272+16)*u+'px';mi.style.height=(111+16)*u+'px';
 {// botones en la esquina derecha; las armas van en curva al lado de AVANZAR o, si se elige, junto al pulgar izquierdo
 const k=clamp(min(VH/350,(VH-102)/249),.72,1.6),px=(n,v)=>stg.style.setProperty(n,v*k+'px');px('--w',54);px('--B',96);px('--Bx',18);px('--T',64);px('--Tx',30);px('--Ty',126);px('--fs',18);
 document.body.classList.toggle('zur',!!zur);(zur?[[150,34],[156,95],[131,151],[76,176],[34,127]]:[[152,36],[158,97],[137,154],[107,208],[45,222]]).forEach((q,i)=>{const b=WB[i];if(!b)return;b.style.setProperty('--x',(q[0]-27)*k+'px');b.style.setProperty('--y',(q[1]-27)*k+'px');});}
 const D=min(devicePixelRatio||1,G.LIG?1.25:2),ms=max(104,262*u);for(const[e,ww,hh]of[[mp,ms,ms],[spc,max(150,322*u),max(150,322*u)*.85]]){e.style.width=ww+'px';e.style.height=hh+'px';e.width=ww*D;e.height=hh*D;}mp.style.left='max('+3*u+'px,env(safe-area-inset-left))';mp.style.bottom=20*u+'px';spc.style.right='0';spc.style.bottom=(cart&&!rot?max(58,26*u):26*u)+'px';}
let last=0;function frame(t){requestAnimationFrame(frame);const rt=min(.1,(t-last)/1000||.016);last=t;const po=PD.on;pad(rt);if(fuera)return;if(po!==PD.on&&!run&&pg==='opt')menu();tick(rt,true);
 avg+=(rt*1000-avg)*.05;since+=rt;if(cal){if(run&&!paused&&avg>42&&since>5&&!lento){lento=1;say('Va lento: baja la calidad en Opciones');}}else if(since>2.5&&!document.hidden){if(avg>27&&scale>.45){scale=max(.45,scale*.85);since=0;layout();}else since=1.5;}}
function tick(rt,dr){if(run&&!paused){manten(rt);const n=max(1,Math.ceil(rt/.02));for(let i=0;i<n;i++)step(rt/n);fxStep(rt);if(NET.on)netTick(rt);}else if(!run)T+=rt;
 if(msgT<1e8){msgT-=rt;$('msg').style.opacity=clamp(msgT*3,0,1);}if(cT>0&&(cT-=rt)<.5)$('cd').style.opacity=max(0,cT*2);if(hints>0&&(hints-=rt)<=0)$('hint').style.display='none';if(run&&dr){hud(rt);drawDirt(rt);}$('fl').style.opacity=run?flash:0;if(dr){draw(rt);tags();}}
(async()=>{if(!G){stg.style.width=innerWidth+'px';stg.style.height=innerHeight+'px';stg.style.setProperty('--h',min(innerHeight,480)+'px');$('mT').textContent='No se puede jugar aquí';$('go').hidden=true;$('lg').hidden=true;$('mX').textContent='Este navegador no permite gráficos 3D (WebGL2). Prueba con Chrome actualizado.';return;}
 try{await Promise.race([document.fonts.load('40px Anton'),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
 try{await buildAtlas();$('cab').src=IMG.dash;if(HANDS)await HANDS.load(['whl','arm','bar','bha']);buildWorld(1);}catch(e){$('mX').textContent='No se pudo cargar el juego: '+e.message;throw e;}
 layout();addEventListener('resize',layout);chap=min(G_.ch,CH.length);sel=sv.l;if(location.hash==='#multi')pg=md='mul';$('lg').src=IMG.logo;showMenu();const on=$('vs').querySelector('.on');if(on)$('vs').scrollLeft=on.offsetLeft-20;
 if(TVA){PD.key=1;padUI(true);foco($('go'));if(celC)celUne();}
 if(location.hash!=='#test')requestAnimationFrame(frame);
 window.__am={UV,set esc(v){ESC=v;},tick,start,setView,buildWorld,fire,NET,others,PD,pad,get au(){return au_;},get cur(){return CUR;},C_,get inst(){let a=0;for(const k in G.M)a+=G.M[k].S.length/20;return a|0;},layout,In,get race(){return{rank,lapN,cdn,mode,G_,chap};},set chap(v){chap=v;},set veh(v){G_.veh=v;},get geo(){return{barrels,ramps,posts,CUR};},get s(){return{P,Zs,Ds,Rs,Ts,score,tm,zk,dk,tk,rk,over,run,parts,cp};},R:ramps,set scale(v){scale=v;}};})();
}
