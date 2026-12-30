// Regole di posa: stesse formule verificate della demo in 3D Builds. Misure in mm, x lungo il lato corto del pallet.
(function(g){
const NOMI=['A colonna','Incrociato','Tre più due','A girandola','Tutti girati','A fasce','Sfalsata','Compatta','Più colli'];
// P e Q: lato corto e lato lungo; lim: portata in kg. 1 e 2 da epal-pallets.org; 3 e 5 dalle schede CHEP; 4 è il T11 giapponese, con altezza dal ministero dei trasporti
const PALLET={1:{P:800,Q:1200,h:144,lim:1500},2:{P:1000,Q:1200,h:162,lim:1250},3:{P:1016,Q:1219,h:141,lim:1270},4:{P:1100,Q:1100,h:144,lim:1000},5:{P:1165,Q:1165,h:150,lim:2000}};
const fl=v=>Math.floor(v+1e-9), c100=v=>Math.max(0,Math.min(100,v));
// tipi di strato: 0 file dritte, 1 file girate, 2 tre più due, 3 girandola
function strato(tipo,P,Q,L,W,pari){
  const o=[],m=pari&&tipo>1?-1:1;
  if(tipo<2){
    const a=tipo?L:W,b=tipo?W:L;
    const nx=Math.max(1,Math.min(tipo?2:5,fl((P+5)/a))),ny=Math.max(1,Math.min(tipo?6:3,fl((Q+5)/b)));
    const gx=nx>1?c100((P-nx*a)/(nx-1)):0,gy=ny>1?c100((Q-ny*b)/(ny-1)):0;
    for(let j=0;j<nx*ny;j++)o.push({x:(j%nx-(nx-1)/2)*(a+gx),y:((ny-1)/2-Math.floor(j/nx))*(b+gy),giro:tipo});
  }else if(tipo===2){
    const g=c100(P-L-W),t=L+W+g,g3=c100((Q-3*W)/2),g2=c100(Q-2*L);
    for(let j=0;j<5;j++)o.push(j<3?{x:m*(L/2-t/2),y:(1-j)*(W+g3),giro:1}:{x:m*(t/2-W/2),y:(3.5-j)*(L+g2),giro:0});
  }else{
    const t=L+W+Math.max(0,Math.min(20,P-L-W)),a=t/2-L/2,b=t/2-W/2;
    [[-b,a,0],[a,b,1],[b,-a,0],[-a,-b,1]].forEach(([x,y,giro])=>o.push({x:m*x,y,giro}));
  }
  return o;
}
// fila per fila lungo i lato lungo: ogni fila è dritta (0) o girata (1). modo: 0 distribuita, 1 sfalsata, 2 compatta
function file(tipi,P,Q,L,W,pari,modo=0){
  const prof=t=>t?W:L,lar=t=>t?L:W,n=t=>Math.max(1,fl((P+5)/lar(t))),o=[],tot=tipi.reduce((s,t)=>s+prof(t),0);
  const gy=modo===2||tipi.length<2?0:c100((Q-tot)/(tipi.length-1));
  let y=(tot+gy*(tipi.length-1))/2;
  tipi.forEach((t,r)=>{const k=n(t),libero=Math.max(0,P-k*lar(t)),gx=modo||k<2?0:c100(libero/(k-1)),dx=modo===1?((r+pari)%2?1:-1)*Math.min(100,libero)/2:0;
    for(let j=0;j<k;j++)o.push({x:(j-(k-1)/2)*(lar(t)+gx)+dx,y:y-prof(t)/2,giro:t});
    y-=prof(t)+gy});
  return o;
}
// quante file dritte e quante girate stanno nei lato lungo con più colli, almeno una per tipo
function fasce(P,Q,L,W){
  let m=[0,1,1];const nd=Math.max(1,fl((P+5)/W)),ng=Math.max(1,fl((P+5)/L));
  for(let a=1;a*L+W<=(Q+5);a++)for(let b=1;a*L+b*W<=(Q+5);b++)if(a*nd+b*ng>m[0])m=[a*nd+b*ng,a,b];
  return [...Array(m[1]).fill(0),...Array(m[2]).fill(1)];
}
const sporge=(s,P,Q,L,W)=>Math.max(0,...s.map(q=>Math.max(Math.abs(q.x)+(q.giro?L:W)/2-P/2,Math.abs(q.y)+(q.giro?W:L)/2-Q/2)));
function schema(i,epal,L,W){
  if(i===8){ // tra gli altri schemi, quello con più colli che non sporge; se sporgono tutti, quello che sporge meno
    const t=NOMI.slice(0,8).map((_,k)=>schema(k,epal,L,W)),colli=s=>s.strati[0].length+s.strati[1].length,dentro=t.filter(s=>s.sporge<1);
    const s=dentro.length?dentro.reduce((a,b)=>colli(b)>colli(a)?b:a):t.reduce((a,b)=>b.sporge<a.sporge?b:a);
    return {...s,nome:NOMI[8],come:s.nome};
  }
  const {P,Q}=PALLET[epal],f=fasce(P,Q,L,W),dritte=Array(Math.max(1,fl((Q+5)/L))).fill(0),d=strato(0,P,Q,L,W),r=strato(1,P,Q,L,W),meglio=L<=P+5&&r.length>d.length?r:d;
  const [e,o]=[[meglio,meglio],[d,r],[strato(2,P,Q,L,W),strato(2,P,Q,L,W,1)],[strato(3,P,Q,L,W),strato(3,P,Q,L,W,1)],[r,r],[file(f,P,Q,L,W,0),file([...f].reverse(),P,Q,L,W,1)],[file(dritte,P,Q,L,W,0,1),file(dritte,P,Q,L,W,1,1)],[file(dritte,P,Q,L,W,0,2),file(dritte,P,Q,L,W,1,2)]][i];
  return {nome:NOMI[i],strati:[e,o],sporge:Math.max(sporge(e,P,Q,L,W),sporge(o,P,Q,L,W))};
}
g.SCHEMI={NOMI,PALLET,schema};
})(globalThis);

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
const FAM={v:'Da bobina',a:'Con sacchi già pronti',s:'Semiautomatica',f:'In fardelli',c:'In scatole',p:'Pallettizzatori',w:'Avvolgitori'};
const MACCHINE={
  dr:{f:'riempi',g:'s',nome:'Serie DR',che:'L’operatore mette il sacco, la macchina pesa e chiude.',max:500,pol:200,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Struttura','acciaio inox'],['Potenza','da 2 a 6 kW']]},
  mf50:{f:'riempi',g:'v',nome:'MF 50',che:'Piccola e veloce, per confezioni fino a 1 kg.',max:6300,kg:[.5,1],litri:1.95,dati:[['Confezioni','fino a 1 kg'],['Larghezza','da 8,5 a 18 cm'],['Potenza','16 kW']]},
  mf52:{f:'riempi',g:'v',nome:'MF 52',che:'Fa quasi ogni forma di sacchetto, fino a 5 kg.',max:4800,kg:[.5,5],litri:9,dati:[['Confezioni','fino a 5 kg'],['Sacchetto più grande','33 × 40 cm'],['Potenza','16 kW']]},
  mf52v:{f:'riempi',g:'v',nome:'MF 52 VACUUM',che:'Confezioni sottovuoto, compatte e a lunga durata.',max:1200,kg:[.5,5],litri:5,dati:[['Confezioni','fino a 5 kg'],['Confezione più grande','18,5 × 13,5 × 20 cm'],['Potenza','19 kW']]},
  mf54:{f:'riempi',g:'v',nome:'MF 54',che:'Forma il sacco dalla bobina, lo riempie e lo chiude. Per formati medi.',max:1200,kg:[5,20],litri:30,dati:[['Sacchi','da 5 a 20 kg'],['Sacco più grande','47 × 67,8 cm'],['Potenza','8 kW']]},
  mf58:{f:'riempi',g:'v',nome:'MF 58',che:'Forma, riempie e chiude i sacchi grandi. Il carosello accorcia il cambio di formato.',max:1200,kg:[5,30],litri:60,dati:[['Sacchi','da 5 a 30 kg'],['Sacco più grande','58 × 98 cm'],['Potenza','8 kW']]},
  mf60:{f:'riempi',g:'v',nome:'MF 60',che:'Per i sacchi più grandi e pesanti, anche a fondo quadro.',max:1000,kg:[5,50],litri:80,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','63 × 108 cm'],['Potenza','10 kW']]},
  mf60v:{f:'riempi',g:'v',nome:'MF 60 VACUUM',che:'Sacchi grandi sottovuoto, con la campana fuori dalla macchina.',max:100,kg:[5,50],litri:37,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','39 × 16 × 60 cm'],['Potenza','26 kW']]},
  tube:{f:'riempi',g:'v',nome:'MF TUBE',che:'Parte da una bobina già a tubo. Tre stazioni, anche per le polveri.',max:2000,kg:[10,25],litri:47,dati:[['Sacco','da 32 × 55 a 48 × 90 cm'],['Struttura','acciaio inox'],['Stazioni','tre']]},
  flow:{f:'riempi',g:'v',nome:'Flow Pack',che:'Avvolge nel film i prodotti che arrivano distesi sul nastro.',max:7200,kg:[.5,.5],litri:3,dati:[['Lunghezza','da 5 a 60 cm'],['Velocità','fino a 120 al minuto'],['Potenza','4 kW']]},
  pouch1000:{f:'riempi',g:'a',nome:'POUCH 1000',che:'Buste già pronte, anche con chiusura a zip. Sta in poco spazio.',max:1200,kg:[.5,3],litri:7.6,dati:[['Confezioni','fino a 3 kg'],['Busta più grande','20 × 40 cm'],['Potenza','7,5 kW']]},
  pouch3000:{f:'riempi',g:'a',nome:'POUCH 3000',che:'Buste già pronte, per grandi produzioni di piccoli formati.',max:3000,kg:[.5,5],litri:12.6,dati:[['Confezioni','da 300 g a 5 kg'],['Busta più grande','26 × 55 cm'],['Potenza','25 kW']]},
  flexi:{f:'riempi',g:'a',nome:'POUCH 3000 FLEXI',che:'Una macchina sola per buste già pronte e buste da bobina.',max:2400,kg:[.5,4],litri:10,dati:[['Confezioni','da 300 g a 4 kg'],['Busta più grande','26 × 45 cm'],['Potenza','40 kW']]},
  sbs2000:{f:'riempi',g:'a',nome:'SBS 2000',che:'Sacchetti di carta a doppio fondo quadro, per farina, zucchero e sale.',max:2000,kg:[.5,5],litri:9.8,dati:[['Confezioni','da 500 g a 5 kg'],['Sacchetto più grande','19 × 12 × 43 cm'],['Potenza','26 kW']]},
  sbs1200:{f:'riempi',g:'a',nome:'SBS 1200',che:'Sacchi di carta a fondo quadro, per lettiera e carbone.',max:1200,kg:[3,15],litri:31,dati:[['Confezioni','fino a 15 kg'],['Sacco più grande','31,5 × 18 × 55 cm'],['Potenza','22 kW']]},
  iaba600:{f:'riempi',g:'a',nome:'IABA 600',che:'Sacchi a bocca aperta, per granuli e polveri.',max:600,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','60 × 110 cm'],['Potenza','da 10 a 20 kW']]},
  iaba800:{f:'riempi',g:'a',nome:'IABA 800 S',che:'Sacchi a bocca aperta, semplice e robusta, per granuli.',max:800,kg:[5,50],litri:110,dati:[['Sacco più grande','55 × 110 cm'],['Struttura','acciaio inox'],['Potenza','da 10 a 20 kW']]},
  iaba1000:{f:'riempi',g:'a',nome:'IABA 1000',che:'Prepara il sacco successivo mentre riempie: per questo corre di più.',max:1000,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','60 × 110 cm'],['Potenza','da 10 a 20 kW']]},
  uni1200:{f:'riempi',g:'a',nome:'UNIVERSAL 1200',che:'Cambia formato da sola, da 2 a 50 kg.',max:1150,kg:[3,50],litri:110,dati:[['Sacchi','da 2 a 50 kg'],['Sacco più grande','55 × 110 cm'],['Potenza','41 kW']]},
  iaba600d:{f:'riempi',g:'a',nome:'IABA 600 D',che:'Due stazioni di riempimento: due sacchi per volta.',max:1500,pol:1000,kg:[5,50],litri:125,dati:[['Sacchi','da 5 a 50 kg'],['Sacco più grande','60 × 110 cm'],['Potenza','da 10 a 20 kW']]},
  bundleh:{f:'raggruppa',g:'f',nome:'BUNDLEE H',che:'Raggruppa i sacchetti distesi e li stringe nel film.',max:600,sta:[.7,.4,.3],dati:[['Fardello','fino a 70 × 40 × 30 cm'],['Velocità','10 al minuto'],['Potenza','14 kW']]},
  bundlev:{f:'raggruppa',g:'f',nome:'BUNDLEE V',che:'Raggruppa i sacchetti in piedi, su due file.',max:600,sta:[.7,.4,.3],dati:[['Fardello','fino a 70 × 40 × 30 cm'],['Velocità','10 al minuto'],['Potenza','14 kW']]},
  cube:{f:'raggruppa',g:'c',nome:'MF CUBE',che:'Forma la scatola, la riempie dall’alto e la chiude.',max:720,sta:[.6,.5,.55],minimo:[.3,.3,.25],dati:[['Scatola','fino a 60 × 50 × 55 cm'],['Velocità','12 al minuto'],['Potenza','18 kW']]},
  wrap:{f:'raggruppa',g:'c',nome:'WRAP AROUND',che:'Piega il cartone attorno al prodotto: scatole e vassoi aderenti.',max:1200,sta:[.6,.4,.37],minimo:[.2,.1,.1],dati:[['Scatola','fino a 60 × 40 × 37 cm'],['Velocità','20 al minuto'],['Potenza','30 kW']]},
  smart:{f:'impila',g:'p',nome:'PCA SMART',che:'Compatto, un solo braccio. Sta sotto i 3 metri.',max:500,alto:1.8,peso:1500,dati:[['Colli','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','9 kW']]},
  p700:{f:'impila',g:'p',nome:'PCA 700',che:'Quattro colonne. In versione Twin lavora su due pallet, senza fermarsi.',max:700,alto:1.8,peso:1500,dati:[['Colli','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','9 kW']]},
  pro:{f:'impila',g:'p',nome:'PCA SMART PRO',che:'La SMART in alluminio, più leggera e più veloce.',max:800,alto:1.8,peso:1500,dati:[['Colli','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','16 kW']]},
  irb:{f:'impila',g:'p',nome:'IRB 460',che:'Robot a quattro assi, veloce anche negli spazi stretti.',max:1000,alto:1.8,peso:1500,dati:[['Colli','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Potenza','9 kW']]},
  prc:{f:'impila',g:'p',nome:'PRC 1000',che:'Sei colonne, carico dall’alto: compone lo strato intero e lo posa.',max:1200,alto:2,peso:2000,dati:[['Colli','fino a 50 kg'],['Pallet','fino a 2 m'],['Potenza','21,5 kW']]},
  psm:{f:'impila',g:'p',nome:'PSM 1500/S',che:'A spinta, con ingresso a mezza altezza: compone lo strato e lo spinge sul pallet.',max:1500,alto:1.8,peso:1500,dati:[['Colli','fino a 50 kg'],['Pallet','fino a 1,80 m'],['Pressa','sui lati e dall’alto']]},
  spw:{f:'avvolgi',g:'w',nome:'SPW 20',che:'Semiautomatico: l’operatore aggancia e taglia il film.',max:20,min:15,dati:[['Pallet','fino a 1.500 kg'],['Avvolge','fino a 2,2 m'],['Potenza','1,5 kW']]},
  wrap35:{f:'avvolgi',g:'w',nome:'WRAP 35',che:'Automatico, con tavola girevole. Aggancia e taglia il film da solo.',max:35,min:30,dati:[['Pallet','fino a 2.000 kg'],['Altezza','fino a 2 m'],['Potenza','4,5 kW']]},
  wrap60:{f:'avvolgi',g:'w',nome:'WRAP 60',che:'Il braccio gira, il pallet sta fermo. Per i carichi più instabili.',max:60,min:50,dati:[['Pallet','fino a 2.000 kg'],['Altezza','fino a 2 m'],['Potenza','6,5 kW']]}};
const DI=f=>Object.keys(MACCHINE).filter(k=>MACCHINE[k].f===f),PESI=[.5,1,3,5,10,15,20,25,50];
// comandi: [chiave, titolo, scelte]. Vengono dalle opzioni e dalle versioni di catalogo
const SI=[[0,'No'],[1,'Sì']],FORMA={cuscino:'A cuscino',soffietti:'Con soffietti',quadro:'Fondo quadro',doypack:'Doypack'},SACCO=(...v)=>['sacco','Forma del sacco',v.map(k=>[k,FORMA[k]])],MANIGLIA=['maniglia','Maniglia sul sacco',SI];
const DOSA=['dosa','Dosaggio',[['netto','A peso netto'],['multi','Multitesta'],['coclea','A coclea']]],CHIUDE=['chiude','Chiusura',[['cuce','Cucita'],['salda','Saldata'],['pinch','Pinch top']]];
const PALL=['epal','Pallet',[[1,'EPAL 1, 80 × 120'],[2,'EPAL 2, 100 × 120'],[3,'Nord America, 102 × 122'],[4,'Asia T11, 110 × 110'],[5,'Australia, 117 × 117']]],STRATI=['falda','Foglio sul fondo',SI],INTER=['inter','Fogli tra gli strati',SI],PROT=['prot','Barriere di protezione',SI],TESTA=['testa','Presa',[['forche','A forche'],['ventose','A ventose']]],MAG=['mag','Magazzino dei pallet vuoti',SI];
const GIRI=['giri','Giri di film',[[8,'8'],[12,'12'],[16,'16']]],PREM=['premi','Pressore dall’alto',SI],TOP=['top','Foglio di copertura',SI],APERTA=['aperta','Guarda dentro',SI],PEZZI=['pezzi','Sacchetti per collo',[4,6,10,12,20].map(n=>[n,String(n)])],ZIP=['zip','Chiusura a zip',SI];
const SPEEDY=['speedy','Versione',[[0,'Standard'],[1,'Speedy']]],BOCCA=[DOSA,SACCO('cuscino','soffietti'),CHIUDE,MANIGLIA,APERTA];
const COMANDI={
  dr:[['netto','Pesata',[[1,'Peso netto'],[0,'Peso lordo']]],['chiude','Chiusura',CHIUDE[2].slice(0,2)],SACCO('cuscino','soffietti')],
  mf50:[SPEEDY,DOSA,SACCO('cuscino','soffietti','quadro'),APERTA],mf52:[SPEEDY,DOSA,SACCO('cuscino','soffietti','quadro','doypack'),APERTA],mf52v:[['campana','Campane del vuoto',[[1,'Una'],[2,'Due']]],DOSA,SACCO('quadro'),APERTA],
  mf54:[DOSA,SACCO('cuscino','soffietti'),MANIGLIA,APERTA],mf58:[DOSA,SACCO('cuscino','soffietti'),['giostra','Carosello cambio formato',SI],MANIGLIA,APERTA],mf60:[DOSA,SACCO('cuscino','soffietti','quadro'),MANIGLIA,APERTA],mf60v:[DOSA,SACCO('quadro'),APERTA],tube:[DOSA,SACCO('cuscino','soffietti'),APERTA],
  flow:[SACCO('cuscino','soffietti'),['bobina','Bobina del film',[['alto','Dall’alto'],['basso','Dal basso']]]],
  pouch1000:[DOSA,SACCO('doypack','soffietti'),ZIP,APERTA],pouch3000:[DOSA,SACCO('doypack','soffietti'),ZIP,APERTA],flexi:[DOSA,SACCO('doypack','soffietti','cuscino'),ZIP,APERTA],sbs2000:[DOSA,SACCO('quadro'),APERTA],sbs1200:[DOSA,SACCO('quadro'),MANIGLIA,APERTA],
  iaba600:BOCCA,iaba800:BOCCA,iaba1000:BOCCA,uni1200:BOCCA,iaba600d:BOCCA,
  bundleh:[PEZZI,APERTA],bundlev:[PEZZI,APERTA],cube:[PEZZI,['sigilla','Chiusura',[['nastro','Nastro adesivo'],['colla','Colla a caldo']]],APERTA],wrap:[PEZZI,['cartone','Confezione',[['cassa','Scatola'],['vassoio','Vassoio']]],APERTA],
  smart:[TESTA,PALL,MAG,STRATI,INTER,PROT],pro:[TESTA,PALL,MAG,STRATI,INTER,PROT],p700:[['twin','Versione',[[0,'Un pallet'],[1,'Twin, due pallet']]],TESTA,PALL,MAG,INTER,PROT],irb:[TESTA,PALL,MAG,INTER,PROT],
  prc:[PALL,STRATI,INTER,PROT],psm:[PALL,INTER,PROT],
  spw:[GIRI,PREM,['rampa','Rampa per transpallet',SI]],wrap35:[GIRI,PREM,TOP,PROT],wrap60:[GIRI,PREM,TOP,PROT]};
const OPZIONI={sacco:'cuscino',maniglia:0,giostra:0,aperta:0,netto:1,chiude:'cuce',dosa:'netto',speedy:1,campana:2,zip:0,bobina:'alto',pezzi:10,sigilla:'nastro',cartone:'cassa',testa:'forche',epal:1,mag:1,falda:0,inter:0,prot:0,twin:0,giri:12,premi:0,top:0,rampa:0,schema:8,strati:0,alto:0,sup1:'nastro',sup2:'nastro'};
const VALORI={schema:[8,1,0,2,3],sup1:['nastro','rulli'],sup2:['nastro','rulli']};for(const k in COMANDI)for(const [o,,v] of COMANDI[k])VALORI[o]=[...new Set([...(VALORI[o]||[]),...v.map(x=>x[0])])];
// pezzi di collegamento: lunghezza in metri. Per i pallet il dritto è 1,5 m e la curva è una tavola girevole
const TRATTI={n:['Dritto',1],s:['Curva a sinistra',1.26],d:['Curva a destra',1.26],p:['Nastro pressa',1.2],a:['Rulliera di assestamento',1.2],c:['Controllo peso',1.2],m:['Metal detector',1.2]},RC=.8,MAXP=8;
const COLL={raggruppa:'dopo l’insaccatrice',impila:'prima del pallettizzatore',avvolgi:'prima dell’avvolgitore'};
const FORME={dritta:'Dritta',l:'A L',u:'A U',z:'A Z',tua:'Su misura'},DISP={dritta:['n','n',''],l:['n','n','d'],u:['n','d','d'],z:['n','d','s']};
const TR=['raggruppa','impila','avvolgi'];
function disponi(S,k){S.forma=k;if(DISP[k])TR.forEach((f,i)=>S.tr[f]=DISP[k][i]);return S}

const nuovo=()=>({via:'prodotto',prod:'pellet',kg:15,lar:0,lun:0,spe:0,nome:'',col:PRODOTTI.pellet.col,q:400,st:{riempi:'nuova',raggruppa:'nuova',impila:'nuova',avvolgi:'nuova'},m:{riempi:'mf54',raggruppa:'bundleh',impila:'smart',avvolgi:'wrap35'},o:{...OPZIONI},tr:{raggruppa:'n',impila:'n',avvolgi:''},forma:'dritta',note:'',ipotesi:[],oggi:{riempi:'mano',raggruppa:'mano',impila:'mano',avvolgi:'mano'},gente:{riempi:1,raggruppa:1,impila:1,avvolgi:1},ore:8,fa:0});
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
  return cl[key]={...d,per:n,kg:n*S.kg,tipo:MACCHINE[k].g==='f'?'fardello':k==='wrap'&&S.o.cartone==='vassoio'?'vassoio':'scatola'}}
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
const maxDi=(S,k)=>{const M=MACCHINE[k];return k==='dr'&&!S.o.netto?200:M.pol&&PRODOTTI[S.prod].polvere?M.pol:k==='mf50'&&!S.o.speedy?1800:k==='mf52'&&!S.o.speedy?3000:k==='mf52v'&&S.o.campana<2?600:M.max};
const rulli=S=>S.st.avvolgi!=='mano'&&S.m.avvolgi!=='spw';
const magazzino=S=>S.st.impila!=='mano'&&rulli(S)&&(['prc','psm'].includes(S.m.impila)||!!S.o.mag);
const forme=k=>(COMANDI[k].find(c=>c[0]==='sacco')||['','',[]])[2].map(x=>x[0]);
const misureDi=S=>{const m=misure(S),c=x=>(Math.round(x*200)/2).toLocaleString('it-IT');return `${S.lar?S.lar.toLocaleString('it-IT'):c(m.larg)} × ${S.lun?S.lun.toLocaleString('it-IT'):c(m.lung)} × ${c(m.alt)} cm`};
const kgn=v=>v<1?`${v*1000} g`:`${v} kg`;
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
const regge=(S,k)=>MACCHINE[k].min||maxDi(S,k); // per gli avvolgitori vale il minimo dichiarato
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
  const P=PRODOTTI[S.prod],quadro=S.o.sacco==='quadro',c=f==='riempi'?(S.q<=200?['dr',...P.m]:P.m):f==='raggruppa'?(P.fard?[...(quadro?['bundlev','bundleh']:['bundleh','bundlev']),'cube','wrap']:['cube','wrap','bundleh','bundlev']):f==='impila'?['smart','pro','irb','prc','psm']:S.q/collo(S).per*collo(S).kg<=4000?['spw','wrap35','wrap60']:['wrap35','wrap60'];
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
  return S}
// tieni = la quantità l'ha detta il cliente: cambiando peso resta la sua
const pesa=(S,kg,tieni)=>{const era=S.kg<5;S.kg=kg;S.lar=S.lun=S.spe=0;S.o.strati=0;if(era!==kg<5){S.o.dosa=kg<5?'multi':'netto';if(!tieni){S.q=kg<5?1000:400;S.fa=0}}return S};
function prodotto(S,k,tieni){pesa(S,PRODOTTI[k].kg,tieni);S.prod=k;S.col=PRODOTTI[k].col;S.o.netto=PRODOTTI[k].polvere?0:1;S.o.dosa=S.kg<5?'multi':'netto';if(['sbs2000','sbs1200','mf52v'].includes(PRODOTTI[k].m[0]))S.o.sacco='quadro';return sistema(S)}
const corsa=S=>S.kg<5?6000:2000; // fin dove arriva il cursore: a mano si può scrivere di più
const ritmoOk=q=>Math.max(1,Math.min(99999,Math.round(q*100)/100)); // i centesimi servono a ritrovare il totale al giorno scritto dal cliente
// oltre questo ritmo una macchina sola non basta
const tetto=S=>{const m=(f,x)=>Math.max(0,...DI(f).filter(k=>!no(S,k)).map(k=>maxDi(S,k)))*x,p=collo(S).per;return Math.min(m('riempi',1),S.kg<5?m('raggruppa',p):1e9,1500*p)};
// quello che non va adesso, una riga per macchina
function avvisi(S){
  const a=fasi(S).filter(f=>S.st[f]==='nuova'&&lenta(S,S.m[f])).map(f=>{const c=consiglia(S,f);return{tipo:'coda',f,da:S.m[f],a:lenta(S,c)?null:c}});
  if(S.st.impila==='mano')a.push({tipo:'mano',t:S.q*S.kg/1000});const u=pianta(S).urti;if(u.length)a.push({tipo:'urto',f:u[0]});return a}
const numeri=S=>{const c=carico(S),p=c.per;return{t:S.q*S.kg/1000,colli:S.q/p,pallet:S.q/p/c.tot,perPallet:c.tot}};
// quello che esce davvero: chi lavora a mano va al ritmo di oggi, detto dal cliente
const ritmo=S=>Math.min(S.q,...(S.fa&&fasi(S).some(f=>S.st[f]==='mano')?[S.fa]:[]),...fasi(S).filter(f=>S.st[f]==='nuova').map(f=>regge(S,S.m[f])*(f==='avvolgi'?carico(S).tot:1)*(f==='riempi'?1:collo(S).per)));
// come si lavora oggi: le stesse quantità, senza le macchine nuove
const comeOggi=S=>({...S,q:S.fa||S.q,st:{...S.oggi}});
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
// perché proprio questa macchina, con i numeri del cliente
function perche(S,f,k=S.m[f]){
  const T={...S,m:{...S.m,[f]:k}},c=consiglia(T,f),q=it(Math.ceil(chiesto(T,k)-1e-9)),r=it(regge(T,k)),u=cosa(T,f);
  return lenta(T,k)?`Ne regge ${r} all’ora, a te ne servono ${q}.`:k!==c&&regge(T,k)>regge(T,c)?`Hai margine: regge ${r} ${u} all’ora, a te ne servono ${q}.`:`Ti servono ${q} ${u} all’ora: ne regge ${r}.`}
// tre linee con un motivo, al posto di tutte le combinazioni
function varianti(S){
  const nuove=fasi(S).filter(f=>S.st[f]==='nuova'),v=[],firma=T=>nuove.map(f=>T.m[f]).join(),prova=q=>{const T=copia(S);T.q=q;componi(T);T.q=S.q;return T},ok=T=>nuove.every(f=>!no(T,T.m[f])&&!lenta(T,T.m[f])),metti=(k,nome,T)=>{if(ok(T)&&!v.some(x=>x.firma===firma(T)))v.push({k,nome,firma:firma(T),m:T.m,capienza:capienza(T),lati:pianta(T).lati})};
  if(!nuove.length)return v;metti('oggi','Giusta per oggi',prova(S.q));const G=prova(Math.min(corsa(S),tetto(S),Math.ceil(S.q*1.5/50)*50));if(!v.length||capienza(G)>v[0].capienza)metti('cresce','Pronta a crescere',G);
  const T=copia(S);for(const f of nuove){let m=null;for(const k of DI(f)){const X=copia(T);X.m[f]=k;if(no(X,k)||lenta(X,k)||nuove.some(g=>no(X,X.m[g])))continue;const a=pianta(X).mq;if(!m||a<m.a-.01)m={a,k}}if(m)T.m[f]=m.k}
  if(pianta(T).mq<.95*Math.min(...v.map(x=>x.lati[0]*x.lati[1]),1e9))metti('spazio','Meno spazio',T);return v}
// tutte le linee che reggono questo sacco e questo ritmo
function combinazioni(S){
  let r=[{...S.m}];for(const f of fasi(S)){if(S.st[f]!=='nuova')continue;const n=[];for(const m of r)for(const k of DI(f)){const T={...S,m:{...m,[f]:k}};if(!no(T,k)&&!lenta(T,k))n.push(T.m)}r=n}
  return r}
// la linea che nasce da una macchina scelta nell'elenco
function intorno(S,k){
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
  iaba600:{x0:-4.8,h:2.5,w:.95,xf:-2.9,p:.95,n:5,s:[-4.1,-1.8,3.3],prima:0,y:.5},iaba800:{x0:-6.3,h:2.35,w:.95,xf:-3.7,p:.95,n:6,s:[-4.9,-2.5,3.3],prima:0,y:.5},iaba1000:{x0:-6.8,h:2.5,w:1.05,xf:-3.8,p:.95,n:7,s:[-5,-2.6,3.4],prima:0,y:.5},uni1200:{x0:-6.4,h:2.3,w:1.1,xf:-3.7,p:.95,n:6,s:[-4.9,-2.5,3.4],prima:0,y:.5},iaba600d:{x0:-6.8,h:2.5,w:1.05,xf:-3.4,p:.95,n:7,s:[-5.5,-2.3,3.4],prima:0,y:.5,due:1}};
// ogni macchina nel suo riferimento: x lungo il flusso, z verso chi guarda. box [x0,x1,z0,z1]; ini = dove entra il nastro, esce = da dove esce; h = altezza
function posa(S,f){
  const k=S.st[f]==='mano'?'mano':S.m[f],R=rulli(S),mag=magazzino(S),P2=PALLET[S.o.epal].P/1000-.8,A=PASSO[k];
  if(f==='riempi'){
    if(A){const so=A.s?1.55:0;return{h:A.s?A.s[2]+2.1:3.9,box:[A.x0-A.prima-.1,.95,-Math.max(A.w+.75,so),Math.max(A.w+.55,A.s?1.35:0)],esce:[[-.3,A.y,0],[.95,.8,0]]}}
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
  const key=JSON.stringify([S.st,S.m,S.tr,S.kg<5,S.o.epal,S.o.twin,S.o.mag,S.o.falda,S.o.rampa,S.o.sup1,S.o.sup2]);if(quoto[key])return quoto[key];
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
const nomeDi=(S,f)=>S.st[f]==='nuova'?MACCHINE[S.m[f]].nome+(S.m[f]==='p700'&&S.o.twin?' TWIN':''):S.st[f]==='ho'?{riempi:'La tua insaccatrice',raggruppa:'La tua confezionatrice',impila:'Il tuo pallettizzatore',avvolgi:'Il tuo avvolgitore'}[f]:'A mano';
const vede=(S,k,o)=>(o!=='mag'||rulli(S))&&!(PRODOTTI[S.prod].polvere&&(o==='netto'||o==='dosa'));
const comandi=(S,k)=>COMANDI[k].filter(([o,,v])=>vede(S,k,o)&&v.length>1).map(([o,t,v])=>[o,t,o==='dosa'?v.filter(x=>x[0]!=='coclea'):o==='pezzi'?v.filter(x=>pezziOk(S,k).includes(x[0])):v]);
const scelte=(S,k)=>comandi(S,k).map(([o,t,v])=>[t,o,(v.find(x=>x[0]===S.o[o])||v[0])[1]]).filter(x=>x[1]!=='aperta');
const colloDi=S=>({sacco:'sacchi',fardello:'fardelli',scatola:'scatole',vassoio:'vassoi'})[collo(S).tipo];
const pezzi=(S,f)=>{const pal=f==='avvolgi',t=S.tr[f],n=t.split('n').length-1,sup=pianta(S).link[f]?.sup,r=[];if(pal&&!rulli(S))return'Li sposta il muletto';for(const c of t)if(c!=='n')r.push(pal?c==='s'?'tavola girevole a sinistra':'tavola girevole a destra':TRATTI[c][0].toLowerCase());return[pal||sup==='rulli'?'Rulliera':'Nastro',...r].join(', ')};
function riepilogo(S){
  const n=numeri(S),c=carico(S),P=PRODOTTI[S.prod],p=pianta(S),r=[['Prodotto',P.nome],['Sacco',`${kgn(S.kg)}, ${{cuscino:'a cuscino',soffietti:'con soffietti',quadro:'a fondo quadro',doypack:'doypack'}[S.o.sacco]}`],['Sacco pieno',misureDi(S)+(S.lar?'':' (stima)')],['Quantità',`${it(S.q)} sacchi all’ora (${it(n.t,1)} t)`]];
  p.F.forEach((f,i)=>{if(i)r.push(['Collegamento '+i,pezzi(S,f)]);r.push([FARE[f],nomeDi(S,f)+(S.st[f]==='nuova'?scelte(S,S.m[f]).filter(x=>x[2]!=='No'&&!['sacco','twin','epal'].includes(x[1])).map(x=>`, ${(x[2]==='Sì'?x[0]:x[1]==='netto'?x[2]:x[0]+' '+x[2]).toLowerCase()}`).join(''):'')])});
  if(c.per>1)r.push(['Collo',`${c.per} sacchetti, ${it(c.lung*100)} × ${it(c.larg*100)} × ${it(c.alt*100)} cm`]);
  r.push(['Pallet',`${PALL[2].find(x=>x[0]===S.o.epal)[1]}: ${c.tot} ${colloDi(S)}, ${c.strati} strati, ${it(c.peso)} kg, alto ${it(c.alto,2)} m${S.o.alto?` (massimo ${S.o.alto} cm)`:''}, ${c.nome.toLowerCase()}`],['Disposizione',`${{dritta:'dritta',l:'a L',u:'a U',z:'a Z',tua:'su misura'}[S.forma]}, circa ${it(p.lati[0])} × ${it(p.lati[1])} m`]);
  const O=fatica(comeOggi(S)),D=fatica(S);if(O.lavori.length&&!S.ipotesi.includes('persone'))r.push(['Oggi a mano',`${O.lavori.map(f=>MANO[f]).join(', ')} (${O.persone===1?'una persona':O.persone+' persone'}, ${S.ore} ore al giorno${S.fa?`, ${it(S.fa)} sacchi all’ora`:''})`]);if(D.lavori.length&&D.lavori.length<O.lavori.length)r.push(['Resta a mano',D.lavori.map(f=>MANO[f]).join(', ')]);
  if(ritmo(S)<S.q-.5)r.push(['Da risolvere insieme',`Così la linea ne fa ${it(ritmo(S))} all’ora`]);
  if(S.ipotesi.length)r.push(['Da verificare insieme',S.ipotesi.join(', ')]);if(S.note)r.push(['Esigenza particolare',S.note]);return r}

// Link salvato: solo valori ammessi, il resto torna a quello di partenza
const scrivi=S=>new URLSearchParams({p:S.prod,kg:S.kg,d:[S.lar,S.lun,S.spe].join('x'),q:S.q,v:S.via,n:S.nome,c:S.col.slice(1),s:FASI.map(f=>S.st[f]).join('.'),m:FASI.map(f=>S.m[f]).join('.'),f:S.forma,t:TR.map(f=>S.tr[f]).join('.'),o:Object.keys(OPZIONI).filter(k=>S.o[k]!==OPZIONI[k]).map(k=>k+'.'+S.o[k]).join('~'),x:S.note,h:S.ipotesi.join('|'),g:FASI.map(f=>S.oggi[f][0]+S.gente[f]).join('.'),r:S.ore,y:S.fa}).toString();
function leggi(t){
  const p=new URLSearchParams(t),S=nuovo(),uno=(v,a,d)=>a.includes(v)?v:d;if(!p.get('q')||!Object.hasOwn(PRODOTTI,p.get('p'))||!PESI.includes(+p.get('kg')))return null;
  S.prod=p.get('p');S.kg=+p.get('kg');S.q=ritmoOk(+p.get('q')||400);S.via=uno(p.get('v'),['prodotto','esigenza','settore','macchina'],'prodotto');S.nome=(p.get('n')||'').slice(0,16);S.col=/^[0-9a-f]{6}$/i.test(p.get('c')||'')?'#'+p.get('c'):PRODOTTI[S.prod].col;
  let s=(p.get('s')||'').split('.'),m=(p.get('m')||'').split('.');for(const l of[s,m])if(l.length===3)l.splice(1,0,'') // link della versione a tre macchine
  FASI.forEach((f,i)=>{S.st[f]=uno(s[i],Object.keys(STATI),'nuova');S.m[f]=uno(m[i],DI(f),S.m[f])});S.forma=uno(p.get('f'),Object.keys(FORME),'dritta');
  if(S.forma==='tua'){const q=(p.get('t')||'').split('.');TR.forEach((f,i)=>{if(new RegExp(`^[${f==='avvolgi'?'nsd':'nsdpacm'}]{0,${MAXP}}$`).test(q[i]||''))S.tr[f]=q[i]||''})}else disponi(S,S.forma)
  for(const c of (p.get('o')||'').split('~')){const [k,v]=c.split('.');if(k==='strati'||k==='alto')S.o[k]=Math.max(0,Math.min(k==='alto'?ALTO:30,Math.round(+v)||0));else if(Object.hasOwn(VALORI,k)&&k in OPZIONI)S.o[k]=VALORI[k].find(x=>String(x)===v)??OPZIONI[k]}
  const mis=(p.get('d')||'').split('x').map(Number);if(mis.length>1&&mis[0]&&!provaMisure(S,...mis))[S.lar,S.lun,S.spe=0]=mis;S.note=(p.get('x')||'').slice(0,600);S.ipotesi=(p.get('h')||'').split('|').filter(v=>['sacco','quantità','persone'].includes(v));if(!p.get('g')&&!S.ipotesi.includes('persone'))S.ipotesi.push('persone');FASI.forEach((f,i)=>{const g=/^([hm])([1-9])$/.exec((p.get('g')||'').split('.')[i]||'');if(g){S.oggi[f]=g[1]==='h'?'ho':'mano';S.gente[f]=+g[2]}else if(S.st[f]!=='nuova')S.oggi[f]=S.st[f]});S.ore=Math.max(1,Math.min(24,Math.round(+p.get('r'))||8));S.fa=+p.get('y')>0?ritmoOk(+p.get('y')):0;sistema(S);if(pianta(S).urti.length)disponi(S,'dritta');return S}
const REGOLE={PRODOTTI,MACCHINE,COMANDI,FASI,FAM,fasi,DI,PESI,FARE,FORME,TRATTI,COLL,TR,MAXP,RC,PASSO,STATI,OPZIONI,nuovo,copia,disponi,misure,misureDi,provaMisure,provaAlto,PALLETTI:PALL[2],collo,colloDi,carico,maxDi,rulli,magazzino,forme,kgn,no,lenta,uso,regge,chiesto,pesiOk,pezziOk,pesa,consiglia,componi,sistema,prodotto,corsa,ritmoOk,tetto,avvisi,ritmo,numeri,combinazioni,intorno,posa,pianta,aggiungi,pezzi,nel,area,tocca,comandi,nomeDi,riepilogo,comeOggi,fatica,capienza,prossima,adegua,resta,perche,varianti,cosa,scrivi,leggi,it};
if(nodo)module.exports=REGOLE;else g.REGOLE=REGOLE;
})(typeof window!=='undefined'?window:globalThis);

// Modelli 3D delle macchine, in metri, y in alto, flusso lungo +x, meccanica dietro (z negativa).
// PCA SMART e SMART PRO: modello vero (modello.js) e pezzi della demo. Le altre: forme rifatte sui disegni quotati dei cataloghi.
(function(){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),col=c=>new T.Color(c).convertSRGBToLinear();
const mat=(c,o)=>new T.MeshStandardMaterial({color:col(c),roughness:.55,metalness:.05,envMapIntensity:.22,...o});
const K={bl:'#1f3f93',in_:'#cbccca',ac:'#b3b5b5',gr:'#8d9196',sc:'#5b6066',ne:'#23282d',ch:'#dfe2e5',ar:'#ee6a1f',ve:'#2c9a4b',gi:'#e8b400',ro:'#d8402b',le:'#cfa269',pe:'#d9a883',az:'#1d6fd0',te:'#23a39a',bi:'#eef1f4',ba:'#d5dae0'};
// colori che diventano acciaio lucido; gli altri sono vernice
const INOX=new Set([K.in_,K.ac,K.gr,'#b9bec3','#dcdfe2','#cacfd4','#b9c1ca','#8f959b']);
const M={v:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.05,envMapIntensity:.3}),ix:new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.78,envMapIntensity:.86}),nastro:mat('#1b8a72',{roughness:.6,envMapIntensity:.6}),rosso:mat('#d3222b'),ombra:mat('#8fa3c2',{transparent:true,opacity:.3,depthWrite:false}),
  vetro:mat('#cfe0f2',{transparent:true,opacity:.22,roughness:.1,depthWrite:false,side:T.DoubleSide}),film:mat('#cfe6f7',{transparent:true,opacity:.42,roughness:.15,depthWrite:false,side:T.DoubleSide}),carta:mat('#d3a765',{roughness:.95}),blu:mat('#5b8ed6',{transparent:true,opacity:.75}),
  teso:new T.MeshBasicMaterial({color:'#dcebf6',transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}),luce:new T.MeshBasicMaterial({color:'#ff3b30',transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false})};
