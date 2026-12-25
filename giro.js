// Doblar inclinando el celular, como un volante: s va de -1 (izquierda) a 1 (derecha)
window.GIRO=(()=>{'use strict';const S={s:0,on:false,vio:false,rot:()=>false,falla:null},D=window.DeviceOrientationEvent,r=Math.PI/180;let tm=0;
function ev(e){if(typeof e.beta!=='number'||typeof e.gamma!=='number')return;S.vio=true;
 const b=e.beta*r,g=e.gamma*r,an=screen.orientation&&typeof screen.orientation.angle==='number'?screen.orientation.angle:+window.orientation||0,a=(an+(S.rot()?90:0))*r;
 // cuanto baja el lado derecho de la pantalla; no depende de si el celular esta parado o acostado
 const u=-Math.cos(b)*Math.sin(g)*Math.cos(a)-Math.sin(b)*Math.sin(a),t=-Math.asin(Math.max(-1,Math.min(1,u)))/r,m=Math.abs(t),v=m<3?0:Math.sign(t)*Math.pow(Math.min(1,(m-3)/22),1.15);S.s+=(v-S.s)*.55;if(Math.abs(S.s)<.01)S.s=0;}
S.pide=()=>{if(S.on&&D&&typeof D.requestPermission==='function')D.requestPermission().catch(()=>{});};
S.pon=on=>{on=!!on;if(on===S.on)return;S.on=on;S.s=0;clearTimeout(tm);if(!on){removeEventListener('deviceorientation',ev);return;}S.vio=false;addEventListener('deviceorientation',ev);S.pide();tm=setTimeout(()=>{if(S.on&&!S.vio&&S.falla)S.falla();},4000);};
return S;})();
