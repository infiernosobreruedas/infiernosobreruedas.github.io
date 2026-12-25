'use strict';
// Motor 3D en WebGL2: ciudad con instancias, reflejos en el asfalto, sprites y postproceso.
const ENG=(()=>{
const cv=document.getElementById('gl');
let LIG=/[?&]tv=1/.test(location.search)?1:0;try{const q=localStorage.getItem('am_lig');if(q!==null)LIG=+q?1:0;}catch(e){}
const NL=LIG?3:6,PASOS=LIG?3:6;
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
if(!gl)return null;
// curva de la avenida: desplazamiento lateral segun la distancia (64 muestras cada 10 m)
const BEND=`uniform vec4 uBd[16];uniform float uB0;
float bd(int i){return uBd[i>>2][i&3];}
float bend(float z){float t=clamp((z-uB0)*.1,0.,62.99);int i=int(t);return mix(bd(i),bd(i+1),t-float(i));}
`;
const COMMON=`#version 300 es
precision highp float;
uniform vec3 uCam;uniform vec4 uL[6];uniform vec3 uLC[6];uniform vec3 uHp,uHd;uniform sampler2D uN;uniform float uT;
uniform vec3 uK_[12];uniform vec4 uMo,uPa,uPb;
#define MOON uMo.xyz
// uK_: 0 niebla, 1 cenit, 2 halo, 3 ambiente bajo, 4 ambiente alto, 5 luz, 6 luna, 7 nubes, 8 calle, 9 terreno, 10 ventanas, 11 brillo del suelo
// uPa: tipo de horizonte, lineas, humedad, terreno(0 vereda,1 tierra o nieve,2 lava,3 agua)  uPb: densidad de niebla, nieve
vec3 fogc(vec3 d){float h=max(d.y,0.);vec3 c=mix(uK_[0],uK_[1],1.-exp(-h*4.5));return c+uK_[2]*pow(max(dot(d,normalize(MOON)),0.),7.);}
float fogf(float d){return 1.-exp(-pow(d*.0062*uPb.x,1.35));}
float nz(vec2 p){return texture(uN,p).r;}
vec3 lit(vec3 p,vec3 n,vec3 al,float sp){vec3 v=normalize(uCam-p),m=normalize(MOON);
 vec3 c=al*(mix(uK_[3],uK_[4],n.y*.5+.5)+uK_[5]*max(dot(n,m),0.)*.62);
 c+=uK_[5]*pow(max(dot(n,normalize(m+v)),0.),30.)*sp*.5;
 for(int i=0;i<${NL};i++){vec3 q=uL[i].xyz-p;float d=dot(q,q),a=uL[i].w/(d+3.);if(a<.004)continue;q*=inversesqrt(d);float k=max(dot(n,q),0.)*.85+.15,e=max(dot(n,normalize(q+v)),0.);e*=e;e*=e;e*=e;c+=uLC[i]*a*(al*k+sp*.6*e*e*e);}
 vec3 h=p-uHp;float D=length(h);h/=D;float s=smoothstep(.83,.985,dot(h,uHd));c+=vec3(1.,.8,.55)*s*al*(max(dot(n,-h),0.)*.8+.25)*1700./(D*D+260.);
 return c;}
vec3 tone(vec3 c){return 1.-exp(-c*2.5);}
`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a);}return{p,u};}
const FULL=`#version 300 es
out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,.99999,1.);}`;
const P={
box:prog(`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec4 r0;layout(location=3)in vec4 r1;layout(location=4)in vec4 r2;layout(location=5)in vec4 c;layout(location=6)in vec4 s;
uniform mat4 uVP;uniform float uZo;`+BEND+`out vec3 wp,n,l;flat out vec4 col,sz;flat out vec3 ln;
void main(){vec4 q=vec4(a,1.);wp=vec3(dot(r0,q),dot(r1,q),dot(r2,q)+uZo);wp.x+=bend(wp.z);vec3 k0=vec3(r0.x,r1.x,r2.x),k1=vec3(r0.y,r1.y,r2.y),k2=vec3(r0.z,r1.z,r2.z);
n=k0*b.x/dot(k0,k0)+k1*b.y/dot(k1,k1)+k2*b.z/dot(k2,k2);l=a*s.xyz;col=c;sz=s;ln=b;gl_Position=uVP*vec4(wp,1.);}`,
COMMON+`in vec3 wp,n,l;flat in vec4 col,sz;flat in vec3 ln;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 N=normalize(n),d=wp-uCam;float D=length(d);d/=D;int m=int(col.a+.5);vec3 al=col.rgb,e=vec3(0);float sp=.1,ff=fogf(D);
 vec2 q=abs(ln.y)>.6?l.xz:abs(ln.x)>.6?l.zy:l.xy;float g=nz(q*.045+sz.w)*.6+nz(q*.31+sz.w)*.4;
 if(m==1){float Y=l.y+sz.y*.5;float u=q.x+sz.w*13.;al*=.35+1.2*g;
  if(abs(ln.y)<.5){vec2 c=vec2(u/2.6,Y/4.2),i=floor(c),f=fract(c);float r=h(i+sz.w);float arch=.80-max(abs(f.x-.5)-.05,0.)*1.1;
   bool w=abs(f.x-.5)<.25&&f.y>.16&&f.y<arch;
   al*=.75+.5*smoothstep(.5,.44,abs(f.x-.5));if(f.y<.05)al*=.4;
   if(w&&Y>4.5){al=vec3(.012,.01,.014);sp=.5;float k=step(.05,abs(f.x-.5));if(r>.80)e=(uPb.w>.5?uK_[10]:r>.965?vec3(.6,.1,.75):r>.93?vec3(.9,.08,.07):uK_[10])*k*(.25+.9*h(i.yx))*(.5+f.y*.8);}
   if(Y<4.2){vec2 k=vec2(u/6.,Y);float fx=fract(k.x),z=h(vec2(floor(k.x),sz.w));if(fx>.1&&fx<.9&&Y<3.3){al=vec3(.05,.035,.03)*(.6+.4*sin(Y*24.));if(z>.72)e=vec3(1.,.3,.08)*.55*nz(vec2(u*.1,Y*.1));}if(abs(Y-3.7)<.25&&fx>.1&&fx<.9&&z<.4)e=uPb.w>.5?vec3(0):(z<.2?vec3(1.,.07,.05):vec3(.75,.1,.8))*.9;}
  }}
 else if(m==10){float Y=l.y+sz.y*.5,u=q.x+sz.w*13.;al*=.4+1.1*g;if(abs(ln.y)<.5){vec2 c=vec2(u/1.9,Y/3.1),i=floor(c),f=fract(c);float r=h(i+sz.w),t=h(floor(i/3.)+sz.w*3.);if(f.x>.14&&f.x<.86&&f.y>.24&&f.y<.86){vec3 rf=fogc(reflect(d,N));al=vec3(.02,.022,.026);sp=.6;e=rf*(t>.7?.03:.16)*(.4+.6*f.y);if(r>.91)e=uK_[10]*(.25+.8*h(i.yx))*(.4+f.y*.6);}al*=.55+.45*smoothstep(0.,.3,nz(vec2(u*.05,Y*.03)));if(Y<3.4)al*=.5;}}
 else if(m==11){vec2 c=vec2(q.x/1.7,q.y/.8);c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c);al*=(.4+g*1.1)*(.8+.4*h(floor(c)));if(f.x<.06||f.y<.11)al*=.5;}
 else if(m==2){e=al*.7;al*=.1;ff*=.5;}
 else if(m==3){vec3 r=reflect(d,N);al=mix(al,vec3(.10,.045,.03),smoothstep(.42,.62,g)*.8);sp=.7;e=fogc(r)*.35*pow(1.-max(dot(-d,N),0.),2.);}
 else if(m==4){al*=.5+g;if(fract(l.x*.7)<.05)al*=.3;if(abs(abs(l.x)-sz.x*.43)<.16)al=vec3(.5,.38,.04)*(.5+g);}
 else if(m==5){al=fract((l.x+l.z+l.y)*.45)<.5?vec3(.55,.36,.02):vec3(.03);al*=.4+g;}
 else if(m==7){float st=abs(l.y)>-1.&&abs(ln.y)<.9?fract(atan(l.x,l.z)*1.2732):fract(l.x*.6);al=st<.5?vec3(.42,.03,.03):vec3(.5,.42,.34);al*=.35+g;}
 else if(m==8){al*=(.62+.38*sin(q.x*7.))*(.45+g);if(fract(q.x/3.02+.5)<.02)al*=.3;}
 else if(m==9){float c=nz(q*.12+sz.w);al*=.25+1.5*c*g;if(uPa.w>1.5&&uPa.w<2.5){float k=smoothstep(.035,.0,abs(nz(q*.035+sz.w*.7)-.5))*smoothstep(.75,.2,l.y/sz.y+.5);e=uK_[11]*k*1.3;}}
 else al*=.45+g*1.1;
 if(m!=2)al=mix(al,vec3(.50,.58,.68)*(.7+.5*g),uPb.y*smoothstep(.25,.6,N.y+g*.25-.12));
 o=vec4(tone(mix(lit(wp,N,al,sp)+e,fogc(d),ff)),1.);}`),
gnd:prog(`#version 300 es
layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec2 uO;out vec3 wp;void main(){wp=vec3(a.x*700.+uO.x,0.,a.y*700.+uO.y);gl_Position=uVP*vec4(wp,1.);}`,
COMMON+BEND+`in vec3 wp;uniform sampler2D uR;uniform vec2 uS;uniform float uRef;out vec4 o;const float PT=64.;
void main(){vec3 d=wp-uCam;float D=length(d);d/=D;vec2 p=vec2(wp.x-bend(wp.z),wp.z);vec2 g=abs(fract(p/PT+.5)-.5)*PT;bool rd=min(g.x,g.y)<11.;
 float lod=clamp(1.-D/90.,0.,1.);float a=nz(p*.02),b=nz(p*.17),c=nz(p*1.3);vec3 al=uK_[8]*(.55+.6*b+.5*(c-.5)*lod);float wet=smoothstep(.40,.60,a*.7+b*.3)*uPa.z;vec3 em=vec3(0);
 float cr=abs(nz(p*.06+.3)-.5);al*=mix(1.,smoothstep(0.,.02,cr),.6*lod);
 if(rd){bool ix=g.x<11.,iz=g.y<11.;vec3 L=vec3(.42,.39,.36);float w=smoothstep(.3,.5,nz(p*.21+.4)),k=0.;
  if(!(ix&&iz)){float s=ix?g.x:g.y,t=ix?p.y:p.x,j=ix?g.y:g.x;if(s<.17&&fract(t/9.)<.55)k=1.;if(abs(s-10.)<.12)k=.8;if(j<15.5&&j>12.&&fract(s/1.9)<.5&&s<9.5)k=.8;}
  al=mix(al,L,k*w*.8*uPa.y);if(uPa.w>.5){float ed=smoothstep(7.5,11.,min(g.x,g.y)+(b-.5)*5.);al=mix(al,uK_[9]*(.5+.8*b+.3*c),ed*.85);wet*=1.-ed;}}
 else if(uPa.w<.5){al=uK_[9]*(.4+b)*(fract(p.x/3.)<.02||fract(p.y/3.)<.02?.5:1.);wet*=.4;if(min(g.x,g.y)<11.35)al=vec3(.2,.16,.14)*b;}
 else{al=uK_[9]*(.4+.9*b+.4*c*lod);wet*=.25;}
 if(uPa.w>1.5&&uPa.w<2.5){float rr=rd?smoothstep(8.5,11.,min(g.x,g.y)):1.;float k=smoothstep(.05,.0,abs(nz(p*.028+uT*.0015)-.5+(c-.5)*.03));em=uK_[11]*k*rr*(1.+.8*nz(p*.3-uT*.05));al*=1.-.6*k*rr;}
 bool wa=uPa.w>2.5&&(p.x<-13.||p.x>141.);if(wa){al=uK_[9]*.35;wet=1.;b=nz(p*.05+vec2(uT*.02,uT*.013));c=nz(p*.4-vec2(uT*.06,uT*.03));}
 vec3 N=normalize(vec3((c-.5)*(wa?.5:.22*(1.-wet)*lod),1.,wa?(b-.5)*.5:(nz(p*1.3+.5)-.5)*.22*(1.-wet)*lod));
 vec3 col=lit(wp,N,al,.2+.6*wet)+em;if(wa)col+=uK_[11]*pow(c,3.)*.35;
 if(uRef>.5){vec2 uv=gl_FragCoord.xy/uS;uv+=(vec2(nz(p*.6+uT*.01),nz(p*.6+.37))-.5)*vec2(.03,.10)*(1.15-wet)*(.3+lod);vec3 r=texture(uR,uv).rgb;r=-log(max(1.-r,.004))/2.5;
  float fr=.10+.9*pow(1.-max(-d.y,0.),4.);col+=r*fr*(.25+.75*wet);}
 o=vec4(tone(mix(col,fogc(d),fogf(D))),1.);}`),
sky:prog(FULL,COMMON+`in vec2 uv;uniform vec3 uX,uY,uZ;uniform vec2 uK;uniform float uOff,uF,uYaw;out vec4 o;float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec2 q=uv*2.-1.;q.y-=uOff;vec3 d=normalize(uX*q.x*uK.x+uY*q.y*uK.y+uZ);d.y*=uF;vec3 c=fogc(d);vec3 M=normalize(MOON);
 vec2 k=d.xz/(max(d.y,0.)+.16);float n=nz(k*.05+uT*.0012)*.6+nz(k*.16-uT*.002)*.4;c*=.45+1.15*n;c+=uK_[7]*smoothstep(.45,.8,n)*max(d.y,0.)*.7;
 vec3 U=normalize(cross(M,vec3(0,1,0))),V=cross(U,M);vec2 m=vec2(dot(d,U),dot(d,V))/max(uMo.w,.01);float r=length(m);
 if(uMo.w>0.&&dot(d,M)>0.){c+=uK_[6]*.36*exp(-max(r-1.,0.)*2.6);if(r<1.05){float s=nz(m*.10+.2)*.55+nz(m*.33)*.45;vec3 mc=uK_[6]*(.32+1.1*smoothstep(.25,.75,s))*(1.-.4*r*r);c=mix(c,mc*(1.-.18*smoothstep(.5,.75,n)),smoothstep(1.03,.97,r));}}
 float an=(atan(d.x,d.z)-uYaw)*34.;if(uPa.x>1.5){for(int i=0;i<2;i++){float f=float(1-i),q=an*.035+f*.37;float H=(.015+.27*pow(nz(vec2(q,.2+f*.3)),1.5)+.03*nz(vec2(q*6.,.7)))*(.62+.5*f);if(uPb.z>.5){float w=q*.16+f*.21;float R1=1.-abs(2.*nz(vec2(w,.31+f*.2))-1.);H=(.09+.30*R1*nz(vec2(w*.37,.7))*1.5+.028*nz(vec2(w*5.,.2))+.010*nz(vec2(w*19.,.4)))*(.62+.5*f);}if(d.y<H){float sn=nz(vec2(q*5.,d.y*3.))*uPb.y+smoothstep(.06,.15,d.y+.05*nz(vec2(q*1.1,d.y*5.))-.02)*uPb.z*(.25+1.1*smoothstep(.35,.65,nz(vec2(q*1.3+d.y*1.7,d.y*3.1))));c=mix(mix(uK_[1]*.3,vec3(.3,.38,.48)+uPb.z*vec3(.42,.40,.38),min(sn*.6+uPb.z*sn*.3,1.)),fogc(d),(uPb.z>.5?.16:.42)+.25*f);}}}
 else if(uPa.x>.5)for(int i=0;i<2;i++){float f=float(i),x=an*(1.+f*.6)+f*7.,I=floor(x),F=fract(x)-.5,H=.05+.17*h(I+f*31.)*(1.-f*.25);float w=.42-.12*h(I+3.);float top=H+.07*max(0.,1.-abs(F)*9.)*step(.35,h(I+9.));
  if(d.y<top&&abs(F)<w){vec3 s=mix(uK_[1]*.25,fogc(d),.55-.2*f);vec2 g=vec2(F*9.,d.y*150.);if(h(floor(g.x)+floor(g.y)*17.+I)>.86&&abs(fract(g.x)-.5)<.3&&abs(fract(g.y)-.5)<.3)s+=uK_[10]*.5;c=s;}}
 o=vec4(tone(mix(c,fogc(d),smoothstep(.045,0.,d.y)*.9)),1.);}`),
spr:prog(`#version 300 es
layout(location=0)in vec2 a;layout(location=1)in vec3 p;layout(location=2)in vec3 r;layout(location=3)in vec3 u;layout(location=4)in vec4 t;layout(location=5)in vec4 c;layout(location=6)in vec3 m;
uniform mat4 uVP;uniform float uT;`+BEND+`out vec2 uv;out vec4 col;out vec3 wp;flat out vec3 ms;
void main(){float x=a.x+m.z*sin(uT*9.+p.x+p.z)*(1.-a.y);wp=p+r*x+u*a.y;wp.x+=bend(p.z+(abs(r.z)>.9*abs(r.x)?r.z*x:0.)+u.z*a.y);uv=vec2(mix(t.x,t.z,a.x+.5),mix(t.w,t.y,a.y));col=c;ms=m;gl_Position=uVP*vec4(wp,1.);}`,
COMMON+`in vec2 uv;in vec4 col;in vec3 wp;flat in vec3 ms;uniform sampler2D uA;out vec4 o;
void main(){vec4 t=texture(uA,uv);if(t.a<.004)discard;vec3 d=wp-uCam;float D=length(d);float f=fogf(D)*ms.y;vec3 c=t.rgb*col.rgb;if(ms.x<.5)c=mix(c,tone(fogc(d/D))*t.a,f);else c*=1.-f;o=vec4(c*col.a,t.a*col.a*(1.-min(ms.x,1.)));}`),
down:prog(FULL,`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D uA;uniform vec2 uD;uniform float uTh;out vec4 o;void main(){vec3 c=vec3(0);float w[5]=float[](.227,.194,.121,.054,.016);
if(uTh>0.){c=(texture(uA,uv+uD).rgb+texture(uA,uv-uD).rgb+texture(uA,uv+uD*vec2(1,-1)).rgb+texture(uA,uv+uD*vec2(-1,1)).rgb)*.25;float m=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,1.,m);}
else{c=texture(uA,uv).rgb*w[0];for(int i=1;i<5;i++)c+=(texture(uA,uv+uD*float(i)*1.4).rgb+texture(uA,uv-uD*float(i)*1.4).rgb)*w[i];}o=vec4(c,1.);}`),
post:prog(FULL,`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D uA,uB,uM;uniform float uSp,uT,uOff,uMn;uniform vec4 uMr;out vec4 o;
void main(){vec2 c=vec2(.5,.5+uOff*.5),v=uv-c;float k=uSp*smoothstep(.12,.75,length(v));vec3 s=vec3(0);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2))+uT)*43758.5);
 if(k<.02)s=texture(uA,uv).rgb;else{for(int i=0;i<${PASOS};i++)s+=texture(uA,uv-v*k*.13*(float(i)+j)/${PASOS}.).rgb;s/=${PASOS}.;}s+=texture(uB,uv).rgb*.75;
 s=mix(vec3(dot(s,vec3(.3,.55,.15))),s,1.02);s=min(s,vec3(1.));s=s*s*(3.-2.*s)*.3+s*.7;vec2 q=uv-.5;s*=1.-dot(q,q)*.8;
 vec2 m=(uv-uMr.xy)/uMr.zw;if(uMn>.5&&m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.)s=texture(uM,vec2(1.-m.x,m.y)).rgb*.95;
 o=vec4(s+(j-.5)*.035,1.);}`)};