// satinatura: righe sottili e chiazze larghe, così le lamiere grandi non sembrano plastica
M.ix.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSat;').replace('#include <project_vertex>','#include <project_vertex>\nvSat=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSat;float ca(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(ca(i),ca(i+e.yxx),f.x),mix(ca(i+e.xyx),ca(i+e.yyx),f.x),f.y),mix(mix(ca(i+e.xxy),ca(i+e.yxy),f.x),mix(ca(i+e.xyy),ca(i+e.yyy),f.x),f.y),f.z);}')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat sa=ru(vSat*1.7),ri=ru(vSat*vec3(9.,190.,9.));roughnessFactor+=(sa-.5)*.26+(ri-.5)*.07;diffuseColor.rgb*=.84+.24*sa+.05*ri;')};
const cubo=new T.BoxGeometry(1,1,1);cubo.userData.tieni=1;const q=new T.Quaternion(),eu=new T.Euler(),v=V(0,0,0),su=V(0,1,0);
// scatola con gli spigoli smussati: 24 punti come quella piena, ma la luce corre sul bordo
const SMU=(()=>{const id=(a,x,y,z)=>a*8+(x>0?1:0)+(y>0?2:0)+(z>0?4:0),P=[],I=[],tri=(a,b,c)=>{const [A,B,C]=[a,b,c].map(i=>V(...P[i].p)),n=B.clone().sub(A).cross(C.clone().sub(A)),m=[a,b,c].reduce((s,i)=>s.add(V(...P[i].n)),V(0,0,0));n.dot(m)<0?I.push(a,c,b):I.push(a,b,c)},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)},u=[-1,1];
  for(let a=0;a<3;a++)for(let k=0;k<8;k++){const s=[k&1?1:-1,k&2?1:-1,k&4?1:-1];P[a*8+k]={s,a,p:s.map((v,i)=>i===a?v:v*.8),n:s.map((v,i)=>i===a?v:0)}}
  const con=(a,i,b,j,c,k)=>{const r=[0,0,0];r[a]=i;r[b]=j;r[c]=k;return r};
  for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const i of u){quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([j,k])=>id(a,...con(a,i,b,j,c,k))));for(const j of u)quad(id(a,...con(a,i,b,j,c,-1)),id(a,...con(a,i,b,j,c,1)),id(b,...con(a,i,b,j,c,1)),id(b,...con(a,i,b,j,c,-1)))}}
  for(const x of u)for(const y of u)for(const z of u)tri(id(0,x,y,z),id(1,x,y,z),id(2,x,y,z));return{P,I}})();
// raccoglie forme colorate in una sola geometria: vernice e acciaio
class Pz{
  constructor(){this.vp=[];this.vn=[];this.vc=[];this.vi=[];this.vx=[]}
  _(g,sx,sy,sz,x,y,z,c){const o=this.vp.length/3,P=g.attributes.position,N=g.attributes.normal,k=col(c),I=INOX.has(c)?this.vx:this.vi;
    for(let i=0;i<P.count;i++){v.set(P.getX(i)*sx,P.getY(i)*sy,P.getZ(i)*sz).applyQuaternion(q);this.vp.push(v.x+x,v.y+y,v.z+z);v.set(N.getX(i),N.getY(i),N.getZ(i)).applyQuaternion(q);this.vn.push(v.x,v.y,v.z);this.vc.push(k.r,k.g,k.b)}
    for(const j of g.index.array)I.push(j+o);return this}
  // scatola nell'orientamento corrente: smussata se è abbastanza grossa da vedersi
  q_(l,h,p,x,y,z,c){const d=[Math.abs(l)/2,Math.abs(h)/2,Math.abs(p)/2],m=Math.min(...d),k=m>9?.001:1;if(m*k<.012||Math.max(...d)*k<.05)return this._(cubo,l,h,p,x,y,z,c);
    const e=Math.min(.009/k,m*.3),o=this.vp.length/3,t=col(c),I=INOX.has(c)?this.vx:this.vi;for(const w of SMU.P){v.set(...w.s.map((s,i)=>s*(d[i]-(i===w.a?0:e)))).applyQuaternion(q);this.vp.push(v.x+x,v.y+y,v.z+z);v.set(...w.n).applyQuaternion(q);this.vn.push(v.x,v.y,v.z);this.vc.push(t.r,t.g,t.b)}for(const j of SMU.I)I.push(j+o);return this}
  b(l,h,p,x,y,z,c,rx=0,ry=0,rz=0){q.setFromEuler(eu.set(rx,ry,rz));return this.q_(l,h,p,x,y,z,c)}
  c(r,h,x,y,z,c,asse='y',r2=r,s=18,ry=0){const g=new T.CylinderGeometry(r2,r,h,s);if(ry)g.rotateY(ry);if(s<6){const f=g.toNonIndexed();f.computeVertexNormals();f.setIndex([...Array(f.attributes.position.count).keys()]);q.set(0,0,0,1);return this._(f,1,1,1,x,y,z,c)}
    q.setFromEuler(eu.set(asse==='z'?Math.PI/2:0,0,asse==='x'?Math.PI/2:0));return this._(g,1,1,1,x,y,z,c)}
  t(a,b,s,c,s2=s){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();q.setFromUnitVectors(su,d.normalize());A.add(B).multiplyScalar(.5);return this.q_(s,l,s2,A.x,A.y,A.z,c)}
  // barra tonda fra due punti
  a(a,b,r,c,s=10){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();q.setFromUnitVectors(su,d.normalize());A.add(B).multiplyScalar(.5);return this._(new T.CylinderGeometry(r,r,l,s),1,1,1,A.x,A.y,A.z,c)}
  // piastra a triangolo: fazzoletti e cartelli
  l3(a,b,c,s,co){const [A,B,C]=[a,b,c].map(w=>V(...w)),n=B.clone().sub(A).cross(C.clone().sub(A)).normalize(),h=n.clone().multiplyScalar(s/2),F=[A,B,C].map(w=>w.clone().add(h)),G=[A,B,C].map(w=>w.clone().sub(h)),t=col(co),I=INOX.has(co)?this.vx:this.vi,f=(l,m)=>{const o=this.vp.length/3;for(const w of l){this.vp.push(w.x,w.y,w.z);this.vn.push(m.x,m.y,m.z);this.vc.push(t.r,t.g,t.b)}for(let i=2;i<l.length;i++)I.push(o,o+i-1,o+i)};
    f(F,n);f([G[0],G[2],G[1]],n.clone().negate());for(let i=0;i<3;i++){const j=(i+1)%3;f([G[i],G[j],F[j],F[i]],F[j].clone().sub(F[i]).cross(n).normalize())}return this}
  // tubo o cavo morbido per i punti dati
  tb(l,r,c,s=6){q.set(0,0,0,1);return this._(new T.TubeGeometry(new T.CatmullRomCurve3(l.map(w=>V(...w))),l.length*4,r,s),1,1,1,0,0,0,c)}
  // anello, per i volantini
  an(r,s,x,y,z,c,asse='z'){q.setFromEuler(eu.set(asse==='y'?Math.PI/2:0,asse==='x'?Math.PI/2:0,0));return this._(new T.TorusGeometry(r,s,6,20),1,1,1,x,y,z,c)}
  m(g,mt=M.v){const e=new T.BufferGeometry();for(const [k,a] of [['position',this.vp],['normal',this.vn],['color',this.vc]])e.setAttribute(k,new T.Float32BufferAttribute(a,3));e.setIndex(this.vi.concat(this.vx));let w=mt;if(mt===M.v&&this.vx.length){if(this.vi.length){e.addGroup(0,this.vi.length,0);e.addGroup(this.vi.length,this.vx.length,1);w=[M.v,M.ix]}else w=M.ix}
    const o=new T.Mesh(e,w);o.castShadow=o.receiveShadow=true;if(g)g.add(o);return o}}
const gruppo=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);if(p)p.add(g);return g};
const lastra=(g,l,h,p,x,y,z,m)=>{const o=new T.Mesh(cubo,m);o.scale.set(l,h,p);o.position.set(x,y,z);g.add(o);return o};
// marchio piano, oppure stemma ovale blu come quello rivettato sulle macchine
const TX=[null,null],marchi=[],metti=(m,t)=>{m.material.map=t;m.material.needsUpdate=true;m.visible=true;m.scale.y=t.image.height/t.image.width/.36};
function marchio(g,x,y,z,l,ry=0,ov=0){const m=new T.Mesh(new T.PlaneGeometry(l,l*.36),new T.MeshBasicMaterial({transparent:true,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.y=ry;m.visible=false;m.userData.marchio=1;g.add(m);if(TX[ov])metti(m,TX[ov]);else marchi.push([m,ov])}
const stemma=(g,x,y,z,l=.2,ry=0)=>marchio(g,x,y,z,l,ry,1);
function ovale(i){const c=document.createElement('canvas'),x=c.getContext('2d'),d=document.createElement('canvas'),y=d.getContext('2d');c.width=512;c.height=320;d.width=330;d.height=Math.round(660*i.height/i.width);y.drawImage(i,0,0,i.width/2,i.height,0,0,d.width,d.height);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,d.width,d.height);
  const e=(a,b,f)=>{x.beginPath();x.ellipse(256,160,a,b,0,0,7);f?x.fill():x.stroke()};x.fillStyle='#f4f7fb';e(254,158,1);x.fillStyle='#144182';e(242,146,1);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=4;for(const a of[90,175])e(a,146);e(242,70);x.fillStyle='#144182';x.fillRect(70,160-d.height/2-8,372,d.height+16);x.drawImage(d,91,160-d.height/2);return c}
new T.TextureLoader().load('logo-blu.png',t=>{TX[0]=t;TX[1]=new T.CanvasTexture(ovale(t.image));for(const u of TX){u.encoding=T.sRGBEncoding;u.anisotropy=8}for(const [m,o] of marchi)metti(m,TX[o]);marchi.length=0},undefined,()=>{});

// ---------- pezzi ricorrenti ----------
const bullone=(p,x,y,z,asse='y',r=.013)=>p.c(r,.014,x,y,z,'#8f959b',asse,r,6);
// base imbullonata a terra con i fazzoletti
function piede(p,x,z,l=.2,c=K.gr){const m=l*.22;p.b(l,.018,l,x,.009,z,c);for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]])p.l3([x+i*m,.018,z+j*m],[x+i*l*.47,.018,z+j*l*.47],[x+i*m,.018+l*.62,z+j*m],.012,c);for(const i of[-1,1])for(const j of[-1,1])bullone(p,x+i*l*.39,.025,z+j*l*.39)}
// piedino regolabile: disco, vite, dado; su = quota in cui entra nella gamba
const piedino=(p,x,z,su=.1,r=.05,c=K.ne)=>p.c(r,.018,x,.009,z,c,'y',r*.72,16).c(.011,su,x,su/2,z,'#b9bec3','y',.011,8).c(.02,.014,x,su-.012,z,'#8f959b','y',.02,6);
const gamba=(p,x,y,z,s=.06,c=K.gr)=>{if(y>.15){p.b(s,y-.09,s,x,(y+.09)/2,z,c);piedino(p,x,z,.11,s*.95,'#b9bec3')}};
const motore=(p,x,y,z,asse='z',k=1,c=K.bl)=>{const d=asse==='x'?[1,0,0]:asse==='z'?[0,0,1]:[0,1,0],a=(t,r,h,co,s=18)=>p.c(r*k,h*k,x+d[0]*t*k,y+d[1]*t*k,z+d[2]*t*k,co,asse,r*k,s);a(0,.075,.26,c);for(let i=-4;i<5;i++)a(i*.026,.088,.009,c,14);a(.17,.09,.07,K.ne);a(-.15,.1,.05,K.gr);a(-.2,.03,.08,'#b9bec3',10);
  asse==='y'?p.b(.05*k,.12*k,.1*k,x+.1*k,y,z,c):p.b((asse==='x'?.12:.1)*k,.06*k,(asse==='z'?.12:.1)*k,x,y+.1*k,z,c)};
function torretta(p,x,y,z){p.c(.012,.25,x,y+.12,z,K.gr).c(.034,.03,x,y+.235,z,K.ne);[[K.ve,.28],[K.gi,.35],[K.ro,.42]].forEach(([c,h])=>p.c(.032,.062,x,y+h,z,c).c(.034,.008,x,y+h+.035,z,K.ne));p.c(.034,.025,x,y+.465,z,K.ne,'y',.026)}
// cilindro pneumatico, dal fondello allo stelo
const cilindro=(p,a,b,r=.025,f=.6)=>{const w=t=>a.map((v,i)=>v+(b[i]-v)*t);p.a(a,w(f),r,'#cacfd4',12).a(w(f-.05),w(f),r*1.25,K.ne,10).a(a,w(.06),r*1.25,K.ne,10).a(w(f),b,r*.36,'#dcdfe2',8)};
// catena portacavi: maglie nere lungo una curva; w = larghezza, piatta di taglio alla curva
const catena=(p,l,w=.07,h=.04,c=K.ne)=>{const k=new T.CatmullRomCurve3(l.map(a=>V(...a))),n=Math.max(4,Math.round(k.getLength()/.055)),P=k.getSpacedPoints(n),x=Math.abs(l[0][0]-l[l.length-1][0])+Math.abs(l[0][0]-l[1][0])>.02;for(let i=0;i<n;i++){const a=P[i],b=P[i+1],d=b.clone().sub(a),e=d.length();q.setFromUnitVectors(su,d.normalize());p.q_(x?h:w,e*.84,x?w:h,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,c)}};
// cartello di pericolo e griglia di aerazione, sul lato verso +z
const avviso=(p,x,y,z,s=.075)=>{const t=(k,d,c)=>p.l3([x-s*.58*k,y-s*.34*k,z+d],[x+s*.58*k,y-s*.34*k,z+d],[x,y+s*.67*k,z+d],.003,c);t(1,0,K.ne);t(.76,.002,K.gi);p.b(s*.09,s*.36,.002,x,y+s*.03,z+.005,K.ne)};
const griglia=(p,x,y,z,l,h,c=K.gr)=>{p.b(l,h,.008,x,y,z,K.ne);const n=Math.max(3,Math.round(h/.035));for(let i=0;i<n;i++)p.b(l*.96,h/n*.55,.012,x,y-h/2+h*(i+.5)/n,z+.006,c,.35)};
// gruppo aria: filtro, regolatore e isola di valvole con i tubi
function aria(p,x,y,z){for(let i=0;i<3;i++)p.b(.055,.07,.06,x+i*.062,y+.05,z,i===1?K.bi:K.ne).c(.022,.07,x+i*.062,y-.02,z,i===1?'#cacfd4':K.bi);p.c(.028,.012,x+.062,y+.05,z+.036,K.bi,'z');p.b(.3,.05,.06,x+.36,y+.02,z,'#b9bec3');for(let i=0;i<7;i++)p.b(.032,.06,.075,x+.24+i*.04,y+.07,z,i%2?K.ba:K.ne).tb([[x+.24+i*.04,y,z+.02],[x+.24+i*.04,y-.07-.01*i,z+.06],[x+.3+i*.045,y-.15,z+.02],[x+.34+i*.05,y-.12-.02*(i%3),z-.05]],.006,i%3===2?K.ar:K.az,5)}
// pannello comandi: bianco, fianchi verde acqua, schermo, tasti, fungo. alto = quota del braccio da cui pende, zc = bordo della macchina
function pannello(p,g,x,y,z,{alto,zc,ry=0,l=.46}={}){const c=Math.cos(ry),s=Math.sin(ry),b=(a,h,t,u,v,w,co)=>p.b(a,h,t,x+u*c+w*s,y+v,z-u*s+w*c,co,0,ry),f=(r,u,v,w,co,h=.014)=>{const d=[s,0,c],A=[x+u*c+w*s,y+v,z-u*s+w*c];p.a(A,A.map((k,i)=>k+d[i]*h),r,co,12)};
  b(l,.4,.09,0,0,0,K.bi);for(const k of[-1,1])b(.035,.41,.1,k*(l/2+.012),0,0,K.te);b(l*.64,.2,.012,0,.075,.046,K.ne);b(l*.56,.16,.006,0,.075,.053,'#7fc4ee');b(l*.2,.05,.004,-l*.14,.1,.057,'#dff1ff');b(l*.22,.012,.004,l*.12,.05,.057,K.ve);
  for(let i=0;i<5;i++)f(.013,-l*.36+i*l*.13,-.07,.045,[K.ve,K.bl,K.gi,K.bi,K.ro][i]);f(.034,l*.34,-.08,.045,K.gi,.006);f(.024,l*.34,-.08,.05,K.ro,.025);marchio(g,x-l*.08*c+.047*s,y-.14,z+l*.08*s+.047*c,l*.5,ry);
  if(alto){const r=.032;p.a([x,y+.2,z-.01],[x,alto,z-.01],r,'#cacfd4',12).a([x,alto,z-.01],[x+.05,alto,zc],r,'#cacfd4',12).a([x+.05,alto,zc],[x+.05,alto-.14,zc],r*1.4,K.ne,12);p.b(.1,.09,.1,x,alto,z-.01,K.ne).b(.09,.06,.09,x,y+.225,z-.01,K.ne)}}
// quadro elettrico con ante, schermo e fungo; guarda verso +z
function quadro(p,g,x,z,l=.9,h=1.9,s=.42){
  const f=z+s/2;p.b(l,h,s,x,h/2+.08,z,K.ch).b(l+.02,.08,s+.02,x,.04,z,K.ne).b(l+.03,.025,s+.04,x,h+.09,z,K.ch);p.b(.008,h-.1,.01,x,h/2+.08,f+.003,K.gr);for(const i of[-1,1])for(const j of[-1,1])p.an(.022,.006,x+i*(l/2-.06),h+.12,z+j*(s/2-.06),'#b9bec3');
  p.b(.36,.26,.02,x-l*.22,h*.76,f+.012,K.ne).b(.31,.2,.01,x-l*.22,h*.76,f+.026,'#7fc4ee').b(.1,.05,.004,x-l*.22-.07,h*.76+.05,f+.033,'#dff1ff');for(let i=0;i<5;i++)p.c(.022,.012,x-l*.22-.14+i*.07,h*.6,f+.006,K.gr,'z').c(.015,.03,x-l*.22-.14+i*.07,h*.6,f+.014,[K.ve,K.bl,K.gi,K.bi,K.ro][i],'z');
  p.c(.05,.012,x+l*.25,h*.7,f+.008,K.gi,'z').c(.033,.05,x+l*.25,h*.7,f+.03,K.ro,'z').b(.075,.075,.02,x+l*.25,h*.54,f+.01,K.gi).b(.02,.06,.03,x+l*.25,h*.54,f+.03,K.ro);for(const i of[-1,1]){p.b(.02,.14,.03,x+i*.04,h*.5,f+.015,K.ne);for(const y of[.35,1.05,h-.2])p.b(.02,.09,.025,x+i*(l/2-.01),y,f+.006,K.gr);griglia(p,x+i*l*.25,.3,f+.004,l*.26,.2,K.ch)}
  avviso(p,x-l*.25,h*.4,f+.004,.09);torretta(p,x+l*.35,h+.1,z);stemma(g,x+l*.24,h*.87,f+.012,.24)}
function parapetto(p,x0,x1,z0,z1,y,c=K.ar,apri){
  const lati=[['z0',[x0,z0],[x1,z0]],['z1',[x0,z1],[x1,z1]],['x0',[x0,z0],[x0,z1]],['x1',[x1,z0],[x1,z1]]];
  for(const [n,a,b] of lati){if(n===apri)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(l/1.1));for(let i=0;i<=k;i++){const f=i/k;p.b(.045,1.1,.045,a[0]+(b[0]-a[0])*f,y+.55,a[1]+(b[1]-a[1])*f,c)}
    for(const h of[.55,1.08])p.t([a[0],y+h,a[1]],[b[0],y+h,b[1]],.042,c);for(let i=0;i<=k;i++){const f=i/k;p.b(.055,.012,.055,a[0]+(b[0]-a[0])*f,y+1.106,a[1]+(b[1]-a[1])*f,c)}p.b(Math.abs(b[0]-a[0])+.03||.03,.13,Math.abs(b[1]-a[1])+.03||.03,(a[0]+b[0])/2,y+.07,(a[1]+b[1])/2,c)}}
function scala(p,x,z,h,c=K.ar){ // alla marinara, con gabbia; sale fino al piano h
  for(const s of[-.23,.23])p.b(.05,h+1.1,.05,x+s,(h+1.1)/2,z,c);for(let y=.3;y<h;y+=.29)p.b(.46,.03,.03,x,y,z,c);
  for(let y=2.3;y<h+1.2;y+=.42)for(let i=0;i<7;i++){const a=Math.PI*(i/7),b=Math.PI*((i+1)/7),r=.36;p.t([x+r*Math.cos(a),y,z-r*1.35*Math.sin(a)],[x+r*Math.cos(b),y,z-r*1.35*Math.sin(b)],.03,c)}
  for(let i=1;i<6;i++){const a=Math.PI*(i/6),r=.36;p.b(.03,Math.max(.1,h-1.1),.03,x+r*Math.cos(a),(2.3+h+1.2)/2,z-r*1.35*Math.sin(a),c)}}
// soppalco in acciaio: pl = angoli con le piastre imbullonate, altrimenti con i puntoni
function soppalco(p,x0,x1,z0,z1,h,c=K.in_,cr=K.ar,pl=0){
  const xm=(x0+x1)/2,zm=(z0+z1)/2;for(const x of[x0,x1])for(const z of[z0,z1]){p.b(.12,h-.02,.12,x,h/2,z,c);piede(p,x,z,.28,c);const sx=x===x0?1:-1,sz=z===z0?1:-1;
    if(pl){const e=.062;for(const [ux,uz] of[[sx,0],[0,sz]]){const o=(d,y)=>[x+ux*d+(uz?-sx*e:0),y,z+uz*d+(ux?-sz*e:0)];p.l3(o(-.06,h-.62),o(-.06,h),o(.56,h),.014,c).l3(o(-.06,h-.62),o(.12,h-.62),o(.56,h),.014,c).l3(o(.12,h-.62),o(.56,h-.15),o(.56,h),.014,c);for(const [d,y] of[[0,.06],[0,.18],[0,.32],[0,.46],[.16,.06],[.32,.06],[.47,.06]]){const w=o(d,h-y);bullone(p,w[0]-(uz?sx*.01:0),w[1],w[2]-(ux?sz*.01:0),uz?'x':'z',.015)}}}
    else for(const [ux,uz] of[[sx,0],[0,sz]])p.t([x,h-.72,z],[x+ux*.62,h-.1,z+uz*.62],.075,c)}
  for(const z of[z0,z1]){p.b(x1-x0+.12,.18,.09,xm,h-.09,z,c);for(const y of[.02,.16])p.b(x1-x0+.12,.014,.13,xm,h-y,z,c)}for(const x of[x0,x1])p.b(.09,.18,z1-z0,x,h-.09,zm,c);for(let i=1;i<4;i++)p.b(.06,.1,z1-z0,x0+(x1-x0)*i/4,h-.07,zm,c);
  p.b(x1-x0+.1,.03,z1-z0+.1,xm,h+.015,zm,K.gr);for(let x=x0+.1;x<x1;x+=.1)p.b(.014,.012,z1-z0,x,h+.034,zm,K.sc);for(let z=z0+.3;z<z1;z+=.3)p.b(x1-x0,.012,.014,xm,h+.036,z,K.sc);parapetto(p,x0,x1,z0,z1,h+.03,cr)}
// tramoggia quadra, imbuto e pesatrice sopra il tubo
function dosatore(p,g,x,y,k=1,tipo='netto'){
  if(tipo==='multi'){ // multitesta: tazze in cerchio, canali vibranti, cilindro di carico
    const N=14,sc=.62*k;p.b(1.02*k,.12,1.02*k,x,y+.08,0,K.bi).b(.9*k,.02,.9*k,x,y+.15,0,K.gr);p.c(.13*k,.42,x,y-.16,0,K.in_,'y',.4*k,28).c(.34*k,.5,x,y+.4,0,K.in_,'y',.66*k,N).c(.3*k,.62,x,y+.86,0,K.ch,'y',.3*k,28).c(.62*k,.03,x,y+.66,0,K.ac,'y',.64*k,28).c(.5*k,.06,x,y+1.22,0,K.ch,'y',.46*k,28);
    for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),o=(r,l,h,w,yy,co,rz=0)=>{q.setFromEuler(eu.set(0,-a,rz));p.q_(l,h,w,x+c*r*k,y+yy,s*r*k,co)};o(sc/k+.02,.17*k,.25,.2*k,.8,K.in_,.16);o(sc/k+.05,.19*k,.27,.21*k,1.08,K.in_,.1);o(sc/k+.15,.012,.2,.17*k,1.09,'#dcdfe2',.1);o(sc/k+.12,.012,.18,.16*k,.79,'#dcdfe2',.16);o(.45,.34*k,.02,.19*k,1.27,K.in_,.07);for(const e of[-1,1])o(.45,.34*k,.05,.008,1.29,K.in_,.07);o(sc/k+.17,.04,.05,.05*k,1.2,K.ne);p.t([x+c*.36*k,y+.02,s*.36*k],[x+c*.62*k,y+.5,s*.62*k],.03,'#cacfd4')}
    p.c(.05*k,.24,x,y+1.38,0,K.in_,'y',.02,24).c(.3*k,.36,x,y+1.62,0,K.in_,'y',.4*k,28).c(.41*k,.02,x,y+1.8,0,K.ac,'y',.41*k,28);for(const i of[-1,1])for(const j of[-1,1])p.a([x+i*.42*k,y+1.2,j*.42*k],[x+i*.42*k,y+2.02,j*.42*k],.014,'#cacfd4',8);for(const s of[-1,1])p.b(.9*k,.03,.03,x,y+1.86,s*.42*k,'#cacfd4').b(.03,.03,.9*k,x+s*.42*k,y+1.86,0,'#cacfd4');
    p.b(.22,.16,.09,x-.3*k,y+.09,.53*k,K.ne).b(.17,.1,.01,x-.3*k,y+.1,.53*k+.05,'#7fc4ee');stemma(g,x+.2*k,y+.085,.514*k,.2*k);return}
  const tram=(tx,ty,l,h)=>{p.c(l*.3,h*.55,tx,ty+h*.275,0,K.in_,'y',l*.707,4,Math.PI/4).b(l,h*.45,l,tx,ty+h*.775,0,K.in_).b(l*1.07,.03,l*1.07,tx,ty+h,0,K.ac).b(l*1.03,.025,l*1.03,tx,ty+h*.56,0,K.ac);for(const s of[-1,1])for(let i=-3;i<4;i++)bullone(p,tx+i*l*.14,ty+h*.56+.018,s*l*.5);p.b(l*.16,h*.3,.008,tx+l*.28,ty+h*.77,l/2+.003,'#7fa9c9');for(const e of[-1,1])p.c(.02,.05,tx-l*.3,ty+h*(.77+e*.12),l/2+.02,K.ne,'z');stemma(g,tx-l*.05,ty+h*.78,l/2+.006,l*.34);stemma(g,tx+l/2+.006,ty+h*.78,0,l*.34,Math.PI/2)};
  if(tipo==='coclea'){ // coclea verticale, tramoggia di carico a lato con la sua coclea
    p.c(.07*k,.95,x,y+.3,0,K.in_,'y',.07*k,20).c(.09*k,.5,x,y+.95,0,K.in_,'y',.4*k,28).c(.4*k,.26,x,y+1.33,0,K.in_,'y',.4*k,28).c(.44*k,.035,x,y+1.2,0,K.gr,'y',.44*k,28).c(.44*k,.035,x,y+1.47,0,K.gr,'y',.44*k,28);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;bullone(p,x+Math.cos(a)*.42*k,y+1.225,Math.sin(a)*.42*k);bullone(p,x+Math.cos(a)*.42*k,y+1.495,Math.sin(a)*.42*k)}
    p.c(.12*k,.16,x,y+1.56,0,K.gr).b(.26,.12,.24,x,y+1.68,0,K.ch);motore(p,x,y+1.93,0,'y',1.15);const tx=x-.86*k;p.a([tx,y+1.42,0],[x-.16*k,y+1.7,0],.075*k,K.in_,16);motore(p,tx-.16*k,y+1.36,0,'x',.9);tram(tx,y+1.4,.66*k,.8*k);p.b(.12,1.4,.12,tx+.1,y+.7,-.12,K.in_).b(.12,1.4,.12,tx+.1,y+.7,.12,K.in_).b(.5,.06,.3,tx+.16,y+1.36,0,K.in_).b(.3,.03,.4,tx+.1,y+.02,0,K.gr);
    p.b(.2,.26,.12,x+.46*k,y+1.02,0,K.bi).b(.14,.1,.01,x+.46*k,y+1.07,.065,'#7fc4ee').a([x+.4*k,y+1.2,0],[x+.46*k,y+1.12,0],.02,K.gr,8).tb([[x+.46*k,y+.9,0],[x+.5*k,y+.6,.05],[x+.35*k,y+.2,.1],[x+.3*k,y,.1]],.012,K.ne);stemma(g,x,y+1.33,.402*k,.26*k);return}
  // pesatrice a peso netto: cassa con sportelli, alimentatore, tramoggia
  const f=.36*k;p.c(.13*k,.42,x,y+.17,0,K.in_,'y',.42*k,4,Math.PI/4);p.b(.78*k,.74,.72*k,x,y+.77,0,K.in_).b(.84*k,.03,.78*k,x,y+1.15,0,K.ac).b(.84*k,.03,.78*k,x,y+.39,0,K.ac);
  for(const s of[-1,1]){const z=s*(f+.006);p.b(.33*k,.6,.014,x-.18*k,y+.77,z,'#cacfd4').b(.33*k,.6,.014,x+.18*k,y+.77,z,'#cacfd4');for(const i of[-1,1]){p.b(.12,.03,.04,x+i*.12*k,y+.6,z+s*.02,K.ne);for(const j of[-1,1])p.b(.03,.05,.03,x+i*.35*k,y+.77+j*.2,z+s*.01,K.ne)}cilindro(p,[x-.3*k,y+.3,s*.3*k],[x-.04*k,y+.2,s*.2*k],.024);p.tb([[x-.3*k,y+.34,s*.32*k],[x-.42*k,y+.5,s*.42*k],[x-.44*k,y+.85,s*.4*k],[x-.4*k,y+1.05,s*.3*k]],.008,s>0?K.ro:K.az,5)}
  p.b(.02,.46,.46*k,x+.4*k,y+.77,0,'#cacfd4').b(.04,.03,.16,x+.42*k,y+.9,0,K.ne);p.b(.24,.18,.1,x+.52*k,y+1.2,.22*k,K.bi).b(.17,.09,.008,x+.52*k,y+1.22,.22*k+.055,'#7fc4ee');
  p.b(1.15*k,.26,.5*k,x-.35*k,y+1.32,0,K.in_).b(1.19*k,.025,.55*k,x-.35*k,y+1.45,0,K.ac);for(const i of[-.8,-.1])for(const s of[-1,1])p.c(.028,.07,x+i*k,y+1.18,s*.2*k,K.ne);motore(p,x-1.02*k,y+1.32,0,'x');avviso(p,x-.6*k,y+1.32,.254*k,.08);for(const s of[-1,1])p.b(.06,1.16,.06,x-.86*k,y+.6,s*.24*k,K.in_);tram(x-.35*k,y+1.46,1*k,.82);stemma(g,x,y+1.02,f+.02,.22*k)}
