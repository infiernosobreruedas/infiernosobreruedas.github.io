'use strict';
// Motor 3D (WebGL2) de Mision: Los Bronces. Mundo: u = lateral del camino, z = avance.
const MOTOR = (() => {
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
if (!gl) return null;

// ---- forma del camino (iguales en JS y en GLSL)
let tema = 0;
const ENT = 8900, plaza = z => ss(ENT - 130, ENT - 60, z);
const bend = z => tema >= 3 ? 16 * Math.sin(z * .0038) + 5 * Math.sin(z * .0091 + 1.3) - 4.82 : tema === 2 ? 40 * Math.sin(z * .0055) + 12 * Math.sin(z * .0135 + 1.3) - 11.56 : 26 * Math.sin(z * .0045) + 9 * Math.sin(z * .0123 + 1.3) - 8.67;
const hgt = z => 2.2 * Math.sin(z * .0105) + 1.1 * Math.sin(z * .023 + 2);
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const terr = (u, z) => tema >= 3 ? hgt(z) : tema === 2 ? hgt(z) + (u < 0 ? ss(9 + 21 * plaza(z), 58 + 21 * plaza(z), -u) * (34 + 9 * Math.sin(z * .021) + 7 * Math.sin(z * .047 - u * .09)) : -ss(8.4 + 20 * plaza(z), 46 + 20 * plaza(z), u) * (15 + 2 * Math.sin(z * .03))) : hgt(z) + ss(12, 70, Math.abs(u)) * (3 + 3.5 * Math.sin(z * .013 + u * .02) + 2.4 * Math.sin(u * .05 + z * .021));
const GEO = `
uniform float uTe;
float bend(float z){if(uTe>2.5)return 16.*sin(z*.0038)+5.*sin(z*.0091+1.3)-4.82;if(uTe>1.5)return 40.*sin(z*.0055)+12.*sin(z*.0135+1.3)-11.56;return 26.*sin(z*.0045)+9.*sin(z*.0123+1.3)-8.67;}
float hgt(float z){return 2.2*sin(z*.0105)+1.1*sin(z*.023+2.);}
float plz(float z){return smoothstep(8770.,8840.,z);}
float terr(float u,float z){if(uTe>2.5)return hgt(z);float e=20.*plz(z);if(uTe>1.5)return hgt(z)+(u<0.?smoothstep(9.+e,58.+e,-u)*(34.+9.*sin(z*.021)+7.*sin(z*.047-u*.09)):-smoothstep(8.4+e,46.+e,u)*(15.+2.*sin(z*.03)));return hgt(z)+smoothstep(12.,70.,abs(u))*(3.+3.5*sin(z*.013+u*.02)+2.4*sin(u*.05+z*.021));}
`;
const COM = `#version 300 es
precision highp float;
uniform vec3 uCam;uniform float uT;uniform sampler2D uN;uniform vec4 uL[8];uniform vec3 uLC[8];uniform int uNL;uniform float uNo,uF4,uUr;uniform vec4 uDe;uniform vec3 uHp,uHd;
const vec3 SUN=vec3(.375,.075,.924);
float nz(vec2 p){return texture(uN,p).r;}
bool dentro(vec3 p){return uNo<1.5&&p.z>uDe.x&&abs(p.x)<uDe.y&&p.z<uDe.z&&p.y<5.3;}
vec3 amb(vec3 p,vec3 n){if(uUr>.5)return mix(vec3(.34,.31,.34),vec3(.60,.72,1.02),n.y*.5+.5)+vec3(.42,.24,.10)*max(dot(n,normalize(vec3(-.55,.2,-.75))),0.);if(uF4>1.5)return dentro(p)?mix(vec3(.30,.42,.40),vec3(.55,.74,.68),n.y*.5+.5):mix(vec3(.40,.47,.47),vec3(.80,.88,.95),n.y*.5+.5);if(uNo>1.5||(uF4>.5&&!dentro(p)))return mix(vec3(.19,.21,.27),vec3(.48,.55,.72),n.y*.5+.5)*(uF4>.5?1.35:1.);return dentro(p)?mix(vec3(.34,.32,.31),vec3(.72,.69,.65),n.y*.5+.5)*(uF4>.5?(p.z>uDe.w?vec3(.42,.62,.50):vec3(.50,.50,.46)):vec3(p.z>uDe.w?.60:1.)):mix(vec3(.24,.21,.28),vec3(.50,.52,.74),n.y*.5+.5);}
vec3 sky(vec3 d){float h=max(d.y,0.);if(uUr>.5){float w=max(dot(normalize(d.xz+1e-4),vec2(.42,.91)),0.);vec3 hz=mix(vec3(.46,.50,.68),vec3(1.25,.72,.42),w*w*w);vec3 c=mix(hz,vec3(.26,.36,.66),smoothstep(0.,.22,h));return mix(c,vec3(.05,.10,.27),smoothstep(.12,.80,h));}if(uF4>1.5)return mix(vec3(.09,.18,.165),vec3(.03,.05,.055),smoothstep(0.,.55,h));if(uNo>1.5||uF4>.5)return mix(vec3(.32,.38,.50),vec3(.075,.095,.155),smoothstep(0.,.5,h));if(uNo>.5){vec3 c=mix(vec3(.62,.30,.30),vec3(.24,.20,.36),smoothstep(0.,.24,h));return mix(c,vec3(.07,.09,.19),smoothstep(.12,.75,h));}
 float s=max(dot(normalize(d.xz+1e-4),normalize(SUN.xz)),0.);float s2=s*s;
 vec3 hz=mix(vec3(.42,.21,.27),vec3(1.5,.56,.15),s2*s2),md=mix(vec3(.24,.16,.30),vec3(.72,.29,.36),s2),up=vec3(.115,.10,.23);
 vec3 c=mix(hz,md,smoothstep(0.,.17,h));return mix(c,up,smoothstep(.10,.62,h));}
vec3 fogc(vec3 d){if(uUr>.5)return sky(normalize(vec3(d.x,.03,d.z)))*.62;if(uF4>1.5)return sky(normalize(vec3(d.x,.03,d.z)))*.75;if(uF4>.5)return sky(normalize(vec3(d.x,.03,d.z)))*vec3(.40,.58,.42);return sky(normalize(vec3(d.x,.03,d.z)))*vec3(.42,.40,.46);}
float fogf(float D){return 1.-exp(-pow(D*(uUr>.5?.00125:uF4>.5?.0085:uNo>1.5?.0036:uNo>.5?.0042:.0034),1.6));}
vec3 lamps(vec3 p,vec3 n,vec3 al){vec3 c=vec3(0);
 for(int i=0;i<8;i++){if(i>=uNL)break;vec3 q=uL[i].xyz-p;float d=dot(q,q);c+=uLC[i]*al*uL[i].w/(d+4.)*(max(dot(n,q*inversesqrt(d)),0.)*.8+.2);}
 vec3 h=p-uHp;float D=length(h);h/=D;float s=smoothstep(.90,.985,dot(h,uHd));return c+vec3(1.,.78,.5)*s*al*(max(dot(n,-h),0.)*.7+.35)*420./(D*D+190.);}
vec3 tone(vec3 c){c=1.-exp(-c*1.75);return c;}
`;
const FULL = `#version 300 es
out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,.99999,1.);}`;
function prog(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
  return { p, u };
}
const P = {
sky: prog(FULL, COM + `in vec2 uv;uniform vec3 uX,uY,uZ;uniform vec2 uK;out vec4 o;
void main(){vec2 q=uv*2.-1.;vec3 d=normalize(uX*q.x*uK.x+uY*q.y*uK.y+uZ);vec3 c=sky(d);float sd=max(dot(d,normalize(SUN)),0.);
 vec2 k=d.xz/(max(d.y,0.)+.13);float n=nz(k*vec2(.035,.075)+uT*.0006)*.62+nz(k*vec2(.11,.23)+.3)*.38;float cl=smoothstep(.46,.72,n)*smoothstep(.015,.12,d.y);
 vec3 lit=mix(vec3(.50,.20,.30),vec3(1.7,.62,.30),pow(sd,3.));c=mix(c,mix(lit,vec3(.10,.08,.17),smoothstep(.55,.85,n)*.75),cl*.85);
 if(uUr>.5){ // atardecer con la cordillera nevada
  c=sky(d);float cu=smoothstep(.44,.74,n)*smoothstep(.03,.2,d.y);c=mix(c,mix(vec3(.62,.42,.42),vec3(.13,.16,.28),smoothstep(.0,.42,d.y)),cu*.75);float az=atan(d.x,d.z);
  for(int i=0;i<2;i++){float f=float(i);float r1=1.-abs(nz(vec2(az*(.55+.3*f)+f*.4+.13,.21+f*.3))*2.-1.),r2=1.-abs(nz(vec2(az*(1.5+f),.47+f*.2))*2.-1.),r3=1.-abs(nz(vec2(az*4.3,.8))*2.-1.);float H=(.045-.012*f)+(.13-.055*f)*r1*r1+.052*r2+.016*r3;if(d.y<H){float q=nz(vec2(az*4.2+f,d.y*13.+f*3.))*.6+nz(vec2(az*15.,d.y*38.))*.4;float fi=nz(vec2(az*9.+d.y*5.,d.y*24.))*.5+nz(vec2(az*26.-d.y*9.,d.y*60.))*.3+nz(vec2(az*60.,d.y*120.))*.2;float ni=(1.-f)*smoothstep(.0,.16,fi-.62+(d.y/H-.35)*.62);vec3 m=mix(vec3(.10,.13,.22)*(.7+.6*q),vec3(.82,.80,.88)*(.62+.55*q),ni);c=mix(m,fogc(d),.24+.20*f+.35*(1.-smoothstep(0.,.10,d.y)));}}
  o=vec4(tone(c),1.);return;}
 if(uF4>1.5){float az=atan(d.x,d.z);float q=nz(vec2(az*5.,d.y*7.))*.5+nz(vec2(az*13.,d.y*21.))*.32+nz(vec2(az*24.,d.y*36.))*.10+.04;float gr=abs(nz(vec2(az*4.+3.,d.y*6.+az))-.5);c=mix(vec3(.022,.032,.034),vec3(.115,.155,.155),smoothstep(.30,.80,q));c+=vec3(.05,.55,.12)*(1.-smoothstep(.0,.022,gr))*smoothstep(.55,.8,q)*.6;c=mix(c,fogc(d),.35*(1.-smoothstep(0.,.5,abs(d.y))));o=vec4(tone(c),1.);return;}
 if(uNo>1.5||uF4>.5){c=sky(d)*(.35+1.25*n);float az=atan(d.x,d.z);for(int i=0;i<2;i++){float f=float(i);float H=.21-.075*f+(.30-.10*f)*(nz(vec2(az*(.24+.17*f)+f*.4,.2+f*.3))-.42)+.022*(nz(vec2(az*(2.3+f*3.),.5))-.5);if(d.y<H){float q=nz(vec2(az*3.6+f,d.y*11.+f*3.))*.65+nz(vec2(az*13.,d.y*34.))*.35;vec3 m=mix(vec3(.045,.055,.08),vec3(.27,.32,.42),smoothstep(.44,.80,q+(d.y/H-.62)*.42));c=mix(m*(.75+.25*f),fogc(d),.50-.28*f);}}o=vec4(tone(c),1.);return;}
 if(uNo>.5){c=sky(d);c*=.55+.9*n;o=vec4(tone(c),1.);return;}
 c+=vec3(1.6,.62,.16)*pow(sd,28.)*.55+vec3(2.2,1.2,.45)*pow(sd,420.)*.9+vec3(6.,4.4,2.4)*smoothstep(.99955,.9998,sd);
 float az=atan(d.x,d.z);
 for(int i=0;i<3;i++){float f=float(i);float H=.075-.021*f+(.075-.017*f)*(nz(vec2(az*(.16+.10*f)+f*.31,.13+f*.2))-.42)+.006*(nz(vec2(az*(3.+f*2.),.5))-.5);
  float tr=.004*step(1.5,f)*nz(vec2(az*22.,.7));if(d.y<H+tr){vec3 m=mix(vec3(.035,.03,.055),fogc(d)*1.25,.62-.23*f);m*=.8+.4*nz(vec2(az*2.,d.y*9.+f));c=m;}}
 o=vec4(tone(c),1.);}`),
gnd: prog(`#version 300 es
layout(location=0)in vec2 a;uniform mat4 uVP;uniform float uZ0;` + GEO + `out vec3 wp;out vec2 q;
void main(){q=vec2(a.x,a.y+uZ0);wp=vec3(a.x+bend(q.y),terr(a.x,q.y),q.y);gl_Position=uVP*vec4(wp,1.);}`,
COM + GEO + `in vec3 wp;in vec2 q;uniform float uHw;out vec4 o;
void main(){vec3 d=wp-uCam;float D=length(d);d/=D;float lod=clamp(1.-D/70.,0.,1.);
 float a=nz(q*.013),b=nz(q*.09),c=nz(q*.7),e=nz(q*2.7+.4);float au=abs(q.x);
 float dz=2.;vec3 N=normalize(vec3(-(terr(q.x+dz,q.y)-terr(q.x-dz,q.y))/(2.*dz),1.,-(terr(q.x,q.y+dz)-terr(q.x,q.y-dz))/(2.*dz)));
 if(uTe>3.5){ // puente de luz de la nave
  if(au>7.)discard;vec2 h=abs(fract(q*vec2(.5,.29)+vec2(step(1.,mod(q.y*.29,2.))*.5,0.))-.5);float li=smoothstep(.43,.49,max(h.x,h.y));float bo=smoothstep(6.2,6.8,au);float ce=smoothstep(.12,.0,abs(au-2.2))*step(fract(q.y/8.),.5);float pu=.5+.5*sin(uT*5.-q.y*.09);
  vec3 col=vec3(.010,.030,.034)+vec3(.05,.55,.30)*li*(.10+.35*pu*pu)+vec3(.15,1.2,.55)*(bo*(.7+.5*pu)+ce*.45);vec3 n2=normalize(vec3((c-.5)*.06,1.,(e-.5)*.06));vec3 r=reflect(d,n2);r.y=abs(r.y);float fr=.10+.9*pow(1.-max(-d.y,0.),4.);vec3 rf=sky(r);
  for(int i=0;i<8;i++){if(i>=uNL)break;vec3 k=uL[i].xyz-wp;float L=length(k);k/=L;rf+=uLC[i]*uL[i].w/(L*L*.35+22.)*pow(max(dot(normalize(r.xz),normalize(k.xz)),0.),200.)*smoothstep(-.35,.3,r.y-k.y+.35)*7.;}
  col=mix(col,rf,fr*.45);o=vec4(tone(mix(col,fogc(d),fogf(D))),1.);return;}
 if(uTe>2.5){ // avenida mojada, veredas y cruces
  float zz=mod(q.y,160.);float cz=1.-smoothstep(6.,6.3,abs(zz-6.5));float seg=smoothstep(-21.4,-21.2,q.x)*(1.-smoothstep(-8.4,-8.2,q.x));float ro=max(max(1.-smoothstep(6.9,7.1,au),seg),cz);float pl_=smoothstep(2985.,2990.,q.y)*(1.-smoothstep(3150.,3155.,q.y))*step(7.1,q.x);vec2 f=abs(fract(q/1.6)-.5);
  vec3 ve=vec3(.15,.145,.155)*(.6+.5*c*lod+.3*b)*(max(f.x,f.y)>.485?.55:1.);vec3 as=vec3(.058,.058,.068)*(.65+.5*c*lod+.25*b);
  float ln=(1.-step(.08,abs(au-2.15)))*step(fract(q.y/8.),.45)+(1.-step(.07,abs(au-6.2)))+(1.-step(.08,min(abs(q.x+12.6),abs(q.x+17.))))*step(fract(q.y/8.),.45);float ce=step(abs(zz-16.),1.6)*step(fract(q.x/1.1),.5)*step(au,6.);as=mix(as,vec3(.60,.60,.62),min(ln*(1.-cz)+ce,1.)*(.5+.4*e));
  ve=mix(ve,vec3(.33,.30,.26)*(.7+.4*b+.2*c)*(max(f.x,f.y)>.485?.7:1.),pl_);vec3 al=mix(ve,as,ro);float pu=.22+.66*ro*smoothstep(.34,.58,nz(q*vec2(.10,.032)));vec3 n2=normalize(vec3((c-.5)*.09,1.,(e-.5)*.09));
  vec3 col=al*amb(wp,n2)*1.5+lamps(wp,n2,al);vec3 r=reflect(d,n2);r.y=abs(r.y);float fr=.10+.90*pow(1.-max(-d.y,0.),4.);vec3 rf=sky(r)*.9;
  for(int i=0;i<8;i++){if(i>=uNL)break;vec3 k=uL[i].xyz-wp;float L=length(k);k/=L;rf+=uLC[i]*uL[i].w/(L*L*.35+22.)*pow(max(dot(normalize(r.xz),normalize(k.xz)),0.),200.)*smoothstep(-.35,.3,r.y-k.y+.35)*7.;}
  col=mix(col,rf,pu*fr*.9);o=vec4(tone(mix(col,fogc(d),fogf(D))),1.);return;}
 if(uNo>1.5){ // cordillera: asfalto mojado, roca, nieve y agua contaminada
  float bs=wp.y-hgt(q.y);vec3 al=mix(vec3(.07,.068,.075),vec3(.19,.18,.185),smoothstep(.3,.75,b*.55+c*.45))*(.55+.7*c*mix(1.,.5+e,lod));al=mix(al,vec3(.05,.058,.038)*(.5+c),smoothstep(.5,.62,a)*.6*step(bs,14.));
  float cr=abs(nz(q*vec2(.05,.11)+wp.y*.03)-.5);al*=.45+.55*smoothstep(0.,.05,cr);float nv=smoothstep(.50,.64,b*.5+a*.3+c*.2+clamp((bs-9.)*.012,-.3,.22));al=mix(al,vec3(.40,.44,.51)*(.6+.5*c),nv*step(.5,bs)*.75);
  vec3 em=vec3(0);float pu=0.,ez=plz(q.y),ro=1.-smoothstep(5.95+15.*ez,6.25+17.*ez,au);if(ro>0.){vec3 as=vec3(.062,.064,.072)*(.65+.5*c*lod+.25*b);float ln=(1.-step(.075,abs(au-5.55)))+(1.-step(.07,abs(au-.13)));as=mix(as,mix(vec3(.62,.60,.56),vec3(.72,.50,.10),step(au,1.)),min(ln,1.)*(.55+.45*e));al=mix(al,as,ro);pu=ro*(.40+.60*smoothstep(.38,.60,nz(q*vec2(.10,.032))));}
  vec3 n2=normalize(N+vec3((c-.5)*.9+(e-.5)*.7*lod,0.,(nz(q*.7+.5)-.5)*.9)*(1.-ro)*(.4+.6*lod)+vec3((c-.5)*.10,0.,(e-.5)*.10)*ro);
  bool ag=q.x>40.+20.*plz(q.y);float ve=smoothstep(uHw,uHw+260.,q.y);if(ag){al=vec3(.02);pu=.9;n2=normalize(vec3((nz(q*.12+uT*.02)-.5)*.3,1.,(nz(q*.12-uT*.03)-.5)*.3));em=mix(vec3(.01,.02,.03),vec3(.05,.62,.16)*(.35+.9*nz(q*.03+uT*.004)),ve);}
  vec3 col=al*amb(wp,n2)*1.55+lamps(wp,n2,al)+em;vec3 r=reflect(d,n2);r.y=abs(r.y);float fr=.10+.90*pow(1.-max(-d.y,0.),4.);vec3 rf=sky(r)*1.1;
  for(int i=0;i<8;i++){if(i>=uNL)break;vec3 k=uL[i].xyz-wp;float L=length(k);k/=L;rf+=uLC[i]*uL[i].w/(L*L*.35+22.)*pow(max(dot(normalize(r.xz),normalize(k.xz)),0.),220.)*smoothstep(-.35,.3,r.y-k.y+.35)*7.;}
  col=mix(col,rf,pu*fr*.9);o=vec4(tone(mix(col,fogc(d),fogf(D))),1.);return;}
 // pasto
 vec3 gr=mix(vec3(.055,.062,.022),vec3(.17,.125,.045),smoothstep(.35,.7,a*.6+b*.4));gr*=.45+.9*c*mix(1.,.55+.9*e,lod);
 float far=smoothstep(24.,60.,au);gr=mix(gr,gr*vec3(.75,.8,.7),far*step(.5,fract(a*3.)));
 // camino de tierra
 float ed=5.4+(b-.5)*1.8+(c-.5)*.8;float rd=1.-smoothstep(ed-.9,ed+.5,au);
 float ru=smoothstep(.55,.0,abs(au-1.55+(a-.5)*.7));float md=smoothstep(1.,.1,au)*smoothstep(.45,.6,b);
 vec3 dr=vec3(.115,.078,.052)*(.5+.75*b+.55*(c-.5)*(.4+lod)+.5*(e-.5)*lod);dr*=1.-.38*ru;dr=mix(dr,gr*1.1,md*.55);
 float pu=smoothstep(.62,.68,nz(q*vec2(.085,.034)+.2)+.10*ru-.02)*rd;dr=mix(dr,vec3(.03,.022,.018),pu*.85);
 // asfalto al final
 float hw=smoothstep(uHw,uHw+14.,q.y);vec3 as=vec3(.055,.052,.056)*(.75+.5*c*lod+.2*b);
 float ln=(1.-step(.09,abs(au-5.0)))+(1.-step(.09,au))*step(fract(q.y/9.),.45);as=mix(as,vec3(.72,.62,.42),ln*(.6+.4*e));dr=mix(dr,as,hw);pu*=1.-hw;
 vec3 al=mix(gr,dr,mix(rd,1.-smoothstep(5.7,6.1,au),hw));
 vec3 n2=normalize(N+vec3((c-.5)*.55+(e-.5)*.5*lod,0.,(nz(q*.7+.5)-.5)*.55)*(1.-pu)*(.35+.65*lod));
 vec3 S=normalize(SUN+vec3(0.,.10,0.));
 vec3 col=al*(vec3(.36,.30,.46)*(n2.y*.5+.5)+vec3(2.6,1.25,.52)*max(dot(n2,S),0.)*1.25)+lamps(wp,n2,al);
 col+=vec3(.9,.42,.14)*pow(max(dot(d,S),0.),5.)*.05*(1.-rd)*e; // pasto a contraluz
 vec3 r=reflect(d,normalize(vec3((c-.5)*.05,1.,(e-.5)*.05)));r.y=abs(r.y);float fr=.12+.88*pow(1.-max(-d.y,0.),4.);
 vec3 rf=sky(r)+vec3(3.,1.5,.55)*pow(max(dot(r,normalize(SUN)),0.),60.);col=mix(col,rf*.95,pu*fr);col+=rf*(rd*(.05+.10*c)*(1.-pu)+hw*.05)*fr;
 col*=1.-.35*smoothstep(1.8,.0,abs(au-ed-.3))*rd;
 o=vec4(tone(mix(col,fogc(d),fogf(D))),1.);}`),
mesh: prog(`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec4 c;layout(location=3)in vec4 r0;layout(location=4)in vec4 r1;layout(location=5)in vec4 r2;layout(location=6)in vec4 t;
uniform mat4 uVP;uniform float uFl;out vec3 wp,n,l,ln;out vec4 col;flat out vec4 ti;
void main(){vec4 q=vec4(a,1.);wp=vec3(dot(r0,q),dot(r1,q),dot(r2,q));n=vec3(dot(r0.xyz,b),dot(r1.xyz,b),dot(r2.xyz,b));l=a;ln=b;col=c;ti=t;gl_Position=uVP*vec4(wp.x,wp.y*uFl,wp.z,1.);}`,
COM + `uniform sampler2D uG,uM;uniform float uFl;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}in vec3 wp,n,l,ln;in vec4 col;flat in vec4 ti;uniform sampler2D uF;out vec4 o;
void main(){if(uFl<0.&&wp.y<0.)discard;vec3 d=wp-uCam;float D=length(d);d/=D;vec3 N=normalize(n);if(dot(N,d)>0.)N=-N;int m=int(col.a*10.+.5);
 if(m==12||m==13||m==16||m==17){bool al_=m==17;if(al_)m=16;vec4 t=m==16?texture(uM,col.rg):texture(uG,col.rg);if(t.a<.45)discard;vec3 p=-log(max(1.-t.rgb*.96,.02))/1.75;if(m==16)p=p/(1.+p*.55)*(al_?1.0:.80);float re=m==13?smoothstep(.35,.75,p.r-p.g*1.4)*2.:m==16?smoothstep(.10,.45,p.g-max(p.r*.8,p.b*1.4))*1.5:0.;vec3 a=amb(wp,N);if(al_)a=mix(a,vec3(dot(a,vec3(.33))),.85)*1.0;vec3 c=p*(a*(m==12?1.9:2.6)+(m==12?.30:.26)+re)+lamps(wp,N,p)*(m==16?.38:.75);c+=vec3(.30,.36,.55)*pow(1.-max(dot(-d,N),0.),2.5)*.45;c=mix(c,vec3(1.4,.1,.06)*(.3+p.g),ti.a);o=vec4(tone(mix(c,fogc(d),fogf(D))),1.);return;}vec3 al=col.rgb*ti.rgb;vec3 em=vec3(0);float glo=0.;
 vec3 fl=fwidth(l);
 float g=nz(l.zy*.23+l.x*.11)*.6+nz(l.xz*1.1+l.y*.4)*.4;
 if(m==2){em=col.rgb*3.2*ti.rgb;al*=.1;}
 else if(m==1||m==4){glo=.55;al*=.6+.7*g;al=mix(al,vec3(.10,.065,.04)*(.5+g),smoothstep(.62,.15,l.y)*smoothstep(.35,.6,g)*.8);}
 else if(m==3){glo=.9;al=vec3(.012);}
 else if(m==5){float k=fract(l.y*4.2);al*=(.55+.8*nz(vec2(l.x+l.z,floor(l.y*4.2)*.37)*.31))*(k<.09?.3:1.);}
 else if(m==6){al*=.6+.45*sin((l.x+l.z*0.)*0.+l.z*11.);al*=.6+.8*g;glo=.25;}
 else if(m==7){al*=.35+1.3*nz(vec2(l.y*.9,atan(l.x,l.z)*.4));}
 else if(m==8){vec2 q=abs(N.y)>.6?l.xz:abs(N.x)>.6?l.zy:l.xy;vec2 f=abs(fract(q/vec2(2.4,1.6))-.5);al*=(.6+.55*nz(q*.13)+.3*nz(q*.9))*(f.x>.494||f.y>.492?.45:1.);glo=.15;}
 else if(m==9){vec2 q=vec2(abs(N.x)>.6?l.z:l.x,l.y);vec2 c=q/vec2(1.7,2.9),i=floor(c),f=fract(c);float k=hh(i),pi=hh(vec2(i.y,3.));bool w=f.x>.07&&f.x<.93&&f.y>.2&&f.y<.92&&abs(N.y)<.5;al*=.8;glo=.12;if(w){al=vec3(.01);glo=.6;float on=step(.70-.35*step(.8,pi),k);em=mix(vec3(1.,.72,.36),vec3(.62,.80,1.),step(.86,k))*on*(.16+.45*hh(i.yx))*(.55+.45*f.y)*(1.-.4*step(.46,abs(f.x-.5)));}}
 else if(m==10){vec2 q=abs(N.x)>.6?l.zy:l.xy;al*=.55+.9*nz(vec2(q.x*.9,q.y*.06));glo=.25;}
 else if(m==11){al*=.86+.22*nz(l.xz*.2+l.y*.3);glo=.08;}
 else if(m==15){vec2 q=(abs(N.y)>.6?l.xz:abs(N.x)>.6?l.zy:l.xy)*vec2(2.1,2.9),i=floor(q),f=fract(q);float A=9.,B=9.,I=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),h=vec2(hh(i+g),hh(i+g+17.3));float k=length(g+h*.8+.1-f);if(k<A){B=A;A=k;I=hh(i+g+5.1);}else B=min(B,k);}al*=(.45+.8*I)*(.25+.75*smoothstep(.03,.22,B-A))*(.8+.4*g);}
 else if(m==14){al*=.7+.5*g;glo=.35;}
 else if(m>17){vec3 L=normalize(ln);float sd=fract(ti.r*17.3+ti.g*9.1+ti.b*5.7);al=col.rgb*dot(ti.rgb,vec3(.33))*(m==18?vec3(1.):mix(vec3(1.16,1.,.76),vec3(1.02,1.,.92),fract(sd*5.3)))*(.50+.34*sd);
  if(m==21){al*=.72+.4*g;glo=.05;}else if(abs(L.y)>.5){al*=.35+.4*g;glo=.04;}
  else{vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec2 q=vec2(dot(l.xz,vec2(L.z,-L.x)),l.y),pw=vec2(max(fl.x,fl.z),fl.y);vec2 vd=vec2(dot(d,T),d.y)/max(-dot(d,N),.14);
   vec2 ce=m==18?vec2(1.55,3.3):m==19?vec2(2.5,3.1):vec2(4.25,3.9),lo=m==18?vec2(.025,.03):m==19?vec2(.21,.27):vec2(.05,.07),hi=m==18?vec2(.975,.97):m==19?vec2(.79,.85):vec2(.95,.76);float rec=m==18?.05:m==19?.30:.42;
   vec2 c0=q/ce,i=floor(c0),f=fract(c0),px=min(pw/ce,vec2(.3))*.8+.002;vec2 A=smoothstep(lo-px,lo+px,f)*(1.-smoothstep(hi-px,hi+px,f));float ven=A.x*A.y;vec2 f2=f+vd*rec/ce;vec2 B=smoothstep(lo-px,lo+px,f2)*(1.-smoothstep(hi-px,hi+px,f2));float vid=ven*B.x*B.y;
   float k=hh(i+floor(sd*91.)),k2=hh(i.yx+floor(sd*57.)+3.),man=nz(vec2(q.x*.35,q.y*.045)+sd);
   if(m==18)al*=.8+.4*man;else{float ju=smoothstep(px.y+.012,.004,abs(f.y-.06));al*=(.62+.55*man)*(.86+.28*nz(q*.31+sd))*(1.-.35*ju*step(px.y,.05));al*=1.-.32*smoothstep(lo.y,.0,f.y)*A.x*nz(vec2(q.x*1.7,q.y*.1));al*=mix(.62,1.,smoothstep(0.,3.,q.y));}
   al=mix(al,al*.38,ven*(1.-vid));glo=.05;
   if(vid>.01){vec3 rn=normalize(N+T*(k-.5)*.035+vec3(0.,(k2-.5)*.03,0.));vec3 r=reflect(d,rn);float aa=atan(r.x,r.z)*7.;float ho=uFl<0.?0.:.07+.20*hh(vec2(floor(aa),7.))+.05*hh(vec2(floor(aa*3.),2.));r.y=abs(r.y);vec3 re=vec3(.16,.19,.28);if(uFl>0.&&(m==18||D<150.))re=mix(vec3(.050,.052,.07),sky(r),smoothstep(ho-.012,ho+.012,r.y));float fr=(m==18?.30:.12)+.62*pow(1.-max(dot(-d,rn),0.),3.);
    vec3 in_=vec3(.012,.014,.018);bool ce_=m==20&&k<.45;float on=m==20?1.:step(m==18?.62:.56,k);
    if(ce_){float on2=sin(q.y*42.);in_=vec3(0.);fr=0.;al=mix(al,vec3(.17,.18,.19)*(.7+.3*on2*step(pw.y,.05))*(.45+.9*nz(q*.21+k)),vid);}
    else{if(on>.5){vec3 lu=(k2<.72?vec3(1.,.70,.38):vec3(.72,.86,1.))*(m==20?.95:.34+.38*k2);
      if(uFl>0.&&D<70.){vec3 p=vec3(f2*ce,0.),v=vec3(vd,1.);float dp=m==20?5.:3.4;vec3 t3=vec3(((v.x>0.?ce.x:0.)-p.x)/(abs(v.x)<.001?.001:v.x),((v.y>0.?ce.y:0.)-p.y)/(abs(v.y)<.001?.001:v.y),dp);float tt=min(t3.x,min(t3.y,t3.z));p+=v*tt;float so=tt==t3.y?(v.y>0.?1.15:.32):tt==t3.z?.72:.52;so*=1.-.45*p.z/dp;if(tt==t3.z){float mu=hh(vec2(floor(p.x*1.4),i.x+i.y*7.));if(p.y<.5+mu*1.5)so*=.28+.3*mu;}else if(tt==t3.y&&v.y>0.&&abs(p.x-ce.x*.5)<.25&&abs(fract(p.z*.6)-.5)<.3)so=2.2;in_=lu*so;}else in_=lu*.55;
      if(m<20&&k2>.35&&k2<.62){float cu=.75+.25*sin(q.x*26.);in_=mix(in_,lu*.62*cu,step(abs(f2.x-.5),.5)*step(fract(k*13.)*.45,abs(f2.x-.5)));}}
     else if(m==19&&k2>.5)in_=vec3(.06,.06,.065)*(.75+.25*sin(q.x*24.));
     float ma=m==18?smoothstep(.215+px.y,.205,f2.y):smoothstep(.018+px.x,.008,min(abs(f2.x-.5),m==20?9.:9.));if(m==18){in_=mix(in_,vec3(.02,.025,.032),ma);}else{in_*=1.-.85*ma;fr*=1.-ma;}
     al=mix(al,vec3(.01),vid);em=(in_+re*fr*(m==18?vec3(.56,.76,1.02):vec3(.85,.92,1.)))*vid;glo=mix(glo,0.,vid);}}
   if(m==20){float le=smoothstep(.79,.80,f.y)*(1.-smoothstep(.955,.965,f.y))*A.x;vec3 cl=k2<.22?vec3(.42,.07,.05):k2<.42?vec3(.05,.13,.26):k2<.6?vec3(.60,.42,.20):vec3(.10,.10,.105);al=mix(al,cl*.35,le);em+=cl*le*(k<.45?.03:k2<.6?.5:.12)*(1.-.5*abs(f.y-.88)*8.);}
  }}
 else al*=.55+.9*g;
 al=mix(al,vec3(.012),ti.a);
 vec3 S=normalize(SUN+vec3(0.,.12,0.));
 vec3 c=uNo>.5?al*amb(wp,N)*1.5+lamps(wp,N,al):al*(mix(vec3(.10,.075,.085),vec3(.36,.30,.46),N.y*.5+.5)+vec3(3.,1.35,.55)*pow(max(dot(N,S),0.),.8))+lamps(wp,N,al);
 float f=pow(1.-max(dot(-d,N),0.),3.);vec3 r=reflect(d,N);r.y=abs(r.y);
 if(uNo>.5&&dentro(wp))c+=vec3(.5,.47,.42)*glo*(.05+.4*f);else if(glo>.055||uNo<.5)c+=sky(r)*glo*(.07+.75*f)*(1.-ti.a*.8);if(uNo<.5)c+=vec3(1.5,.62,.22)*f*max(dot(d,S),0.)*.35;
 if(m==4){vec3 q=normalize(ln);float w=smoothstep(.12,.42,max(-q.z,q.y*1.2))*smoothstep(3.0,2.5,l.z+2.475);float Z=l.z+2.475+3.4;vec2 uv=vec2(845.+1060.*l.x/Z,403.+1060.*(1.54-l.y)/Z);uv=(uv-vec2(525.,390.))/vec2(640.,410.);
  vec3 p=texture(uF,uv).rgb;p=-log(max(1.-p*.97,.02))/1.75;float re=smoothstep(.25,.6,p.r-p.g*1.5);p=p*(1.+re*(1.2+ti.r*0.));vec3 pl=p*.95+c*.12+lamps(wp,N,p*.6);c=mix(c,mix(pl,vec3(.012),ti.a),w);}
 o=vec4(tone(mix(c+em,fogc(d),fogf(D)*(m==2?.45:1.))),1.);}`),
spr: prog(`#version 300 es
layout(location=0)in vec2 a;layout(location=1)in vec4 p;layout(location=2)in vec4 s;layout(location=3)in vec4 c;
uniform mat4 uVP;uniform vec3 uX,uY;uniform float uT,uFl;uniform vec3 uCam;out vec2 uv;out vec4 col;out vec3 wp;flat out float md;
void main(){float m=floor(p.w+.5);vec3 R=uX,U=uY;vec2 k=a;
 if(m<.5){vec3 v=p.xyz-uCam;R=normalize(vec3(v.z,0.,-v.x));U=vec3(0.,1.,0.);k.x+=.018*a.y*sin(uT*1.7+p.x)/max(s.x,.5)*2.;}
 else if(m>2.5&&m<3.5){R=vec3(cos(s.z),0.,-sin(s.z));U=vec3(sin(s.z),0.,cos(s.z));k.y-=.5;}
 else if(m>3.5){R=vec3(cos(s.z),0.,-sin(s.z));U=vec3(0.,1.,0.);}
 else{k.y-=.5;float C=cos(s.z),S=sin(s.z);vec2 K=k*s.xy;k=vec2(K.x*C-K.y*S,K.x*S+K.y*C)/s.xy;}
 wp=p.xyz+R*k.x*s.x+U*k.y*s.y;float cl=s.w;vec2 t=vec2(a.x+.5,1.-a.y);if(c.w<0.)t.x=1.-t.x;
 uv=cl<3.5?vec2((cl+t.x)*.25,t.y*.5):vec2((mod(cl-4.,8.)+t.x)*.125,.5+(floor((cl-4.)/8.)+t.y)*.25);col=vec4(c.rgb,abs(c.w));md=m;gl_Position=uVP*vec4(wp.x,wp.y*uFl,wp.z,1.);}`,
COM + `in vec2 uv;in vec4 col;in vec3 wp;flat in float md;uniform sampler2D uA;uniform float uCut;out vec4 o;
void main(){vec4 t=texture(uA,uv);vec3 d=wp-uCam;float D=length(d);d/=D;float f=fogf(D);
 if(uCut>.5){if(t.a<.38)discard;vec3 S=normalize(SUN);vec3 al=t.rgb/t.a*col.rgb;float b=pow(max(dot(d,S),0.),4.);al=mix(vec3(dot(al,vec3(.35,.5,.15))),al,.72);vec3 c=uNo>.5?al*amb(wp,vec3(0.,.5,0.))*1.6+lamps(wp,vec3(0.,.4,-.9),al)*.5:al*(vec3(.30,.27,.38)+vec3(1.25,.60,.24)*b+vec3(.30,.15,.07))+lamps(wp,vec3(0.,.4,-.9),al)*.32;
  if(uNo<.5)c+=vec3(1.1,.45,.14)*b*(1.-smoothstep(.38,.85,t.a))*.32;o=vec4(tone(mix(c,fogc(d),f)),1.);return;}
 if(t.a<.004)discard;bool ad=md>1.5&&md<2.5;vec3 c=t.rgb*col.rgb;if(ad){o=vec4(c*col.a*(1.-f*.6),0.);}else{if(md>4.5)c=t.rgb*col.rgb;else if(md<1.5||md>3.5)c=mix(tone(c*1.4),tone(fogc(d))*t.a,f);o=vec4(c,t.a)*col.a;}}`),
piso: prog(`#version 300 es
layout(location=0)in vec2 a;uniform mat4 uVP;out vec3 wp;void main(){wp=vec3(a.x*2.,0.,a.y);gl_Position=uVP*vec4(wp,1.);}`,
COM + `in vec3 wp;out vec4 o;void main(){vec3 d=wp-uCam;float D=length(d);d/=D;vec2 q=wp.xz;float lod=clamp(1.-D/30.,0.,1.);float a=nz(q*.05),b=nz(q*.31),c=nz(q*1.7);vec3 al;float rf;float fr=pow(1.-max(-d.y,0.),3.);vec3 em=vec3(0);
 if(uF4>1.5&&!dentro(wp)){vec2 f=abs(fract(q/4.)-.5);al=vec3(.13,.14,.14)*(.6+.5*b+.3*c)*(max(f.x,f.y)>.488?.45:1.);float pu=smoothstep(.46,.60,a*.55+b*.45);al*=1.-.5*pu;rf=mix(.16,.72,pu)+.3*fr;float tx=smoothstep(.66,.82,nz(q*.05+.7)*.62+b*.26+c*.12);em=vec3(.05,.42,.06)*tx*(.15+c*c);float R=length(q-vec2(0.,66.));em+=vec3(.05,.55,.12)*(.75+.25*sin(uT*2.5-R*.9))*exp(-R*.13)*.5;}
 else if(uF4>1.5){float R=length(q-vec2(0.,q.y>uDe.w?120.:81.));vec2 h=abs(fract(q*vec2(.5,.29)+vec2(step(1.,mod(q.y*.29,2.))*.5,0.))-.5);al=vec3(.055,.075,.075)*(.7+.4*b+.3*c)*(max(h.x,h.y)>.47?.4:1.);float an=smoothstep(.055,.0,abs(fract(R/3.2)-.5));em=vec3(.05,.75,.20)*an*(.45+.55*pow(.5+.5*sin(uT*2.-R*.8),3.));rf=.30+.4*fr;}
 else if(uF4>.5&&!dentro(wp)){al=mix(vec3(.105,.078,.055),vec3(.16,.13,.10),b)*(.45+.7*c+.35*nz(q*4.3)*lod);float ru=abs(nz(q*vec2(.35,.05))-.5);al*=.6+.4*smoothstep(0.,.10,ru);float pu=smoothstep(.50,.60,a*.55+b*.45);al*=1.-.55*pu;rf=mix(.06,.66,pu)+.25*fr*pu;float tx=smoothstep(.63,.80,nz(q*.043+.37)*.62+b*.26+c*.12);em=vec3(.07,.42,.04)*tx*(.15+1.1*c*c);al=mix(al,vec3(.05,.12,.03),tx);rf=mix(rf,.45,tx);}
 else if(dentro(wp)&&uF4>.5){vec2 f=abs(fract(q/(q.y>uDe.w?.9:2.6))-.5);al=(q.y>uDe.w?vec3(.24,.27,.25):vec3(.13,.13,.13))*(.65+.4*b+.25*c)*(max(f.x,f.y)>.485?.5:1.);rf=(q.y>uDe.w?.30:.16)+.4*fr;float tx=smoothstep(.66,.82,nz(q*.09+.2)*.62+b*.26+c*.12);em=vec3(.06,.40,.04)*tx*(.2+c);}
 else if(dentro(wp)){if(q.y>uDe.w){al=vec3(.075,.078,.085)*(.6+.5*b+.3*c);rf=.16+.4*fr;}else{vec2 f=abs(fract(q/1.4)-.5);al=vec3(.20,.195,.19)*(.8+.3*nz(q*.4))*(max(f.x,f.y)>.488?.55:1.);float ve=smoothstep(.04,.0,abs(nz(q*.11)-.5));al*=1.-.25*ve;rf=.24+.5*fr;}}
 else{bool st=q.y<-3.||abs(q.x)>21.;vec2 f=abs(fract(q/vec2(1.6,1.1))-.5);al=st?vec3(.06,.06,.066)*(.6+.8*c):vec3(.15,.145,.155)*(.6+.5*b+.35*c)*(max(f.x,f.y)>.486?.45:1.);float pu=smoothstep(.40,.62,a*.6+b*.4);al*=1.-.45*pu;rf=mix(.22,.62,pu)+.35*fr;rf*=.75+.5*c*lod;}
 vec3 N=normalize(vec3((c-.5)*.12,1.,(b-.5)*.12));vec3 col=al*amb(wp,N)*1.5+lamps(wp,N,al)+em;vec3 r=reflect(d,N);for(int i=0;i<8;i++){if(i>=uNL)break;vec3 k=uL[i].xyz-wp;float L=length(k);k/=L;float hz=max(dot(normalize(r.xz),normalize(k.xz)),0.);col+=uLC[i]*uL[i].w/(L*L+14.)*pow(hz,260.)*rf*.9*smoothstep(-.3,.25,r.y-k.y+.35);}
 rf=clamp(rf,0.,.9);float F=fogf(D);col=mix(col,fogc(d),F);rf*=1.-F;o=vec4(tone(col),1.-rf);}`),
down: prog(FULL, `#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D uA;uniform vec2 uD;uniform float uTh;out vec4 o;void main(){vec3 c=vec3(0);float w[5]=float[](.227,.194,.121,.054,.016);
if(uTh>0.){c=(texture(uA,uv+uD).rgb+texture(uA,uv-uD).rgb+texture(uA,uv+uD*vec2(1,-1)).rgb+texture(uA,uv+uD*vec2(-1,1)).rgb)*.25;float m=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,1.,m);}
else{c=texture(uA,uv).rgb*w[0];for(int i=1;i<5;i++)c+=(texture(uA,uv+uD*float(i)*1.4).rgb+texture(uA,uv-uD*float(i)*1.4).rgb)*w[i];}o=vec4(c,1.);}`),
post: prog(FULL, `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D uA,uB;uniform float uSp,uT;out vec4 o;
void main(){vec2 v=uv-vec2(.5,.56);float k=uSp*smoothstep(.16,.75,length(v*vec2(1.,1.15)));float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2))+uT)*43758.5);vec3 s=vec3(0);
 for(int i=0;i<6;i++)s+=texture(uA,uv-v*k*.12*(float(i)+j)/6.).rgb;s/=6.;s+=texture(uB,uv).rgb*.7;s=min(s,vec3(1.));s=mix(s,s*s*(3.-2.*s),.45);vec2 q=uv-.5;s*=1.-dot(q,q)*.75;o=vec4(s+(j-.5)*.03,1.);}`)
};

// ---- mallas con instancias
const M = {};
function mesh(name, data) {
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  const mk = () => {
    const va = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
    gl.bindVertexArray(null); return { va, ib, n: 0 };
  };
  M[name] = { count: data.length / 10, st: mk(), dy: mk(), D: [] };
}
function setStatic(name, arr) { const v = M[name].st; v.n = arr.length / 16; gl.bindBuffer(gl.ARRAY_BUFFER, v.ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); }
// matriz: giro (yaw), cabeceo, balanceo, escala
function put(list, x, y, z, yaw = 0, pit = 0, rol = 0, sx = 1, sy = 1, sz = 1, r = 1, g = 1, b = 1, burn = 0) {
  const cy = Math.cos(yaw), sn = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cr = Math.cos(rol), sr = Math.sin(rol);
  const a00 = cp * 0 + 1, x0 = cr, x1 = sr * cp, x2 = -sr * sp, y0 = -sr, y1 = cr * cp, y2 = -cr * sp; // Rx*Rz por columnas
  list.push((cy * x0 + sn * x2) * sx, (cy * y0 + sn * y2) * sy, (sn * cp) * sz, x,
    x1 * sx, y1 * sy, sp * sz, y,
    (-sn * x0 + cy * x2) * sx, (-sn * y0 + cy * y2) * sy, (cy * cp) * sz, z, r, g, b, burn);
  return a00;
}

// ---- suelo
const gx = [-420, -260, -170, -120, -90, -70, -56, -45, -36, -29, -23, -18, -14, -11, -8, -6, -4, -2, 0, 2, 4, 6, 8, 11, 14, 18, 23, 29, 36, 45, 56, 70, 90, 120, 170, 260, 420], gz = [];
for (let z = -60; z < 560;) { gz.push(z); z += 6; }
const gv = [], gi = []; gz.forEach(z => gx.forEach(x => gv.push(x, z)));
for (let j = 0; j < gz.length - 1; j++) for (let i = 0; i < gx.length - 1; i++) { const a = j * gx.length + i, b = a + gx.length; gi.push(a, a + 1, b, a + 1, b + 1, b); }
const gva = gl.createVertexArray(); gl.bindVertexArray(gva);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gv), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gi), gl.STATIC_DRAW); gl.bindVertexArray(null);

