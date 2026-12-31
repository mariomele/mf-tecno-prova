
// Usa lo stesso motore della demo PCA Smart (cartella demo/), con camera libera e una plancia semplice.
const $$=i=>document.getElementById(i),dito=matchMedia('(pointer:coarse)').matches,stretto=()=>innerWidth<=960
const VIDEO={a:25*Math.PI/180,e:13.5*Math.PI/180,d:10.9,x:-.12,y:0,z:1.12},AUTO={a:35*Math.PI/180,e:27*Math.PI/180,d:15.5,x:.9,y:-1.3,z:.8}   // VIDEO: la stessa inquadratura con cui parte il video
let arco90=0,PARTENZA=VIDEO,misure=false;const QUOTATA={a:-.5,e:.55,d:12.4,x:0,y:-.15,z:.9},QUOTATA_AUTO={a:.62,e:.68,d:19,x:1,y:-1.9,z:.5};const meta={...VIDEO},ora={...VIDEO};let mod='gira',quando=0
function camera(c,scena){
  const t=performance.now(),k=matchMedia('(prefers-reduced-motion:reduce)').matches?1:1-Math.exp(-(t-quando)/90),passo=Math.min(100,t-quando);quando=t
  const chiusa=document.body.classList.contains('spettacolo')
  if(chiusa){   // un arco di 90 gradi avanti e indietro, 16 secondi per verso; parte dall'inquadratura del fermo immagine
    arco90+=passo;const b=base(),a=(28+45*Math.sin(arco90/16e3*Math.PI-.0667))*Math.PI/180;Object.assign(meta,b,{a:a+Math.round((ora.a-a)/2/Math.PI)*2*Math.PI})}
  for(const q in meta)ora[q]+=(meta[q]-ora[q])*k
  const W=$$('scena').clientWidth,H=$$('scena').clientHeight,o=ora,lato=chiusa||stretto()?0:330,sotto=chiusa||stretto()?0:150
  scena.fog.near=90;scena.fog.far=99;if(window.DEMO){const a=DEMO.N.arrivo;a.scale.x=.45;a.position.x=-1424+corta();for(const m of DEMO.N.moduli){m.rialzi.scale.x=.45;m.rialzi.position.x=-1424}passoMarcia()}
  c.fov=32.4;c.aspect=W/H;c.near=.1;c.far=80
  const u=(W-lato)*(lato||chiusa&&W>=510?1:chiusa?.9:.84);c.fov=2*Math.atan(Math.tan(c.fov*Math.PI/360)*H/Math.min(u,H-sotto))*180/Math.PI   // riquadro stretto: la macchina resta intera
  c.setViewOffset(W,H,-lato/2,chiusa&&W<510?-H*.06:sotto/2,W,H);c.updateProjectionMatrix()
  c.position.set(o.x+o.d*Math.cos(o.e)*Math.sin(o.a),o.y-o.d*Math.cos(o.e)*Math.cos(o.a),o.z+o.d*Math.sin(o.e));c.lookAt(o.x,o.y,o.z)}
const stringi=(v,a,b)=>Math.max(a,Math.min(b,v))
function gira(dx,dy){meta.a-=dx*.006;meta.e=stringi(meta.e+dy*.005,.03,1.5)}
function sposta(dx,dy){const m=meta.d*2*Math.tan(16.2*Math.PI/180)/$$('scena').clientHeight,s=Math.sin(meta.a),c=Math.cos(meta.a),f=Math.sin(meta.e)
  meta.x=stringi(meta.x-dx*m*c-dy*m*s*f,-4,4);meta.y=stringi(meta.y-dx*m*s+dy*m*c*f,-4,4);meta.z=stringi(meta.z+dy*m*Math.cos(meta.e),0,3)}