const barra=(g,z,c)=>{const p=new Pz();p.b(.1,.13,z,0,0,0,c).b(.05,.05,z*.96,0,.03,0,K.ne);for(const s of[-1,1])p.c(.035,.3,0,0,s*z*.42,K.in_,'x');return p.m(g)};

// ---------- insaccatrici ----------
// sacco: funzione che crea un sacco; mis = misure del sacco pieno
function vffs(S,tipo,sacco,mis){
  const o={mf50:{r:.07,w:.42,h:1.7,hp:2.2,x0:-1.05,x1:.85,z0:-1.12,z1:1.12,k:.72,yj:.92},mf52:{r:.1,w:.5,h:1.8,hp:2.3,x0:-1.15,x1:.9,z0:-1.25,z1:1.25,k:.8,yj:1},mf52v:{r:.09,w:.55,h:1.95,hp:2.35,x0:-1.15,x1:.9,z0:-1.25,z1:1.25,k:.8,yj:1},mf60v:{r:.19,w:.9,h:2.42,hp:3.4,x0:-1.45,x1:1.1,z0:-1.6,z1:1.5,k:1.05,yj:1.25},mf54:{r:.15,w:.62,h:1.95,hp:2.32,x0:-1.25,x1:.95,z0:-1.42,z1:1.42,k:.9,yj:1.06},mf58:{r:.19,w:.8,h:2.3,hp:2.95,x0:-1.35,x1:1.05,z0:-1.45,z1:1.42,k:1,yj:1.16},mf60:{r:.21,w:.9,h:2.42,hp:3.55,x0:-1.45,x1:1.1,z0:-1.6,z1:1.5,k:1.12,yj:1.3}}[tipo];
  const g=gruppo(),p=new Pz(),{r,w,h,hp,yj}=o,xt=.22,bl=K.ac,inox=tipo==='mf52v'||tipo==='mf60v',chiaro=inox||tipo==='mf50'||tipo==='mf60';
  soppalco(p,o.x0,o.x1,o.z0,o.z1,hp,K.in_,chiaro?K.in_:K.ar,['mf50','mf52','mf54'].includes(tipo));stemma(g,(o.x0+o.x1)/2,hp-.09,o.z1+.066,.3);stemma(g,o.x1+.066,hp-.09,0,.3,Math.PI/2);const campane=inox?vuoto(p,g,tipo==='mf52v'?S.o.campana:1,tipo==='mf52v'):null;scala(p,-.6,o.z0-.09,hp,chiaro?K.in_:K.ar);dosatore(p,g,xt,hp+.02,o.k,S.o.dosa);
  // corpo: basamento, fianchi con ante, piastra e traverse
  p.b(1.5,.1,w+.62,-.55,.1,0,bl);for(const x of[-1.2,.1])for(const s of[-1,1])piedino(p,x,s*(w/2+.36),.1);
  for(const s of[-1,1]){const z=s*(w/2+.17);p.b(1.1,h-.2,.26,-.62,h/2+.05,z,K.in_).b(1.12,.05,.3,-.62,h-.03,z,bl).b(.014,h-.3,.27,-.62,h/2+.05,z,K.sc);const f=z+s*.133;
    // due ante: vetro scuro in alto, lamiera e griglia in basso
    for(const i of[-1,1]){const x=-.62+i*.265;p.b(.5,h-.34,.014,x,h/2+.05,f,'#cacfd4').b(.3,h*.42,.012,x,h*.6,f+s*.006,'#1d2733').b(.33,h*.42+.03,.008,x,h*.6,f+s*.0065,K.ne).b(.025,.16,.03,x-i*.21,h*.48,f+s*.016,K.ne);for(const y of[.35,h*.55,h-.3])p.b(.025,.08,.03,x+i*.245,y,f+s*.01,K.ne);if(s>0)griglia(p,x,.42,f+.01,.26,.16,'#cacfd4')}
    if(s>0)avviso(p,-.355,h*.31,f+.01,.09)}
  marchio(g,-.62,h-.1,w/2+.312,.34);stemma(g,-.885,h*.68,w/2+.322,.2);aria(p,-1.02,h+.03,w/2+.12);p.b(.06,h-.3,w+.1,-1.12,h/2+.05,0,K.sc).b(.1,.12,w+.6,-.05,h-.1,0,bl).b(.1,.1,w+.6,-.05,.55,0,bl);
  // tubo formatore, collare, saldatura verticale e cinghie di traino
  p.c(r,hp-yj-.35,xt,(hp+yj+.35)/2,0,K.in_,'y',r,28).c(r*1.05,.32,xt,yj+1.05,0,K.ac,'y',r*2.05,28).c(r*2.1,.025,xt,yj+1.22,0,K.gr,'y',r*2.1,28);for(const s of[-1,1])p.l3([xt-r*2,yj+1.2,s*r*1.6],[xt-r*3.2,h+.1,s*w*.46],[xt-r*.6,h+.1,s*w*.46],.01,K.in_);
  // colonne guida, traverse delle ganasce, codificatore, tubi dell'aria
  for(const s of[-1,1]){const z=s*(w/2+.12);p.c(.022,h-.7,xt+r+.24,h/2+.28,z,K.bi,'y',.022,12).a([-.05,yj+.12,s*(w/2+.06)],[xt+r+.3,yj+.12,s*(w/2+.06)],.022,'#dcdfe2').a([-.05,yj-.12,s*(w/2+.06)],[xt+r+.3,yj-.12,s*(w/2+.06)],.022,'#dcdfe2').b(.1,.34,.1,xt+r+.24,yj,s*(w/2+.07),K.in_).c(.05,.04,xt+r+.3,yj,s*(w/2+.07),K.gr,'x');cilindro(p,[-.12,yj+.02,s*w*.3],[xt-r-.16,yj+.02,s*w*.3],.03);
    for(let i=0;i<3;i++)p.tb([[-.05,h-.12,s*(w/2-.02-.05*i)],[xt+.1,h-.28-.07*i,s*(w/2+.05)],[xt+r+.16,yj+.6-.05*i,s*(w/2-.02)],[xt+r*.6,yj+.42+.06*i,s*(r+.13)]],.008,i===1?K.ar:K.az)}
  p.b(.14,.16,.12,xt-.32,h-.24,w*.22,K.ne).b(.2,.03,.03,xt-.2,h-.18,w*.22,K.in_).b(xt+r+.3,.05,.05,(xt+r+.2)/2,h-.1,w/2+.22,K.in_).b(xt+r+.3,.05,.05,(xt+r+.2)/2,h-.1,-w/2-.22,K.in_);
  if(['mf58','mf60','mf60v'].includes(tipo)){p.tb([[xt+r*.7,hp-.42,0],[xt+.52,hp-.36,.1],[xt+.62,hp-.55,.42],[xt+.3,hp-.6,w/2+.2],[-.3,hp-.42,w/2+.05],[-.72,h+.24,.1]],.05,K.ch,12);p.b(.3,.22,.26,-.72,h+.16,.1,K.ch);motore(p,-.72,h+.36,.1,'y',.8)}
  if(tipo==='mf50'||tipo==='mf54')for(const y of[1.95,1.66])p.b(.1,.18,.24,o.x1+.02,y-.35,o.z1-.18,K.ne).b(.01,.1,.16,o.x1+.076,y-.33,o.z1-.18,'#7fc4ee');
  p.b(.07,.55,.09,xt+r+.07,yj+.62,0,K.ne).b(.12,.1,.12,xt+r+.17,yj+.62,0,K.gi);
  for(const s of[-1,1]){const z=s*(r+.055);p.b(.1,.42,.05,xt,yj+.62,z,K.ne);for(const y of[-.21,.21])p.c(.045,.1,xt,yj+.62+y,z,K.sc,'x');p.b(.1,.12,.16,xt-.02,yj+.62,s*(r+.17),bl);motore(p,xt-.2,yj+.85,s*(r+.2),'x',.8)}
  // bobina, rulli di rinvio e film
  const rb=[o.x0-.02,.72];p.c(.3,w,...rb,0,S.col,'z',.3,30).c(.05,w+.3,...rb,0,K.gr,'z').c(.19,w+.004,...rb,0,'#ffffff','z',.19,30);for(const s of[-1,1])p.t([rb[0],rb[1],s*(w/2+.1)],[-1.05,.4,s*(w/2+.1)],.07,bl);motore(p,rb[0]+.05,rb[1],-w/2-.28,'z',.9);
  const giro=[[rb[0]-.28,.8],[rb[0]-.12,1.35],[rb[0]+.16,1.6],[-1,h+.12],[-.35,h+.2],[xt-r*1.6,yj+1.2]];giro.slice(1).forEach((b,i)=>{const a=giro[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);p.b(l,.006,w*.96,(a[0]+b[0])/2,(a[1]+b[1])/2,0,S.col,0,0,Math.atan2(b[1]-a[1],b[0]-a[0]));if(i<4)p.c(.035,w+.12,b[0],b[1]-.035,0,K.in_,'z')});
  quadro(p,g,-.35,-o.w/2-.72,.95,Math.min(1.85,hp-.4),.36);
  // braccio con schermo verso chi lavora
  p.a([-.2,1.78,w/2+.26],[.3,1.78,w/2+.42],.028,'#cacfd4',12).b(.09,.1,.09,.3,1.78,w/2+.42,K.ne);pannello(p,g,.34,1.5,w/2+.46,{ry:.3,l:.42});
  if(tipo==='mf58'&&S.o.giostra){const c=gruppo(g,-.45,h+.5,0),k=new Pz();k.c(.09,.16,0,0,0,bl).c(.05,.7,0,-.35,0,K.gr);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,x=Math.cos(a)*.62,z=Math.sin(a)*.62;k.t([0,0,0],[x,0,z],.07,bl).c(.1+.03*i,.62,x,-.22,z,K.in_,'y',.1+.03*i,24).c(.11+.03*i,.16,x,.02,z,K.ac,'y',.2+.04*i,24)}k.m(c);g.userData.giostra=c}
  const porte=gruppo(g),a=new Pz(),xv=xt+r+.36,hv=yj+.95;for(const z of[-w/2-.28,0,w/2+.28])a.b(.045,hv-.62,.045,xv,(hv+.62)/2,z,bl);for(const y of[.64,hv])a.b(.045,.045,w+.6,xv,y,0,bl);for(const s of[-1,1]){a.b(xv-.05,.045,.045,xv/2,hv,s*(w/2+.28),bl).a([xv+.05,.85,s*.09],[xv+.05,hv-.3,s*.09],.013,K.bi,10);for(const y of[.8,hv-.2])a.b(.04,.07,.05,xv+.02,y,s*(w/2+.25),K.ne)}a.m(porte);stemma(porte,xv+.012,hv-.2,-w*.27,.24,Math.PI/2);
  lastra(porte,.012,hv-.64,w+.56,xv,(hv+.64)/2,0,M.vetro);for(const s of[-1,1])lastra(porte,xv-.02,hv-.64,.012,xv/2+.02,(hv+.64)/2,s*(w/2+.28),M.vetro);porte.visible=!S.o.aperta;
  p.m(g);const ba=[-1,1].map(()=>barra(g,w+.1,K.sc)),s=sacco();s.rotation.order='ZYX';g.add(s);const L=mis.lung;
  g.userData.anima=(f,dt)=>{const c=Math.min(1,Math.max(0,(f-.62)/.08)),ap=f>.82?Math.min(1,(f-.82)/.08):0,ch=c-ap;ba.forEach((b,i)=>b.position.set(xt+(i?1:-1)*(.3-.21*ch),yj,0));
    const cade=Math.max(0,(f-.8)/.2),pi=Math.min(1,f/.6),k=cade*cade*(3-2*cade);s.visible=f>.04;s.scale.set(.25+.75*pi,.35+.65*pi,1);s.rotation.z=Math.PI/2*(1-k);const yv=yj-.03-L*s.scale.x/2;s.position.set(xt+(.28)*k,yv+(.42+mis.alt/2-yv)*k,0);if(g.userData.giostra)g.userData.giostra.rotation.y+=dt*.25;campane?.(f)};
  return g}
// campane del vuoto lungo l'uscita: scendono sulla confezione, tolgono l'aria, risalgono
function vuoto(p,g,n,piccola){
  const x0=piccola?1.35:2.05,x1=piccola?2.95:3.85,z=piccola?.42:.62,h=piccola?1.75:2.1,xs=n>1?[x0+.42,x1-.42]:[(x0+x1)/2];for(const x of[x0,x1])for(const s of[-1,1])p.b(.07,h,.07,x,h/2,s*z,K.in_);p.b(x1-x0+.1,.3,2*z+.1,(x0+x1)/2,h,0,K.ch);marchio(g,(x0+x1)/2,h,z+.06,.36);for(const x of[x0,x1])for(const s of[-1,1])piedino(p,x,s*z,.06);torretta(p,x0+.1,h+.15,-z+.1);avviso(p,x1-.18,h,z+.056,.1);aria(p,x0+.12,.7,z-.04);p.tb([[x1-.35,.42,-z+.05],[x1-.1,.9,-z+.02],[x1-.12,h-.35,-z+.12],[(x0+x1)/2,h-.2,-.1],[(x0+x1)/2,h-.35,0]],.035,K.ch,10);for(const s of[-1,1])p.b(x1-x0,.05,.05,(x0+x1)/2,.55,s*z,K.in_);p.c(.13,.5,x1-.25,.3,-z+.05,K.bl,'x').b(.5,.3,.3,x0+.4,.25,-z+.1,K.sc);
  const c=xs.map(x=>{const k=new Pz(),l=piccola?.3:.62;k.b(2*l,.34,piccola?.5:.8,0,.17,0,K.in_).b(2*l+.06,.04,piccola?.56:.86,0,.02,0,K.ne).c(.04,.5,0,.55,0,K.gr).b(l,.2,.01,0,.19,(piccola?.5:.8)/2+.006,'#bcd9ee');const o=k.m(g);o.position.set(x,1.1,0);return o});return f=>c.forEach((o,i)=>{const t=(f+i*.5)%1;o.position.y=1.16-.12*Math.sin(Math.min(1,t*1.4)*Math.PI)})}
function tube(S,sacco,mis){
  const g=gruppo(),p=new Pz(),hp=3.52;soppalco(p,-2.05,.3,-1.1,1.1,hp,K.in_,K.in_);stemma(g,-.87,hp-.09,1.166,.3);scala(p,.02,-1.2,hp,K.in_);dosatore(p,g,-1,hp+.02,.95,S.o.dosa);
  // bobina grande con sollevatore
  p.c(.71,.78,-3.42,.95,0,S.col,'z',.71,40).c(.48,.785,-3.42,.95,0,'#ffffff','z',.48,40).c(.07,1.15,-3.42,.95,0,K.gr,'z');for(const s of[-1,1])p.b(.1,.95,.08,-3.42,.48,s*.52,K.in_).b(.8,.07,.12,-3.42,.04,s*.52,K.in_).t([-3.42,.9,s*.52],[-2.95,2.05,s*.5],.07,K.in_);p.b(.12,.12,1.1,-2.95,2.08,0,K.in_);motore(p,-3.1,2.2,0,'z',1.1);p.an(.13,.014,-3.42,.95,.64,K.ne).an(.05,.014,-3.42,.95,.64,K.ne);for(let i=0;i<3;i++){const a=i*2.094;p.a([-3.42,.95,.64],[-3.42+.13*Math.cos(a),.95+.13*Math.sin(a),.64],.009,K.ne,6)}for(const x of[-3.75,-3.1])for(const s of[-1,1])bullone(p,x,.082,s*.52);p.t([-3.42,1.02,.52],[-3.1,2.1,.4],.02,K.ne);
  // svolgitore e corpo a tre stazioni
  p.b(.85,2.05,1.35,-2.52,1.1,0,K.in_).b(.7,.85,.014,-2.52,.62,.682,'#cacfd4').b(.7,.95,.012,-2.52,1.58,.68,'#93b3cc').b(.76,.04,.02,-2.52,1.08,.684,K.ac).b(.03,.16,.03,-2.22,1.15,.7,K.ne);for(const y of[.4,.9,1.3,1.9])p.b(.03,.08,.03,-2.86,y,.69,K.ne);griglia(p,-2.52,.4,.69,.4,.18,'#cacfd4');avviso(p,-2.52,.8,.692,.1);aria(p,-2.85,2.18,.45);catena(p,[[-2.2,2.18,-.4],[-1.7,2.72,-.4],[-1,2.8,-.4],[-.55,2.62,-.4]]);torretta(p,-2.85,2.12,-.5);for(const y of[.8,1.2,1.6])p.c(.04,.9,-3,y,0,K.gr,'z');
  p.b(2.05,.12,1.5,-1.03,.12,0,K.in_).b(2.05,.14,1.5,-1.03,2.24,0,K.in_).b(2.05,2,.06,-1.03,1.2,-.7,K.ch);for(const x of[-2.03,-1.35,-.68,-.02])for(const z of[-.72,.72])p.b(.07,2.1,.07,x,1.2,z,K.in_);
  p.b(.6,.28,.4,-1.7,2.45,-.2,K.bl).c(.16,.4,-.35,2.5,-.25,K.bl,'x').c(.22,.12,-.62,2.5,-.25,K.ne,'x');p.c(.11,.75,-1,1.95,0,K.in_,'y',.16,24).c(.16,.9,-1,2.85,0,K.in_,'y',.3,24);
  for(const x of[-1.7,-1,-.3])for(const s of[-1,1])p.t([x+s*.22,2.1,-.35],[x+s*.25,1.5,-.05],.045,K.sc).c(.045,.12,x+s*.25,1.5,-.02,K.bl,'z');for(const x of[-1.7,-1,-.3])for(const s of[-1,1]){cilindro(p,[x+s*.3,1.95,-.5],[x+s*.27,1.52,-.16],.022);p.tb([[x+s*.25,2.15,-.45],[x+s*.36,1.95,-.3],[x+s*.33,1.7,-.12],[x+s*.27,1.55,-.08]],.008,s>0?K.az:K.ar)}for(const x of[-1.45,-.68])p.c(.018,1.7,x,1.2,.55,K.bi,'y',.018,10);p.b(1.9,.09,.09,-1,2.08,-.36,K.sc);p.b(.44,.09,.24,-1.7,.62,0,K.ne).b(.46,.1,.22,-.3,1.62,-.18,K.ne);
  quadro(p,g,.62,-.95,.8,1.9,.45);pannello(p,g,.42,1.5,.92,{alto:2.5,zc:.72});
  const porte=gruppo(g),a=new Pz();for(const x of[-2,-1.36,-1.34,-.7,-.68,-.05])a.b(.03,1.85,.03,x,1.2,.77,K.gr);for(const y of[.28,2.13])a.b(1.96,.035,.03,-1.03,y,.77,K.gr);for(const x of[-1.44,-.78,-.13])a.a([x,.6,.815],[x,1.8,.815],.012,K.bi,10);for(const x of[-1.99,-1.35,-.69])for(const y of[.5,1.9])a.b(.05,.07,.03,x+.02,y,.785,K.ne);a.m(porte);stemma(porte,-1.7,1.9,.778,.2);stemma(porte,-.36,1.9,.778,.2);lastra(porte,1.95,1.85,.012,-1.03,1.2,.77,M.vetro);porte.visible=!S.o.aperta;marchio(g,-1.03,2.24,.755,.42);marchio(g,-2.52,1.7,.69,.4);
  p.m(g);const s=[0,1,2,3].map(()=>{const x=sacco();x.rotation.order='YXZ';g.add(x);return x}),L=mis.lung,yb=.68;
  g.userData.anima=f=>{const m=Math.max(0,(f-.72)/.28),k=m*m*(3-2*m),pi=Math.min(1,f/.6);[[-2.3,.1],[-1.7,.1],[-1,.12+.88*pi],[-.3,1]].forEach(([x,pn],i)=>{const o=s[i],giu=i===3?k:0,sp=i===2?pn:i===3?1:i===1?.1:.08;o.visible=i>0||m>0;o.scale.set(1,sp,1);
      o.rotation.set(0,0,0);o.quaternion.setFromEuler(new T.Euler(0,Math.PI/2*(1-giu),Math.PI/2*(1-giu),'YZX'));o.position.set(x+.7*k*(i===3?.42:1),(yb+L/2)*(1-giu)+(.62+mis.alt/2)*giu,0)})};
  return g}
function dr(S,sacco,mis,maniera){
  const g=gruppo(),p=new Pz(),netto=S.o.netto,y0=1.62,i=K.in_;
  for(const s of[-1,1])p.b(1,.09,.1,-.1,.06,s*.5-.25,i);p.b(.14,y0+.5,.12,-.42,(y0+.5)/2,-.72,i).b(.14,y0+.5,.12,.22,(y0+.5)/2,-.72,i).b(.78,.5,.05,-.1,1,-.72,K.ch).b(.6,.08,.75,-.1,y0+.45,-.4,i);
  p.c(.14,.3,0,y0-.05,0,i,'y',.2,24).c(.2,.42,0,y0+.3,0,i,'y',.36,4,Math.PI/4).b(.62,.13,.1,0,y0+.18,.36,K.ch);for(let k=0;k<5;k++)p.c(.017,.03,-.22+k*.09,y0+.18,.42,[K.ve,K.ro,K.gi,K.bl,K.ch][k],'z');p.c(.032,.05,.24,y0+.18,.425,K.ro,'z').b(.26,.2,.04,-.2,y0+.44,.36,K.ne).b(.21,.14,.01,-.2,y0+.44,.385,'#7fc4ee');
  for(const s of[-1,1])p.b(.05,.12,.22,s*.17,y0-.16,0,K.sc).c(.03,.16,s*.27,y0-.1,0,K.bl,'x'); // pinze del sacco
  let y=y0+.52;if(netto){p.b(.78,.92,.72,0,y+.46,0,K.ch).b(.6,.6,.015,0,y+.5,.367,i).b(.16,.04,.04,0,y+.6,.385,K.ne);marchio(g,0,y+.78,.38,.36);y+=.92;p.b(.42,.3,.42,0,y+.15,0,i);motore(p,-.32,y+.15,0,'x',.9);y+=.3;p.c(.2,.72,0,y+.36,0,i,'y',.68,4,Math.PI/4).b(1,.04,1,0,y+.74,0,K.sc);for(const x of[-.25,0,.25])p.c(.06,.06,x,y+.79,0,i);p.b(.05,.45,.08,0,y+.42,.34,K.ne,-.5)}
  else{p.c(.16,1.25,-.45,y+.12,0,i,'x').c(.17,.03,.18,y+.12,0,K.gr,'x');motore(p,-1.12,y+.12,0,'x',1.2);p.c(.2,.6,-.7,y+.55,0,i,'y',.55,4,Math.PI/4).b(.82,.04,.82,-.7,y+.87,0,K.sc);marchio(g,-.7,y+.62,.36,.3)}
  cilindro(p,[-.42,y0+.12,-.3],[-.16,y0-.1,-.05],.03);cilindro(p,[.22,y0+.12,-.3],[.16,y0-.1,-.05],.03);aria(p,-.42,1.12,-.66);for(let i=0;i<3;i++)p.tb([[-.1+.05*i,1.1,-.66],[-.3,1.35+.05*i,-.5],[-.34,y0-.02,-.25],[-.26,y0-.1,-.04]],.008,i===1?K.ar:K.az);griglia(p,-.1,.85,-.69,.4,.1);p.b(.16,.05,.22,.42,.03,.62,K.gi).b(.12,.03,.14,.42,.065,.6,K.ne).tb([[.42,.05,.5],[.3,.02,.2],[.1,.03,-.3],[.2,.2,-.66]],.01,K.ne);for(const x of[-.42,.22])for(const s of[-1,1])bullone(p,x+s*.045,.12,-.66);
  // chiusura lungo il nastro
  p.b(.1,1.5,.1,1.05,.75,-.55,i).b(.1,1.5,.1,1.85,.75,-.55,i).b(.95,.06,.5,1.45,.05,-.55,i);const yc=.4+mis.lung-.05;
  if(S.o.chiude==='cuce'){p.b(.3,.12,.55,1.45,yc+.02,-.3,K.sc).b(.2,.3,.16,1.45,yc,-.02,K.bl).b(.14,.05,.2,1.45,yc-.1,.06,i).b(.9,.08,.1,1.45,1.5,-.55,i);motore(p,1.45,yc+.25,-.1,'y',.9);p.c(.014,.6,1.45,1.8,-.55,K.gr).b(.5,.02,.02,1.45,2.1,-.55,K.gr);for(const s of[-1,1])p.c(.085,.17,1.45+s*.2,1.64,-.55,'#f4f1e8','y',.06)}
  else{for(const s of[-1,1])p.b(.95,.12,.06,1.45,yc,s*.09,K.sc).b(.95,.03,.05,1.45,yc-.075,s*.075,K.gi).b(1.05,.2,.12,1.45,yc+.05,s*.2,i);p.b(.5,.3,.3,1.45,yc+.32,-.2,K.ch);motore(p,1.05,yc+.35,-.2,'x')}
  for(const s of[-1,1])p.b(2.1,.12,.03,1.05,.52,s*.24,i).b(.03,.25,.03,.3,.42,s*.24,i).b(.03,.25,.03,1.8,.42,s*.24,i);
  p.b(.6,.75,.45,-.75,.38,.75,K.le);for(let k=0;k<6;k++)p.b(.36,.015,.42,-.75,.77+k*.016,.75,k%2?'#ffffff':S.col); // sacchi vuoti pronti
  p.m(g);const s=sacco();g.add(s);s.rotation.z=Math.PI/2;const o=persona();o.position.set(-.05,0,.78);o.rotation.y=Math.PI/2;g.add(o);
  g.userData.anima=f=>{const pi=Math.min(1,f/.8);s.scale.set(.75+.25*pi,.3+.7*pi,1);s.position.set(0,.42+mis.lung*s.scale.x/2,0);o.userData.passo(0,f<.25||f>.9);o.position.x=f<.2?-.3+.25*f/.2:f>.9?-.05-.25*(f-.9)/.1:-.05};return g}
function riempiMano(S,sacco,mis){
  const g=gruppo(),p=new Pz();for(const x of[-.5,.5])for(const z of[-.5,.5])p.b(.08,2,.08,x,1,z,K.in_);p.b(1.1,.08,1.1,0,2,0,K.in_).c(.16,.75,0,2.3,0,K.in_,'y',.62,4,Math.PI/4).c(.14,.4,0,1.72,0,K.in_).b(.7,.06,.6,0,.72,0,K.gr);p.m(g);
  const s=sacco();s.rotation.z=Math.PI/2;g.add(s);const o=persona();o.position.set(0,0,.85);o.rotation.y=Math.PI/2;o.userData.passo(0,1);g.add(o);g.userData.anima=f=>{s.scale.set(.5+.5*f,.4+.6*f,1);s.position.y=.75+mis.lung/2*s.scale.x};return g}

// ---------- persone ----------
function persona(){
  const g=gruppo(),br=[],ga=[],arto=(x,y,z,f)=>{const a=gruppo(g,x,y,z),p=new Pz();f(p);p.m(a);return a};
  for(const s of[-1,1])ga.push(arto(0,.88,s*.1,p=>p.c(.075,.84,0,-.42,0,'#26334d','y',.09).b(.27,.09,.11,.05,-.84,0,K.ne)));
  const p=new Pz();p.c(.15,.58,0,1.16,0,'#2f6fc4','y',.2).c(.2,.05,0,1.2,0,K.gi,'y',.2).c(.055,.1,0,1.5,0,K.pe);p.m(g);
  for(const s of[-1,1])br.push(arto(0,1.4,s*.235,p=>p.c(.05,.55,0,-.26,0,'#2f6fc4','y',.062).b(.1,.12,.07,0,-.57,0,K.ne)));
  const t=new T.Mesh(new T.SphereGeometry(.125,20,14),mat(K.pe));t.position.y=1.62;const k=new T.Mesh(new T.SphereGeometry(.145,20,10,0,Math.PI*2,0,Math.PI/2),mat('#ffd21f',{roughness:.4}));k.position.y=1.65;t.castShadow=k.castShadow=true;g.add(t,k);
  g.userData.passo=(f,porta)=>{ga[0].rotation.z=Math.sin(f)*.5;ga[1].rotation.z=-Math.sin(f)*.5;br.forEach((a,i)=>a.rotation.z=porta?1.25:Math.sin(f+i*Math.PI)*.4)};return g}

// ---------- PCA SMART e SMART PRO: stessi pezzi della demo, in millimetri con z in alto ----------
const lin=x=>Math.pow(x/255,2.2),tieni={};
function geo(n,ox=0,oy=0,oz=0){
  if(tieni[n])return tieni[n];const m=MODELLO[n],by=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,p=new Int16Array(by(m.p)),P=new Float32Array(p.length);for(let i=0;i<p.length;i+=3){P[i]=p[i]/10-ox;P[i+1]=p[i+1]/10-oy;P[i+2]=p[i+2]/10-oz}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(new Int8Array(by(m.n)),v=>v/127),3));g.setAttribute('color',new T.BufferAttribute(Float32Array.from(new Uint8Array(by(m.c)),lin),3));g.setIndex(new T.BufferAttribute(new Uint32Array(by(m.i)),1));g.userData.tieni=1;return tieni[n]=g}
function lineaPro(corta){const k='pro'+corta;if(tieni[k])return tieni[k];const g=geo('linea').clone(),p=g.attributes.position,X=[...Array(p.count).keys()].map(i=>p.getX(i)),pressa=i=>p.getZ(i)>960&&X[i]<-900,ix=[...g.index.array],o=[];
  for(let i=0;i<ix.length;i+=3)if(!corta||Math.max(X[ix[i]],X[ix[i+1]],X[ix[i+2]])>-1225&&![0,1,2].some(j=>pressa(ix[i+j])))o.push(ix[i],ix[i+1],ix[i+2]);X.forEach((x,i)=>p.setX(i,corta?Math.max(-1225,x):x<-1550?-1550+(x+1550)*1200/1015:x));g.setIndex(o);g.userData.tieni=1;return tieni[k]=g}
