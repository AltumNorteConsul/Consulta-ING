/* Solo versión iPhone / web: guarda toda la app en el teléfono para usarla sin internet */
(()=>{
const NOM='plantas-ing',icono=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
/* Safari solo marca los botones al tocarlos si hay un escucha de toque */
document.addEventListener('touchstart',()=>{},{passive:true});
const caja=document.createElement('div');caja.id='inst';caja.hidden=true;document.body.insertBefore(caja,document.getElementById('m'));
const pon=(t,b,f)=>{caja.innerHTML='<p></p>'+(b?'<button></button>':'');caja.firstChild.textContent=t;if(b){caja.lastChild.textContent=b;caja.lastChild.onclick=f}caja.hidden=false};
const llave=a=>new URL(a[0]+'?h='+a[1],location.href.split(/[?#]/)[0]).href;
const LISTO=new URL('completa',location.href.split(/[?#]/)[0]).href;let corre=false;
async function bajar(){
if(corre)return;corre=true;
try{
const lista=await(await fetch('archivos.json',{cache:'no-store'})).json(),c=await caches.open(NOM),ya=new Set((await c.keys()).map(r=>r.url));
const falta=lista.filter(a=>!ya.has(llave(a))),total=falta.reduce((s,a)=>s+a[2],0),nueva=ya.has(LISTO);let hecho=0,mal=0;
if(falta.length){const cola=falta.slice(),di=()=>pon((nueva?'Actualizando':'Guardando la app en este teléfono')+': '+Math.floor(hecho/total*100)+' %. No la cierre.');di();
await Promise.all(Array.from({length:5},async()=>{for(let a;a=cola.shift();){let ok=false;for(let i=0;i<3&&!ok;i++)try{const r=await fetch(a[0]+'?h='+a[1],{cache:'no-store'});if(!r.ok)throw 0;const b=await r.blob();if(b.size!=a[2])throw 0;await c.put(llave(a),new Response(b,{headers:{'Content-Type':a[3]}}));ok=true}catch(e){if(e&&e.name=='QuotaExceededError')throw e;await new Promise(k=>setTimeout(k,600*(i+1)))}
if(ok){hecho+=a[2];di()}else mal++}}));
if(mal)return pon('Faltó guardar una parte. Revise el internet y toque Reintentar.','Reintentar',bajar)}
await c.put(LISTO,new Response('1'));const buenas=new Set([LISTO,...lista.map(llave)]);for(const r of await c.keys())if(!buenas.has(r.url))await c.delete(r);
if(falta.length)pon(nueva?'Hay una versión nueva lista.':'Lista. Ya funciona sin internet.',nueva?'Abrir la nueva':'Entendido',()=>nueva?location.reload():caja.hidden=true);
else caja.hidden=true;
try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist()}catch(e){}
}catch(e){
const c=await caches.open(NOM).then(c=>c.keys()).catch(()=>[]);
if(e&&e.name=='QuotaExceededError')pon('No hay espacio en el teléfono. Libere unos 100 MB y toque Reintentar.','Reintentar',bajar);
else if(!c.length)pon('Para guardar la app se necesita internet la primera vez.','Reintentar',bajar);
else{/* sin internet y con algo guardado: se avisa solo si quedó a medias */c.some(r=>r.url==LISTO)?caja.hidden=true:pon('Faltó guardar una parte de la app. Conéctese a internet y toque Reintentar.','Reintentar',bajar)}
}finally{corre=false}}
if(!('serviceWorker'in navigator)||!window.caches){if(ios)pon('Abra este enlace en Safari para poder instalar la app.');return}
navigator.serviceWorker.register('sw.js').catch(()=>{});
if(icono||/[?&]guardar\b/.test(location.search))bajar();
else if(ios)pon('Para instalarla en este iPhone: en Safari toque Compartir y luego "Agregar a inicio". Después ábrala desde su icono.','Entendido',()=>caja.hidden=true);
window.bajarApp=bajar;
})();