function zoom(f){meta.d=stringi(meta.d*f,2.2,24)}
const dita=new Map(),mano=$$('mano');let prima=0
const saluta=()=>$$('aiuto').classList.add('via')
mano.oncontextmenu=e=>e.preventDefault()
mano.onpointerdown=e=>{saluta();chiudiTendina();dita.set(e.pointerId,e);mano.setPointerCapture(e.pointerId);prima=0}
mano.onpointermove=e=>{const v=dita.get(e.pointerId);if(!v)return;dita.set(e.pointerId,e);const dx=e.clientX-v.clientX,dy=e.clientY-v.clientY
  if(dita.size===2){const [p,q]=[...dita.values()],l=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);if(prima)zoom(prima/l);prima=l;sposta(dx/2,dy/2)}
  else if(mod==='sposta'||e.buttons===2||e.shiftKey)sposta(dx,dy);else gira(dx,dy)}
mano.onpointerup=mano.onpointercancel=e=>{dita.delete(e.pointerId);prima=0}
mano.addEventListener('wheel',e=>{e.preventDefault();saluta();zoom(Math.exp(stringi(e.deltaY,-80,80)*.0025))},{passive:false})
$$('aiuto').textContent=dito?'Un dito per girarla, due per spostarla e ingrandirla':'Trascina per girarla, rotella per lo zoom, tasto destro per spostarla'
const ico=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
let vicino=false;function accosta(si){vicino=si;$$('vista').querySelector('[data-vicino]').setAttribute('aria-pressed',si);casa()}
const base=()=>{if(vicino&&!document.body.classList.contains('spettacolo'))return{a:.5,e:.4,d:5,x:1.15,y:-.35,z:.7};const {auto,prot}=DEMO.S(),v=misure?auto?QUOTATA_AUTO:QUOTATA:auto?AUTO:VIDEO;return prot?{...v,d:v.d*(auto?1.14:1.3),e:Math.max(v.e,.42)}:v}   // con le barriere si guarda un po' più da lontano e dall'alto
function barriere(b){const p=+!DEMO.S().prot;b.setAttribute('aria-pressed',!!p);DEMO.imposta('prot',p);aggiorna();casa()}
function misura(b){misure=!misure;b.setAttribute('aria-pressed',misure);DEMO.imposta('vista',misure?'misure':'tutto');casa()}
function casa(){PARTENZA=base();meta.a=PARTENZA.a+Math.round((meta.a-PARTENZA.a)/2/Math.PI)*2*Math.PI;for(const q of 'edxyz')meta[q]=PARTENZA[q]}
const VISTE=[['Sposta la vista trascinando','M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',b=>{mod=mod==='gira'?'sposta':'gira';b.setAttribute('aria-pressed',mod==='sposta');mano.classList.toggle('sposta',mod==='sposta')}],
 ['Allontana','M5 12h14',()=>zoom(1.25)],['Avvicina','M12 5v14M5 12h14',()=>zoom(.8)],
 ['Torna alla vista iniziale','M4 11l8-7 8 7M6 10v10h12V10',()=>accosta(false)],
 ['Mostra le misure della macchina','M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v3',misura,1],
 ['Guarda la confezione da vicino','M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',()=>accosta(!vicino),1],
 ['Metti le barriere di protezione','M4 5v15M12 5v15M20 5v15M4 9h16M4 15h16',barriere,1]]
