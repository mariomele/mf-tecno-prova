
const viste=[...scheda.querySelectorAll('.vista')],tasti=[...scheda.querySelectorAll('[data-a]')],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches
const giro={'3d':['video',4000],video:['foto',2000],foto:['3d',2000]}   // finché nessuno tocca si passa da una vista all'altra
let ora='3d',tubo,timer,toccato=calmo,pronta=false,visibile=true,fermo3d=calmo
// il 3D dal vivo si comporta come un filmato: parte, si ferma, dice se è fermo
const tre={get paused(){return fermo3d},play(){fermo3d=false;vivo();icona();return Promise.resolve()},pause(){fermo3d=true;vivo();icona()}}
const film=()=>ora==='3d'?pronta?tre:null:ora==='video'&&tubo||scheda.querySelector('video.attiva')   // tubo: il filmato di YouTube, dove c'è
function icona(){
  const v=film(),fermo=!timer&&(!v||v.paused);pausa.hidden=!v&&!timer
  pausa.setAttribute('aria-label',fermo?'Avvia il movimento':'Ferma il movimento')
  pausa.innerHTML=`<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="${fermo?'M5 2.5v13l10-6.5z':'M4 3h3.5v12H4zM10.5 3H14v12h-3.5z'}"/></svg>`}
function mostra(q,parti=true){
  ora=q
  // i filmati riprendono da dove erano: a ogni passaggio si vede un pezzo nuovo del ciclo
  viste.forEach(v=>{const si=v.dataset.v===q;v.classList.toggle('attiva',si);if(v.pause)si&&parti?v.play().catch(()=>{}):v.pause()})
  if(tubo)q==='video'&&parti?tubo.play():tubo.pause()
  tasti.forEach(t=>t.setAttribute('aria-pressed',t.dataset.a===q));if(q==='3d')fermo3d=!parti;vivo();icona()}
function avanti(){timer=setTimeout(()=>{mostra(giro[ora][0]);avanti()},ora==='video'&&tubo&&!tubo.partito?6000:giro[ora][1])}   // il primo avvio da YouTube può metterci qualche secondo
function basta(){toccato=true;clearTimeout(timer);timer=0}
function via(){if(!toccato&&!timer){avanti();icona()}}   // il giro delle viste parte quando il 3D è pronto, o comunque dopo 6 secondi
tasti.forEach(t=>t.onclick=()=>{basta();mostra(t.dataset.a)})
pausa.onclick=()=>{const v=film(),auto=timer;basta();if(v)auto||!v.paused?v.pause():v.play();icona()}
viste.forEach(v=>{if(v.pause)v.onplay=v.onpause=icona})
mostra('3d',!calmo)
// il 3D (circa 0,9 MB compressi) si carica dopo la pagina, così non la rallenta; chi chiede meno movimento lo carica solo aprendo
function carica(){if(!dalvivo.src)dalvivo.src='../pca-smart/prova.html'}
prova.onpointerenter=prova.onfocus=carica
if(!calmo)addEventListener('load',()=>{(window.requestIdleCallback||setTimeout)(carica);setTimeout(via,6000)})
const aperta=()=>eroe.classList.contains('aperta')
function vivo(){
  const ap=eroe.classList.contains('aperta'),si=pronta&&(ap||ora==='3d');dalvivo.classList.toggle('pronta',si);dalvivo.tabIndex=ap&&si?0:-1;dalvivo.setAttribute('aria-hidden',!ap)
  if(pronta){const V=dalvivo.contentWindow.VETRINA;V.apri(ap);V.inVista=si&&visibile&&(ap||!fermo3d)}}   // fuori schermo non disegna e non consuma
new IntersectionObserver(e=>{visibile=e.at(-1).isIntersecting;vivo()}).observe(scheda)
addEventListener('message',e=>{if(e.source!==dalvivo.contentWindow)return
  if(e.data==='pronta'){pronta=true;vivo();icona();via();const f=scheda.querySelector('video');if(f)f.preload='auto'}if(e.data==='errore')via();if(e.data==='chiudi')chiudi.click()})
function cambia(si){
  const fai=()=>{eroe.classList.toggle('aperta',si);vivo();scheda.scrollIntoView({block:si?'center':'nearest',behavior:'instant'});(si?chiudi:prova).focus({preventScroll:true})}
  document.startViewTransition&&!calmo?document.startViewTransition(fai):fai()}
function apri(){if(aperta())return;basta();mostra('3d');carica();cambia(true)}
prova.onclick=apri;viste.find(v=>v.dataset.v==='3d').onclick=apri
chiudi.onclick=()=>{cambia(false);mostra('3d',!calmo)}
addEventListener('keydown',e=>e.key==='Escape'&&aperta()&&chiudi.click())
// col dito si scorre fra 3D, Video e Foto; in verticale la pagina scorre come sempre
let dito
scheda.addEventListener('touchstart',e=>{dito=aperta()||e.touches.length>1?null:e.touches[0]},{passive:true})
scheda.addEventListener('touchcancel',()=>dito=null)
scheda.addEventListener('touchend',e=>{
  if(!dito)return;const f=e.changedTouches[0],x=f.clientX-dito.clientX,y=f.clientY-dito.clientY;dito=null
  if(Math.abs(x)<40||Math.abs(x)<Math.abs(y)*1.5)return
  e.preventDefault();const ordine=tasti.map(b=>b.dataset.a),verso=x<0?1:-1;basta();mostra(ordine[(ordine.indexOf(ora)+verso+3)%3])
  if(!calmo)[...viste.filter(v=>v.classList.contains('attiva')),dalvivo].forEach(v=>v.animate([{transform:`translateX(${verso*70}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'}))})
