'use strict';
// El celular como control de la TV. Se encuentran con un codigo por Supabase Realtime y despues hablan directo (WebRTC).
// Si no logran conectarse directo, siguen por Supabase con menos mensajes. Solo viajan ordenes del control, nada personal.
window.MANDO=(()=>{
const S=window.SUPA||{},rid=()=>'m'+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(36).padStart(2,'0')).join('');
function abre(rol,cod,cb){
 const id=rid(),T='realtime:infierno-mando-'+cod,tv=rol==='tv';let ws=null,ref=0,ok=false,par=null,visto=0,pc=null,dc=null,n=0,fin=false,pend=null,tS=0,esp=1000,est='';
 const pon=e=>{if(e!==est){est=e;cb.estado(e);}};
 const raw=(event,payload,topic=T)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({topic,event,payload,ref:String(++ref),join_ref:T}));};
 const di=o=>{if(ok)raw('broadcast',{type:'broadcast',event:'m',payload:{f:id,...o}});};
 function conecta(){if(fin)return;let u;try{u=new URL(S.url);}catch(e){pon('error');return;}
  ws=new WebSocket(`wss://${u.host}/realtime/v1/websocket?apikey=${encodeURIComponent(S.key)}&vsn=1.0.0`);
  ws.onopen=()=>raw('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}});
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}if(m.topic!==T)return;if(m.event==='phx_reply'&&!ok&&m.payload&&m.payload.status==='ok'){ok=true;esp=1000;if(!par)pon('espera');if(!tv)di({k:'hola'});}
   else if(m.event==='phx_error'||m.event==='phx_close')ws.close();else if(m.event==='broadcast'&&m.payload&&m.payload.event==='m')oye(m.payload.payload);};
  ws.onclose=()=>{ok=false;if(!fin){setTimeout(conecta,esp);esp=Math.min(12000,esp*1.7);}};}
 function oye(m){if(!m||typeof m.f!=='string'||m.f===id||m.f.length>40)return;const now=Date.now();
  if(tv&&m.k==='hola'){if(par&&par!==m.f&&now-visto<6000){di({k:'ocupado',a:m.f});return;}if(par!==m.f){par=m.f;n=0;corta();}visto=now;di({k:'ok',a:par});pon('si');if(!pc)ofrece();return;}
  if(!tv&&m.k==='ok'&&m.a===id){if(par!==m.f)corta();par=m.f;visto=now;pon('si');return;}
  if(!tv&&m.k==='ocupado'&&m.a===id){pon('ocupado');return;}
  if(m.f!==par)return;visto=now;
  if(m.k==='chao'){pierde();return;}
  if(m.k==='d'&&m.d&&typeof m.d==='object')cb.dato(m.d);
  if(m.k==='rtc'&&m.a===id&&m.d&&typeof m.d.sdp==='string'&&m.d.sdp.length<20000)senal(m.d);}
 const corta=()=>{try{pc&&pc.close();}catch(e){}pc=dc=null;},pierde=()=>{par=null;corta();pon('espera');};
 const usa=c=>{c.onopen=()=>{dc=c;};c.onclose=()=>{if(dc===c)dc=null;};c.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>4000)return;try{const d=JSON.parse(e.data);if(d&&typeof d==='object'){visto=Date.now();cb.dato(d);}}catch(_){}};};
 const nuevo=()=>{const r=pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});r.onconnectionstatechange=()=>{if(pc===r&&(r.connectionState==='failed'||r.connectionState==='closed')){corta();if(tv&&par&&n<4)setTimeout(ofrece,3000);}};return r;};
 const junto=r=>new Promise(s=>{if(r.iceGatheringState==='complete')return s();const t=setTimeout(s,1500);r.addEventListener('icegatheringstatechange',()=>{if(r.iceGatheringState==='complete'){clearTimeout(t);s();}});});
 async function ofrece(){if(pc||!par)return;n++;try{const r=nuevo();usa(r.createDataChannel('mando',{ordered:false,maxRetransmits:0}));await r.setLocalDescription(await r.createOffer());await junto(r);if(pc===r)di({k:'rtc',a:par,d:{type:'offer',sdp:r.localDescription.sdp}});}catch(e){corta();}}
 async function senal(d){try{if(d.type==='offer'&&!tv){corta();const r=nuevo();r.ondatachannel=e=>usa(e.channel);await r.setRemoteDescription({type:'offer',sdp:d.sdp});await r.setLocalDescription(await r.createAnswer());await junto(r);di({k:'rtc',a:par,d:{type:'answer',sdp:r.localDescription.sdp}});}
  else if(d.type==='answer'&&tv&&pc&&pc.signalingState==='have-local-offer')await pc.setRemoteDescription({type:'answer',sdp:d.sdp});}catch(e){corta();}}
 // siempre se manda el estado completo: si uno se pierde, el siguiente lo corrige
 function enviar(d){if(!par)return;if(dc&&dc.readyState==='open'){if(dc.bufferedAmount<8000)dc.send(JSON.stringify(d));return;}pend=d;const w=95-(performance.now()-tS);if(w<=0)vacia();else if(!vacia.t)vacia.t=setTimeout(vacia,w);}
 function vacia(){clearTimeout(vacia.t);vacia.t=0;if(!pend)return;tS=performance.now();di({k:'d',d:pend});pend=null;}
 const lat=setInterval(()=>raw('heartbeat',{},'phoenix'),25000),vig=setInterval(()=>{if(!tv&&ok&&!par)di({k:'hola'});if(par&&Date.now()-visto>4500)pierde();},1300);
 addEventListener('pagehide',()=>di({k:'chao'}));conecta();
 return{enviar,directo:()=>!!dc,estado:()=>est,cerrar(){di({k:'chao'});fin=true;clearInterval(lat);clearInterval(vig);corta();try{ws.close();}catch(e){}}};}