function allumina(n){const k='al'+n;if(tieni[k])return tieni[k];const g=geo(n).clone(),a=g.attributes.color.array,l=[202,207,212].map(lin);for(let i=0;i<a.length;i+=3)if(a[i+2]>.2&&a[i]<.05)a.set(l,i);g.userData.tieni=1;return tieni[k]=g}
// scatole [lx,ly,lz,x,y,z,colore] con z in alto, in mm
const scatole=l=>{const p=new Pz();for(const [a,b,h,x,y,z,c] of l)p.b(a,b,h,x,y,z,c);return p};
const nodo=(g,x=0,y=0,z=0)=>gruppo(g,x,y,z),pezzo=(e,g)=>{const o=new T.Mesh(e,M.v);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const mm=(g,x=0,z=0)=>{const r=gruppo(g,x,0,z);r.scale.setScalar(.001);r.rotation.x=-Math.PI/2;return r};
const vent=(xs,ys,z)=>xs.flatMap(x=>ys.flatMap(y=>[[76,76,34,x,y,z+17,K.ne],[24,24,60,x,y,z+60,'#b9bec3']]));
const rulliMM=(p,xs,y,l)=>{for(const x of xs)p.c(38,l,x,y,562,'#dcdfe2','y',38,10)};
function smart(S,mis,G){
  const g=gruppo(),pro=S.m.impila==='pro',R=REGOLE.rulli(S),mag=REGOLE.magazzino(S),r=mm(g,-G.xc,.222),z=R?{mac:565,linea:243,piano:600,riposo:-450,sopra:-250}:{mac:0,linea:0,piano:0,riposo:-150,sopra:0},larg=mis.larg*1000,lung=mis.lung*1000,alt=mis.alt*1000;
  const mac=nodo(r,0,0,z.mac),li=nodo(r,0,0,z.linea);pezzo(geo('quadro'),nodo(r,mag?1130:S.o.prot?-200:pro?430:0,mag?-850:0));pezzo(geo('fisso'),mac);pezzo(pro?lineaPro(R?0:1):geo('linea'),li);
  if(!(pro&&!R)){const l=Math.min(502,larg);pezzo(geo('guidaA'),li).position.y=(502-l)/2;pezzo(geo('guidaB'),li).position.y=-(502-l)/2;pezzo(geo('rullo'),li).position.z=alt-243}
  const co=nodo(mac),br=nodo(co);pezzo(pro?allumina('colonna'):geo('colonna'),co);pezzo(pro?allumina('braccio'):geo('braccio'),br);
  if(pro){const c='#2b2f34';scatole([[210,210,420,-817,1072,1960,K.gr],[170,170,172,-817,1072,2256,c]]).m(mac);scatole([[160,170,170,1880,920,2907,K.gr],[300,150,150,2110,920,2907,c]]).m(co);scatole([[430,117,90,1664,-1249,2010,'#cacfd4']]).m(br)}
  const te=nodo(br);pezzo(geo('testata'),te);const pi=nodo(te,1650,-850),ap=Math.max(.8,Math.min(1.7,(larg/2-3)/172));pezzo(geo('corpo',1650,-850),pi).scale.x=ap;pezzo(geo('pinza',1650,-850),pi);const pr=pezzo(geo('pressore',1650,-850),pi),fd=pezzo(geo('forcaDx',1822,-850,1462),pi),fs=pezzo(geo('forcaSx',1478,-850,1462),pi);fd.position.z=fs.position.z=1462;fd.position.x=172*ap;fs.position.x=-172*ap;
  const forche=S.o.testa==='forche',base=forche?1188:1310-alt;if(!forche){fd.visible=fs.visible=pr.visible=false;const a=Math.min(260,larg/2-45),b=Math.min(400,lung/2-50),ys=b>230?[-b,0,b]:[-b,b];scatole([...vent([-a,a],ys,0),...ys.map(y=>[2*a+40,40,30,0,y,100,'#b9bec3']),[40,2*b+40,30,0,0,130,'#b9bec3'],[180,260,24,0,0,155,K.bl]]).m(nodo(pi,0,0,base+alt))}
  if(R){const b=[];for(const [x,y] of [[-817,1072],[-817,-745],[2335,1072],[2335,525]])b.push([270,270,565,x,y,282.5,K.gr]);for(const x of [-2480,-1500,-620,320])for(const y of [-150,594])b.push([90,90,243,x,y,121.5,'#b9bec3']);scatole(b).m(r)}
  if(mag)magazzinoMM(r,pro&&!S.o.falda);if(mag&&S.o.falda)stazione(r);
  g.userData={tipo:'presa',magZ:mag?(pro&&!S.o.falda?2.815:4.318)-G.pal[0][1]:0,
    // p = parte del ciclo; tempi misurati sul video della macchina. d = posto del sacco nel riferimento della macchina, y del fondo del sacco
    ciclo(p,d,mano,ferma){
      const s=(a,b)=>{const u=Math.max(0,Math.min(1,(p-a)/(b-a)));return ferma?0:u*u*(3-2*u)},scende=s(.08,.185),chiude=s(.187,.21),alza=s(.237,.345),va=s(.395,.578),gira=s(.4,.53),cala=s(.553,.68),apre=s(.687,.711),cade=s(.69,.718),risale=s(.741,.88),torna=s(.85,1),gira2=s(.86,.985),prep=s(.9,.95),att=s(.9,1);
      const cx=(d.x+G.xc)*1000,cy=222-d.z*1000,cz=d.y*1000,gz=base+z.mac,presa=807+z.linea-gz,st=forche?45:15,posa=Math.max(-1015,Math.min(615,cz+st-gz)),alto=Math.max(z.sopra,Math.min(615,cz+35+alt-gz)),yy=Math.max(cy,-885);
      const X=-1678+(Math.min(cx,1790)-1650+1678)*(va-torna),Y=850+222+(yy-222)*(va-torna),A=Math.PI/2*(1-(d.lungo?0:1)*(gira-gira2)),Z=z.riposo+(presa-z.riposo)*scende+(alto-presa)*alza+(posa-alto)*(cala-risale)+(z.riposo-alto)*att;
      co.position.x=X;te.position.y=Y;pi.rotation.z=A;br.position.z=Z;const fo=(-32+32*chiude-15*apre-17*prep)*Math.PI/180;fd.rotation.y=fo;fs.rotation.y=-fo;pr.position.z=-Math.max(0,Math.min(80,162-alt))*(chiude-risale);
      mano.visible=!ferma&&p<=.72;if(!mano.visible)return;const h=alt/2000; // il sacco sta fermo sul nastro, poi segue la pinza, poi cade
      if(p<.21){mano.position.set(-.028-G.xc,(807+z.linea)/1000+h,0);mano.rotation.y=0}else if(p<.69){mano.position.set((1650+X)/1000-G.xc,(gz+Z)/1000+h,.222-(Y-850)/1000);mano.rotation.y=A-Math.PI/2}else{mano.position.set(d.x,(cz+st*(1-cade))/1000+h,d.z);mano.rotation.y=d.lungo?0:Math.PI/2}}};
  return g}
// magazzino dei pallet vuoti con catene; dal disegno a pagina 9 (lungo) e 15 (corto)
const CATENE=[942.5,1668.5];
function magazzinoMM(r,corto){
  const dy=corto?1503:0,mag=-4096+dy,b=[],gr=K.gr,bl=K.bl;
  for(const x of CATENE){b.push([60,3660-dy,90,x,-2945+dy/2,540,bl],[34,1300,40,x,-465,540,bl],[60,110,110,x,-4760+dy,530,K.sc]);for(const y of corto?[-1500]:[-1500,-2300,-3100])b.push([80,80,545,x,y,272.5,gr],[150,150,16,x,y,8,bl])}
  for(const y of corto?[-1500]:[-1500,-2300,-3100])b.push([726,60,60,1305,y,420,gr]);b.push([800,50,50,1305,-4760+dy,530,K.in_],[260,150,150,1830,-4760+dy,530,bl]);
  for(const x of [560,1980])for(const y of [-3420+dy,-4772+dy])b.push([90,90,2100,x,y,1050,gr],[170,170,16,x,y,8,bl]);for(const y of [-3420+dy,-4772+dy])for(const z of [300,2060])if(y<mag||z>400)b.push([1420,80,80,1270,y,z,gr]);for(const x of [560,1980])for(const z of [300,2060])b.push([80,1270,80,x,mag,z,gr]);
  b.push([30,1270,900,505,mag,1560,K.ro],[60,260,2300,2060,mag,1559,bl],[60,260,2300,430,mag,1559,bl]);for(const s of [-1,1])b.push([60,900,120,1270+s*640,mag,820,bl]);
  pila(b,1270,mag,600,8,1);scatole(b).m(r)}
function pila(b,x,y,z,n,gira){for(let i=0;i<n;i++){const h=z+i*144;for(let j=0;j<5;j++)b.push(gira?[1200,120,22,x,y-340+j*170,h+133,K.le]:[120,1200,22,x-340+j*170,y,h+133,K.le]);for(const s of [-340,0,340])b.push(gira?[1200,100,100,x,y+s,h+60,'#bd8f58']:[100,1200,100,x+s,y,h+60,'#bd8f58'])}}
function stazione(r){ // posa del foglio sul fondo
  const gr=K.gr,in_='#b9bec3',bl=K.bl,ro=K.ro,b=[];
  for(const y of [-1627,-3286]){for(const x of [431,2230,3868])b.push([90,90,1480,x,y,740,gr],[160,160,16,x,y,8,bl]);b.push([3527,90,90,2150,y,1480,gr])}for(const x of [431,3868])b.push([90,1570,90,x,-2456,1480,gr]);
  b.push([90,636,90,2230,-2923,1480,gr],[90,611,90,2230,-1976.5,1480,gr]);for(const y of [-2282,-2605])b.push([3437,70,60,2150,y,1555,in_]);b.push([1548,1569,30,3049,-2456,585,in_],[1548,24,330,3049,-3286,430,ro],[1548,24,330,3049,-1627,430,ro],[24,1569,330,3868,-2456,430,ro],[1190,790,150,3036,-2450,675,K.le]);
  b.push([420,460,60,1270,-2443,1615,bl],[150,150,220,1150,-2300,1740,K.sc],[110,110,240,1420,-2600,1760,bl]);const z=1150;for(const e of vent([850,1270,1690],[-2700,-2200],z))b.push(e);b.push([960,50,40,1270,-2700,z+110,in_],[960,50,40,1270,-2200,z+110,in_],[60,560,40,1270,-2450,z+140,in_],[110,110,1050,1270,-2450,z+680,in_]);scatole(b).m(r)}

// ---------- PCA 700 e TWIN ----------
function testa(g,S,mis){ // forche o ventose, origine sul fondo del sacco
  const h=mis.alt,l=mis.lung,w=mis.larg,t=gruppo(g),p=new Pz();p.b(.36,.08,.26,0,h+.32,0,K.bl).c(.09,.12,0,h+.4,0,K.gr).c(.13,.025,0,h+.37,0,K.ac).b(.12,.07,.09,.1,h+.4,.12,'#cacfd4');for(const s of[-1,1])p.tb([[s*.08,h+.44,-.06],[s*.2,h+.5,-.12],[s*.26,h+.38,-.1],[s*.2,h+.27,-.04]],.009,s>0?K.az:K.ne);for(const i of[-1,1])for(const j of[-1,1])bullone(p,i*.15,h+.365,j*.1);
  if(S.o.testa==='forche'){p.b(l*.72,.03,w*.5,0,h+.03,0,K.ne).c(.02,.2,0,h+.18,0,K.in_).b(l*.8,.05,w+.16,0,h+.25,0,K.in_);const d=[-1,1].map(s=>{const a=gruppo(t,0,h+.24,s*(w/2+.05)),k=new Pz();for(let i=0;i<5;i++){const x=(i-2)*l*.17;k.b(.03,.1,.05,x,-.08,0,K.ac).a([x,-.1,0],[x,-(h+.2),0],.012,'#cacfd4',8).a([x,-(h+.2),0],[x,-(h+.24),-s*.035],.012,'#cacfd4',8).a([x,-(h+.24),-s*.035],[x,-(h+.24),-s*.125],.011,'#cacfd4',8)}cilindro(k,[0,.02,s*.1],[0,-.07,s*.02],.026);k.b(l*.78,.05,.03,0,-.05,0,K.sc).c(.03,.16,0,-.05,s*.06,K.bl,'x');k.m(a);return a});t.userData.apri=f=>d.forEach((a,i)=>a.rotation.x=(i?-1:1)*f*.6)}
  else{for(const x of[-l*.32,0,l*.32])for(const z of[-w*.3,w*.3])p.c(.04,.05,x,h+.025,z,K.ne).c(.012,.12,x,h+.1,z,K.in_);p.b(l*.8,.03,.05,0,h+.17,-w*.3,K.in_).b(l*.8,.03,.05,0,h+.17,w*.3,K.in_).b(.08,.14,w*.8,0,h+.23,0,K.in_);t.userData.apri=()=>{}}
  p.m(t);return t}
function p700(S,mis,G){
  const g=gruppo(),p=new Pz(),R=REGOLE.rulli(S),tw=S.o.twin,a=R?.45:0,H=3.05+a,z1=2.75,z0=tw?-2.75:-.55,X=1.02,c=K.ba;
  for(const x of[-X,X])for(const z of[z0,z1]){p.b(.16,H,.16,x,H/2,z,c);piede(p,x,z,.36,c);const s=z===z0?1:-1;p.l3([x-Math.sign(x)*.09,H-.75,z],[x-Math.sign(x)*.09,H-.02,z],[x-Math.sign(x)*.09,H-.02,z+s*.75],.02,c).l3([x+Math.sign(x)*.09,H-.75,z],[x+Math.sign(x)*.09,H-.02,z],[x+Math.sign(x)*.09,H-.02,z+s*.75],.02,c);p.b(.19,.36,.19,x,H-1.05,z,c);for(const y of[-.14,-.05,.05,.14])for(const i of[-.05,.05])for(const w of[-1,1])bullone(p,x+i,H-1.05+y,z+w*.098,'z')}
  for(const x of[-X,X]){p.b(.16,.22,z1-z0+.2,x,H,(z0+z1)/2,c).b(.05,.05,z1-z0,x,H+.14,(z0+z1)/2,'#dcdfe2').b(.03,.1,z1-z0,x+(x>0?.1:-.1),H+.02,(z0+z1)/2,K.ne)}for(const z of[z0,z1]){p.b(2*X,.18,.14,0,H-.02,z,c).b(2*X,.08,.08,0,H-.6,z,c).t([-X,H-.6,z],[0,H-.1,z],.06,c).t([X,H-.6,z],[0,H-.1,z],.06,c)}
  // canalina e catena portacavi lungo la trave, cavi arancioni che scendono dalla colonna
  p.b(.12,.02,z1-z0,X+.2,H+.02,(z0+z1)/2,'#cacfd4');catena(p,[[X+.2,H+.06,z1-.1],[X+.2,H+.06,(z0+z1)/2+.2],[X+.2,H+.06,(z0+z1)/2]],.08,.045);for(const i of[0,1])p.tb([[-X-.1-.02*i,H-.1,z0+.04],[-X-.1-.02*i,H*.6,z0+.04],[-X-.1-.02*i,H*.3,z0+.05],[-X-.1-.02*i,.12,z0+.08]],.011,K.ar);
  marchio(g,0,H-.02,z1+.072,.42);avviso(p,X-.02,1.5,z1+.082,.11);torretta(p,-X,H+.1,z1);quadro(p,g,-X+.1,z0-.42<-.95?z0+.3:-.72,.75,1.8,.36);const y=G.ini[0][1];
  for(const s of[-1,1])p.b(1.15,.16,.04,-.55,y-.05,s*.34,K.bl);p.b(.03,.22,.6,.12,y+.05,0,K.in_);for(const x of[-1.05,-.02]){for(const s of[-1,1])gamba(p,x,y-.1,s*.32,.06,K.in_);p.b(.05,.05,.6,x,.3,0,K.in_)}motore(p,-.5,y-.18,-.45,'z');for(const s of[-1,1])p.b(1.1,.05,.05,-.53,.3,s*.32,K.in_);
  // pressa: portale in acciaio con rullo blu e volantino
  {const a=y+mis.alt+.12;for(const s of[-1,1]){p.b(.2,a-y+.32,.03,-.88,(a+y)/2+.12,s*.41,K.in_).b(.2,.03,.06,-.88,y-.06,s*.4,K.in_);cilindro(p,[-.88,a+.24,s*.3],[-.88,a+.06,s*.3],.022)}p.b(.24,.05,.86,-.88,a+.29,0,K.in_).c(.075,.68,-.88,a,0,K.az,'z',.075,20).an(.07,.008,-.88,a+.38,0,K.ne,'y').a([-.88,a+.3,0],[-.88,a+.38,0],.012,K.gr,8);stemma(g,-.88,a+.2,.428,.17)}
  if(R&&S.o.mag)magazzinoInLinea(p,-2.65,1.85);p.m(g);
  const ponte=gruppo(g,0,H+.17,0),k=new Pz();k.b(2*X+.3,.2,.16,0,.04,-.16,K.bl).b(2*X+.3,.2,.16,0,.04,.16,K.bl);for(const x of[-X,X])k.b(.26,.14,.5,x,-.03,0,K.sc);motore(k,X+.22,.05,-.2,'x',1.1);k.b(.03,.12,.03,0,.2,0,K.ne).b(2*X,.02,.1,0,.15,-.3,'#cacfd4').b(2*X,.03,.03,0,.155,.16,'#dcdfe2').b(2*X,.03,.03,0,.155,-.16,'#dcdfe2');catena(k,[[X-.05,.19,-.3],[.4,.19,-.3],[-.1,.22,-.3],[-.25,.36,-.3],[-.1,.5,-.3],[.2,.52,-.3]],.08,.045);for(const s of[-1,1])for(let i=-4;i<5;i++)bullone(k,i*.22,.04,s*.245,'z');k.m(ponte);marchio(ponte,.62,.045,.246,.34);
  const ca=gruppo(ponte),j=new Pz();j.b(.34,.34,.5,0,.12,0,K.in_).b(.3,.5,.05,0,.2,.28,K.bl);motore(j,.24,.25,.1,'x');motore(j,-.05,.4,-.2,'y');j.b(.16,.2,.1,-.26,.24,.1,K.bi).c(.03,.02,-.26,.27,.16,K.ro,'z').b(.4,.03,.56,0,.3,0,K.ac);aria(j,-.2,.38,.3);j.m(ca);
  const asta=(a=>{catena(a,[[-.1,.5,0],[-.1,1.5,0],[-.08,1.8,0],[.02,1.92,0],[.12,1.8,0],[.13,1.5,0]],.06,.035);cilindro(a,[.1,1.5,-.06],[.1,.1,-.06],.03,.7);return a.m(g)})(new Pz().b(.13,1.75,.13,0,.875,0,'#c4262e').b(.02,1.7,.05,.075,.875,0,'#dcdfe2').b(.05,1.7,.02,0,.875,.075,'#dcdfe2').b(.17,.03,.17,0,1.76,0,K.ne)),mano=testa(g,S,mis),su=mis.alt+.44;
  g.userData={tipo:'presa',magX:-2.65,ciclo:via(G,mis,(x,y,z,r,ap)=>{ponte.position.z=z;ca.position.x=x;mano.position.set(x,y,z);mano.rotation.y=r;mano.userData.apri(ap);asta.position.set(x,y+su,z)},H-.75)};return g}
// giro di un braccio generico: prende, alza, trasla, posa, torna
const lis=f=>f*f*(3-2*f),lim=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
function via(G,mis,muovi,alto){const u=G.ini[G.ini.length-1],a={x:u[0]-mis.lung*.0,y:u[1],z:u[2]};return(p,d,mano,ferma)=>{
  const va=p<.6,k=ferma?0:va?p/.6:1-(p-.6)/.4,su=Math.max(a.y+.15,Math.min(alto-mis.alt,Math.max(a.y,d.y)+.35)),l=lis(lim(k,.2,.8)),y=k<.25?a.y+(su-a.y)*lis(k/.25):k>.75?d.y+(su-d.y)*lis((1-k)/.25):su,rf=d.lungo?0:Math.PI/2,x=a.x+(d.x-a.x)*l,z=a.z+(d.z-a.z)*l,r=rf*l;
  muovi(x,y,z,r,va&&!ferma?0:1-lim(k,.0,.2)*0);mano.visible=!ferma&&va;mano.position.set(x,y+mis.alt/2,z);mano.rotation.y=r}}
function magazzinoInLinea(p,x,z){ // pila di pallet vuoti a monte, sulla stessa rulliera
  for(const a of[-.75,.75])for(const b of[-.62,.62]){p.b(.09,2.15,.09,x+a,1.07,z+b,K.gr);piede(p,x+a,z+b)}for(const b of[-.62,.62]){p.b(1.5,.08,.08,x,2.12,z+b,K.gr).b(1.3,.4,.03,x,1.88,z+b*1.06,K.ar).b(.09,1.7,.06,x,1.2,z+b*1.08,K.bl).b(.2,.12,.05,x,.95,z+b*.98,K.sc);cilindro(p,[x+.4,.6,z+b*1.1],[x+.4,1.3,z+b*1.1],.03);bullone(p,x-.6,1.88,z+b*1.09,'z');bullone(p,x+.6,1.88,z+b*1.09,'z')}for(const a of[-.75,.75])p.b(.08,.08,1.3,x+a,2.12,z,K.gr);motore(p,x,.9,z-.78,'z');
  for(let i=0;i<7;i++){const y=.75+i*.144;for(let j=0;j<5;j++)p.b(1.2,.022,.12,x,y+.133,z-.34+j*.17,K.le);for(const s of[-.34,0,.34])p.b(1.2,.1,.1,x,y+.06,z+s,'#bd8f58')}}

// ---------- PRC 1000: sei colonne, carico dall'alto ----------
function prc(S,mis,G){
  const g=gruppo(),p=new Pz(),H=4.1,X=1.18,zs=[-.85,1.18,3.02],y=G.ini[1][1],P=G.pal[0][1],c=K.bi;
  for(const x of[-X,X])for(const z of zs){p.b(.2,H,.2,x,H/2,z,c);piede(p,x,z,.42,c);for(let h=.55;h<H;h+=.45){p.c(.03,.006,x,h,z+.1015,K.sc,'z',.03,14);p.c(.03,.006,x+Math.sign(x)*.1015,h,z,K.sc,'x',.03,14)}p.b(.05,H-.6,.03,x-Math.sign(x)*.06,H/2+.1,z+.11,'#dcdfe2');for(const y of[H-.18,H+.02])for(const i of[-.06,.06])bullone(p,x+i,y,z+.106,'z',.016);p.b(.24,.32,.24,x,H-.04,z,c)}
  catena(p,[[X+.17,.9,zs[1]],[X+.17,2.6,zs[1]],[X+.17,3.3,zs[1]],[X+.2,3.5,zs[1]+.1],[X+.17,3.3,zs[1]+.25],[X+.17,2.6,zs[1]+.25]],.07);catena(p,[[-X,H+.2,-.6],[-X,H+.2,1.2],[-X,H+.2,2.8]],.09,.05);aria(p,.3,1.98,zs[2]+.05);avviso(p,-X,1.6,zs[2]+.105,.12);avviso(p,X,1.6,zs[2]+.105,.12);torretta(p,X,H+.12,zs[2]);
  for(const z of zs){p.b(2*X,.24,.16,0,H,z,c);if(z!==zs[1])p.b(2*X,.14,.1,0,1.9,z,c)}for(const x of[-X,X])p.b(.18,.24,zs[2]-zs[0],x,H,(zs[0]+zs[2])/2,c).b(.12,.12,zs[1]-zs[0],x,y-.35,(zs[0]+zs[1])/2,c);
  for(const x of[-X,X]){p.b(.03,1.1,1.62,x*1.03,y+.15,2.1,'#cacfd4').b(.05,.12,1.62,x*1.05,y+.76,2.1,K.bl).b(.05,.12,1.62,x*1.05,y-.42,2.1,K.bl);for(const z of[1.7,2.1,2.5])p.b(.04,1.1,.05,x*1.06,y+.15,z,K.bl)}marchio(g,0,H,zs[2]+.09,.62);stemma(g,X+.106,H-.6,zs[2]-.0,.17,Math.PI/2);
  p.b(1.9,.1,1.5,.05,y-.12,.05,K.bl).b(1.9,.03,1.45,.05,y-.03,.05,K.ve);for(const x of[-.55,.55])p.c(.1,.35,x,H+.3,.1,K.gr).c(.1,.35,x,H+.3,2.1,K.gr);motore(p,.1,H+.35,1.1,'x',1.6);motore(p,-.6,H+.3,1.1,'z',1.3);p.b(1.4,.16,.3,0,H+.18,1.1,K.in_).a([-X,H+.42,1.1],[X,H+.42,1.1],.03,'#dcdfe2');for(const x of[-X+.1,X-.1]){p.c(.12,.05,x,H+.42,1.1,K.sc,'x').b(.05,.34,.2,x,H+.28,1.1,K.in_).a([x,H+.42,1.1],[x,y+1.1,1.1],.012,K.ne,6)}
  // passerella e scala
  p.b(1.7,.05,1.1,2.15,y-.42,0,K.gr);parapetto(p,1.35,3,-.55,.55,y-.4,K.in_,'x1');for(const z of[-.5,.5])p.b(.09,y-.42,.09,2.95,(y-.42)/2,z,K.in_);
  const n=9;for(let i=0;i<n;i++)p.b(.26,.035,.8,3.1+i*.21,(y-.42)*(1-(i+1)/(n+1)),0,K.gr);for(const s of[-.42,.42]){p.t([3,y-.42,s],[5.05,.05,s],.07,K.in_).t([3,y+.55,s],[5.05,1,s],.045,K.in_);for(const f of[.3,.65,1])p.b(.04,1,.04,3+2.05*f,(y-.42)*(1-f)+.55,s,K.in_)}
  magazzinoInLinea(p,-3.1,P);quadro(p,g,-2.4,-1.05,1.1,1.95,.45);
  for(const x of[-X+.2,X-.2])p.b(.07,y,.07,x,y/2,P-.95,K.in_).b(.07,y,.07,x,y/2,P+.78,K.in_);p.m(g);
  const spinta=new Pz().b(1.5,.16,.06,0,.12,0,K.ro).b(.1,.1,.8,0,.25,-.4,K.in_).m(g);spinta.position.set(0,y,-.75);
  const pala=new Pz().c(.03,.5,0,.45,0,K.in_).b(.5,.12,.03,0,.18,0,K.bl).c(.1,.16,0,.75,0,K.bl).m(g);pala.position.set(-.95,y,0);
  const piani=[-1,1].map(s=>{const o=new Pz().b(.66,.03,1.35,0,0,0,K.in_).b(.05,.08,1.35,s*.3,-.03,0,K.bl).m(g);o.position.set(s*.33,y-.02,P);return o});
  const forca=new Pz().b(.12,.08,1.5,-.45,0,0,K.bl).b(.12,.08,1.5,.45,0,0,K.bl).b(1.9,.1,.1,0,0,-.85,K.bl).m(g),pressa=new Pz().b(1.2,.06,.95,0,0,0,K.sc).c(.05,.9,0,.45,0,K.in_).m(g);pressa.position.set(0,y+.75,P);
  g.userData={tipo:'strati',alza:1,tavola:y,arrivo:[-1.05,0],magX:-3.1,
    strato(c,yp,gira){const sc=c==null?0:lis(lim(c,0,.45)),ap=c==null?0:lis(lim(c,.5,.75))-lis(lim(c,.88,1));spinta.position.z=-.75+(P-.1)*sc*(c<.6?1:Math.max(0,1-(c-.6)/.3));piani.forEach((o,i)=>o.position.x=(i?1:-1)*(.33+.62*ap));forca.position.set(0,yp-.05,P);pressa.position.y=y+.75-.5*(c==null?0:lim(c,.55,.75)-lim(c,.8,1));pala.rotation.y=gira*Math.PI/2}};return g}
// ---------- PSM 1500/S: a spinta, due colonne, ingresso a mezza altezza ----------
function psm(S,mis,G){
  const g=gruppo(),p=new Pz(),y=G.ini[1][1],P=G.pal[0][1],H=3.75,c=K.bi,X=1.3;
  for(const x of[-X,X]){p.b(.24,H,.24,x,H/2,1.28,c);piede(p,x,1.28,.52,c);p.b(.06,H-.3,.05,x*.89,H/2,1.42,'#dcdfe2').b(.06,H-.3,.05,x*.89,H/2,1.14,'#dcdfe2').b(.05,H-.4,.09,x*1.1,H/2,1.28,K.ne).b(.28,.3,.28,x,H-.32,1.28,c);for(const y of[-.42,-.22])for(const i of[-.08,.08])bullone(p,x+i,H+y,1.425,'z',.016);const s=Math.sign(x);p.b(.05,.5,.62,x*1.02,y+.12,.95,c).l3([x*1.02,y+.37,.64],[x*1.02,y+.85,-.75],[x*1.02,y+.37,-.75],.05,c).b(.05,.42,1.45,x*1.02,y+.17,-.05,c);p.c(.16,.03,x*1.05,y+.2,.5,K.sc,'x').c(.05,.05,x*1.06,y+.2,.5,'#b9bec3','x')}
  catena(p,[[X+.2,.5,1.45],[X+.2,2,1.45],[X+.2,3,1.45],[X+.22,3.25,1.38],[X+.2,3,1.28],[X+.2,2.2,1.28]],.07);aria(p,-X-.1,1.2,1.46);avviso(p,-X,1.75,1.425,.12);torretta(p,X,H+.15,1.28);p.a([-X,H+.3,1.28],[X,H+.3,1.28],.028,'#dcdfe2');for(const s of[-1,1])p.b(.06,.3,.2,s*(X-.02),H+.24,1.28,K.in_);p.b(2*X+.3,.3,.3,0,H,1.28,c);motore(p,.2,H+.3,1.28,'x',1.8);marchio(g,0,H,1.44,.62);p.b(.7,1.5,.05,-X-.1,2.2,1.43,K.ro);
  p.b(2.5,.14,1.5,0,y-.12,0,K.bl).b(2.4,.03,1.3,0,y-.03,0,K.ve);for(const x of[-1.15,0,1.15])for(const z of[-.65,.65]){p.b(.09,y-.18,.09,x,(y-.18)/2,z,c);piede(p,x,z,.2,c)}p.b(2.4,.1,.08,0,.35,-.65,c).b(2.4,.1,.08,0,.35,.65,c);
  for(const x of[-1.25,1.25])p.b(.02,.3,1.4,x*.97,y+.16,-.05,'#cacfd4');p.b(.12,.12,1.5,-1.2,y+.95,0,c).b(.12,.12,1.5,1.2,y+.95,0,c).b(2.4,.12,.12,0,y+.95,-.75,c);for(const s of[-1,1])p.b(.09,1,.09,s*1.2,y+.45,-.75,c);motore(p,0,y+1.1,-.75,'x',1.2);
  for(let x=-3.55;x<-1.5;x+=.13)p.c(.04,.6,x,y-.045,0,K.in_,'z',.04,8);for(let x=-3.3;x<-2.4;x+=.18)p.c(.045,.6,x,y+mis.alt+.05,0,K.gr,'z',.045,8);for(const s of[-1,1])p.b(1.1,.09,.05,-2.85,y+mis.alt+.06,s*.36,K.bl).b(.07,mis.alt+.35,.06,-2.85,y+mis.alt/2-.05,s*.38,K.bl).b(2.3,.12,.05,-2.6,y-.05,s*.34,K.bl);for(const x of[-3.4,-2.4])for(const s of[-1,1])p.b(.08,y-.1,.08,x,(y-.1)/2,s*.33,c);
  magazzinoInLinea(p,-2.9,P);quadro(p,g,1.65,-1.05,.8,1.9,.45);p.b(.1,1,.1,1.75,.5,3.05,K.bi).b(.5,.36,.12,1.75,1.12,3.08,K.bi,-.7).b(.2,.13,.01,1.68,1.17,3.14,'#7fc4ee',-.7);piede(p,1.75,3.05,.34,K.bi);for(let i=0;i<4;i++)p.c(.014,.02,1.58+i*.07,1.03,3.185,[K.ve,K.bl,K.gi,K.ro][i]);p.c(.028,.03,1.92,1.07,3.155,K.ro);p.m(g);
  const pala=new Pz().c(.035,.75,0,.55,0,K.in_).b(.55,.14,.035,0,.2,0,K.gi).c(.13,.2,0,1,0,K.bl).m(g);pala.position.set(-1.45,y,0);
  const spinta=new Pz().b(2.1,.18,.06,0,.13,0,K.ro);for(const x of[-.8,0,.8])spinta.b(.06,.06,.9,x,.3,-.4,K.in_);const sp=spinta.m(g);sp.position.set(0,y,-.72);
  const car=gruppo(g,0,y,P),k=new Pz();for(const s of[-1,1])k.b(.1,.34,1.6,s*(X-.12),0,-.1,c).b(.08,.1,1.5,s*(X-.2),-.1,0,K.gi);k.b(2*X,.1,.1,0,-.05,.78,c).b(2*X-.2,.26,.05,0,.22,.74,c).b(2*X-.2,.05,.06,0,.37,.74,K.gi);for(const x of[-.7,.7])motore(k,x,.1,.88,'x',.8);for(let i=-3;i<4;i++)k.c(.022,.06,i*.34,-.12,.8,K.sc);catena(k,[[-1.05,.42,-.5],[-1.05,.42,.2],[-1.05,.5,.5]],.06,.035);k.m(car);const pia=new Pz().b(1.9,.025,1.3,0,-.02,0,K.in_).m(car);
  g.userData={tipo:'strati',tavola:y,arrivo:[-1.45,0],magX:-2.9,
    strato(c,yp,gira,liv){const sc=c==null?0:lis(lim(c,0,.3)),giu=c==null?0:lis(lim(c,.32,.68))-lis(lim(c,.86,1)),ap=c==null?0:lis(lim(c,.7,.84))-lis(lim(c,.86,1));sp.position.z=-.72+(P-.05)*sc*(c<.32?1:Math.max(0,1-(c-.32)/.2));car.position.y=y+(liv-y)*giu;pia.position.z=-1.3*ap;pala.rotation.y=gira*Math.PI/2;return y+(liv-y)*lis(lim(c??0,.32,.68))}};return g}

// ---------- avvolgitori ----------
const bobina=(p,x,y,z,h=.5)=>p.c(.125,h,x,y,z,'#eef3f6','y',.125,26).c(.04,h+.06,x,y,z,K.sc);
function spw(S){
  const g=gruppo(),p=new Pz(),zc=-1.42;p.c(.9,.05,0,.026,0,'#c9d0d8','y',.9,56).b(1.05,.05,.8,0,.03,-1.12,'#c9d0d8').b(.4,2.15,.32,0,1.12,zc,'#a4a9ae').b(.42,.04,.34,0,2.2,zc,'#8d9298').b(.06,1.95,.03,-.08,1.1,zc+.17,K.ne).b(.2,.8,.02,.1,1.45,zc+.165,K.in_).b(.17,.12,.02,.1,1.7,zc+.18,'#7fc4ee').c(.03,.05,.1,1.3,zc+.19,K.ro,'z').c(.05,.05,0,2.27,zc,K.gr);marchio(g,.0,.45,zc+.165,.24);p.b(.5,.3,.42,.3,.2,zc+.02,'#a4a9ae').b(.46,.03,.44,.32,.38,zc+.02,'#8d9298',0,0,-.22).c(.06,.02,.42,.2,zc+.24,K.bl,'z');griglia(p,.42,.12,zc+.234,.18,.08);avviso(p,.2,.24,zc+.235,.09);avviso(p,.1,1.05,zc+.18,.08);for(let i=0;i<8;i++){const a=i*.785;bullone(p,Math.cos(a)*.88,.055,Math.sin(a)*.88)}p.tb([[.2,.3,zc-.14],[.35,.1,zc-.2],[.7,.03,zc-.2]],.014,K.ne);torretta(p,.12,2.22,zc);
  if(S.o.rampa)p.b(1.1,.02,.95,0,.045,1.32,K.gr,.06).b(.05,.07,.95,-.55,.06,1.32,K.gi,.06).b(.05,.07,.95,.55,.06,1.32,K.gi,.06);p.m(g);
  const tav=gruppo(g),t=new Pz();t.c(.85,.03,0,.068,0,'#1b4fae','y',.85,56).c(.852,.008,0,.05,0,K.sc,'y',.852,56).c(.1,.006,0,.085,0,'#16428f','y',.1,24);for(let i=0;i<6;i++)bullone(t,Math.cos(i*1.047)*.07,.092,Math.sin(i*1.047)*.07);t.b(.06,.05,.9,.55,.1,0,K.gi).m(tav);
  const car=gruppo(g,0,.5,0),k=new Pz();k.a([-.12,-.28,zc+.4],[-.12,.28,zc+.4],.022,'#dcdfe2').a([-.08,-.28,zc+.34],[-.08,.28,zc+.34],.022,K.ne).b(.3,.62,.16,-.05,0,zc+.27,'#a4a9ae').c(.03,.05,.02,.2,zc+.36,K.ro,'z').b(.42,.05,.32,-.2,.3,zc+.4,K.bl).b(.42,.05,.32,-.2,-.3,zc+.4,K.bl).c(.03,.56,-.02,0,zc+.42,K.in_);bobina(k,-.27,0,zc+.42);k.m(car);premi(g,S,zc,2.35);
  const o=persona();o.position.set(1.25,0,-.75);g.add(o);g.userData.y0=.09;
  g.userData.anima=(t,a,alto,on)=>{tav.rotation.y=a;const f=on?Math.min(1,Math.max(0,(t-.12)/.76)):0;car.position.y=.45+(alto-.4)*(1-Math.abs(1-2*f));g.userData.premi?.(on?lim(t,.06,.12)-lim(t,.9,.97):0,alto);
    const vicino=on&&(t<.12||t>.9);o.position.set(vicino?.85:1.3,0,vicino?-.62:-.85);o.rotation.y=vicino?Math.PI*.85:Math.PI*.8;o.userData.passo(0,vicino)};g.userData.film=()=>[-.27,car.position.y,zc+.42];return g}
function premi(g,S,z,h){if(!S.o.premi)return;const p=new Pz().b(.14,h+.9,.14,.45,(h+.9)/2,z,K.gr).b(.12,.12,-z+.05,.45,h+.85,z/2,K.gr).b(.5,.12,.12,.22,h+.85,0,K.gr);p.m(g);const o=new Pz().b(.75,.05,.75,0,0,0,K.sc).c(.12,.1,0,.07,0,K.gi).c(.035,1.1,0,.62,0,K.in_).m(g);g.userData.premi=(f,alto)=>{o.position.set(0,Math.max(alto+.06,h+.35-(h+.35-alto-.06)*f),0)};g.userData.premi(0,1.8)}
function wrap35(S){ // dal modello della demo: quote del disegno a pagina 15
  const g=gruppo(),r=mm(g,-3.226,0),b=[],gr=K.gr,bl=K.bl,ch=K.ch,ne=K.ne,ro=K.ro,TV=3226,p=new Pz(),xs=[];
  for(const [a,z] of [[20,2235],[4200,6425]]){for(const y of [-655,655]){b.push([z-a,50,270,(a+z)/2,y,455,'#b9bec3'],[z-a,70,14,(a+z)/2,y,592,'#cacfd4']);for(let x=a+160;x<z-60;x+=420)p.c(28,54,x,y,430,K.sc,'y',28,14)}for(const x of [a+210,(a+z)/2,z-210])for(const y of [-600,600]){b.push([80,80,180,x,y,235,'#b9bec3']);p.c(75,20,x,y,10,'#b9bec3','z',50,20).c(16,150,x,y,90,'#dcdfe2','z',16,10).c(28,18,x,y,140,'#8f959b','z',28,6)}for(let x=a+70;x<z-40;x+=121)xs.push(x)}
  b.push([1300,1300,90,TV,0,75,gr],[760,760,170,TV,0,205,ne],[300,240,220,TV+80,-800,200,bl],[1450,560,60,3385,1250,30,gr],[357,390,3175,3415,1345,1647,ch],[90,24,2700,3615,1140,1750,ne],[120,60,2900,3180,1450,1510,ne],[420,200,120,3000,1010,690,ro],[90,90,630,2900,1040,315,gr],[90,90,630,3100,1040,315,gr],[1200,385,1900,2500,2137,950,ch],[330,12,240,2300,2336,1400,ne],[70,14,70,2700,2336,1400,ro]);
  for(const e of b)p.b(...e);rulliMM(p,xs,0,1250);for(let i=0;i<8;i++)p.c(18,16,TV+560*Math.cos(i*.785),560*Math.sin(i*.785),126,'#8f959b','z',18,6);p.m(r);marchio(g,.189,2.6,-1.145,.3);{const z=new Pz();torretta(z,.3,3.25,-1.35);avviso(z,.3,1.5,-1.146,.11);griglia(z,-.72,1.1,-1.94,.4,.3,K.ch);avviso(z,-.9,1.5,-1.94,.12);motore(z,.05,.24,.98,'x',1.1);catena(z,[[.42,.5,-1.42],[.42,1.4,-1.42],[.42,1.9,-1.42]],.07);for(const y of[.9,2.4])for(const s of[-1,1])bullone(z,.189+s*.15,y,-1.146,'z');z.m(g)}
  const tav=nodo(r,TV),t=scatole([...[-540,-180,180,540].flatMap(x=>[-1,1].map(s=>[40,12,40,x,s*658,475,'#8f959b'])),[260,200,150,-300,730,440,bl],...[-570,570].map(y=>[1400,60,170,0,y,475,bl]),[1300,1080,60,0,0,390,gr],[700,700,60,0,0,330,'#b9bec3']]);rulliMM(t,[-605,-484,-363,-242,-121,0,121,242,363,484,605],0,1080);t.m(tav);
  const car=nodo(r,3870,1250,0),k=scatole([[480,300,60,0,60,330,bl],[480,300,60,0,60,-330,bl],[60,300,700,210,60,0,bl],[200,120,300,-170,90,60,ne]]);k.m(car);const c=new Pz();for(const [x,z,ra,co] of [[.06,.04,.12,'#eef3f6'],[-.13,-.07,.032,'#dcdfe2'],[-.06,-.09,.032,K.ne],[-.17,0,.026,'#dcdfe2'],[-.12,.06,.026,'#dcdfe2'],[-.19,.09,.022,K.ne]])c.c(ra*1000,500,x*1000,0,-z*1000,co);const cm=c.m(car);cm.rotation.x=Math.PI/2;
  premi(g,S,-1.75,2.5);const fo=S.o.top?copri(g,-1.15,-1.9):null;g.userData.y0=.6;
  g.userData.anima=(t,a,alto,on)=>{tav.rotation.z=a;const f=on?Math.min(1,Math.max(0,(t-.08)/.84)):0;car.position.z=860+(alto*1000-650)*(1-Math.abs(1-2*f));g.userData.premi?.(on?lim(t,.0,.08)-lim(t,.92,1):0,.6+alto);fo?.(on?t:0,.6+alto)};g.userData.film=()=>[.704,car.position.z/1000,-1.29];return g}
function copri(g,x,z){const p=new Pz().b(.12,3.2,.12,x,1.6,z,K.gr).b(.12,.12,1.6,x,3.25,z+.75,K.gr).b(.35,.02,.35,x,.01,z,K.ne).c(.16,1.3,x,3.05,z+.3,'#5b8ed6','x',.16,24);p.m(g);const o=lastra(g,1.28,.02,1.0,0,3,0,M.blu);return(t,alto)=>{const f=lis(lim(t,.4,.52));o.visible=t>.38;o.position.set(x*(1-f),3-(3-alto-.02)*f,(z+.7)*(1-f))}}
function wrap60(S){ // portale 5180 × 2390 × 4699, il braccio gira e il pallet sta fermo
  const g=gruppo(),p=new Pz(),H=4.45,X=1.08,Z=2.45,c=K.ba;
  for(const x of[-X,X])for(const z of[-Z,Z]){p.b(.18,H,.18,x,H/2,z,c).b(.21,.5,.21,x,2.5,z,c);piede(p,x,z,.44,c);for(let i=0;i<4;i++)for(const j of[-.05,.05])for(const s of[-1,1])bullone(p,x+j,2.32+i*.12,z+s*.108,'z');for(const s of[-1,1])p.l3([x+s*.095,H-.6,z],[x+s*.095,H,z],[x+s*.095,H,z-Math.sign(z)*.6],.016,c)}for(const x of[-X,X]){p.b(.18,.28,2*Z+.2,x,H,0,c).b(.05,.04,2*Z,x,H+.16,0,'#dcdfe2').a([x,H+.27,-Z],[x,H+.27,Z],.008,K.ne,6)}catena(p,[[X+.16,H+.12,-Z+.2],[X+.16,H+.12,0],[X+.16,H+.12,1]],.09,.05);motore(p,X,H+.32,Z-.25,'x',1.4);p.a([-X,H+.32,Z-.25],[X,H+.32,Z-.25],.022,K.az);for(const x of[-X,X])p.b(.14,.2,.3,x,H+.24,Z-.25,K.bl).b(.14,.2,.24,x,H+.24,-Z+.2,K.bl);avviso(p,X,1.6,Z+.095,.12);avviso(p,-X,1.6,Z+.095,.12);torretta(p,-X,H+.14,-Z);aria(p,-.2,H-.62,Z+.06);for(const z of[-Z,Z])p.b(2*X,.2,.16,0,H,z,c).b(2*X,.12,.1,0,H-.75,z,c).b(2*X,.12,.1,0,.45,z,c).t([-X,H-.75,z],[0,H-.1,z],.07,c).t([X,H-.75,z],[0,H-.1,z],.07,c);for(const z of[-.35,.35])p.b(2*X,.18,.14,0,H,z,c);p.t([-X,H,-1.9],[X,H,-.4],.1,c).t([-X,H,.4],[X,H,1.9],.1,c);
  p.c(.42,.12,0,H-.16,0,K.ne,'y',.42,36).c(.3,.2,0,H-.3,0,K.bl,'y',.34,36);motore(p,.55,H-.05,.0,'y',1.6);marchio(g,X+.1,H,0,.7,Math.PI/2);marchio(g,0,H-.4,Z+.09,.5);
  for(const z of[-.655,.655]){p.b(4.7,.2,.05,0,.5,z,'#b9bec3');for(let x=-2.1;x<2.2;x+=.42)p.c(.024,.056,x,.49,z,K.sc,'z',.024,12)}for(const x of[-2.1,-.7,.7,2.1])for(const z of[-.6,.6])gamba(p,x,.42,z,.075,'#b9bec3');for(const x of[-1.75,1.75])for(const z of[-.95,.95]){p.b(.05,1.7,.05,x,.85,z,K.gi).b(.16,.012,.16,x,.006,z,K.gi)}for(let x=-2.28;x<2.3;x+=.121)p.c(.038,1.25,x,.562,0,'#dcdfe2','z',.038,10);p.b(.4,.35,.2,.75,.78,-.82,K.ro).b(.09,.75,.09,.75,.38,-.95,c);quadro(p,g,-1.9,-2.35,.95,1.95,.42);p.m(g);
  const br=gruppo(g),k=new Pz();k.b(3.2,.16,.2,.1,H-.48,0,K.bl).l3([1.62,H-.95,.05],[1.62,H-.5,.05],[1.1,H-.5,.05],.02,K.bl).b(.16,3.1,.16,1.62,H-1.95,0,K.bl).b(.05,3,.1,1.52,H-1.95,0,'#dcdfe2').b(.05,3,.03,1.62,H-1.95,.09,'#dcdfe2').b(.09,.09,.09,1.62,H-3.5,0,K.gi).b(.3,.45,.5,-1.45,H-.55,0,K.sc);motore(k,1.62,H-.35,.2,'z',1.2);k.m(br);const car=gruppo(br,1.42,1,0),j=new Pz();j.b(.2,.72,.34,.02,0,.06,K.gi).b(.34,.05,.42,-.06,.33,-.1,K.bl).b(.34,.05,.42,-.06,-.33,-.1,K.bl).c(.03,.58,-.16,0,.05,K.in_);for(const [x,z] of[[.04,.24],[.1,.18],[-.02,.2]])j.a([x-.16,-.28,z],[x-.16,.28,z],.02,z>.2?K.ne:'#dcdfe2');catena(j,[[.12,.3,-.1],[.14,.7,-.1],[.14,1.1,-.1]],.06,.035);bobina(j,-.06,0,-.2);j.m(car);
  if(S.o.premi){const o=new Pz().b(.8,.05,.8,0,0,0,K.sc).b(1.05,.06,.07,0,.09,.3,K.ro).b(1.05,.06,.07,0,.09,-.3,K.ro).b(.07,.06,.7,0,.09,0,K.ro).c(.05,1.6,0,.9,0,'#dcdfe2').m(g);g.userData.premi=(f,a)=>o.position.set(0,3.1-(3.1-a-.06)*f,0)}const fo=S.o.top?copri(g,-1.75,-1.5):null;g.userData.y0=.6;g.userData.fisso=1;
  g.userData.anima=(t,a,alto,on)=>{br.rotation.y=a;const f=on?Math.min(1,Math.max(0,(t-.08)/.84)):0;car.position.y=.95+(alto-.65)*(1-Math.abs(1-2*f));g.userData.premi?.(on?lim(t,.0,.08)-lim(t,.92,1):0,.6+alto);fo?.(on?t:0,.6+alto)};
  g.userData.film=()=>{const a=br.rotation.y,x=1.36,z=-.2;return[x*Math.cos(a)+z*Math.sin(a),car.position.y,-x*Math.sin(a)+z*Math.cos(a)]};return g}
function avvolgiMano(){const g=gruppo(),o=persona(),p=new Pz();p.c(.09,.5,.55,1.1,0,'#eef3f6');p.m(o);g.add(o);g.userData={y0:0,mano:o,anima(t,a,alto,on){const f=on?t*Math.PI*10:0;o.position.set(Math.cos(f)*1.3,0,Math.sin(f)*1.25);o.rotation.y=-f-Math.PI/2;o.userData.passo(on?f*4:0,1)}};return g}

// ---------- muletto, magazzino, protezioni ----------
function muletto(){ // origine sul dorso delle forche, che guardano +x
  const g=gruppo(),r=mm(g),gi=K.gi,ne=K.ne,gr=K.sc,b=[[1500,1080,520,-1250,0,520,gi],[420,1060,560,-1880,0,760,ne],[520,560,90,-1330,0,830,ne],[120,520,480,-1600,0,1090,ne],[160,700,560,-560,0,900,gi],[60,60,360,-700,0,1230,ne]];
  for(const y of [-1,1])b.push([70,90,2150,-160,y*330,1125,gr],[60,60,1330,-560,y*480,1450,ne],[60,60,1330,-1780,y*480,1450,ne]);b.push([1320,1060,50,-1170,0,2130,ne],[70,700,80,-160,0,2170,gr],[330,400,560,-1400,0,1150,'#2f6fc4'],[420,330,150,-1130,0,930,ne],[420,90,90,-1080,240,1240,'#2f6fc4'],[420,90,90,-1080,-240,1240,'#2f6fc4']);
  const p=scatole(b),ru=(ra,l,x,y,z,c)=>p.c(ra,l,x,y,z,c,'y',ra,22);for(const y of [-460,460]){ru(300,200,-560,y,300,ne);ru(130,210,-560,y,300,'#b9bec3');ru(240,190,-1720,y,240,ne);ru(100,200,-1720,y,240,'#b9bec3')}p.m(r);
  const t=new T.Mesh(new T.SphereGeometry(.125,18,14),mat(K.pe)),c=new T.Mesh(new T.SphereGeometry(.142,18,10,0,2*Math.PI,0,Math.PI/2),mat('#f4f6f8'));t.position.set(-1.38,1.56,0);c.position.set(-1.38,1.59,0);t.castShadow=c.castShadow=true;g.add(t,c);
  const f=scatole([[60,900,90,-90,0,120,gr],[60,900,90,-90,0,470,gr],...[-190,190].flatMap(v=>[[1150,110,40,575,v,45,'#3a4046'],[45,110,520,-30,v,285,'#3a4046']])]).m(nodo(r));g.userData.forche=f;return g}
let rete=null;
function recinto(b,varchi){ // b = [x0,x1,z0,z1]; varchi: [lato, centro, larghezza, fascio]
  const g=gruppo(),p=new Pz(),[x0,x1,z0,z1]=b,h=2;if(!rete){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#23282d';x.fillRect(0,0,6,64);x.fillRect(0,0,64,6);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;rete=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false})}
  const telo=(cx,cz,l,oriz,y0,m)=>{const q=new T.PlaneGeometry(l,h-y0),u=q.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*l*10,u.getY(i)*(h-y0)*10);const o=new T.Mesh(q,m);if(!oriz)o.rotation.y=Math.PI/2;o.position.set(cx,(h+y0)/2,cz);g.add(o)};
  for(const [n,a,z,lung,oriz] of [['z0',x0,z0,x1-x0,1],['z1',x0,z1,x1-x0,1],['x0',z0,x0,z1-z0,0],['x1',z0,x1,z1-z0,0]]){
    const buchi=varchi.filter(q=>q[0]===n).map(q=>[q[1]-q[2]/2-a,q[1]+q[2]/2-a,q[3]]).sort((s,t)=>s[0]-t[0]),tr=[];let s=0;for(const [i,f,fa] of buchi){if(i>s+.05)tr.push([s,i,0]);tr.push([Math.max(0,i),Math.min(lung,f),fa?2:1]);s=f}if(s<lung-.05)tr.push([s,lung,0]);
    const pos=d=>oriz?[a+d,z]:[z,a+d];for(const [i,f,t] of tr){for(const d of[i,f]){const [x,w]=pos(d);p.b(t===2?.12:.07,h+(t===2?.12:0),t===2?.12:.07,x,h/2+(t===2?.06:0),w,K.ar).b(.2,.014,.2,x,.007,w,K.ar);for(const a of[-.07,.07])for(const b of[-.07,.07])bullone(p,x+a,.02,w+b);if(t===2){const s=d===i?1:-1;p.b(oriz?.05:.09,.95,oriz?.09:.05,x+(oriz?s*.085:0),1.05,w+(oriz?0:s*.085),K.gi).b(oriz?.055:.03,.85,oriz?.03:.055,x+(oriz?s*.087:0),1.05,w+(oriz?0:s*.087),K.ne);if(d===i)torretta(p,x,h+.12,w)}}if(t===1){const [x,w]=pos((i+f)/2);telo(x,w,f-i,oriz,1.65,rete);continue}
      const k=t?1:Math.ceil((f-i)/1.5);for(let j=0;j<k;j++){const [x,w]=pos(i+(f-i)*(j+.5)/k),l=(f-i)/k;if(t===2){telo(x,w,l,oriz,.3,M.luce);continue}telo(x,w,l,oriz,.15,rete);for(const y of[.15,h-.02])oriz?p.b(l,.03,.03,x,y,w,K.ne):p.b(.03,.03,l,x,y,w,K.ne)}}}
  p.m(g);return g}

const altre={};
const crea=(S,f,sacco)=>{const k=S.st[f]==='mano'?'mano':S.m[f],m=REGOLE.misure(S),C=REGOLE.collo(S),G=REGOLE.posa(S,f),n=altre[k==='mano'?f+'Mano':k];if(n)return n(S,f==='impila'?C:m,G,sacco,C);if(f==='riempi')return k==='mano'?riempiMano(S,sacco,m):k==='dr'?dr(S,sacco,m):k==='tube'?tube(S,sacco,m):vffs(S,k,sacco,m);
  if(f==='impila')return k==='mano'?null:k==='smart'||k==='pro'?smart(S,C,G):{p700,prc,psm}[k](S,C,G);return{mano:avvolgiMano,spw,wrap35,wrap60}[k](S)};
window.MODELLI={altre,piede,piedino,gamba,bullone,cilindro,catena,avviso,griglia,aria,pannello,stemma,motore,torretta,quadro,parapetto,scala,soppalco,dosatore,marchio,barra,testa,via,magazzinoInLinea,crea,persona,muletto,recinto,Pz,M,K,mat,col,gruppo,lastra,lis,lim};
})();