// ---- mallas
const M={};
function mesh(name,tris){const f=[];for(const t of tris){const[a,b,c]=t,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...n)||1;n=n.map(x=>x/L);
  const g=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];if(n[0]*g[0]+n[1]*g[1]+n[2]*g[2]<0)n=n.map(x=>-x);for(const p of t)f.push(...p,...n);}
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(f),gl.STATIC_DRAW);
 const mk=()=>{const va=gl.createVertexArray(),ib=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
  gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let i=0;i<5;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(2+i,1);}return{va,ib,n:0};};
 M[name]={count:f.length/6,st:mk(),dy:mk(),S:[],D:[]};}
const quad=(a,b,c,d)=>[[a,b,c],[a,c,d]];
function hexa(v){return[...quad(v[0],v[1],v[2],v[3]),...quad(v[4],v[5],v[6],v[7]),...quad(v[0],v[1],v[5],v[4]),...quad(v[2],v[3],v[7],v[6]),...quad(v[1],v[2],v[6],v[5]),...quad(v[0],v[3],v[7],v[4])];}
const h=.5;
mesh('box',hexa([[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h],[-h,h,-h],[h,h,-h],[h,h,h],[-h,h,h]]));
mesh('taper',hexa([[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h],[-.38,h,-.34],[.38,h,-.34],[.38,h,.22],[-.38,h,.22]]));
mesh('wedge',[...quad([-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h]),...quad([-h,-h,-h],[h,-h,-h],[h,h,h],[-h,h,h]),...quad([-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]),[[-h,-h,-h],[-h,-h,h],[-h,h,h]],[[h,-h,-h],[h,-h,h],[h,h,h]]]);
{const t=[],c=[],N=6;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283;t.push([[Math.cos(a)*h,-h,Math.sin(a)*h],[Math.cos(b)*h,-h,Math.sin(b)*h],[0,h,0]]);}mesh('cone',t);
 for(let i=0;i<12;i++){const a=i/12*6.283,b=(i+1)/12*6.283,p=(x,q)=>[x,Math.cos(q)*h,Math.sin(q)*h];c.push(...quad(p(-h,a),p(-h,b),p(h,b),p(h,a)),[[-h,0,0],p(-h,a),p(-h,b)],[[h,0,0],p(h,a),p(h,b)]);}mesh('cyl',c);}
