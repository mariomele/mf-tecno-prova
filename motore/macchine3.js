// MF TUBE e IABA 1000 rifatte da vicino (31/12/2026). Si carica dopo macchine2.js e prende il posto dei modelli di prima.
// MF TUBE: quote lette sul disegno vettoriale del catalogo (pagina 5), interno dalle foto delle stazioni.
// IABA 1000: nessun disegno. Ingombri ricavati dalla prospettiva della foto del sito, con i parapetti alti 1,1 m come riscontro: indicativi.
(function(){
const T=THREE,{altre,Pz,M,K,gruppo,lastra,lis,lim,motore,torretta,quadro,piede,piedino,bullone,cilindro,catena,avviso,griglia,aria,pannello,marchio,stemma,scala,parapetto,dosatore}=MODELLI;
const vetro=M.vetro.clone();vetro.opacity=.12;const ACC='#b9bec3',TUBI='#2f6fd0';
// tronco di piramide aperto fra due rettangoli [x0,x1,z0,z1,y]
function tronco(p,a,b,c,s=.01){const q=([x0,x1,z0,z1,y])=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],A=q(a),B=q(b);for(let i=0;i<4;i++){const j=(i+1)%4;p.l3(A[i],A[j],B[j],s,c).l3(A[i],B[j],B[i],s,c)}return p}
// soppalco con i puntoni lunghi delle foto; varco = tratto [a,b] aperto sul lato z0 o z1 per la scala
function palco(p,x0,x1,z0,z1,h,{puntone=.86,lato='z0',varco}={}){
  const xm=(x0+x1)/2,zm=(z0+z1)/2,l=x1-x0,w=z1-z0,c=K.in_;
  for(const x of[x0,x1])for(const z of[z0,z1]){p.b(.12,h-.03,.12,x,(h-.03)/2,z,c);piede(p,x,z,.24,c);const sx=x===x0?1:-1,sz=z===z0?1:-1;p.t([x,h-.95,z],[x+sx*puntone,h-.12,z],.1,c).t([x,h-.95,z],[x,h-.12,z+sz*puntone],.1,c);for(const [a,b] of[[sx,0],[0,sz]]){p.b(a?.012:.13,.3,a?.13:.012,x+a*.065,h-.95,z+b*.065,c).b(a?.3:.13,.012,a?.13:.3,x+a*puntone,h-.125,z+b*puntone,c)}}
  for(const z of[z0,z1])p.b(l+.12,.116,.1,xm,h-.058,z,c);for(const x of[x0,x1])p.b(.1,.116,w,x,h-.058,zm,c);for(let i=1;i<4;i++)p.b(.06,.09,w,x0+l*i/4,h-.055,zm,K.ac);p.b(l,.09,.06,xm,h-.055,zm,K.ac);
  p.b(l+.1,.012,w+.1,xm,h+.004,zm,K.gr);for(let x=x0+.1;x<x1;x+=.12)p.b(.012,.01,w,x,h+.014,zm,K.ac);
  parapetto(p,x0,x1,z0,z1,h+.01,c,lato);const z=lato==='z0'?z0:z1;for(const [a,b] of varco?[[x0,varco[0]],[varco[1],x1]]:[[x0,x1]])if(b-a>.12){for(const x of[a,b])p.b(.045,1.1,.045,x,h+.56,z,c);for(const y of[.55,1.08])p.b(b-a,.042,.042,(a+b)/2,h+.01+y,z,c);p.b(b-a,.13,.03,(a+b)/2,h+.08,z,c)}}
// anta a vetro: telaio, guarnizione, cerniere nere e maniglione chiaro. asse 'x' = piano che corre lungo x
function anta(p,v,asse,a,b,y0,y1,q,su,{man,cer=1}={}){const m=(a+b)/2,l=b-a,h=y1-y0,B=(u,y,du,dy,s,c,o=0)=>asse==='x'?p.b(du,dy,s,u,y,q+su*o,c):p.b(s,dy,du,q+su*o,y,u,c);
  for(const y of[y0,y1])B(m,y,l,.018,.012,K.ne);for(const u of[a,b])B(u,(y0+y1)/2,.018,h,.012,K.ne);asse==='x'?lastra(v,l-.01,h-.01,.008,m,(y0+y1)/2,q,vetro):lastra(v,.008,h-.01,l-.01,q,(y0+y1)/2,m,vetro);
  if(cer){const u=cer>0?a:b;for(const y of[y0+.14,(y0+y1)/2,y1-.14]){B(u,y,.075,.07,.03,K.ne,.012);for(const i of[-1,1])for(const j of[-1,1])B(u+i*.02,y+j*.018,.012,.012,.008,ACC,.03)}}
  if(man!==undefined){const P=(y,o)=>asse==='x'?[man,y,q+su*o]:[q+su*o,y,man],r=Math.min(h*.36,.7),y=(y0+y1)/2;p.a(P(y-r,.055),P(y+r,.055),.016,K.bi,10);for(const s of[-1,1])p.a(P(y+s*(r-.05),0),P(y+s*(r-.05),.055),.008,K.gr,8)}}
const golfare=(p,x,y,z)=>p.c(.03,.03,x,y+.015,z,ACC,'y',.022,14).an(.036,.012,x,y+.065,z,ACC);
// volantino a tre razze davanti al suo asse
const volantino=(p,x,y,z,r=.07,asse='z')=>{p.an(r,.011,x,y,z,K.ne,asse);for(let i=0;i<3;i++){const a=i*2.094+.5,d=[Math.cos(a)*r,Math.sin(a)*r];p.a([x,y,z],asse==='z'?[x+d[0],y+d[1],z]:[x,y+d[1],z+d[0]],.007,K.ne,6)}p.c(.018,.04,x,y,z,ACC,asse)};
const cassetta=(p,x,y,z,l=.16,h=.13,s=.08)=>{p.b(l,h,s,x,y,z,K.bi);p.b(l*.3,h*.2,.004,x,y,z+s/2+.002,K.ne).b(l*.3,h*.2,.004,x,y,z-s/2-.002,K.ne);for(let i=-1;i<2;i++)p.c(.011,.03,x+i*l*.28,y-h/2-.012,z,K.gr)};
const bordo=(p,x0,x1,y0,y1,z,s,c=K.gr)=>{for(const y of[y0,y1])p.b(x1-x0,.008,.006,(x0+x1)/2,y,z,c);for(const x of[x0,x1])p.b(.008,y1-y0,.006,x,(y0+y1)/2,z,c);for(const x of[x0+.03,x1-.03])for(const y of[y0+.03,y1-.03])bullone(p,x,y,z+s*.004,'z',.008)};
const pinza=(p,x,y,z,s)=>p.b(.11,.1,.07,x,y,z,ACC).b(.07,.05,.05,x,y-.07,z-s*.02,K.sc).c(.02,.012,x,y,z+s*.04,K.gr,'z').tb([[x+.04,y+.03,z+s*.04],[x+.13,y-.02,z+s*.07],[x+.1,y-.14,z+s*.07],[x-.03,y-.13,z+s*.05],[x-.05,y-.02,z+s*.04]],.009,TUBI,6);

// bocca del sacco: un collare di film che da piatto si apre a ellisse. Asse y; larga l lungo z, si apre lungo x. apri(k) da 0 a 1
function bocca(g,l,h,col){const n=28,P=[],I=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;for(const j of[0,1])P.push(Math.cos(a)*(j?1:.55),j*h,Math.sin(a)*(j?1:1.02))}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setIndex(I);e.computeVertexNormals();const o=new T.Mesh(e,MODELLI.mat(col,{side:T.DoubleSide,roughness:.45}));g.add(o);
  o.userData.apri=k=>o.scale.set(.004+l*.3*k,1,l*.49*(1-.13*k));return o}