// ---- sprites
const sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, 0, .5, 0, -.5, 1, .5, 1]), gl.STATIC_DRAW);
function sprSet() {
  const va = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 1; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(null); return { va, ib, n: 0 };
}
const trees = sprSet(), trees2 = sprSet(), parts = sprSet(); const pb = new Float32Array(12 * 1800); let pn = 0;
function sp(x, y, z, mode, w, h, rot, cell, r, g, b, a) { if (pn >= 1800) return; const o = pn++ * 12; pb[o] = x; pb[o + 1] = y; pb[o + 2] = z; pb[o + 3] = mode; pb[o + 4] = w; pb[o + 5] = h; pb[o + 6] = rot; pb[o + 7] = cell; pb[o + 8] = r; pb[o + 9] = g; pb[o + 10] = b; pb[o + 11] = a; }
function setTrees(arr, dos) { const v = dos ? trees2 : trees; v.n = arr.length / 12; gl.bindBuffer(gl.ARRAY_BUFFER, v.ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); }

// ---- texturas
function tex(w, h, src, o = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (src && src.nodeName) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src || null);
  const wr = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (o.mip) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, o.mip); gl.generateMipmap(gl.TEXTURE_2D); }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t;
}
let nT; { // ruido continuo
  const S = 256, n = new Float32Array(S * S); let amp = .5, sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let f = 8; f <= 128; f *= 2) { const g = Array.from({ length: f * f }, rnd); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * f, Y = y / S * f, i = X | 0, j = Y | 0; let a = X - i, b = Y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const G = (p, q) => g[(p % f) + (q % f) * f]; n[y * S + x] += amp * ((G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b); } amp *= .5; }
  const u = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) { const v = Math.max(0, Math.min(1, (n[i] / .97 - .5) * 1.5 + .5)) * 255; u[i * 4] = u[i * 4 + 1] = u[i * 4 + 2] = v; u[i * 4 + 3] = 255; } nT = tex(S, S, u, { rep: 1, mip: 6 });
}
let aT = null, aT2 = null, aT3 = null, fT = null, gT = null, mT = null, aT4 = null, aT5 = null;