const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const gva=gl.createVertexArray();gl.bindVertexArray(gva);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),gl.STATIC_DRAW);
const sva=gl.createVertexArray(),sib=gl.createBuffer();gl.bindVertexArray(sva);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,sib);
{let o=0;[3,3,3,4,4,3].forEach((n,i)=>{gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,n,gl.FLOAT,false,80,o);gl.vertexAttribDivisor(i+1,1);o+=n*4;});}
const eva=gl.createVertexArray();gl.bindVertexArray(null);
// ---- texturas
function tex(w,hh,src,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(src instanceof HTMLCanvasElement){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);}else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,hh,0,gl.RGBA,gl.UNSIGNED_BYTE,src||null);
 const wr=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(o.mip){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,o.mip);gl.generateMipmap(gl.TEXTURE_2D);}gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t;}
const NS=256,noise=new Float32Array(NS*NS);{let amp=.5;for(let f=8;f<=128;f*=2){const g=Array.from({length:f*f},Math.random);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const X=x/NS*f,Y=y/NS*f,i=X|0,j=Y|0;let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const G=(p,q)=>g[(p%f)+(q%f)*f];noise[y*NS+x]+=amp*((G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b);}amp*=.5;}
 const u=new Uint8Array(NS*NS*4);for(let i=0;i<NS*NS;i++){const v=Math.max(0,Math.min(1,(noise[i]/.97-.5)*1.5+.5))*255;u[i*4]=u[i*4+1]=u[i*4+2]=v;u[i*4+3]=255;}var nT=tex(NS,NS,u,{rep:1,mip:6});}
