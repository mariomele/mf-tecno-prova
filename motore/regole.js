// Regole delle linee. Velocità, pesi e prodotti: cataloghi e schede MF TECNO. Tutto ciò che è segnato «ipotesi» va confermato.
(function(g){
const nodo=typeof module!=='undefined';if(nodo)require('./schemi.js');
const {schema,PALLET}=(nodo?globalThis:g).SCHEMI;
const FASI=['riempi','raggruppa','impila','avvolgi'];
// sotto i 5 kg i sacchetti si raggruppano in fardelli o scatole prima del pallet
const fasi=S=>FASI.filter(f=>f!=='raggruppa'||S.kg<5);
// d = densità in kg/L (ipotesi); m = macchine indicate per quel prodotto, dalla più adatta; fard = indicato dalle schede delle fardellatrici
const PRODOTTI={
  pellet:{nome:'Pellet',di:'pellet',d:.68,kg:15,m:['mf54','mf58','tube','dr'],col:'#ffd21f'},
  crocchette:{nome:'Crocchette',di:'crocchette',d:.4,kg:15,fard:1,m:['pouch1000','mf52','pouch3000','flexi','mf50','mf52v','mf60','mf58','iaba800','iaba1000','uni1200','mf60v','tube','dr'],col:'#c8372d'},
  mangime:{nome:'Mangime',di:'mangime',d:.6,kg:25,m:['mf58','mf60','mf54','iaba800','iaba1000','uni1200','iaba600d','tube','dr'],col:'#3f8f4f'},
  sementi:{nome:'Sementi e cereali',di:'sementi e cereali',d:.75,kg:25,m:['mf58','mf60','mf54','iaba600','iaba800','iaba1000','uni1200','iaba600d','tube','dr'],col:'#e08a1e'},
  riso:{nome:'Riso e legumi',di:'riso e legumi',d:.8,kg:1,m:['mf50','mf52','mf52v','iaba600','iaba800','iaba1000','uni1200','iaba600d','dr'],col:'#f0ead9'},
  farina:{nome:'Farina',di:'farina',d:.55,kg:25,polvere:1,fard:1,m:['sbs2000','mf52','mf50','mf52v','iaba600','tube','iaba600d','dr'],col:'#f2ead8'},
  zucchero:{nome:'Zucchero e sale',di:'zucchero e sale',d:.9,kg:1,fard:1,m:['sbs2000','mf50','mf52','iaba600','iaba800','iaba1000','uni1200','iaba600d','dr'],col:'#dbe9f7'},
  caffe:{nome:'Caffè',di:'caffè',d:.37,kg:1,m:['mf52v','mf52','iaba600','dr'],col:'#6b3f24'},
  frutta:{nome:'Frutta secca',di:'frutta secca',d:.55,kg:.5,m:['pouch1000','mf50','mf52','pouch3000','flexi','mf52v','dr'],col:'#c98b3a'},
  forno:{nome:'Prodotti da forno',di:'prodotti da forno',d:.3,kg:.5,m:['flow','flexi'],col:'#e7b04a'},
  lettiera:{nome:'Lettiera per gatti',di:'lettiera per gatti',d:.8,kg:10,fard:1,m:['sbs1200','dr'],col:'#8fc3d9'},
  plastica:{nome:'Granulo plastico',di:'granulo plastico',d:.55,kg:25,m:['mf50','mf58','mf60','tube','dr'],col:'#dfe7f1'},
  inerti:{nome:'Sabbia e inerti',di:'sabbia e inerti',d:1.5,kg:25,m:['mf58','mf54','tube','dr'],col:'#8fa0b8'},
  terriccio:{nome:'Terriccio',di:'terriccio',d:.35,kg:20,m:['mf58'],col:'#5b3b25'}};
// max = pezzi all'ora; pol = lo stesso con le polveri; kg = pesi; litri = volume massimo del sacco pieno, dalle misure (ipotesi dove manca il volume)
const FAM={v:'Confezionatrici verticali, da bobina',a:'Insaccatrici, con sacchi già pronti',s:'Insaccatrice semiautomatica',f:'Fardellatrici',c:'Cartonatrici',p:'Pallettizzatori',w:'Avvolgipallet'};
const MACCHINE={
  dr:{f:'riempi',g:'s',nome:'Insaccatrice semiautomatica DR',che:'L’operatore mette il sacco, la macchina pesa e chiude.',max:500,pol:200,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Struttura','acciaio inox'],['Potenza','da 2 a 6 kW']]},
  mf50:{f:'riempi',g:'v',nome:'MF 50',che:'Piccola e veloce, per confezioni fino a 1 kg.',max:6300,kg:[.5,1],litri:1.95,dati:[['Confezioni','fino a 1 kg'],['Larghezza','da 8,5 a 18 cm'],['Potenza','16 kW']]},
  mf52:{f:'riempi',g:'v',nome:'MF 52',che:'Fa quasi ogni forma di sacchetto, fino a 5 kg.',max:4800,kg:[.5,5],litri:9,dati:[['Confezioni','fino a 5 kg'],['Sacchetto più grande','33 × 40 cm'],['Potenza','16 kW']]},
  mf52v:{f:'riempi',g:'v',nome:'MF 52 VACUUM',che:'Confezioni sottovuoto, compatte e a lunga durata.',max:1200,kg:[.5,5],litri:5,dati:[['Confezioni','fino a 5 kg'],['Confezione più grande','18,5 × 13,5 × 20 cm'],['Potenza','19 kW']]},
  mf54:{f:'riempi',g:'v',nome:'MF 54',che:'Forma il sacco dalla bobina, lo riempie e lo chiude. Per formati medi.',max:1200,kg:[5,20],litri:30,dati:[['Sacchi','da 5 a 20 kg'],['Sacco più grande','47 × 67,8 cm'],['Potenza','8 kW']]},
  mf58:{f:'riempi',g:'v',nome:'MF 58',che:'Forma, riempie e chiude i sacchi grandi. Il carosello accorcia il cambio di formato.',max:1200,kg:[5,30],litri:60,dati:[['Sacchi','da 5 a 30 kg'],['Sacco più grande','58 × 98 cm'],['Potenza','8 kW']]},
  mf60:{f:'riempi',g:'v',nome:'MF 60',che:'Per i sacchi più grandi e pesanti, anche a fondo quadro.',max:1000,kg:[5,50],litri:80,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','63 × 108 cm'],['Potenza','10 kW']]},
  mf60v:{f:'riempi',g:'v',nome:'MF 60 VACUUM',che:'Sacchi grandi sottovuoto, con la campana fuori dalla macchina.',max:100,kg:[5,50],litri:37,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','39 × 16 × 60 cm'],['Potenza','26 kW']]},
  tube:{f:'riempi',g:'v',nome:'FFS Formatrice Tubolare',che:'Parte da una bobina già a tubo. Tre stazioni, anche per le polveri.',max:2000,kg:[10,25],litri:47,dati:[['Sacco','da 32 × 55 a 48 × 90 cm'],['Struttura','acciaio inox'],['Stazioni','tre']]},
  flow:{f:'riempi',g:'v',nome:'Flowpack',che:'Avvolge nel film i prodotti che arrivano distesi sul nastro.',max:7200,kg:[.5,.5],litri:3,dati:[['Lunghezza','da 5 a 60 cm'],['Velocità','fino a 120 al minuto'],['Potenza','4 kW']]},
  pouch1000:{f:'riempi',g:'a',nome:'MF POUCH 1000',che:'Buste già pronte, anche con chiusura a zip. Sta in poco spazio.',max:1200,kg:[.5,3],litri:7.6,dati:[['Confezioni','fino a 3 kg'],['Busta più grande','20 × 40 cm'],['Potenza','7,5 kW']]},
  pouch3000:{f:'riempi',g:'a',nome:'MF POUCH 3000',che:'Buste già pronte, per grandi produzioni di piccoli formati.',max:3000,kg:[.5,5],litri:12.6,dati:[['Confezioni','da 300 g a 5 kg'],['Busta più grande','26 × 55 cm'],['Potenza','25 kW']]},
  flexi:{f:'riempi',g:'a',nome:'MF POUCH 3000 FLEXI',che:'Una macchina sola per buste già pronte e buste da bobina.',max:2400,kg:[.5,4],litri:10,dati:[['Confezioni','da 300 g a 4 kg'],['Busta più grande','26 × 45 cm'],['Potenza','40 kW']]},
  sbs2000:{f:'riempi',g:'a',nome:'SBS 2000',che:'Sacchetti di carta a doppio fondo quadro, per farina, zucchero e sale.',max:2000,kg:[.5,5],litri:9.8,dati:[['Confezioni','da 500 g a 5 kg'],['Sacchetto più grande','19 × 12 × 43 cm'],['Potenza','26 kW']]},
  sbs1200:{f:'riempi',g:'a',nome:'SBS 1200',che:'Sacchi di carta a fondo quadro, per lettiera e carbone.',max:1200,kg:[3,15],litri:31,dati:[['Confezioni','fino a 15 kg'],['Sacco più grande','31,5 × 18 × 55 cm'],['Potenza','22 kW']]},
  iaba600:{f:'riempi',g:'a',nome:'IABA 600',che:'Sacchi a bocca aperta, per granuli e polveri.',max:600,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','60 × 110 cm'],['Potenza','da 10 a 20 kW']]},
  iaba800:{f:'riempi',g:'a',nome:'IABA 800 S',che:'Sacchi a bocca aperta, semplice e robusta, per granuli.',max:800,kg:[5,50],litri:110,dati:[['Sacco più grande','55 × 110 cm'],['Struttura','acciaio inox'],['Potenza','da 10 a 20 kW']]},
  iaba1000:{f:'riempi',g:'a',nome:'IABA 1000',che:'Prepara il sacco successivo mentre riempie: per questo corre di più.',max:1000,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','60 × 110 cm'],['Potenza','da 10 a 20 kW']]},
  uni1200:{f:'riempi',g:'a',nome:'Universal 1200',che:'Cambia formato da sola, da 2 a 50 kg.',max:1150,kg:[3,50],litri:110,dati:[['Sacchi','da 2 a 50 kg'],['Sacco più grande','55 × 110 cm'],['Potenza','41 kW']]},
  iaba600d:{f:'riempi',g:'a',nome:'IABA 600 D',che:'Due stazioni di riempimento: due sacchi per volta.',max:1500,pol:1000,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','60 × 110 cm'],['Potenza','da 10 a 20 kW']]},
  bundleh:{f:'raggruppa',g:'f',nome:'Fardellatrice Orizzontale',che:'Raggruppa i sacchetti distesi e li stringe nel film.',max:600,sta:[.7,.4,.3],dati:[['Fardello','fino a 70 × 40 × 30 cm'],['Velocità','10 al minuto'],['Potenza','14 kW']]},
  bundlev:{f:'raggruppa',g:'f',nome:'Fardellatrice Verticale',che:'Raggruppa i sacchetti in piedi, su due file.',max:600,sta:[.7,.4,.3],dati:[['Fardello','fino a 70 × 40 × 30 cm'],['Velocità','10 al minuto'],['Potenza','14 kW']]},
  cube:{f:'raggruppa',g:'c',nome:'Cartonatrice MF CUBE',che:'Forma la scatola, la riempie dall’alto e la chiude.',max:720,sta:[.6,.5,.55],minimo:[.3,.3,.25],dati:[['Scatola','fino a 60 × 50 × 55 cm'],['Velocità','12 al minuto'],['Potenza','18 kW']]},
  wrap:{f:'raggruppa',g:'c',nome:'WRAP AROUND',che:'Piega il cartone attorno al prodotto: scatole e vassoi aderenti.',max:1200,sta:[.6,.4,.37],minimo:[.2,.1,.1],dati:[['Scatola','fino a 60 × 40 × 37 cm'],['Velocità','20 al minuto'],['Potenza','30 kW']]},
  smart:{f:'impila',g:'p',nome:'MF PCA SMART',che:'Compatto, un solo braccio. Sta sotto i 3 metri.',max:500,alto:1.8,peso:1500,dati:[['Velocità','fino a 500 cicli all’ora, esclusi i cambi pallet'],['Sacco o scatola','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','9 kW']]},
  p700:{f:'impila',g:'p',nome:'MF PCA 700',che:'Quattro colonne. In versione Twin lavora su due pallet, senza fermarsi.',max:700,alto:1.8,peso:1500,dati:[['Sacco o scatola','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','9 kW']]},
  pro:{f:'impila',g:'p',nome:'MF PCA SMART PRO',che:'La SMART in alluminio, più leggera e più veloce.',max:800,alto:1.8,peso:1500,dati:[['Velocità','fino a 800 cicli all’ora, esclusi i cambi pallet'],['Sacco o scatola','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','16 kW']]},
  irb:{f:'impila',g:'p',nome:'IRB 460',che:'Robot a quattro assi, veloce anche negli spazi stretti.',max:1000,alto:1.8,peso:1500,dati:[['Sacco o scatola','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','9 kW']]},
  prc:{f:'impila',g:'p',nome:'MF PRC 1000',che:'Sei colonne, carico dall’alto: compone lo strato intero e lo posa.',max:2000,alto:2,peso:2000,dati:[['Velocità','1.200 sacchi all’ora con presa singola, circa 2.000 con presa doppia'],['Sacco o scatola','fino a 50 kg'],['Pallet','fino a 2 m'],['Potenza','21,5 kW']]},
  psm:{f:'impila',g:'p',nome:'MF PSM 1500/S',che:'A spinta, con ingresso a mezza altezza: compone lo strato e lo spinge sul pallet.',max:1500,alto:1.8,peso:1500,dati:[['Velocità','fino a 1.500 cicli all’ora, esclusi i cambi pallet'],['Sacco o scatola','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Pressa','sui lati e dall’alto']]},
  spw:{f:'avvolgi',g:'w',nome:'MF SPW 20',che:'Semiautomatico: l’operatore aggancia e taglia il film.',max:20,min:15,dati:[['Pallet','fino a 1.500 kg'],['Avvolge','fino a 2,2 m'],['Potenza','1,5 kW']]},
  wrap35:{f:'avvolgi',g:'w',nome:'MF WRAP 35',che:'Automatico, con tavola girevole. Aggancia e taglia il film da solo.',max:35,min:30,dati:[['Pallet','fino a 2.000 kg'],['Altezza','fino a 2 m'],['Potenza','4,5 kW']]},
  wrap60:{f:'avvolgi',g:'w',nome:'MF WRAP 60',che:'Il braccio gira, il pallet sta fermo. Per i carichi più instabili.',max:60,min:50,dati:[['Pallet','fino a 2.000 kg'],['Altezza','fino a 2 m'],['Potenza','6,5 kW']]}};
const DI=f=>Object.keys(MACCHINE).filter(k=>MACCHINE[k].f===f),PESI=[.5,1,3,5,10,15,20,25,50];
// comandi: [chiave, titolo, scelte]. Vengono dalle opzioni e dalle versioni di catalogo
const SI=[[0,'No'],[1,'Sì']],FORMA={cuscino:'Cuscino',soffietti:'Soffietto',quattro:'Quattro saldature',quadro:'Fondo quadro',doppio:'Doppio fondo quadro',doypack:'Doypack',totani:'Totani'},SACCO=(...v)=>['sacco','Stile di confezione',v.map(k=>[k,FORMA[k]])],MANIGLIA=['maniglia','Maniglia sul sacco',SI];
const DOSA=['dosa','Dosaggio',[['netto','A peso netto'],['multi','Multitesta'],['coclea','A coclea']]],CHIUDE=['chiude','Chiusura',[['cuce','Cucita'],['salda','Saldata'],['pinch','Pinch top']]];
const PALL=['epal','Pallet',[[1,'EPAL 1, 80 × 120'],[2,'EPAL 2, 100 × 120'],[3,'Nord America, 102 × 122'],[4,'Asia T11, 110 × 110'],[5,'Australia, 117 × 117']]],STRATI=['falda','Foglio sul fondo',SI],INTER=['inter','Fogli tra gli strati',SI],PROT=['prot','Barriere di protezione',SI],TESTA=['testa','Presa',[['forche','A forche'],['ventose','A ventose']]],MAG=['mag','Magazzino dei pallet vuoti',SI];
const GIRI=['giri','Giri di film',[[8,'8'],[12,'12'],[16,'16']]],PREM=['premi','Pressore dall’alto',SI],TOP=['top','Foglio di copertura',SI],APERTA=['aperta','Guarda dentro',SI],PEZZI=['pezzi','Sacchetti per confezione',[4,6,10,12,20].map(n=>[n,String(n)])],ZIP=['zip','Chiusura a zip',SI];
const SPEEDY=['speedy','Versione',[[0,'Standard'],[1,'Speedy']]],BOCCA=[DOSA,SACCO('cuscino','soffietti'),CHIUDE,MANIGLIA,APERTA];
const COMANDI={
  dr:[['netto','Pesata',[[1,'Peso netto'],[0,'Peso lordo']]],['chiude','Chiusura',CHIUDE[2]],SACCO('cuscino','soffietti')],
  mf50:[SPEEDY,DOSA,SACCO('cuscino','soffietti','quattro','quadro','doppio','doypack'),APERTA],mf52:[SPEEDY,DOSA,SACCO('cuscino','soffietti','quattro','quadro','doppio','doypack'),APERTA],mf52v:[['campana','Campane del vuoto',[[1,'Una'],[2,'Due']]],DOSA,SACCO('quadro'),APERTA],
  mf54:[DOSA,SACCO('cuscino','soffietti','quattro','quadro','doypack'),MANIGLIA,APERTA],mf58:[DOSA,SACCO('cuscino','soffietti','quattro','quadro'),['giostra','Carosello cambio formato',SI],MANIGLIA,APERTA],mf60:[DOSA,SACCO('cuscino','soffietti','quattro','quadro'),MANIGLIA,APERTA],mf60v:[DOSA,SACCO('quadro','quattro'),APERTA],tube:[DOSA,SACCO('cuscino','soffietti'),APERTA],
  flow:[SACCO('cuscino','soffietti'),APERTA,['bobina','Bobina del film',[['alto','Dall’alto'],['basso','Dal basso']]]],
  pouch1000:[DOSA,SACCO('doypack','totani','soffietti','quadro'),ZIP,APERTA],pouch3000:[DOSA,SACCO('doypack','totani','soffietti','quadro','cuscino'),ZIP,APERTA],flexi:[DOSA,SACCO('doypack','totani','soffietti','quadro','cuscino'),['pianta','Disposizione',[['angolo','Ad angolo'],['linea','In linea']]],ZIP,APERTA],sbs2000:[DOSA,SACCO('doppio','quadro','soffietti'),APERTA],sbs1200:[DOSA,SACCO('doppio','soffietti'),MANIGLIA,APERTA],
  iaba600:[DOSA,SACCO('cuscino','soffietti','quadro','doppio'),CHIUDE,MANIGLIA,APERTA],iaba800:[DOSA,SACCO('cuscino','soffietti','quadro','doppio'),CHIUDE,['pianta','Disposizione',[['angolo','Ad angolo'],['linea','In linea']]],MANIGLIA,APERTA],iaba1000:[DOSA,SACCO('cuscino','soffietti','quadro'),CHIUDE,['pianta','Disposizione',[['angolo','Ad angolo'],['linea','In linea']]],MANIGLIA,APERTA],uni1200:BOCCA,iaba600d:[DOSA,SACCO('cuscino','soffietti','quadro','doppio'),CHIUDE,['pianta','Disposizione',[['angolo','Ad angolo'],['linea','In linea']]],MANIGLIA,APERTA],
  bundleh:[PEZZI,APERTA],bundlev:[PEZZI,APERTA],cube:[PEZZI,['piantac','Disposizione',[['angolo','Ad angolo'],['linea','In linea']]],['sigilla','Chiusura',[['nastro','Nastro adesivo'],['colla','Colla a caldo']]],APERTA],wrap:[PEZZI,['cartone','Confezione',[['cassa','Wrap'],['vassoio','Vassoio'],['coperchio','Vassoio con coperchio'],['plateau','Plateau']]],APERTA],
  smart:[TESTA,PALL,MAG,STRATI,INTER,PROT],pro:[TESTA,PALL,MAG,STRATI,INTER,PROT],p700:[['twin','Versione',[[0,'Un pallet'],[1,'Twin, due pallet']]],TESTA,PALL,MAG,INTER,PROT],irb:[TESTA,PALL,MAG,INTER,PROT],
  prc:[PALL,STRATI,INTER,PROT],psm:[PALL,INTER,PROT],
  spw:[GIRI,PREM,['rampa','Rampa per transpallet',SI]],wrap35:[GIRI,PREM,TOP,PROT],wrap60:[GIRI,PREM,TOP,PROT]};
const OPZIONI={sacco:'cuscino',maniglia:0,giostra:0,aperta:0,netto:1,chiude:'cuce',dosa:'netto',pianta:'angolo',piantac:'angolo',speedy:1,campana:2,zip:0,bobina:'alto',pezzi:10,sigilla:'nastro',cartone:'cassa',testa:'forche',epal:1,mag:1,falda:0,inter:0,prot:0,twin:0,giri:12,premi:0,top:0,rampa:0,schema:8,strati:0,alto:0,sup1:'nastro',sup2:'nastro'};
const VALORI={schema:[8,1,0,2,3],sup1:['nastro','rulli'],sup2:['nastro','rulli']};for(const k in COMANDI)for(const [o,,v] of COMANDI[k])VALORI[o]=[...new Set([...(VALORI[o]||[]),...v.map(x=>x[0])])];
// pezzi di collegamento: lunghezza in metri. Per i pallet il dritto è 1,5 m e la curva è una tavola girevole
const TRATTI={n:['Dritto',1],s:['Curva a sinistra',1.26],d:['Curva a destra',1.26],p:['Nastro pressa',1.2],a:['Rulliera di assestamento',1.2],c:['Controllo peso',1.2],m:['Metal detector',1.2]},RC=.8,MAXP=8;
const COLL={raggruppa:'dopo l’insaccatrice',impila:'prima del pallettizzatore',avvolgi:'prima dell’avvolgipallet'};
const FORME={dritta:'Dritta',l:'A L',u:'A U',z:'A Z',tua:'Su misura'},DISP={dritta:['n','n',''],l:['n','n','d'],u:['n','d','d'],z:['n','d','s']};
const TR=['raggruppa','impila','avvolgi'];
function disponi(S,k){S.forma=k;if(DISP[k])TR.forEach((f,i)=>S.tr[f]=DISP[k][i]);return S}

const MF='#174f90',nuovo=()=>({via:'prodotto',prod:'pellet',kg:15,lar:0,lun:0,spe:0,nome:'',col:MF,q:400,st:{riempi:'nuova',raggruppa:'nuova',impila:'nuova',avvolgi:'nuova'},m:{riempi:'mf54',raggruppa:'bundleh',impila:'smart',avvolgi:'wrap35'},o:{...OPZIONI},tr:{raggruppa:'n',impila:'n',avvolgi:''},forma:'dritta',note:'',ipotesi:[],oggi:{riempi:'mano',raggruppa:'mano',impila:'mano',avvolgi:'mano'},gente:{riempi:1,raggruppa:1,impila:1,avvolgi:1},ore:8,fa:0});
const copia=S=>({...S,st:{...S.st},m:{...S.m},o:{...S.o},tr:{...S.tr},ipotesi:[...S.ipotesi],oggi:{...S.oggi},gente:{...S.gente}});
// ipotesi: misure del sacco pieno in m, dal volume; a 15 kg di pellet sono 47 × 32,5 × 12,5 cm
// lar, lun e spe sono le misure date dal cliente, in cm (0 = stimate): se manca lo spessore viene dal volume
function misure(S){const v=S.kg/PRODOTTI[S.prod].d,k=Math.cbrt(v/22);if(S.lar&&S.lun){const larg=Math.min(S.lar,S.lun)/100,lung=Math.max(S.lar,S.lun)/100;return{lung,larg,alt:S.spe?S.spe/100:.000868*v/(lung*larg),litri:v}}return{lung:.47*k**.8,larg:.325*k**.85,alt:.125*k**1.35,litri:v}}
// come stanno i sacchetti nel fardello o nella scatola: la disposizione più vicina a 40 × 30 cm, che sta sul pallet a file intere
function disposto(S,k,n){
  const m=misure(S),M=MACCHINE[k],ritto=k==='bundlev',[a,b,h]=ritto?[m.alt,m.larg,m.lung]:[m.lung,m.larg,m.alt],[A,B,H]=M.sta;let r=null;if(n*S.kg>25)return null;
  for(let x=1;x<=n;x++)if(n%x===0)for(let y=1;y<=n/x;y++)if(n/x%y===0){const z=n/x/y;if(ritto&&z>1)continue;let l=x*a+.01,w=y*b+.01,t=z*h+.01,gira=w>l;if(gira)[l,w]=[w,l];if(l>A||w>B||t>H)continue;const v=Math.abs(l-.4)+1.5*Math.abs(w-.3)+.8*Math.abs(t-.22);if(!r||v<r.v)r={v,nx:x,ny:y,nz:z,gira,ritto,lung:l,larg:w,alt:t}}
  if(r&&M.minimo)[r.lung,r.larg,r.alt]=[r.lung,r.larg,r.alt].map((x,i)=>Math.max(x,M.minimo[i]));return r}
// il sacco più grande della scheda: vuoto e steso se ha due misure, pieno se ne ha tre
const formato=k=>{const t=MACCHINE[k].dati.map(d=>d[1]).find(x=>/×.*cm/.test(x)),n=t?.split(' a ').pop().match(/[\d,]+/g);return n?n.map(x=>+x.replace(',','.')):k==='mf50'?[18,1e9]:null};
function fuoriFormato(S,k){
  if(!S.lar||!S.lun)return '';const F=formato(k),a=misure(S).alt*100;if(!F)return '';
  return (F[2]?S.lar>F[0]||a>F[1]||S.lun>F[2]:S.lar+a>F[0]||S.lun+a>F[1])?'Il sacco è più grande di quello che fa':''}
const pezziOk=(S,k)=>PEZZI[2].map(x=>x[0]).filter(n=>disposto(S,k,n));
const cl={};
function collo(S){
  if(S.kg>=5)return{...misure(S),per:1,kg:S.kg,tipo:'sacco'};
  const k=S.st.raggruppa==='nuova'?S.m.raggruppa:'cube',key=[S.prod,S.kg,S.lar,S.lun,S.spe,k,S.o.pezzi,S.o.cartone].join();if(cl[key])return cl[key];
  let n=S.o.pezzi,d=disposto(S,k,n);if(!d){n=pezziOk(S,k).pop()||4;d=disposto(S,k,n)||{lung:.4,larg:.3,alt:.25,nx:2,ny:2,nz:1}}
  return cl[key]={...d,per:n,kg:n*S.kg,tipo:MACCHINE[k].g==='f'?'fardello':k==='wrap'&&S.o.cartone!=='cassa'?'vassoio':'scatola',forma:S.o.cartone}}
const cache={};
function carico(S){
  const m=collo(S),M=S.st.impila==='mano'?{alto:Math.max(1.8,S.o.alto/100),peso:1500}:MACCHINE[S.m.impila],o=S.o,key=[S.prod,S.kg,m.lung,m.larg,m.alt,m.per,M.alto,M.peso,o.epal,o.schema,o.strati,o.alto,o.falda,rulli(S)].join();if(cache[key])return cache[key];
  const L=Math.round(m.lung*1000),W=Math.round(m.larg*1000),p=PALLET[o.epal];let s=schema(o.schema,o.epal,L,W);
  const [a,b]=s.strati.map(x=>x.length),tot=k=>Math.floor(k/2)*(a+b)+(k%2)*a,lim=Math.min(M.peso,p.lim);
  let alti=Math.floor((Math.min(M.alto,o.alto/100||9)-p.h/1000)/m.alt+1e-9),pesa=1;while(tot(pesa+1)*m.kg<=lim)pesa++;
  const max=Math.max(1,Math.min(alti,pesa));let bene=1;while(bene<max&&tot(bene+1)*m.kg<=1000)bene++; // di solito ci si ferma a una tonnellata
  const strati=o.strati?Math.min(o.strati,max):o.alto?max:bene,n=tot(strati),gira=rulli(S); // sui rulli il lato da 120 sta lungo il trasporto
  const strato=i=>2*Math.floor(i/(a+b))+(i%(a+b)>=a?1:0);
  const posto=i=>{const k=strato(i),j=i%(a+b)-(k%2)*a,c=s.strati[k%2][j];return{k,x:(gira?c.y:c.x)/1000,z:(gira?c.x:-c.y)/1000,y:p.h/1000+k*m.alt,lungo:gira?!c.giro:!!c.giro}};
  return cache[key]={...m,P:p.P/1000,Q:p.Q/1000,H:p.h/1000,nome:s.come||s.nome,sporge:s.sporge,strati,max,limite:pesa<alti?'peso':'altezza',per2:[a,b],tot:n,peso:n*m.kg,alto:p.h/1000+strati*m.alt,posto,strato,di:tot,gira}}
// PRC 1000: 1.200 sacchi all'ora con presa singola, circa 2.000 con presa doppia (sito MF TECNO). La doppia entra solo quando serve.
// PSM 1500/S: 1.200 dalla tabella tecnica del PDF; altrove il catalogo scrive 1.500, da confermare con MF TECNO
const SINGOLA=1200,doppia=(S,k)=>k==='prc'&&S.q/collo(S).per>SINGOLA;
const maxDi=(S,k)=>{const M=MACCHINE[k];return k==='prc'&&!doppia(S,k)?SINGOLA:k==='dr'&&!S.o.netto?200:M.pol&&PRODOTTI[S.prod].polvere?M.pol:k==='mf50'&&!S.o.speedy?1800:k==='mf52'&&!S.o.speedy?3000:k==='mf52v'&&S.o.campana<2?600:M.max};
const rulli=S=>S.st.avvolgi!=='mano'&&S.m.avvolgi!=='spw';
const magazzino=S=>S.st.impila!=='mano'&&rulli(S)&&(['prc','psm'].includes(S.m.impila)||!!S.o.mag);
const forme=k=>(COMANDI[k].find(c=>c[0]==='sacco')||['','',[]])[2].map(x=>x[0]);
const misureDi=S=>{const m=misure(S),c=x=>(Math.round(x*200)/2).toLocaleString('it-IT');return `${S.lar?S.lar.toLocaleString('it-IT'):c(m.larg)} × ${S.lun?S.lun.toLocaleString('it-IT'):c(m.lung)} × ${c(m.alt)} cm`};
const kgn=v=>v<1?`${v*1000}\u00a0g`:`${v}\u00a0kg`;
// perché una macchina non va: '' = va bene
function no(S,k){
  const M=MACCHINE[k],P=PRODOTTI[S.prod],m=misure(S);
  if(M.f==='riempi'){if(!P.m.includes(k))return `Non indicata per ${P.di}`;if(S.kg<M.kg[0]||S.kg>M.kg[1])return M.kg[0]===M.kg[1]?'Solo per piccoli pezzi':`Fa sacchi da ${kgn(M.kg[0])} a ${kgn(M.kg[1])}`;if(m.litri>M.litri)return `Il sacco è troppo grande: arriva a circa ${M.litri.toLocaleString('it-IT')} litri`;const x=fuoriFormato(S,k);if(x)return x}
  if(M.f==='raggruppa'){if(k==='bundlev'&&!forme(S.m.riempi).includes('quadro')&&S.st.riempi==='nuova')return 'Serve un sacchetto a fondo quadro';if(!pezziOk(S,k).length)return 'Sacchetto fuori misura'}
  if(M.f==='impila'&&S.kg>=5&&(m.lung<.3||m.larg<.18||m.lung>.9||m.larg>.6))return 'Sacco fuori misura';
  if(M.f==='impila'&&S.o.alto/100>M.alto)return `Arriva a ${M.alto.toLocaleString('it-IT')} m di altezza`;
  if(k==='spw'&&carico(S).peso>1500)return 'Il pallet supera 1.500 kg';
  return ''}
const chiesto=(S,k)=>{const f=MACCHINE[k].f,p=collo(S).per;return f==='riempi'?S.q:f==='avvolgi'?S.q/p/carico(S).tot:S.q/p};
const regge=(S,k)=>MACCHINE[k].min||maxDi(S,k); // per gli avvolgipallet vale il minimo dichiarato
const lenta=(S,k)=>chiesto(S,k)>regge(S,k)+1e-9;
const uso=(S,k)=>chiesto(S,k)/regge(S,k);
const pesiOk=prod=>PESI.filter(kg=>{const S={...nuovo(),prod,kg};return DI('riempi').some(k=>!no(S,k))&&(kg<5?DI('raggruppa').some(k=>!no(S,k)):!no(S,'smart'))});
// misure date dal cliente: '' = vanno bene, altrimenti il motivo
function provaMisure(S,lar,lun,spe=0){
  const T=copia(S),s=`${kgn(S.kg)} di ${PRODOTTI[S.prod].di}`;if(!(lar>=5&&lun>=5&&lar<=120&&lun<=150&&spe>=0))return 'Scrivi le misure in centimetri, per esempio 32, 47 e 12.';
  T.lar=lar;T.lun=lun;T.spe=0;const m=misure(T);if(m.alt>m.larg)return `Troppo piccolo per ${s}.`;if(m.alt<m.larg*.08)return `Troppo grande per ${s}.`;
  if(spe){const x=spe/100/m.alt;if(x<.6||x>1.7)return `Spessore da controllare: per ${s} ci aspettiamo circa ${Math.round(m.alt*100)} cm.`;T.spe=spe}
  return DI('riempi').some(k=>!no(T,k))&&(T.kg<5?DI('raggruppa').some(k=>!no(T,k)):DI('impila').some(k=>!no(T,k)))?'':'Nessuna macchina del catalogo fa questa misura di serie: la studiamo insieme.'}
// altezza massima del pallet pieno, in cm: '' = va bene
const ALTO=Math.max(...DI('impila').map(k=>MACCHINE[k].alto))*100;
function provaAlto(S,cm){const min=Math.ceil(PALLET[S.o.epal].h/10+collo(S).alt*100);return cm>=min&&cm<=ALTO?'':cm>ALTO?`I nostri pallettizzatori arrivano a ${ALTO} cm. Più alto lo studiamo insieme.`:`Scrivi un’altezza da ${min} a ${ALTO} cm.`}
function consiglia(S,f){
  const P=PRODOTTI[S.prod],quadro=['quadro','doppio'].includes(S.o.sacco),c=f==='riempi'?(S.q<=200?['dr',...P.m]:P.m):f==='raggruppa'?(P.fard?[...(quadro?['bundlev','bundleh']:['bundleh','bundlev']),'cube','wrap']:['cube','wrap','bundleh','bundlev']):f==='impila'?['smart','pro','irb','prc','psm']:S.q/collo(S).per*collo(S).kg<=4000?['spw','wrap35','wrap60']:['wrap35','wrap60'];
  const ok=c.filter(k=>!no(S,k)),va=ok.filter(k=>!lenta(S,k));return(f==='riempi'&&va.find(k=>forme(k).includes(S.o.sacco)))||va[0]||ok.sort((a,b)=>regge(S,b)-regge(S,a))[0]||DI(f)[0]}
const componi=S=>{for(let i=0;i<2;i++)for(const f of fasi(S)){S.m[f]=consiglia(S,f);sistema(S)}return S}; // due giri: il pallet dipende dal pallettizzatore
// dopo un cambio di prodotto, di peso o di macchina restano solo scelte che stanno insieme
function sistema(S){
  const ok=pesiOk(S.prod),P=PRODOTTI[S.prod];if(!ok.includes(S.kg)){S.kg=ok.reduce((a,b)=>Math.abs(b-S.kg)<Math.abs(a-S.kg)?b:a);S.lar=S.lun=S.spe=0}
  if(S.o.alto&&provaAlto(S,S.o.alto))S.o.alto=0;
  for(const f of fasi(S))if(no(S,S.m[f]))S.m[f]=consiglia(S,f);
  const fo=forme(S.m.riempi);if(S.st.riempi==='nuova'&&!fo.includes(S.o.sacco))S.o.sacco=fo[0];
  if(P.polvere){S.o.netto=0;S.o.dosa='coclea'}else if(S.o.dosa==='coclea')S.o.dosa=S.kg<5?'multi':'netto';
  if(S.kg<5){const n=pezziOk(S,S.m.raggruppa);if(n.length&&!n.includes(S.o.pezzi))S.o.pezzi=n.reduce((a,b)=>Math.abs(b*S.kg-10)<Math.abs(a*S.kg-10)?b:a)}
  return squadra(S)}
// tieni = la quantità l'ha detta il cliente: cambiando peso resta la sua
const pesa=(S,kg,tieni)=>{const era=S.kg<5;S.kg=kg;S.lar=S.lun=S.spe=0;S.o.strati=0;if(era!==kg<5){S.o.dosa=kg<5?'multi':'netto';if(!tieni){S.q=kg<5?1000:400;S.fa=0}}return S};
function prodotto(S,k,tieni){pesa(S,PRODOTTI[k].kg,tieni);S.prod=k;S.col=PRODOTTI[k].col;S.o.netto=PRODOTTI[k].polvere?0:1;S.o.dosa=S.kg<5?'multi':'netto';if(['sbs2000','sbs1200','mf52v'].includes(PRODOTTI[k].m[0]))S.o.sacco=PRODOTTI[k].m[0]==='mf52v'?'quadro':'doppio';return sistema(S)}
const corsa=S=>S.kg<5?6000:2000; // fin dove arriva il cursore: a mano si può scrivere di più
const ritmoOk=q=>Math.max(1,Math.min(99999,Math.round(q*100)/100)); // i centesimi servono a ritrovare il totale al giorno scritto dal cliente
// oltre questo ritmo una macchina sola non basta: conta anche l’avvolgipallet, che con i pallet leggeri è il primo a fermarsi
const tetto=S=>{const m=(f,x)=>Math.max(0,...DI(f).filter(k=>!no(S,k)).map(k=>maxDi(S,k)))*x,p=collo(S).per;return Math.min(m('riempi',1),S.kg<5?m('raggruppa',p):1e9,Math.max(...DI('impila').map(k=>MACCHINE[k].max))*p,Math.max(...DI('avvolgi').map(k=>regge(S,k)))*carico(S).tot*p)};
// quello che non va adesso, una riga per macchina
function avvisi(S){
  const a=fasi(S).filter(f=>S.st[f]==='nuova'&&lenta(S,S.m[f])).map(f=>{const c=consiglia(S,f);return{tipo:'coda',f,da:S.m[f],a:lenta(S,c)?null:c}});
  if(S.st.impila==='mano')a.push({tipo:'mano',t:S.q*S.kg/1000});const u=pianta(S).urti;if(u.length)a.push({tipo:'urto',f:u[0]});return a}
const numeri=S=>{const c=carico(S),p=c.per;return{t:S.q*S.kg/1000,colli:S.q/p,pallet:S.q/p/c.tot,perPallet:c.tot}};
// quello che esce davvero: chi lavora a mano va al ritmo di oggi, detto dal cliente
const ritmo=S=>Math.min(S.q,...(S.fa&&fasi(S).some(f=>S.st[f]==='mano')?[S.fa]:[]),...fasi(S).filter(f=>S.st[f]==='nuova').map(f=>regge(S,S.m[f])*(f==='avvolgi'?carico(S).tot:1)*(f==='riempi'?1:collo(S).per)));
// come si lavora oggi: le stesse quantità, senza le macchine nuove
// finché il cliente non dice quante sono, le persone stimate sono 3 o 4 in tutto (il caso più comune): una per lavoro, due a impilare sopra le 20 tonnellate al giorno
const A_TESTA=20;
function squadra(S){if(S.ipotesi.includes('persone'))S.gente.impila=fasi(S).length<4&&numeri({...S,q:S.fa||S.q}).t*S.ore>A_TESTA+1e-9?2:1;return S}
const comeOggi=S=>squadra({...S,q:S.fa||S.q,st:{...S.oggi},gente:{...S.gente}});
// sul sacco ci stanno 20 lettere: si toglie qualche parola in fondo, il nome intero resta nella richiesta
const marchio=S=>{let t=S.nome.trim();while(t.length>20&&t.includes(' '))t=t.replace(/\s+\S*$/,'');return t.slice(0,20)};
// il lavoro che resta alle persone in una giornata. Ore e persone le dice il cliente, il resto viene da sacchi e pallet.
// Con la Serie DR un operatore mette ancora i sacchi: conta come lavoro a mano, ma non come lavoro da togliere
function fatica(S){
  const q=ritmo(S),n=numeri({...S,q}),h=S.ore,m=fasi(S).filter(f=>S.st[f]==='mano'),si=f=>m.includes(f),pers=m.reduce((s,f)=>s+S.gente[f],0)+(S.st.riempi==='nuova'&&S.m.riempi==='dr'?1:0);
  return{lavori:m,persone:pers,ore:pers*h,t:si('impila')?n.t*h:0,sacchi:si('riempi')?q*h:0,pezzi:si('raggruppa')?q*h:0,giri:si('avvolgi')?Math.round(n.pallet*h)*S.o.giri:0,ogni:3600/q}}
// quanti sacchi all'ora regge la linea prima che si formi una coda
const capienza=S=>Math.min(...fasi(S).filter(f=>S.st[f]==='nuova').map(f=>regge(S,S.m[f])*(f==='riempi'?1:collo(S).per)*(f==='avvolgi'?carico(S).tot:1)));
// la prossima macchina da proporre: prima dove si forma la coda, poi il lavoro a mano che pesa di più
function prossima(S,prima){
  const q=avvisi(S).find(a=>a.tipo==='coda'&&a.a);if(q)return{f:q.f,k:q.a,coda:1};
  const F=fasi(S),f=[prima,'impila','riempi','raggruppa','avvolgi'].find(x=>F.includes(x)&&S.st[x]==='mano');if(!f)return null;
  const T=copia(S);T.st[f]='nuova';return{f,k:consiglia(T,f)}}
// tutte le macchine sotto ritmo cambiate insieme con quelle che reggono di più. T = la linea che ne esce
function adegua(S){const T=copia(S),m={};for(let i=0;i<3;i++)for(const f of fasi(T))if(T.st[f]==='nuova'&&lenta(T,T.m[f])){const k=consiglia(T,f);if(k!==T.m[f]){T.m[f]=m[f]=k;sistema(T)}}return{l:Object.entries(m).filter(([f,k])=>k!==S.m[f]),T,basta:!avvisi(T).some(a=>a.tipo==='coda')}}
// quello che resta alle persone anche con una macchina per ogni lavoro
const resta=S=>[S.st.riempi==='nuova'&&S.m.riempi==='dr'&&'un operatore mette i sacchi',S.st.avvolgi==='nuova'&&S.m.avvolgi==='spw'&&'un operatore aggancia e taglia il film'].filter(Boolean);
const cosa=(S,f)=>f==='avvolgi'?'pallet':f==='riempi'||S.kg>=5?'sacchi':colloDi(S);
// le macchine per un lavoro, quando nemmeno la più veloce del catalogo regge questo ritmo
const suMisura=S=>fasi(S).filter(f=>S.st[f]==='nuova'&&lenta(S,consiglia(S,f)));
// shortcut: sopra il 90% della velocità di catalogo si dice che il margine è poco; soglia nostra, da confermare con MF TECNO
const POCO=.9;
// perché proprio questa macchina, con i numeri del cliente
function perche(S,f,k=S.m[f]){
  const T={...S,m:{...S.m,[f]:k}},c=consiglia(T,f),q=it(Math.ceil(chiesto(T,k)-1e-9)),r=it(regge(T,k)),u=cosa(T,f),pd=doppia(T,k)?'con la presa doppia ':'',ca=pd&&'circa ';
  return lenta(T,k)?`${pd?'Con la presa doppia ne regge circa':'Ne regge'} ${r} all’ora, a te ne servono ${q}.`:k!==c&&regge(T,k)>regge(T,c)?`Hai margine: ${pd}regge ${ca}${r} ${u} all’ora, a te ne servono ${q}.`:`Ti servono ${q} ${u} all’ora: ${pd}ne regge ${ca}${r}.${f!=='avvolgi'&&uso(T,k)>POCO?' È al limite: il margine lo verifichiamo con te.':''}`}
// tre linee con un motivo, al posto di tutte le combinazioni
function varianti(S){
  const nuove=fasi(S).filter(f=>S.st[f]==='nuova'),v=[],firma=T=>nuove.map(f=>T.m[f]).join(),prova=q=>{const T=copia(S);T.q=q;componi(T);T.q=S.q;return T},ok=T=>nuove.every(f=>!no(T,T.m[f])&&!lenta(T,T.m[f])),metti=(k,nome,T)=>{if(ok(T)&&!v.some(x=>x.firma===firma(T)))v.push({k,nome,firma:firma(T),m:T.m,capienza:capienza(T),lati:pianta(T).lati})};
  if(!nuove.length)return v;metti('oggi','Giusta per il tuo ritmo',prova(S.q));const G=prova(Math.min(corsa(S),tetto(S),Math.ceil(S.q*1.5/50)*50));if(!v.length||capienza(G)>v[0].capienza)metti('cresce',capienza(G)>=S.fa?'Pronta a crescere':'Più veloce',G);
  const T=copia(S);for(const f of nuove){let m=null;for(const k of DI(f)){const X=copia(T);X.m[f]=k;if(no(X,k)||lenta(X,k)||nuove.some(g=>no(X,X.m[g])))continue;const a=pianta(X).mq;if(!m||a<m.a-.01)m={a,k}}if(m)T.m[f]=m.k}
  if(pianta(T).mq<.95*Math.min(...v.map(x=>x.lati[0]*x.lati[1]),1e9))metti('spazio','Meno spazio',T);return v}
// tutte le linee che reggono questo sacco e questo ritmo
function combinazioni(S){
  let r=[{...S.m}];for(const f of fasi(S)){if(S.st[f]!=='nuova')continue;const n=[];for(const m of r)for(const k of DI(f)){const T={...S,m:{...m,[f]:k}};if(!no(T,k)&&!lenta(T,k))n.push(T.m)}r=n}
  return r}
// la linea che nasce da una macchina scelta nell'elenco
function intorno(S,k){const col=S.col;S=attorno(S,k);S.col=col;if(MACCHINE[k].f==='riempi')S.o.sacco=forme(k)[0];return S}
function attorno(S,k){
  const f=MACCHINE[k].f;for(const p of Object.keys(PRODOTTI).sort((a,b)=>PRODOTTI[b].m.includes(k)*(9-PRODOTTI[b].m.indexOf(k))-PRODOTTI[a].m.includes(k)*(9-PRODOTTI[a].m.indexOf(k)))){
    if(f==='raggruppa'&&PRODOTTI[p].kg>=5)continue;prodotto(S,p);if(k==='bundlev')S.o.sacco='quadro';
    for(const kg of f==='riempi'?[S.kg,...pesiOk(p)]:[S.kg]){pesa(S,kg);if(k==='bundlev')S.m.riempi='mf50';if(no(S,k))continue;const q=corsa(S),pr=collo(S).per;S.q=Math.max(50,Math.min(q,Math.round((f==='riempi'?maxDi(S,k):f==='avvolgi'?regge(S,k)*carico(S).tot*pr:maxDi(S,k)*pr)*.7/50)*50));
      S.m[f]=k;for(let i=0;i<2;i++)for(const x of fasi(S))if(x!==f){S.m[x]=x==='riempi'&&k==='bundlev'?'mf50':consiglia(S,x);sistema(S)}while(avvisi(S).some(a=>a.tipo==='coda')&&S.q>50){S.q-=50;for(const x of fasi(S))if(x!==f&&lenta(S,S.m[x]))S.m[x]=consiglia(S,x);sistema(S)}if(S.m[f]===k)return S}}
  return S}

// ---------- pianta ----------
// macchine che portano il sacco in piedi da una stazione all'altra: [inizio, altezza, mezza profondità, riempimento, passo, stazioni, soppalco [x0,x1,quota], prima del telaio, piano]
const PASSO={
  pouch1000:{x0:-2,h:2.1,w:.85,xf:-1.1,p:.38,n:5,s:[-2,0,2.2],prima:0,y:.78},pouch3000:{x0:-4.4,h:1.95,w:.75,xf:-2,p:.4,n:11,s:[-3,-.8,2.9],prima:1.5,y:.78},flexi:{x0:-6.4,h:1.95,w:.75,xf:-1.9,p:.4,n:11,s:[-2.9,-.7,2.9],prima:1.7,y:.78},
  sbs2000:{x0:-4.4,h:2.15,w:.75,xf:-3.2,p:.4,n:10,s:null,prima:.3,y:.78},sbs1200:{x0:-5.4,h:2.05,w:.8,xf:-3.7,p:.55,n:9,s:[-4.8,-2.5,2.9],prima:.7,y:.62},
  iaba600:{x0:-4.8,h:2.5,w:.95,xf:-2.9,p:.95,n:5,s:[-4.1,-1.8,3.3],prima:0,y:.5},iaba800:{x0:-6.3,h:2.35,w:.95,xf:-3.7,p:.95,n:6,s:[-4.9,-2.5,3.3],prima:0,y:.5},iaba1000:{x0:-5.36,h:2.5,w:.895,xf:-3.15,p:.95,n:4,s:[-3.877,-.584,3.589],prima:0,y:.85,z0:-4.05,z1:1.7},iaba1000l:{x0:-7.46,h:2.5,w:.895,xf:-3.15,p:.95,n:4,s:[-3.877,-.584,3.589],prima:0,y:.85,z0:-1.75,z1:1.75},uni1200:{x0:-6.4,h:2.3,w:1.1,xf:-3.7,p:.95,n:6,s:[-4.9,-2.5,3.4],prima:0,y:.5},iaba600d:{x0:-6.8,h:2.5,w:1.05,xf:-3.4,p:.95,n:7,s:[-5.5,-2.3,3.4],prima:0,y:.5,due:1}};
// ogni macchina nel suo riferimento: x lungo il flusso, z verso chi guarda. box [x0,x1,z0,z1]; ini = dove entra il nastro, esce = da dove esce; h = altezza
// fino a tre macchine tra cui scegliere: la consigliata, e le altre solo se fanno davvero meglio
function proposte(S,f){
  const c=consiglia(S,f),va=DI(f).filter(k=>!no(S,k)),con=k=>{const T=copia(S);T.st[f]='nuova';T.m[f]=k;return sistema(T)},l=[[c,'Consigliata']];
  const terra=k=>pianta(con(k)).mq,ritmo=k=>regge(con(k),k),buone=va.filter(k=>!lenta(con(k),k)),meglio=(l,v)=>l.reduce((a,b)=>v(b)>v(a)?b:a,c);
  const v=meglio(va,ritmo);if(ritmo(v)>ritmo(c))l.push([v,'Più veloce']);
  const p=meglio(buone,k=>-terra(k));if(terra(p)<terra(c)*.95&&p!==v)l.push([p,'Più compatta']);
  return l}
const MIE={};   // MIE[macchina]={posa(S,q),vista(S),ciclo}: i modelli in nuove/ correggono qui ingombro, punto di vista e primo piano
function posa(S,f){const m=S.st[f]!=='mano'&&MIE[S.m[f]],q=posa0(S,f);return m&&m.posa?m.posa(S,q):q}
function posa0(S,f){
  const k=S.st[f]==='mano'?'mano':S.m[f],R=rulli(S),mag=magazzino(S),P2=PALLET[S.o.epal].P/1000-.8,A=PASSO[k==='iaba1000'&&S.o.pianta==='linea'?'iaba1000l':k];
  if(f==='riempi'){
    if(A){const so=A.s?1.55:0;return{h:A.s?A.s[2]+2.1:3.9,box:[A.x0-A.prima-.1,.95,A.z0||-Math.max(A.w+.75,so),A.z1||Math.max(A.w+.55,A.s?1.35:0)],esce:[[-.3,A.y,0],[.95,.8,0]]}}
    return{mano:{h:2.6,box:[-1,1,-1,1.5],esce:[[.2,.8,0],[1,.8,0]]},dr:{h:4,box:[-1.1,2.7,-1.1,1.5],esce:[[0,.4,0],[2,.4,0],[2.7,.62,0]]},
      mf50:{h:4.7,box:[-1.4,1.25,-1.85,1.3],esce:[[.15,.42,0],[1.25,.8,0]]},mf52:{h:5,box:[-1.45,1.3,-1.95,1.4],esce:[[.2,.42,0],[1.3,.8,0]]},mf52v:{h:5,box:[-1.45,3.1,-1.95,1.4],esce:[[.2,.42,0],[1.2,.8,0],[3.1,.8,0]]},
      mf54:{h:5.2,box:[-1.5,1.35,-2.05,1.45],esce:[[.2,.42,0],[1.35,.8,0]]},mf58:{h:5.6,box:[-1.7,1.55,-2.2,1.45],esce:[[.25,.42,0],[1.55,.8,0]]},mf60:{h:6,box:[-1.85,1.65,-2.3,1.55],esce:[[.3,.42,0],[1.65,.8,0]]},mf60v:{h:6,box:[-1.85,4.2,-2.3,1.55],esce:[[.3,.42,0],[1.65,.8,0],[4.2,.8,0]]},
      tube:{h:6,box:[-4.2,1.5,-2,1.2],esce:[[0,.62,0],[1.5,.92,0]]},flow:{h:2.1,box:[-3.7,1.3,-1,.85],esce:[[.35,.86,0],[1.3,.86,0]]}}[k]}
  if(f==='raggruppa')return{mano:{h:2,box:[-1.4,1.4,-.8,1.5],ini:[[-1.4,.85,0],[-.6,.85,0]],esce:[[.45,.85,0],[1.4,.85,0]]},
    bundleh:{h:2.3,box:[-3.3,2.3,-1.05,1.05],ini:[[-3.3,.85,0],[-1.9,.85,0]],esce:[[-1.65,.85,0],[2.3,.85,0]]},bundlev:{h:2.4,box:[-3.8,2.3,-1.05,1.05],ini:[[-3.8,.85,0],[-2.1,.85,0]],esce:[[-1.75,.85,0],[2.3,.85,0]]},
    cube:{h:3.3,box:[-3,2.6,-1.8,1.4],ini:[[-3,.85,0],[-1.45,.85,0]],esce:[[-.35,.72,0],[2.6,.8,0]]},wrap:{h:2.6,box:[-2.7,2.3,-2.2,1.2],ini:[[-2.7,.85,0],[-1,.85,0]],esce:[[-.6,.85,0],[2.3,.85,0]]}}[k];
  if(f==='impila'){
    if(k==='mano')return{h:2,box:[-2.3,1.2,-1.3,1.4],ini:[[-1.7,.8,0]],pal:[[.2,0]]};
    if(k==='smart'||k==='pro'){const xc=R?1.27:.86+(.8+P2)/2,h=R?1.05:.807,a=k==='pro'?R?-2.75:-1.225:-2.588;return{h:3.3,xc,box:[a-xc,2.58-xc,-1.35,mag?k==='pro'&&!S.o.falda?3.55:5.05:1.55],ini:[[a-xc,h,0],[-.028-xc,h,0]],pal:[[0,R?.612:.557]]}}
    if(k==='p700'){const h=R?1.3:.88;return{h:4,box:[mag?-3.6:-1.15,1.15,S.o.twin?-2.85:-.95,2.85],ini:[[-1.15,h,0],[-.05,h,0]],pal:S.o.twin?[[0,1.85],[0,-1.85]]:[[0,1.85]]}}
    if(k==='irb'){const h=R?1:.8;return{h:3.5,box:[mag?-3.95:-2.1,1.7,-1.3,2.6],ini:[[-2.1,h,0],[-.98,h,0]],pal:[[0,1.62]]}}
    if(k==='prc')return{h:4.7,box:[-6.3,5.2,-1.35,3.1],ini:[[-6.3,.85,0],[-2,2.72,0],[-1.05,2.72,0]],pal:[[0,2.1]]};
    return{h:4.4,box:[-5.6,2.1,-1.4,3.4],ini:[[-5.6,.85,0],[-3.7,1.55,0],[-1.05,1.55,0]],pal:[[0,2.45]]}}
  return{mano:{h:2,box:[-1.6,1.6,-1.6,1.6]},spw:{h:2.5,box:[-1,1,-1.85,S.o.rampa?1.9:1]},wrap35:{h:3.75,box:[-3.23,3.2,-2.45,.95]},wrap60:{h:5.1,box:[-2.4,2.4,-2.9,2.9]}}[k]}
const giri={0:[1,0],90:[0,1],180:[-1,0],270:[0,-1]},gr=a=>((a%360)+360)%360;
const nel=(p,x,z)=>{const [c,s]=giri[p[2]];return[p[0]+x*c-z*s,p[1]+x*s+z*c]}; // dal riferimento della macchina al pavimento
const dal=(p,x,z)=>{const [c,s]=giri[p[2]],a=x-p[0],b=z-p[1];return[a*c+b*s,b*c-a*s]};
const area=(p,b)=>{const q=[nel(p,b[0],b[2]),nel(p,b[1],b[3])];return[Math.min(q[0][0],q[1][0]),Math.min(q[0][1],q[1][1]),Math.max(q[0][0],q[1][0]),Math.max(q[0][1],q[1][1])]};
const tocca=(a,b,d=0)=>a[0]<b[2]+d&&b[0]<a[2]+d&&a[1]<b[3]+d&&b[1]<a[3]+d;
// segue i pezzi da un punto di partenza [x,z,angolo]; ex = metri aggiunti a ogni tratto dritto fra due curve
function percorso(da,pz,ex,pal,coda){
  let [x,z,a]=da,g=0;const tr=[],pt=[[x,z]],an=[],va=(t,l,auto)=>{tr.push({t,x,z,a,l,auto});for(let s=.25;s<l+.24;s+=.25){const u=Math.min(s,l);pt.push(nel([x,z,a],u,0))}[x,z]=nel([x,z,a],l,0)};
  for(const c of pz){if(c==='s'||c==='d'){if(ex[g])va('n',ex[g],1);g++;const v=c==='d'?1:-1;tr.push({t:c,x,z,a,l:pal?1.5:RC*Math.PI/2});
      if(pal){const o=nel([x,z,a],.75,0);an.push(o);pt.push(o);a=gr(a+90*v);[x,z]=nel([...o,a],.75,0)}else{for(let i=1;i<=6;i++){const f=i/6*Math.PI/2;pt.push(nel([x,z,a],RC*Math.sin(f),v*RC*(1-Math.cos(f))))}[x,z]=nel([x,z,a],RC,v*RC);a=gr(a+90*v)}pt.push([x,z])}
    else va(c,pal?1.5:TRATTI[c][1])}
  if(coda+(ex[g]||0)>.01)va('n',coda+(ex[g]||0),1);return{tr,pt,an,fine:[x,z,a]}}
const quoto={};
function pianta(S){
  const key=JSON.stringify([S.st,S.m,S.tr,S.kg<5,S.o.epal,S.o.twin,S.o.mag,S.o.falda,S.o.rampa,S.o.top,S.o.pianta,S.o.piantac,S.o.sup1,S.o.sup2]);if(quoto[key])return quoto[key];
  const F=fasi(S),g={};for(const f of F)g[f]=posa(S,f);const R=rulli(S),posti={riempi:[0,0,0]},link={},urti=[],mac=[{f:'riempi',p:posti.riempi,b:g.riempi.box}],vecchi=[];
  F.slice(1).forEach((f,i)=>{
    const pr=F[i],pal=f==='avvolgi',G=g[f],b=G.box,Pp=posti[pr],e=pal?[Math.max(g.impila.box[1],S.o.twin&&S.m.impila==='p700'&&S.st.impila!=='mano'?2:0),0,g.impila.pal[0][1]]:g[pr].esce[g[pr].esce.length-1];
    const y0=e[1],y1=pal?0:G.ini[0][1],in0=pal?b[0]:G.ini[0][0],pz=S.tr[f],n=pz.replace(/[^sd]/g,'').length+1,dritti=pz.split('n').length-1;
    const da=[...nel(Pp,e[0],e[2]),Pp[2]],coda=pal?(R?.3:1.7):Math.max(.5,Math.abs(y1-y0)/.38-dritti),raggio=pal?.75:.4;
    const prova=ex=>{const c=percorso(da,pz,ex,pal,coda),[x,z,a]=c.fine,q=nel([0,0,a],in0,0),P=[x-q[0],z-q[1],a],A=area(P,b);
      if(mac.some(m=>tocca(A,area(m.p,m.b),m.f===pr?.3:.5)))return[c,P,0];if(vecchi.some(([u,w,r])=>tocca(A,[u-r,w-r,u+r,w+r])))return[c,P,0];
      if(R||!pal)for(const [u,w] of c.pt){for(const m of mac){const [lx,lz]=dal(m.p,u,w);if(m.f===pr&&lx>=e[0]-.01&&Math.abs(lz-e[2])<.12)continue;if(lx>m.b[0]-raggio&&lx<m.b[1]+raggio&&lz>m.b[2]-raggio&&lz<m.b[3]+raggio)return[c,P,0]}
        const [lx,lz]=dal(P,u,w);if(!(Math.abs(lz)<.12&&lx<=in0+.01)&&lx>b[0]-raggio&&lx<b[1]+raggio&&lz>b[2]-raggio&&lz<b[3]+raggio)return[c,P,0];if(vecchi.some(([p,q,r])=>Math.hypot(p-u,q-w)<r+raggio-.05))return[c,P,0]}
      if(new Set(c.pt.map((p,i)=>i).filter(i=>c.pt.some((q,j)=>i-j>7&&Math.hypot(q[0]-c.pt[i][0],q[1]-c.pt[i][1])<2*raggio-.05))).size)return[c,P,0];
      return[c,P,1]};
    let r=null;for(let t=0;t<=22&&!r;t++){const m=t*.5,di=[];for(let j=n-1;j>=0;j--){const ex=Array(n).fill(0);ex[j]=m;di.push(ex);if(!t)break;for(let k=j-1;k>=0;k--){const e2=Array(n).fill(0);e2[j]=e2[k]=m/2;di.push(e2)}}for(const ex of di){const v=prova(ex);if(v[2]){r=v;break}}}
    if(!r){r=prova(Array(n).fill(0));urti.push(f)}
    const [c,P]=r,ln=c.tr.reduce((s,t)=>s+(t.t==='n'?t.l:0),0);let y=y0;for(const t of c.tr){t.y0=y;if(!pal&&t.t==='n')y+=(y1-y0)*t.l/ln;t.y1=y}
    posti[f]=P;link[f]={...c,pal,sup:f==='raggruppa'?S.o.sup1:S.o.sup2};mac.push({f,p:P,b});vecchi.push(...c.pt.map(([x,z])=>[x,z,raggio]))});
  // i sacchi seguono: uscita della macchina, pezzi, ingresso della successiva
  const alza=(p,h)=>[p[0],h,p[1]],flussi=[];
  F.slice(1).forEach((f,i)=>{if(f==='avvolgi')return;const pr=F[i],p=g[pr].esce.map(([x,h,z])=>alza(nel(posti[pr],x,z),h)),u=[];for(const t of link[f].tr){const v=t.t==='d'?1:-1;if(t.t==='s'||t.t==='d')for(let k=1;k<=8;k++){const q=k/8*Math.PI/2;u.push(alza(nel([t.x,t.z,t.a],RC*Math.sin(q),v*RC*(1-Math.cos(q))),t.y0))}else u.push(alza(nel([t.x,t.z,t.a],t.l,0),t.y1))}
    const e=g[f].ini.map(([x,h,z])=>alza(nel(posti[f],x,z),h));flussi.push({da:pr,a:f,esce:p,entra:e,punti:[...p,...u,...e.slice(1)]})});
  const I=posti.impila,W=posti.avvolgi,pal=g.impila.pal[0],fine=nel(W,g.avvolgi.box[1]+1.9,0),vie=[[nel(I,...pal),...link.avvolgi.an,[W[0],W[1]],fine]];
  if(R&&g.impila.pal[1]){const q=g.impila.pal[1];vie.push([nel(I,...q),nel(I,2,q[1]),nel(I,2,pal[1]),...vie[0].slice(1)])} // Twin: la seconda corsia rientra nella prima
  const aree=Object.fromEntries(F.map(f=>[f,area(posti[f],g[f].box)])),b=[1e9,1e9,-1e9,-1e9],metti=([x0,z0,x1,z1])=>{b[0]=Math.min(b[0],x0);b[1]=Math.min(b[1],z0);b[2]=Math.max(b[2],x1);b[3]=Math.max(b[3],z1)};
  Object.values(aree).forEach(metti);for(const [x,z,r] of vecchi)metti([x-r,z-r,x+r,z+r]);for(const v of R?vie:[[fine]])for(const [x,z] of v)metti([x-.75,z-.75,x+.75,z+.75]);
  return quoto[key]={g,F,posti,link,flussi,vie,fine,aree,urti,box:b,lati:[b[2]-b[0],b[3]-b[1]],mq:(b[2]-b[0])*(b[3]-b[1])}}
// quali pezzi si possono aggiungere in fondo a un collegamento senza che la linea si scontri con sé stessa
const aggiungi=(S,f)=>(f==='avvolgi'?['n','s','d']:Object.keys(TRATTI)).map(c=>{const T=copia(S);T.tr[f]+=c;return[c,T.tr[f].length<=MAXP&&!pianta(T).urti.length]});

// ---------- testi ----------
const it=(v,d=0)=>v.toLocaleString('it-IT',{maximumFractionDigits:d,useGrouping:'always'});
const FARE={riempi:'Riempie i sacchi',raggruppa:'Raggruppa i sacchetti',impila:'Impila sul pallet',avvolgi:'Avvolge il pallet'},STATI={nuova:'Nuova',ho:'Ce l’ho già',mano:'A mano'};
const MANO={riempi:'riempire i sacchi',raggruppa:'raggruppare i sacchetti',impila:'impilare',avvolgi:'avvolgere i pallet'};
const nomeDi=(S,f)=>S.st[f]==='nuova'?MACCHINE[S.m[f]].nome+(S.m[f]==='p700'&&S.o.twin?' TWIN':doppia(S,S.m[f])?' con presa doppia':''):S.st[f]==='ho'?{riempi:'La tua insaccatrice',raggruppa:'La tua confezionatrice',impila:'Il tuo pallettizzatore',avvolgi:'Il tuo avvolgipallet'}[f]:'A mano';
const vede=(S,k,o)=>(o!=='mag'||rulli(S))&&!(PRODOTTI[S.prod].polvere&&(o==='netto'||o==='dosa'));
const comandi=(S,k)=>COMANDI[k].filter(([o,,v])=>vede(S,k,o)&&v.length>1).map(([o,t,v])=>[o,t,o==='dosa'?v.filter(x=>x[0]!=='coclea'):o==='pezzi'?v.filter(x=>pezziOk(S,k).includes(x[0])):v]);
const scelte=(S,k)=>comandi(S,k).map(([o,t,v])=>[t,o,(v.find(x=>x[0]===S.o[o])||v[0])[1]]).filter(x=>x[1]!=='aperta');
const colloDi=S=>({sacco:'sacchi',fardello:'fardelli',scatola:'scatole',vassoio:'vassoi'})[collo(S).tipo];
const pezzi=(S,f)=>{const pal=f==='avvolgi',t=S.tr[f],n=t.split('n').length-1,sup=pianta(S).link[f]?.sup,r=[];if(pal&&!rulli(S))return'Li sposta il muletto';for(const c of t)if(c!=='n')r.push(pal?c==='s'?'tavola girevole a sinistra':'tavola girevole a destra':TRATTI[c][0].toLowerCase());return[pal||sup==='rulli'?'Rulliera':'Nastro',...r].join(', ')};
function riepilogo(S){
  const n=numeri(S),c=carico(S),P=PRODOTTI[S.prod],p=pianta(S),r=[['Prodotto',P.nome],['Sacco',`${kgn(S.kg)}, ${{cuscino:'a cuscino',soffietti:'a soffietto',quattro:'a quattro saldature',quadro:'a fondo quadro',doppio:'a doppio fondo quadro',doypack:'Doypack',totani:'Totani'}[S.o.sacco]}`],['Sacco pieno',misureDi(S)+(S.lar?'':' (stima)')],['Quantità',`${it(S.q)} sacchi all’ora (${it(n.t,1)} t)${S.fa&&Math.abs(S.q-S.fa)>.5?`, oggi ${it(S.fa)}`:''}`]];
  p.F.forEach((f,i)=>{if(i)r.push(['Collegamento '+i,pezzi(S,f)]);r.push([FARE[f],nomeDi(S,f)+(S.st[f]==='nuova'?scelte(S,S.m[f]).filter(x=>x[2]!=='No'&&!['sacco','twin','epal'].includes(x[1])).map(x=>`, ${(x[2]==='Sì'?x[0]:x[1]==='netto'?x[2]:x[0]+' '+x[2]).toLowerCase()}`).join(''):'')])});
  if(c.per>1)r.push(['Confezione',`${c.per} sacchetti, ${it(c.lung*100)} × ${it(c.larg*100)} × ${it(c.alt*100)} cm`]);
  r.push(['Pallet',`${PALL[2].find(x=>x[0]===S.o.epal)[1]}: ${c.tot} ${colloDi(S)}, ${c.strati} strati, ${it(c.peso)} kg, alto ${it(c.alto,2)} m${S.o.alto?` (massimo ${S.o.alto} cm)`:''}, ${c.nome.toLowerCase()}`],['Disposizione',`${{dritta:'dritta',l:'a L',u:'a U',z:'a Z',tua:'su misura'}[S.forma]}, circa ${it(p.lati[0])} × ${it(p.lati[1])} m`]);
  const O=fatica(comeOggi(S)),D=fatica(S);if(O.lavori.length&&!S.ipotesi.includes('persone'))r.push(['Oggi a mano',`${O.lavori.map(f=>MANO[f]).join(', ')} (${O.persone===1?'una persona':O.persone+' persone'}, ${S.ore} ore al giorno${S.fa?`, ${it(S.fa)} sacchi all’ora`:''})`]);if(D.lavori.length&&D.lavori.length<O.lavori.length)r.push(['Resta a mano',D.lavori.map(f=>MANO[f]).join(', ')]);
  if(ritmo(S)<S.q-.5)r.push(['Da risolvere insieme',`Così la linea ne fa ${it(ritmo(S))} all’ora`]);
  if(S.ipotesi.length)r.push(['Da verificare insieme',S.ipotesi.join(', ')]);if(S.note)r.push(['Esigenza particolare',S.note]);return r}

// Link salvato: solo valori ammessi, il resto torna a quello di partenza
const scrivi=S=>new URLSearchParams({p:S.prod,kg:S.kg,d:[S.lar,S.lun,S.spe].join('x'),q:S.q,v:S.via,n:S.nome,c:S.col.slice(1),s:FASI.map(f=>S.st[f]).join('.'),m:FASI.map(f=>S.m[f]).join('.'),f:S.forma,t:TR.map(f=>S.tr[f]).join('.'),o:Object.keys(OPZIONI).filter(k=>S.o[k]!==OPZIONI[k]).map(k=>k+'.'+S.o[k]).join('~'),x:S.note,h:S.ipotesi.join('|'),g:FASI.map(f=>S.oggi[f][0]+S.gente[f]).join('.'),r:S.ore,y:S.fa}).toString();
function leggi(t){
  const p=new URLSearchParams(t),S=nuovo(),uno=(v,a,d)=>a.includes(v)?v:d;if(!p.get('q')||!Object.hasOwn(PRODOTTI,p.get('p'))||!PESI.includes(+p.get('kg')))return null;
  S.prod=p.get('p');S.kg=+p.get('kg');S.q=ritmoOk(+p.get('q')||400);S.via=uno(p.get('v'),['prodotto','esigenza','settore','macchina'],'prodotto');S.nome=(p.get('n')||'').slice(0,60);S.col=/^[0-9a-f]{6}$/i.test(p.get('c')||'')?'#'+p.get('c'):PRODOTTI[S.prod].col;
  let s=(p.get('s')||'').split('.'),m=(p.get('m')||'').split('.');for(const l of[s,m])if(l.length===3)l.splice(1,0,'') // link della versione a tre macchine
  FASI.forEach((f,i)=>{S.st[f]=uno(s[i],Object.keys(STATI),'nuova');S.m[f]=uno(m[i],DI(f),S.m[f])});S.forma=uno(p.get('f'),Object.keys(FORME),'dritta');
  if(S.forma==='tua'){const q=(p.get('t')||'').split('.');TR.forEach((f,i)=>{if(new RegExp(`^[${f==='avvolgi'?'nsd':'nsdpacm'}]{0,${MAXP}}$`).test(q[i]||''))S.tr[f]=q[i]||''})}else disponi(S,S.forma)
  for(const c of (p.get('o')||'').split('~')){const [k,v]=c.split('.');if(k==='strati'||k==='alto')S.o[k]=Math.max(0,Math.min(k==='alto'?ALTO:30,Math.round(+v)||0));else if(Object.hasOwn(VALORI,k)&&k in OPZIONI)S.o[k]=VALORI[k].find(x=>String(x)===v)??OPZIONI[k]}
  const mis=(p.get('d')||'').split('x').map(Number);if(mis.length>1&&mis[0]&&!provaMisure(S,...mis))[S.lar,S.lun,S.spe=0]=mis;S.note=(p.get('x')||'').slice(0,600);S.ipotesi=(p.get('h')||'').split('|').filter(v=>['sacco','quantità','persone'].includes(v));if(!p.get('g')&&!S.ipotesi.includes('persone'))S.ipotesi.push('persone');FASI.forEach((f,i)=>{const g=/^([hm])([1-9])$/.exec((p.get('g')||'').split('.')[i]||'');if(g){S.oggi[f]=g[1]==='h'?'ho':'mano';S.gente[f]=+g[2]}else if(S.st[f]!=='nuova')S.oggi[f]=S.st[f]});S.ore=Math.max(1,Math.min(24,Math.round(+p.get('r'))||8));S.fa=+p.get('y')>0?ritmoOk(+p.get('y')):0;sistema(S);if(pianta(S).urti.length)disponi(S,'dritta');return S}
const REGOLE={MIE,MF,PRODOTTI,MACCHINE,COMANDI,FASI,FAM,fasi,DI,PESI,FARE,FORME,TRATTI,COLL,TR,MAXP,RC,PASSO,STATI,OPZIONI,nuovo,copia,disponi,misure,misureDi,provaMisure,provaAlto,PALLETTI:PALL[2],collo,colloDi,carico,maxDi,doppia,rulli,magazzino,forme,kgn,no,lenta,uso,regge,chiesto,pesiOk,pezziOk,pesa,consiglia,componi,sistema,prodotto,corsa,ritmoOk,tetto,avvisi,ritmo,numeri,combinazioni,intorno,proposte,posa,pianta,aggiungi,pezzi,nel,area,tocca,comandi,nomeDi,riepilogo,comeOggi,squadra,marchio,A_TESTA,fatica,capienza,prossima,adegua,resta,suMisura,perche,varianti,cosa,scrivi,leggi,it};
if(nodo)module.exports=REGOLE;else g.REGOLE=REGOLE;
})(typeof window!=='undefined'?window:globalThis);