// barra con due ventose che tirano una parete del sacco verso s (±1) lungo x
function ventosa(g,l,s){const k=new Pz();k.b(.03,.03,l*.62,s*.075,0,0,ACC).a([s*.09,0,0],[s*.3,.02,0],.013,ACC,8).b(.05,.05,.06,s*.1,0,0,K.gr);for(const z of[-1,1])k.a([s*.02,0,z*l*.24],[s*.075,0,z*l*.24],.007,ACC,8).c(.026,.022,s*.011,0,z*l*.24,TUBI,'x',.014,14).tb([[s*.07,.01,z*l*.24],[s*.12,.07,z*l*.18],[s*.2,.05,z*.03]],.006,TUBI,5);return k.m(g)}
// becco a due valve: entra chiuso nella bocca e si apre dentro il sacco
function becchi(becco,LG){const valve=[-1,1].map(s=>{const k=new Pz();tronco(k,[s<0?-.07:0,s<0?0:.07,-LG*.3,LG*.3,0],[s<0?-.012:0,s<0?0:.012,-LG*.24,LG*.24,-.27],K.sc,.006);k.b(.02,.05,LG*.5,s*.075,-.03,0,K.gr);const o=k.m(becco);o.userData.s=s;return o});return valve}
const tra=(f,a,b)=>lis(lim(f,a,b)),su_giu=(f,a,b,c,d)=>Math.min(tra(f,a,b),1-tra(f,c,d));

