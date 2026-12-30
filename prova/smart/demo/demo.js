{
const $=i=>document.getElementById(i),{NOMI,PALLET,schema}=SCHEMI;
const PRESET={sacchi:{lung:585,larg:350,alt:140,peso:25},fardelli:{lung:400,larg:300,alt:230,peso:12},scatole:{lung:400,larg:350,alt:250,peso:12}};
const CAMPI={
  sacchi:[['lung','Lunghezza',350,900,5,'mm'],['larg','Larghezza',180,600,5,'mm'],['alt','Spessore',100,155,5,'mm'],['peso','Peso',5,50,1,'kg']],
  fardelli:[['lung','Lunghezza',350,600,5,'mm'],['larg','Larghezza',200,400,5,'mm'],['alt','Altezza',150,350,5,'mm'],['peso','Peso',5,50,1,'kg']],
  scatole:[['lung','Lunghezza',350,600,5,'mm'],['larg','Larghezza',200,400,5,'mm'],['alt','Altezza',180,350,5,'mm'],['peso','Peso',5,50,1,'kg']]};
// formati di partenza: misure d'esempio, nome e [lunghezza, larghezza, spessore, peso]
const FORMATI={sacchi:[['Piccolo',450,300,110,10],['Medio',585,350,140,25],['Grande',800,450,155,50]],fardelli:[['Piccolo',350,250,200,8],['Medio',400,300,230,12],['Grande',600,400,300,20]],scatole:[['Piccola',350,250,200,6],['Media',400,350,250,12],['Grande',600,400,350,20]]};
const RITMO=[['cicli','Cicli all’ora',200,500,10,''],['strati','Strati',1,18,1,''],['cambio','Cambio pallet',10,300,10,'s']];
const VETRINA=window.VETRINA; // la landing usa lo stesso motore con sfondo bianco e riprese guidate
const MASSIMI=[500,800],SCELTE={pro:[[0,'SMART','fino a 500 cicli/h'],[1,'SMART PRO','fino a 800 cicli/h']],tipo:[['sacchi','Sacchi'],['fardelli','Fardelli'],['scatole','Scatole']],testa:[['forche','Forche con pressore'],['ventose','Ventose'],['pinza','Pinza per scatole']],epal:[[1,'EPAL 1','800 × 1200 mm'],[2,'EPAL 2','1000 × 1200 mm']],
  falda:[[0,'Senza'],[1,'Con falda']],interf:[[0,'Nessuna'],[1,'Ogni strato'],[2,'Ogni 2 strati']],pieno:[[1,'Strati già posati'],[0,'Pallet vuoto']],tempo:[[1,'Tempo reale'],[5,'5 volte'],[20,'20 volte']],vista:[['tutto','Insieme'],['pallet','Pallet'],['alto','Dall’alto'],['misure','Misure'],['film','Film']],disegno:[[0,'3D'],[1,'Pianta'],[2,'Fronte'],[3,'Lato']]};
let S={pro:0,tipo:'sacchi',testa:'forche',avv:0,schema:0,epal:1,cicli:500,strati:18,auto:0,prot:0,falda:1,interf:0,cambio:90,cambioAuto:35,pieno:1,tempo:1,vista:'tutto',disegno:0,misure:JSON.parse(JSON.stringify(PRESET))};
const num=(v,d=0)=>v.toLocaleString('it-IT',{maximumFractionDigits:d,minimumFractionDigits:d,useGrouping:'always'});

// ---------- piano di carico ----------
// quote in z: macchina e linea si alzano, come nel disegno del modello automatico, per lasciare posto alla rulliera
const QUOTE=[{mac:0,linea:0,piano:0,riposo:-150,sopra:0},{mac:565,linea:243,piano:600,riposo:-450,sopra:-250}],FOGLIO=3,ATTESA=-2450,PILA={x:-28,y:-740,z:1020},FALDE={x:3036,z:750};
let tp=0; // secondi dall'arrivo del pallet, per la posa della falda
let cambioT=null,finiti=0;
// avvolgitore MF WRAP 35: ingombri dal disegno a pagina 15 della brochure avvolgitori, ciclo dai 35 pallet/h dichiarati. avv = secondi da quando il pallet lascia la rulliera d'uscita
const CICLO=3600/35,GIRI=14,TAVOLA=3226,FINE=5800;
let avv=0,via=1e9; // via = secondi da quando il muletto parte a prendere il pallet precedente, già avvolto
const tCambio=()=>S.auto?S.cambioAuto:S.cambio,tRitiro=()=>tCambio()*.8; // il muletto segue il tempo di cambio impostato: quota ipotizzata
const corto=s=>!!(s.auto&&s.pro&&!s.falda);
let D,pronti=0,q=0,marcia=false,crono=0,ultimo=null,ritmo=0,posati=0;
function calcola(){
  const m=S.misure[S.tipo],p=PALLET[S.epal],s=schema(S.schema,S.epal,m.lung,m.larg),n=s.strati.map(a=>a.length),coppia=n[0]+n[1];
  const tot=k=>Math.floor(k/2)*coppia+(k%2)*n[0],strato=i=>2*Math.floor(i/coppia)+(i%coppia>=n[0]?1:0);
  const falda=S.auto&&S.falda?1:0,ogni=S.auto?S.interf:0,quota=k=>FOGLIO*(falda+(ogni?Math.floor(k/ogni):0))+k*m.alt; // base dello strato k sopra il pallet
  let perAltezza=0;while(p.h+quota(perAltezza)+m.alt<=1800+1e-9)perAltezza++;
  const perPeso=strato(Math.floor(p.lim/m.peso)),max=Math.max(1,Math.min(18,perAltezza,perPeso)),strati=Math.min(S.strati,max);
  D={...m,falda,ogni,quota,p,s,n,coppia,tot,strato,max,strati,limite:perPeso<perAltezza?'peso':'altezza',totale:tot(strati),box:S.tipo!=='sacchi',W0:corto(S)?4154:5072,passo:m.lung+75,
    ...(corto=>({corto,mag:corto?-2593:-4096,usc:corto?2250:3180}))(corto(S)), // SMART PRO automatica, disegno a pagina 15: magazzino vicino, uscita corta
    base:S.testa==='forche'?1188:(S.testa==='ventose'?1310:1385)-m.alt,ap:Math.max(.8,Math.min(1.7,(m.larg/2-3)/172)),xc:S.auto?1270:860+p.P/2-20*(S.epal-1),yc:S.auto?-390:-335,z:QUOTE[+!!S.auto]};
  D.zp=D.z.piano+p.h;D.alto=k=>k?quota(k-1)+m.alt:falda*FOGLIO;
  // giri della macchina: un collo o un foglio per ciclo; fatti[n] = colli posati prima del giro n
  D.giri=[];D.fatti=[0];
  for(let i=0,k=-1;i<D.totale;i++){const s=strato(i);if(s!==k){k=s;if(ogni&&k&&k%ogni===0){D.giri.push({k,foglio:1});D.fatti.push(i)}}D.giri.push({k,i});D.fatti.push(i+1)}
  D.posto=i=>{const k=strato(i),j=i%coppia-(k%2)*n[0],c=s.strati[k%2][j];
    return S.auto?{k,j,x:D.xc+c.y,y:D.yc-c.x,giro:1-c.giro}:{k,j,x:D.xc+c.x,y:D.yc+c.y,giro:c.giro}}; // sulla rulliera il lato da 1200 sta lungo il trasporto
  // spazio per aprire le dita accanto ai colli già posati nello stesso strato
  // il braccio non scende sotto -1015: i colli bassi del primo strato partono un po' più in alto
  D.stacco=i=>{const a=D.posto(i),basso=D.base+D.z.mac-1015-D.zp-quota(a.k),dita=S.testa==='pinza'?45:S.testa==='ventose'?10:Math.max(90,172*D.ap+95-m.larg/2);
    for(let j=1;j<=a.j;j++){const b=D.posto(i-j),dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
      const [lato,lungo]=a.giro?[dy,dx]:[dx,dy],bw=a.giro===b.giro?m.larg:m.lung,bl=a.giro===b.giro?m.lung:m.larg;
      if(lato-(m.larg+bw)/2<dita&&lungo<bl/2+365)return Math.max(90,basso)}
    return Math.max(30,basso)};
  D.mezzo=[0,1].map(i=>12+Math.max(i?D.p.P/2:600,...Array.from({length:Math.min(D.totale,D.coppia)},(_,j)=>{const a=D.posto(j);return i?Math.abs(a.y-D.yc)+(a.giro?D.larg:D.lung)/2:Math.abs(a.x-D.xc)+(a.giro?D.lung:D.larg)/2}))); // mezzo ingombro del pallet carico, per il film
}
function daccapo(){pronti=S.pieno?D.fatti.indexOf(D.tot(Math.min(4,D.strati-1))):0;tp=q=crono=ritmo=posati=finiti=avv=0;via=1e9;ultimo=cambioT=null}
const finito=()=>pronti+Math.floor(q)>=D.giri.length;

// ---------- pannello ----------
const gruppo=(id,righe)=>{$('s-'+id).innerHTML=righe.map(([v,t,n],i)=>`<label><input type="radio" name="${id}" id="${id}-${i}" value="${v}"><span>${t}${n?`<small>${n}</small>`:''}</span></label>`).join('')};
for(const k in SCELTE)gruppo(k,SCELTE[k]);
$('s-schema').innerHTML=NOMI.map((n,i)=>`<label><input type="radio" name="schema" id="schema-${i}" value="${i}"><span><svg aria-hidden="true"></svg><b><i style="font-style:normal">${n}</i><small></small></b></span></label>`).join('');
const passo1=([k,t,a,b,p,u])=>`<div class="passo"><label for="c-${k}">${t}${u?`, ${u}`:''}</label><div><button type="button" data-k="${k}" data-d="${-p}" aria-label="${t}: meno">−</button><input type="number" inputmode="numeric" id="c-${k}" min="${a}" max="${b}" step="1"><button type="button" data-k="${k}" data-d="${p}" aria-label="${t}: più">+</button></div>${k==='strati'?'<button type="button" id="massimo"></button>':k==='cambio'?'<small id="n-cambio"></small>':''}</div>`;
const riga=([k,t,a,b,p])=>`<div class="riga"><label for="c-${k}">${t}</label><output for="c-${k}" id="o-${k}"></output><input type="range" id="c-${k}" min="${a}" max="${b}" step="${p}"></div>`;
$('ritmo').innerHTML=riga(RITMO[0])+RITMO.slice(1).map(passo1).join('');
let campi='';
function pannello(){
  if(campi!==S.tipo){campi=S.tipo;$('misure').innerHTML=CAMPI[campi].map(passo1).join('');
    $('formati').innerHTML=FORMATI[campi].map(([n,l,w,,p],i)=>`<button type="button" data-f="${i}">${n}<small>${l} × ${w}<br>${p} kg</small></button>`).join('')}
  document.querySelectorAll('[data-f]').forEach((b,i)=>b.setAttribute('aria-pressed',CAMPI[campi].every(([k],j)=>S.misure[campi][k]===FORMATI[campi][i][j+1])));
  for(const [k] of CAMPI[S.tipo])$('c-'+k).value=S.misure[S.tipo][k];
  $('c-strati').max=D.max;
  $('c-cicli').max=MASSIMI[S.pro];$('c-cicli').value=S.cicli;
  if($('carta'))$('carta').innerHTML=[['Struttura standard in acciaio','Motori brushless standard','PLC touch standard','9 kW installati'],['Struttura alleggerita in alluminio','Motori brushless potenziati','Software avanzato MF TECNO','16 kW installati']].map((v,i)=>v.map(t=>`<li${i===S.pro?' class="scelto"':''}>${t}</li>`).join('')).join('');
$('o-cicli').textContent=S.cicli;$('c-strati').value=D.strati;$('c-cambio').value=tCambio();
  $('massimo').textContent=`Massimo ${D.max}, per ${D.limite}`;$('massimo').setAttribute('aria-pressed',D.strati===D.max);
  $('n-cambio').textContent='Ipotesi: il catalogo non lo indica';$('auto').checked=!!S.auto;$('prot').checked=!!S.prot;$('fogli').hidden=!S.auto;$('quote').hidden=S.vista!=='misure';
  const F=superfici();$('netti').textContent=num(F.netta,1)+' m²';$('lordi').textContent=num(F.lorda,1)+' m²';if($('protetta')){$('protetta').textContent=num(F.chiusa,1)+' m²';$('protetta').parentNode.hidden=$('n-protetta').hidden=!S.prot}
  $('n-lordi').textContent=`rettangolo ${num((F.R[1]-F.R[0])/1e3,2)} × ${num((F.R[3]-F.R[2])/1e3,2)} m, ${S.prot?'protezioni comprese':'senza protezioni'}`;
  $('n-quote').textContent=(S.avv?`Da catalogo: PCA Smart e WRAP 35 con le sue rulliere, uno in fila all’altro, ${num((D.W0+6425+(S.pro?2750:2588))/1e3,2)} m in tutto. Lunghezza e unione delle rulliere si definiscono nel progetto`:D.corto?'Da catalogo: 6,90 × 4,53 m, altezza 3,54 m':S.pro&&S.auto?'Con la stazione falda gli ingombri vengono dal modello, non dal catalogo':S.pro?'Da catalogo: 3,70 × 2,53 m, altezza 2,99 m':S.auto?'Da catalogo: 7,66 × 6,01 m, altezza 3,50 m':'Da catalogo: 5,04 × 2,41 m, altezza 2,93 m')+(S.avv?'':', senza quadro elettrico')+'. I metri quadrati lo comprendono; il nastro di arrivo e i passaggi restano esclusi.';
  for(const k of [...Object.keys(SCELTE),'schema'])for(const e of document.getElementsByName(k))e.checked=e.value===String(S[k]);
  VETRINA?.pannello?.();
  $('avv').checked=!!S.avv;$('vista-4').parentNode.hidden=!S.avv;
  $('testa-0').disabled=S.tipo!=='sacchi';$('testa-2').disabled=S.tipo==='sacchi'; // ventose: sempre provabili, da valutare sul prodotto
  document.querySelectorAll('#s-schema label').forEach((l,i)=>{
    const s=schema(i,S.epal,D.lung,D.larg),P=D.p.P,g=l.querySelector('svg'),t=l.querySelector('small');
    // due strati affiancati: quello dispari e quello pari
    g.setAttribute('viewBox',`${-P/2-90} -690 ${2*P+430} 1380`);
    g.innerHTML=s.strati.map((a,n)=>`<g transform="translate(${n*(P+250)})"><rect x="${-P/2}" y="-600" width="${P}" height="1200" fill="#cfa269"/>`+a.map(c=>{const w=c.giro?D.lung:D.larg,h=c.giro?D.larg:D.lung;return `<rect x="${c.x-w/2+8}" y="${-c.y-h/2+8}" width="${w-16}" height="${h-16}" rx="40" fill="${{sacchi:'#5b9bd8',fardelli:'#5b9bd8',scatole:'#e0b57a'}[S.tipo]}" stroke="#14264a" stroke-width="22"/>`}).join('')+'</g>').join('');
    const [a,b]=s.strati.map(x=>x.length);
    t.innerHTML=`${a===b?a:a+' e '+b} per strato`+(s.come?`, ${s.come.toLowerCase()}`:'')+(s.sporge>=1?`<em>sporge ${num(s.sporge)} mm</em>`:'');
  });
}
function cambia(e){
  if(e.target.id==='auto'||e.target.id==='avv')return imposta(e.target.id,+e.target.checked);
  if(e.target.id==='prot'){S.prot=+e.target.checked;monta();if(S.vista==='misure')inquadra('misure');pannello();h?.snapshot(()=>S);return}
  const c=e.target,k=c.name||c.id.slice(2);
  if(c.type==='number'){if(c.value===''||isNaN(c.value))pannello();else imposta(k,Math.round(Math.max(+c.min,Math.min(+c.max,+c.value))))}
  else imposta(k,isNaN(c.value)?c.value:+c.value);
}
function imposta(k,v){
  if(k==='cambio'&&S.auto)k='cambioAuto';
  if(k==='pro'&&v!==S.pro){S.cicli=MASSIMI[v];S.falda=v?0:1;ultimo=null;ritmo=0} // si riparte dal disegno a catalogo: quello della PRO non ha la stazione falda
  if(k==='formato')CAMPI[S.tipo].forEach(([c],j)=>S.misure[S.tipo][c]=FORMATI[S.tipo][v][j+1]);
  else if(k in S.misure[S.tipo])S.misure[S.tipo][k]=v;else S[k]=v;
  if(k==='tipo')S.testa=v==='sacchi'?'forche':'pinza';
  if(k==='avv'){if(v)S.auto=1;S.vista=v?'film':S.vista==='film'?'tutto':S.vista} // senza rulliera d'uscita il pallet non arriva all'avvolgitore
  if(k==='auto'&&!v){S.avv=0;if(S.vista==='film')S.vista='tutto'}
  calcola();
  if(k==='vista'||k==='disegno')inquadra(S.vista);
  else if(!['cicli','cambio','cambioAuto','tempo','prot'].includes(k)){daccapo();monta();if(['auto','pro','avv','falda'].includes(k))inquadra(S.vista)}
  else if(k==='prot'){monta();inquadra(S.vista)} // le barriere non toccano il lavoro in corso
  else if(k==='cicli'){ultimo=null;ritmo=0}
  pannello();dati();h?.snapshot(()=>S);
}
document.querySelector('aside').addEventListener('input',e=>{if(e.target.type!=='number')cambia(e)}); // i numeri scritti a mano valgono quando si conferma
document.querySelector('aside').addEventListener('change',e=>{if(e.target.type==='number')cambia(e)});
document.querySelector('aside').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='massimo')imposta('strati',18);
  else if(b.dataset.f)imposta('formato',+b.dataset.f);
  else if(b.dataset.k){const c=$('c-'+b.dataset.k);imposta(b.dataset.k,Math.max(+c.min,Math.min(+c.max,+c.value+ +b.dataset.d)))}
});
$('avvia').onclick=()=>{marcia=!marcia;dati()};
const quasi=n=>{daccapo();pronti=Math.max(0,D.giri.length-n)};
$('finale').onclick=()=>{quasi(1);avv=CICLO*.55;marcia=true;imposta('vista',S.avv?'film':'ritiro')}; // subito al pallet pieno, senza aspettare
$('daccapo').onclick=()=>{marcia=false;daccapo();dati()};
$('dati').innerHTML=['Sul pallet','Altezza','Carico','Sporgenza','Un pallet in','Ritmo misurato'].map(t=>`<div><dt>${t}</dt><dd></dd><small></small></div>`).join('');
const celle=[...$('dati').children].map(d=>[d,d.children[1],d.children[2]]);
const scrivi=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const min=s=>s<3600?`${num(s/60,1)} min`:`${num(s/3600,1)} h`;
function dati(){
  const f=cambioT>tCambio()/2?0:D.fatti[Math.min(D.giri.length,pronti+Math.floor(q)+(q%1>.69?1:0))],alto=f?D.strato(f-1)+1:0,t=S.avv?Math.max(D.giri.length/S.cicli*3600+tCambio(),CICLO):D.giri.length/S.cicli*3600+tCambio();
  const v=[[`${f} di ${D.totale}`,S.tipo+(S.auto||finiti?`, pallet finiti ${finiti}`:'')],[`${num(D.p.h+D.alto(alto))} mm`,`${num(D.p.h+D.alto(D.strati))} a fine pallet, max 1.800`],[`${num(f*D.peso)} kg`,`${num(D.totale*D.peso)} a fine pallet, max ${num(D.p.lim)}`],
    [`${num(D.s.sporge)} mm`,D.s.sporge>=1?'per lato, oltre il bordo':'dentro il pallet'],[min(t),`${num(Math.floor(28800/t))} pallet in 8 ore`],
    [ritmo?`${num(ritmo)}/ora`:'–',`cronometro ${Math.floor(crono/60)}:${String(Math.floor(crono%60)).padStart(2,'0')}`]];
  v.forEach(([a,b],i)=>{scrivi(celle[i][1],a);scrivi(celle[i][2],b)});
  // quanto manca: adesso (--q) e a pallet finito (--f), sul massimo ammesso; le barre le disegna la landing
  [[f/D.totale,1],[(D.p.h+D.alto(alto))/1800,(D.p.h+D.alto(D.strati))/1800],[f*D.peso/D.p.lim,D.totale*D.peso/D.p.lim]].forEach((m,i)=>m.forEach((x,j)=>celle[i][0].style.setProperty(j?'--f':'--q',Math.min(1,x).toFixed(3))));
  celle[3][0].className=D.s.sporge>=1?'no':'';
  scrivi($('avvia'),marcia?'Ferma':'Avvia');
}

