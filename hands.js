'use strict';
// Vista interior: volante (o manubrio de moto) que gira y brazos que lo siguen con el codo fijo.
const HANDS=(()=>{
const cv=document.getElementById('hnd'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true});if(!gl)return null;
const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
const p=gl.createProgram();
// Coordenadas en pixeles de la lamina de 1672x741. g: mano sobre el aro, e: codo fijo fuera de pantalla.
gl.attachShader(p,mk(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;uniform vec4 r,q;uniform vec2 c,g,e,ex;uniform float an,m;out vec2 uv;
vec2 rot(vec2 v,float t){float s=sin(t),k=cos(t);return vec2(v.x*k-v.y*s,v.x*s+v.y*k);}
void main(){vec2 t=mix(q.xy,q.zw,a);uv=t;vec2 P=r.xy+t*r.zw;
 if(m<.5)P=c+rot(P-c,an);
 else{vec2 G=c+rot(g-c,an),d0=g-e,d1=G-e;float ph=atan(d0.x*d1.y-d0.y*d1.x,dot(d0,d1)),k=length(d1)/length(d0);
  float w=1.-smoothstep(ex.x,ex.y,dot(P-g,normalize(e-g)));P=G+rot(P-g,mix(ph,an*.8,w))*mix(k,1.,w);}
 gl_Position=vec4(P.x/836.-1.,1.-P.y/370.5,0.,1.);}`));
gl.attachShader(p,mk(gl.FRAGMENT_SHADER,`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D t;uniform vec3 k;out vec4 o;void main(){vec4 v=texture(t,uv);o=vec4(v.rgb*k,v.a);}`));
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
const U={};for(const n of['r','q','c','g','e','ex','an','m','k'])U[n]=gl.getUniformLocation(p,n);
const N=20,v=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(const[x,y]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])v.push((i+x)/N,(j+y)/N);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);const L=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(L);gl.vertexAttribPointer(L,2,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const T={};
async function load(names){for(const n of names){const i=new Image();i.src=IMG[n];await i.decode();const t=T[n]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.generateMipmap(gl.TEXTURE_2D);}}
const lay=(n,r,o)=>{gl.bindTexture(gl.TEXTURE_2D,T[n]);gl.uniform4f(U.r,...r);gl.uniform4f(U.q,...(o.q||[0,0,1,1]));gl.uniform2f(U.c,...o.c);gl.uniform2f(U.g,...(o.g||[0,0]));gl.uniform2f(U.e,...(o.e||[0,1]));gl.uniform2f(U.ex,...(o.ex||[0,1]));gl.uniform1f(U.an,o.an);gl.uniform1f(U.m,o.g?1:0);gl.drawArrays(gl.TRIANGLES,0,v.length/2);};
function draw(bike,an,tint){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(U.k,...tint);
 if(bike){const c=[836,470],F=[0,0,1672,741];lay('bar',F,{c,an});lay('bha',F,{q:[0,.4,.45,1.12],c,g:[610,410],e:[180,960],ex:[40,190],an});lay('bha',F,{q:[.55,.4,1,1.12],c,g:[1062,410],e:[1492,960],ex:[40,190],an});}
 else{const c=[732,586];lay('whl',[400,240,670,690],{c,an});const F=[0,240,1400,501];lay('arm',F,{q:[-.08,0,.5,1.25],c,g:[480,325],e:[-60,1000],ex:[40,210],an});lay('arm',F,{q:[.6,0,1,1.25],c,g:[1015,430],e:[1540,1000],ex:[40,210],an});}}
return{cv,load,draw};
})();