// Le altre macchine del catalogo e i pezzi di collegamento. Forme rifatte sulle foto delle schede, misure indicative.
(function(){
const T=THREE,R=REGOLE,{altre,motore,torretta,quadro,piedino,gamba,bullone,cilindro,catena,avviso,griglia,aria,pannello,stemma,scala,soppalco,dosatore,marchio,barra,testa,via,magazzinoInLinea,persona,Pz,M,K,gruppo,lastra,lis,lim}=MODELLI;
const vetro=M.vetro.clone();vetro.opacity=.1;
// telaio con montanti, traverse e porte a vetri che si aprono dal comando «Guarda dentro»
function cabina(S,g,p,x0,x1,w,h,{y0=.3,c=K.in_,tetto=.12,campata=1.25,dietro=1,testata=K.in_,loghi=0}={}){
  const n=Math.max(1,Math.round((x1-x0)/campata)),xm=(x0+x1)/2,l=x1-x0;for(let i=0;i<=n;i++)for(const s of[-1,1]){const x=x0+l*i/n;p.b(.07,h-.08,.07,x,h/2+.04,s*w,c);piedino(p,x,s*w,.09)}for(let i=0;i<n;i++){const u=x0+l*(i+.5)/n;if(loghi)marchio(g,u,h-tetto/2,w+.042,tetto>.18?.36:.24);p.b(l/n-.2,.03,.05,u,h-tetto-.02,-w+.1,K.bi)}for(const x of[x0,x1])for(let i=0;i<4;i++)bullone(p,x,h-.03-.02*(i%2),w+.042,'z',.009);
  for(const s of[-1,1])p.b(l+.07,tetto,.08,xm,h-tetto/2,s*w,testata).b(l,.07,.07,xm,y0,s*w,c);for(const x of[x0,x1])p.b(.08,tetto,2*w,x,h-tetto/2,0,testata).b(.07,.07,2*w,x,y0,0,c);
  if(dietro)p.b(l-.06,h-y0-.15,.02,xm,(h+y0)/2-.04,-w,'#b9c1ca');const po=gruppo(g),a=new Pz();for(let i=0;i<n;i++){const u=x0+l*(i+.5)/n,m=l/n-.1;for(const y of[y0+.07,h-tetto-.05])a.b(m,.035,.035,u,y,w+.03,K.gr);for(const s of[-1,1])a.b(.035,h-tetto-y0-.12,.035,u+s*(m/2-.018),(h-tetto+y0)/2,w+.03,K.gr);for(const y of[y0+.25,h-tetto-.25]){a.b(.05,.09,.03,u-m/2-.01,y,w+.045,K.ne);bullone(a,u-m/2+.005,y+.025,w+.062,'z',.007);bullone(a,u-m/2+.005,y-.025,w+.062,'z',.007)}a.a([u+m*.42,y0+.3,w+.075],[u+m*.42,h-tetto-.3,w+.075],.014,K.bi,10);for(const y of[y0+.4,h-tetto-.4])a.b(.025,.03,.05,u+m*.42,y,w+.05,K.ne);if(!loghi||i%2===0)stemma(po,u-m*.26,h-tetto-.24,w+.042,.2)}a.m(po);lastra(po,l-.1,h-tetto-y0-.1,.012,xm,(h-tetto+y0)/2,w+.03,vetro);po.visible=!S.o.aperta;return po}
const bobina=(p,x,y,z,r,l,c)=>p.c(r,l,x,y,z,c,'z',r,34).c(r*.55,l+.006,x,y,z,'#ffffff','z',r*.55,28).c(.04,l+.24,x,y,z,K.gr,'z');

// ---------- macchine che portano il sacco in piedi di stazione in stazione ----------
function passo(S,mis,G,sacco){
  const k=S.m.riempi,A=R.PASSO[k],g=gruppo(),p=new Pz(),{x0,h,w,p:pa,y,xf}=A,x1=.5,L=mis.lung,yl=y+L,grande=y<.55,ia=k.startsWith('iaba')||k==='uni1200',chi=S.o.chiude;
  const po=cabina(S,g,p,x0,x1,w,h,{tetto:['iaba1000','iaba600d'].includes(k)?.34:ia?.2:.12,testata:['iaba1000','iaba600d'].includes(k)?K.ch:K.in_,campata:grande?1.6:1.15,y0:grande?.22:.55,loghi:['iaba1000','iaba600d','sbs2000'].includes(k)});
  // zoccolo, piano di trasporto e guide che tengono il sacco dall'alto
  if(!grande)p.b(x1-x0-.05,.42,2*w-.08,(x0+x1)/2,.33,0,k==='pouch1000'||k==='sbs2000'?K.ac:K.in_);
  p.b(-.3-x0-.9,.07,grande?.4:.22,(x0+.6)/2,y-.05,0,K.sc).b(-.3-x0-.9,.05,.05,(x0+.6)/2,y-.02,.24,K.in_).b(-.3-x0-.9,.05,.05,(x0+.6)/2,y-.02,-.24,K.in_);if(grande)for(let x=x0+1;x<0;x+=.9)p.b(.1,y-.1,.3,x,(y-.1)/2,0,K.in_);
  for(const s of[-1,1])p.b(-.35-xf,.07,.04,(xf-.35)/2,yl-.06,s*.07,K.sc).b(-.35-xf,.02,.035,(xf-.35)/2,yl-.11,s*.05,K.gi).b(-.35-xf,.12,.1,(xf-.35)/2,yl+.02,s*.2,K.in_);for(let x=xf+.3;x<-.3;x+=.8)p.b(.08,Math.max(.1,h-yl-.1),.08,x,(h+yl)/2,-.24,K.in_).b(.08,.08,w-.2,x,yl+.05,-w/2-.1,K.in_);
  marchio(g,(x0+x1)/2-(ia?.6:0),h-(ia?.13:.08),w+.055,ia?.46:.3);if(k==='iaba1000'||k==='iaba600d')marchio(g,x0+.8,h-.16,w+.055,.5);
  // meccanica di stazione: colonna, cilindro che lavora sul sacco, tubi; basamento con sportelli
  {let i=0;for(let x=-.3-pa*.5;x>x0+(ia?2.2:1.1);x-=pa*(grande?1:2),i++){const z=-w*.55;p.b(.09,h-y-.35,.09,x,(h+y-.35)/2+.02,z,K.in_).b(.16,.14,.1,x,yl-.16,z+.06,'#cacfd4').b(.24,.012,.24,x,y-.03,z,K.ac);cilindro(p,[x,yl-.16,z+.1],[x,yl-.16,-.2],.024);cilindro(p,[x+.07,h-.35,z+.02],[x+.07,yl+.12,z+.05],.028);for(let j=0;j<2;j++)p.tb([[x-.03+.06*j,h-.3,z],[x-.14,h-.55-.1*j,z+.14],[x-.1+.04*j,yl+.1,z+.2],[x-.04+.08*j,yl-.12,z+.1]],.008,j?K.ar:K.az,5)
    if(i%2===0)p.c(.02,h-y-.25,x+pa*.5,(h+y)/2-.02,w*.45,K.bi,'y',.02,10)}
  catena(p,[[xf+.2,h-.2,-w*.7],[(xf-.3)/2,h-.18,-w*.7],[-.4,h-.2,-w*.7],[-.15,h-.45,-w*.7]],.08);for(let x=x0+.6;x<x1-.2;x+=grande?1.5:1.1){p.b(.22,.14,.2,x,h+.05,-w*.55,K.bi).c(.045,.09,x+.3,h+.045,-w*.3,'#cacfd4')}motore(p,x1-.6,h+.12,w*.3,'x',1);motore(p,xf+.55,h+.12,-w*.2,'z',.9);
  if(!grande)for(let x=x0+.45;x<x1-.3;x+=.9){p.b(.78,.34,.012,x,.33,w-.032,'#cacfd4').b(.05,.08,.02,x+.3,.36,w-.02,K.ne);griglia(p,x-.2,.27,w-.024,.24,.12,'#cacfd4')}aria(p,xf-.2,.75-(grande?.2:0),w-.16);for(const x of[xf+pa*.5,-.3-pa*1.5])avviso(p,x,y+.12,w*.6,.1);}
  if(k==='sbs2000'){const z=w+.15;p.b(1.25,.03,.2,x0+.75,1.02,z,K.in_,0,0,.24);for(const s of[-1,1])p.b(1.25,.14,.015,x0+.75,1.08,z+s*.1,'#cacfd4',0,0,.24);p.b(.12,.5,.12,x0+.5,.72,z,K.in_);for(let j=0;j<16;j++)p.b(.006,.2,mis.larg*.9,x0+.35+j*.045,1.03+j*.011,z,j%2?'#ffffff':S.col,0,0,.24);avviso(p,x0+1.2,1.15,z+.112,.09)}
  if(k==='sbs1200'||k==='pouch3000'){p.b(.2,1.1,.42,x1+.12,1.15,-w*.4,K.bi);for(let j=0;j<3;j++)motore(p,-.6-j*.55,y-.2,w*.45,'x',.75,'#cacfd4');p.b(.9,.2,.34,-1,yl+.25,-.05,'#cacfd4');avviso(p,-1.2,yl+.27,.125,.1);avviso(p,-.8,yl+.27,.125,.1)}
  if(k==='uni1200'){p.c(.12,.6,xf+1.2,h+.16,0,K.az,'x',.12,20).c(.12,.02,xf+.9,h+.16,0,K.bl,'x');griglia(p,x0+.1,1,w+.045,.02,.9)}
  if(ia&&k!=='iaba600'){griglia(p,x0+.45,1.35,w+.052,.6,.5,'#cacfd4');p.b(.66,.03,.02,x0+.45,1.62,w+.05,K.ac)}if(ia)for(const s of[-1,1])p.b(.05,1.2,.05,x0-.02,1.1,s*(w-.12),K.gi);
  // sacchi vuoti pronti
  const vuoti=(x,z,n,q=y)=>{p.b(mis.larg+.12,.06,L+.12,x,q,z,K.sc);for(let i=0;i<n;i++)p.b(mis.larg,.012,L*1.05,x,q+.04+i*.016,z,i%2?'#ffffff':S.col)};
  if(k==='iaba800'){p.b(1.85,1.75,.03,x0+1,1.15,w-.05,K.ac).b(1.85,.04,.04,x0+1,1.5,w-.02,K.gr);for(const x of[.4,1,1.6])p.b(.03,.16,.03,x0+x+.2,1.2,w-.02,K.ne);marchio(g,x0+1,1.75,w-.03,.5);p.b(1.95,.95,2*w-.12,x0+1.02,.62,0,K.ac);for(let i=0;i<3;i++)vuoti(x0+.4+i*.62,.1,8,1.14);p.b(1.9,.05,.05,x0+1,1.75,0,K.gr).b(.3,.3,.3,x0+1.6,1.65,0,K.bl)}
  else if(k==='uni1200'){for(const s of[-1,1])for(let i=0;i<2;i++)vuoti(x0+.45+i*.68,s*.5,9,.85);p.b(1.45,.75,1.9,x0+.8,.45,0,K.in_).b(.12,1.1,.12,x0+1.6,1.4,-.5,K.bl).b(.5,.12,.12,x0+1.4,1.9,-.5,K.bl)}
  else if(ia){for(const z of k==='iaba600'?[.1]:[.5,-.35])vuoti(x0+.5,z,12,.9);p.b(.9,.7,2*w-.2,x0+.52,.52,0,K.in_).b(.12,1.2,.12,x0+1.15,1.5,-.4,K.gr).b(.9,.1,.1,x0+.8,2.05,-.4,K.bl).b(.24,.3,.24,x0+.6,1.9,-.4,K.bl);for(const z of[-.2,.2])p.c(.04,.12,x0+.6,1.68,-.4+z,K.ne)}
  else if(k==='flexi'){p.b(1.6,2.02,1.6,x0-.75,1.06,0,K.ch).b(1.62,.08,1.62,x0-.75,.04,0,K.ne).b(1.5,.5,.012,x0-.75,1.75,.81,K.in_);bobina(p,x0-.95,.85,.83,.3,.08,S.col);for(let i=0;i<5;i++)p.c(.035,.7,x0+.25+i*.42,1.35+(i%2)*.18,0,K.in_,'z').b(.42,.008,.6,x0+.45+i*.42,1.35+(i%2?.02:.16),0,S.col,0,0,(i%2?-1:1)*.4);for(let i=0;i<4;i++)p.b(.12,.5,.5,x0+.5+i*.55,1.05,0,i%2?K.bl:K.ac)}
  else{const n=k==='pouch1000'?1:3;for(let i=0;i<n;i++)for(let j=0;j<12;j++)p.b(.01,L*.95,mis.larg,x0+.2+j*.018-(k==='pouch1000'?0:i*.42-.35),y+.2+L/2,-.3+(i%2)*.0,j%2?'#ffffff':S.col,0,0,-.35);p.b(.5,.08,.6,x0+.35,y+.12,-.3,K.in_).b(.1,.6,.1,x0+.75,y+.55,-.5,K.bl)}
  if(k==='pouch3000'){p.b(1.55,.1,.5,x0-.72,.8,0,K.in_).b(1.55,.02,.4,x0-.72,.86,0,K.ve);for(const x of[x0-1.35,x0-.2])for(const s of[-1,1])p.b(.06,.76,.06,x,.38,s*.22,K.in_);for(let j=0;j<16;j++)p.b(.012,L*.95,mis.larg,x0-1.3+j*.07,.9+L/2,0,j%2?'#ffffff':S.col,0,0,-.3);for(let i=0;i<4;i++)p.b(.22,.34,.3,-1.75+i*.36,1.45,-.35,K.ar)}
  if(k==='sbs1200'){p.b(.32,1.3,.7,x0-.42,1.2,.1,K.ch).b(.03,.5,.4,x0-.59,1.4,.1,K.in_)}if(k==='sbs2000')p.b(.25,1,.5,x0-.18,1.3,0,K.in_);
  // riempimento: soppalco o dosatore appoggiato sul tetto
  const due=A.due?[xf-pa,xf]:[xf],hp=A.s?A.s[2]:h,cr=['uni1200','sbs1200'].includes(k)?K.ar:K.in_,kd=k==='pouch1000'?.78:grande?(A.due?.72:.92):.72;
  if(A.s){const z=w+.1;soppalco(p,A.s[0],A.s[1],-z,z-.02,hp,K.in_,cr);if(k==='pouch1000'){for(let i=0;i<8;i++)p.b(.24,.03,.55,A.s[1]+.08+i*.1,hp*(1-(i+1)/9),0,K.gr);for(const s of[-.28,.28])p.t([A.s[1],hp,s],[.85,.05,s],.05,K.in_).t([A.s[1],hp+.9,s],[.85,.95,s],.035,K.in_)}else scala(p,A.s[0]+.45,-z-.09,hp,k==='sbs1200'||k==='uni1200'?K.ar:K.in_)}
  for(const x of due){dosatore(p,g,x,hp+.02,kd,S.o.dosa);p.c(grande?.13:.06,hp-yl-.15,x,(hp+yl+.1)/2,0,K.in_,'y',grande?.2:.1,24).c(grande?.11:.045,.2,x,yl,0,K.ac,'y',grande?.14:.07,20);for(const s of[-1,1]){p.b(.1,.05,.16,x+s*(mis.larg/2),yl-.05,0,K.bl).b(.05,.05,.05,x+s*(mis.larg/2+.06),yl-.05,.05,'#cacfd4')}p.c(grande?.2:.1,.03,x,hp-.2,0,K.gr,'y',grande?.2:.1,24);if(grande)p.tb([[x+.18,hp-.35,0],[x+.5,hp-.3,.2],[x+.7,hp-.6,.1],[x+.8,h+.05,-.2]],.055,K.ch,12)}
  if(k==='iaba600'){p.b(1.5,1.35,.03,-.35,1.6,w-.1,K.in_);marchio(g,-.35,1.75,w-.07,.5)}
  pannello(p,g,k==='sbs2000'?.2:ia?xf+1.25:Math.min(-.3,xf+1),1.42,w+.34,{alto:h+.12,zc:w-.05});torretta(p,x1-.15,h,-w+.1);quadro(p,g,x1-.75,-w-.36,.85,1.85,.36);p.m(g);
  // chiusura: ganasce, testa di cucitura o piega pinch top
  const xs=[-.3-pa*2,-.3-pa],bars=[],q=new Pz();
  if(grande&&chi==='cuce'){q.b(.28,.12,.4,0,.02,-.25,K.sc).b(.2,.32,.16,0,.04,-.04,K.bl).b(.14,.05,.2,0,-.08,.06,K.in_);motore(q,0,.3,-.1,'y',.9);for(const s of[-1,1])q.c(.085,.17,s*.2,.42,-.3,'#f4f1e8','y',.06);q.m(g).position.set(xs[0]+pa*.4,yl,0)}
  else if(grande&&chi==='pinch')q.b(1.1,.3,.34,0,.12,-.28,K.ch).b(1.1,.1,.1,0,.02,-.08,K.ar).b(1.1,.1,.1,0,.02,.09,K.in_).c(.06,.12,-.3,.1,.1,K.ne,'z').c(.06,.12,.3,.1,.1,K.ne,'z').m(g).position.set(xs[0]+pa*.4,yl,0);
  if(!grande||chi==='salda')for(const x of xs)for(const s of[-1,1]){const o=barra(g,mis.larg+.1,s>0?K.sc:K.bl);o.rotation.y=Math.PI/2;bars.push([o,x,s])}
  // i sacchi: vuoti fino al riempimento, poi pieni
  const jf=Math.round((-.3-xf)/pa),N=Math.max(jf+1,Math.floor((-.3-x0-(grande?1.9:.9))/pa)),sa=[];for(let j=1;j<=N;j++){const o=sacco();o.rotation.order='YZX';o.rotation.set(0,Math.PI/2,Math.PI/2);g.add(o);sa.push([o,j])}
  const cu=new Pz();for(const z of[-1,1])cu.c(.05,.05,0,0,z*.09,K.ne,'z').b(.05,.05,.25,0,0,z*.22,K.bl);const vent=cu.m(g);vent.position.set(-.3-(jf+1)*pa,yl-.12,0);
  g.userData.anima=f=>{const m=lis(lim(f,.72,1)),r=Math.min(1,f/.62);for(const [o,j] of sa){const pieno=A.due?(j>jf+1?0:j===jf+1?.5*r:j===jf?.5+.5*r:1):j>jf?0:j===jf?r:1;o.scale.set(1,.09+.91*pieno,1);o.position.set(-.3-j*pa+pa*m,y+L/2,0)}
    const ch=Math.min(lim(f,.06,.16),1-lim(f,.56,.68));for(const [o,x,s] of bars)o.position.set(x,yl-.05,s*(.17-.1*ch))};
  return g}
for(const k in R.PASSO)altre[k]=passo;

// ---------- flow pack ----------
altre.flow=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),y=.86,c=K.ac;p.b(2.75,.14,.44,-2.2,y-.12,0,c).b(2.7,.02,.2,-2.2,y-.03,0,K.sc);for(const s of[-1,1])p.b(2.7,.09,.02,-2.2,y+.03,s*.16,K.in_);for(const x of[-3.4,-2.6])for(const s of[-1,1])p.b(.05,y-.15,.05,x,(y-.15)/2,s*.18,K.in_);
  p.b(1.9,.22,.5,-.1,y-.2,-.1,c);for(const x of[-.75,.35]){p.b(.18,y-.3,.42,x,(y-.3)/2+.05,-.1,c).b(.22,.07,1.1,x,.09,0,K.gr);for(const s of[-1,1])p.c(.05,.06,x,.03,s*.48,K.bl)}
  p.b(1.45,.78,.42,.1,y+.36,-.42,c).b(.62,1.12,.62,.68,y+.12,-.1,'#8f959b').b(.6,.02,.6,.68,y+.69,-.1,K.ac).b(.24,.3,.012,.27,y+.46,.206,'#bcd9ee');stemma(g,.68,y+.42,.216,.44);
  // console inclinata, calotta, cartelli, nastro d'uscita blu, volantino
  p.b(.56,.42,.26,-.06,y+.36,.16,'#cacfd4',-.22).b(.6,.025,.32,-.06,y+.585,.1,K.ac,-.22);p.c(.04,.008,.12,y+.3,.302,K.gi,'z').c(.027,.03,.12,y+.3,.318,K.ro,'z');for(let i=0;i<4;i++)p.c(.013,.02,-.26+i*.07,y+.28,.306,[K.ve,K.bl,K.gi,K.bi][i],'z');p.b(.22,.14,.01,-.17,y+.43,.274,K.ne,-.22).b(.18,.1,.01,-.17,y+.43,.28,'#7fc4ee',-.22);for(const x of[-.7,-.6,-.5])avviso(p,x,y-.18,.152,.075);avviso(p,.5,y+.02,.212,.08);p.b(.5,.03,.24,1.02,y-.02,0,K.az).b(.52,.05,.03,1.02,y-.03,.13,K.in_).b(.52,.05,.03,1.02,y-.03,-.13,K.in_);griglia(p,.9,.55,.214,.12,.2);motore(p,-3.3,y-.26,0,'z',.8);marchio(g,-1.7,y-.12,.222,.26);for(let x=-3.4;x<-1;x+=.4)bullone(p,x,y-.12,.222,'z',.01);for(const s of[-1,1])p.c(.02,.3,-3.56,y-.04,0,K.gr,'z');
  const alto=S.o.bobina==='alto',yb=alto?1.95:.42;p.b(.1,alto?.95:.4,.1,-.75,alto?1.6:.5,-.42,c);bobina(p,-.95,yb,0,.21,mis.larg*2+.06,S.col);p.b(.3,.05,.05,-.85,yb,-.36,c);for(const [x,yy] of alto?[[-.62,1.62],[-.8,1.35]]:[[-.6,.6]])p.c(.03,.5,x,yy,0,K.in_,'z');
  const giro=alto?[[-.75,1.95],[-.62,1.62],[-.8,1.35],[-.72,y+.12]]:[[-.75,.42],[-.6,.6],[-.72,y-.12]];giro.slice(1).forEach((b,i)=>{const a=giro[i];p.b(Math.hypot(b[0]-a[0],b[1]-a[1]),.006,mis.larg*2,(a[0]+b[0])/2,(a[1]+b[1])/2,0,S.col,0,0,Math.atan2(b[1]-a[1],b[0]-a[0]))});
  for(const s of[-1,1])p.b(.45,mis.alt+.06,.012,-.52,y+mis.alt/2+.01,s*(mis.larg/2+.02),K.in_);p.b(.45,.012,mis.larg+.05,-.52,y+mis.alt+.05,0,K.in_);for(const x of[-.3,-.15])for(const s of[-1,1])p.c(.05,.02,x,y-.05,s*.035,K.ne);torretta(p,.75,1.56,-.3);if(alto)p.b(.34,.12,.1,-.75,2.05,-.36,K.in_).c(.05,.62,-.95,1.95,0,'#dcdfe2','z').c(.07,.03,-.95,1.95,.24,K.ne,'z');p.m(g);
  const ga=[-1,1].map(s=>{const k=new Pz();k.c(.05,.3,0,0,0,K.sc,'z').b(.16,.03,.28,0,0,0,K.in_);const o=k.m(g);o.position.set(.3,y+mis.alt/2+s*(mis.alt/2+.07),0);return o});
  const n=7,passi=.37,pr=[];for(let i=0;i<n;i++){const k=new Pz();k.b(mis.lung*.72,mis.alt*.7,mis.larg*.7,0,mis.alt*.35,0,'#b9783a').b(mis.lung*.6,mis.alt*.2,mis.larg*.55,0,mis.alt*.74,0,'#d29a55');pr.push(k.m(g))}
  const s=sacco();g.add(s);g.userData.anima=f=>{pr.forEach((o,i)=>o.position.set(-.55-(n-i-f)*passi*1.12+.1,y,0));ga.forEach((o,i)=>o.rotation.z=(i?-1:1)*f*Math.PI*2);s.scale.x=Math.max(.05,f);s.position.set(.35-mis.lung*(1-f)*.5-.02,y+mis.alt/2,0)};return g};