VISTE.forEach(([n,d,f,t],i)=>{const b=document.createElement('button');b.type='button';b.title=n;b.setAttribute('aria-label',n);if(!i||t)b.setAttribute('aria-pressed',false);if(n.startsWith('Guarda la conf'))b.dataset.vicino='';b.innerHTML=ico(d);b.onclick=()=>{saluta();f(b)};$$('vista').append(b)})
// comandi
const n1=v=>v.toLocaleString('it-IT',{maximumFractionDigits:1}),NOMI_TIPO={sacchi:'sacchi',fardelli:'fardelli',scatole:'scatole'}
const corta=()=>{const s=DEMO.S();return s.pro&&!s.auto?1340:0}   // la SMART PRO ha la linea più corta
const scelta=(nome,v,dentro)=>`<label><input type="radio" name="${nome}" value="${v}"><span>${dentro}</span></label>`
const fig=(d,w=34)=>`<svg width="${w}" height="24" viewBox="0 0 34 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`
$$('p-modello').innerHTML=scelta('p-modello',0,'SMART<small>fino a 500/ora</small>')+scelta('p-modello',1,'SMART PRO<small>fino a 800/ora</small>')
$$('p-tipo').innerHTML=STILI.bottoni('p-tipo',STILI.COLLI,'sacchi');$$('p-sacco').innerHTML=STILI.bottoni('p-sacco',STILI.DAL_SITO,'soffietti');$$('p-sacco').onchange=e=>{stile(e.target.value);accosta(true)}
$$('p-formato').innerHTML=[0,1,2].map(i=>scelta('p-formato',i,'')).join('')
$$('p-testa').innerHTML=scelta('p-testa','forche',fig('M4 2h26v5H4zM6 8h3v10h5v3H6zM15 8h3v10h5v3h-8zM24 8h3v10h4v3h-7z')+'Forche')+scelta('p-testa','ventose',fig('M4 2h26v5H4zM8 8h3v6l4 6H4l4-6zM23 8h3v6l4 6H19l4-6z')+'Ventose')+scelta('p-testa','pinza',fig('M3 2h28v5H3zM3 8h5v13H3zM26 8h5v13h-5zM11 11h12v10H11z')+'Pinza')
$$('p-pallet').innerHTML=scelta('p-pallet',1,'EPAL 1<small>80 × 120 cm</small>')+scelta('p-pallet',2,'EPAL 2<small>100 × 120 cm</small>')
// marcia: la macchina prende e perde velocità con un po' di inerzia, e la lancetta la segue
const TAU=Math.PI/180,punto=(q,R)=>[126+R*Math.cos((195-210*q)*TAU),104-R*Math.sin((195-210*q)*TAU)],arco=(q,R=92)=>{const [x,y]=punto(0,R),[u,v]=punto(q,R);return `M${x} ${y}A${R} ${R} 0 ${q*210>180?1:0} 1 ${u} ${v}`}
let voglio=true,spinta=0,visto=0,fondo=0,scritta=''
const massimo=()=>DEMO.S().pro?800:500
function passoMarcia(){
  const s=DEMO.S(),m=DEMO.stato(),t=performance.now(),dt=Math.min(100,t-visto);visto=t
  spinta+=((voglio?1:0)-spinta)*(1-Math.exp(-dt/320));if(!voglio&&spinta<.015)spinta=0
  s.tempo=spinta*fattore;if(voglio&&!m.marcia)DEMO.corri();if(!voglio&&!spinta&&m.marcia)document.getElementById('avvia').click()
  const M=massimo();if(fondo!==M){fondo=M;$$('pista').setAttribute('d',arco(1));let g='';for(let v=0;v<=M;v+=50){const [a,b]=punto(v/M,79),[c,d]=punto(v/M,v%100?75:71),[e,f]=punto(v/M,59);g+=`<path d="M${a} ${b}L${c} ${d}" stroke="#8ea6d6" stroke-width="2"/>`+(v%(M>500?200:100)?'':`<text x="${e}" y="${f}">${v}</text>`)}$$('tacche').innerHTML=g}
  lancetta+=(s.cicli-lancetta)*(1-Math.exp(-dt/140));const v=lancetta*spinta
  $$('spinta').setAttribute('d',arco(Math.max(.001,v/M)));$$('quadrante').dataset.limite=s.pro?'':v/M>=.935?'pieno':v/M>=.875?'vicino':'';   // la PRO parte già al massimo e sopra non ha altro da proporre
  const [x,y]=punto(s.cicli/M,92);$$('pomello').setAttribute('transform',`translate(${x} ${y})`)
  const c=String(Math.round(v/5)*5),d=document.querySelectorAll('#dati div'),su=d[0].children[1].textContent;if($$('cifra').textContent!==c)$$('cifra').textContent=Math.abs(v-s.cicli)<3?s.cicli:c
  const fermo=!m.marcia,cambia=m.cambioT!==null,fa=fermo?'ferma':cambia?'cambio':'lavora';if(fa!==detto){detto=fa;$$('reale').className=fermo?'ferma':''}   // a 1× un secondo qui è un secondo in fabbrica; 5× e 20× accelerano solo la scena, non i conti
  // consigli: il modello superiore vicino al limite, il cambio automatico dopo un po' di prova e ogni volta che il pallet pieno ferma la macchina
  if(!document.body.classList.contains('spettacolo'))acceso+=dt;limite=s.cicli>=M*.94?limite+dt:0;const c2=!s.pro&&limite>900?'pro':!s.auto&&cambia?'pieno':!s.auto&&acceso>15e3&&acceso<32e3?'auto':''
  if(c2!==dato){dato=c2;$$('invito').classList.toggle('via',!c2);if(c2){const piu=guadagno>0?`: ${guadagno} pallet in più in 8 ore`:'';$$('consiglio').innerHTML=c2==='pro'?'<b>Ti serve più produzione?</b>La SMART PRO arriva a 800 cicli all’ora':c2==='pieno'?`<b>Pallet pieno, la macchina aspetta</b>Con il cambio automatico riparte prima${piu}`:`<b>E se il pallet si cambiasse da solo?</b>Nessuno deve intervenire${piu}`;$$('alza').textContent=c2==='pro'?'Prova la PRO':'Aggiungilo'}}
  if(QUADRO&&fa+s.cicli+su+s.pro!==mostrato){mostrato=fa+s.cicli+su+s.pro;QUADRO(fermo?2:cambia?1:0,s,su)}
  if(su!==scritta){scritta=su;$$('e-ora').textContent=su;const [a,b]=su.split(' di ').map(Number);$$('carico').firstChild.style.transform=`scaleX(${a/b})`}}
