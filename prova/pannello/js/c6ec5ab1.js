
// Un pannello solo per tutte le macchine della linea: ?m=<codice>. Il motore è quello del configuratore (motore.js lo prepara costruisci.py).
const $$=i=>document.getElementById(i),R=REGOLE,D=SCENA.dentro,K=new URLSearchParams(location.search).get('m')||'mf54',FAM=R.MACCHINE[K].f,FOTO=location.search.includes('foto')
const n1=v=>v.toLocaleString('it-IT',{maximumFractionDigits:1}),n0=v=>Math.round(v).toLocaleString('it-IT'),stringi=(v,a,b)=>Math.max(a,Math.min(b,v))
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,stretto=()=>innerWidth<=960,chiusa=()=>document.body.classList.contains('spettacolo')
// max = velocità della scheda sul sito; via = modello superiore [nome, dove arriva, pagina]: da confermare con MF TECNO
// az = centro dell'arco, el = altezza della vista; taglia = [prima, dopo] metri di trasporto che si vedono oltre la macchina
const MACCHINE={
  mf54:{nome:'MF 54',max:1200,parti:900,az:.72,el:.16,taglia:[.9,1.6],prod:['pellet','sementi','mangime','inerti'],com:['sacco','dosa','aperta','maniglia'],via:['FFS Formatrice Tubolare','arriva a 1.800 sacchi all’ora','ffs-formatrice-tubolare']},
  mf58:{nome:'MF 58',max:1200,parti:900,az:.72,el:.16,taglia:[.9,1.6],prod:['terriccio','mangime','sementi','inerti'],com:['sacco','dosa','aperta','giostra','maniglia'],via:['FFS Formatrice Tubolare','arriva a 1.800 sacchi all’ora','ffs-formatrice-tubolare']},
  tube:{nome:'FFS Formatrice Tubolare',max:1800,parti:1400,az:.45,el:.2,taglia:[.9,1.6],prod:['pellet','farina','mangime','plastica'],com:['sacco','dosa','aperta']},
  uni1200:{nome:'Universal 1200',max:1150,parti:900,az:.42,el:.24,taglia:[.9,1.6],prod:['sementi','mangime','zucchero','riso'],com:['sacco','chiude','dosa','aperta','maniglia'],via:['IABA 600 D','arriva a 1.500 sacchi all’ora','insaccatrice-automatica-iaba-600-d']},
  cube:{nome:'Cartonatrice MF CUBE',max:720,parti:480,az:.42,el:.3,taglia:[1.3,1.3],prod:['riso','zucchero','farina','caffe'],com:["piantac", 'pezzi','sigilla','aperta'],via:['WRAP AROUND','arriva a 1.200 scatole all’ora','cartonatrice-wrap-around']},
  smart:{nome:'MF PCA SMART',max:500,parti:400,az:.5,el:.3,taglia:[.8,1.6],prod:['pellet','sementi','mangime','plastica'],com:['testa','epal','schema','inter']},   // le due SMART hanno il loro pannello: qui servono solo ai confronti
  pro:{nome:'MF PCA SMART PRO',max:800,parti:600,az:.5,el:.3,taglia:[.8,1.6],prod:['pellet','sementi','mangime','plastica'],com:['testa','epal','schema','inter']},
  p700:{nome:'MF PCA 700 TWIN',max:700,parti:550,az:.5,el:.3,taglia:[.8,2.6],prod:['pellet','sementi','mangime','plastica'],com:['twin','testa','epal','schema','inter'],via:['PRC 1000','arriva a 1.200 cicli all’ora','pallettizzatore-6-colonne-mf-prc-1000']},
  prc:{nome:'MF PRC 1000',max:1200,parti:900,az:.5,el:.3,taglia:[1,1.4],prod:['mangime','sementi','farina','pellet'],com:['epal','schema','inter','falda'],via:['PSM 1500/S','arriva a 1.500 cicli all’ora','pallettizzatore-a-spinta-psm-1500s']},
  psm:{nome:'MF PSM 1500/S',max:1500,parti:1100,az:.5,el:.3,taglia:[1,1.7],prod:['mangime','sementi','farina','pellet'],com:['epal','schema','inter']},
  wrap35:{nome:'MF WRAP 35',max:35,parti:30,az:.5,el:.2,taglia:[.9,.9],prod:['pellet','mangime','sementi','farina'],com:['giri','alto','epal','premi','top'],via:['MF WRAP 60','arriva a 60 pallet all’ora','avvolgipallet-mf-wrap-60']},
  wrap60:{nome:'MF WRAP 60',max:60,parti:50,az:.5,el:.2,taglia:[.9,.9],prod:['pellet','mangime','sementi','farina'],com:['giri','alto','epal','premi','top']},
  dr:{nome:"Insaccatrice semiautomatica DR",max:600,parti:400,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["sementi", "mangime", "farina", "pellet"],com:["netto", "chiude", "sacco"],via:["IABA 800 S", "arriva a 800 sacchi all’ora", 'insaccatrice-automatica-iaba-800-s']},
  mf50:{nome:"MF 50",max:6300,parti:4000,az:0.72,el:0.16,taglia:[0.9, 1.6],prod:["riso", "frutta", "zucchero", "crocchette"],com:["sacco", "dosa", "aperta"],piccoli:1},
  mf52:{nome:"MF 52",max:4800,parti:3000,az:0.72,el:0.16,taglia:[0.9, 1.6],prod:["riso", "farina", "caffe", "crocchette"],com:["sacco", "dosa", "aperta"],piccoli:1},
  mf52v:{nome:"MF 52 VACUUM",max:1200,parti:900,az:0.72,el:0.16,taglia:[0.9, 1.6],prod:["caffe", "riso", "frutta", "crocchette"],com:["dosa", "aperta"],piccoli:1},
  mf60:{nome:"MF 60",max:1200,parti:900,az:0.72,el:0.16,taglia:[0.9, 1.6],prod:["mangime", "sementi", "plastica", "crocchette"],com:["sacco", "dosa", "aperta", "maniglia"],via:["FFS Formatrice Tubolare", "arriva a 1.800 sacchi all’ora", 'ffs-formatrice-tubolare']},
  mf60v:{nome:"MF 60 VACUUM",max:100,parti:70,az:0.72,el:0.16,taglia:[0.9, 1.6],prod:["crocchette", "riso", "sementi", "caffe"],com:["sacco", "dosa", "aperta"]},
  flow:{nome:"Flowpack",max:7200,parti:4000,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["forno"],com:["aperta", "sacco", "bobina"],piccoli:1},
  pouch1000:{nome:"MF POUCH 1000",max:1200,parti:900,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["frutta", "crocchette"],com:["sacco", "dosa", "zip", "aperta"],piccoli:1,via:["MF POUCH 3000", "arriva a 3.000 buste all’ora", 'insaccatrice-automatica-mf-pouch-3000']},
  pouch3000:{nome:"MF POUCH 3000",max:3000,parti:2000,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["frutta", "crocchette"],com:["sacco", "dosa", "zip", "aperta"],piccoli:1},
  flexi:{nome:"MF POUCH 3000 FLEXI",kg:1,max:2400,parti:1600,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["crocchette", "frutta", "forno"],com:["pianta", "sacco", "dosa", "zip", "aperta"],piccoli:1,via:["MF POUCH 3000", "arriva a 3.000 buste all’ora", 'insaccatrice-automatica-mf-pouch-3000']},
  sbs2000:{nome:"SBS 2000",max:2000,parti:1400,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["farina", "zucchero"],com:["sacco", "dosa", "aperta"],piccoli:1},
  sbs1200:{nome:"SBS 1200",max:1200,parti:900,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["lettiera"],com:["dosa", "maniglia", "aperta"]},
  iaba600:{nome:"IABA 600",kg:15,max:600,parti:450,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["sementi", "farina", "riso", "zucchero"],com:["sacco", "chiude", "dosa", "aperta"],via:["IABA 600 D", "arriva a 1.500 sacchi all’ora", 'insaccatrice-automatica-iaba-600-d']},
  iaba800:{nome:"IABA 800 S",max:800,parti:600,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["sementi", "mangime", "riso", "zucchero"],com:["pianta", "sacco", "chiude", "dosa", "aperta"],via:["IABA 1000", "arriva a 1.000 sacchi all’ora", 'insaccatrice-automatica-iaba-1000']},
  iaba1000:{nome:"IABA 1000",max:1000,parti:750,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["mangime", "sementi", "riso", "zucchero"],com:["pianta", "sacco", "chiude", "dosa", "aperta"],via:["IABA 600 D", "arriva a 1.500 sacchi all’ora", 'insaccatrice-automatica-iaba-600-d']},
  iaba600d:{nome:"IABA 600 D",max:1500,parti:1100,az:0.42,el:0.24,taglia:[0.9, 1.6],prod:["mangime", "sementi", "farina", "riso"],com:["pianta", "sacco", "chiude", "dosa", "aperta"]},
  bundleh:{nome:"Fardellatrice Orizzontale",max:600,parti:400,az:0.42,el:0.3,taglia:[1.3, 1.3],prod:["crocchette", "farina", "zucchero", "lettiera"],com:["pezzi", "aperta"]},
  bundlev:{nome:"Fardellatrice Verticale",max:600,parti:400,az:0.42,el:0.3,taglia:[1.3, 1.3],prod:["farina", "zucchero", "caffe", "crocchette"],com:["pezzi", "aperta"]},
  wrap:{nome:"WRAP AROUND",max:1200,parti:800,az:0.42,el:0.3,taglia:[1.3, 1.3],prod:["zucchero", "riso", "farina", "caffe"],com:["cartone", "pezzi", "aperta"]},
  irb:{nome:"IRB 460",max:1000,parti:750,az:0.5,el:0.3,taglia:[1, 1.6],prod:["mangime", "sementi", "pellet", "plastica"],com:["testa", "epal", "schema", "inter"],via:["PRC 1000", "arriva a 1.200 cicli all’ora", 'pallettizzatore-6-colonne-mf-prc-1000']},
  spw:{nome:"MF SPW 20",max:20,parti:17,az:0.5,el:0.2,taglia:[0.9, 0.9],prod:["pellet", "mangime", "sementi", "farina"],com:["giri", "alto", "epal", "premi", "rampa"],via:["WRAP 35", "arriva a 35 pallet all’ora", 'avvolgipallet-mf-wrap-35']}}