// ---------- MF TUBE ----------
altre.tube=(S,mis,G,sacco)=>{
  const porta=S.o.aperta?()=>{}:anta;   // «Guarda dentro» toglie le ante intere, non solo i vetri
  const g=gruppo(),p=new Pz(),v=gruppo(g),c=K.in_,HP=3.518,W=.787,H=2.28,y0=.62,PX=[-1.45,-1.07,-.69],yt=y0+mis.lung,fi=S.col;
  palco(p,-1.712,.628,-1.065,1.065,HP,{varco:[.09,.628]});scala(p,.36,-1.3,HP,c);stemma(g,-.54,HP-.058,1.12,.22);
  // gruppo di dosaggio: tramoggia con il fianco dritto, dosatore, cono di raccordo e manica
  if(S.o.dosa==='netto'){
    tronco(p,[-1.756,-.968,-.43,.43,5.38],[-1.756,-.968,-.43,.43,5.248],c);tronco(p,[-1.756,-.968,-.43,.43,5.248],[-1.18,-.968,-.104,.104,4.65],c);for(const s of[-1,1])p.b(.88,.02,.05,-1.36,5.39,s*.455,K.ac).b(.05,.02,.95,-1.36+s*.415,5.39,0,K.ac);p.b(.8,.012,.87,-1.362,5.25,0,K.ac);
    for(const y of[5.23,4.83])p.a([-.968,y-.03,.13],[-.87,y+.07,.13],.028,ACC,12).a([-.88,y+.06,.13],[-.8,y+.14,.13],.045,K.gi,14).a([-.81,y+.13,.13],[-.79,y+.15,.13],.047,K.ne,14);p.b(.05,.5,.14,-.945,4.95,0,K.ac);for(const y of[4.85,5.12])p.b(.03,.1,.13,-.91,y,0,K.gr);
    p.b(.36,.37,.34,-1.07,4.44,0,c).b(.62,.014,.5,-1.07,4.26,0,K.ac).b(.2,.16,.08,-.96,4.51,.21,K.ne).b(.15,.11,.01,-.96,4.51,.255,'#7fc4ee');motore(p,-1.31,4.44,-.05,'y',.75);motore(p,-1.05,4.46,-.33,'z',.85);
    p.b(.757,.7,.76,-1.07,3.885,0,c).b(.78,.02,.78,-1.07,4.242,0,K.ac);bordo(p,-1.4,-.74,3.58,4.19,.383,1);p.a([-1.14,4.0,.41],[-1,4.0,.41],.009,K.ne,8);stemma(g,-.86,4.1,.386,.17);p.b(.08,.2,.2,-.65,4.07,.1,K.ch)
  }else dosatore(p,g,-1.07,HP+.02,.95,S.o.dosa);
  p.b(.8,.05,.8,-1.07,3.365,0,K.bl);tronco(p,[-1.444,-.695,-.34,.34,3.34],[-1.196,-.94,-.13,.13,2.66],K.ch,.012);p.b(.34,.33,.012,-1.07,3.14,.3,K.ac,.29);for(const x of[-1.2,-.94])for(const y of[3.02,3.26])bullone(p,x,y,.262+(y-3.02)*.3,'z');
  for(const s of[-1,1]){p.a([-1.07+s*.27,3.06,0],[-1.07+s*.5,3.0,0],.011,ACC,8).b(.03,.09,.05,-1.07+s*.5,3,0,K.ne).b(.07,.06,.07,-1.07+s*.3,3.05,0,ACC);p.a([-1.07,2.98,s*.22],[-1.07,2.93,s*.4],.011,ACC,8);volantino(p,-1.07,2.92,s*.42,.05)}
  p.b(.3,.02,.3,-1.07,2.64,0,K.ac);p.c(.075,.34,-1.07,2.46,0,'#f4f1e8','y',.13,16);for(const y of[2.35,2.45,2.55])p.an(.08+(y-2.3)*.17,.006,-1.07,y,0,'#dfe2e5','y');
  for(const x of[-1.32,-.82]){for(const s of[-1,1]){p.b(.05,.42,.1,x,2.57,s*.44,c).b(.09,.012,.2,x,2.35,s*.44,c);p.a([x,2.28,s*.5],[x,2.45,s*.5],.01,ACC,8)}p.b(.05,.1,.98,x,2.8,0,c)}for(const s of[-1,1])p.b(.5,.05,.05,-1.07,2.68,s*.44,c);
  // soffiante sul tetto
  p.c(.183,.17,-.215,2.557,.05,ACC,'z',.183,30).c(.125,.012,-.215,2.557,.142,K.ne,'z',.125,24).c(.045,.03,-.215,2.557,.15,K.gr,'z');for(let i=0;i<12;i++){const a=i*Math.PI/6;p.a([-.215+.05*Math.cos(a),2.557+.05*Math.sin(a),.15],[-.215+.12*Math.cos(a),2.557+.12*Math.sin(a),.15],.005,ACC,5)}motore(p,-.5,2.52,.05,'x',.75,ACC);
  p.a([-.88,2.43,-.12],[-.02,2.43,-.12],.026,ACC,12).a([-.88,2.43,-.12],[-.88,2.28,-.12],.026,ACC,12).c(.07,.16,.09,2.43,-.12,K.ch,'x',.05,16);p.b(.5,.03,.4,-.24,2.34,0,K.ac);for(const x of[-1.8,-.46])for(const s of[-1,1])golfare(p,x,H,s*.7);for(const s of[-1,1])golfare(p,-2.98,H,s*.72);torretta(p,-2.7,H,-.7);

  // corpo delle stazioni: montanti, testata con il marchio, colonna di destra, ante a vetro davanti e dietro
  for(const s of[-1,1]){const z=s*(W-.03);p.b(.2,2.19,.06,-1.72,1.185,z,c).b(1.19,.27,.06,-1.013,2.115,z,c).b(1.19,.1,.06,-1.013,.135,z,c).b(.39,2.19,.06,-.215,1.185,z,c).b(1.8,.05,.06,-.92,2.255,z,K.ac);
    const f=s*(W+.003);bordo(p,-1.6,-.52,2.0,2.225,f,s,K.ne);bordo(p,-.4,-.05,.12,2.21,f,s);p.b(.18,1,.008,-.24,1.034,f,'#3a4450').b(.2,1.02,.004,-.24,1.034,f,K.ne);p.a([-.36,1.0,f+s*.035],[-.36,1.14,f+s*.035],.009,K.ne,8);for(const y of[.68,1.62])p.c(.014,.012,-.36,y,f+s*.004,K.ne,'z');for(const y of[.28,1.15,2.05])p.b(.06,.07,.03,-.06,y,f+s*.012,K.ne);
    for(const x of[-1.52,-.6])p.a([x,2.06,f+s*.03],[x,2.17,f+s*.03],.008,K.ne,8);porta(p,v,'x',-1.6,-1.07,.19,1.955,s*W,s,{man:-1.17});porta(p,v,'x',-1.063,-.52,.19,1.955,s*W,s,{man:-.96,cer:-1});marchio(g,-1.06,2.112,s*(W+.012),.42,s>0?0:Math.PI)}
  p.b(1.8,.02,1.52,-.92,H-.01,0,K.ac).b(1.8,.03,.14,-.92,.1,.68,K.ac).b(1.8,.03,.14,-.92,.1,-.68,K.ac);for(const x of[-1.7,-1.15,-.5,-.2])for(const s of[-1,1])piedino(p,x,s*.7,.1,.055,ACC);
  for(const s of[-1,1])p.b(.03,2.19,.28,-.035,1.185,s*.645,c);p.b(.03,.46,1.02,-.035,2.02,0,c).b(.036,.4,.94,-.03,2.0,0,K.ac);cassetta(p,-.08,.95,.56,.05,.3,.12);
  // interno: travi con i perni dei bracci, canalina dei cavi, rulli che portano il sacco
  for(const s of[-1,1]){p.b(1.2,.15,.03,-1.05,1.86,s*.52,K.gr);for(const x of[-1.45,-1.35,-1.1,-1,-.72,-.62])bullone(p,x,1.89,s*.54,'z',.014);p.b(1.15,.012,.07,-1.05,1.955,s*.6,ACC);for(let i=0;i<4;i++)p.tb([[-1.6,1.4+.03*i,s*.62],[-1.58,1.88,s*(.6+.01*i)],[-1.3,1.965,s*(.58+.012*i)],[-.7,1.965,s*(.58+.012*i)],[-.5,1.88,s*(.6+.01*i)],[-.47,1.3-.05*i,s*.62]],.007,i%2?TUBI:ACC,5);
    for(const x of[-1.35,-.8])p.b(.17,.045,.035,x,1.98,s*.7,K.ne).c(.008,.004,x-.05,1.985,s*.7+s*.02,'#3ddc84','z');p.b(1.2,.17,.03,-.68,.5,s*.32,K.gr).b(.42,.12,.03,-1.45,.47,s*.32,K.gr);for(const x of[-1.1,-.93,-.76,-.59,-.42,-.25])p.c(.02,.012,x,.52,s*.34,K.ne,'z');p.c(.05,.05,-.75,.5,s*.35,K.bi,'z').b(.15,.05,.02,-.75,.5,s*.34,K.bi);cassetta(p,-1.12,.47,s*.38,.15,.13,.07);
    p.b(1.5,.01,.08,-.9,.3,s*.36,ACC);for(let i=0;i<3;i++)p.tb([[-1.6,.33,s*(.34+.02*i)],[-1,.325+.012*i,s*(.35+.02*i)],[-.4,.325,s*(.34+.02*i)],[-.15,.36,s*(.36+.02*i)]],.012,TUBI,6);for(const x of[-1.6,-.1])p.b(.06,.36,.06,x,.28,s*.32,K.gr)}
  for(let x=-1.18;x<-.02;x+=.088){p.c(.03,.6,x,y0-.032,0,K.sc,'z',.03,12);p.c(.032,.12,x,y0-.032,.12,ACC,'z',.032,10).c(.032,.12,x,y0-.032,-.12,ACC,'z',.032,10)}p.b(.36,.01,.5,-1.42,y0-.012,0,ACC);motore(p,-.35,.36,.1,'z',.9,K.ne);
  // stazione 1: rulli di traino, barre che saldano il fondo del sacco dopo, lama che taglia appena sotto; 2: ventose, bocca a due valve; 3: barre della bocca, poi raffreddamento
  const LG=mis.larg,xa=PX[0],xb=PX[1],xc=PX[2],ys=yt+.045,yc=yt+.004,RA='#b8703f';
  for(const s of[-1,1]){p.c(.034,LG+.12,xa+s*.036,yt+.26,0,s<0?K.ne:ACC,'z',.034,18);p.b(.2,.09,.04,xa,yt+.26,s*(LG/2+.09),K.gr);if(s<0)p.b(.34,.34,.02,xa-.02,yt+.1,s*(LG/2+.13),K.gr)}
  p.b(.2,.24,LG+.18,xa-.33,yt+.06,0,K.ne).b(.21,.05,LG+.2,xa-.33,yt+.2,0,K.sc);motore(p,xa-.33,yt+.3,LG*.2,'z',.8,K.ne);cilindro(p,[xa+.3,ys,LG*.3],[xa+.14,ys,LG*.3],.022);cilindro(p,[xa+.3,ys,-LG*.3],[xa+.14,ys,-LG*.3],.022);p.b(.04,.12,LG+.24,xa+.31,ys+.02,0,K.gr);
  const barraSalda=(x,s,y)=>{const k=new Pz();k.b(.05,.045,LG+.1,s*.035,0,0,ACC).b(.012,.022,LG+.05,s*.006,0,0,RA).b(.05,.03,.04,s*.07,.03,LG*.3,K.bi).b(.05,.03,.04,s*.07,.03,-LG*.3,K.bi);for(const z of[-1,1]){k.a([s*.06,0,z*LG*.3],[s*.15,0,z*LG*.3],.011,ACC,8);k.tb([[s*.07,.045,z*LG*.3],[s*.1,.12,z*LG*.3],[s*.18,.15,z*LG*.34]],.008,K.ne,5)}const o=k.m(g);o.userData.q=[x,s,y];return o};
  const fondoS=[-1,1].map(s=>barraSalda(xa,s,ys)),testaS=[-1,1].map(s=>barraSalda(xc,s,yt-.03)),freddo=[-1,1].map(s=>{const k=new Pz();k.b(.045,.06,LG+.08,s*.035,0,0,ACC);for(let i=-3;i<4;i++)k.c(.007,.004,s*.012,.01,i*LG/7,K.ne,'x',.007,8);k.a([s*.05,0,0],[s*.16,.05,0],.012,ACC,8).tb([[s*.05,.02,LG*.35],[s*.12,.1,LG*.35],[s*.2,.14,LG*.3]],.012,TUBI,6);const o=k.m(g);o.userData.q=[xc,s,yt-.03];return o});
  const lama=(()=>{const k=new Pz(),n=22,z0=-LG*.54,d=LG*1.08/n;k.b(.09,.004,LG*1.08,-.055,0,0,ACC);for(let i=0;i<n;i++)k.l3([-.011,0,z0+i*d],[-.011,0,z0+(i+1)*d],[.006,0,z0+(i+.5)*d],.003,'#dcdfe2');for(const s of[-1,1])k.b(.1,.02,.03,-.07,0,s*LG*.52,K.sc);return k.m(g)})();
  const spia=[xa,xc].map(x=>{const o=new T.Mesh(new T.SphereGeometry(.019,12,8),new T.MeshBasicMaterial({color:'#ff8a1f'}));o.position.set(x-(x===xa?.2:-.27),yt+(x===xa?.17:.27),LG/2+(x===xa?.02:.2));g.add(o);p.c(.015,.05,x-(x===xa?.2:-.27),yt+(x===xa?.13:.23),LG/2+(x===xa?.02:.2),K.ne);return o});
  // bocca di carico: condotto ovale e due valve che entrano chiuse e si aprono dentro il sacco
  p.b(.15,Math.max(.1,2.24-yt-.2),LG*.62,xb,(2.24+yt+.2)/2,0,c).b(.19,.02,LG*.68,xb,yt+.2,0,K.ac);cassetta(p,xb,1.8,LG*.31+.05,.11,.12,.09);p.tb([[xb+.07,2.05,.1],[xb+.18,1.9,.14],[xb+.12,yt+.3,.12]],.018,'#e3d9b8',7);
  const becco=gruppo(g,xb,yt+.2,0),valve=becchi(becco,LG);
  const cola=new T.Mesh(new T.CylinderGeometry(.05,.035,1,16),MODELLI.mat({farina:'#f1e8d6',pellet:'#cf9d5e',plastica:'#e8edf3'}[S.prod]||'#b98d53',{roughness:1}));cola.scale.z=LG*2.2;g.add(cola);
  const apre=[-1,1].map(s=>ventosa(g,LG,s)),collo=bocca(g,LG,.13,fi);
  // stazione 3: braccio con i due gruppi, saldatura e raffreddamento
  p.b(.09,.07,LG+.36,xc+.3,yt+.24,0,K.sc);for(const s of[-1,1]){p.t([xc+.3,yt+.24,s*(LG/2+.13)],[xc+.17,yt+.02,s*(LG/2+.13)],.06,K.sc,.03).c(.035,.05,xc+.3,yt+.24,s*(LG/2+.17),ACC,'z').b(.07,.42,.05,-.36,yt+.07,s*.5,K.gr).b(.09,.05,.1,-.36,yt+.24,s*.45,K.gr);p.tb([[xc+.16,yt+.02,s*LG*.34],[xc+.12,yt+.26,s*LG*.36],[xc+.28,yt+.36,s*LG*.42],[-.4,yt+.2,s*.46]],.014,K.ne,7)}cilindro(p,[xc+.27,Math.min(2.0,yt+.62),.06],[xc+.22,yt+.22,.02],.028);
  // bracci a parallelogramma che portano avanti i sacchi, due per passaggio
  const La=1.86-yt-.02,ang=Math.asin(Math.min(.6,.19/La)),bracci=[];for(const x of[-1.26,-.88])for(const s of[-1,1]){const k=new Pz(),z=0;k.c(.045,.03,0,0,z,ACC,'z',.045,20).c(.02,.07,0,0,z,ACC,'z').b(.05,La-.04,.022,0,-La/2,z,ACC).a([-.075,.03,z-s*.02],[-.075,-La+.05,z-s*.02],.011,ACC,8).b(.13,.03,.02,-.035,-La+.05,z-s*.01,ACC);pinza(k,0,-La,z-s*.03,s);k.tb([[.03,-.05,z+s*.02],[.05,-La*.4,z+s*.035],[.03,-La+.06,z+s*.03]],.009,TUBI,6);const o=k.m(g);o.position.set(x,1.86,s*(LG/2+.09));bracci.push(o)}

  // svolgitore: telaio, anta in alto, pannello in basso, film a festoni
  for(const x of[-2.98,-1.87])for(const s of[-1,1]){p.b(.1,2.19,.1,x,1.185,s*(W-.05),c);piedino(p,x,s*(W-.05),.1,.07,ACC)}for(const s of[-1,1]){for(const [y,h] of[[2.23,.1],[1.015,.15],[.13,.09]])p.b(1.01,h,.08,-2.425,y,s*(W-.04),c);p.b(1.01,.76,.02,-2.425,.56,s*(W-.03),K.ac);bordo(p,-2.92,-1.93,.19,.93,s*(W-.018),s);porta(p,v,'x',-2.92,-1.93,1.1,2.17,s*(W-.03),s,{man:-2.03});stemma(g,-2.36,1.85,s*(W-.018),.3,s>0?0:Math.PI)}
  p.b(.08,.09,1.4,-2.98,.13,0,c).b(.08,.1,1.4,-2.98,2.23,0,c);lastra(v,1.1,.008,1.42,-2.42,2.262,0,vetro);for(const [y,co] of[[1.62,TUBI],[1.48,K.bi],[1.38,K.bi]])p.c(.018,.05,-3.05,y,.74,co,'x');
  const N=5,fx=i=>-2.74+i*.17,filo=(a,b)=>p.b(Math.hypot(b[0]-a[0],b[1]-a[1]),.004,LG,(a[0]+b[0])/2,(a[1]+b[1])/2,0,fi,0,0,Math.atan2(b[1]-a[1],b[0]-a[0]));for(let i=0;i<N;i++){p.c(.035,1.36,fx(i)+.085,1.92,0,ACC,'z',.035,14).c(.035,1.2,fx(i),.62,0,i%2?ACC:K.sc,'z',.035,14);filo([fx(i)+.03,.62],[fx(i)+.05,1.92]);if(i<N-1)filo([fx(i)+.12,1.92],[fx(i)+.14,.62])}for(const s of[-1,1])p.b(.95,.07,.04,-2.4,.6,s*.62,ACC).b(.95,.07,.04,-2.4,1.92,s*.66,ACC);
  cilindro(p,[-2.88,1.7,.6],[-2.6,.62,.6],.038);p.tb([[-2.1,2.0,-.6],[-2,1.4,-.62],[-2.3,1.1,-.6],[-2,.7,-.6]],.02,TUBI,7);p.c(.035,1.2,-1.72,1.72,0,ACC,'z',.035,14).c(.035,1,PX[0]-.035,1.72,0,ACC,'z',.035,14);filo([fx(4)+.1,1.95],[-1.72,1.757]);filo([-1.72,1.757],[PX[0]-.035,1.757]);filo([PX[0],1.74],[PX[0],yt+.02]);filo([-3.3,1.71],[-3.0,1.3]);filo([-3,1.3],[fx(0)-.035,.62]);p.c(.035,1.2,-3.0,1.27,0,ACC,'z',.035,14);
  // bobina al diametro massimo del disegno, bracci del sollevatore, traino motorizzato appoggiato sopra
  const bx=-3.496,by=.994,br=.742;p.c(br,LG,bx,by,0,fi,'z',br,56);for(const s of[-1,1]){const z=s*(LG/2+.002);p.c(br-.004,.004,bx,by,z,'#eceff3','z',br-.004,56);for(const r of[.62,.47,.33])p.an(r,.0035,bx,by,z+s*.001,'#cdd4dd');p.c(.1,.012,bx,by,z+s*.004,K.ar,'z',.1,24);
    const e=s*(LG/2+.13);p.b(.72,.2,.06,-3.2,1.02,e,c).b(.2,.14,.07,-3.56,1.03,e,ACC).c(.045,.12,bx,by,e,ACC,'z',.045,18);for(const x of[-3.1,-3.3])p.c(.02,.012,x,1.02,e+s*.036,K.gr,'z');volantino(p,-3.44,1.07,e+s*.09,.085);p.a([-3.66,1.0,e],[-3.76,.97,e],.022,K.ne,10);p.t([-3.02,.95,e],[-2.95,.35,e],.07,ACC)}p.c(.03,LG+.4,bx,by,0,ACC,'z');
  const mozzo=(()=>{const k=new Pz();for(let i=0;i<6;i++){const a=i*Math.PI/3;k.b(.09,.03,LG+.06,.085*Math.cos(a),.085*Math.sin(a),0,ACC,0,0,a)}const o=k.m(g);o.position.set(bx,by,0);return o})();
  p.t([-2.98,1.72,0],[-3.66,1.96,0],.12,c,.2);catena(p,[[-3.05,1.83,.12],[-3.25,1.9,.12],[-3.45,1.97,.12]],.05,.03);for(const s of[-1,1])p.t([-3.55,1.93,s*.13],[-3.74,1.88,s*.13],.05,ACC,.02);p.c(.127,.2,-3.734,1.872,0,'#1d6f9e','z',.127,30).c(.105,.21,-3.734,1.872,0,TUBI,'z',.105,24).c(.03,.24,-3.734,1.872,0,ACC,'z');
  p.t([-3.72,2.0,.02],[-3.87,2.06,.02],.15,ACC,.17);{const a=[-3.87,2.05,.02],d=[-.928,-.37,0].map((x,i)=>i===1?.12:i?x:-.99),w=t=>a.map((x,i)=>x+d[i]*t);p.a(w(0),w(.28),.085,'#5f7f9a',18);for(let i=1;i<8;i++)p.a(w(i*.034),w(i*.034+.012),.097,'#6d8da8',18);p.a(w(.28),w(.33),.09,K.ne,18).b(.11,.06,.1,-3.98,2.16,.02,'#5f7f9a')}cilindro(p,[-3.02,1.45,.1],[-3.3,1.8,.1],.022);
  {const q=new Pz(),d=gruppo(g);d.rotation.y=Math.PI;quadro(q,d,2.38,1.06,1.15,2.02,.44);q.m(d)}
  v.visible=!S.o.aperta;p.m(g);
  // Ciclo dai filmati della macchina vera. 1: il film scende di un sacco, le barre saldano il fondo di quello dopo, la lama taglia sotto. 2: le ventose aprono la bocca, il becco entra e si apre, il prodotto scende.
  // 3: le barre saldano la bocca, poi si raffredda. Alla fine i bracci portano tutto avanti di una stazione. In piedi il lato largo guarda il flusso
  const L=mis.lung,al=mis.alt,pezzi=[0,1,2].map(()=>{const o=sacco();o.rotation.order='XYZ';g.add(o);return o});
  // pinze a 45° della saldatura K sugli angoli della bocca e del fondo
  for(const [o,x] of[[fondoS,xa],[testaS,xc]])o.forEach((b,i)=>{const k=new Pz(),s=i?1:-1;for(const z of[-1,1])k.b(.016,.012,.055,s*.01,x===xa?.03:-.03,z*(LG/2-.03),RA,(x===xa?1:-1)*z*Math.PI/4);b.add(k.m())});
  g.userData.anima=f=>{const k=tra(f,.74,1),torna=tra(f,.05,.3),scende=Math.max(.012,tra(f,.06,.36)),salda=su_giu(f,.38,.43,.64,.7),apro=su_giu(f,.03,.13,.6,.7),dentro=su_giu(f,.1,.19,.56,.64),versa=su_giu(f,.19,.23,.5,.56),pieno=.09+.91*tra(f,.2,.55),chiude=su_giu(f,.04,.09,.36,.42),gelo=su_giu(f,.4,.46,.66,.72),taglio=su_giu(f,.56,.59,.61,.66);
    const pos=(o,x,y,a)=>{o.rotation.set(0,0,a);o.position.set(x,y,0)},scossa=versa>.5?.004*Math.sin(f*220):0;
    pezzi[0].scale.set(scende,.09,1);pos(pezzi[0],xa+.38*k,yt-L*scende/2,Math.PI/2);pezzi[1].scale.set(1,pieno,1);pos(pezzi[1],xb+.38*k,y0+L/2+scossa,Math.PI/2);
    const a=Math.PI/2*(1-k);pos(pezzi[2],xc*(1-k),y0+Math.sin(a)*L/2+Math.cos(a)*al/2,a);
    // bocca, ventose, becco e prodotto
    collo.visible=apro>.02;collo.userData.apri(apro);collo.position.set(xb,yt-.09,0);apre.forEach((o,i)=>{const s=i?1:-1;o.position.set(xb+s*(.006+LG*.25*apro+.1*(1-su_giu(f,.0,.04,.62,.7))),yt+.0,0)});
    becco.position.y=yt+.34-.13*dentro;for(const o of valve)o.rotation.z=o.userData.s*(.02+.12*versa);cola.visible=versa>.05;{const h=.09;cola.scale.y=h;cola.position.set(xb,yt-.04,0)}
    // saldature e taglio
    const barre=(l,v)=>l.forEach(o=>{const [x,s,y]=o.userData.q;o.position.set(x+s*(.003+.055*(1-v)),y,0)});barre(fondoS,salda);barre(testaS,chiude);freddo.forEach(o=>{const [x,s,y]=o.userData.q;o.position.set(x+s*(.003+.075*(1-gelo)),y-.012-.075*(1-gelo),0)});lama.position.set(xa-.05+.05*taglio+.012,yc,0);
    spia[0].visible=salda>.9;spia[1].visible=chiude>.9;
    // bracci: all'inizio sono già avanti, tornano a prendere e poi spostano
    const b=(1-2*torna+2*k)*ang;for(const o of bracci)o.rotation.z=b;mozzo.rotation.z=-tra(f,.06,.36)*Math.PI/3};
  return g};