let limite=0,lancetta=420,detto='',mostrato='',QUADRO,fattore=1,dato=null,guadagno=0,acceso=0
function avvio(){$$('avvio').className=voglio?'va':'';$$('avvio').innerHTML=(voglio?'<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><path d="M4 4h18v18H4z"/></svg>Ferma':'<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><path d="M7 3l16 10L7 23z"/></svg>Avvia')}
avvio();$$('avvio').onclick=()=>{voglio=!voglio;avvio()}
{const g=$$('quadrante').querySelector('svg'),leggi=e=>{const b=g.getBoundingClientRect(),k=252/b.width,x=(e.clientX-b.left)*k-126,y=104-(e.clientY-b.top)*(148/b.height);let a=Math.atan2(y,x)/TAU;if(a<-90)a+=360
   DEMO.imposta('cicli',stringi(Math.round((195-a)/210*massimo()/10)*10,200,massimo()))}
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);$$('p-vel').focus({preventScroll:true});e.preventDefault();leggi(e)};g.onpointermove=e=>g.hasPointerCapture(e.pointerId)&&leggi(e)
 g.addEventListener('wheel',e=>{e.preventDefault();DEMO.imposta('cicli',stringi(DEMO.S().cicli-Math.sign(e.deltaY)*10,200,massimo()))},{passive:false})}