const A=MACCHINE[K],COSA={riempi:A.piccoli?['confezioni','Confezione in lavorazione']:['sacchi','Sacco in lavorazione'],raggruppa:R.MACCHINE[K].g==='f'?['fardelli','Sacchetti nel fardello']:['scatole','Sacchetti nella scatola'],impila:['cicli','Sul pallet'],avvolgi:['pallet','Pallet in avvolgimento']}[FAM]
const PASSI=A.max>2000?[A.max>4000?2000:1000,A.max>4000?500:200,50]:A.max>1000?[{1200:400,1800:600}[A.max]||500,100,10]:A.max>100?[200,50,10]:[A.max>40?20:10,5,1],MIN=Math.ceil(A.max*.3/PASSI[2])*PASSI[2]
document.title='Prova la '+A.nome
const COLLI=FAM==='impila'||FAM==='avvolgi',FONDI=FAM==='riempi'?R.forme(K):COLLI?STILI.DAL_SITO:STILI.SOLO[K]||[];let colli='sacchi',vicino=false   // colli: cosa arriva a pallettizzatori e avvolgipallet
let S=R.intorno(R.nuovo(),K),q=A.parti,X=[0,0]
{const p=A.prod.find(p=>pesi(p).length);S.prod=p;S.kg=A.kg||(pesi(p).includes(S.kg)?S.kg:pesi(p).find(v=>v===R.PRODOTTI[p].kg)||pesi(p)[pesi(p).length>>1]);S.col=R.MF}
if(K==='p700')S.o.twin=1;if(FAM==='avvolgi')S.o.alto=180;if(FAM==='riempi'||FAM==='raggruppa')S.o.aperta=0
if(!A.com.includes('schema'))S.o.schema=8
// 23 s fra un pallet e l’altro sulla SPW 20: il muletto lo posa, esce, torna a prenderlo
function spw(dt){const L=D.L,T=3600/q,o=L.viaggio[0],m=L.mul,t=L.arrivo=(L.arrivo+dt)%T,s=v=>(v=Math.max(0,Math.min(1,v)))*v*(3-2*v),ar=!!window.registra,lon=L.x0-X[0]+2.2
  const pal=ar?0:t<6?1-s(t/6):s((t-T+6)/6),su=ar?0:t<7.5?1-s((t-6)/1.5):s((t-T+7.5)/1.5),mul=t<7.5?pal:t>T-7.5?pal:t<T/2?s((t-7.5)/4):1-s((t-T+11.5)/4)
  o.x=L.x0-pal*lon;o.y=L.yw+su*.14;m.p=[L.x0-.64-mul*lon,o.z,0];m.h=o.y;o.t=Math.max(0,Math.min(1,(t-11.5)/(T-23)));o.fase=o.t>0&&o.t<1?'W':'via'
  const f=Math.max(0,Math.min(1,(o.t-.1)/.8));o.gira=f*Math.PI*2*S.o.giri;o.g.userData.avvolto(f>=.5?1:f*2,o.t);if(ar)D.mondo.remove(m.g)}