// ---------- quote ----------
// numeri dei disegni a pagina 9 del catalogo; 5040 è la somma 1600 + 3440.
// [numero, inizio, fine, scostamento, viste in cui compare: 0 3D, 1 pianta, 2 fronte, 3 lato]
const QUOTATO=-2600; // oltre questa x c'è il nastro di arrivo, che il catalogo non comprende
const quoteBase=()=>[
  [1600,[-2565,1217,0],[-965,1217,0],[0,450,0],[1]],[3440,[-965,1217,0],[2475,1217,0],[0,450,0],[1]],[5040,[-2565,1217,0],[2475,1217,0],[0,950,0],[1]],
  [1600,[-2565,-1190,0],[-965,-1190,0],[0,-500,0],[0]],[3440,[-965,-1190,0],[2475,-1190,0],[0,-500,0],[0]],[5040,[-2565,-1190,0],[2475,-1190,0],[0,-1000,0],[0]],
  [2407,[2475,-1190,0],[2475,1217,0],[450,0,0],[0,1]],[870,[-2565,-213,0],[-2565,657,0],[-700,0,0],[0,1]],[685,[-2565,-120,0],[-2565,565,0],[-280,0,0],[1]],
  [2931,[2475,1217,0],[2475,1217,2931],[450,0,0],[0,2]],[5040,[-2565,0,2931],[2475,0,2931],[0,0,300],[2]],
  [2407,[0,-1190,2931],[0,1217,2931],[0,0,300],[3]],[1962,[0,1217,0],[0,1217,1962],[0,350,0],[3]],[2849,[0,1217,0],[0,1217,2849],[0,850,0],[3]]];