const chiudiTendina=()=>{$$('nove').hidden=true;$$('tendina').setAttribute('aria-expanded',false)}
$$('tendina').onclick=()=>{const a=$$('nove').hidden;$$('nove').hidden=!a;$$('tendina').setAttribute('aria-expanded',a);if(a)$$('nove').querySelector(':checked')?.focus()}
$$('p-vel').oninput=e=>DEMO.imposta('cicli',+e.target.value)
for(const [id,k] of [['p-modello','pro'],['p-tipo','tipo'],['p-formato','formato'],['p-testa','testa'],['p-pallet','epal']])$$(id).onchange=e=>DEMO.imposta(k,isNaN(e.target.value)?e.target.value:+e.target.value)
$$('p-tipo').addEventListener('change',()=>accosta(true))
$$('p-auto').onchange=e=>{DEMO.imposta('auto',+e.target.checked);casa()}
$$('nove').onchange=e=>DEMO.imposta('schema',+e.target.value)
$$('nove').onpointerup=()=>setTimeout(()=>{chiudiTendina();$$('tendina').focus({preventScroll:true})},120)   // col clic si chiude, con le frecce resta aperta
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$$('nove').hidden){chiudiTendina();$$('tendina').focus()}else parent.postMessage('chiudi',location.origin)}})
function aggiorna(){
  if(!window.DEMO||!SACCO)return;const s=DEMO.S(),D=DEMO.stato().D,segna=(n,v)=>document.getElementsByName(n).forEach(r=>r.checked=r.value===String(v))
  $$('p-vel').max=massimo();$$('p-vel').value=s.cicli
  segna('p-modello',s.pro);segna('p-tipo',s.tipo);segna('p-sacco',tipoSacco);$$('q-sacco').hidden=s.tipo!=='sacchi';segna('p-testa',s.testa);segna('p-pallet',s.epal);$$('p-auto').checked=!!s.auto
  document.querySelectorAll('#formati button').forEach((b,i)=>{const r=$$('p-formato').children[i],[mis,kg]=b.querySelector('small').innerHTML.split('<br>');r.children[1].innerHTML=`${b.firstChild.textContent}<small>${mis}</small><small>${kg}</small>`;r.children[0].checked=b.getAttribute('aria-pressed')==='true'})
  document.getElementsByName('p-testa').forEach((r,i)=>r.disabled=document.getElementById('testa-'+i).disabled)   // le regole testata-prodotto sono quelle della demo
  DEMO.N.colli.material=DEMO.N.presa.material=VESTITI[s.tipo]
  // disegni e conteggi li calcola il motore; si aggiornano sul posto per non perdere il fuoco della tastiera
  const v=[...document.querySelectorAll('#s-schema label')]
  if(!$$('nove').children.length)$$('nove').innerHTML=v.map((l,i)=>scelta('p-disp',i,'')).join('')
  v.forEach((l,i)=>{const r=$$('nove').children[i];r.children[1].innerHTML=`${l.querySelector('svg').outerHTML}<b>${l.querySelector('i').textContent}</b><small>${l.querySelector('small').innerHTML}</small>`;r.children[0].checked=i===s.schema})
  const c=v[s.schema],g=c.querySelector('svg').cloneNode(true);g.setAttribute('width',58);g.setAttribute('height',42)
  $$('tendina').innerHTML=g.outerHTML+`<span>${c.querySelector('i').textContent}<small>${c.querySelector('small').textContent.split(',')[0].replace('sporge',', sporge')}</small></span>`+ico('M6 9l6 6 6-6').replace('<svg','<svg data-freccia')
  const min=D.giri.length/s.cicli*60+(s.auto?s.cambioAuto:s.cambio)/60,ora=60/min*D.totale,pal=Math.floor(480/min)   // cambio pallet compreso
  $$('e-min').textContent=n1(min)+' min';$$('e-ton').innerHTML=`${n1(ora*D.peso/1000)} t <small>${Math.floor(ora)} ${NOMI_TIPO[s.tipo]}</small>`;$$('e-vol').textContent=n1(ora*D.lung*D.larg*D.alt/1e9)+' m³'
  $$('e-turno').innerHTML=`${pal} pallet <small>${Math.round(pal*D.totale*D.peso/1000)} t</small>`
  const inOtto=c=>Math.floor(480/(D.giri.length/s.cicli*60+c/60));guadagno=inOtto(s.cambioAuto)-inOtto(s.cambio);dato=null
  const cs=s.cambio;if(document.activeElement!==$$('c-ora'))$$('c-ora').value=cs;$$('c-meno').disabled=cs<=10;$$('c-piu').disabled=cs>=3600
  $$('p-vale').textContent=s.auto?'Magazzino pallet e rulliere aggiunti':guadagno>0?`${guadagno} pallet in più in 8 ore`:'Nessuno deve cambiare il pallet'
  $$('ingombro').hidden=!misure;if(misure){saluta();const q=document.getElementById('n-quote').textContent.split('. I metri')[0];const n=document.getElementById('netti').textContent;$$('ingombro').innerHTML=s.prot?`${n1(DEMO.superfici().chiusa)+' m²'} dentro le barriere<br>${n} occupati dalla macchina<small>Le misure esatte vengono fornite a progetto avanzato</small>`:`${q}<br>Area occupata ${n}<small>Le misure esatte vengono fornite a progetto avanzato</small>`}}