function pesi(p){return R.PESI.filter(kg=>{const T={...S,prod:p,kg,lar:0,lun:0,spe:0,o:{...S.o}};return (FAM==='raggruppa'||colli!=='sacchi'?kg<5:FAM==='riempi'||kg>=5)&&!R.no(T,K)&&(colli==='sacchi'||R.pezziOk(T,T.m.raggruppa).length)})}
// ---------- la macchina sola: le altre stazioni restano nel motore ma non si vedono ----------
// ai due capi tutto sfuma nel bianco: nastri, rulliere, pallet e ombre
THREE.ShaderChunk.dithering_fragment+=`
#if NUM_CLIPPING_PLANES > 1
 { float s=smoothstep(0.,.75,min(clippingPlanes[0].w-dot(vClipPosition,clippingPlanes[0].xyz),clippingPlanes[1].w-dot(vClipPosition,clippingPlanes[1].xyz)));gl_FragColor.rgb=mix(vec3(1.),gl_FragColor.rgb,s);gl_FragColor.a*=s; }
#endif`
const piani=[new THREE.Plane(new THREE.Vector3(1,0,0),0),new THREE.Plane(new THREE.Vector3(-1,0,0),0)],visti=new WeakSet
function taglia(o){o.traverse(c=>{if(!c.material||visti.has(c))return;visti.add(c);for(const m of[].concat(c.material)){m.clippingPlanes=piani;m.clipShadows=true;if(m.map&&c.userData.sacco)m.side=THREE.DoubleSide}})}
const SUO=R.COMANDI[K].some(c=>c[0]==='prot')
let dentro=0;const CICLO={tube:{az:.42,el:.2,d:2.7,loc:[-1.05,1.12,0]},iaba1000:{az:.3,el:.16,d:4.6,loc:[-2.5,1.45,0]}}[K]||R.MIE[K]?.ciclo   // «Guarda dentro» porta davanti a saldatura, taglio e riempimento
function rifai(){if(CICLO&&dentro!==+S.o.aperta){dentro=+S.o.aperta;firma=''}Object.assign(A,R.MIE[K]?.vista?.(S));if(K==='iaba1000')A.az=S.o.pianta==='linea'?.42:2.2   // ad angolo si guarda dall'angolo interno, come nella foto
  for(const f of R.FASI)S.st[f]=f===FAM?'nuova':'ho';if(COLLI)S.st.raggruppa='nuova';const per=R.collo(S).per;if(FAM!=='impila')S.m.impila='irb';R.disponi(S,'dritta');S.q=FAM==='avvolgi'?R.carico(S).tot*q*per:q*(FAM==='riempi'?1:per)
  D.linea(S,{guarda:null});const L=D.L,G=L.G[FAM],P=L.p.posti[FAM],a=L.p.aree[FAM]
  X=[a[0]-A.taglia[0],a[2]+A.taglia[1]];piani[0].constant=-X[0];piani[1].constant=X[1]
  for(const f of L.F)if(f!==FAM)L.st[f].visible=false
  const b=new THREE.Box3();for(const o of D.mondo.children){if(o.isLineLoop||o.geometry?.type==='PlaneGeometry'){o.visible=false;continue}if(Object.values(L.st).includes(o))continue;b.setFromObject(o);if(b.min.x>X[1]-.05||b.max.x<X[0]+.05)o.userData.via=1,o.visible=false}
  // dove il motore non ha un recinto suo: tutto intorno, aperto dove passa il nastro, con un accesso a barriera di luce davanti
  if(S.o.prot&&!SUO){const [x0,x1,z0,z1]=G.box,v=[['z1',(x0+x1)/2,Math.min(1.8,x1-x0-.3),1]];if(G.ini)v.push(['x0',G.ini[0][2],1.1,0]);if(G.esce)v.push(['x1',G.esce.at(-1)[2],1.1,0]);L.st[FAM].add(MODELLI.recinto([x0-.12,x1+.12,z0-.15,z1+.3],v))}
  L.box={x0:a[0],x1:a[2],z0:a[1],z1:a[3],h:G.h};if(K==='spw'){for(const o of L.viaggio.splice(1))D.usa(o.g);L.x0=L.viaggio[0].x;L.arrivo=1200/q;spw(0)}else if(FAM==='avvolgi'){const v=L.vie[0],u=v.at(-1);L.vie[0]=[...v.slice(0,-1),[u[0]+3,u[1]]];L.uf+=3;L.arrivo=3600/q}else L.tw=1
  ritmo(1);quote();ombra()}
