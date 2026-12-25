'use strict';
// Salas multijugador fuera de Claude. Supabase Realtime presenta a los jugadores;
// despues los celulares se hablan directo (WebRTC). Si no logran conectarse directo, sigue por Supabase.
window.SALA=(()=>{
const S=window.SUPA||{},LENTO=['v','nm','rm','h','w','k','go','id','fin'],RAPIDO=['id','p','b','dm','sh','fin'];
const id='j'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(36).padStart(2,'0')).join('');
const yo={peer:id,isMe:true,sameTab:true,kind:'viewer',by:null,guest:false,presence:{},updatedAt:0};
const J=new Map(),ps=new Set(),cs=new Set();let snap=[yo],dirty=false,ws=null,ref=0,listo=false,ult='',sala=null,tFast=0,espera=1000,alUnir=null;
const LOB='realtime:infierno',topSala=()=>'realtime:infierno-'+sala;
const toma=(o,ks)=>{const r={};for(const k of ks)if(o[k]!==undefined)r[k]=o[k];return r;};
function avisa(){if(dirty)return;dirty=true;setTimeout(()=>{dirty=false;snap=[yo,...[...J.values()].filter(j=>j.lento).map(j=>j.pub)];for(const f of ps)f({peers:snap,joined:[],left:[],updated:[]});},16);}
const raw=(topic,event,payload)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({topic,event,payload,ref:String(++ref),join_ref:topic}));};
const unir=t=>raw(t,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}});
const di=(t,d)=>{if(listo)raw(t,'broadcast',{type:'broadcast',event:'m',payload:{f:id,...d}});};
const lento=(fuerza)=>{const o=toma(yo.presence,LENTO),j=JSON.stringify(o);if(!fuerza&&j===ult)return;ult=j;di(LOB,{t:'s',d:o});};
function conecta(){if(ws&&ws.readyState<2)return;let u;try{u=new URL(S.url);}catch(e){return;}
 ws=new WebSocket(`wss://${u.host}/realtime/v1/websocket?apikey=${encodeURIComponent(S.key)}&vsn=1.0.0`);
 ws.onopen=()=>unir(LOB);
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}
  if(m.event==='phx_reply'&&m.topic===LOB&&!listo&&m.payload){if(m.payload.status==='ok'){listo=true;espera=1000;for(const f of cs)f(true);di(LOB,{t:'hola'});lento(true);if(sala)unir(topSala());alUnir&&alUnir(true);avisa();}else alUnir&&alUnir(false);}
  else if((m.event==='phx_error'||m.event==='phx_close')&&m.topic===LOB)ws.close();
  else if(m.event==='broadcast'&&m.payload&&m.payload.event==='m')oye(m.payload.payload);};
 ws.onclose=()=>{const a=listo;listo=false;if(a)for(const f of cs)f(false);setTimeout(conecta,espera);espera=Math.min(15000,espera*1.7);};}
function oye(m){if(!m||typeof m.f!=='string'||m.f===id||m.f.length>40)return;let j=J.get(m.f);
 if(m.t==='chao'){if(j)fuera(j);return;}
 if(!j){if(J.size>60)return;j={id:m.f,lento:null,rap:null,rtc:null,dc:null,n:0,pub:null};J.set(m.f,j);}j.t=Date.now();
 if(m.t==='hola'){lento(true);return;}
 if(m.t==='s'&&m.d&&typeof m.d==='object'){j.lento=m.d;if(!m.d.id||(j.rap&&j.rap.id!==m.d.id))j.rap=null;junta(j);enlaces();}
 if(m.t==='r'&&m.d&&typeof m.d==='object')rapido(j,m.d);
 if(m.t==='rtc'&&m.a===id)senal(j,m.d);}