let aT=null,TH=null;
// ---- framebuffers
let T={},RW=0,RH=0;const SM=LIG?0:Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
function fbo(w,hh,depth){const t=tex(w,hh),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let d;if(depth){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,hh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);}return{t,f,w,h:hh,rb:[d]};}
function resize(w,hh){if(w===RW&&hh===RH)return;RW=w;RH=hh;cv.width=w;cv.height=hh;for(const k in T){const x=T[k];if(x.t)gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f);x.rb.forEach(r=>r&&gl.deleteRenderbuffer(r));}
 const mas={rf:fbo(w/(LIG?4:3)|0,hh/(LIG?4:3)|0,true),b1:fbo(w>>2,hh>>2),b2:fbo(w>>2,hh>>2),mi:fbo(320,130,true)};if(!SM){T={sc:fbo(w,hh,true),...mas};return;}
 const f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,SM,gl.RGBA8,w,hh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,SM,gl.DEPTH_COMPONENT24,w,hh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 T={ms:{f,w,h:hh,rb:[c,d]},sc:fbo(w,hh),...mas};}
// ---- matrices
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function camera(pos,dir,roll,fov,asp,off){const z=norm(dir);let x=norm(cross(z,[0,1,0])),y=cross(x,z);const c=Math.cos(roll),s=Math.sin(roll),X=x.map((v,i)=>v*c+y[i]*s),Y=y.map((v,i)=>v*c-x[i]*s);const t=Math.tan(fov/2),n=.25,f=900;
 const Pm=new Float32Array([1/(t*asp),0,0,0,0,1/t,0,0,0,-off,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]),d=(a)=>-(a[0]*pos[0]+a[1]*pos[1]+a[2]*pos[2]);
 const V=new Float32Array([X[0],Y[0],-z[0],0,X[1],Y[1],-z[1],0,X[2],Y[2],-z[2],0,d(X),d(Y),-d(z),1]);return{pos,x:X,y:Y,z,K:[t*asp,t],off,VP:mul(Pm,V),fov,asp,Pm,V};}