function ombra(){const b=D.L.box;D.ombre(new THREE.Vector3((X[0]+X[1])/2,0,(b.z0+b.z1)/2),Math.max(X[1]-X[0],b.h*1.5)/2+.8)}
// cambia il passo della macchina senza ricostruire la scena
function ritmo(nuova){const L=D.L,C=L.C,t0=3600/q,era=[L.tf0,L.tp];if(K==='spw'&&!nuova)L.arrivo*=t0/L.T;L.T=t0;L.tf0=FAM==='riempi'?t0:t0/C.per;L.tc=t0;L.tp=t0*.97
  if(!nuova){L.tf*=L.tf0/era[0];if(L.presa)L.presa.t*=L.tp/era[1]}if(L.grp)L.grp.tg=t0*.9;L.fl.forEach((o,i)=>o.v=Math.max(.36,o.passo*1.15/(i?L.tc:L.tf0)));if(FAM==='avvolgi')L.tw=Math.max(t0*.5,t0-17)}   // 17 s: un pallet esce, l’altro entra
// chi non vede la stazione dopo non deve aspettarla: i pezzi escono dal quadro e basta
SCENA.passo=dt=>{const L=D.L;if(!L||FAM==='impila')return false;L.t+=dt
  if(K==='spw'){spw(dt);return true}
  if(FAM==='avvolgi'){L.arrivo+=dt;if(L.arrivo>=3600/q&&!L.viaggio.some(o=>o.u<1.6-L.lw[0])){L.arrivo%=3600/q;taglia(D.viaggia(0,-L.lw[0]).g)}D.suiRulli(dt);return true}
  L.fl.forEach((o,i)=>{const fine=FAM==='riempi'||o===L.ult;for(const c of o.n)c.s=Math.min(c.s+o.v*dt,fine?1e9:o.ls);if(fine)o.n=o.n.filter(c=>{const via=c.s>=o.ls-.02;if(via)D.usa(c.g);return !via})})
  L.tf+=dt;while(L.tf>=L.tf0){L.tf-=L.tf0;D.nasce(L.fl[0],L.tf*L.fl[0].v)}
  if(L.grp&&FAM!=='riempi'){const g=L.grp,o=L.fl[0];g.t+=dt;for(const c of[...o.n])if(c.s>=o.ls-.01){D.usa(c.g);o.n.splice(o.n.indexOf(c),1);g.n++}if(g.n>=L.C.per&&g.t>=g.tg){g.n-=L.C.per;g.t=0;D.nasce(L.ult,0)}}
  return true}
// ---------- camera ----------
const mira={az:A.az,el:A.el,d:12,x:0,y:1,z:0},ora={...mira},PARTENZA={};let arco=0,misure=false,firma=''
// da vicino: dove la confezione esce dalla macchina, o il pallet che si sta facendo
function primoPiano(){const L=D.L,b=L.box,v=new THREE.Vector3;if(COLLI){(FAM==='impila'?L.car[L.k].g:L.st.avvolgi).getWorldPosition(v);const alto=L.tipo==='strati';return{az:A.az+.1,el:.38,d:alto?7.2:5.4,x:v.x,y:alto?1.55:FAM==='impila'?.95:1.15,z:v.z}}   // a strati le confezioni si preparano in alto
  const m=FAM==='riempi'?R.misure(S):L.C,o=(FAM==='riempi'?L.fl[0]:L.ult).n.map(c=>c.g.position).sort((p,q)=>Math.abs(p.x-b.x1)-Math.abs(q.x-b.x1))[0];return o?{az:.5,el:.5,d:1.5+m.lung*2.6,x:b.x1+.3,y:o.y+.06,z:o.z}:{}}
// sulle macchine lente può non esserci niente in vista: il sacco più vicino si porta all'uscita
function accosta(si){vicino=si;if(si&&!COLLI){const x=D.L.box.x1,n=(FAM==='riempi'?D.L.fl[0]:D.L.ult).n,o=n.slice().sort((p,q)=>Math.abs(p.g.position.x-x)-Math.abs(q.g.position.x-x))[0],m=o&&x+.1-o.g.position.x;if(o&&Math.abs(m)>.6){o.s=Math.max(0,o.s+m);o.g.visible=true;o.g.userData.via=0;SCENA.prova1(1e-6)}}
  $$('vista').querySelector('[data-vicino]').setAttribute('aria-pressed',si);casa()}
function casa(){Object.assign(mira,PARTENZA);if(vicino&&!(CICLO&&FAM==='avvolgi')&&!chiusa()){Object.assign(mira,primoPiano());return}if(CICLO&&(dentro||vicino)&&!chiusa()){const w=D.L.st[FAM].localToWorld(new THREE.Vector3(...CICLO.loc));Object.assign(mira,CICLO,{x:w.x,y:w.y,z:w.z});return}if(S.o.prot){mira.el=Math.max(mira.el,.42);mira.d*=1.2}if(misure)mira.d*=1.1}   // con barriere o misure si guarda da più lontano
// la distanza che tiene la macchina intera per tutto l'arco
function inquadra(W,H){
  const b=D.L.box,c=new THREE.PerspectiveCamera(32,W/H,.1,220),v=new THREE.Vector3,fx=(X[0]+X[1])/2,fz=(b.z0+b.z1)/2,alto=D.alto(),P=[];for(const x of[X[0]+.6,X[1]-.7])for(const y of[0,.95])for(const z of[b.z0+.5,b.z1-.5])P.push([x,y,z]);for(const x of[b.x0+.2,b.x1-.2])for(const z of[b.z0+.4,b.z1-.4])P.push([x,alto,z])
  let d=4,y=alto*.47;for(const da of[-.75,0,.75])for(;d<60;d*=1.02){const az=A.az+da;c.position.set(fx+d*Math.cos(A.el)*Math.sin(az),y+d*Math.sin(A.el),fz+d*Math.cos(A.el)*Math.cos(az));c.lookAt(fx,y,fz);c.updateMatrixWorld();if(P.every(p=>{v.set(...p).project(c);return Math.abs(v.x)<.97&&Math.abs(v.y)<.93}))break}
  Object.assign(PARTENZA,{az:A.az,el:A.el,d,x:fx,y,z:fz})}