// il tempo a mano lo sa il cliente: 90 s è solo il punto di partenza
for(const [id,d] of [['c-meno',-15],['c-piu',15]])$$(id).onclick=()=>{const s=DEMO.S();s.cambio=stringi(s.cambio+d,10,3600);aggiorna()}
$$('c-ora').oninput=e=>{const v=+e.target.value;if(v>=10&&v<=3600){DEMO.S().cambio=v;aggiorna()}};$$('c-ora').onblur=e=>{e.target.value=DEMO.S().cambio}
$$('c-apri').onclick=()=>{const a=$$('c-riga').hidden;$$('c-riga').hidden=!a;$$('c-apri').setAttribute('aria-expanded',a)}
$$('reale').onchange=e=>{fattore=+e.target.value}
$$('alza').onclick=()=>{if(dato==='pro'){DEMO.imposta('pro',1);$$('p-vel').focus({preventScroll:true})}else{$$('p-auto').focus({preventScroll:true});$$('p-auto').click()}}
let tipoSacco='soffietti',stile=()=>{},SACCO,VESTITI   // le confezioni di motore/confezioni.js, in forma di lato 1
window.VETRINA={ripresa:()=>({}),pannello:()=>queueMicrotask(aggiorna),inVista:true,apri:si=>document.body.classList.toggle('spettacolo',!si)}
if(parent!==window)VETRINA.apri(false)
const carica=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)})
;(async()=>{
  const d=new DOMParser().parseFromString(await (await fetch('demo/index.html')).text(),'text/html');$$('motore').append(d.querySelector('#dati'),d.querySelector('aside'))
  await carica('../../motore/three.min.js')
  const Vero=THREE.WebGLRenderer;let attrezzata
  THREE.WebGLRenderer=function(o){const r=new Vero(o),f=r.render.bind(r);r.render=(s,c)=>{if(!attrezzata){attrezzata=1;r.render=f;luci(r,s);r.render=dipingi}dipingi(s,c)};const dipingi=(s,c)=>{camera(c,s);f(s,c)};return r}
  await carica('../../motore/modello.js');await carica('../../motore/confezioni.js');await carica('demo/schemi.js');await carica('demo/demo.js')
  const N=DEMO.N,CF=CONFEZIONI,m={lung:.585,larg:.35,alt:.14},p={lung:.2,larg:.15,alt:.0766},C={lung:.4,larg:.3,alt:.23,per:12,tipo:'fardello'};await CF.pronte
  const lato1=(g,m)=>{g.scale(1/m.lung,1/m.alt,1/m.larg);for(const k of ['position','normal']){const a=g.attributes[k];for(let i=0;i<a.count;i++)a.setXYZ(i,a.getZ(i),a.getX(i),a.getY(i))}return g}   // qui la lunghezza sta su y e l'altezza su z
  const box=CF.scatola({lung:.4,larg:.35,alt:.25});SACCO=CF.tinta({m,tipo:'soffietti'});VESTITI={sacchi:SACCO,fardelli:[CF.tinta({m:p,tipo:'cuscino'}),CF.pellicola()],scatole:box.mat}
  N.forme={sacchi:lato1(CF.sacco(m,'soffietti'),m),fardelli:lato1(CF.mazzo(p,'cuscino',C,i=>new THREE.Matrix4().makeTranslation((i%2-.5)*.2,(Math.floor(i/4)+.5)*.0766,(Math.floor(i/2)%2-.5)*.15)),C),scatole:lato1(box.geo,{lung:.4,larg:.35,alt:.25})}
  stile=v=>{tipoSacco=v;SACCO=VESTITI.sacchi=CF.tinta({m,tipo:v});N.forme.sacchi=lato1(CF.sacco(m,v),m);const t=DEMO.S().testa;DEMO.imposta('tipo','sacchi');DEMO.imposta('testa',t);aggiorna()}
  // nastro d'arrivo accorciato e grigio, così la linea sta tutta nel riquadro; i sacchi nascono dentro il suo tunnel
  const col=N.arrivo.geometry.attributes.color;for(let i=0;i<col.count;i++)if(col.getZ(i)>.15&&col.getX(i)<.1)col.setXYZ(i,.5,.53,.55);col.needsUpdate=true
  const alt=N.arrivo.geometry.attributes.position;for(let i=0;i<alt.count;i++)alt.setZ(i,Math.min(alt.getZ(i),1150));alt.needsUpdate=true
  const metti=N.colli.setMatrixAt.bind(N.colli),nulla=new THREE.Matrix4().makeScale(0,0,0);N.colli.setMatrixAt=(i,m)=>metti(i,m.elements[12]<-3680+corta()&&Math.abs(m.elements[13]-222)<1?nulla:m)
  QUADRO=quadro(N.quadro)
  DEMO.S().cambioAuto=30   // supposto: da chiedere a MF TECNO
  DEMO.imposta('schema',2)
  if(new URLSearchParams(location.search).get('modello')==='pro'){document.title='Prova la PCA SMART PRO';DEMO.imposta('pro',1)}else DEMO.imposta('cicli',420)   // nella pagina della SMART PRO: prova.html?modello=pro
  aggiorna()
  requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage('pronta',location.origin)))
})().catch(e=>{console.error(e);parent.postMessage('errore',location.origin)})
// quadro di comando: ingombro del catalogo, dettagli dalla foto, stesse misure del video (render_scripts/costruisci.py), in millimetri
function quadro(Q){
  const M=(c,ro=.45,me=0,x={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:ro,metalness:me,...x})
  const CHI=M('#dfe2e2'),ANTA=M('#eceeed',.38),ANTR=M('#33383e',.55),NERO=M('#17191c',.5),GRI=M('#8b9298',.5),INOX=M('#c9ced2',.25,.9),GIA=M('#f2c314'),ROS=M('#c8191f',.3),VER=M('#1fa35c',.3),BIA=M('#f4f5f5',.3),BLU=M('#28477d',.3)
  const su=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
  const box=(p,a,b,c,x,y,z,m)=>su(new THREE.BoxGeometry(a,b,c),m,p,x,y,z),cil=(p,ra,l,x,y,z,m,asse='z')=>{const g=new THREE.CylinderGeometry(ra,ra,l,28);if(asse==='z')g.rotateX(Math.PI/2);return su(g,m,p,x,y,z)}
  const f=new THREE.Shape([[-1215,120],[-1215,900],[-1265,930],[-1265,965],[-830,1180],[-752,1180],[-752,120]].map(v=>new THREE.Vector2(...v)))
  const c=new THREE.ExtrudeGeometry(f,{depth:1191,bevelSize:6,bevelThickness:6,bevelOffset:-6,bevelSegments:2});c.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0)).setPosition(-2676,0,0))
  Q.geometry=c;Q.material=CHI
  box(Q,1170,430,120,-2080,-982,60,ANTR)
  for(const x of [-2380,-1780]){box(Q,585,14,720,x,-1220,520,ANTA);for(const z of [230,810])cil(Q,9,60,x+(x<-2e3?-286:286),-1230,z,GRI)}   // ante e cerniere
  for(const x of [-2125,-2035]){box(Q,26,8,190,x,-1231,560,NERO);box(Q,13,22,120,x,-1243,560,INOX);cil(Q,8,6,x,-1237,625,INOX,'y')}   // maniglie con serratura
  box(Q,78,6,78,-1600,-1230,720,GIA);cil(Q,28,26,-1600,-1246,720,ROS,'y');box(Q,13,16,56,-1600,-1266,720,ROS)   // sezionatore
  for(const [s,x] of [[-1,-2682],[1,-1479]]){box(Q,10,170,200,x+s*3,-985,330,GRI);for(let i=0;i<9;i++)box(Q,8,140,9,x+s*9,-985,250+i*20,NERO)}   // griglie di aerazione
  // piano inclinato: schermo, pulsanti, fungo di emergenza
  const P=new THREE.Group();P.position.set(-2080,-1047.5,1072.5);P.rotation.x=Math.atan2(215,435);Q.add(P)
  box(P,420,290,14,-50,15,6,ANTR)
  const tela=document.createElement('canvas');tela.width=700;tela.height=440;const k=tela.getContext('2d'),T=new THREE.CanvasTexture(tela);T.encoding=THREE.sRGBEncoding;T.anisotropy=8
  su(new THREE.PlaneGeometry(370,232),new THREE.MeshBasicMaterial({map:T,toneMapped:false}),P,-50,15,13.6).castShadow=false
  ;[VER,ROS,BIA,BLU].forEach((m,i)=>{const x=225+i%2*72,y=58-(i>>1)*76;cil(P,23,12,x,y,6,INOX);cil(P,16,12,x,y,14,m)})
  cil(P,50,5,435,18,3,GIA);cil(P,19,34,435,18,18,NERO);cil(P,33,20,435,18,42,ROS)
  for(const x of [-480,-420,-360])cil(P,13,10,x,60,5,INOX);cil(P,20,12,-420,-10,6,NERO);box(P,9,34,12,-420,-10,16,INOX)   // spie e selettore
  // colonnina luminosa: verde al lavoro, gialla al cambio pallet, rossa in pausa
  cil(Q,36,20,-2580,-790,1190,NERO);cil(Q,12,160,-2580,-790,1280,INOX);cil(Q,31,40,-2580,-790,1375,NERO);cil(Q,31,24,-2580,-790,1606,NERO)
  const luce=['#1fc46b','#ffc21a','#ff3b30'].map((c,i)=>{const m=M(c,.25,0,{emissive:new THREE.Color(c).convertSRGBToLinear()});cil(Q,30,62,-2580,-790,1428+i*66,m);return m})
  return (stato,s,conta)=>{
    luce.forEach((m,i)=>{m.emissiveIntensity=i===stato?1.1:0;m.color.set(['#1fc46b','#ffc21a','#ff3b30'][i]).convertSRGBToLinear().multiplyScalar(i===stato?1:.35)})
    const [a,b]=conta.split(' di ').map(Number),t=(x,y,c,d,testo,al='left')=>{k.font=`700 ${d}px Satoshi,system-ui,sans-serif`;k.fillStyle=c;k.textAlign=al;k.fillText(testo,x,y)}
    k.fillStyle='#0e1d3d';k.fillRect(0,0,700,440);k.fillStyle='#28477d';k.fillRect(0,0,700,84)
    t(28,56,'#fff',38,s.pro?'PCA SMART PRO':'PCA SMART');k.fillStyle=['#1fc46b','#ffc21a','#ff3b30'][stato];k.fillRect(630,24,40,36)
    t(28,226,'#fff',132,stato===2?'0':String(s.cicli));t(28,282,'#b9c9e8',34,'cicli all’ora');t(672,226,'#6ec6fb',76,String(a),'right');t(672,282,'#b9c9e8',34,`di ${b} sul pallet`,'right')
    k.fillStyle='#2c4274';k.fillRect(28,344,644,40);k.fillStyle='#6ec6fb';k.fillRect(28,344,644*a/b,40);T.needsUpdate=true}
}
// riflessi morbidi da studio, come nel video
function luci(r,s){
  const st=new THREE.Scene();st.background=new THREE.Color(.34,.36,.39);for(const [x,y,z,w,h] of [[0,0,8,7,7],[-8,-3,3,3,7],[8,-3,3,3,7],[0,9,3,7,3]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(2,2,2),side:THREE.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);st.add(p)}
  const p=new THREE.PMREMGenerator(r);s.environment=p.fromScene(st,.03).texture;s.traverse(o=>{if(o.isHemisphereLight)o.intensity=.16;if(o.isDirectionalLight)o.intensity=.55})}