// ---- buffers de imagen
let T = {}, RW = 0, RH = 0; const SM = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
function fbo(w, h) { const t = tex(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h, rb: [] }; }
function resize(w, h) {
  if (w === RW && h === RH) return; RW = w; RH = h; cv.width = w; cv.height = h;
  for (const k in T) { const x = T[k]; if (x.t) gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); x.rb.forEach(r => gl.deleteRenderbuffer(r)); }
  const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SM, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
  gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SM, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
  T = { ms: { f, w, h, rb: [c, d] }, sc: fbo(w, h), b1: fbo(w >> 2, h >> 2), b2: fbo(w >> 2, h >> 2) };
}

// ---- camara (x derecha, y arriba, z adelante)
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function camera(pos, dir, roll, fov, asp, cerca) {
  const z = norm(dir), x0 = norm(cross([0, 1, 0], z)), y0 = cross(z, x0), c = Math.cos(roll), s = Math.sin(roll);
  const x = x0.map((v, i) => v * c + y0[i] * s), y = y0.map((v, i) => v * c - x0[i] * s), t = Math.tan(fov / 2), n = cerca || .3, f = 900, A = (f + n) / (f - n), B = -2 * f * n / (f - n);
  const d = a => -(a[0] * pos[0] + a[1] * pos[1] + a[2] * pos[2]), sx = 1 / (t * asp), sy = 1 / t;
  const VP = new Float32Array([x[0] * sx, y[0] * sy, z[0] * A, z[0], x[1] * sx, y[1] * sy, z[1] * A, z[1], x[2] * sx, y[2] * sy, z[2] * A, z[2], d(x) * sx, d(y) * sy, d(z) * A + B, d(z)]);
  return { pos, x, y, z, K: [t * asp, t], VP };
}
function project(c, p) { const V = c.VP, w = V[3] * p[0] + V[7] * p[1] + V[11] * p[2] + V[15]; return [(V[0] * p[0] + V[4] * p[1] + V[8] * p[2] + V[12]) / w, (V[1] * p[0] + V[5] * p[1] + V[9] * p[2] + V[13]) / w, w]; }