let gara=null,omino=null
SCENA.camera=(c,dt)=>{
  const W=$$('scena').clientWidth,H=$$('scena').clientHeight,ch=chiusa(),lato=ch||stretto()?0:330,sotto=gara?0:ch?W<510?40:0:stretto()?58:172,su=gara?0:ch?W<510?64:58:stretto()?8:16,u=W-lato,h=H-sotto-su,f=[W,H,ch,S.o.twin,X].join()
  if(firma!==f){const prima=!firma;firma=f;inquadra(u,h);casa();if(prima||calmo)Object.assign(ora,mira)}
  if(gara)Object.assign(mira,PARTENZA,gara);else if(ch&&!FOTO){if(!calmo)arco+=Math.min(.1,dt);const a=A.az+.75*Math.sin(arco/16*Math.PI);casa();mira.az=a;ora.az=a+Math.atan2(Math.sin(ora.az-a),Math.cos(ora.az-a))*.9}
  const k=calmo?1:1-Math.exp(-dt/.09);for(const n in mira)ora[n]+=(mira[n]-ora[n])*k
  c.fov=2*Math.atan(Math.tan(16*Math.PI/180)*H/h)*180/Math.PI;c.aspect=W/H;c.near=.1;c.far=120;c.setViewOffset(W,H,-lato/2,(sotto-su)/2,W,H);c.updateProjectionMatrix()
  const o=ora;c.position.set(o.x+o.d*Math.cos(o.el)*Math.sin(o.az),o.y+o.d*Math.sin(o.el),o.z+o.d*Math.cos(o.el)*Math.cos(o.az));c.lookAt(o.x,o.y,o.z);c.updateMatrixWorld();marcia(dt)}
const gira=(dx,dy)=>{mira.az-=dx*.006;mira.el=stringi(mira.el+dy*.005,.03,1.5)},zoom=f=>{mira.d=stringi(mira.d*f,1.8,PARTENZA.d*2.2)}
function sposta(dx,dy){const m=mira.d*2*Math.tan(16*Math.PI/180)/$$('scena').clientHeight,s=Math.sin(mira.az),c=Math.cos(mira.az),f=Math.sin(mira.el),b=D.L.box;mira.x=stringi(mira.x-dx*m*c-dy*m*s*f,b.x0-2,b.x1+2);mira.z=stringi(mira.z+dx*m*s-dy*m*c*f,b.z0-2,b.z1+2);mira.y=stringi(mira.y+dy*m*Math.cos(mira.el),0,b.h)}
const dita=new Map(),mano=$$('mano'),dito=matchMedia('(pointer:coarse)').matches,saluta=()=>$$('aiuto').classList.add('via');let prima=0,mod='gira'
mano.oncontextmenu=e=>e.preventDefault()
mano.onpointerdown=e=>{saluta();dita.set(e.pointerId,e);mano.setPointerCapture(e.pointerId);prima=0}
mano.onpointermove=e=>{const v=dita.get(e.pointerId);if(!v)return;dita.set(e.pointerId,e);const dx=e.clientX-v.clientX,dy=e.clientY-v.clientY
  if(dita.size===2){const [p,r]=[...dita.values()],l=Math.hypot(p.clientX-r.clientX,p.clientY-r.clientY);if(prima)zoom(prima/l);prima=l;sposta(dx/2,dy/2)}else if(mod==='sposta'||e.buttons===2||e.shiftKey)sposta(dx,dy);else gira(dx,dy)}
mano.onpointerup=mano.onpointercancel=e=>{dita.delete(e.pointerId);prima=0}
mano.addEventListener('wheel',e=>{e.preventDefault();saluta();zoom(Math.exp(stringi(e.deltaY,-80,80)*.0025))},{passive:false})
$$('aiuto').textContent=dito?'Un dito per girarla, due per spostarla e ingrandirla':'Trascina per girarla, rotella per lo zoom, tasto destro per spostarla'
// ---------- misure: tre linee quotate attorno al modello ----------
let righe=null
function quote(){
  if(righe){righe.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});righe.parent?.remove(righe);righe=null}
  const b0=new THREE.Box3().setFromObject(D.L.st[FAM]),lar=b0.max.x-b0.min.x,pro=b0.max.z-b0.min.z,h=b0.max.y;D.L.mis=[lar,pro,h];D.L.quotato=b0;if(!misure)return
  righe=new THREE.Group;const [x0,x1,z0,z1]=[b0.min.x,b0.max.x,b0.min.z,b0.max.z],k=.3,p=[],seg=(...v)=>p.push(...v),t=.09;seg(x0,.02,z1+k,x1,.02,z1+k);seg(x1+k,.02,z0,x1+k,.02,z1);seg(x0-k,0,z1,x0-k,h,z1);for(const x of[x0,x1])seg(x,.02,z1+k-t,x,.02,z1+k+t);for(const z of[z0,z1])seg(x1+k-t,.02,z,x1+k+t,.02,z);for(const y of[0,h])seg(x0-k-t,y,z1,x0-k+t,y,z1)
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));righe.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#28477d'})))
  const cart=(v,x,y,z)=>{const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#28477d';g.beginPath();g.roundRect(0,0,256,96,40);g.fill();g.fillStyle='#fff';g.font='700 54px Satoshi,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n1(v)+' m',128,52);const m=new THREE.CanvasTexture(c);m.encoding=THREE.sRGBEncoding;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:m,depthTest:false}));const e=PARTENZA.d?PARTENZA.d/13:1;s.scale.set(.96*e,.36*e,1);s.position.set(x,y,z);righe.add(s)}
  cart(lar,(x0+x1)/2,.1,z1+k);cart(pro,x1+k,.1,(z0+z1)/2);cart(h,x0-k,h/2,z1);righe.traverse(o=>visti.add(o));D.mondo.add(righe)}