function rapido(j,d){if(!j.lento)return;j.t=Date.now();j.rap=d;junta(j);}
function junta(j){j.pub={peer:j.id,isMe:false,sameTab:false,kind:'viewer',by:null,guest:true,presence:{...j.lento,...j.rap},updatedAt:Date.now()};avisa();}
function fuera(j){corta(j);J.delete(j.id);avisa();}
const corta=j=>{try{j.rtc&&j.rtc.close();}catch(e){}j.rtc=j.dc=null;};
// ---- conexion directa entre celulares de la misma sala
const amigos=()=>sala?[...J.values()].filter(j=>j.lento&&j.lento.rm===sala):[];
function enlaces(){for(const j of J.values())if(j.rtc&&(!sala||!j.lento||j.lento.rm!==sala))corta(j);for(const j of amigos())if(!j.rtc&&id<j.id&&j.n<4)ofrece(j);}
function par(j){const r=j.rtc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});r.onconnectionstatechange=()=>{if(j.rtc===r&&(r.connectionState==='failed'||r.connectionState==='closed')){corta(j);setTimeout(enlaces,4000);}};return r;}
const canal=(j,c)=>{c.onopen=()=>{j.dc=c;j.n=0;};c.onclose=()=>{if(j.dc===c)j.dc=null;};c.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>12000)return;try{const d=JSON.parse(e.data);if(d&&typeof d==='object')rapido(j,d);}catch(_){}};};
const junto=r=>new Promise(ok=>{if(r.iceGatheringState==='complete')return ok();const t=setTimeout(ok,1800);r.addEventListener('icegatheringstatechange',()=>{if(r.iceGatheringState==='complete'){clearTimeout(t);ok();}});});
async function ofrece(j){j.n++;try{const r=par(j);canal(j,r.createDataChannel('auto',{ordered:false,maxRetransmits:0}));await r.setLocalDescription(await r.createOffer());await junto(r);if(j.rtc===r){di(LOB,{t:'rtc',a:j.id,d:{type:'offer',sdp:r.localDescription.sdp}});setTimeout(()=>{if(j.rtc===r&&!j.dc){corta(j);enlaces();}},9000);}}catch(e){corta(j);}}
async function senal(j,d){try{if(!d||typeof d.sdp!=='string'||d.sdp.length>20000)return;if(d.type==='offer'){if(!j.lento||j.lento.rm!==sala||!sala)return;corta(j);const r=par(j);r.ondatachannel=e=>canal(j,e.channel);await r.setRemoteDescription({type:'offer',sdp:d.sdp});await r.setLocalDescription(await r.createAnswer());await junto(r);di(LOB,{t:'rtc',a:j.id,d:{type:'answer',sdp:r.localDescription.sdp}});}
 else if(d.type==='answer'&&j.rtc&&j.rtc.signalingState==='have-local-offer')await j.rtc.setRemoteDescription({type:'answer',sdp:d.sdp});}catch(e){corta(j);}}
// ---- mi estado
async function presence(p){const q={...yo.presence};for(const k in p)p[k]===null?delete q[k]:q[k]=p[k];yo.presence=q;
 if((q.rm||null)!==sala){if(sala)raw(topSala(),'phx_leave',{});sala=q.rm||null;for(const j of J.values())j.n=0;if(sala&&listo)unir(topSala());enlaces();}
 lento();if(q.p){const r=toma(q,RAPIDO),t=JSON.stringify(r);let falta=0;const A=amigos();for(const j of A){if(j.dc&&j.dc.readyState==='open'){if(j.dc.bufferedAmount<20000)j.dc.send(t);}else falta++;}
  const now=performance.now(),n=A.length+1;if(falta&&now-tFast>Math.max(150,n*n*14)){tFast=now;di(topSala(),{t:'r',d:r});}}avisa();}
const api={presence,peers:()=>snap,onPeers(f){ps.add(f);avisa();return()=>ps.delete(f);},onConnection(f){cs.add(f);setTimeout(()=>f(listo));return()=>cs.delete(f);},connected:()=>listo,directos:()=>amigos().filter(j=>j.dc).length};
setInterval(()=>raw('phoenix','heartbeat',{}),25000);setInterval(()=>{if(!listo)return;lento(true);const t=Date.now();for(const j of[...J.values()])if(t-j.t>13000)fuera(j);enlaces();},4000);
addEventListener('pagehide',()=>di(LOB,{t:'chao'}));addEventListener('pageshow',e=>{if(e.persisted)lento(true);});
let prom=null;return{conf:!!(S.url&&S.key),use(){if(!S.url||!S.key)return Promise.resolve(null);if(listo)return Promise.resolve(api);return new Promise(ok=>{const t=setTimeout(()=>ok(null),15000);alUnir=v=>{if(v){clearTimeout(t);alUnir=null;ok(api);}};conecta();});}};
})();