const quoteAuto=()=>[
  [1623,[-2588,1217,0],[-965,1217,0],[0,450,0],[1]],[3550,[-965,1217,0],[2585,1217,0],[0,450,0],[1]],[7660,[-2588,1217,0],[5072,1217,0],[0,1050,0],[1]],[7660,[-2588,-4792,0],[5072,-4792,0],[0,-1500,0],[0]],
  [2407,[-2588,-1190,0],[-2588,1217,0],[-450,0,0],[0,1]],[6009,[-2588,-4792,0],[-2588,1217,0],[-1050,0,0],[0,1]],[1182,[5085,-1001,0],[5085,181,0],[450,0,0],[0,1]],
  [3496,[2585,1217,0],[2585,1217,3496],[300,0,0],[0]],[2709,[2065,-4792,0],[2065,-4792,2709],[400,0,0],[0]],
  [7660,[-2588,0,3496],[5072,0,3496],[0,0,300],[2]],[1050,[-2588,0,0],[-2588,0,1050],[-450,0,0],[2]],[3496,[5072,0,0],[5072,0,3496],[950,0,0],[2]],
  [6009,[0,-4792,3496],[0,1217,3496],[0,0,300],[3]],[2709,[0,-4792,0],[0,-4792,2709],[0,-450,0],[3]],[570,[0,1217,0],[0,1217,570],[0,350,0],[3]],[3496,[0,1217,0],[0,1217,3496],[0,900,0],[3]],
  ...D.falda?[[3606,[307,-4792,0],[3913,-4792,0],[0,-350,0],[0,1]],[2400,[3913,-1580,0],[3913,-1580,2400],[350,0,0],[0]],[2400,[5072,0,0],[5072,0,2400],[400,0,0],[2]]]:[]];
// SMART PRO, disegni a pagina 15
const quotePro=()=>[
  [3700,[-1225,1217,0],[2475,1217,0],[0,850,0],[1]],[3440,[-965,1217,0],[2475,1217,0],[0,400,0],[1]],[3700,[-1225,-1308,0],[2475,-1308,0],[0,-900,0],[0]],[3440,[-965,-1308,0],[2475,-1308,0],[0,-450,0],[0]],
  [2100,[-965,-883,0],[-965,1217,0],[-900,0,0],[1]],[2525,[2475,-1308,0],[2475,1217,0],[450,0,0],[0,1]],
  [2992,[2475,1217,0],[2475,1217,2992],[450,0,0],[0,2]],[2342,[-965,0,0],[-965,0,2342],[-700,0,0],[2]],[3700,[-1225,0,2992],[2475,0,2992],[0,0,300],[2]],
  [2525,[0,-1308,2992],[0,1217,2992],[0,0,300],[3]],[2342,[0,1217,0],[0,1217,2342],[0,400,0],[3]],[2992,[0,1217,0],[0,1217,2992],[0,850,0],[3]]];
const quoteCorto=()=>[
  [1785,[-2750,1217,0],[-965,1217,0],[0,450,0],[1]],[3550,[-965,1217,0],[2585,1217,0],[0,450,0],[1]],[6904,[-2750,1217,0],[4154,1217,0],[0,1050,0],[1]],[6904,[-2750,-3315,0],[4154,-3315,0],[0,-900,0],[0]],
  [2100,[-2750,-883,0],[-2750,1217,0],[-450,0,0],[1]],[4532,[-2750,-3315,0],[-2750,1217,0],[-1050,0,0],[0,1]],[1182,[4155,-1001,0],[4155,181,0],[450,0,0],[0,1]],
  [3538,[2585,1217,0],[2585,1217,3538],[300,0,0],[0]],[2719,[2065,-3315,0],[2065,-3315,2719],[400,0,0],[0]],
  [6904,[-2750,0,3538],[4154,0,3538],[0,0,300],[2]],[1101,[-2750,0,0],[-2750,0,1101],[-450,0,0],[2]],[3538,[4154,0,0],[4154,0,3538],[500,0,0],[2]],
  [4532,[0,-3315,3538],[0,1217,3538],[0,0,300],[3]],[2719,[0,-3315,0],[0,-3315,2719],[0,-450,0],[3]],[2908,[0,1217,0],[0,1217,2908],[0,400,0],[3]],[3538,[0,1217,0],[0,1217,3538],[0,900,0],[3]]];
const quoteProLunga=()=>quoteAuto().map(([n,a,b,...r])=>{const m=n===7660?7822:n===3496?3538:n===1623?1785:n,x=v=>v[0]===-2588?[-2750,...v.slice(1)]:v,z=v=>v[2]===3496?[v[0],v[1],3538]:v;return [m,z(x(a)),z(x(b)),...r]});
const quoteLinea=()=>{const x0=S.pro?-2750:-2588,W=D.W0,x1=W+6425,p=W-x0,y0=D.corto?-3315:-4792,H=S.pro?3538:3496,w=D.corto?4532:6009;return [
  ...[[1217,1400,2000,1],[y0,-900,-1500,0]].flatMap(([y,a,b,v])=>[[p,[x0,y,0],[W,y,0],[0,a,0],[v]],[6425,[W,y,0],[x1,y,0],[0,a,0],[v]],[p+6425,[x0,y,0],[x1,y,0],[0,b,0],[v]]]),
  [w,[x0,y0,0],[x0,1217,0],[-1050,0,0],[0,1]],[1370,[x1,-1075,0],[x1,295,0],[450,0,0],[1]],[H,[2585,1217,0],[2585,1217,H],[300,0,0],[0]],[3235,[x1,955,0],[x1,955,3235],[450,0,0],[0,2]],
  [p,[x0,0,H],[W,0,H],[0,0,300],[2]],[6425,[W,0,H],[x1,0,H],[0,0,300],[2]],[p+6425,[x0,0,H],[x1,0,H],[0,0,900],[2]],[H,[x0,0,0],[x0,0,H],[-450,0,0],[2]],
  [w,[0,y0,H],[0,1217,H],[0,0,300],[3]],[3235,[0,1217,0],[0,1217,3235],[0,400,0],[3]],[H,[0,1217,0],[0,1217,H],[0,900,0],[3]]]};
const quoteGiuste=()=>(S.avv?quoteLinea:D.corto?quoteCorto:S.pro&&S.auto?quoteProLunga:S.pro?quotePro:S.auto?quoteAuto:quoteBase)();
// ---------- protezioni e superfici ----------
// tratti [x0,y0,x1,y1,tipo]: 0 rete, 1 cancello con blocco, 2 barriera ottica, 3 passaggio dei colli con rete sopra. Posizioni d'esempio, a circa mezzo metro dalla macchina
const RECINTO=[
  [[-1550,1717,2975,1717,0],[2975,1717,2975,-1700,0],[2975,-1700,2260,-1700,0],[2260,-1700,460,-1700,2],[460,-1700,-450,-1700,0],[-450,-1700,-1550,-1700,1],[-1550,-1700,-1550,-400,0],[-1550,-400,-1550,840,3],[-1550,840,-1550,1717,0]],
  [[-1550,1717,3250,1717,0],[3250,1717,3250,390,0],[3250,390,3250,-1210,2],[3250,-1210,3250,-1330,0],[3250,-1330,4400,-1330,0],[4400,-1330,4400,-1900,0],[4400,-1900,4400,-3000,1],[4400,-3000,4400,-5290,0],[4400,-5290,2170,-5290,0],[2170,-5290,370,-5290,1],[370,-5290,-190,-5290,0],[-190,-5290,-190,-1500,0],[-190,-1500,-1550,-1500,0],[-1550,-1500,-1550,-400,0],[-1550,-400,-1550,840,3],[-1550,840,-1550,1717,0]],
  [[-1550,1717,2720,1717,0],[2720,1717,2720,390,0],[2720,390,2720,-1210,2],[2720,-1210,2720,-2000,0],[2720,-2000,2720,-3100,1],[2720,-3100,2720,-3790,0],[2720,-3790,2170,-3790,0],[2170,-3790,370,-3790,1],[370,-3790,-190,-3790,0],[-190,-3790,-190,-1500,0],[-190,-1500,-1550,-1500,0],[-1550,-1500,-1550,-400,0],[-1550,-400,-1550,840,3],[-1550,840,-1550,1717,0]],
  // recinzione del WRAP 35, dal disegno: x dall'inizio della sua rulliera
  [[0,-1565,6445,-1565,0],[0,698,1810,698,0],[1810,698,1810,1517,0],[1810,1517,3620,1517,0],[3620,1517,4490,1517,1],[4490,1517,4490,698,0],[4490,698,6445,698,0],[1630,698,1630,-1190,2],[1630,-1190,1630,-1565,0],[4720,698,4720,-1190,2],[4720,-1190,4720,-1565,0]]];
const qualeRecinto=()=>D.corto?2:+!!S.auto,quadroX=()=>S.auto?1130:S.prot?-200:S.pro?430:0;
// sagome a terra [x0,x1,y0,y1]: macchina con la sua area di lavoro, linea, quadro e, se accesi, modulo e stazioni
const sagome=()=>S.auto?[[-965,2585,S.pro?-1308:-1190,1217],[S.pro?-2750:-2588,-965,-213,657],[-1552,-349,-2115,-1602],[585,D.corto?4154:5085,-1114,293],[883,1728,D.mag-721,-1114],[345,2090,D.mag-721,D.mag+721],...D.falda?[[386,3913,-3331,-1582]]:[],...D.ogni?[[-648,592,-1240,-240]]:[],...S.avv?[[0,6425,-1075,295],[2660,4110,295,1170],[1900,3100,1555,1940]].map(([a,b,c,d])=>[a+D.W0,b+D.W0,c,d]):[]]
  :[[-965,2475,S.pro?-1308:-1190,1217],[S.pro?-1225:-2565,-965,-213,657],[-2682+quadroX(),-1479+quadroX(),-1265,-752]];