// ---------- barra delle viste ----------
const ico=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const VISTE=[['Sposta la vista trascinando','M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',b=>{mod=mod==='gira'?'sposta':'gira';b.setAttribute('aria-pressed',mod==='sposta');mano.classList.toggle('sposta',mod==='sposta')},1],
 ['Allontana','M5 12h14',()=>zoom(1.25)],['Avvicina','M12 5v14M5 12h14',()=>zoom(.8)],['Torna alla vista iniziale','M4 11l8-7 8 7M6 10v10h12V10',()=>accosta(false)],
 ['Mostra le misure della macchina','M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v3',b=>{misure=!misure;b.setAttribute('aria-pressed',misure);quote();conti();casa()},1]]
VISTE.push(['Guarda la confezione da vicino','M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',()=>accosta(!vicino),1])
VISTE.push(['Metti le barriere di protezione','M4 5v15M12 5v15M20 5v15M4 9h16M4 15h16',b=>{S.o.prot=+!S.o.prot;b.setAttribute('aria-pressed',!!S.o.prot);rifai();conti();casa()},1])
VISTE.forEach(([n,d,f,t])=>{const b=document.createElement('button');b.type='button';b.title=n;b.setAttribute('aria-label',n);if(t)b.setAttribute('aria-pressed',false);if(n.startsWith('Guarda la conf'))b.dataset.vicino='';b.innerHTML=ico(d);b.onclick=()=>{saluta();f(b)};$$('vista').append(b)})
// ---------- comandi: vengono dalle opzioni di catalogo già scritte in regole.js ----------
const CORTI={netto:'Peso netto',multi:'Multitesta',coclea:'Coclea',nastro:'Nastro adesivo',colla:'Colla a caldo'},LEVE={aperta:['Guarda dentro','Apre le protezioni'],maniglia:['Maniglia sul sacco','Per portarlo a mano'],giostra:['Carosello cambio formato','Tubi formatori già pronti'],inter:['Fogli tra gli strati','Tengono fermi i sacchi'],falda:['Foglio sul fondo','Protegge il primo strato'],premi:['Pressore dall’alto','Tiene fermo il carico'],top:['Foglio di copertura','Protegge dalla polvere'],twin:['Doppia stazione Twin','Non si ferma al cambio pallet'],zip:['Chiusura a zip','Si apre e si richiude'],rampa:['Rampa per il transpallet','Per caricare senza muletto']}
const DISP={8:'Più colli',1:'Incrociato',0:'A colonna',2:'Tre più due',3:'A girandola'},scelta=(n,v,t,si)=>`<label><input type="radio" name="${n}" value="${v}"${si?' checked':''}><span>${t}</span></label>`,campo=(t,n,l,v,due)=>`<fieldset><legend>${t}</legend><div class="fila sola${due?' due':''}">${l.map(([k,x])=>scelta(n,k,x,String(k)===String(v))).join('')}</div></fieldset>`
function comandi(){
  const dove=document.activeElement?.name,val=document.activeElement?.value,C=Object.fromEntries(R.COMANDI[K].map(c=>[c[0],c])),h=[]
  if(COLLI)h.push(STILI.fila(FAM==='impila'?'Confezioni da pallettizzare':'Confezioni sul pallet','colli',STILI.COLLI,colli,K))
  if(FAM==='raggruppa'&&COSA[0]==='scatole'){const w=K==='wrap';h.push(STILI.fila('Stile di confezione',w?'cartone':'americana',w?C.cartone[2].map(x=>x[0]):['americana'],w?S.o.cartone:'americana',K))}
  if(FONDI.length&&colli==='sacchi')h.push(STILI.fila(COLLI?'Tipo di sacco':FAM==='raggruppa'?'Sacchetti da raggruppare':'Stile di confezione','sacco',FONDI,S.o.sacco,K))
  h.push(campo({riempi:'Cosa confezioni',raggruppa:COSA[0]==='fardelli'?'Cosa raggruppi':'Cosa metti in scatola',impila:'Cosa pallettizzi',avvolgi:'Cosa c’è sul pallet'}[FAM],'prod',(colli==='sacchi'?A.prod:STILI.PICCOLI).filter(p=>pesi(p).length).map(p=>[p,R.PRODOTTI[p].nome.replace(' e cereali',' e grani')]),S.prod,1))
  const p=pesi(S.prod),i=Math.max(0,Math.min(p.length-4,p.indexOf(S.kg)-1)),mostrati=p.length>4?p.slice(i,i+4):p;if(mostrati.length>1)h.push(campo(FAM==='raggruppa'||colli!=='sacchi'?'Peso del sacchetto':A.piccoli?'Peso della confezione':'Peso del sacco','kg',mostrati.map(v=>[v,R.kgn(v)]),S.kg))
  for(const k of A.com){if(k==='sacco'||k==='cartone')continue
    if(LEVE[k])h.push(`<label class="levetta"><input type="checkbox" name="${k}"${S.o[k]?' checked':''}><span>${LEVE[k][0]}<small>${LEVE[k][1]}</small></span></label>`)
    else if(k==='epal')h.push(campo('Pallet','epal',[[1,'EPAL 1<small>80 × 120 cm</small>'],[2,'EPAL 2<small>100 × 120 cm</small>']],S.o.epal))
    else if(k==='schema')h.push(campo('Disposizione sul pallet','schema',[8,1,0].map(v=>[v,DISP[v]]),S.o.schema))
    else if(k==='alto')h.push(campo('Altezza del carico','alto',[[120,'1,2 m'],[150,'1,5 m'],[180,'1,8 m']],S.o.alto))
    else if(k==='pezzi'){const v=R.pezziOk(S,K);if(v.length>1)h.push(campo('Sacchetti per '+(COSA[0]==='fardelli'?'fardello':'scatola'),'pezzi',v.map(x=>[x,x]),R.collo(S).per))}
    else{const v=C[k][2];if(v.length>1)h.push(campo(C[k][1],k,v.map(([a,b])=>[a,CORTI[a]||b]),S.o[k],v.length>3))}}
  h.push('<p class="nota">Valori indicativi, senza fermate e cambi di formato.</p>');$$('comandi').innerHTML=h.join('');if(dove)[...document.getElementsByName(dove)].find(r=>r.type==='checkbox'||r.value===val)?.focus({preventScroll:true})}