const FL=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);
// ---- instancias: rebaja de matriz afin por filas + color/material + tamaño/semilla
function push(list,m,x,y,z,w,hh,l,c,mat,seed){list.push(m[0]*w,m[1]*hh,m[2]*l,m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*w,m[5]*hh,m[6]*l,m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*w,m[9]*hh,m[10]*l,m[8]*x+m[9]*y+m[10]*z+m[11],c[0],c[1],c[2],mat,w,hh,l,seed||0);}
// lo fijo va ordenado de atras hacia adelante: asi se puede dibujar solo el tramo que la camara ve
function ordena(m){const S=m.S,N=S.length/20,q=[];for(let i=0;i<N;i++){const o=i*20,e=(Math.abs(S[o+8])+Math.abs(S[o+9])+Math.abs(S[o+10]))/2;q.push([e>20?-1e9:S[o+11],o]);}q.sort((a,b)=>a[0]-b[0]);const R=new Float32Array(S.length),Z=new Float32Array(N);let g=0;q.forEach((e,i)=>{for(let k=0;k<20;k++)R[i*20+k]=S[e[1]+k];Z[i]=e[0];if(e[0]<-1e8)g++;});m.Z=Z;m.g=g;return R;}
const busca=(Z,a,v)=>{let b=Z.length;while(a<b){const c=(a+b)>>1;if(Z[c]<v)a=c+1;else b=c;}return a;};
function tramo(v,cnt,a,n){if(n<1)return;gl.bindBuffer(gl.ARRAY_BUFFER,v.ib);for(let i=0;i<5;i++)gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,80,a*80+i*16);gl.drawArraysInstanced(gl.TRIANGLES,0,cnt,n);}
function upload(m,k,arr){const v=M[m][k];v.n=arr.length/20;gl.bindBuffer(gl.ARRAY_BUFFER,v.ib);gl.bufferData(gl.ARRAY_BUFFER,k==='st'?ordena(M[m]):new Float32Array(arr),k==='st'?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);}
const spr=new Float32Array(20*1600);let sn=0;const Lp=new Float32Array(24),Lc=new Float32Array(18);
function common(p,env,cam){gl.useProgram(p.p);const u=p.u;if(u.uCam)gl.uniform3fv(u.uCam,cam);if(u.uL)gl.uniform4fv(u.uL,Lp);if(u.uLC)gl.uniform3fv(u.uLC,Lc);if(u.uHp)gl.uniform3fv(u.uHp,env.hp);if(u.uHd)gl.uniform3fv(u.uHd,env.hd);if(u.uT)gl.uniform1f(u.uT,env.t);if(u.uK_)gl.uniform3fv(u.uK_,TH.k);if(u.uMo)gl.uniform4fv(u.uMo,env.mo);if(u.uBd)gl.uniform4fv(u.uBd,env.bd);if(u.uB0)gl.uniform1f(u.uB0,env.b0);if(u.uYaw)gl.uniform1f(u.uYaw,env.yaw);if(u.uPa)gl.uniform4fv(u.uPa,TH.pa);if(u.uPb)gl.uniform4fv(u.uPb,TH.pb);if(u.uN){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,nT);gl.uniform1i(u.uN,0);}}
function pass(t,cam,env,mode){ // 0 normal, 1 reflejo, 2 espejo
 gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,t.w,t.h);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);
 const VP=mode===1?mul(cam.VP,FL):cam.VP,ey=mode===1?[cam.pos[0],-cam.pos[1],cam.pos[2]]:cam.pos;
 const fz=cam.z[2],lado=22+150*Math.abs(cam.z[0])/Math.max(.1,Math.abs(fz)),lejos=(LIG?363:470)/TH.pb[0],z0=cam.pos[2]-(fz>.5?lado:lejos),z1=cam.pos[2]+(fz<-.5?lado:lejos);
 let u;gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 common(P.box,env,ey);gl.uniformMatrix4fv(P.box.u.uVP,false,VP);for(const k in M)for(const j of['st','dy']){const v=M[k][j];if(!v.n)continue;gl.bindVertexArray(v.va);if(j==='dy'){gl.uniform1f(P.box.u.uZo,0);gl.drawArraysInstanced(gl.TRIANGLES,0,M[k].count,v.n);continue;}for(const z of env.zo){gl.uniform1f(P.box.u.uZo,z);const m=M[k],a=busca(m.Z,m.g,z0-z),b=busca(m.Z,m.g,z1-z);if(a===m.g)tramo(v,m.count,0,b);else{tramo(v,m.count,0,m.g);tramo(v,m.count,a,b-a);}}}
 if(mode!==1){common(P.gnd,env,cam.pos);u=P.gnd.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform2f(u.uO,cam.pos[0],cam.pos[2]);gl.uniform2f(u.uS,t.w,t.h);gl.uniform1f(u.uRef,mode===0?1:0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mode===0?T.rf.t:nT);gl.uniform1i(u.uR,1);gl.bindVertexArray(gva);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 gl.depthMask(false);common(P.sky,env,cam.pos);u=P.sky.u;gl.uniform3fv(u.uX,cam.x);gl.uniform3fv(u.uY,cam.y);gl.uniform3fv(u.uZ,cam.z);gl.uniform2fv(u.uK,cam.K);gl.uniform1f(u.uOff,cam.off);gl.uniform1f(u.uF,mode===1?-1:1);gl.bindVertexArray(eva);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
 if(sn){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);common(P.spr,env,ey);u=P.spr.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,aT);gl.uniform1i(u.uA,1);gl.bindVertexArray(sva);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,mode?env.nw:sn);gl.depthMask(true);gl.disable(gl.BLEND);}
 if(t!==T.ms)gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);
}
function fs(p,t,f){gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.f:null);gl.viewport(0,0,t?t.w:RW,t?t.h:RH);gl.useProgram(p.p);f(p.u);gl.bindVertexArray(eva);gl.drawArrays(gl.TRIANGLES,0,3);}
const bt=(i,t,l)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l,i);};
let fr=0;
function render(cam,env,back,mr){fr++;
 for(let i=0;i<6;i++){const l=env.lights[i];Lp.set(l?[l[0],l[1],l[2],l[3]]:[0,-99,0,0],i*4);Lc.set(l?[l[4],l[5],l[6]]:[0,0,0],i*3);}
 gl.bindBuffer(gl.ARRAY_BUFFER,sib);gl.bufferData(gl.ARRAY_BUFFER,spr.subarray(0,sn*20),gl.DYNAMIC_DRAW);
 if(!LIG||fr%2)pass(T.rf,cam,env,1);if(back&&!(LIG?fr%4:fr%2-1))pass(T.mi,back,env,2);pass(T.ms||T.sc,cam,env,0);
 if(T.ms){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.sc.f);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);}
 gl.disable(gl.DEPTH_TEST);const q=T.b1;
 fs(P.down,T.b1,u=>{bt(0,T.sc.t,u.uA);gl.uniform2f(u.uD,1/RW,1/RH);gl.uniform1f(u.uTh,.55);});
 fs(P.down,T.b2,u=>{bt(0,T.b1.t,u.uA);gl.uniform2f(u.uD,1.6/q.w,0);gl.uniform1f(u.uTh,0);});fs(P.down,T.b1,u=>{bt(0,T.b2.t,u.uA);gl.uniform2f(u.uD,0,1.6/q.h);gl.uniform1f(u.uTh,0);});
 fs(P.post,null,u=>{bt(0,T.sc.t,u.uA);bt(1,T.b1.t,u.uB);bt(2,T.mi.t,u.uM);gl.uniform1f(u.uSp,env.blur);gl.uniform1f(u.uT,env.t%10);gl.uniform1f(u.uOff,cam.off);gl.uniform1f(u.uMn,back?1:0);gl.uniform4fv(u.uMr,mr||[0,0,1,1]);});}
return{gl,cv,M,LIG,setTheme(t){TH={k:new Float32Array(t.k.flat()),mo:t.mo,pa:t.pa,pb:t.pb};},noise,NS,resize,camera,push,upload,render,setAtlas(c){aT=tex(0,0,c,{mip:4});},spr,get sn(){return sn;},set sn(v){sn=v;},norm};
})();