function superfici(){
  const r=sagome(),U=i=>[...new Set(r.flatMap(q=>[q[i],q[i+1]]))].sort((a,b)=>a-b),X=U(0),Y=U(2);let netta=0;
  for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++)if(r.some(q=>q[0]<X[i]&&q[1]>X[i-1]&&q[2]<Y[j]&&q[3]>Y[j-1]))netta+=(X[i]-X[i-1])*(Y[j]-Y[j-1]); // l'area sovrapposta conta una volta
  const f=S.prot?[...RECINTO[qualeRecinto()],...S.avv?RECINTO[3].map(([a,b,c,d])=>[a+D.W0,b,c+D.W0,d]):[]]:[],x=[...X,...f.flatMap(t=>[t[0],t[2]])],y=[...Y,...f.flatMap(t=>[t[1],t[3]])],R=[Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)];
  // dentro il perimetro chiuso; per il WRAP 35 la zona tra le sue due barriere ottiche
  const chiusa=S.prot?Math.abs(RECINTO[qualeRecinto()].reduce((a,[x0,y0,x1,y1])=>a+x0*y1-x1*y0,0))/2+(S.avv?3090*2263+2680*819:0):0;
  return {chiusa:chiusa/1e6,netta:netta/1e6,lorda:(R[1]-R[0])*(R[3]-R[2])/1e6,R};
}
// ---------- scena ----------
const CATENE=[942.5,1668.5],MAGLIE=66; // le catene passano nei varchi tra i rulli
let R,scena,cam,root,N={},monta=()=>{},vola=()=>{},inquadra=()=>{},muovi=()=>{};
const lin=v=>Math.pow(v/255,2.2);
function geo(m,ox=0,oy=0,oz=0){
  // nel file ogni valore è la differenza dal precedente dello stesso asse: pesa la metà
  const by=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,so=(a,k)=>{for(let i=k;i<a.length;i++)a[i]+=a[i-k];return a},p=so(new Int16Array(by(m.p)),3),P=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=3){P[i]=p[i]/10-ox;P[i+1]=p[i+1]/10-oy;P[i+2]=p[i+2]/10-oz}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(so(new Int8Array(by(m.n)),3),v=>v/127),3));
  g.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(so(new Uint8Array(by(m.c)),3),lin),3));g.setIndex(new THREE.BufferAttribute(so(new Uint16Array(by(m.i)),1),1));
  return g;
}
function scatola(parti){ // unisce più parallelepipedi colorati: [lx,ly,lz,x,y,z,colore]
  const p=[],n=[],c=[],ix=[];
  for(const [a,b,h,x,y,z,col] of parti){const g=new THREE.BoxGeometry(a,b,h),k=new THREE.Color(col).convertSRGBToLinear(),o=p.length/3,q=g.attributes.position.array;
    for(let i=0;i<q.length;i+=3){p.push(q[i]+x,q[i+1]+y,q[i+2]+z);c.push(k.r,k.g,k.b)}n.push(...g.attributes.normal.array);ix.push(...Array.from(g.index.array,v=>v+o))}
  const g=new THREE.BufferGeometry();for(const [k,v] of [['position',p],['normal',n],['color',c]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);return g;
}
// rulliera, catene, magazzino e rialzi: ingombri dal disegno a pagina 9 del catalogo, forme semplificate
// linea della SMART PRO: corta sulla Base (3700 in tutto), allungata a monte sull'Automatica (1785)
function lineaPro(g,corta){
  g=g.clone();const p=g.attributes.position,X=[...Array(p.count).keys()].map(i=>p.getX(i)),pressa=i=>p.getZ(i)>960&&X[i]<-900,ix=[...g.index.array],k=[];
  for(let i=0;i<ix.length;i+=3)if(!corta||Math.max(X[ix[i]],X[ix[i+1]],X[ix[i+2]])>-1225&&![0,1,2].some(j=>pressa(ix[i+j])))k.push(ix[i],ix[i+1],ix[i+2]);
  X.forEach((x,i)=>p.setX(i,corta?Math.max(-1225,x):x<-1550?-1550+(x+1550)*1200/1015:x));g.setIndex(k);return g;
}
const alluminio=g=>{const c=g.attributes.color,a=c.array.slice(),l=[202,207,212].map(lin);for(let i=0;i<a.length;i+=3)if(a[i+2]>.2&&a[i]<.05)a.set(l,i);return [c,new THREE.BufferAttribute(a,3)]};
const vent=(xs,ys,z)=>xs.flatMap(x=>ys.flatMap(y=>[[76,76,34,x,y,z+17,'#23282d'],[24,24,60,x,y,z+60,'#b9bec3']]));
// ventose della pinza: larghe quanto il foglio per le interfalde, quanto il collo se sono la testata scelta
function ventose(){
  const mia=S.testa==='ventose',a=mia?Math.min(260,D.larg/2-45):260,b=mia?Math.min(400,D.lung/2-50):400,ys=b>230?[-b,0,b]:[-b,b],i='#b9bec3';
  return scatola([...vent([-a,a],mia?ys:[-b,b],0),...(mia?ys:[-b,b]).map(y=>[2*a+40,40,30,0,y,100,i]),[40,2*b+40,30,0,0,130,i],...mia?[[180,260,24,0,0,155,'#1f3f93']]:[]]);
}
// MF WRAP 35: rulliere, tavola girevole, colonna con carrello della bobina e quadro. Forme semplificate dal disegno
function avvolgitore(pezzo,nodo){
  const w=N.wrap=nodo(root,0,-390,0),gr='#8d9196',in_='#b9bec3',bl='#1f3f93',ch='#d9dcde',ne='#23282d',ro='#d8402b',b=[],rulli=[];
  for(const [a,z] of [[20,2235],[4200,6425]]){for(const y of [-655,655])b.push([z-a,60,290,(a+z)/2,y,455,bl]);for(const x of [a+210,(a+z)/2,z-210])for(const y of [-600,600])b.push([70,70,310,x,y,155,gr],[150,150,16,x,y,8,ne]);for(let x=a+70;x<z-40;x+=121)rulli.push(x)}
  b.push([1300,1300,90,TAVOLA,0,75,gr],[760,760,170,TAVOLA,0,205,ne],[300,240,220,TAVOLA+80,-800,200,bl]); // basamento, ralla, motore
  b.push([1450,560,60,3385,1250,30,gr],[357,390,3175,3415,1345,1647,ch],[90,24,2700,3615,1140,1750,ne],[120,60,2900,3180,1450,1510,ne]); // colonna, guida e catena portacavi
  b.push([420,200,120,3000,1010,690,ro],[90,90,630,2900,1040,315,gr],[90,90,630,3100,1040,315,gr]); // gruppo di taglio e saldatura
  b.push([1200,385,1900,2500,2137,950,ch],[330,12,240,2300,2336,1400,ne],[70,14,70,2700,2336,1400,ro]); // quadro con touch screen
  pezzo(scatola(b),w);
  const mr=new THREE.MeshStandardMaterial({color:new THREE.Color('#dcdfe2').convertSRGBToLinear(),roughness:.35,metalness:.3}),t=new THREE.Matrix4();
  const fila=(xs,l,padre,y=0)=>{const r=new THREE.InstancedMesh(new THREE.CylinderGeometry(38,38,l,14),mr,xs.length);xs.forEach((x,i)=>r.setMatrixAt(i,t.makeTranslation(x,y,562)));r.castShadow=r.receiveShadow=true;r.frustumCulled=false;padre.add(r)};
  fila(rulli,1250,w);
  N.tavola=nodo(w,TAVOLA);pezzo(scatola([...[-570,570].map(y=>[1400,60,170,0,y,475,bl]),[1300,1080,60,0,0,390,gr],[700,700,60,0,0,330,in_]]),N.tavola);fila([-605,-484,-363,-242,-121,0,121,242,363,484,605],1080,N.tavola);
  N.carrello=nodo(w,3870,1250,0);pezzo(scatola([[480,300,60,0,60,330,bl],[480,300,60,0,60,-330,bl],[60,300,700,210,60,0,bl],[200,120,300,-170,90,60,ne]]),N.carrello);
  for(const [x,y,ra,col] of [[60,40,120,'#eef3f6'],[-130,-70,32,'#5b6066'],[-60,-90,32,'#5b6066']]){const c=new THREE.Mesh(new THREE.CylinderGeometry(ra,ra,500,24),new THREE.MeshStandardMaterial({color:new THREE.Color(col).convertSRGBToLinear(),roughness:.4}));c.rotation.x=Math.PI/2;c.position.set(x,y,0);c.castShadow=true;N.carrello.add(c)}
  // film: quattro pareti di lato 1 attorno al carico e il lembo teso dalla bobina allo spigolo
  const cv=document.createElement('canvas');cv.width=8;cv.height=256;const x=cv.getContext('2d');for(let i=0;i<256;i++){x.fillStyle=`rgba(255,255,255,${.42+.3*((i*7)%23/23)*(i%16<5)})`;x.fillRect(0,i,8,1)}
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;const mf=new THREE.MeshStandardMaterial({map:tx,color:new THREE.Color('#e3eef5').convertSRGBToLinear(),transparent:true,roughness:.15,metalness:.1,side:THREE.DoubleSide,depthWrite:false});
  const pareti=n=>{const g=new THREE.BufferGeometry(),p=[],u=[],ix=[],q=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];for(let i=0;i<n;i++){const a=q[i],c=q[(i+1)%4];for(const [k,l] of [[a,0],[c,1]])for(const z of [-.5,.5]){p.push(...k,z);u.push(l,z+.5)}const o=i*4;ix.push(o,o+2,o+3,o,o+3,o+1)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mf);m.frustumCulled=false;m.renderOrder=2;w.add(m);return m};
  N.film=pareti(4);N.film2=pareti(4);N.lembo=pareti(1);
}
// muletto generico: l'origine è il dorso delle forche, che guardano verso +x
function muletto(pezzo,nodo){
  const m=N.muletto=nodo(root),gi='#e8b400',ne='#23282d',gr='#5b6066',bl='#1f3f93',b=[[1500,1080,520,-1250,0,520,gi],[420,1060,560,-1880,0,760,ne],[520,560,90,-1330,0,830,ne],[120,520,480,-1600,0,1090,ne],[160,700,560,-560,0,900,gi],[60,60,360,-700,0,1230,ne]];
  for(const y of [-1,1])b.push([70,90,2150,-160,y*330,1125,gr],[60,60,1330,-560,y*480,1450,ne],[60,60,1330,-1780,y*480,1450,ne]);
  b.push([1320,1060,50,-1170,0,2130,ne],[70,700,80,-160,0,2170,gr]);
  b.push([330,400,560,-1400,0,1150,bl],[420,330,150,-1130,0,930,ne],[420,90,90,-1080,240,1240,bl],[420,90,90,-1080,-240,1240,bl]); // chi guida
  pezzo(scatola(b),m);
  const giro=(ra,l,x,y,z,col)=>{const c=pezzo(new THREE.CylinderGeometry(ra,ra,l,22),m,new THREE.MeshStandardMaterial({color:new THREE.Color(col).convertSRGBToLinear(),roughness:.8}));c.position.set(x,y,z);return c};
  for(const y of [-460,460]){giro(300,200,-560,y,300,ne);giro(130,210,-560,y,300,'#b9bec3');giro(240,190,-1720,y,240,ne);giro(100,200,-1720,y,240,'#b9bec3')}
  const testa=new THREE.Mesh(new THREE.SphereGeometry(125,18,14),new THREE.MeshStandardMaterial({color:new THREE.Color('#d9a883').convertSRGBToLinear(),roughness:.8})),casco=new THREE.Mesh(new THREE.SphereGeometry(142,18,10,0,2*Math.PI,0,Math.PI/2),new THREE.MeshStandardMaterial({color:new THREE.Color('#f4f6f8').convertSRGBToLinear(),roughness:.4}));
  testa.position.set(-1380,0,1560);casco.position.set(-1380,0,1590);casco.rotation.x=Math.PI/2;testa.castShadow=casco.castShadow=true;m.add(testa,casco);
  N.forche=nodo(m);
}
function modulo(pezzo,nodo,corto){
  const m=nodo(root),dy=corto?1503:0,mag=-4096+dy,fine=corto?4155:5085,gr='#8d9196',in_='#b9bec3',bl='#1f3f93',ro='#d8402b',b=[];
  for(const [x,y] of [[-817,1072],[-817,-745],[2335,1072],[2335,525]])b.push([270,270,565,x,y,282.5,gr]); // rialzi della macchina
  for(const x of [-2480,-1500,-620,320])for(const y of [-150,594])b.push([90,90,243,x,y,121.5,in_]); // rialzi della linea
  const rialzi=pezzo(scatola([...[-2700,-3700,-4700].flatMap(x=>[-80,524].map(y=>[90,90,243,x,y,121.5,in_])),[900,1300,243,-5250,222,121.5,bl]]),m); // sotto il nastro di arrivo
  for(const y of [263,-1084]){b.push(y>0?[fine-570,60,150,(fine+570)/2,y,535,in_]:[fine-570,60,110,(fine+570)/2,y,525,in_]);for(const x of corto?[650,1900,3150,4070]:[650,1900,3150,4300,5000])b.push([80,80,470,x,y,235,gr],[150,150,16,x,y,8,bl])}
  for(const x of CATENE){b.push([60,3660-dy,90,x,-2945+dy/2,540,bl],[34,1300,40,x,-465,560,bl],[60,110,110,x,-4760+dy,530,'#5b6066']);for(const y of corto?[-1500]:[-1500,-2300,-3100])b.push([80,80,545,x,y,272.5,gr],[150,150,16,x,y,8,bl])}
  for(const y of corto?[-1500]:[-1500,-2300,-3100])b.push([726,60,60,1305,y,420,gr]);
  b.push([800,50,50,1305,-4760+dy,530,in_],[260,150,150,1830,-4760+dy,530,bl]); // albero e motore delle catene
  for(const x of [560,1980])for(const y of [-3420+dy,-4772+dy])b.push([90,90,2100,x,y,1050,gr],[170,170,16,x,y,8,bl]); // montanti
  for(const y of [-3420+dy,-4772+dy])for(const z of [300,2060])if(y<mag||z>400)b.push([1420,80,80,1270,y,z,gr]);
  for(const x of [560,1980])for(const z of [300,2060])b.push([80,1270,80,x,mag,z,gr]);
  b.push([30,1270,900,505,mag,1560,ro],[60,260,2300,2060,mag,1559,bl],[60,260,2300,430,mag,1559,bl]);
  for(const s of [-1,1])b.push([60,900,120,1270+s*640,mag,820,bl]); // forche che reggono la pila
  pezzo(scatola(b),m);
  if(!corto){
  // maglie delle due catene che portano i pallet dal magazzino alla rulliera: corrono insieme al pallet
  N.maglie=new THREE.InstancedMesh(new THREE.BoxGeometry(34,52,16),new THREE.MeshStandardMaterial({color:new THREE.Color('#2b3036').convertSRGBToLinear(),roughness:.5,metalness:.4}),2*MAGLIE);N.maglie.receiveShadow=true;N.maglie.frustumCulled=false;N.comune.add(N.maglie);
  }
  const rulli=Math.floor((fine-600)/121);
  const r=new THREE.InstancedMesh(new THREE.CylinderGeometry(38,38,1287,14),new THREE.MeshStandardMaterial({color:new THREE.Color('#dcdfe2').convertSRGBToLinear(),roughness:.35,metalness:.3}),rulli),t=new THREE.Matrix4();
  for(let i=0;i<rulli;i++)r.setMatrixAt(i,t.makeTranslation(640+i*121,-410,562));r.castShadow=r.receiveShadow=true;r.frustumCulled=false;m.add(r);m.rialzi=rialzi;return m;
}
// stazione falda: tavolo con la pila, portale con carrello e telaio a ventose. PILA e' quella delle interfalde
function stazione(pezzo,nodo){
  const s=N.stazione=nodo(N.comune),gr='#8d9196',in_='#b9bec3',bl='#1f3f93',ro='#d8402b',ca='#d3a765',b=[];
  for(const y of [-1627,-3286]){for(const x of [431,2230,3868])b.push([90,90,1480,x,y,740,gr],[160,160,16,x,y,8,bl]);b.push([3527,90,90,2150,y,1480,gr])}
  for(const x of [431,3868])b.push([90,1570,90,x,-2456,1480,gr]);
  b.push([90,636,90,2230,-2923,1480,gr],[90,611,90,2230,-1976.5,1480,gr]); // traversa centrale aperta: ci passa la colonna delle ventose
  for(const y of [-2282,-2605])b.push([3437,70,60,2150,y,1555,in_]);
  b.push([1548,1569,30,3049,-2456,585,in_],[1548,24,330,3049,-3286,430,ro],[1548,24,330,3049,-1627,430,ro],[24,1569,330,3868,-2456,430,ro]);
  for(const [x,y] of [[2380,-2700],[2380,-2200],[3692,-2700],[3692,-2200],[2800,-1890],[3270,-1890],[2800,-3010],[3270,-3010]])b.push([30,30,320,x,y,760,'#23282d']); // guide della pila
  pezzo(scatola(b),s);
  N.carro=nodo(s);pezzo(scatola([[420,460,60,0,-2443,1615,bl],[150,150,220,-120,-2300,1740,'#5b6066'],[110,110,240,150,-2600,1760,bl]]),N.carro);
  N.telaio=nodo(N.carro);pezzo(scatola([...vent([-420,0,420],[-2700,-2200],0),[960,50,40,0,-2700,110,in_],[960,50,40,0,-2200,110,in_],[60,560,40,0,-2450,140,in_],[110,110,1050,0,-2450,680,in_]]),N.telaio);
  N.interf=nodo(N.comune);
  const {x,y,z}=PILA,t=[[1240,1000,30,x,y,z-135,in_]];for(const a of [-540,540])for(const c of [-440,440])t.push([70,70,z-150,x+a,y+c,(z-150)/2,gr]);
  pezzo(scatola(t),N.interf);
  N.ventose=pezzo(new THREE.BufferGeometry(),N.pinza);
  const g=scatola([[1,1,1,0,0,0,ca]]);
  N.fogli=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),90);N.fogli.castShadow=N.fogli.receiveShadow=true;N.fogli.frustumCulled=false;root.add(N.fogli);
}
function recinto(tratti,pezzo,g,rete){
  const b=[],ne='#23282d',gi='#e8b400',ro='#c4242b',fermo=(x,y)=>b.push([110,110,150,x,y,1125,gi],[130,130,50,x,y,1125,ro]);
  const luce=new THREE.MeshBasicMaterial({color:'#ff3b30',transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});
  const telo=(cx,cy,l,z0,z1,oriz,m)=>{const p=new THREE.PlaneGeometry(l,z1-z0),u=p.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*l/100,u.getY(i)*(z1-z0)/100);const x=new THREE.Mesh(p,m);x.rotation.set(Math.PI/2,oriz?0:Math.PI/2,0);x.position.set(cx,cy,(z0+z1)/2);g.add(x);return x};
  for(const [x0,y0,x1,y1,tipo] of tratti){
    const oriz=y0===y1,l=Math.hypot(x1-x0,y1-y0),n=tipo>1?1:Math.ceil(l/1500),p=i=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n];
    for(let i=0;i<=n;i++){const [x,y]=p(i);b.push(tipo===2?[120,120,1900,x,y,950,gi]:[60,60,2000,x,y,1000,gi],[150,150,12,x,y,6,ne])}
    for(let i=0;i<n;i++){const [a,c]=p(i+.5),z0=tipo===3?1700:150;
      if(tipo===2){N.fasci.push([telo(a,c,l,g!==N.prot[0]?700:300,1800,oriz,luce),g,x0,Math.min(y0,y1),x1,Math.max(y0,y1)]);continue}
      telo(a,c,l/n,z0,1980,oriz,rete);const s=tipo===1?50:28,col=tipo===1?gi:ne;
      for(const z of [z0,1980])b.push(oriz?[l/n,s,s,a,c,z,col]:[s,l/n,s,a,c,z,col])}
    if(tipo===1||tipo===2)fermo(...p(0));
  }
  pezzo(scatola(b),g);
}
function costruisci(){
  R=new THREE.WebGLRenderer({antialias:true});R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  scena=new THREE.Scene();scena.background=new THREE.Color(VETRINA?'#ffffff':'#e4eaf2').convertSRGBToLinear();scena.fog=new THREE.Fog(scena.background,14,30);
  cam=new THREE.PerspectiveCamera(34,1,.1,60);cam.up.set(0,0,1);
  scena.add(new THREE.HemisphereLight('#ffffff','#a9b3c4',.72));
  const sole=new THREE.DirectionalLight('#fff6e8',.78);sole.position.set(-3,-6,9);sole.target.position.set(0,0,.5);sole.castShadow=true;sole.shadow.mapSize.set(2048,2048);
  Object.assign(sole.shadow.camera,{left:-7,right:7,top:7,bottom:-6,near:1,far:20});sole.shadow.normalBias=.02;scena.add(sole,sole.target);
  root=new THREE.Group();root.scale.setScalar(.001);scena.add(root);
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.12}),opaco=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
  const pezzo=(g,padre,m=mat)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=true;padre.add(x);return x};
  const nodo=(padre,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);padre.add(g);return g};
  // la SMART usa i pezzi del CAD (c_*), la PRO quelli rifatti dal catalogo: si scambiano in monta()
  const M=MODELLO,due=(n,p,...o)=>{const a=geo(M['c_'+n],...o),b=geo(M[n],...o),m=pezzo(a,p);N.due.push([m,a,b]);return m};N.due=[];
  N.mac=nodo(root);N.linea=nodo(root);N.quadro=pezzo(geo(M.quadro),root);
  due('fisso',N.mac);N.tratto=pezzo(geo(M.c_linea),N.linea);{const l=geo(M.linea);N.tratti=[N.tratto.geometry,lineaPro(l,1),lineaPro(l,0)]}N.guidaA=due('guidaA',N.linea);N.guidaB=due('guidaB',N.linea);N.rullo=due('rullo',N.linea);N.battuta=pezzo(geo(M.c_battuta),root);
  N.colonna=nodo(N.mac);N.braccio=nodo(N.colonna);
  due('colonna',N.colonna);due('braccio',N.braccio);for(const [,,g] of N.due.slice(-2))g.setAttribute('color',alluminio(g)[1]);
  // motori in vista e braccio più lungo della SMART PRO, dal disegno a pagina 15
  const sc='#2b2f34',pr=[pezzo(scatola([[210,210,420,-817,1072,1960,'#8d9196'],[170,170,172,-817,1072,2256,sc]]),N.mac),pezzo(scatola([[160,170,170,1880,920,2907,'#8d9196'],[300,150,150,2110,920,2907,sc]]),N.colonna),pezzo(scatola([[430,117,90,1664,-1249,2010,'#cacfd4']]),N.braccio)];N.soloPro=pr;
  N.testata=nodo(N.braccio);due('testata',N.testata);N.pinza=nodo(N.testata,1650,-850);
  N.corpo=due('corpo',N.pinza,1650,-850);due('pinza',N.pinza,1650,-850);N.pressore=due('pressore',N.pinza,1650,-850);
  N.fdx=pezzo(geo(M.c_forcaDx,1845,-850,1349),N.pinza);N.fsx=pezzo(geo(M.c_forcaSx,1455,-850,1349),N.pinza);N.due.push([N.fdx,N.fdx.geometry,geo(M.forcaDx,1822,-850,1462)],[N.fsx,N.fsx.geometry,geo(M.forcaSx,1478,-850,1462)]);
  const gan=s=>scatola([[10,320,170,0,0,0,'#23282d'],[8,320,210,9*s,0,15,'#b9bec3'],[40,120,30,-8*s,0,120,'#b9bec3']]);
  N.ga=pezzo(gan(1),N.pinza);N.gb=pezzo(gan(-1),N.pinza);
  // pavimento, nastro di arrivo e uscita della linea
  const terra=new THREE.Mesh(new THREE.PlaneGeometry(60000,60000),VETRINA?new THREE.ShadowMaterial({opacity:.2}):new THREE.MeshStandardMaterial({color:new THREE.Color('#b4bfce').convertSRGBToLinear(),roughness:.95}));terra.receiveShadow=true;root.add(terra);
  const gi='#e8b400',b=[[2300,600,40,-3740,222,786,'#23282d'],[2300,40,140,-3740,-100,745,'#b9bec3'],[2300,40,140,-3740,544,745,'#b9bec3']];
  for(const x of [-2700,-3700,-4700])for(const y of [-80,524])b.push([60,60,690,x,y,345,'#b9bec3']);
  b.push([900,1300,820,-5250,222,1470,'#1f3f93'],[900,240,1060,-5250,-308,530,'#1f3f93'],[900,240,1060,-5250,752,530,'#1f3f93'],[20,820,1060,-5680,222,530,'#101a2e']);
  N.arrivo=pezzo(scatola(b),N.linea);
  N.quote=new THREE.Group();scena.add(N.quote);
  N.base=pezzo(scatola([[60,2500,4,560,-335,2,gi],[60,2500,4,2100,-335,2,gi],[1600,60,4,1330,-1555,2,gi]]),root);
  N.comune=nodo(root);N.moduli=[modulo(pezzo,nodo),modulo(pezzo,nodo,1)];stazione(pezzo,nodo);avvolgitore(pezzo,nodo);muletto(pezzo,nodo);N.lame=pezzo(new THREE.BufferGeometry(),N.forche);
  {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#23282d';x.fillRect(0,0,6,64);x.fillRect(0,0,64,6);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;const rete=new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false});
    N.fasci=[];N.prot=RECINTO.map(()=>nodo(root));N.prot.forEach((g,i)=>recinto(RECINTO[i],pezzo,g,rete))}
  // colli: geometria di lato 1, scalata sulle misure scelte
  const gs=geo(M.sacco,1035,-635,144);gs.computeBoundingBox();{const v=gs.boundingBox;gs.translate(0,0,-v.max.z/2-v.min.z/2);gs.scale(1/(v.max.x-v.min.x),1/(v.max.y-v.min.y),1/(v.max.z-v.min.z))}
  const conf=[];for(let i=0;i<6;i++)conf.push([.47,.315,.97,(i%2-.5)*.49,(Math.floor(i/2)-1)*.33,-.01,'#e2774f'],[.475,.32,.3,(i%2-.5)*.49,(Math.floor(i/2)-1)*.33,.05,'#f7efe6']);
  N.forme={sacchi:gs,fardelli:scatola([...conf,[.96,.96,.02,0,0,.49,'#f3d9cc']]),scatole:scatola([[.985,.985,.985,0,0,0,'#c99a5b'],[.13,.987,.99,0,0,.001,'#e3c08c']])}; // fardello: sei confezioni nel film
  N.colli=new THREE.InstancedMesh(gs,opaco,1200);N.colli.castShadow=N.colli.receiveShadow=true;N.colli.frustumCulled=false;root.add(N.colli);
  N.presa=pezzo(gs,N.pinza,opaco);N.pallet=pezzo(new THREE.BufferGeometry(),root,opaco);N.uscito=pezzo(N.pallet.geometry,root,opaco);N.ritirato=pezzo(N.pallet.geometry,root,opaco);N.attesa=pezzo(N.pallet.geometry,N.stazione,opaco);N.pila=Array.from({length:10},()=>pezzo(N.pallet.geometry,N.comune,opaco));

  const T=new THREE.Matrix4(),Q=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1),A=new THREE.Vector3(),B=new THREE.Vector3();
  const passo=(a,b,p)=>{const u=Math.max(0,Math.min(1,(p-a)/(b-a)));return u*u*(3-2*u)};
  monta=()=>{
    N.colli.geometry=N.presa.geometry=N.forme[S.tipo];
    const P=D.p.P,H=D.p.h,l='#cfa269',s='#bd8f58',k=[],largo=P===800?[145,100,145,100,145]:[145,100,100,145,100,100,145];
    const sotto=H-66,vuoto=(P-largo.reduce((a,b)=>a+b))/(largo.length-1);let x=-P/2;
    for(const w of largo){k.push([w,1200,22,x+w/2,0,H-11,l]);x+=w+vuoto}
    for(const y of [-527.5,0,527.5]){k.push([P,145,22,0,y,H-33,s]);for(const [a,w] of [[-P/2+50,100],[0,145],[P/2-50,100]])k.push([w,145,sotto,a,y,22+sotto/2,s])}
    for(const [a,w] of [[-P/2+50,100],[0,145],[P/2-50,100]])k.push([w,1200,22,a,0,11,l]);
    N.pallet.geometry.dispose();N.pallet.geometry=scatola(k);
    for(const g of [N.pallet,N.uscito,N.ritirato,N.attesa,...N.pila]){g.geometry=N.pallet.geometry;g.rotation.z=S.auto?Math.PI/2:0}
    N.mac.position.z=D.z.mac;N.linea.position.z=D.z.linea;N.comune.visible=!!S.auto;N.moduli.forEach((m,i)=>m.visible=!!S.auto&&i===+D.corto);
    const corta=S.pro&&!S.auto;N.tratto.geometry=N.tratti[S.pro?corta?1:2:0];N.guidaA.visible=N.guidaB.visible=N.rullo.visible=!corta;N.arrivo.position.x=corta?1340:0;
    N.due.forEach(([m,a,b])=>m.geometry=S.pro?b:a);N.battuta.visible=!S.pro&&!S.auto;N.battuta.position.set(D.xc+D.p.P/2-1780,D.yc+183,0);N.fdx.position.z=N.fsx.position.z=S.pro?1462:1349;N.soloPro.forEach(m=>m.visible=!!S.pro);N.stazione.visible=!!D.falda;N.interf.visible=!!D.ogni;N.ventose.visible=!!D.ogni||S.testa==='ventose';N.ventose.geometry.dispose();N.ventose.geometry=ventose();
    {const y=P===800?186:236;N.lame.geometry.dispose();N.lame.geometry=scatola([[60,900,90,-90,0,120,'#5b6066'],[60,900,90,-90,0,470,'#5b6066'],...[-y,y].flatMap(v=>[[1150,110,40,575,v,45,'#3a4046'],[45,110,520,-30,v,285,'#3a4046']])])}
    N.wrap.visible=!!S.avv;N.wrap.position.x=D.W0;N.prot[3].position.x=D.W0;
    sole.position.x=S.avv?1.5:-3;sole.target.position.x=S.avv?4.5:0;const om=S.avv?11:7;Object.assign(sole.shadow.camera,{left:-om,right:om,top:om,bottom:-om+1});sole.shadow.camera.updateProjectionMatrix();N.base.visible=!S.auto;N.prot.forEach((g,i)=>g.visible=!!S.prot&&(i===qualeRecinto()||i===3&&!!S.avv));N.quadro.position.set(quadroX(),S.auto?-850:0,0);
    N.guidaA.position.y=(502-D.larg)/2;N.guidaB.position.y=-(502-D.larg)/2;N.rullo.position.z=D.alt-243;
    N.corpo.scale.x=S.pro?D.ap:(172*D.ap+35)/182;N.fdx.position.x=172*D.ap+(S.pro?0:45);N.fsx.position.x=-N.fdx.position.x;N.corpo.visible=!!S.pro||S.testa==='forche';
    N.fdx.visible=N.fsx.visible=N.pressore.visible=S.testa==='forche';N.ga.visible=N.gb.visible=S.testa==='pinza';
    for(const g of [N.ga,N.gb]){g.scale.set(1,D.lung*.8/320,D.alt*.7/170);g.position.z=1400-D.alt/2}
    N.presa.scale.set(D.larg,D.lung,D.alt);N.presa.position.z=D.base+D.alt/2;quota();
  };
  muovi=()=>{
    const k=Math.floor(q),p=q-k,ora=pronti+k,fine=ora>=D.giri.length,g=D.giri[Math.min(ora,D.giri.length-1)],fg=!fine&&!!g.foglio,c=fg?{x:D.xc,y:D.yc,k:g.k,giro:1}:D.posto(g.i??0),st=fg?10:D.stacco(g.i??0);
    const f=(a,b)=>fine?0:passo(a,b,p); // tempi misurati sul video, in quote del ciclo
    const nastro=fg?0:f(.45,.62),scende=f(.08,.185),chiude=f(.187,.21),alza=f(.237,.345),va=f(.395,.578),ruota=f(.4,.53),cala=f(.553,.68),apre=f(.687,.711),cade=f(.69,.718),risale=f(.741,.88),torna=f(.85,1),ruota2=f(.86,.985),prep=f(.9,.95),att=f(.9,1);
    const giuZ=D.base+D.z.mac,rip=D.z.riposo,presa=(fg?PILA.z:807+D.z.linea)-giuZ,sotto=D.zp+D.quota(c.k)-(fg?FOGLIO:0),pY=n=>D.giri[n]?.foglio?PILA.y:222,qui=pY(ora),poi=pY(ora+1);
    const posa=Math.max(-1015,Math.min(615,sotto+st-giuZ)),alto=Math.max(D.z.sopra,Math.min(615,D.zp+35+D.quota(c.k)+D.alt-giuZ));
    N.colonna.position.x=-1678+(Math.min(c.x,1790)-1650+1678)*(va-torna);
    N.testata.position.y=850+qui+(Math.max(c.y,-885)-qui)*va+(poi-Math.max(c.y,-885))*torna;
    N.pinza.rotation.z=Math.PI/2*(1-(1-c.giro)*(ruota-ruota2));
    N.braccio.position.z=rip+(presa-rip)*scende+(alto-presa)*alza+(posa-alto)*(cala-risale)+(rip-alto)*att;
    const fo=(fg?-32:-32+32*chiude-15*apre-17*prep)*Math.PI/180;N.fdx.rotation.y=fo;N.fsx.rotation.y=-fo;
    N.pressore.position.z=-Math.max(0,Math.min(80,162-D.alt))*(fg?0:chiude-risale);N.ventose.position.z=D.base+(D.alt+(S.testa==='ventose'?0:12))*(fg?1-passo(0,.08,p)+f(.76,.9):1);
    const ga=D.larg/2+6+45*(1-chiude)+15*apre+30*prep;N.ga.position.x=ga;N.gb.position.x=-ga;
    const preso=!fine&&p>.21&&p<=.69,giu=!fine&&p>.69;N.presa.visible=preso&&!fg;
    let i=0;
    const metti=(x,y,z,g,ang=0)=>{if(S.vista==='misure'&&x<(S.pro&&!S.auto?-1260:QUOTATO)||S.pro&&!S.auto&&x<-3700)return;Q.setFromAxisAngle(Z,(g?Math.PI/2:0)+ang);N.colli.setMatrixAt(i++,T.compose(A.set(x,y,z+D.alt/2),Q,B.set(D.larg,D.lung,D.alt)))};
    let ff=0;const foglio=(x,y,z,girato=0)=>{Q.setFromAxisAngle(Z,girato);N.fogli.setMatrixAt(ff++,T.compose(A.set(x,y,z+FOGLIO/2),Q,B.set(1190,D.p.P-10,FOGLIO)))};
    const interi=(x,k,ang=0,dz=0)=>{if(D.falda)foglio(x,D.yc,D.zp+dz,ang);if(D.ogni)for(let j=D.ogni;j<=k;j+=D.ogni)foglio(x,D.yc,D.zp+dz+D.quota(j)-FOGLIO,ang)}; // falda e interfalde fino allo strato k
    const blocco=(x,y,z,h)=>{Q.identity();N.fogli.setMatrixAt(ff++,T.compose(A.set(x,y,z-h/2),Q,B.set(1190,D.p.P-10,h)))};
    const fatti=D.fatti[Math.min(D.giri.length,ora)];
    // cambio pallet automatico: esce il pieno, entra il vuoto dal magazzino, la pila scende di uno
    const u=cambioT===null?0:cambioT/Math.max(.01,tCambio()),esce=cambioT===null||!S.auto?0:passo(.02,.5,u)*D.usc,entra=passo(.4,.93,u),resta=10-finiti%8;
    const uB=cambioT===null||S.auto?0:u; // sulla Base il cambio lo fa il muletto: via il pieno, poi porta il vuoto
    // un pallet finito, intero, spostato e girato
    const pieno=(m,x,ang,dz)=>{m.visible=true;m.position.set(x,D.yc,D.z.piano+dz);m.rotation.z=Math.PI/2+ang;interi(x,D.strati-1,ang,dz);const co=Math.cos(ang),se=Math.sin(ang);
      for(let j=0;j<D.totale;j++){const a=D.posto(j),dx=a.x-D.xc,dy=a.y-D.yc;metti(x+dx*co-dy*se,D.yc+dx*se+dy*co,D.zp+dz+D.quota(a.k),a.giro,ang)}};
    N.uscito.visible=N.ritirato.visible=N.muletto.visible=N.film2.visible=false;
    N.pila.forEach((g,n)=>{g.visible=n<resta;g.position.set(D.xc,D.mag,D.z.piano+n*D.p.h-(n?passo(.72,.95,u)*D.p.h:0));if(!n)g.position.y+=entra*((D.falda?ATTESA:D.yc)-D.mag)});
    const corsa=entra*((D.falda?ATTESA:D.yc)-D.mag)%75;
    for(let j=0;j<2*MAGLIE;j++){const y=D.mag-664+(j>>1)*75+corsa;N.maglie.setMatrixAt(j,T.makeTranslation(CATENE[j%2],y,y>190?-900:592))} // le maglie di troppo stanno sotto il pavimento
    N.maglie.instanceMatrix.needsUpdate=true;
    falde(entra,foglio,blocco);
    // Automatica: il muletto si avvicina mentre il pallet esce e lo porta via entro il cambio. Con l'avvolgitore prende quello già avvolto
    const mossa=S.auto?guida(S.avv?(avv>=CICLO?avv-CICLO:via)/tRitiro():(u-.2)*tCambio()/tRitiro(),(S.avv?D.W0+6425:D.corto?4155:5085)+40):[0,0];
    const [viaA,suA]=S.auto&&!S.avv&&mossa||[0,0],xp=D.xc+esce+viaA;N.pallet.position.set(xp,D.yc,D.z.piano+suA);
    if(S.auto)interi(xp,fine?D.strati-1:fg?c.k-1:c.k,0,suA);
    if(S.auto){
      if(S.avv){if(avv<CICLO)pieno(N.uscito,avvolgi(),N.tavola.rotation.z,0);else fermaWrap();
        if(mossa){pieno(N.ritirato,D.W0+FINE+mossa[0],0,mossa[1]);velo(N.film2,FINE+mossa[0],0,D.z.piano+15+mossa[1],cimaFilm()+mossa[1])}}
    }
    const [via1,su1]=uB?guida(uB<.5?uB*2:1-(uB-.5)*2,D.yc-660)||[0,0]:[0,0];N.pallet.position.y-=via1;N.pallet.position.z+=su1;
    if(uB<.5)for(let j=0;j<fatti;j++){const a=D.posto(j);metti(a.x+esce+viaA,a.y-via1,D.zp+su1+suA+D.quota(a.k),a.giro)}
    if(giu)fg?foglio(c.x,c.y,sotto+st*(1-cade)):metti(c.x,c.y,sotto+st*(1-cade),c.giro);
    if(D.ogni)blocco(PILA.x,PILA.y,PILA.z,120);
    if(preso&&fg)foglio(-28+N.colonna.position.x+1678,N.testata.position.y-850,giuZ+N.braccio.position.z);
    for(let j=(!fine&&!fg&&p>.21)?1:0;j<16;j++){const x=-28-(j-nastro)*D.passo;if(x<-5150)break;metti(x,222,807+D.z.linea,1)}
    // muting: il fascio si spegne solo mentre lo attraversano pallet o muletto
    const corpi=[cambioT!==null&&N.pallet,N.uscito,N.ritirato].filter(m=>m&&m.visible).map(({position:{x,y}})=>[x-700,x+700,y-700,y+700]),mu=N.muletto;
    if(mu.visible){const {x,y}=mu.position;corpi.push(S.auto?[x-1250,x+2000,y-640,y+640]:[x-640,x+640,y-2000,y+1250])}
    for(const [m,g,x0,y0,x1,y1] of N.fasci){const X=g.position.x;m.visible=!corpi.some(([a,b,c,d])=>a<Math.max(x0,x1)+X&&b>Math.min(x0,x1)+X&&c<y1&&d>y0)}
    N.fogli.count=ff;N.fogli.instanceMatrix.needsUpdate=true;N.colli.count=i;N.colli.instanceMatrix.needsUpdate=true;
  };

  // muletto: arriva, infila le forche, alza e porta via. w va da 0 a 1; restituisce quanto si è spostato e alzato il pallet, false quando è già lontano
  const guida=(w,fermo)=>{
    if(w>=1||w>0&&S.vista==='misure')return false;const m=N.muletto,z=D.z.piano+15;if(w<=0)return [0,0];
    const LONTANO=12000,preso=passo(.5,1,w)*LONTANO,d=LONTANO*(1-passo(0,.36,w))+preso,su=120*passo(.39,.48,w);
    m.visible=true;m.rotation.z=S.auto?Math.PI:Math.PI/2;S.auto?m.position.set(fermo+d,D.yc,0):m.position.set(D.xc,fermo-d,0);N.forche.position.z=z-15+su;
    return [preso,su]};
  const cimaFilm=()=>D.zp+D.alto(D.strati)+15,velo=(m,x,ang,z0,z1)=>{m.visible=true;m.position.set(x,0,(z0+z1)/2);m.rotation.z=ang;m.scale.set(2*D.mezzo[0],2*D.mezzo[1],z1-z0)};
  const fermaWrap=()=>{N.tavola.rotation.z=0;N.film.visible=N.lembo.visible=false;N.carrello.position.z=D.z.piano+260};
  // WRAP 35: il pallet arriva sulla tavola, gira mentre la bobina sale e scende, poi esce. Restituisce la posizione del pallet; l'angolo è quello della tavola
  const avvolgi=()=>{
    const u=avv/CICLO,s=(a,b)=>passo(a,b,u),X0=D.xc+D.usc,XT=D.W0+TAVOLA,xu=X0+(XT-X0)*s(0,.16)+(D.W0+FINE-XT)*s(.84,1),ang=2*Math.PI*GIRI*s(.2,.8);
    const giu=D.z.piano+260,cima=cimaFilm(),su=Math.max(giu,cima-235),cz=giu+(su-giu)*(s(.26,.5)-s(.54,.76)),alto=Math.min(cima,(u<.5?cz:su)+250),z0=D.z.piano+15,[ex,ey]=D.mezzo;
    N.tavola.rotation.z=ang;N.carrello.position.z=cz;N.film.visible=false;if(u>.2)velo(N.film,xu-D.W0,ang,z0,alto);
    N.lembo.visible=u>.2&&u<.79;
    if(N.lembo.visible){const F=[3740,1150],co=Math.cos(ang),se=Math.sin(ang);let m=9,c;for(const [i,j] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const x=TAVOLA+i*ex*co-j*ey*se,y=i*ex*se+j*ey*co,dx=x-F[0],dy=y-F[1],k=((TAVOLA-F[0])*dy+F[1]*dx)/Math.hypot(dx,dy)/Math.hypot(TAVOLA-F[0],F[1]);if(k<m){m=k;c=[x,y]}} // spigolo tangente dal lato che si allontana
      const p=N.lembo.geometry.attributes.position,a=Math.max(z0,cz-250),b=Math.min(cima,cz+250);[[F,cz-250],[F,cz+250],[c,a],[c,b]].forEach(([q,z],i)=>p.setXYZ(i,q[0],q[1],z));p.needsUpdate=true}
    return xu};
  // posa della falda sul pallet in attesa: scende, prende, attraversa, posa, torna
  const falde=(entra,foglio,blocco)=>{
    if(!D.falda)return;
    const u=cambioT===null?Math.min(1,tp/Math.min(14,(D.giri.length-pronti)*3600/S.cicli)):1,s=(a,b)=>passo(a,b,u),su=1250;
    const x=FALDE.x+(D.xc-FALDE.x)*(s(.32,.58)-s(.84,1)),z=su+(FALDE.z-su)*(s(0,.13)-s(.17,.3))+(D.zp+FOGLIO-su)*(s(.58,.7)-s(.74,.86));
    N.carro.position.x=x;N.telaio.position.z=z;
    blocco(FALDE.x,ATTESA,FALDE.z,150);
    if(u>.15)foglio(u>.72?D.xc:x,ATTESA+entra*(D.yc-ATTESA),u>.72?D.zp:z-FOGLIO);
    N.attesa.position.set(D.xc,ATTESA+entra*(D.yc-ATTESA),D.z.piano);
  };

  // vista: trascina per girare, due dita o rotella per avvicinare
  // linee di quota con frecce e numero; l'area azzurra a terra è l'ingombro in pianta
  const quota=()=>{
    N.quote.traverse(x=>{x.geometry?.dispose();x.material?.map?.dispose();x.material?.dispose()});N.quote.clear();
    N.arrivo.visible=N.moduli[0].rialzi.visible=N.moduli[1].rialzi.visible=S.vista!=='misure';if(S.vista!=='misure')return;
    const piatta=S.disegno>0,m=new THREE.MeshBasicMaterial({color:new THREE.Color('#14264a').convertSRGBToLinear(),depthTest:!piatta,fog:false}),g=new THREE.Group(),k=[];g.scale.setScalar(.001);N.quote.add(g);
    const add=(geo,mat)=>{const x=new THREE.Mesh(geo,mat);x.renderOrder=5;g.add(x);return x};
    const asta=(a,b)=>k.push([...a.map((v,i)=>Math.abs(b[i]-v)+14),...a.map((v,i)=>(v+b[i])/2),'#fff']);
    const F=superfici(),area=([x0,x1,y0,y1],col,z)=>{const t=add(new THREE.PlaneGeometry(x1-x0,y1-y0),new THREE.MeshBasicMaterial({color:new THREE.Color(col).convertSRGBToLinear()}));t.position.set((x0+x1)/2,(y0+y1)/2,z);t.renderOrder=0};
    if(S.disegno<2){area(F.R,'#a9d3ea',3);sagome().forEach(r=>area(r,'#5fa9d3',6))} // chiaro: lordo; scuro: netto
    const [x0,x1,y0,y1]=F.R,lordo=[[x1-x0,[x0,y0,0],[x1,y0,0],[0,-450,0],[0,1]],[y1-y0,[x1,y0,0],[x1,y1,0],[450,0,0],[0,1]]],tutte=quoteGiuste();
    // con le protezioni, in 3D e in pianta si quota il recinto
    for(const [n,a,b,s,viste] of S.prot&&S.disegno<2?lordo:tutte){
      if(!viste.includes(+S.disegno))continue;
      const su=p=>p.map((v,i)=>v+s[i]+(i===2?12:0)),A=su(a),B_=su(b),v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
      asta(A,B_);for(const p of [a,b])asta(p.map((q,i)=>q+s[i]*.1+(i===2?12:0)),p.map((q,i)=>q+s[i]*1.12+(i===2?12:0)));
      for(const [p,d] of [[A,-1],[B_,1]]){const c=add(new THREE.ConeGeometry(42,150,12),m);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().multiplyScalar(d));c.position.set(...p).addScaledVector(v,-75*d)}
      const c=document.createElement('canvas');c.width=192;c.height=80;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,192,80);x.fillStyle='#14264a';x.font='700 58px '+getComputedStyle(document.body).fontFamily;x.textAlign='center';x.textBaseline='middle';x.fillText(n,96,43);
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
      const e=new THREE.Sprite(new THREE.SpriteMaterial({map:t,sizeAttenuation:false,depthTest:false,fog:false}));e.renderOrder=9;e.position.set(...A.map((q,i)=>(q+B_[i])/2000));N.quote.add(e);
    }
    add(scatola(k),m);etichette();
  };
  // i numeri restano alti uguale sullo schermo, a ogni distanza
  const etichette=()=>{const h=(innerWidth<721?17:24)/$('scena').clientHeight*2*Math.tan(cam.fov*Math.PI/360);for(const e of N.quote.children)if(e.isSprite)e.scale.set(h*2.4,h,1)};
  // viste quotate: [giro, altezza, larghezza e altezza inquadrate in metri, centro]
  const MIS=[[[-.5,.62,8.6,6.6,[0,-.15,.85]],[0,1.5698,7.4,4.6,[-.15,.45,0]],[0,0,6.8,4.2,[.1,0,1.65]],[Math.PI/2,0,4.6,4.2,[0,.4,1.65]]],
    [[.62,.72,13.4,11.2,[1,-2.15,.3]],[0,1.5698,10.6,8.6,[.95,-1.5,0]],[0,0,10.4,4.9,[1.45,0,1.9]],[Math.PI/2,0,8.6,4.9,[0,-1.55,1.9]]]];
  const MISP=[[[-.5,.62,9.6,7.4,[0,-.2,.6]],[0,1.5698,7.6,5.2,[.25,-.2,0]]],[[.62,.72,13.8,11.4,[1,-1.9,.3]],[0,1.5698,9.8,8.6,[1.45,-2,0]]]]; // con le protezioni
  const V={tutto:[-.5,.4,8.3,[.05,-.1,1.05]],pallet:[.5,.5,5,[1.25,-.3,.7]],alto:[0,1.45,7,[.4,-.1,.5]],ritiro:[.95,.42,11,[1.4,-2,.7]]},VA={tutto:[.62,.62,13.4,[1,-1.3,.6]],pallet:[.5,.5,6,[1.25,-.35,1.3]],alto:[0,1.45,13,[1.2,-1.75,.6]],ritiro:[.7,.42,12,[4.3,-.9,.8]]},o={};
  let volo=1,da,verso;const copia=x=>({...x,t:x.t.clone()});
  const MISW=[[.42,.72,20.5,15,[4.4,-1.7,.3]],[0,1.5698,18.4,11,[4,-1,0]],[0,0,17.6,6.6,[4.1,0,2]],MIS[1][3]],VW={tutto:[.5,.5,20,[5,-1,.6]],pallet:VA.pallet,alto:[0,1.45,18,[4.4,-1.2,.6]]};
  vola=dt=>{if(volo>=1)return;volo=Math.min(1,volo+dt/1.5);const u=volo*volo*volo*(volo*(volo*6-15)+10);for(const k of ['a','e','d','r'])o[k]=da[k]+(verso[k]-da[k])*u;o.t.lerpVectors(da.t,verso.t,u);punta()};
  inquadra=v=>{const prima=o.t&&copia(o);
    if(v==='misure'){const [a,e,l,h,t]=S.avv?MISW[S.disegno]:(S.prot&&S.disegno<2?MISP:MIS)[+!!S.auto][S.disegno];Object.assign(o,{a,e,d:h/2/Math.tan(17*Math.PI/180),r:l/h,piatta:S.disegno>0,t:new THREE.Vector3(...t)})}
    else{const [a,e,d,t]=v==='film'?[.75,.38,9.6,[(D.W0+3900)/1e3,-.3,1.25]]:(S.avv?VW:S.auto?VA:V)[v];Object.assign(o,{a,e,d,r:1.5,piatta:false,t:new THREE.Vector3(...t)})}
    if(VETRINA)Object.assign(o,VETRINA.ripresa(v,S,THREE));
    volo=1;if(VETRINA&&prima&&!prima.piatta&&!o.piatta&&!matchMedia('(prefers-reduced-motion:reduce)').matches){da=prima;verso=copia(o);Object.assign(o,copia(prima));volo=0}
    quota();punta()};
  const punta=()=>{const W=$('scena').clientWidth,H=$('scena').clientHeight,sx=VETRINA&&W>900?.19:0,w=W/H*(1-2*sx),zoom=o.piatta?Math.tan(17*Math.PI/180)/Math.tan(Math.PI/90):1,d=o.d*Math.max(1,o.r/w)*zoom;
    cam.fov=o.piatta?4:34;cam.near=Math.max(.1,d-20);cam.far=d+60;if(sx)cam.setViewOffset(W,H,-sx*W,0,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();etichette(); // pianta, fronte e lato: teleobiettivo lontano, quasi senza prospettiva
    cam.position.set(o.t.x+d*Math.cos(o.e)*Math.sin(o.a),o.t.y-d*Math.cos(o.e)*Math.cos(o.a),o.t.z+d*Math.sin(o.e));scena.fog.near=d+5;scena.fog.far=d+22;cam.lookAt(o.t)};
  const dom=R.domElement,dita=new Map();let dist=0;
  dom.addEventListener('pointerdown',e=>{volo=1;dita.set(e.pointerId,e);dom.setPointerCapture(e.pointerId);dist=0});
  dom.addEventListener('pointermove',e=>{const a=dita.get(e.pointerId);if(!a)return;dita.set(e.pointerId,e);
    if(dita.size===2){const [u,v]=[...dita.values()],d=Math.hypot(u.clientX-v.clientX,u.clientY-v.clientY);if(dist)o.d=Math.max(2.5,Math.min(30,o.d*dist/d));dist=d}
    else if(!o.piatta){o.a-=(e.clientX-a.clientX)*.006;o.e=Math.max(.04,Math.min(1.5,o.e+(e.clientY-a.clientY)*.005))}punta()});
  for(const t of ['pointerup','pointercancel'])dom.addEventListener(t,e=>{dita.delete(e.pointerId);dist=0});
  if(VETRINA)dom.style.touchAction='pan-y';else dom.addEventListener('wheel',e=>{e.preventDefault();o.d=Math.max(2.5,Math.min(30,o.d*Math.exp(e.deltaY*.001)));punta()},{passive:false});
  const misura=()=>{const e=$('scena');R.setPixelRatio(Math.min(2,devicePixelRatio));R.setSize(e.clientWidth,e.clientHeight,false);cam.aspect=e.clientWidth/e.clientHeight;cam.updateProjectionMatrix();punta()};
  inquadra(S.vista);const ro=new ResizeObserver(misura);ro.observe($('scena'));misura();
  $('attesa').replaceWith(dom);dom.setAttribute('role','img');dom.setAttribute('aria-label','Pallettizzatore PCA Smart in 3D');
}
// il tempo della scena è quello dell'orologio, per il fattore scelto
function avanza(dt){
  if(!marcia)return;
  dt*=S.tempo;
  avv+=dt;via+=dt;if(cambioT===null&&finito())crono+=dt;
  if(cambioT!==null){crono+=dt;cambioT+=dt;if(cambioT>=tCambio()){if(S.avv)via=avv-CICLO;avv=0;cambioT=ultimo=null;pronti=q=posati=tp=0;finiti++}return}const prima=q;q=Math.min(D.giri.length-pronti,q+dt*S.cicli/3600);crono+=(q-prima)*3600/S.cicli;tp+=(q-prima)*3600/S.cicli;
  const ora=Math.floor(q+.31);
  if(ora>posati){const t=crono-(q+.31-ora)*3600/S.cicli;if(ultimo!==null)ritmo=3600*(ora-posati)/(t-ultimo);ultimo=t;posati=ora}
  if(finito()&&(!S.avv||avv+tCambio()>=CICLO))cambioT=0; // se davanti è ancora occupato, il pallet aspetta
}
let era=0;
function giro(t){const dt=Math.min(.25,(t-era)/1000);era=t;avanza(dt);dati();if(!VETRINA||VETRINA.inVista!==false){vola(dt);muovi();R.render(scena,cam)}requestAnimationFrame(giro)}
const h=window.claude?.hot;
function parti(d){
  if(d?.misure)S={...S,...d,misure:{...S.misure,...d.misure}};
  calcola();daccapo();pannello();dati();
  try{costruisci();monta();requestAnimationFrame(t=>{era=t;giro(t)})}catch(e){console.error(e);$('scena').firstElementChild.outerHTML='<p id="attesa">Questo browser non riesce a mostrare il 3D. I calcoli nel pannello funzionano lo stesso.</p>'}
}
window.DEMO={imposta,cambia,corri:()=>{marcia=true},muovi:()=>muovi(),salta:()=>{pronti=Math.max(0,D.giri.length-1-Math.floor(q))},quasi,N,superfici,RECINTO,cambiaQ:v=>{q=v;tp=v*3600/S.cicli;muovi();root.updateMatrixWorld(true)},avanza,avvolgi:v=>{avv=v*CICLO;muovi();root.updateMatrixWorld(true)},stato:()=>({avv,cambioT,finiti,q,crono,ritmo,pronti,totale:D.totale,marcia,D}),S:()=>S}; // per le prove
h?.ready?h.ready(parti):parti(h?.data);
}