// ---------- fardellatrici ----------
function bundle(S,mis,G,sacco,C){
  const g=gruppo(),p=new Pz(),V=S.m.raggruppa==='bundlev',a=V?-2.9:-2.5,b=-.45,y=.85,tx0=.05,tx1=V?1.75:1.65,w=.72;cabina(S,g,p,a,b,w,2,{y0:.5});p.b(b-a-.05,.4,2*w-.1,(a+b)/2,.3,0,K.in_).b(b-a-.3,.04,.62,(a+b)/2,y-.05,0,K.sc);marchio(g,(a+b)/2,1.93,w+.05,.34);
  // bobine del film e saldatura
  bobina(p,-.2,1.62,0,.125,.8,'#dcebf6');bobina(p,-.2,.36,0,.125,.8,'#dcebf6');for(const s of[-1,1])p.b(.06,1.75,.06,-.2,.92,s*.5,K.in_);p.b(.06,.06,1,-.2,1.78,0,K.in_);
  // tunnel di termoretrazione: aperto alle due estremità, con le bandelle
  const l=tx1-tx0,xm=(tx0+tx1)/2;p.b(l,.62,1.3,xm,.42,0,K.ac).b(l,.5,1.3,xm,1.62,0,K.in_);for(const s of[-1,1]){p.b(l,.72,.24,xm,1.08,s*.53,K.in_);for(const x of[tx0-.01,tx1+.01])for(let i=0;i<8;i++)p.b(.008,.42,.095,x,1.2,-.36+i*.103,i%2?'#6d1d1d':'#7d2323')}for(const x of[xm-.35,xm+.35])p.b(.5,.34,.012,x,.42,.656,K.ch).b(.06,.03,.03,x+.15,.42,.67,K.ne);p.b(.12,.16,.012,xm,1.2,.656,K.gi);marchio(g,xm,1.6,.657,.42);p.b(l,.03,.66,xm,y-.045,0,K.sc);for(const x of[tx0+.1,tx1-.1])for(const s of[-1,1])p.c(.05,.1,x,.05,s*.55,K.ne);p.c(.12,.2,xm,1.95,0,K.gr);
  p.b(l*.86,.05,1.1,xm,1.9,0,K.ac);for(const s of[-1,1])for(const x of[tx0+.06,tx1-.06])for(const y of[.3,.85,1.5,1.8])bullone(p,x,y,s*.655,'z');avviso(p,xm-.45,1.62,.657,.11);avviso(p,xm+.45,1.62,.657,.11);p.b(.5,.02,.03,xm,.72,.66,K.sc);motore(p,xm+.45,2.02,.2,'x',1);p.tb([[xm,2.05,0],[xm-.2,2.25,-.1],[xm-.6,2.2,-.2],[xm-.8,1.95,-.3]],.05,K.ch,10);
  aria(p,a+.35,.78,w-.14);for(const x of[a+.6,a+1.15]){cilindro(p,[x,1.75,-.45],[x,1.15,-.3],.03);p.tb([[x,1.82,-.5],[x+.2,1.6,-.3],[x+.1,1.3,-.35],[x,1.35,-.42]],.008,K.az)}for(const s of[-1,1])p.c(.02,1.1,-1.65+s*(C.lung/2+.12),1.4,-.35,K.bi,'y',.02,10);p.a([a+.1,y+.12,.36],[b-.15,y+.12,.36],.014,'#dcdfe2').a([a+.1,y+.12,-.36],[b-.15,y+.12,-.36],.014,'#dcdfe2');motore(p,a+.35,.62,0,'x',.9);catena(p,[[a+.4,1.86,-.5],[a+1,1.88,-.5],[b-.3,1.86,-.5]],.07);
  pannello(p,g,a+.2,1.42,w+.27,{alto:2.12,zc:w-.05});torretta(p,a+.1,2,-w+.1);quadro(p,g,a+.7,-w-.2,.8,1.7,.3);p.m(g);
  const sp=new Pz().b(.05,.24,.6,0,.14,0,K.ro).b(.3,.06,.06,-.17,.2,0,K.in_).m(g),gan=new Pz().b(.05,.07,.8,0,0,0,K.gi).b(.12,.05,.8,0,.06,0,K.sc).m(g),su=new Pz().b(C.lung+.06,.04,C.larg+.06,0,0,0,K.bl).c(.03,.6,0,.32,0,K.in_).m(g);
  g.userData.pila=[-1.65,y];g.userData.anima=(f,n)=>{sp.position.set(-1.65-C.lung/2-.1+.25*lis(lim(f,0,.2))*(1-lim(f,.3,.5)),y,0);gan.position.set(-.45,1.5-.42*Math.sin(lim(f,.2,.6)*Math.PI),0);su.position.set(-1.65,y+C.alt+.16+.12*Math.sin(n/C.per*Math.PI*2),0)};return g}
altre.bundleh=altre.bundlev=bundle;

// ---------- cartonatrici ----------
// scatola aperta con i lembi in su
function aperta(C,h=C.alt){const p=new Pz(),l=C.lung,w=C.larg,c=K.le,d='#b98d53';p.b(l,.008,w,0,.004,0,d);for(const s of[-1,1])p.b(l,h,.008,0,h/2,s*w/2,c).b(.008,h,w,s*l/2,h/2,0,d).b(l,.008,w*.45,0,h+w*.13,s*(w/2+w*.17),c,s*-.65).b(l*.3,.008,w,s*(l/2+l*.09),h+l*.1,0,d,0,0,s*.75);return p}
altre.cube=(S,mis,G,sacco,C)=>{
  const g=gruppo(),p=new Pz(),y=.72;cabina(S,g,p,-2.15,.3,.95,2.15,{y0:.35});cabina(S,g,p,.75,2.3,.85,2,{y0:.35,tetto:.3,testata:K.ch});marchio(g,1.5,1.86,.905,.42);marchio(g,-.9,2.08,1,.34);p.b(.5,.5,1.1,.52,1,-.1,K.in_);
  // braccio cartesiano sul tetto, tubi bianchi del vuoto, soffiante, cassetta bianca, aria
  p.b(.14,1.05,.14,-.9,2.6,-.3,K.sc).b(.03,1,.04,-.82,2.6,-.3,'#dcdfe2').b(1.6,.1,.14,-.95,2.2,-.3,K.in_);catena(p,[[-1.02,2.25,-.3],[-1.05,2.9,-.3],[-1.12,3.12,-.3],[-1.22,2.9,-.3],[-1.22,2.35,-.3]],.08);p.b(.09,1.1,.09,-.1,2.7,-.75,K.in_).tb([[-.85,3.1,-.25],[-.6,3.25,-.4],[-.3,3.2,-.65],[-.1,3.05,-.75],[-.05,2.7,-.7],[-.3,2.35,-.55],[-.7,2.45,-.4],[-.85,2.3,-.25]],.045,K.bi,12);
  p.c(.19,.2,-1.7,2.28,-.45,'#cacfd4','z',.19,24).c(.11,.24,-1.7,2.28,-.24,K.gr,'z').b(.3,.05,.5,-1.7,2.17,-.4,K.sc);motore(p,-1.7,2.28,-.72,'z',1.1,'#8f959b');p.b(.8,.26,.5,1.25,2.14,-.15,K.bi);marchio(g,1.2,2.14,.105,.4);aria(p,1.9,1.05,.86);aria(p,-2,.75,.92);avviso(p,.52,1.05,.456,.1);
  for(const s of[-1,1])p.b(1.35,.05,.05,1.5,y+.02,s*(C.larg/2+.1),K.ro);p.b(.36,.5,.12,2.36,1.45,.4,K.bi);for(let i=0;i<3;i++)p.c(.016,.02,2.26+i*.08,1.52,.47,[K.ve,K.bl,K.ro][i],'z');for(const x of[-1.6,-.6])cilindro(p,[x,1.8,.55],[x,1.2,.45],.03);
  // cartoni stesi, in piedi nel magazzino
  p.b(1.7,.08,.7,-1,.55,-1.35,K.in_);for(const x of[-1.8,-.2])p.b(.07,1.5,.07,x,.75,-1.66,K.in_).b(.07,.5,.07,x,.27,-1.05,K.in_);for(let i=0;i<18;i++)p.b(C.lung+C.larg,C.alt+C.larg,.012,-1,.62+(C.alt+C.larg)/2,-1.62+i*.032,i%2?K.le:'#c0935a');
  // chiusura superiore: nastro o colla
  p.b(1.35,.05,.5,1.52,y-.08,0,K.sc).b(.5,.22,.16,1.5,y+C.alt+.22,0,S.o.sigilla==='nastro'?K.bl:K.ar).b(.08,.7,.08,1.5,1.55,-.3,K.in_).b(.1,.08,.4,1.5,1.35,-.15,K.in_);if(S.o.sigilla==='nastro')p.c(.13,.06,1.42,y+C.alt+.46,0,'#c9a15e','z',.13,26).c(.05,.07,1.42,y+C.alt+.46,0,'#ffffff','z');else p.b(.3,.35,.3,1.9,1.5,-.55,K.ar).t([1.8,1.6,-.45],[1.5,y+C.alt+.3,0],.03,K.ne);
  for(const s of[-1,1])p.b(1.3,.1,.05,1.52,y+C.alt*.5,s*(C.larg/2+.05),K.gi);pannello(p,g,-1.9,1.45,1.24,{alto:2.3,zc:.9});torretta(p,.95,2,-.6);torretta(p,-1.9,2.15,.6);quadro(p,g,1.55,-1.15,.9,1.85,.36);
  p.b(2.3,.12,.14,-.92,1.95,-.3,K.in_);p.m(g);
  const s=aperta(C).m(g);s.position.set(-.35,y,0);const ca=new Pz().b(.3,.22,.34,0,.2,-.18,K.bl).b(.08,.75,.08,0,-.15,0,K.in_).b(Math.min(.4,mis.lung*1.1),.05,Math.min(.4,mis.larg*1.1),0,-.52,0,K.sc);for(const x of[-.1,.1])for(const z of[-.08,.08])ca.c(.025,.07,x,-.57,z,K.ne);const tes=ca.m(g);
  g.userData.pila=[-.35,y,1];g.userData.anima=(f,n)=>{const u=f<.5?lis(f*2):lis(2-f*2);tes.position.set(-1.4+1.05*u,1.78-.12*Math.abs(Math.cos(f*Math.PI*2)),0)};return g};
altre.wrap=(S,mis,G,sacco,C)=>{
  const g=gruppo(),p=new Pz(),y=.85;cabina(S,g,p,-1.75,1.05,.95,2,{y0:.4});marchio(g,-.35,1.93,1,.36);
  // assi motorizzati sul tetto con le catene, aria, cartelli
  for(const [x,z] of[[-1.2,-.35],[-.35,-.2],[.5,-.35]]){p.b(.1,.62,.1,x,2.25,z,K.in_).b(.7,.07,.12,x+.05,2.05,z,K.sc);catena(p,[[x+.1,2.1,z],[x+.16,2.42,z],[x+.24,2.55,z],[x+.33,2.42,z],[x+.33,2.12,z]],.07);motore(p,x-.16,2.12,z,'z',.8)}aria(p,-1.55,.62,.86);aria(p,.2,.62,.86);avviso(p,-.35,.3,.855,.11);for(const x of[-1.1,-.2,.6]){cilindro(p,[x,1.75,-.55],[x,1.1,-.4],.03);for(let j=0;j<2;j++)p.tb([[x+.05*j,1.8,-.6],[x+.22,1.5,-.4],[x+.12,1.1,-.45],[x-.1,.6,-.3]],.009,j?K.ar:K.az)}for(const x of[-1.35,-.6,.15,.9])p.c(.022,1.3,x,1.2,.5,K.bi,'y',.022,10);
  for(const x of[-1.05,.45]){p.b(.62,.05,.55,x,1,-1.75,K.in_).b(.64,.02,.56,x,1.035,-1.75,K.ro);for(const s of[-1,1])p.b(.02,1.1,.3,x+s*.3,1.55,-1.42,'#cacfd4',-.28)}
  // magazzino rialzato e inclinato dei cartoni stesi
  for(const x of[-1.35,-.75,.15,.75])p.t([x,.1,-1.1],[x,2.35,-1.75],.07,K.in_).t([x,2.35,-1.75],[x,2.2,-.95],.06,K.in_);for(const [x,m] of[[-1.05,1],[.45,1]])for(let i=0;i<14;i++)p.b(.52,.95,.012,x,1.5-.012*i,-1.3-.03*i,i%2?K.le:'#c0935a',-.28);p.b(2.4,.06,.5,-.3,.92,-1.28,K.in_);
  p.b(1.9,.05,.66,-.35,y-.05,0,K.sc).b(2.3,.32,1.7,-.35,.28,0,K.in_);for(const s of[-1,1])p.b(.5,.06,.08,.5,y+C.alt*.6,s*(C.larg/2+.09),K.gi).b(.12,.4,.12,.5,y+.55,s*(C.larg/2+.25),K.bl);p.b(.34,.36,.3,.75,1.62,-.6,K.ar).t([.7,1.5,-.5],[.35,y+C.alt+.1,-.1],.03,K.ne);
  pannello(p,g,-1.3,1.45,1.1,{alto:2.28,zc:.88});torretta(p,-1.6,2,.6);torretta(p,.9,2,.6);quadro(p,g,1.55,-.85,.8,1.75,.36);p.m(g);
  const fo=[[C.lung,C.larg,0],[C.lung,C.alt,1],[C.lung,C.alt,-1]].map(([l,w,s])=>{const k=new Pz();k.b(l,.007,w,0,0,s*w/2,K.le);const o=k.m(g);o.position.set(-.6,y+.004,s*C.larg/2);o.userData.s=s;return o}),sp=new Pz().b(.05,.2,C.larg*.9,0,.12,0,K.ro).b(.5,.06,.06,-.27,.16,0,K.in_).m(g);
  g.userData.pila=[-.6,y];g.userData.anima=(f,n)=>{const u=n>=C.per-1?lis(f):0;fo.forEach(o=>o.rotation.x=-o.userData.s*Math.PI/2*u);sp.position.set(-1.05-C.lung/2+.3*Math.sin(f*Math.PI),y,0)};return g};
altre.raggruppaMano=(S,mis,G,sacco,C)=>{const g=gruppo(),p=new Pz();p.b(1.3,.05,.75,-.1,.84,0,K.in_);for(const x of[-.65,.45])for(const z of[-.32,.32])p.b(.05,.82,.05,x,.41,z,K.gr);for(let i=0;i<9;i++)p.b(.62,.014,.5,-.8,.02+i*.02,.95,i%2?K.le:'#c0935a');p.m(g);const s=aperta(C).m(g);s.position.set(.1,.87,0);const o=persona();o.position.set(.1,0,.72);o.rotation.y=Math.PI/2;g.add(o);g.userData.pila=[.1,.87,1];g.userData.anima=f=>{o.userData.passo(0,1);o.rotation.y=Math.PI/2+.5*Math.sin(f*Math.PI*2)};return g};

// ---------- robot IRB 460: quattro assi, polso sempre dritto ----------
altre.irb=(S,C,G)=>{
  const g=gruppo(),p=new Pz(),R0=R.rulli(S),bx=.82,bz=.02,y0=1.1,a1=1.08,a2=1.42,of=.22,b='#e9ecef';if(R.magazzino(S))magazzinoInLinea(p,-2.75,1.62);
  p.c(.42,.36,bx,.18,bz,K.gr,'y',.36,28).b(.95,.03,.95,bx,.015,bz,K.ne);const y=G.ini[0][1];for(const s of[-1,1])p.b(1.2,.14,.04,-1.5,y+.02,s*.36,K.bl);p.b(.03,.2,.6,-.82,y+.04,0,K.in_);quadro(p,g,1.2,-1.02,.75,1.5,.4);p.m(g);
  const tr=gruppo(g,bx,0,bz),t=new Pz();t.c(.3,.3,0,.52,0,b,'y',.34,28).b(.56,.62,.42,-.02,.92,0,b).c(.17,.5,of,y0,0,K.gr,'z',.17,26);motore(t,-.22,1.05,.2,'z',1.5,K.gr);t.m(tr);
  const q1=gruppo(tr,of,y0,0),k1=new Pz();k1.b(.2,a1,.2,0,a1/2,.0,b).c(.15,.3,0,a1,0,b,'z',.15,24).c(.17,.24,0,0,0,b,'z',.17,24).b(.07,a1*.95,.05,-.2,a1/2,.12,K.gr).b(.12,a1*.6,.02,0,a1*.5,.105,'#dfe3e7').tb([[-.1,-.05,.2],[-.24,a1*.3,.2],[-.22,a1*.75,.2],[-.05,a1+.05,.21]],.028,K.ne,8);for(let i=0;i<8;i++){const a=i*.785;bullone(k1,Math.cos(a)*.11,a1+Math.sin(a)*.11,.155,'z');bullone(k1,Math.cos(a)*.13,Math.sin(a)*.13,.125,'z')}k1.m(q1);
  const q2=gruppo(tr),k2=new Pz();k2.b(a2,.19,.18,a2/2,0,0,b).b(.55,.3,.24,-.2,0,0,b).c(.1,.22,a2,0,0,K.gr,'z').b(a2*.9,.04,.04,a2/2,.16,.05,K.gr);motore(k2,-.42,0,0,'x',1.2,K.gr);k2.tb([[-.3,.2,.12],[.1,.26,.14],[a2*.5,.2,.13],[a2*.85,.22,.12],[a2+.02,.06,.12]],.026,K.ne,8);k2.b(a2*.7,.02,.12,a2*.45,.1,0,'#dfe3e7');for(const x of[.2,.6,1.05])k2.b(.05,.07,.06,x,.2,.13,K.sc);motore(k2,a2-.22,.17,-.06,'x',.75,K.gr);k2.m(q2);marchio(q2,a2*.5,0,.095,.3);
  const po=gruppo(g),k3=new Pz();k3.b(.16,.2,.16,0,.08,0,b).c(.07,.14,0,-.05,0,K.gr);k3.m(po);const mano=testa(g,S,C),su=C.alt+.56;
  g.userData={tipo:'presa',magX:-2.75,ciclo:via(G,C,(x,yy,z,r,ap)=>{const dx=x-bx,dz=z-bz,an=Math.atan2(-dz,dx),d=Math.min(a1+a2-.03,Math.hypot(Math.hypot(dx,dz)-of,yy+su-y0)),h=yy+su-y0,o=Math.hypot(dx,dz)-of,ta=Math.atan2(h,o),A=ta+Math.acos(Math.max(-1,Math.min(1,(a1*a1+d*d-a2*a2)/(2*a1*d)))),ex=a1*Math.cos(A),ey=a1*Math.sin(A);
    tr.rotation.y=an;q1.rotation.z=A-Math.PI/2;q2.position.set(of+ex,y0+ey,0);q2.rotation.z=Math.atan2(h-ey,o-ex);po.position.set(x,yy+su,z);po.rotation.y=r;mano.position.set(x,yy,z);mano.rotation.y=r;mano.userData.apri(ap)},2.9)};return g};

// ---------- pezzi di collegamento: partono dall'origine e vanno verso +x ----------
function tratto(t,{pal,sup,largo,alt}){
  const g=gruppo(null,t.x,0,t.z),p=new Pz(),l=t.l,nas=[];g.rotation.y=-t.a*Math.PI/180;g.userData.belt=nas;
  if(pal){
    if(t.t==='n'){for(const z of[-.655,.655]){p.b(l,.18,.05,l/2,.5,z,'#b9bec3');for(let x=.2;x<l;x+=.42)p.c(.024,.056,x,.49,z,K.sc,'z',.024,12)}for(let x=.06;x<l;x+=.125)p.c(.038,1.25,x,.562,0,'#dcdfe2','z',.038,9);const n=Math.max(1,Math.round(l/1.8));for(let j=0;j<=n;j++)for(const z of[-.6,.6])gamba(p,.1+(l-.2)*j/n,.42,z,.075,'#b9bec3');motore(p,Math.min(.4,l/2),.4,-.8,'z')}
    else{const v=t.t==='d'?1:-1;p.b(1.42,.1,1.42,.75,.06,0,K.gr).c(.62,.2,.75,.2,0,K.ne,'y',.62,40).c(.5,.1,.75,.34,0,K.in_,'y',.5,36);motore(p,.75,.2,-v*.85,'z',1.2);p.m(g);const q=new Pz();for(const z of[-.56,.56])q.b(1.3,.16,.05,0,.48,z,K.gi);for(let x=-.6;x<.62;x+=.121)q.c(.038,1.08,x,.562,0,'#dcdfe2','z',.038,9);const o=gruppo(g,.75,0,0);q.m(o);g.userData.tavola=[o,v];return g}
    p.m(g);return g}
  const y0=t.y0,y1=t.y1,W=largo/2,rul=sup==='rulli';
  if(t.t==='s'||t.t==='d'){ // curva
    const v=t.t==='d'?1:-1,r=R.RC,N=14,pt=(q,a,y)=>[q*Math.sin(a),y,v*(r-q*Math.cos(a))],r0=r-W,r1=r+W;
    if(rul)for(let i=0;i<13;i++){const a=(i+.5)/13*Math.PI/2,o=new T.Mesh(new T.CylinderGeometry(.036,.018,largo,9),M.v);o.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(o.geometry.attributes.position.count*3).fill(.72),3));const c=pt(r,a,y0-.04);o.position.set(...c);o.rotation.order='YXZ';o.rotation.y=v>0?-a:a;o.rotation.x=v>0?-Math.PI/2:Math.PI/2;o.castShadow=true;g.add(o)}
    else{const P=[],I=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI/2;P.push(...pt(r0,a,y0-.004),...pt(r1,a,y0-.004));if(i<N){const k=i*2;v<0?I.push(k,k+1,k+2,k+2,k+1,k+3):I.push(k,k+2,k+1,k+2,k+3,k+1)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();const o=new T.Mesh(q,M.nastro);o.receiveShadow=true;g.add(o);nas.push(o)}
    for(let i=0;i<N;i++){const a=i/N*Math.PI/2,b=(i+1)/N*Math.PI/2;for(const q of[r0-.03,r1+.03]){const A=pt(q,a,y0-.06),B=pt(q,b,y0-.06);p.b(Math.hypot(B[0]-A[0],B[2]-A[2])+.01,.14,.035,(A[0]+B[0])/2,y0-.06,(A[2]+B[2])/2,K.in_,0,-Math.atan2(B[2]-A[2],B[0]-A[0]));}const A=pt(r1+.03,a,y0+.13),B=pt(r1+.03,b,y0+.13);p.t(A,B,.025,K.gi)}
    for(const a of[.12,Math.PI/4,Math.PI/2-.12])for(const q of[r0,r1]){const c=pt(q,a,0);gamba(p,c[0],y0-.12,c[2])}const c=pt(r0-.1,Math.PI/4,y0-.2);p.b(.2,.16,.2,c[0],c[1],c[2],K.bl);p.m(g);return g}
  const su=Math.atan2(y1-y0,l),L=Math.hypot(l,y1-y0),i=gruppo(g,l/2,(y0+y1)/2,0),q=new Pz();i.rotation.z=su;const passo=t.t==='a'?.09:.1;
  if(rul||t.t==='a'){for(let x=-L/2+.05;x<L/2;x+=passo)t.t==='a'?q.b(.05,.05,largo,x,-.035,0,K.in_,0,0,x*9):q.c(.03,largo,x,-.035,0,'#dcdfe2','z',.03,9)}else{nas.push(lastra(i,L,.03,largo,0,-.02,0,M.nastro));q.b(L,.09,largo-.06,0,-.09,0,K.gr);for(const s of[-1,1])q.c(.05,largo,s*(L/2-.05),-.05,0,K.sc,'z');if(su>.08)for(let x=-L/2+.2;x<L/2;x+=.35)q.b(.02,.035,largo-.04,x,.01,0,K.sc)}
  for(const s of[-1,1])q.b(L,.13,.04,0,-.06,s*(W+.02),t.t==='a'?K.gi:K.in_);if(L>.6){q.b(.16,.16,.12,L/2-.2,-.12,W+.1,K.ac);motore(q,L/2-.2,-.12,W+.28,'z',.85);for(let x=-L/2+.25;x<L/2-.1;x+=.5)for(const s of[-1,1])bullone(q,x,-.06,s*(W+.042),'z',.01)}q.m(i);
  const n=Math.max(1,Math.round(l/1.7));for(let j=0;j<=n;j++){const f=(j+.12)/(n+.24);for(const s of[-1,1])gamba(p,l*f,y0+(y1-y0)*f-.12,s*W)}
  const x=l/2,y=(y0+y1)/2;
  if(t.t==='p'){for(const a of[-.35,.35])for(const s of[-1,1])p.b(.06,.75,.06,x+a,y+.3,s*(W+.09),K.bl);p.b(.9,.07,largo+.28,x,y+.68,0,K.bl).b(.95,.1,largo-.12,x,y+alt+.09,0,K.ne);for(const a of[-.47,.47])p.c(.055,largo-.12,x+a,y+alt+.09,0,K.ne,'z');for(const a of[-.25,.25])p.c(.03,Math.max(.1,.55-alt),x+a,y+(alt+.74)/2,0,K.in_);p.c(.08,.25,x+.3,y+alt+.12,W+.09,K.bl,'z')}
  if(t.t==='a')p.c(.09,.2,x-.25,y-.24,0,K.ar,'z').c(.09,.2,x+.25,y-.24,0,K.ar,'z');
  if(t.t==='c'){p.b(.55,1.5,.34,x-.1,.76,-W-.32,K.ch).b(.34,.24,.02,x-.1,1.32,-W-.14,K.ne).b(.28,.17,.01,x-.1,1.33,-W-.128,'#7fc4ee').b(.7,.07,largo+.06,x-.1,y-.2,0,K.bl).b(.1,.12,.5,x+.42,y+.1,-W-.16,K.ro).b(.16,.18,.3,x+.42,y+.1,-W-.45,K.sc);torretta(p,x-.1,1.5,-W-.32)}
  if(t.t==='m'){const h=Math.max(.32,alt+.16);for(const s of[-1,1])p.b(.34,h+.24,.16,x,y+h/2-.02,s*(W+.13),'#f4f6f8');p.b(.34,.17,largo+.42,x,y+h+.17,0,'#f4f6f8').b(.36,.05,largo+.44,x,y+h+.08,0,K.bl).b(.34,.12,largo+.42,x,y-.2,0,'#f4f6f8').b(.2,.13,.02,x,y+h+.17,W+.215,'#7fc4ee')}
  if(p.vp.length)p.m(g);return g}
Object.assign(MODELLI,{tratto,aperta});
})();