// ---------- IABA 1000: cabina di riempimento e, ad angolo o in linea, quella con il magazzino dei sacchi ----------
// Ad angolo è la macchina della foto e del video. In linea riprende la disposizione della IABA 600: da confermare con MF TECNO
altre.iaba1000=(S,mis,G,sacco)=>{
  const porta=S.o.aperta?()=>{}:anta;   // «Guarda dentro» toglie le ante intere, non solo i vetri
  const AN=S.o.pianta!=='linea',A=REGOLE.PASSO[AN?'iaba1000':'iaba1000l'],g=gruppo(),p=new Pz(),v=gruppo(g),B=gruppo(g),b=new Pz(),vb=gruppo(B),c=K.in_,W=.895,H=2.5,HB=2.108,x1=.5,xa=-4.45,xc=-2.11,xb=-5.36,xm=-3.735,zb=-3.9,y=A.y,xf=A.xf,pa=A.p,L=mis.lung,LG=mis.larg,yl=y+L,hp=A.s[2],chi=S.o.chiude,TE=.42;
  // B = cabina del magazzino, disegnata ad angolo; in linea la stessa ruota di un quarto di giro e va in coda
  if(!AN){B.rotation.y=Math.PI/2;B.position.set(xa+W,0,xm)}const inB=(x,y,z)=>AN?[x,y,z]:[z+xa+W,y,xm-x];
  const palo=(x,z,h,p)=>{p.b(.1,h-.05,.1,x,(h-.05)/2+.05,z,c);piede(p,x,z,.22,c);for(const s of[-1,1])bullone(p,x+s*.02,.75,z+(z<0?-.052:.052),'z',.007)};
  // montanti, zoccolo, pedana mandorlata
  for(const x of[x1-.05,-.63,-1.79])for(const s of[-1,1])palo(x,s*(W-.05),H,p);for(const x of[-3.1,xa+.05])palo(x,W-.05,H,p);palo(xa+.05,-W+.05,H,p);if(!AN){palo(-3.1,-W+.05,H,p);palo(xc-.05,-W-.05,HB,b)}for(const z of[-2.05,zb+.05])palo(xc-.05,z,HB,b);for(const z of[-W-.05,-2.4,zb+.05])palo(xb+.05,z,HB,b);palo(-3.7,zb+.05,HB,b);
  const riga=(x0,x1,z,y,h,s=.06,co=c,q=p)=>q.b(x1-x0,h,s,(x0+x1)/2,y,z,co),riga2=(z0,z1,x,y,h,s=.06,co=c,q=p)=>q.b(s,h,z1-z0,x,y,(z0+z1)/2,co);
  riga(xa,x1,W-.03,.25,.16);riga(AN?xc:xa,x1,-W+.03,.25,.16);riga2(-W,W,x1-.03,.25,.16);riga2(-W,W,xa+.03,.25,.16);riga2(zb,-W,xc-.03,.25,.16,.06,c,b);riga2(zb,-W,xb+.03,.25,.16,.06,c,b);riga(xb,xc,zb+.03,.25,.16,.06,c,b);riga(xb,AN?xa:xc,-W-.03,.25,.16,.06,c,b);
  p.b(x1-xa-.1,.02,2*W-.1,(x1+xa)/2,.3,0,ACC);b.b(xc-xb-.1,.02,-W-zb,(xc+xb)/2,.3,(zb-W)/2,ACC);const righe=(q,x0,x1,z0,z1)=>{for(let x=x0+.1;x<x1-.05;x+=.11)q.b(.012,.006,z1-z0-.1,x,.313,(z0+z1)/2,K.in_);for(let z=z0+.1;z<z1-.05;z+=.11)q.b(x1-x0-.1,.006,.012,(x0+x1)/2,.313,z,K.in_)};righe(p,xa,x1,-W,W);righe(b,xb,xc,zb,-W);
  // testate alte con il marchio, traverse della cabina bassa e raccordo inclinato con le finestre blu
  riga(xa,x1,W-.02,H-TE/2,TE,.04);riga(AN?xc:xa,x1,-W+.02,H-TE/2,TE,.04);riga2(-W,W,x1-.02,H-TE/2,TE,.04);riga2(-W,W,xa+.02,H-TE/2,TE,.04);for(const z of[-W+.04,W-.04])riga(xa,x1,z,H-.02,.05,.08,K.ac);for(const x of[xa+.3,-3,-1.8,-.6,x1-.1])p.b(.05,.05,2*W,x,H-.03,0,K.ac);
  for(const [x,s] of[[-.06,-1],[-1.2,-1],[-.06,1],[-1.2,1],[-2.45,1],[-3.75,1],...(AN?[]:[[-2.45,-1],[-3.75,-1]])])marchio(g,x,H-.215,s*(W+.004),.42,s>0?0:Math.PI);marchio(g,x1+.004,H-.215,0,.46,Math.PI/2);
  riga2(zb,AN?-2.05:-W,xc-.03,HB-.04,.08,.06,c,b);riga2(zb,-W,xb+.03,HB-.04,.08,.06,c,b);riga(xb,xc,zb+.03,HB-.17,.34,.04,c,b);marchio(B,-2.75,HB-.17,zb+.006,.32,Math.PI);riga(xb,AN?xa:xc,-W-.03,HB-.04,.08,.06,c,b);
  if(AN){const x=xc-.015,q=(a,b,d,e,s,co,o=0)=>p.l3([x+o,...a],[x+o,...b],[x+o,...d],s,co).l3([x+o,...a],[x+o,...d],[x+o,...e],s,co),Y=(z,k)=>{const t=(-W-z)/1.155;return k?H+(HB-H)*t:H-TE+(HB-.1-H+TE)*t},fin=(a,b)=>q([Y(a,1)-.07,a],[Y(b,1)-.045,b],[Y(b)+.04,b],[Y(a)+.07,a],.012,'#17409a',.016);q([H,-W],[HB,-2.05],[HB-.1,-2.05],[H-TE,-W],.03,c);fin(-1.02,-1.46);fin(-1.56,-1.92)}
  // vetri: tutto intorno, con le ante dove si entra
  const by=.36,hy=H-TE-.01;for(const s of[-1,1]){porta(p,v,'x',-.58,x1-.1,by,hy,s*(W-.03),s,{cer:s});porta(p,v,'x',-1.74,-.68,by,hy,s*(W-.03),s,{cer:-s,man:s>0?-1.65:-.77})}porta(p,v,'x',-3.05,-1.84,by,hy,W-.03,1,{cer:0});porta(p,v,'x',xa+.1,-3.15,by,hy,W-.03,1,{man:-3.25});porta(p,v,'z',-W+.1,W-.1,by,hy,x1-.03,1,{cer:0});if(AN)porta(p,v,'z',-W+.1,W-.1,by,hy,xa+.03,-1,{cer:0});else{porta(p,v,'x',-3.05,-1.84,by,hy,-W+.03,-1,{cer:0});porta(p,v,'x',xa+.1,-3.15,by,hy,-W+.03,-1,{man:-3.25});porta(b,vb,'x',xb+.1,xm-W-.02,by,HB-.09,-W-.03,1,{cer:0});porta(b,vb,'x',xm+W+.02,xc-.1,by,HB-.09,-W-.03,1,{cer:0})}
  porta(b,vb,'z',-2.0,-W-(AN?.02:.1),by,HB-.12,xc-.03,1,{cer:-1});porta(b,vb,'z',zb+.1,-2.99,by,HB-.09,xc-.03,1,{man:-3.06,cer:1});porta(b,vb,'z',-2.97,-2.1,by,HB-.09,xc-.03,1,{man:-2.9,cer:-1});porta(b,vb,'x',-3.65,xc-.1,1.15,HB-.35,zb+.03,-1,{cer:0});b.b(1.44,.74,.02,-2.93,.72,zb+.03,c);bordo(b,-3.62,-2.24,.37,1.07,zb+.016,-1);porta(b,vb,'z',-2.35,-W-.1,by,HB-.09,xb+.03,-1,{cer:0});
  {const q=new Pz(),d=gruppo(B);d.rotation.y=Math.PI;quadro(q,d,4.53,-zb-.28,1.45,1.85,.42);q.m(d)}
  marchio(g,-.05,1.93,-W+.0,.2,Math.PI);marchio(B,xc+.0,1.85,-3.68,.2,Math.PI/2);marchio(B,xc+.0,1.8,-1.25,.2,Math.PI/2);avviso(p,-1.2,.25,W+.004,.08);torretta(p,x1-.12,H,W-.12);

  // soppalco a cavallo della cabina, tramoggia e pesatrice
  const [s0,s1]=A.s,zs=[-1.2,.977];palco(p,s0,s1,...zs,hp,{puntone:1,lato:'z1',varco:[s0+.1,s0+.72]});riga(s0,s1,zs[0],2.66,.12,.1);riga2(zs[0],zs[1],s0,2.66,.12,.1);marchio(g,(s0+s1)/2-.3,hp-.058,zs[0]-.056,.3,Math.PI);marchio(g,s1+.056,hp-.058,0,.3,Math.PI/2);
  {const q=new Pz(),d=gruppo(g);d.rotation.y=Math.PI;scala(q,-(s0+.41),-1.17,hp,c);q.m(d)}
  if(S.o.dosa==='netto'){
    const X=xf+.1,Hh=5.88;tronco(p,[X-.54,X+.54,-.55,.55,Hh],[X-.54,X+.54,-.55,.55,Hh-.09],K.ac);tronco(p,[X-.54,X+.54,-.55,.55,Hh-.09],[X-.2,X+.2,-.2,.2,4.72],K.ac);for(const s of[-1,1])p.b(1.18,.05,.05,X,Hh,s*.57,K.gr).b(.05,.05,1.18,X+s*.565,Hh,0,K.gr);
    // borchie sulle pareti e marchio, inclinati come la lamiera
    const pend=Math.atan2(.35,1.07);for(const i of[-1,0,1])for(let j=0;j<4;j++){const t=.2+j*.17,r=.55-.35*t;for(const s of[-1,1])p.c(.022,.02,X+s*(r+.0),Hh-.09-1.07*t,i*.12*(1-t*.4),K.sc,'x',.022,12)}for(const [s,k] of[[-1,Math.PI],[1,0]]){const u=gruppo(g,X,5.42,s*.44);u.rotation.y=k;u.rotation.order='YXZ';u.rotation.x=pend;marchio(u,0,0,.012,.42)}
    p.b(.5,.06,.5,X,4.7,0,K.gr).b(.44,.3,.44,X,4.52,0,c).b(.78,.05,.66,X,4.35,0,K.ac).b(.72,.62,.6,X,4.02,0,c);bordo(p,X-.32,X+.32,3.76,4.29,-.303,-1);for(const s of[-1,1])p.b(.06,.5,.7,X+s*.43,4.0,0,K.ac);motore(p,X+.36,4.55,-.12,'x',.95);cassetta(p,X+.05,4.52,-.27,.24,.2,.1);aria(p,X-.3,4.2,-.36);cilindro(p,[X+.5,3.95,-.3],[X+.5,4.35,-.3],.03);p.tb([[X+.3,4.5,-.2],[X+.55,4.42,-.36],[X+.6,4.1,-.38],[X+.45,3.8,-.36]],.012,K.ar,6)
  }else dosatore(p,g,xf,hp+.02,1,S.o.dosa);
  tronco(p,[xf-.4,xf+.4,-.34,.34,hp-.13],[xf-.2,xf+.2,-.17,.17,2.92],K.gr,.014);p.b(.86,.05,.74,xf,hp-.14,0,K.ac).b(.3,.34,.24,xf+.36,2.98,-.16,K.bl).b(.24,.02,.26,xf+.36,3.16,-.16,'#6ea3dd');p.b(.34,Math.max(.2,2.92-yl-.12),.3,xf,(2.92+yl+.12)/2,0,c).b(.42,.04,.38,xf,2.86,0,K.ac);

  // nastro nero con le spalle forate, sponde in uscita, canaline
  const n0=xf-.45,n1=x1-.18;p.b(-.34-n0,.05,.34,(n0-.34)/2,y-.03,0,K.ne);for(const s of[-1,1]){p.b(-.34-n0,.2,.025,(n0-.34)/2,y-.1,s*.2,c).b(-.34-n0,.012,.09,(n0-.34)/2,y-.26,s*.25,ACC);for(let x=n0+.12;x<-.4;x+=.17){p.c(.02,.008,x,y-.08,s*.214,K.ne,'z',.02,14);bullone(p,x+.08,y-.15,s*.214,'z',.009)}p.b(n1+.34,.2,.02,(n1-.34)/2,y-.1,s*.34,c);for(const x of[-.2,-.02,.16]){p.c(.02,.008,x,y-.08,s*.352,K.ne,'z',.02,14);bullone(p,x+.08,y-.15,s*.352,'z',.009)}
    p.b(.85,.2,.012,-.16,y+.14,s*(mis.alt/2+.05),c);p.a([-.3,y+.14,s*(mis.alt/2+.05)],[-.3,y+.14,s*.42],.01,ACC,8);p.b(.04,.3,.04,-.3,y,s*.42,ACC);for(let i=0;i<3;i++)p.tb([[n0+.1,y-.24,s*(.22+.025*i)],[-1.6,y-.235,s*(.22+.025*i)],[-1.1,y-.24-.03*i,s*(.24+.025*i)],[-.4,y-.235,s*(.22+.025*i)]],.01,i%2?TUBI:K.ar,5)}
  for(const x of[n0+.1,-2.5,-1.6,-.5])for(const s of[-1,1])p.b(.08,y-.5,.06,x,(y-.2+.3)/2,s*.2,ACC).b(.16,.012,.14,x,.32,s*.2,ACC);p.c(.05,.36,n0,y-.055,0,K.ne,'z',.05,18);motore(p,-.75,y-.32,.1,'z',1);
  // colonne con guide lineari e viti, traversa in alto, catene portacavi e tubi: portano la testa di chiusura
  for(const x of[-.18,-1.72])for(const s of[-1,1]){p.b(.13,1.74,.1,x,1.18,s*.62,ACC).b(.05,1.5,.03,x,1.2,s*.56,K.ne).b(.2,.02,.2,x,.32,s*.62,ACC).b(.16,.2,.08,x,yl+.12,s*.54,K.gr);p.a([x+.05,.45,s*.55],[x+.05,1.95,s*.55],.012,'#dcdfe2',8);motore(p,x,2.12,s*.62,'y',.7);for(const y of[.6,1,1.4,1.8])bullone(p,x-.05,y,s*.572,'z',.008)}
  for(const x of[-.18,-1.72])p.b(.12,.1,1.3,x,1.98,0,ACC);for(const s of[-1,1])p.b(1.8,.09,.07,-.95,1.98,s*.6,ACC);catena(p,[[.15,yl+.15,-.68],[.15,1.7,-.7],[.05,1.92,-.7],[-.1,1.75,-.7],[-.1,1.5,-.7]],.06,.035);volantino(p,-.42,1.86,-.68,.075);cassetta(p,-.72,1.82,-.66,.22,.18,.1);cassetta(p,-1.25,1.86,-.66,.16,.2,.1);aria(p,-1.5,.62,-.72);
  // barre che tengono il sacco dall'alto
  // davanti si interrompono dove lavora la chiusura
  const g0=xf+.32,g1=-.36,l0=-.3-pa*2-.28,l1=-.3-pa+.28;for(const s of[-1,1]){for(const [u,w] of s<0?[[g0,g1]]:[[g0,l0],[l1,g1]])p.b(w-u,.07,.03,(u+w)/2,yl-.06,s*.06,K.sc).b(w-u,.1,.08,(u+w)/2,yl+.03,s*.15,c);const fuori=x=>s>0&&x>l0-.04&&x<l1+.04;for(let x=g0+.1;x<g1;x+=.16)if(!fuori(x))p.c(.022,.03,x,yl-.015,s*.075,ACC,'y',.022,12);for(let x=g0+.3;x<g1;x+=.62)if(!fuori(x)){p.b(.16,.14,.02,x,yl+.05,s*.2,ACC);p.tb([[x,yl+.1,s*.2],[x+.1,yl+.3,s*.28],[x-.05,1.96,s*.45]],.009,TUBI,6)}}for(const x of[g0+.25,-1.4,-.7])p.b(.07,Math.max(.1,1.98-yl-.08),.05,x,(1.98+yl+.08)/2,-.2,ACC).b(.07,.06,.5,x,1.96,-.42,ACC);
  // bracci da terra che stringono i soffietti fra una stazione e l'altra
  for(const x of[xf+.5,xf+1.45]){for(const e of[-1,1])p.b(.014,.34,.12,x+e*.09,y+.16,.34,ACC);p.t([x-.05,y+.28,.34],[x-.05,yl-.3,.24],.035,ACC,.03).t([x+.05,y+.28,.34],[x+.05,yl-.3,.24],.035,ACC,.03).b(.3,.03,.12,x,yl-.29,.2,ACC).c(.04,.2,x,y+.04,.34,K.gr)}
  // cavi arancioni che scendono dal montante d'angolo
  for(let i=0;i<8;i++)b.tb([[xc-.25-.028*i,2.0,-W-.18],[xc-.25-.028*i,1.2,-W-.18],[xc-.25-.03*i,.55,-W-.18],[xc-.3-.09*i,.36,-W-.26-.03*(i%3)],[xc-.45-.12*i,.34,-W-.5]],.011,[K.ar,K.ar,TUBI,K.ve,K.ar,'#d9d2bd',K.ar,TUBI][i],5);b.b(.3,1.55,.02,xc-.36,1.2,-W-.15,ACC);
  // rocche di filo sulla mensola, solo se si cuce
  if(chi==='cuce'){p.b(.62,.02,.26,-.95,1.72,W+.13,c);for(const x of[-1.11,-.79])p.tb([[x,1.95,W+.13],[x-.1,2.02,W-.1],[-1.6,1.9,.3],[-1.8,yl+.3,.08]],.003,'#f4f1e8',5).c(.1,.2,x,1.83,W+.13,'#f4f1e8','y',.085,24).c(.03,.03,x,1.945,W+.13,K.ve);for(const x of[-1.2,-.7])p.l3([x,1.71,W],[x,1.71,W+.22],[x,1.5,W],.01,c)}

  // magazzino dei sacchi vuoti: due pile su tappeti verdi, telaio basso, ventose che li portano in linea
  const zm=-2.95,ym=.86,pile=[-4.1,-3.0],lt=Math.max(L*1.05,.7);b.b(2.7,.05,.06,-3.55,ym-.2,zm-lt/2-.12,ACC);for(const s of[-1,1])b.b(2.75,.12,.05,-3.55,ym-.12,zm+s*(lt/2+.1),c).b(2.75,.08,.05,-3.55,.46,zm+s*(lt/2+.1),ACC);for(const x of[-4.9,-2.22])for(const s of[-1,1]){b.b(.09,ym-.32,.09,x,(ym+.2)/2,zm+s*(lt/2+.1),ACC).b(.12,.62,.16,x,ym+.05,zm+s*(lt/2+.1),K.ch);for(const y of[.5,.95])b.c(.03,.02,x+.065,y,zm+s*(lt/2+.1),TUBI,'x',.03,6)}
  for(const x of[-4.4,-3.8,-3.3,-2.7])b.b(.26,.02,lt+.1,x,ym-.05,zm,K.ve).c(.03,.26,x,ym-.07,zm+lt/2+.05,ACC,'x').c(.03,.26,x,ym-.07,zm-lt/2-.05,ACC,'x').b(.26,.015,lt,x,.52,zm,K.ve);for(const x of pile)for(let i=0;i<26;i++)b.b(LG,.0045,L,x+(i%3-1)*.002,ym-.036+i*.0062,zm,i%2?'#ffffff':S.col);
  for(const x of[-3.55])for(let i=-1;i<2;i++)b.c(.014,.26,x+i*.05,ym+.1,zm+i*.22,TUBI);for(let i=0;i<4;i++)b.tb([[-2.25,ym-.18-.02*i,zm+lt/2+.13],[-3,ym-.2-.012*i,zm+lt/2+.14],[-3.8,ym-.18-.012*i,zm+lt/2+.13],[-4.8,ym-.2,zm+lt/2+.13]],.008,TUBI,5);motore(b,-2.35,1.02,-1.72,'y',1.15);motore(b,-2.6,.6,-1.5,'y',.9);volantino(b,-2.3,1.22,-1.45,.07,'x');b.b(.7,.08,.5,-2.62,.88,-1.52,ACC);for(const x of[-2.35,-2.9])b.b(.07,.55,.07,x,.58,-1.5,ACC);cassetta(b,-2.2,.6,-1.62,.05,.14,.16);
  for(const s of[-1,1])b.b(.07,.08,-W-zb+.6,-4.1+s*.42,1.92,(zb-W)/2+.3,ACC).b(.02,.02,-W-zb+.6,-4.1+s*.42,1.97,(zb-W)/2+.3,'#dcdfe2');catena(b,[[-3.6,2.02,-3.5],[-3.6,2.04,-2.6],[-3.6,2.02,-1.7]],.07,.04);catena(b,[[-2.3,1.3,-3.45],[-2.3,1.72,-3.45],[-2.3,1.84,-3.35],[-2.3,1.72,-3.25],[-2.3,1.45,-3.25]],.05,.035);for(let i=0;i<3;i++)b.tb([[-2.28,1.2,-3.5],[-2.24,1.36+.05*i,-3.55],[-2.26,1.5,-3.66+.05*i],[-2.2,1.85,-3.72]],.01,TUBI,6);cassetta(b,-2.25,1.18,-3.4,.1,.16,.14);
  const cv=new Pz();cv.b(.92,.06,.1,0,0,0,ACC).b(.12,.12,.16,0,.02,0,K.gr).b(LG*.8,.03,.05,0,-.1,0,ACC);for(const x of[-1,1]){cv.a([x*LG*.3,-.1,0],[x*LG*.3,-.17,0],.01,ACC,8).c(.034,.03,x*LG*.3,-.185,0,TUBI,'y',.018,16);cv.tb([[x*LG*.3,-.12,.02],[x*LG*.42,.02,.05],[x*.12,.1,.03]],.008,TUBI,6)}const ventose=cv.m(g);

  // pulsantiera che pende dal montante del soppalco, verso l'angolo interno
  {const z=AN?-1.42:1.45,zl=AN?zs[0]:zs[1],x=AN?-1:-.05,s=AN?-1:1;pannello(p,g,x,1.42,z,{alto:2.28,zc:z-s*.02,ry:AN?Math.PI:0,l:.52});p.a([x,2.28,z],[s1,2.28,zl],.045,K.ch,14).c(.075,.13,x,2.3,z,K.sc,'y',.075,16)}
  p.m(g);b.m(B);v.visible=vb.visible=!S.o.aperta;
  // chiusura: cucitura, piega e colla, o saldatura
  const xs=[-.3-pa*2,-.3-pa],barre=[],q=new Pz();
  if(chi==='cuce'){q.b(.3,.13,.4,0,.02,-.26,K.sc).b(.2,.34,.16,0,.05,-.04,K.bl).b(.14,.05,.2,0,-.09,.06,ACC).b(.36,.05,.1,0,.2,-.3,ACC);motore(q,.02,.3,-.2,'x',.85);q.c(.05,.02,.12,.05,-.04,ACC,'x');q.m(g).position.set(xs[0]+pa*.4,yl,0)}
  else if(chi==='pinch')q.b(1.1,.3,.34,0,.12,-.3,K.ch).b(1.1,.1,.1,0,.02,-.09,K.ar).b(1.1,.1,.1,0,.02,.09,ACC).c(.06,.12,-.3,.1,.1,K.ne,'z').c(.06,.12,.3,.1,.1,K.ne,'z').m(g).position.set(xs[0]+pa*.4,yl,0);
  else for(const x of xs)for(const s of[-1,1]){const k=new Pz();k.b(LG+.1,.06,.05,0,0,0,s>0?K.sc:K.bl).b(LG+.04,.03,.012,0,0,-s*.03,K.ar);barre.push([k.m(g),x,s])}
  // sacchi in piedi sul nastro, più quello vuoto che arriva dal magazzino
  const jf=Math.round((-.3-xf)/pa),sa=[];for(let j=1;j<=jf+1;j++){const o=sacco();o.rotation.order='YZX';o.rotation.set(0,Math.PI/2,Math.PI/2);g.add(o);sa.push([o,j])}
  const V3=(...a)=>new T.Vector3(...a),ritto=sa[0][0].quaternion.clone(),steso=B.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(V3(1,0,0),Math.PI/2)).multiply(ritto),nuovo=sacco(),xn=-.3-(jf+1)*pa,yp=ym-.036+26*.0062,da=V3(...inB(pile[0],yp,zm)),qa=V3(xn,y+L/2,0),su=V3(L/2-.06,0,0),w=V3(0,0,0);g.add(nuovo);nuovo.scale.set(1,.09,1);ventose.quaternion.copy(B.quaternion);
  // bocca tenuta aperta sotto il becco: collare e ventose sui due lati larghi
  const giro=gruppo(g,xf,0,0),collo=bocca(giro,LG,.13,S.col),apre=[-1,1].map(s=>ventosa(giro,LG,s)),becco=gruppo(giro,0,yl+.2,0),valve=becchi(becco,LG);giro.rotation.y=Math.PI/2;
  g.userData.anima=f=>{const m=lis(lim(f,.72,1)),r=.09+.91*tra(f,.14,.6),ap=su_giu(f,.02,.1,.62,.71);for(const [o,j] of sa){const pieno=j>jf?.09:j===jf?r:1;o.scale.set(1,pieno,1);o.position.set(-.3-j*pa+pa*m,y+L/2,0)}
    collo.visible=ap>.02;collo.userData.apri(ap);collo.position.y=yl-.09;apre.forEach((o,i)=>{const s=i?1:-1;o.position.set(s*(.006+LG*.25*ap+.1*(1-su_giu(f,0,.04,.64,.71))),yl,0)});
    becco.position.y=yl+.34-.13*su_giu(f,.08,.16,.58,.66);const versa=su_giu(f,.16,.2,.5,.57);for(const o of valve)o.rotation.z=o.userData.s*(.02+.12*versa);
    // la ventosa prende il sacco per la bocca, lo solleva e lo mette in piedi in linea
    const a=tra(f,.04,.16),h=tra(f,.16,.7),k=tra(f,.44,.92),to=tra(f,.93,1);nuovo.quaternion.copy(steso).slerp(ritto,k);nuovo.position.set(da.x+(qa.x-da.x)*h,(yp+.35*a)*(1-k)+qa.y*k,da.z+(qa.z-da.z)*h);
    w.copy(su).applyQuaternion(nuovo.quaternion).add(nuovo.position);w.y=Math.min(1.8,w.y+.2);ventose.position.copy(w);w.copy(su).applyQuaternion(steso).add(da);w.y+=.2;ventose.position.lerp(w,to);
    const ch=Math.min(lim(f,.06,.16),1-lim(f,.56,.68));for(const [o,x,s] of barre)o.position.set(x,yl-.03,s*(.16-.1*ch))};
  return g};
Object.assign(MODELLI,{vetro3:vetro,ACC,TUBI,tronco,palco,anta,golfare,volantino,cassetta,bordo,pinza,bocca,ventosa,becchi,tra,su_giu});   // attrezzi comuni ai modelli in nuove/
})();