$$('comandi').onchange=e=>{const {name:n,value:v,type,checked}=e.target
  if(n==='prod'){S.prod=v;S.col=R.PRODOTTI[v].col;const p=pesi(v);if(!p.includes(S.kg))S.kg=p.find(x=>x===R.PRODOTTI[v].kg)||p[p.length>>1]}else if(n==='kg')S.kg=+v
  else if(n==='colli'){colli=v;if(v!=='sacchi'){S.o.sacco='cuscino';S.m.raggruppa=v==='fardelli'?'bundleh':'cube'}const p=(v==='sacchi'?A.prod:STILI.PICCOLI).find(p=>pesi(p).length),w=pesi(p);S.prod=p;S.kg=v==='sacchi'?w.find(x=>x===R.PRODOTTI[p].kg)||w[w.length>>1]:w.includes(1)?1:w[0]}else S.o[n]=type==='checkbox'?+checked:isNaN(v)?v:+v
  if(FAM==='raggruppa'&&!R.pezziOk(S,K).includes(S.o.pezzi))S.o.pezzi=R.pezziOk(S,K).at(-1)
  rifai();comandi();conti();if(['sacco','colli','cartone'].includes(n))accosta(true);else if(vicino)casa()}
// ---------- marcia ----------
const TAU=Math.PI/180,punto=(v,r)=>[126+r*Math.cos((195-210*v)*TAU),104-r*Math.sin((195-210*v)*TAU)],curva=v=>{const [x,y]=punto(0,92),[a,b]=punto(v,92);return `M${x} ${y}A92 92 0 ${v*210>180?1:0} 1 ${a} ${b}`}
{$$('pista').setAttribute('d',curva(1));let g='';for(let v=0;v<=A.max;v+=PASSI[1]){const eti=v%PASSI[0]===0,[a,b]=punto(v/A.max,79),[c,d]=punto(v/A.max,eti?71:75),[e,f]=punto(v/A.max,57);g+=`<path d="M${a} ${b}L${c} ${d}" stroke="#8ea6d6" stroke-width="2"/>`+(eti?`<text x="${e}" y="${f}">${v}</text>`:'')}$$('tacche').innerHTML=g;if(A.max>=1000)$$('cifra').style.fontSize='29px';$$('unita').textContent=COSA[0]+' all’ora';Object.assign($$('p-vel'),{min:MIN,max:A.max,step:PASSI[2],value:q});$$('p-vel').setAttribute('aria-label',`Velocità, ${COSA[0]} all’ora`)}
let voglio=true,spinta=FOTO?1:0,fattore=1,lancetta=q,acceso=0,dato=null,scritta=''
function velocita(v){v=stringi(Math.round(v/PASSI[2])*PASSI[2],MIN,A.max);if(v===q)return;q=v;$$('p-vel').value=q;ritmo();conti()}
function marcia(dt){
  const L=D.L,C=L.C;spinta+=((voglio?1:0)-spinta)*(1-Math.exp(-dt/.32));if(!voglio&&spinta<.015)spinta=0;D.VEL=spinta*fattore
  lancetta+=(q-lancetta)*(1-Math.exp(-dt/.14));const v=lancetta*spinta;$$('spinta').setAttribute('d',curva(Math.max(.001,v/A.max)));$$('quadrante').dataset.limite=v/A.max>=.935?'pieno':v/A.max>=.875?'vicino':'';const [x,y]=punto(q/A.max,92);$$('pomello').setAttribute('transform',`translate(${x} ${y})`)
  const c=n0(Math.abs(v-q)<PASSI[2]/2?q:v);if($$('cifra').textContent!==c)$$('cifra').textContent=c;$$('reale').className=voglio?'':'ferma'
  let t,f;if(FAM==='impila'){const c=L.car[L.k];t=`${c.n} di ${C.tot}`;f=c.n/C.tot}else if(FAM==='raggruppa'){const n=Math.min(L.grp.n,C.per);t=`${n} di ${C.per}`;f=n/C.per}else if(FAM==='avvolgi'){const w=L.viaggio.find(o=>(K==='spw'?o.fase==='W':o.u>=-.01)&&o.t<1);f=w?w.t:0;t=w?Math.round(f*100)+'%':'in arrivo'}else{f=L.tf/L.tf0;t=f<.62?'si riempie':f<.82?'si chiude':'esce'}
  if(t!==scritta){scritta=t;$$('e-ora').textContent=t}$$('carico').firstChild.style.transform=`scaleX(${f})`
  if(!chiusa())acceso=q>=A.max*.94?acceso+dt:0;const c2=A.via&&acceso>.9?'via':'';if(c2!==dato){dato=c2;$$('invito').classList.toggle('via',!c2)}}