const Lp = new Float32Array(32), Lc = new Float32Array(24); let nL = 0;
const bt = (i, t, l) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i); };
function common(p, env, cam) {
  gl.useProgram(p.p); const u = p.u;
  if (u.uCam) gl.uniform3fv(u.uCam, cam.pos); if (u.uT) gl.uniform1f(u.uT, env.t); if (u.uNo) gl.uniform1f(u.uNo, env.monte ? 2 : env.ciudad || env.urbe ? 1 : 0); if (u.uTe) gl.uniform1f(u.uTe, tema); if (u.uUr) gl.uniform1f(u.uUr, env.urbe && tema === 3 ? 1 : 0); if (u.uF4) gl.uniform1f(u.uF4, +env.f4 || 0); if (u.uDe) gl.uniform4fv(u.uDe, env.de || [34, 14.3, 97, 74]); if (u.uNL) gl.uniform1i(u.uNL, nL); if (u.uFl) gl.uniform1f(u.uFl, 1); if (u.uL) gl.uniform4fv(u.uL, Lp); if (u.uLC) gl.uniform3fv(u.uLC, Lc);
  if (u.uHp) gl.uniform3fv(u.uHp, env.hp); if (u.uHd) gl.uniform3fv(u.uHd, env.hd); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, cam.VP);
  if (u.uX) gl.uniform3fv(u.uX, cam.x); if (u.uY) gl.uniform3fv(u.uY, cam.y); if (u.uZ) gl.uniform3fv(u.uZ, cam.z); if (u.uK) gl.uniform2fv(u.uK, cam.K); if (u.uN) bt(0, nT, u.uN); return u;
}
const eva = gl.createVertexArray();
function pass(p, t, set) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : RW, t ? t.h : RH); gl.useProgram(p.p); set(p.u); gl.bindVertexArray(eva); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function render(cam, env) {
  nL = Math.min(8, env.lights.length); for (let i = 0; i < 8; i++) { const l = env.lights[i]; Lp.set(l ? [l[0], l[1], l[2], l[3]] : [0, -99, 0, 0], i * 4); Lc.set(l ? [l[4], l[5], l[6]] : [0, 0, 0], i * 3); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms.f); gl.viewport(0, 0, RW, RH); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST); common(P.sky, env, cam); gl.bindVertexArray(eva); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
  for (const k in M) { const m = M[k], v = m.dy; v.n = m.D.length / 16; if (v.n) { gl.bindBuffer(gl.ARRAY_BUFFER, v.ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.D), gl.DYNAMIC_DRAW); } }
  const at = env.monte ? aT3 : env.f4 === 2 ? aT5 : env.f4 ? aT4 : env.ciudad ? aT2 : aT, mallas = f => { const u = common(P.mesh, env, cam); bt(1, fT, u.uF); bt(2, gT || fT, u.uG); bt(3, mT || gT || fT, u.uM); gl.uniform1f(u.uFl, f); for (const k in M) for (const q of [M[k].dy, M[k].st]) if (q.n && (q === M[k].dy || !!M[k].ciu === !!env.ciudad)) { gl.bindVertexArray(q.va); gl.drawArraysInstanced(gl.TRIANGLES, 0, M[k].count, q.n); } };
  if (pn) { gl.bindBuffer(gl.ARRAY_BUFFER, parts.ib); gl.bufferData(gl.ARRAY_BUFFER, pb.subarray(0, pn * 12), gl.DYNAMIC_DRAW); }
  const luces = f => { const u = common(P.spr, env, cam); bt(1, at, u.uA); gl.uniform1f(u.uCut, 0); gl.uniform1f(u.uFl, f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(parts.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pn); gl.depthMask(true); gl.disable(gl.BLEND); };
  let u; if (env.ciudad) { mallas(-1); if (pn) luces(-1); u = common(P.piso, env, cam); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(gva); gl.drawElements(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.BLEND); }
  mallas(1);
  if (!env.ciudad) { u = common(P.gnd, env, cam); gl.uniform1f(u.uZ0, Math.floor(cam.pos[2] / 6) * 6); gl.uniform1f(u.uHw, env.hw); gl.bindVertexArray(gva); gl.drawElements(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0); }
  u = common(P.spr, env, cam); bt(1, at, u.uA); gl.uniform1f(u.uCut, 1); const ar = env.ciudad ? trees2 : trees; if (ar.n) { gl.bindVertexArray(ar.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ar.n); }
  if (pn) luces(1);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.sc.f); gl.blitFramebuffer(0, 0, RW, RH, 0, 0, RW, RH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.disable(gl.DEPTH_TEST); const q = T.b1;
  pass(P.down, T.b1, u => { bt(0, T.sc.t, u.uA); gl.uniform2f(u.uD, 1 / RW, 1 / RH); gl.uniform1f(u.uTh, .62); });
  pass(P.down, T.b2, u => { bt(0, T.b1.t, u.uA); gl.uniform2f(u.uD, 1.6 / q.w, 0); gl.uniform1f(u.uTh, 0); });
  pass(P.down, T.b1, u => { bt(0, T.b2.t, u.uA); gl.uniform2f(u.uD, 0, 1.6 / q.h); gl.uniform1f(u.uTh, 0); });
  pass(P.post, null, u => { bt(0, T.sc.t, u.uA); bt(1, T.b1.t, u.uB); gl.uniform1f(u.uSp, env.blur); gl.uniform1f(u.uT, env.t % 10); });
}
function begin() { pn = 0; for (const k in M) M[k].D.length = 0; }
return { gl, cv, M, mesh, put, setStatic, setTrees, sp, begin, render, resize, camera, project, bend, hgt, terr, ss, norm, ENT, setAtlas(c) { aT = tex(0, 0, c, { mip: 4, pre: 1 }); }, setTema(v) { tema = v; }, setAtlas3(c) { aT3 = tex(0, 0, c, { mip: 4, pre: 1 }); }, setAtlas2(c) { aT2 = tex(0, 0, c, { mip: 4, pre: 1 }); }, setMutantes(i) { mT = tex(0, 0, i, { mip: 3 }); }, setAtlas5(c) { aT5 = tex(0, 0, c, { mip: 4, pre: 1 }); }, setAtlas4(c) { aT4 = tex(0, 0, c, { mip: 4, pre: 1 }); }, setPersonas(i) { gT = tex(0, 0, i, { mip: 2 }); }, setFoto(i) { fT = tex(0, 0, i, { mip: 3 }); } };
})();