// Scena 3D: la linea che lavora. Metri, y in alto, tempi veri moltiplicati per la velocità scelta.
(function(){
const R=REGOLE,T=THREE,{crea,persona,muletto,recinto,Pz,M,K,mat,col,gruppo,lastra,lis,lim,tratto,gamba,motore,bullone}=MODELLI,V=(x,y,z)=>new T.Vector3(x,y,z);
const fermo=matchMedia('(prefers-reduced-motion:reduce)').matches,FORCHE=.64;
let VEL=4,ren,scena,cam,luce,box,mondo,L=null;
const vista={fuoco:V(0,1,0),d:20,az:.5,el:.42},meta={fuoco:V(0,1,0),d:20,az:.5,el:.42};

// ---------- sacco e pallet ----------
const mtx=new T.Matrix4(),qt=new T.Quaternion(),SU=V(0,1,0),UNO=V(1,1,1);
function etichetta(S){
  const c=document.createElement('canvas');c.width=768;c.height=528;const g=c.getContext('2d');g.fillStyle=S.col;g.fillRect(0,0,768,528);g.fillStyle='#144182';g.fillRect(70,120,628,250);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  const P=R.PRODOTTI[S.prod].nome,t=(S.nome||P).trim();let n=150;do{g.font=`700 ${n}px "Space Grotesk",sans-serif`;n-=6}while(g.measureText(t).width>570&&n>30);g.fillText(t,384,250);
  const k=new T.Color(S.col),chiaro=k.r*.3+k.g*.59+k.b*.11>.5;g.fillStyle=chiaro?'#0d1f3f':'#fff';const u=`${S.nome?P+', ':''}${R.kgn(S.kg)}`;n=62;do{g.font=`600 ${n}px "Space Grotesk",sans-serif`;n-=4}while(g.measureText(u).width>640&&n>24);g.fillText(u,384,438);
  if(S.o.maniglia){g.fillStyle='#1b2333';g.beginPath();g.ellipse(34,264,14,92,0,0,7);g.fill()}
  const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=8;return x}
function geoSacco(m,tipo,a=10,b=2,d=7){
  const {lung:l,larg:w,alt:h}=m,g=new T.BoxGeometry(l*.98,h,w*.98,a,b,d),p=g.attributes.position,sq=tipo!=='cuscino',e=tipo==='quadro'||tipo==='blocco'?16:sq?9:3.2;
  for(let i=0;i<p.count;i++){const u=p.getX(i)/(l*.49),v=p.getZ(i)/(w*.49),y=p.getY(i)/(h/2),go=(1-Math.pow(Math.abs(u),tipo==='blocco'||e>3.2&&tipo!=='soffietti'&&u<0?40:e)*.86)*(tipo==='doypack'?1-.62*Math.pow(Math.max(0,(u+1)/2),1.6):1)*(1-Math.pow(Math.abs(v),e)*(sq?.25:.8));p.setY(i,y>0?y*h/2*go:y*h/2*Math.pow(go,.35));p.setX(i,p.getX(i)*(1-.05*v*v*(sq?0:1)))}
  g.computeVertexNormals();return g}
let sacco={},collo={}; // il sacco, e quello che va sul pallet: lo stesso sacco, un fardello o una scatola
const stileSacco=S=>['sbs2000','sbs1200'].includes(S.m.riempi)&&S.st.riempi==='nuova'?'blocco':S.o.sacco;
function spoglia(){for(const q of new Set([sacco,collo])){q.mat?.forEach(m=>{if(m!==M.film){m.map?.dispose();m.dispose()}});q.geo?.dispose()}sacco={};collo={}}
function vesti(S){spoglia();const m=R.misure(S),C=R.collo(S),lato=mat(S.col,{roughness:.6}),sopra=new T.MeshStandardMaterial({envMapIntensity:.22,map:etichetta(S),roughness:.6});sacco={m,geo:geoSacco(m,stileSacco(S)),mat:[lato,lato,sopra,lato,lato,lato]};
  collo=C.per===1?sacco:C.tipo==='scatola'?{m:C,geo:new T.BoxGeometry(C.lung,C.alt,C.larg),mat:(c=>{const f=new T.MeshStandardMaterial({envMapIntensity:.22,map:cartone(S,1),roughness:.9}),u=new T.MeshStandardMaterial({envMapIntensity:.22,map:cartone(S,0),roughness:.9});return[c,c,u,c,f,f]})(mat('#cfa269',{roughness:.95}))}:{m:C,geo:mazzo(S,C,m),mat:[lato,sopra,C.tipo==='vassoio'?mat('#cfa269',{roughness:.95,side:T.DoubleSide}):M.film]};
  for(const q of[sacco,collo])q.geo.userData.tieni=1}
function cartone(S,lato){const c=document.createElement('canvas');c.width=512;c.height=384;const g=c.getContext('2d');g.fillStyle='#cfa269';g.fillRect(0,0,512,384);if(!lato){g.fillStyle='#b98d53';g.fillRect(0,189,512,6);g.fillStyle=S.o.sigilla==='nastro'||S.m.raggruppa!=='cube'?'#e3c48f':'#c39657';g.fillRect(0,160,512,64)}
  g.fillStyle=S.col;g.fillRect(lato?140:300,lato?110:20,lato?232:190,lato?164:120);g.fillStyle='#144182';g.fillRect(lato?140:300,lato?160:58,lato?232:190,lato?66:46);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const w=S.nome||R.PRODOTTI[S.prod].nome;let n=48;do{g.font=`700 ${n}px "Space Grotesk",sans-serif`;n-=3}while(g.measureText(w).width>(lato?210:170)&&n>12);g.fillText(w,lato?256:395,lato?194:82);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=8;return x}
// posto del sacchetto i dentro il fardello o la scatola, dal fondo
function dentro(C,m,i){const [a,b,h]=C.ritto?[m.alt,m.larg,m.lung]:[m.lung,m.larg,m.alt],x=(i%C.nx-(C.nx-1)/2)*a,z=(Math.floor(i/C.nx)%C.ny-(C.ny-1)/2)*b,y=(Math.floor(i/C.nx/C.ny)+.5)*h;return new T.Matrix4().compose(C.gira?V(z,y,-x):V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,C.gira?Math.PI/2:0,C.ritto?Math.PI/2:0,'YZX')),UNO)}
// sacchetti fusi in una sola forma, con il film o il vassoio attorno
function mazzo(S,C,m){const b=C.per>10?geoSacco(m,stileSacco(S),4,1,2):geoSacco(m,stileSacco(S),6,1,4),P=[],N=[],U=[],I=[[],[],[]],P0=b.attributes.position,v=V(0,0,0),nm=new T.Matrix3();let o=0;
  const metti=(g,q,dove)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;nm.getNormalMatrix(q);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q);P.push(v.x,v.y-C.alt/2,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u.getX(i),u.getY(i))}g.groups.forEach((r,k)=>{const d=I[dove(k)];for(let i=r.start;i<r.start+r.count;i++)d.push(g.index.array[i]+o)});o+=p.count};
  for(let i=0;i<C.per;i++)metti(b,dentro(C,m,i),k=>k===2?1:0);
  if(C.tipo==='vassoio'){const h=C.alt*.45;for(const s of[-1,1]){metti(new T.BoxGeometry(C.lung,h,.006),new T.Matrix4().makeTranslation(0,h/2,s*(C.larg/2-.003)),()=>2);metti(new T.BoxGeometry(.006,h,C.larg),new T.Matrix4().makeTranslation(s*(C.lung/2-.003),h/2,0),()=>2)}}else metti(new T.BoxGeometry(C.lung,C.alt,C.larg),new T.Matrix4().makeTranslation(0,C.alt/2,0),()=>2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I.flat());let k=0;I.forEach((l,i)=>{g.addGroup(k,l.length,i);k+=l.length});b.dispose();return g}
const nuovoSacco=(q=sacco)=>{const o=new T.Mesh(q.geo,q.mat);o.castShadow=o.receiveShadow=true;o.userData.sacco=1;return o},uno=()=>nuovoSacco(),nuovoCollo=()=>nuovoSacco(collo);
const sacchi=(n,g,q=collo)=>{const c=new T.InstancedMesh(q.geo,q.mat,n);c.castShadow=c.receiveShadow=true;c.frustumCulled=false;c.count=0;c.userData.sacco=1;g.add(c);return c};
const metti=(c,i,x,y,z,lungo)=>c.setMatrixAt(i,mtx.compose(V(x,y,z),qt.setFromAxisAngle(SU,lungo?0:Math.PI/2),UNO));
function pallet(S,quanti){ // origine a terra, al centro
  const C=R.carico(S),g=gruppo(),p=new Pz(),a=C.gira;for(let i=0;i<5;i++){const d=-C.P/2+.06+i*(C.P-.12)/4;a?p.b(C.Q,.022,.13,0,C.H-.011,d,K.le):p.b(.13,.022,C.Q,d,C.H-.011,0,K.le)}
  for(const s of[-1,0,1]){const d=s*(C.P/2-.05);a?p.b(C.Q,.02,.1,0,.01,d,'#bd8f58'):p.b(.1,.02,C.Q,d,.01,0,'#bd8f58');for(const t of[.07-C.Q/2,0,C.Q/2-.07])a?p.b(.14,C.H-.06,.1,t,C.H/2-.01,d,'#bd8f58'):p.b(.1,C.H-.06,.14,d,C.H/2-.01,t,'#bd8f58')}p.m(g);
  const c=sacchi(C.tot,g);for(let i=0;i<C.tot;i++){const q=C.posto(i);metti(c,i,q.x,q.y+C.alt/2,q.z,q.lungo)}
  const lx=a?C.Q-.02:C.P-.02,lz=a?C.P-.02:C.Q-.02,fo=[];if(S.o.falda)fo.push([C.H+.003,0]);if(S.o.inter)for(let k=1;k<C.strati;k++)fo.push([C.H+k*C.alt,C.di(k)]);const ff=fo.map(([y,n])=>{const o=lastra(g,lx,.006,lz,0,y,0,M.carta);o.userData.da=n;return o});
  const film=new T.Mesh(new T.BoxGeometry(lx+.07,1,lz+.07),M.film);film.visible=false;g.add(film);let cop=null;if(S.o.top&&S.m.avvolgi!=='spw'&&S.st.avvolgi!=='mano'){cop=lastra(g,lx+.09,.02,lz+.09,0,C.alto+.02,0,M.blu);cop.visible=false}
  g.userData={C,conta(n){c.count=n;for(const o of ff)o.visible=n>=o.userData.da},avvolto(f,t=1){film.visible=f>0;film.scale.y=Math.max(.01,(C.alto-.08)*f);film.position.y=.1+film.scale.y/2;if(cop)cop.visible=t>.52}};g.userData.conta(quanti);return g}

// ---------- trasporti ----------
const dis=(a,b)=>Math.hypot(...a.map((v,i)=>b[i]-v)),misura=p=>p.slice(1).reduce((t,q,i)=>t+dis(q,p[i]),0);
// punto a distanza s lungo una spezzata; i punti sono [x,y,z] o [x,z]
function lungo(P,s){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=dis(a,b);if(s<=l||i===P.length-1){const f=l?Math.min(1,Math.max(0,s/l)):0,m=a.map((v,j)=>v+(b[j]-v)*f),z=a.length-1,o=Math.hypot(b[0]-a[0],b[z]-a[z]);return{x:m[0],y:z===2?m[1]:0,z:m[z],a:Math.atan2(b[z]-a[z],b[0]-a[0]),su:z===2?Math.atan2(b[1]-a[1],o):0}}s-=l}}
const curva=(a,b,c)=>Math.abs((b[0]-a[0])*(c[2]-b[2])-(b[2]-a[2])*(c[0]-b[0]))>.01;
function nastri(P,largo){ // nastro dei sacchi: segue le quote e copre gli angoli
  const g=gruppo(),m=[];P.slice(1).forEach((b,i)=>{const a=P[i],o=Math.hypot(b[0]-a[0],b[2]-a[2]);if(o<.05)return;const l=dis(a,b),su=Math.atan2(b[1]-a[1],o),dopo=i<P.length-2&&curva(a,b,P[i+2])?largo/2:0,prima=i&&curva(P[i-1],a,b)?largo/2:0,t=gruppo(g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),n=l+dopo-prima,sp=(dopo+prima)/2,p=new Pz();
    t.rotation.order='YZX';t.rotation.y=-Math.atan2(b[2]-a[2],b[0]-a[0]);t.rotation.z=su;m.push(lastra(t,n,.03,largo,sp,-.02,0,M.nastro));p.b(n,.09,largo-.06,sp,-.09,0,K.gr);for(const s of[-1,1])p.b(n,.13,.04,sp,-.06,s*(largo/2+.02),K.in_).c(.05,largo,sp+s*n/2,-.05,0,K.sc,'z');
    if(su>.08)for(let x=-n/2+.2;x<n/2;x+=.35)p.b(.02,.035,largo-.04,sp+x,.01,0,K.sc);if(n>.5){p.b(.16,.16,.12,sp+n/2-.2,-.12,largo/2+.1,K.ac);motore(p,sp+n/2-.2,-.12,largo/2+.28,'z',.85)}for(let x=-n/2+.25;x<n/2-.1;x+=.5)for(const s of[-1,1])bullone(p,sp+x,-.06,s*(largo/2+.042),'z',.01);p.m(t);
    const w=new Pz(),u=[(b[0]-a[0])/o,(b[2]-a[2])/o],k=Math.max(1,Math.round(o/1.7));for(let j=0;j<=k;j++){const f=(j+.12)/(k+.24),y=a[1]+(b[1]-a[1])*f-.12;if(y<.15)continue;for(const s of[-1,1]){const x=a[0]+(b[0]-a[0])*f-u[1]*s*largo/2,z=a[2]+(b[2]-a[2])*f+u[0]*s*largo/2;gamba(w,x,y,z)}}if(w.vp.length)w.m(g)});g.userData.belt=m;return g}
function rulliere(P,salta){ // rulliere dei pallet, quota 0,6; salta = tratti già dentro l'avvolgitore
  const g=gruppo();P.slice(1).forEach((b,i)=>{const a=P[i],l=dis(a,b);if(l<.05)return;const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),angolo=(j)=>j>0&&j<P.length-1&&Math.abs((P[j][0]-P[j-1][0])*(P[j+1][1]-P[j][1])-(P[j][1]-P[j-1][1])*(P[j+1][0]-P[j][0]))>.01,d0=angolo(i)?-.62:0,d1=angolo(i+1)?.62:0,t=gruppo(g,a[0],0,a[1]),p=new Pz();t.rotation.y=-ang;
    const pezzi=[];let s=i?-d0:-.75;const fine=l+d1;for(const [x0,x1] of salta(i,l)){if(x0>s)pezzi.push([s,Math.min(fine,x0)]);s=Math.max(s,x1)}if(s<fine-.05)pezzi.push([s,fine]);
    for(const [x0,x1] of pezzi){const n=x1-x0;if(n<.1)continue;for(const z of[-.655,.655]){p.b(n,.18,.05,(x0+x1)/2,.5,z,'#b9bec3');for(let x=x0+.2;x<x1;x+=.42)p.c(.024,.056,x,.49,z,K.sc,'z',.024,12)}for(let x=x0+.06;x<x1;x+=.125)p.c(.038,1.25,x,.562,0,'#dcdfe2','z',.038,9);const k=Math.max(1,Math.round(n/1.8));for(let j=0;j<=k;j++)for(const z of[-.6,.6]){const x=x0+.12+(n-.24)*j/k;gamba(p,x,.42,z,.075,'#b9bec3')}motore(p,x0+.4,.4,-.8,'z')}
    if(p.vp.length)p.m(t)});return g}

// ---------- linea ----------
const usa=o=>{o.traverse(c=>{if(c.geometry&&!c.geometry.userData.tieni)c.geometry.dispose();if(c.isInstancedMesh)c.dispose()});o.parent?.remove(o)};
function libera(){while(mondo.children.length)usa(mondo.children[0]);L=null}
const fantasma=g=>g.traverse(o=>{if(o.isMesh&&!o.userData.sacco){if(o.userData.marchio)o.visible=false;o.material=M.ombra;o.castShadow=false}});
let dove='';
// caduta = macchine da far scendere dall'alto; quadro = come mettere la camera
function linea(S,{cade=[],guarda:gu}={}){
  const prima=L&&L.p&&{box:JSON.stringify(L.p.box),c:dove&&L.scatole[dove]?.getCenter(V(0,0,0))};
  const pieno=L&&L.car?Math.min(.9,L.car[L.k].n/L.C.tot):.55;libera();vesti(S);const p=R.pianta(S),C=R.carico(S),rulli=R.rulli(S),mano=f=>S.st[f]==='mano',G=p.g;
  L={S,p,C,G,rulli,F:p.F,st:{},presa:null,car:[],k:0,viaggio:[],t:0,tf:0,nati:0,presi:0,finiti:0,fermi:0,pronti:[],kF:0,C1:null,su:{},tav:[],grp:null};
  for(const f of L.F){const [x,z,a]=p.posti[f],g=gruppo(mondo,x,0,z);g.rotation.y=-a*Math.PI/180;const m=crea(S,f,uno);if(m){g.add(m);g.userData.m=m.userData}if(S.st[f]==='ho')fantasma(g);L.st[f]=g}
  const gi=L.st.impila,k=mano('impila')?'mano':S.m.impila;L.piano=rulli?.6:0;
  if(mano('impila')){L.gente=[];for(let i=0;i<Math.min(4,S.gente.impila);i++){const o=persona(),s=nuovoCollo();s.position.set(.4,1.18,0);s.rotation.y=Math.PI/2;o.add(s);o.userData.s=s;gi.add(o);L.gente.push(o)}}
  // sacchi: un nastro per ogni collegamento, fatto dei pezzi scelti
  const ho=f=>S.st[f]==='ho',qc=S.q/C.per,fa=(S.fa||S.q)/C.per; // la macchina che il cliente ha già tiene sempre il passo: non ne sappiamo la velocità
  const giri=(f,q)=>3600/(mano(f)?fa*1.02:Math.max(R.maxDi(S,S.m[f]),ho(f)?q*1.08:0));
  L.tf0=3600/Math.min(S.q,S.st.riempi==='nuova'?R.maxDi(S,S.m.riempi):mano('riempi')&&S.fa||1e9);L.tp=giri('impila',qc);const tg=p.g.raggruppa?giri('raggruppa',qc):0;L.tc=Math.max(L.tf0*C.per,tg);
  const passoDa=S.st.riempi!=='mano'&&R.PASSO[S.m.riempi],in_piedi=S.m.raggruppa==='bundlev'&&!mano('raggruppa');
  L.fl=p.flussi.map((f,i)=>{const pic=i<p.flussi.length-1,m=pic?sacco.m:C,largo=pic?.42:.62,le=misura(f.esce),lun=pic&&in_piedi?m.larg:m.lung,ps=pic?lun+.06:Math.max(lun+.12,.42),ogni=i?L.tc:L.tf0,o={via:f.punti,ls:misura(f.punti),n:[],crea:pic?uno:nuovoCollo,h:m.alt/2,L:m.lung/2,passo:ps,v:Math.max(.36,ps*1.15/ogni),belt:[]};
    o.posa=i?()=>[0,0]:passoDa?s=>{const k=pic&&in_piedi?1:1-lim(s,.35,.85);return[k,k]}:S.st.riempi!=='mano'&&S.m.riempi==='dr'?s=>[1-lim(s,1.85,2.3),0]:pic&&in_piedi?s=>{const k=lim(s,le+.05,le+.55);return[k,k]}:()=>[0,0];
    const su=(g)=>{if(!g)return;mondo.add(g);o.belt.push(...g.userData.belt||[])};if(f.esce.length>1)su(nastri(f.esce,largo));for(const q of fusi(p.link[f.a].tr))su(tratto(q,{sup:p.link[f.a].sup,largo,alt:pic&&in_piedi?m.lung:m.alt}));const e=f.a==='impila'&&['smart','pro','psm'].includes(k)?f.entra.slice(0,-1):f.entra;if(e.length>1)su(nastri(e,largo));return o});
  L.ult=L.fl[L.fl.length-1];if(p.g.raggruppa){const u=L.st.raggruppa.userData.m;L.grp={n:Math.floor(C.per/2),t:0,tg,pila:sacchi(C.per,L.st.raggruppa,sacco)};for(let i=0;i<C.per;i++)L.grp.pila.setMatrixAt(i,dentro(C,sacco.m,i).premultiply(new T.Matrix4().makeTranslation(u.pila[0],u.pila[1]+.005,0)))}
  L.tipo=gi.userData.m?.tipo||'mano';L.mano=nuovoCollo();L.mano.visible=false;gi.add(L.mano);
  // pallet in lavoro
  G.impila.pal.forEach(([x,z],i)=>{const g=pallet(S,0);g.position.set(x,L.piano,z);gi.add(g);L.car.push({g,x,z,n:0,vuoto:1,via:i})});
  let gia=Math.floor(C.tot*pieno);if(L.tipo==='strati'){gia=C.di(Math.max(0,Math.min(C.strati-1,Math.round(C.strati*pieno))));L.kF=C.strato(gia);L.cf=sacchi(Math.max(...C.per2),gi);L.cc=sacchi(Math.max(...C.per2),gi)}L.car[0].n=gia;L.car[0].g.userData.conta(gia);L.yp=L.piano;
  if(L.tipo==='strati')aggiornaStrati(0,1);
  // pallet in viaggio
  L.lw=p.vie.map(v=>misura(v.slice(0,-1)));L.uf=misura(p.vie[0])-L.lw[0]-.1;L.vie=p.vie.map(v=>v);const wm=L.st.avvolgi.userData.m;L.yw=rulli?.6:wm.y0||0;L.tw=mano('avvolgi')?Math.min(240,2900*C.tot/fa):3600/Math.max(R.MACCHINE[S.m.avvolgi].max,ho('avvolgi')?qc/C.tot*1.2:0)*.84;
  if(rulli){const l=p.link.avvolgi,I=p.posti.impila,W=p.posti.avvolgi,in0=l.tr.length?[l.tr[0].x,l.tr[0].z]:W;mondo.add(rulliere([R.nel(I,...G.impila.pal[0]),in0],()=>[]),rulliere([R.nel(W,G.avvolgi.box[1],0),p.fine],()=>[[-1,.02]]));if(p.vie[1])mondo.add(rulliere(p.vie[1].slice(0,3),()=>[]));
    for(const q of fusi(l.tr)){const g=tratto(q,{pal:1});mondo.add(g);if(g.userData.tavola)L.tav.push({o:g.userData.tavola[0],x:nelT(q)[0],z:nelT(q)[1],a:-q.a*Math.PI/180,r:0})}viaggia(1,L.uf);viaggia(.3,0)}
  else{L.mul={g:muletto(),coda:[]};mondo.add(L.mul.g);const n=normale('avvolgi'),W=p.posti.avvolgi;L.mul.p=[W[0]+n[0]*3.6,W[1]+n[1]*3.6,testaDi(n)];const o=deposita('W',W);o.t=.3;L.finite=[];const q=deposita('F',slot(0));q.t=1;L.finite.push(q)}
  const st=mano('impila')?null:G.impila.box;if(S.o.prot&&st&&S.st.impila==='nuova'){const v=[['x0',0,1,0],...(R.magazzino(S)?[['smart','pro'].includes(S.m.impila)?['z1',1.305-G.impila.xc,1.7,1]:['x0',G.impila.pal[0][1],1.7,1]]:[]),...(rulli?G.impila.pal.map(q=>['x1',q[1],1.5,1]):G.impila.pal.map(q=>[q[1]<0?'z0':'z1',q[0],1.7,1]))];gi.add(recinto([st[0]-.2,st[1]+.2,st[2]-.2,st[3]+.2],v))}
  if(S.o.prot&&S.st.avvolgi==='nuova'&&rulli){const b=G.avvolgi.box;L.st.avvolgi.add(recinto([b[0]+.6,b[1]-.6,b[2]-.1,b[3]+.35],[['x0',0,1.5,1],['x1',0,1.5,1]]))}
  // coda già formata quando una macchina non sta al passo, così si vede subito
  L.fl.forEach((o,i)=>{const f=p.flussi[i].a,ogni=i?L.tc:L.tf0,coda=S.st[f]!=='ho'&&giri(f,qc)*(i<L.fl.length-1?1/C.per:1)>ogni*1.002,passo=coda?o.passo:Math.max(o.passo,o.v*ogni);for(let s=o.ls;s>.4;s-=passo)nasce(o,s);if(coda)o.belt.forEach(b=>b.material=M.rosso)});
  const [x0,z0,x1,z1]=p.box,suolo=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshBasicMaterial({color:'#f2f5f9'}));suolo.rotation.x=-Math.PI/2;suolo.position.set((x0+x1)/2,-.012,(z0+z1)/2);mondo.add(suolo);const q=new T.LineLoop(new T.BufferGeometry().setFromPoints([V(x0,.02,z0),V(x1,.02,z0),V(x1,.02,z1),V(x0,.02,z1)]),new T.LineDashedMaterial({color:col('#7f95b8'),dashSize:.25,gapSize:.18}));q.computeLineDistances();mondo.add(q);
  L.scatole={};for(const f of L.F){const a=p.aree[f];L.scatole[f]=new T.Box3(V(a[0],0,a[1]),V(a[2],G[f].h,a[3]))}
  for(const f of L.F.slice(1)){const l=p.link[f];if(f==='avvolgi'&&!rulli)continue;const b=new T.Box3().setFromPoints(l.pt.map(([x,z])=>V(x,0,z))).expandByScalar(f==='avvolgi'?.7:.4);b.min.y=0;b.max.y=Math.max(1.2,...l.tr.map(q=>(q.y0||0)+.4));L.scatole['t:'+f]=b;L.scatole['t:'+f].mezzo=l.pt[Math.floor(l.pt.length/2)]}
  if(!fermo)cade.forEach((f,i)=>{L.su[f]=-i*.6;L.st[f].position.y=6;L.st[f].visible=!i});
  if(gu!==undefined)gu?guarda(gu):gu===''?inquadra():0;else if(!prima||dove&&!L.scatole[dove])inquadra();else if(dove&&prima.c)meta.fuoco.add(L.scatole[dove].getCenter(V(0,0,0)).sub(prima.c));else if(prima.box!==JSON.stringify(p.box))inquadra();if(!prima)salta();area();avanza(0)}
// i tratti dritti di fila diventano un nastro solo
const fusi=l=>l.reduce((r,q)=>{const u=r[r.length-1];if(u&&u.t==='n'&&q.t==='n')r[r.length-1]={...u,l:u.l+q.l,y1:q.y1};else r.push(q);return r},[]);
const nelT=q=>R.nel([q.x,q.z,q.a],.75,0);
function nasce(o,s){const g=o.crea();g.rotation.order='YZX';mondo.add(g);o.n.push({g,s});if(o===L.fl[0])L.nati++}
function viaggia(t,u,via=0,g=pallet(L.S,L.C.tot)){mondo.add(g);const o={g,u,t,gira:0,via};g.userData.avvolto(t>=1?1:0,t);L.viaggio.push(o);return o}
const normale=f=>{const a=L.p.posti[f][2]*Math.PI/180;return[-Math.sin(a),Math.cos(a)]},testaDi=n=>Math.atan2(-n[1],-n[0]);
const slot=i=>R.nel(L.p.posti.avvolgi,L.G.avvolgi.box[1]+.95+i*1.35,0);
function deposita(fase,P,g=pallet(L.S,L.C.tot),n){mondo.add(g);const o={g,fase,x:P[0],z:P[1],y:fase==='W'?L.yw:0,t:0,gira:0,n:n||normale(fase==='A'?'impila':'avvolgi'),a:-L.p.posti[fase==='A'?'impila':'avvolgi'][2]*Math.PI/180};g.userData.avvolto(fase==='F'?1:0);L.viaggio.push(o);return o}

function avanza(dt){
  if(!L)return;const n=Math.max(1,Math.ceil(dt/.3));for(let i=0;i<n;i++)passo(dt/n);disegna(dt)}
function passo(dt){
  if(!dt||SCENA.passo?.(dt))return;const {S,C}=L;L.t+=dt;
  // sacchi sui nastri
  const corre=o=>{const d=o.n.sort((a,b)=>b.s-a.s);let m=o.ls+o.passo;for(const q of d){q.s=Math.max(q.s,Math.min(q.s+o.v*dt,m-o.passo));m=q.s}return m>=o.passo||!d.length};
  const lib=corre(L.fl[0]);L.tf+=dt;if(L.tf>=L.tf0){if(lib){nasce(L.fl[0],0);L.tf%=L.tf0;L.bloccata=false}else{L.tf=L.tf0;L.bloccata=true;L.fermi+=dt}}
  if(L.grp){const g=L.grp,a=L.fl[0].n[0],vai=corre(L.ult);g.t+=dt;if(a&&a.s>=L.fl[0].ls-.01&&g.n<2*C.per){usa(a.g);L.fl[0].n.shift();g.n++}if(g.n>=C.per&&g.t>=g.tg&&vai){g.n-=C.per;g.t=0;nasce(L.ult,0)}}
  // pallettizzatore
  const d=L.ult.n,c=L.car[L.k],primo=d[0]&&d[0].s>=L.ult.ls-.01;
  if(L.presa){const P=L.presa;P.t+=dt;const giu=L.tipo==='presa'?(S.m.impila==='p700'?.6:.72):.5;
    if(!P.giu&&P.t>=L.tp*giu){P.giu=1;if(L.tipo!=='strati'){c.n++;c.g.userData.conta(c.n)}}
    if(P.t>=L.tp){L.resto=Math.min(P.t-L.tp,L.tp*.3);if(L.tipo==='strati')L.pronti.push(P.j);L.presa=null;if(L.tipo!=='strati'&&c.n>=C.tot)parte(c)}}
  if(L.tipo==='strati'){scendi(dt);const per=C.per2[L.kF%2];
    if(L.C1){L.C1.t+=dt/L.C1.d;if(L.C1.t>=1){c.n+=L.C1.n;c.g.userData.conta(c.n);L.C1=null}}
    if(c.n>=C.tot&&!L.C1&&L.yp<=L.piano+.03)parte(c);
    if(L.pronti.length>=per&&!L.C1&&c.vuoto>=1&&c.n<C.tot){L.C1={t:0,k:L.kF,n:per,d:Math.min(9,per*L.tp*.92)};L.pronti=[];L.kF=(L.kF+1)%C.strati}
    if(!L.presa&&primo&&L.pronti.length<per)prendi(d[0],L.pronti.length)}
  else if(!L.presa&&primo&&c.vuoto>=1&&c.n<C.tot)prendi(d[0],c.n);
  for(const q of L.car)if(q.vuoto<1&&libero(q))q.vuoto=Math.min(1,q.vuoto+dt/(L.tipo==='strati'?6:9));
  if(L.rulli)suiRulli(dt);else colMuletto(dt)}
function prendi(o,j){usa(o.g);L.ult.n.splice(L.ult.n.indexOf(o),1);L.presa={t:L.resto||0,j};L.resto=0;L.presi++}
const libero=q=>L.rulli?!L.viaggio.some(o=>o.via===q.via&&o.u<-L.lw[q.via]+1.5):!L.viaggio.some(o=>o.fase==='A'&&o.car===q&&!o.preso);
function parte(c){ // il pallet pieno lascia la stazione, ne arriva uno vuoto
  L.finiti++;const g=c.g,P=R.nel(L.p.posti.impila,c.x,c.z);g.parent.remove(g);if(L.rulli)viaggia(0,-L.lw[c.via],c.via,g);else{const n=normale('impila'),s=c.z<0?-1:1,o=deposita('A',P,g,[n[0]*s,n[1]*s]);o.car=c}
  c.g=pallet(L.S,0);L.st.impila.add(c.g);c.n=0;c.vuoto=0;if(L.car.length>1)L.k=1-L.k;L.yp=L.piano}
function suiRulli(dt){
  for(const o of[...L.viaggio].sort((a,b)=>b.u-a.u)){const avanti=L.viaggio.filter(k=>k!==o&&(k.u>o.u||k.u===o.u&&k.via<o.via));
    if(o.u>=-.001&&o.t<1){o.u=0;gira(o,dt);continue}
    let m=o.t<1?0:L.uf;if(o.t<1&&avanti.some(k=>k.u<1.6))m=-1.75;for(const k of avanti)if(k.u<0)m=Math.min(m,k.u-1.5);
    o.u=Math.max(o.u,Math.min(m,o.u+.24*dt));if(o.t>=1&&o.u>.3)for(const k of avanti)if(k.t>=1&&k.u-o.u<1.5){usa(k.g);L.viaggio.splice(L.viaggio.indexOf(k),1)}}}
function gira(o,dt){o.t=Math.min(1,o.t+dt/L.tw);const f=lim(o.t,.1,.9);o.gira=L.st.avvolgi.userData.m.fisso||L.S.st.avvolgi==='mano'?0:f*Math.PI*2*L.S.o.giri;o.g.userData.avvolto(f>=.5?1:f*2,o.t)}
// il muletto porta il pallet pieno all'avvolgitore, poi lo mette da parte
function colMuletto(dt){
  const w=L.viaggio.find(o=>o.fase==='W');if(w&&w.t<1)gira(w,dt);const m=L.mul;
  if(!m.job){const a=L.viaggio.find(o=>o.fase==='A');let o,D,fase;if(w&&w.t>=1){o=w;fase='F';if(L.finite.length>=3){const v=L.finite.shift();usa(v.g);L.viaggio.splice(L.viaggio.indexOf(v),1);L.finite.forEach((q,i)=>{const s=slot(i);q.x=s[0];q.z=s[1]})}D=slot(L.finite.length)}else if(a&&!w){o=a;fase='W';D=L.p.posti.avvolgi}else return;
    const n=o.n,k=normale('avvolgi'),h=testaDi(n),h2=testaDi(k),pt=(P,v,d,a)=>[P[0]+v[0]*d,P[1]+v[1]*d,a],Po=[o.x,o.z],y1=fase==='W'?L.yw:0;
    m.job={o,fase,D,k,i:0,t:0,passi:[[m.p,pt(Po,n,3.4,h)],[pt(Po,n,3.4,h),pt(Po,n,FORCHE,h)],[0,o.y,o.y+.14,1.5],[pt(Po,n,FORCHE,h),pt(Po,n,3.4,h),1],[pt(Po,n,3.4,h),pt(D,k,3.4,h2),1],[pt(D,k,3.4,h2),pt(D,k,FORCHE,h2),1],[1,o.y+.14,y1,1.5],[pt(D,k,FORCHE,h2),pt(D,k,3.4,h2)]]}}
  const j=m.job,q=j.passi[j.i];if(typeof q[0]==='number'){j.t+=dt/q[3];j.o.y=q[1]+(q[2]-q[1])*Math.min(1,j.t);m.h=j.o.y;if(q[0]===0)j.o.preso=j.t>=1}
  else{const [a,b,porta]=q;let da=b[2]-a[2];da=Math.atan2(Math.sin(da),Math.cos(da));j.t+=dt/(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5+Math.abs(da)*1.2+.4);const f=lis(Math.min(1,j.t));m.p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+da*f];if(porta){j.o.fase='via';j.o.x=m.p[0]+Math.cos(m.p[2])*FORCHE;j.o.z=m.p[1]+Math.sin(m.p[2])*FORCHE;j.o.a=-(m.p[2]+Math.PI/2)}else m.h=0}
  if(j.t>=1){j.i++;j.t=0;if(j.i===7){const o=j.o;o.fase=j.fase;o.x=j.D[0];o.z=j.D[1];o.n=j.k;if(o.fase==='F')L.finite.push(o);else o.t=0}if(j.i>=j.passi.length)m.job=null}}

// il pallet scende mentre si riempie, poi torna ai rulli
function scendi(dt){const c=L.car[L.k],C=L.C,u=L.st.impila.userData.m;if(!u.alza)return;const f=c.n?C.strato(c.n-1)+1:0,v=c.vuoto<1||c.n>=C.tot?L.piano:Math.max(L.piano,u.tavola-.06-C.H-f*C.alt);L.yp+=Math.max(-.5*dt,Math.min(.5*dt,v-L.yp))}
// strati: si formano sul tavolo, poi scendono sul pallet
function aggiornaStrati(dt,subito){
  const {C}=L,u=L.st.impila.userData.m,c=L.car[L.k],[,z]=L.G.impila.pal[0],y=u.tavola,h=C.alt/2,base=C.di(L.kF),P=L.presa,liv=k=>C.H+k*C.alt,fatti=c.n>=C.tot?C.strati:c.n?C.strato(c.n-1)+1:0;let n=0;
  const mt=(j,f)=>{const q=C.posto(base+j),[ax,az]=u.arrivo,x=ax+(q.x-ax)*f,w=az+(q.z-az)*f,r=(q.lungo?0:Math.PI/2)*Math.min(1,f*2.2);L.cf.setMatrixAt(n++,mtx.compose(V(x,y+h,w),qt.setFromAxisAngle(SU,r),UNO))};
  for(const j of L.pronti)mt(j,1);if(P)mt(P.j,lis(Math.min(1,P.t/L.tp)));L.cf.count=n;L.cf.instanceMatrix.needsUpdate=true;
  if(subito)scendi(99);
  const giraP=P?Math.min(1,P.t/L.tp*2.2)*(C.posto(base+P.j).lungo?0:1):0,l=L.yp+liv(fatti),r=u.strato(L.C1?L.C1.t:null,L.yp,giraP,l+.03);
  L.cc.count=0;if(L.C1){const t=L.C1.t,b=C.di(L.C1.k),sc=lis(lim(t,0,u.alza?.45:.3)),yy=u.alza?y+(l-y)*lis(lim(t,.55,.78)):(r??y)-(.03*lim(t,.7,.84));for(let j=0;j<L.C1.n;j++){const q=C.posto(b+j);metti(L.cc,j,q.x,yy+h,q.z+z*sc,q.lungo)}L.cc.count=L.C1.n;L.cc.instanceMatrix.needsUpdate=true}}