if(A.via){$$('consiglio').innerHTML=`<b>Ti serve più produzione?</b>${A.via[0]} ${A.via[1]}`;$$('alza').textContent='Vedi '+A.via[0];$$('alza').href='#';$$('alza').dataset.scheda=A.via[2];if(A.via[2].startsWith('http')){$$('alza').target='_blank';$$('alza').rel='noopener'}}
function conti(){
  const C=R.carico(S),m=FAM==='riempi'?R.misure(S):C,kg=FAM==='avvolgi'?C.peso:FAM==='riempi'?S.kg:C.kg,vol=(FAM==='avvolgi'?C.tot:1)*m.lung*m.larg*m.alt,u=(d,v,s='')=>{$$(d).innerHTML=v+(s?` <small>${s}</small>`:'')}
  $$('e-che').textContent=COSA[1];$$('t-turno').textContent=`In 8 ore, ${n0(q*8*kg/1000)} t`;u('e-ton',n1(q*kg/1000)+' t',FAM==='riempi'?'':COLLI?n0(FAM==='impila'?q:q*C.tot)+' '+R.colloDi(S):n0(q*C.per)+' sacchetti')
  if(FAM==='riempi'){$$('t-due').textContent='Volume all’ora';u('e-due',n1(q*vol)+' m³');$$('t-tre').textContent=A.piccoli?'Una confezione ogni':'Un sacco pronto ogni';u('e-tre',n1(3600/q)+' s');u('e-turno',n0(q*8)+' '+(A.piccoli?'pezzi':COSA[0]))}
  else if(FAM==='raggruppa'){$$('t-due').textContent=`${COSA[0]==='fardelli'?'Fardello':`Scatola da ${n1(C.kg)} kg`}, in cm`;u('e-due',[C.lung,C.larg,C.alt].map(v=>n0(v*100)).join(' × '));$$('t-tre').textContent=COSA[0]==='fardelli'?'Un fardello ogni':'Una scatola ogni';u('e-tre',n1(3600/q)+' s');u('e-turno',n0(q*8)+' '+COSA[0])}
  else if(FAM==='impila'){$$('t-due').textContent='Pallet finito';u('e-due',n0(C.peso)+' kg',C.strati+' strati');$$('t-tre').textContent='Un pallet pronto in';u('e-tre',n1(C.tot/q*60)+' min');u('e-turno',Math.floor(q*8/C.tot)+' pallet')}
  else{$$('t-due').textContent='Il carico';u('e-due',n0(C.peso)+' kg','alto '+n1(C.alto)+' m');$$('t-tre').textContent='Un pallet pronto ogni';u('e-tre',n0(3600/q)+' s');u('e-turno',n0(q*8)+' pallet')}
  $$('ingombro').hidden=!misure;if(misure){saluta();const [a,b,h]=D.L.mis;$$('ingombro').innerHTML=`Circa ${n1(a)} × ${n1(b)} m, alta ${n1(h)} m<br>Area occupata ${n1(a*b)} m²${S.o.prot?', barriere comprese':''}<small>Le misure esatte vengono fornite a progetto avanzato</small>`}}
function avvio(){$$('avvio').className=voglio?'va':'';$$('avvio').innerHTML=voglio?'<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><path d="M4 4h18v18H4z"/></svg>Ferma':'<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><path d="M7 3l16 10L7 23z"/></svg>Avvia'}
avvio();$$('avvio').onclick=()=>{voglio=!voglio;avvio()};$$('reale').onchange=e=>{fattore=+e.target.value};$$('p-vel').oninput=e=>velocita(+e.target.value)
{const g=$$('quadrante').querySelector('svg'),leggi=e=>{const b=g.getBoundingClientRect(),k=252/b.width,x=(e.clientX-b.left)*k-126,y=104-(e.clientY-b.top)*(148/b.height);let a=Math.atan2(y,x)/TAU;if(a<-90)a+=360;velocita((195-a)/210*A.max)}
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);$$('p-vel').focus({preventScroll:true});e.preventDefault();leggi(e)};g.onpointermove=e=>g.hasPointerCapture(e.pointerId)&&leggi(e);g.addEventListener('wheel',e=>{e.preventDefault();velocita(q-Math.sign(e.deltaY)*PASSI[2])},{passive:false})}
addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage('chiudi',location.origin)})
// per i confronti: lavoro uguale per due macchine, vista e grandezza decise da chi le ospita
window.VETRINA={scelte:()=>({p:S.prod,kg:S.kg,q:Math.round(q*(FAM==='riempi'?1:R.collo(S).per*(FAM==='avvolgi'?R.carico(S).tot:1)))}),inVista:true,apri:si=>document.body.classList.toggle('spettacolo',!si),
  vista(v){gara=v},get partenza(){return {...PARTENZA}},get misure(){return D.L.mis},
  lavora({prod,kg}={}){if(prod&&R.PRODOTTI[prod]&&A.prod.concat(prod).some(p=>p===prod&&pesi(p).length)){S.prod=prod;S.col=R.PRODOTTI[prod].col}const p=pesi(S.prod);if(kg&&p.length)S.kg=p.reduce((a,b)=>Math.abs(b-kg)<Math.abs(a-kg)?b:a);if(FAM==='raggruppa'&&!R.pezziOk(S,K).includes(S.o.pezzi))S.o.pezzi=R.pezziOk(S,K).at(-1);rifai();metti();firma=''},
  marcia(si,ora,volte=1){voglio=si;fattore=volte;if(ora)velocita(ora)},
  quote(si){misure=si;quote()},persona(si){omino=si||null;metti()}};
// una persona alta 1,75 accanto alla macchina, per capire la grandezza
function metti(){const m=D.mondo,v=m.getObjectByName('omino');if(v)m.remove(v);if(!omino)return;const o=MODELLI.persona(),b=D.L.box;o.name='omino';o.position.set(b.x0*.72+b.x1*.28,0,b.z1+.9);o.rotation.y=.5;taglia(o);m.add(o)}
if(parent!==window||FOTO)VETRINA.apri(false)
try{SCENA.avvia($$('scena'),()=>{});SCENA.muta();rifai();comandi();conti();if(FOTO)SCENA.prova(20)
  requestAnimationFrame(()=>requestAnimationFrame(()=>{document.body.dataset.pronta=1;parent.postMessage('pronta',location.origin)}))}catch(e){console.error(e);parent.postMessage('errore',location.origin)}