// QR version 4, correccion L, modo byte (hasta 78 caracteres)
function qr(t){const N=33,D=[...new TextEncoder().encode(t)];if(D.length>78)return null;const bits=[];const pb=(v,l)=>{for(let i=l-1;i>=0;i--)bits.push(v>>i&1);};pb(4,4);pb(D.length,8);D.forEach(b=>pb(b,8));pb(0,Math.min(4,640-bits.length));while(bits.length%8)bits.push(0);
 const dw=[];for(let i=0;i<bits.length;i+=8)dw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;dw.length<80;i++)dw.push(i&1?17:236);
 const ex=[],lg=[];let x=1;for(let i=0;i<255;i++){ex[i]=x;lg[x]=i;x<<=1;if(x&256)x^=285;}const mul=(a,b)=>a&&b?ex[(lg[a]+lg[b])%255]:0;
 let g=[1];for(let i=0;i<20;i++){const q=Array(g.length+1).fill(0);g.forEach((c,j)=>{q[j]^=c;q[j+1]^=mul(c,ex[i]);});g=q;}const rm=dw.concat(Array(20).fill(0));for(let i=0;i<80;i++){const c=rm[i];if(c)g.forEach((v,j)=>rm[i+j]^=mul(v,c));}const cw=dw.concat(rm.slice(80));
 const M=Array.from({length:N},()=>Array(N).fill(null)),put=(r,c,v)=>{if(r>=0&&c>=0&&r<N&&c<N)M[r][c]=v;};
 for(const[r,c]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const m=Math.max(Math.abs(i-3),Math.abs(j-3));put(r+i,c+j,m!==2&&m!==4?1:0);}
 for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)M[26+i][26+j]=Math.max(Math.abs(i),Math.abs(j))!==1?1:0;for(let i=8;i<N-8;i++)M[6][i]=M[i][6]=i&1?0:1;
 let f=1<<3,e=f<<10;for(let i=14;i>=10;i--)if(e>>i&1)e^=1335<<(i-10);const F=((f<<10)|e)^21522,fb=i=>F>>i&1;// L, mascara 0
 for(let i=0;i<6;i++)M[i][8]=fb(i);M[7][8]=fb(6);M[8][8]=fb(7);M[8][7]=fb(8);for(let i=9;i<15;i++)M[8][14-i]=fb(i);for(let i=0;i<8;i++)M[8][N-1-i]=fb(i);for(let i=8;i<15;i++)M[N-15+i][8]=fb(i);M[N-8][8]=1;
 let k=0;for(let c=N-1,up=true;c>0;c-=2,up=!up){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const q of[c,c-1])if(M[r][q]===null){const b=k<800?cw[k>>3]>>(7-(k&7))&1:0;k++;M[r][q]=b^((r+q)%2===0?1:0);}}}return M;}
return{conf:!!(S.url&&S.key),abre,qr};
})();