function disegna(dt){
  const {S,p,C}=L;for(const f of L.fl)for(const o of f.n){const q=lungo(f.via,o.s),[k,y]=f.posa(o.s);o.g.position.set(q.x,q.y+f.h+(f.L-f.h)*k,q.z);o.g.rotation.set(0,-q.a+y*Math.PI/2,k?Math.PI/2*k:q.su)}
  if(L.grp){const g=L.grp;g.pila.count=Math.min(g.n,C.per);L.st.raggruppa.userData.m.anima(L.t/Math.max(1.6,C.per*L.tf0/3)%1,g.n)}
  L.st.riempi.userData.m.anima(L.bloccata?1:Math.min(1,L.tf/L.tf0),dt);
  const u=L.st.impila.userData.m,c=L.car[L.k],P=L.presa;
  for(const q of L.car){const v=1-lis(q.vuoto);q.g.visible=q.vuoto>0;let x=q.x,z=q.z,y=L.piano;if(u?.alza)y=L.yp;if(v>0){if(L.rulli&&u?.magZ)z+=u.magZ*v;else if(L.rulli&&u?.magX&&R.magazzino(S))x+=(u.magX-q.x)*v;else{z+=(q.z<0?-1:1)*1.7*v;y+=.3*Math.sin(Math.min(1,v*1.3)*Math.PI)*.8}}q.g.position.set(x,y,z)}
  if(L.tipo==='presa'){const i=Math.min(P?P.j:c.n,C.tot-1),q=C.posto(i);u.ciclo(P?Math.min(1,P.t/L.tp):0,{x:c.x+q.x,z:c.z+q.z,y:L.piano+q.y,lungo:q.lungo},L.mano,!P);if(P?.giu)L.mano.visible=false}
  else if(L.tipo==='strati')aggiornaStrati(dt);
  else{const n=L.gente.length,g=L.tp*n;L.gente.forEach((o,i)=>{const f=((L.t+i*L.tp)%g)/g,va=f<.5,k=lis(va?f*2:2-f*2),s=i%2?-1:1;o.position.set(-1.95+k*1.35,0,s*(.95+.12*Math.floor(i/2)+Math.sin(k*Math.PI)*.35));o.rotation.y=va?0:Math.PI;o.userData.s.visible=va;o.userData.passo(L.t*1.7+i,va)})}
  let w=null;for(const o of L.viaggio){if(L.rulli){const v=L.vie[o.via],s=o.u+L.lw[o.via],q=lungo(v,s),a=lungo(v,Math.max(0,s-.4)),b=lungo(v,s+.4),d=Math.hypot(b.x-a.x,b.z-a.z)>.05?Math.atan2(b.z-a.z,b.x-a.x):q.a;o.g.position.set(q.x,.6,q.z);o.g.rotation.y=-d+o.gira;o.a=-d;if(o.u>=-.01&&o.t<1)w=o}else{o.g.position.set(o.x,o.y,o.z);o.g.rotation.y=o.a+o.gira;if(o.fase==='W'&&o.t<1)w=o}}
  for(const v of L.tav){const o=L.viaggio.find(o=>Math.hypot(o.g.position.x-v.x,o.g.position.z-v.z)<.7);let r=o?o.a-v.a:0;r=Math.atan2(Math.sin(r),Math.cos(r));v.r+=(r-v.r)*(o?1:Math.min(1,dt*.8));v.o.rotation.y=v.r}
  const m=L.st.avvolgi.userData.m,f=w?lim(w.t,.1,.9):0,an=f*Math.PI*2*S.o.giri;m.anima(w?w.t:0,an,C.alto,!!w);lembo(m,w,f,m.fisso?0:an);
  if(L.mul){L.mul.g.visible=!(L.solo||dove)||!!L.mul.job;const [x,z,a]=L.mul.p;L.mul.g.position.set(x,0,z);L.mul.g.rotation.y=-a;L.mul.g.userData.forche.position.z=((L.mul.h||0))*1000}}
// film teso dalla bobina allo spigolo del pallet
function lembo(m,w,f,a){
  if(!L.lembo){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setIndex([0,1,2,2,1,3]);g.computeVertexNormals();L.lembo=new T.Mesh(g,M.teso);L.lembo.frustumCulled=false;L.st.avvolgi.add(L.lembo)}
  L.lembo.visible=!!(w&&m.film&&f>0&&f<1&&L.S.st.avvolgi==='nuova');if(!L.lembo.visible)return;const [x,y,z]=m.film(),C=L.C,ex=(C.gira?C.Q:C.P)/2+.03,ez=(C.gira?C.P:C.Q)/2+.03,d=Math.hypot(x,z);let b=null,mx=-9;
  for(const i of[-1,1])for(const j of[-1,1]){const cx=i*ex*Math.cos(a)+j*ez*Math.sin(a),cz=-i*ex*Math.sin(a)+j*ez*Math.cos(a),k=(cx*z-cz*x)/d*(m.fisso?-1:1)+.25*(cx*x+cz*z)/d;if(k>mx){mx=k;b=[cx,cz]}}
  const q=L.lembo.geometry.attributes.position,base=L.yw+.1,su=L.yw+C.alto;q.setXYZ(0,x,y-.25,z);q.setXYZ(1,x,y+.25,z);q.setXYZ(2,b[0],Math.max(base,y-.25),b[1]);q.setXYZ(3,b[0],Math.min(su,Math.max(base+.1,y+.25)),b[1]);q.needsUpdate=true}

// ---------- viste ----------
function unSacco(S){libera();vesti(S);const o=nuovoSacco();o.position.y=sacco.m.alt/2;o.rotation.y=.35;mondo.add(o);meta.fuoco.set(0,.06,0);meta.d=1.15+sacco.m.lung;meta.az=.25;meta.el=.72}
function unOra(S){ // i pallet che escono in un'ora
  libera();vesti(S);const n=R.carico(S).tot,qc=Math.ceil(S.q/R.collo(S).per),k=Math.min(40,Math.max(1,Math.ceil(qc/n))),righe=k>24?4:k>12?3:k>5?2:1,per=Math.ceil(k/righe);
  for(let i=0;i<k;i++){const g=pallet(S,Math.min(n,qc-i*n));g.position.set((i%per-(per-1)/2)*1.75,0,-Math.floor(i/per)*1.7);mondo.add(g)}
  if(S.via!=='esigenza'){const u=persona();u.position.set(-(per-1)/2*1.75-1.5,0,.5);u.rotation.y=-.6;mondo.add(u)}meta.az=.3;meta.el=.3;adatta([-(per-1)/2*1.75-1.9,0,-(righe-1)*1.7-.5],[(per-1)/2*1.75+.7,2.1,.9],.82)}
function mira(c,v){c.position.set(v.fuoco.x+v.d*Math.cos(v.el)*Math.sin(v.az),v.fuoco.y+v.d*Math.sin(v.el),v.fuoco.z+v.d*Math.cos(v.el)*Math.cos(v.az));c.lookAt(v.fuoco);c.updateMatrixWorld()}
const adatta=(a,b,largo,basso,alto)=>stringi([[a,b]],largo,basso,alto);
// distanza minima che fa stare tutte le scatole [min,max] nell'inquadratura
function stringi(sc,largo=.94,basso=largo,alto=largo){
  const P=sc.flatMap(([a,b])=>[a[0],b[0]].flatMap(x=>[a[1],b[1]].flatMap(y=>[a[2],b[2]].map(z=>V(x,y,z))))),e=new T.Box3().setFromPoints(P),c=cam.clone();e.getCenter(meta.fuoco);
  const des=V(0,0,0),su=V(0,0,0),q=V(0,0,0);for(let giro=0;giro<3;giro++)for(let d=3;d<110;d*=1.02){mira(c,{...meta,d});let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){q.copy(p).project(c);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
    if(x1-x0<=2*largo&&y1-y0<=alto+basso){meta.d=d;const h=d*Math.tan(cam.fov*Math.PI/360);c.matrixWorld.extractBasis(des,su,q);meta.fuoco.addScaledVector(des,(x0+x1)/2*h*cam.aspect).addScaledVector(su,((y0+y1)/2-(alto-basso)/2)*h);break}}}
const alti=()=>Math.max(...L.F.map(f=>L.scatole[f].max.y));
const tutte=()=>{const [x,z]=L.p.fine;return[...L.F.map(f=>[L.scatole[f].min.toArray(),L.scatole[f].max.toArray()]),[[x-.7,0,z-.7],[x+.7,1.8,z+.7]]]};
const margini={su:30,giu:40},sotto=()=>1-2*margini.giu/Math.max(260,box.clientHeight),sopra=()=>1-2*margini.su/Math.max(260,box.clientHeight); // spazio per i comandi sopra la scena
function inquadra(modo){if(!L)return;dove='';const [x0,z0,x1,z1]=L.p.box;if(modo==='alto'){meta.az=x1-x0>=z1-z0||cam.aspect<1?0:Math.PI/2;meta.el=1.5;adatta([x0,0,z0],[x1,alti(),z1],.95,sotto(),sopra())}
  else{ // l'angolo che avvicina di più la linea e mostra il davanti delle macchine
    meta.el=z1-z0<9?.34:.62;let m=null;for(const az of[-.95,-.6,-.35,.4,.65,.95]){meta.az=az;stringi(tutte(),.93,sotto(),sopra());const f=L.F.reduce((s,k)=>{const a=L.p.posti[k][2]*Math.PI/180;return s+Math.cos(az+a)},0)/L.F.length,c=meta.d*(1.3-.3*f);if(!m||c<m.c)m={c,az}}meta.az=m.az;stringi(tutte(),.93,sotto(),sopra())}if(fermo)salta()}
function guarda(f){box.querySelectorAll('.effetto').forEach(e=>e.remove());box.classList.remove('vola');if(!L||!L.scatole[f])return;dove=f;const b=L.scatole[f];if(f.startsWith('t:')){const l=L.p.link[f.slice(2)];meta.az=.6-l.tr[0].a*Math.PI/180;meta.el=.62;adatta(b.min.clone().addScalar(-.5).setY(0).toArray(),b.max.clone().addScalar(.5).setY(1.4).toArray(),.85,sotto(),sopra());if(fermo)salta();return}
  const a=L.p.posti[f][2]*Math.PI/180,S=L.S,davanti=f==='impila'&&S.st.impila!=='mano'&&['smart','pro'].includes(S.m.impila)&&R.magazzino(S);meta.el=davanti?.42:.3;
  // di tre quarti, dal lato in cui le altre macchine non coprono questa
  const q=b.getCenter(V(0,0,0)),altre=L.F.filter(k=>k!==f).map(k=>L.scatole[k].clone().expandByScalar(.2)),copre=v=>altre.filter(k=>new T.Ray(q,V(Math.sin(v)*Math.cos(meta.el),Math.sin(meta.el),Math.cos(v)*Math.cos(meta.el))).intersectsBox(k)).length;let m=null;for(const v of(davanti?[-.62,-.3,-.95]:[.55,-.55,.2,.95,-.95]).map(v=>v-a)){const c=copre(v);if(!m||c<m.c)m={c,v}}meta.az=m.v;
  const c=L.G[f].box,[x0,z0,x1,z1]=R.area(L.p.posti[f],davanti?[c[0],c[1],c[2],1.6]:c);adatta([x0+.2,0,z0+.3],[x1-.2,b.max.y,z1-.2],.95,sotto(),sopra());if(fermo)salta()}
const salta=()=>{vista.fuoco.copy(meta.fuoco);for(const k of['d','az','el'])vista[k]=meta[k]};
function cadono(dt){if(L)for(const f in L.su)if(L.su[f]<1){L.su[f]=Math.min(1,L.su[f]+dt/.8);L.st[f].visible=L.su[f]>0;L.st[f].position.y=6*Math.pow(1-Math.max(0,L.su[f]),4)}}

// ---------- immagini per le schede ----------
function mucchio(tipo){
  const g=gruppo(),caso=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),liscio=(c,h=.72)=>{const k=new T.Mesh(new T.SphereGeometry(1,64,40,0,Math.PI*2,0,Math.PI/2),mat(c,{roughness:1})),p=k.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.min(1,Math.hypot(x,z));p.setY(i,h*Math.pow(1-r,1.15)+.02*Math.sin(x*9)*Math.cos(z*11)*(1-r))}k.geometry.computeVertexNormals();k.castShadow=k.receiveShadow=true;g.add(k)};
  if(tipo==='farina'){ // polvere: mucchio morbido con grumi, avvallamenti e una sessola
    liscio('#e9d9b4',.72);const k=g.children[0],p=k.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),r=Math.hypot(x,z);if(r<.97)p.setY(i,y+.03*Math.sin(x*17+z*6)*Math.sin(z*19-x*5)+.018*Math.sin(x*41)*Math.sin(z*37))}k.geometry.computeVertexNormals();
    const n=900,s=new T.InstancedMesh(new T.IcosahedronGeometry(.02,0),mat('#ffffff',{roughness:1}),n);for(let i=0;i<n;i++){const r=.25+.95*Math.sqrt(caso()),a=caso()*7,h=.72*Math.pow(Math.max(0,1-r),1.15);s.setMatrixAt(i,mtx.compose(V(r*Math.cos(a),h+.008,r*Math.sin(a)),qt.setFromEuler(new T.Euler(caso()*3,caso()*6,0)),V(1,1,1).multiplyScalar(.4+caso())));s.setColorAt(i,col(['#efe2c2','#dcc894','#f7eed8'][Math.floor(caso()*3)]))}s.castShadow=true;g.add(s);
    const w=gruppo(g,.42,.36,.52),l=new T.Mesh(new T.CylinderGeometry(.17,.15,.52,28,1,true,0,Math.PI),new T.MeshStandardMaterial({color:col('#c3c9cf'),metalness:.8,roughness:.3,side:T.DoubleSide,envMapIntensity:.9}));l.rotation.set(0,0,Math.PI/2);l.rotation.x=Math.PI;const m=new T.Mesh(new T.CylinderGeometry(.03,.035,.34,16),mat('#8a5a34'));m.rotation.z=Math.PI/2;m.position.set(.42,-.09,0);for(const o of[l,m])o.castShadow=true;w.add(l,m);w.rotation.set(0,-.7,.42);return g}
  const [n,geo,tinte,piatto]={zucchero:[5200,new T.BoxGeometry(.026,.026,.026),['#ffffff','#dfe8f2','#b9cadd'],0],pellet:[900,new T.CylinderGeometry(.034,.034,.2,10),['#c08a4e','#a9743c','#d3a062'],1.2],crocchette:[420,new T.TorusGeometry(.062,.034,8,14),['#8d5226','#a4642f','#74401c'],0],mangime:[1000,new T.CylinderGeometry(.038,.038,.11,9),['#8a7a45','#a08f56','#716338'],1.2],sementi:[1500,new T.SphereGeometry(.036,10,8).scale(1.5,.7,1),['#e0a92e','#cf9420','#efc255'],0],plastica:[1500,new T.CylinderGeometry(.034,.034,.05,12),['#f3f6fa','#dfe7f1','#cfdcec'],0],inerti:[1300,new T.DodecahedronGeometry(.05,0),['#b9a98a','#9f9078','#cdbf9f'],0],riso:[1700,new T.SphereGeometry(.03,8,6).scale(2.1,.7,.8),['#f4eede','#e9dfc6','#fffaf0'],0],caffe:[900,new T.SphereGeometry(.05,10,8).scale(1.35,.7,1),['#5a341c','#6d4426','#472814'],0],frutta:[620,new T.SphereGeometry(.062,10,8).scale(1.4,.8,1),['#b9783a','#d3a062','#8f5426'],0],forno:[95,new T.SphereGeometry(.15,14,10).scale(1.5,.62,.8),['#d29a4e','#c2833a','#e0b06b'],0],lettiera:[1500,new T.DodecahedronGeometry(.045,0),['#c9d2da','#a9b8c6','#e6ebf0'],0],terriccio:[1700,new T.DodecahedronGeometry(.042,0),['#3f2a1b','#54391f','#2f2015'],0]}[tipo];
  const k=new T.InstancedMesh(geo,mat('#ffffff',{roughness:.85}),n);for(let i=0;i<n;i++){const r=Math.sqrt(caso()),a=caso()*Math.PI*2,h=.62*Math.pow(1-r,1.05);k.setMatrixAt(i,mtx.compose(V(r*Math.cos(a),h*(.75+.25*caso())+.035,r*Math.sin(a)),qt.setFromEuler(new T.Euler(caso()*3,caso()*6,caso()*.7+piatto)),UNO));k.setColorAt(i,col(tinte[Math.floor(caso()*3)]))}
  k.castShadow=k.receiveShadow=true;g.add(k);const s=new T.Mesh(new T.ConeGeometry(.97,.56,48),mat(tinte[1],{roughness:1}));s.position.y=.27;g.add(s);return g}
// scatta un'immagine senza toccare la scena in corso
function scatto(w,h,fai){const era={a:cam.aspect,m:mondo,l:L,d:dove,s:sacco,c:collo,v:{...meta,fuoco:meta.fuoco.clone()},vv:{...vista,fuoco:vista.fuoco.clone()},};scena.remove(mondo);mondo=gruppo(scena);L=null;sacco={};collo={};ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  fai();salta();mira(cam,vista);ren.render(scena,cam);const u=ren.domElement.toDataURL('image/jpeg',.86);libera();spoglia();scena.remove(mondo);mondo=era.m;scena.add(mondo);L=era.l;dove=era.d;sacco=era.s;collo=era.c;Object.assign(meta,era.v);Object.assign(vista,era.vv);cam.aspect=era.a;cam.updateProjectionMatrix();misuraTela.w=0;if(L)area();return u}
const vedi=(x,y,z,d,az,el)=>{meta.fuoco.set(x,y,z);Object.assign(meta,{d,az,el})};
// una foto per volta: un prodotto, oppure un lavoro fatto a mano
function immagine(k){
  const era=scena.background.clone();scena.background.set('#eef3fa');try{return ritrai(k)}finally{scena.background.copy(era)}}
function ritrai(k){
  if(R.PRODOTTI[k])return scatto(560,385,()=>{ombre(V(0,0,0),1.8);mondo.add(mucchio(k));vedi(0,.24,0,3.5,.4,.42)});
  const con=(st,q=400)=>{const s=R.nuovo();s.q=q;s.col='#e6d3a8';for(const f in st)s.st[f]=st[f];return s};
  if(k==='riempi')return scatto(560,385,()=>{const s=con({riempi:'mano'}),g=(vesti(s),crea(s,'riempi',uno));g.userData.anima(.8);mondo.add(g);ombre(V(0,0,0),3);vedi(0,1.3,.2,5.6,.75,.16)});
  if(k==='impila')return scatto(560,385,()=>{const s=con({impila:'mano',avvolgi:'mano'});vesti(s);const c=pallet(s,28),o=persona(),b=nuovoSacco();b.position.set(.42,1.18,0);b.rotation.y=Math.PI/2;o.add(b);o.userData.passo(1,1);o.position.set(-1.05,0,.1);mondo.add(c,o);ombre(V(0,0,0),3);vedi(-.25,.85,0,4.7,.35,.2)});
  if(k==='raggruppa')return scatto(560,385,()=>{const s=R.prodotto(R.nuovo(),'riso');s.st.raggruppa='mano';s.m.raggruppa='cube';vesti(s);const g=crea(s,'raggruppa',uno),C=R.collo(s),u=g.userData;for(let i=0;i<C.per;i++){const o=uno();o.applyMatrix4(dentro(C,sacco.m,i).premultiply(new T.Matrix4().makeTranslation(u.pila[0],u.pila[1],0)));g.add(o)}u.anima(0);mondo.add(g);ombre(V(0,0,0),3);vedi(-.1,.9,.2,4.4,.6,.3)});
  if(k==='avvolgi')return scatto(560,385,()=>{const s=con({impila:'mano',avvolgi:'mano'});vesti(s);const c=pallet(s,65),u=crea(s,'avvolgi');c.userData.avvolto(.5,0);const o=u.userData.mano;o.position.set(.35,0,1.35);o.rotation.y=Math.PI;o.userData.passo(.8,1);mondo.add(c,u);ombre(V(0,0,0),3);vedi(0,.98,.2,5.4,.5,.2)});
  const S=R.intorno(R.nuovo(),'smart');return fotoLinea(S,560,385)}
const fotoLinea=(S,w=640,h=440)=>scatto(w,h,()=>{linea(S,{guarda:''});for(let i=0;i<20;i++)passo(.5);disegna(0);meta.el=.42;stringi(tutte(),.95)});
function fotoMacchina(k,ho){const w=360,h=270,f=R.MACCHINE[k].f,S=R.intorno(R.nuovo(),k);if(ho)S.st[f]='ho';R.disponi(S,'dritta');S.o.mag=0;S.col='#e6d3a8';return scatto(w,h,()=>{linea(S,{guarda:f});for(let i=0;i<16;i++)passo(.5);disegna(0);const n=L.st[f];mondo.children.forEach(o=>{if(o!==n&&(f!=='avvolgi'||!L.viaggio.some(q=>q.g===o&&(q.fase?q.fase==='W':q.t>0&&q.t<1))))o.visible=false});const b=L.scatole[f].clone();b.max.y=Math.max(b.max.y,new T.Box3().setFromObject(n).max.y);adatta([b.min.x+(k==='psm'?1.4:k==='prc'?2.4:.2),0,b.min.z+.2],[b.max.x-(k==='prc'?1:.1),b.max.y,b.max.z-.1],.97)})}

// le foto escono su bianco anche se in quel momento la scena è sul grigio di «oggi»
const suBianco=f=>(...a)=>{const c=scena.background.clone();scena.background.set('#ffffff');try{return f(...a)}finally{scena.background.copy(c)}};
// ---------- avvio ----------
// capannone finto con lampade lunghe: serve solo a dare i riflessi all'acciaio
function ambiente(){const s=new T.Scene(),b=(l,h,p,x,y,z,c,k=1)=>{const m=new T.Mesh(new T.BoxGeometry(l,h,p),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);s.add(m)};b(20,.1,20,0,-3,0,'#b5b3ae');b(20,.1,20,0,7,0,'#8f949b');for(const i of[-1,1]){b(.1,10,20,i*10,2,0,'#868b92');b(20,10,.1,0,2,i*10,'#7d838b');b(20,2.6,20,0,-2.2,0,'#cfccc5');b(.2,9,2.6,i*9.6,2,i*5,'#20252c');b(2.6,9,.2,i*4.5,2,-i*9.6,'#20252c');b(1.6,9,.2,-i*8,2,i*9.6,'#20252c')}
  for(const x of[-5,0,5])b(1.5,.1,16,x,6.6,0,'#ffffff',4.2);b(.1,4.5,5,-9.6,3,-3,'#ffffff',3);b(6,3.4,.1,2,3.4,9.6,'#ffffff',2.4);const g=new T.PMREMGenerator(ren);scena.environment=g.fromScene(s,.035).texture;g.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
function misuraTela(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return false;const k=Math.min(2,devicePixelRatio);if(misuraTela.w!==w||misuraTela.h!==h||misuraTela.k!==k){misuraTela.w=w;misuraTela.h=h;misuraTela.k=k;ren.setPixelRatio(k);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();return 'nuova'}return true}
let perso=false,segni={},tocca=()=>{},cielo;
function avvia(nodo,suTocco){
  box=nodo;tocca=suTocco;ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;box.prepend(ren.domElement);
  scena=new T.Scene();scena.background=new T.Color('#ffffff');cam=new T.PerspectiveCamera(32,1.5,.1,220);mondo=gruppo(scena);
  ambiente();cielo=new T.HemisphereLight(0xffffff,0xb9c4d6,.5);scena.add(cielo);luce=new T.DirectionalLight(0xfff6e8,.74);luce.castShadow=true;luce.shadow.mapSize.set(2048,2048);luce.shadow.normalBias=.03;luce.shadow.bias=-.0004;scena.add(luce,luce.target);ombre(V(0,0,0),1.8);
  const t=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.17}));t.rotation.x=-Math.PI/2;t.receiveShadow=true;scena.add(t);
  const giu=new Map();let dist=0,mosso=0;const e=ren.domElement;
  e.tabIndex=0;e.setAttribute('role','application');e.setAttribute('aria-label','Vista 3D. Frecce per girarla, più e meno per avvicinarla');
  e.addEventListener('keydown',v=>{const g={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[v.key];if(v.ctrlKey||v.metaKey||v.altKey)return;if(g){meta.az+=g[0];meta.el=Math.max(.05,Math.min(1.5,meta.el+g[1]))}else if(v.key==='+'||v.key==='=')zoom(.85);else if(v.key==='-')zoom(1/.85);else return;v.preventDefault()});
  // se la scheda grafica si ferma a metà, la pagina continua senza 3D
  e.addEventListener('webglcontextlost',()=>{perso=true;fineTurno();window.SCENA.persa?.()});
  e.addEventListener('pointerdown',v=>{giu.set(v.pointerId,v);mosso=giu.size>1?99:0;e.setPointerCapture(v.pointerId)});
  e.addEventListener('pointermove',v=>{const o=giu.get(v.pointerId);if(!o){e.style.cursor=quale(v)?'pointer':'';return}giu.set(v.pointerId,v);mosso+=Math.abs(v.clientX-o.clientX)+Math.abs(v.clientY-o.clientY);if(giu.size===1){meta.az-=(v.clientX-o.clientX)*.006;meta.el=Math.max(.05,Math.min(1.5,meta.el+(v.clientY-o.clientY)*.005))}
    else{const [a,b]=[...giu.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)zoom(dist/d);dist=d}});
  e.addEventListener('pointerup',v=>{if(giu.delete(v.pointerId)&&mosso<8){const f=quale(v);if(f)tocca(f)}dist=0});e.addEventListener('pointercancel',v=>{giu.delete(v.pointerId);dist=0});
  e.addEventListener('wheel',v=>{v.preventDefault();zoom(Math.exp(v.deltaY*.0012))},{passive:false});
  for(const f of [...R.FASI,...R.TR.map(f=>'t:'+f)]){const b=document.createElement('button');b.type='button';b.className='segno';b.hidden=true;b.onclick=()=>tocca(f,1);if(f[1]===':'){b.className+=' piu';b.textContent='+';b.setAttribute('aria-label','Cambia il collegamento '+R.COLL[f.slice(2)])}box.append(b);segni[f]=b}
  requestAnimationFrame(giro)}
const raggio=new T.Raycaster(),pt=V(0,0,0);
function quale(v){if(!L||!ascolta)return null;const r=box.getBoundingClientRect();raggio.setFromCamera({x:(v.clientX-r.left)/r.width*2-1,y:1-(v.clientY-r.top)/r.height*2},cam);let b=null,m=1e9;for(const f in L.scatole)if(raggio.ray.intersectBox(L.scatole[f],pt)){const d=pt.distanceTo(cam.position)+(f[1]===':'?0:.6);if(d<m){m=d;b=f}}return b}
let ascolta=false;
function etichette(){const r=box.clientWidth,h=box.clientHeight,on=L&&ascolta;const y=[];for(const f in segni){const b=segni[f],piu=f[1]===':';if(!on||turno||!L.scatole[f]||piu&&(proposta||oggi)||dove&&(dove!==f||piu)){b.hidden=true;continue}const q=L.scatole[f],pr=!piu&&proposta?.f===f,sotto=pr&&r<700,p=(piu?V(q.mezzo[0],q.max.y+.15,q.mezzo[1]):sotto?V((q.min.x+q.max.x)/2,0,q.max.z):V((q.min.x+q.max.x)/2,q.max.y+.35,(q.min.z+q.max.z)/2)).project(cam);b.classList.toggle('proposta',pr);if(!piu){const t=pr?proposta.testo:R.nomeDi(L.S,f);if(b.textContent!==t)b.textContent=t}b.hidden=false;b.classList.toggle('scelta',dove===f);const w=b.offsetWidth/2+6,X=Math.max(w,Math.min(r-w,(p.x+1)/2*r));const H=b.offsetHeight;let Y=Math.max(margini.su,Math.min(h-(sotto?H/2+4:margini.giu),(1-p.y)/2*h+(sotto?H/2+6:0)));
  // sul telefono l'invito sta sotto, così non copre chi lavora; gli altri si spostano finché trovano posto
  for(let i=0,s;i<8&&(s=y.find(([a,c,l,k])=>Math.abs(a-X)<l+w&&Math.abs(c-Y)<(k+H)/2+4));i++)Y=s[1]+(s[3]+H)/2+5;if(Y>h-H/2){b.hidden=true;continue}y.push([X,Y,w,H]);b.style.transform=`translate(${X}px,${Y}px) translate(-50%,-50%)`}}
const zoom=k=>{meta.d=Math.max(1,Math.min(90,meta.d*k))};
// ---------- luce, turno e cartellini ----------
let piazzale=null,oggi=false,tono=0,turno=null,proposta=null,sole=null;const BIANCO=new T.Color('#ffffff'),GRIGIO=new T.Color('#e3e8ef');
function luci(dt){
  const m=oggi?1:0;if(tono!==m){tono=fermo||Math.abs(m-tono)<.004?m:tono+(m-tono)*(1-Math.exp(-dt*4));scena.background.copy(BIANCO).lerp(GRIGIO,tono);box.style.setProperty('--fondo','#'+scena.background.getHexString());cielo.intensity=.5-.1*tono}
  if(!turno)return;turno.t=(performance.now()-turno.da)/1000;const f=Math.min(1,turno.t/12),{c,r}=sole,a=(f-.5)*2.4; // il sole gira e a sera scalda
  luce.position.set(c.x+Math.sin(a)*r*1.5,r*(1.1+1.1*Math.cos(a)),c.z+r*1.1);luce.color.set('#fff6e8').lerp(new T.Color('#ffc58a'),Math.max(0,f*2.2-1.2));if(piazzale)piazzale.count=Math.round(piazzale.n*f);const d=turno.dico;if(f>=1)turno=null;d(f);if(!turno)ombre(c,r)}
// i pallet della giornata si allineano dietro la linea
function parco(n){
  if(piazzale?.parent)usa(piazzale);const {S,C,p}=L,[x0,z0,x1]=p.box,w=new Pz(),P=C.P,largo=Math.max(x1-x0,16),per=Math.max(6,Math.floor(largo/1.55));n=Math.min(300,Math.max(1,Math.round(n)));
  for(const s of[-1,0,1])w.b(P,.1,.12,0,.07,s*(C.Q/2-.08),K.le);w.b(P,.03,C.Q,0,C.H-.01,0,K.le);for(let k=0;k<C.strati;k++)w.b(P-.05-(k%2)*.03,C.alt*.95,C.Q-.04-(k%2)*.03,0,C.H+(k+.5)*C.alt,0,C.tipo==='scatola'?K.le:S.col);
  const m=w.m();piazzale=new T.InstancedMesh(m.geometry,m.material,n);piazzale.castShadow=piazzale.receiveShadow=true;piazzale.frustumCulled=false;piazzale.n=n;for(let i=0;i<n;i++)piazzale.setMatrixAt(i,mtx.makeTranslation((x0+x1)/2+(i%per-(per-1)/2)*1.55,0,z0-1.6-Math.floor(i/per)*1.6));piazzale.count=0;mondo.add(piazzale);
  const righe=Math.ceil(n/per),l=(per-1)/2*1.55+.6;dove='';meta.el=.5;if(Math.abs(meta.az)>.5)meta.az=.5*Math.sign(meta.az);stringi([...tutte(),[[(x0+x1)/2-l,0,z0-1.6-(righe-1)*1.6-.6],[(x0+x1)/2+l,C.alto,z0-1]]],.94,sotto(),sopra());const r=Math.max(sole.r,largo/2+righe);ombre(V((x0+x1)/2,0,(z0+p.box[3])/2-righe*.7),r)}
function fineTurno(){if(!turno)return;const d=turno.dico;turno=null;ombre(sole.c,sole.r);d(null)}
function effetto(f,testo){const b=L&&L.scatole[f];if(!b||fermo)return;const p=V((b.min.x+b.max.x)/2,b.max.y+.2,(b.min.z+b.max.z)/2).project(cam),e=document.createElement('span');e.className='effetto';e.textContent=testo;box.append(e);box.classList.add('vola');const m=e.offsetWidth/2+8,w=box.clientWidth;e.style.left=Math.max(m,Math.min(w-m,(p.x+1)*w/2))+'px';e.style.top=Math.max(margini.su+4,(1-p.y)/2*box.clientHeight)+'px';setTimeout(()=>{e.remove();box.querySelector('.effetto')||box.classList.remove('vola')},2600)}
function ombre(c,r){sole={c,r};luce.color.set('#fff6e8');luce.position.set(c.x+r*.9,r*2.2,c.z+r*1.1);luce.target.position.copy(c);luce.target.updateMatrixWorld();const o=luce.shadow.camera;o.left=o.bottom=-r*1.25;o.right=o.top=r*1.25;o.near=.1;o.far=r*6;o.updateProjectionMatrix()}
function area(){const [x0,z0,x1,z1]=L.p.box;ombre(V((x0+x1)/2,0,(z0+z1)/2),Math.hypot(x1-x0,z1-z0)/2)}
let era=0,ultima=null;
function giro(t){if(perso)return;requestAnimationFrame(giro);if(window.VETRINA&&!VETRINA.inVista){era=t;return}const dt=Math.min(.12,(t-era)/1000);era=t;if(dt>0)quadro(dt)}
function quadro(dt){const m=misuraTela();if(!m)return;if(m==='nuova'&&ultima)ultima();cadono(dt);luci(dt);avanza(fermo?0:dt*(turno?60:VEL));const k=fermo?1:1-Math.exp(-dt*3.2);vista.fuoco.lerp(meta.fuoco,k);for(const n of['d','az','el'])vista[n]+=(meta[n]-vista[n])*k;SCENA.camera(cam,dt);D.ritaglia();ren.render(scena,cam)}
// arrivando da un'altra scena la vista salta al posto giusto: in viaggio i pallet uscirebbero dal bordo
const mostra=(f,r)=>S=>{const nuova=ultima?.di!==f;ascolta=false;ultima=()=>f(S);ultima.di=f;misuraTela();f(S);dove='';ombre(V(0,0,r>5?-1.5:0),r);if(nuova)salta()},torna=()=>dove?guarda(dove):inquadra();
const D={get L(){return L},get mondo(){return mondo},set VEL(v){VEL=v},linea,ombre,viaggia,suiRulli,nasce,usa,ritaglia(){if(window.taglia)taglia(mondo)},
  alto:()=>{let y=0;const b=new T.Box3();for(const f in L.st)if(L.st[f].visible){b.setFromObject(L.st[f]);y=Math.max(y,b.max.y)}return y}};
window.SCENA={dentro:D,prova1(d){passo(d);disegna(d)},solo:passo,muta(){ren.localClippingEnabled=true;scena.traverse(o=>{if(o.material?.isShadowMaterial){window.taglia?.(o);o.material.opacity=.14}});const e=ren.domElement;e.tabIndex=-1;e.removeAttribute('role');e.setAttribute('aria-hidden',true)},avvia,immagine,fotoLinea:suBianco(fotoLinea),fotoMacchina:suBianco(fotoMacchina),sacco:mostra(unSacco,1.2),ora:mostra(unOra,10),salta,quadro,inquadra,guarda,
  linea(S,o={}){fineTurno();ascolta=!o.muta;proposta=null;oggi=!!o.oggi;ultima=torna;misuraTela();linea(S,o);L.solo=o.solo},
  // la macchina che il sito consiglia: il cartellino sopra chi lavora a mano diventa un invito
  proponi(f,testo){proposta=f&&{f,testo}},effetto,
  // otto ore in pochi secondi: dico(0..1) a ogni passo, dico(null) se si interrompe
  turno(n,dico){fineTurno();parco(n);if(fermo){piazzale.count=piazzale.n;dico(1);return}turno={da:performance.now(),t:0,dico}},fineTurno,dove:()=>dove,
  margini,stato:()=>L&&{tri:ren.info.render.triangles,nastro:L.fl.map(o=>o.n.length),grp:L.grp?.n,sul:L.car.map(c=>c.n),n:L.C.tot,presi:L.presi,nati:L.nati,finiti:L.finiti,fermi:L.fermi,viaggio:L.viaggio.length,t:L.t,muletto:L.mul?.job?.i,turno:turno?.t},prova(s){for(let i=0;i<s*4;i++)passo(.25);disegna(.25)}};
})();
