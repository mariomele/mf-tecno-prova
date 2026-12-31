// Insaccatrici a bocca aperta: IABA 600, IABA 800 S, IABA 600 D, Universal 1200. Nessun disegno quotato: ingombri ricavati dalla prospettiva delle foto (parapetti alti 1,1 m), indicativi.
// Ciclo dalle foto di dettaglio: la ventosa prende il sacco dalla pila, sulla tavola due coppie di ventose aprono la bocca, il carro lo porta sotto il becco e lo raddrizza, si riempie, si chiude.
(function(){
const T=THREE,R=REGOLE,{altre,Pz,K,mat,gruppo,lastra,lim,motore,torretta,quadro,piede,piedino,cilindro,catena,aria,pannello,marchio,stemma,scala,dosatore,ACC,TUBI,tronco,palco,anta,cassetta,bordo,ventosa,becchi,tra,su_giu}=MODELLI;
const PI=Math.PI,CREMA='#e9e3d0',FILO='#f4f1e8',RA='#b8703f',V3=(...a)=>new T.Vector3(...a);

// Pianta di ogni macchina. xf = becco (l'ultimo, se sono due), pa = passo, jf = passi fino all'uscita a x=-.3, N = becchi, ks = passo dove si chiude,
// d = verso della bocca del sacco steso, P0 = pila e P1 = tavola (scostamento x dal becco, z del centro; bz = z della bocca sulla tavola)
const pianta=(k,S)=>{const AN=S.o.pianta!=='linea';return{
  iaba600:{xf:-2.85,pa:.85,jf:3,ks:1,N:1,d:1,h:3.45,W:.95,H:2.5,TE:.2,P0:[-2.15,-.3],P1:[-1,0],box:[-6.95,.95,-1.6,1.95],alto:5.5},
  iaba800:AN?{AN,xf:-3.7,pa:.85,jf:4,ks:2,N:1,d:-1,h:3.1,W:.95,H:2.2,TE:.1,P0:[0,2.45],bz:.78,box:[-8.15,.95,-1.7,3.45],alto:6}:{xf:-3.7,pa:.85,jf:4,ks:2,N:1,d:1,h:3.1,W:.95,H:2.2,TE:.1,P0:[-2.1,0],P1:[-1.1,0],box:[-9.05,.95,-1.7,2.15],alto:6},
  iaba600d:AN?{AN,xf:-3.7,pa:.85,jf:4,ks:2,N:2,d:-1,h:3.35,W:.95,H:2.5,TE:.42,P0:[0,3.15],bz:1.1,box:[-9.35,.95,-1.6,4.6],alto:5.4}:{xf:-3.7,pa:.85,jf:4,ks:2,N:2,d:1,h:3.35,W:.95,H:2.5,TE:.42,P0:[-3.6,0],P1:[-1.85,0],box:[-10.95,.95,-1.65,2.25],alto:5.4},
  uni1200:{AN:1,xf:-3.15,pa:.95,jf:3,ks:1,N:1,d:1,h:3.7,W:1,H:2,TE:.12,P0:[0,-3],bz:-.95,box:[-5.2,.95,-4.35,2.75],alto:6.45}}[k]};

const scritta=(g,t,x,y,z,l,ry=0)=>{const c=document.createElement('canvas');c.width=512;c.height=80;const q=c.getContext('2d');q.fillStyle='#174f90';q.font='600 62px "Helvetica Neue",Arial,sans-serif';q.textAlign='center';q.fillText(t,256,62,500);const m=new T.CanvasTexture(c);m.encoding=T.sRGBEncoding;const o=new T.Mesh(new T.PlaneGeometry(l,l*80/512),new T.MeshBasicMaterial({map:m,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));o.position.set(x,y,z);o.rotation.y=ry;g.add(o)};
// scala alla marinara girata verso l'esterno del soppalco
const scaletta=(g,x,z,h,ry,c)=>{const d=gruppo(g,x,0,z),q=new Pz();d.rotation.y=ry;scala(q,0,0,h,c);q.m(d)};
const quadroGirato=(g,x,z,ry,l,h,s)=>{const d=gruppo(g,x,0,z),q=new Pz();d.rotation.y=ry;quadro(q,d,0,0,l,h,s);q.m(d)};
// tramoggia: collo dritto, imbuto, borchie dei vibratori e stemma sui fianchi
function tramoggia(p,g,x,z,y0,y1,lx,lz,b,dritto=.1,st=.42){const m=y1-dritto,a=[x-lx,x+lx,z-lz,z+lz];tronco(p,[...a,y1],[...a,m],K.ac);tronco(p,[...a,m],[x-b,x+b,z-b,z+b,y0],K.ac);for(const s of[-1,1]){p.b(2*lx+.08,.045,.05,x,y1,z+s*lz,K.gr).b(.05,.045,2*lz+.08,x+s*lx,y1,z,K.gr);
    for(const i of[-1,1])for(let j=0;j<3;j++){const t=.2+j*.2;p.c(.02,.02,x+s*(lx+(b-lx)*t),m+(y0-m)*t,z+i*.13*(1-t*.4),K.sc,'x',.02,10)}
    if(st){const t=.32,u=gruppo(g,x,m+(y0-m)*t,z+s*(lz+(b-lz)*t));u.rotation.order='YXZ';u.rotation.set(Math.atan2(lz-b,m-y0),s>0?0:PI,0);stemma(u,0,0,.014,st)}}}
// pesatrice a peso netto con sportelli, cilindri e cassetta
function pesa(p,g,x,z,y,lx,h,lz){p.b(lx,h,lz,x,y+h/2,z,K.in_).b(lx+.06,.03,lz+.06,x,y+h,z,K.ac).b(lx+.06,.03,lz+.06,x,y+.02,z,K.ac);for(const s of[-1,1]){bordo(p,x-lx/2+.05,x+lx/2-.05,y+.07,y+h-.07,z+s*(lz/2+.004),s);p.b(.12,.025,.035,x,y+h*.55,z+s*(lz/2+.02),K.ne);cilindro(p,[x+s*(lx/2+.05),y+h*.95,z-lz*.3],[x+s*(lx/2+.05),y+.05,z-lz*.3],.024)}cassetta(p,x+lx*.2,y+h*.7,z+lz/2+.06,.2,.17,.1)}
// coclea inclinata dalla tramoggia di scorta alla pesatrice
function inclinata(p,g,a,b,z,r=.11){p.a([a[0],a[1],z],[b[0],b[1],z],r,K.in_,20);const w=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z];for(const t of[.03,.35,.66,.97])p.a(w(t-.012),w(t+.012),r*1.28,K.ac,20);motore(p,a[0]-.22,a[1]-.05,z,'x',1.05);p.b(r*2.2,.34,r*2.2,b[0]-.06,b[1]-.2,z,K.in_);for(const t of[.12,.62]){const q=w(t);p.b(.09,q[1]-a[2],.09,q[0],(q[1]+a[2])/2-r*.5,z,K.in_)}}

// ---------- telaio: pareti a campate con montanti, testata e zoccolo ----------
// tipi: v vetro, a anta con maniglione, p lamiera, m mezza lamiera e vetro, s tapparella fra lamiera e vetro, u uscita del nastro, o aperta
function pareti(S,g,p,v,F){
  const {H,TE}=F,fatti=new Set,porta=S.o.aperta?()=>{}:anta,c=K.in_,by=.34;
  const palo=(x,z,h=H)=>{const n=x.toFixed(1)+z.toFixed(1);if(fatti.has(n))return;fatti.add(n);p.b(.1,h-.05,.1,x,(h-.05)/2+.05,z,c);piede(p,x,z,.2,c)};
  const muro=(asse,q,su,ba,{loghi=TE>.3,te=TE}={})=>{const X=asse==='x',B=(u,y,du,dy,s,co,o=0)=>X?p.b(du,dy,s,u,y,q-su*.03+su*o,co):p.b(s,dy,du,q-su*.03+su*o,y,u,co),ry=X?su>0?0:PI:su*PI/2,logo=(f,u,y,l)=>X?f(g,u,y,q+su*.008,l,ry):f(g,q+su*.008,y,u,l,ry),hy=H-te-.02;
    for(const [a,b,t,st] of ba){const m=(a+b)/2,l=b-a;for(const u of[a+(a===ba[0][0]?.05:0),b-(b===ba[ba.length-1][1]?.05:0)])X?palo(u,q-su*.05):palo(q-su*.05,u);
      B(m,H-te/2,l,te,.05,c);if(t!=='o')B(m,.25,l,.14,.06,c);if(loghi&&l>.8)logo(marchio,m,H-te/2,.42);
      const vet=(y0,y1,man)=>porta(p,v,asse,a+.06,b-.06,y0,y1,q-su*.02,su,man===undefined?{cer:0}:{man,cer:1}),lam=(y0,y1)=>{B(m,(y0+y1)/2,l-.08,y1-y0,.02,c,.01);if(X)bordo(p,a+.07,b-.07,y0+.03,y1-.03,q+su*.0,su)};
      if(t==='v')vet(by,hy);if(t==='a')vet(by,hy,b-.17);if(t==='p')lam(by,hy);if(t==='m'){lam(by,1.12);vet(1.14,hy)}
      if(t==='s'){lam(by,.92);B(m,1.68,l,.07,.05,c);for(let i=0;i<13;i++)B(m,.975+i*.052,l-.14,.036,.03,'#cacfd4',-.03);vet(1.73,hy)}
      if(t==='u')for(const s of[-1,1])porta(p,v,'z',s>0?.42:a+.06,s>0?b-.06:-.42,by,hy,q-su*.02,su,{cer:0});
      if(st&&!S.o.aperta)logo(stemma,m,by+(hy-by)*.72,Math.min(.36,l*.36))}};
  const pedana=(x0,x1,z0,z1)=>{p.b(x1-x0,.02,z1-z0,(x0+x1)/2,.3,(z0+z1)/2,ACC);for(let x=x0+.1;x<x1;x+=.18)p.b(.012,.006,z1-z0-.06,x,.313,(z0+z1)/2,c);for(let z=z0+.1;z<z1;z+=.18)p.b(x1-x0-.06,.006,.012,(x0+x1)/2,.313,z,c)};
  return{muro,palo,pedana}}
// magazzino lungo e basso che si carica da fuori: cassone in lamiera, tappeti verdi, barriera di luce all'imbocco
function cassone(S,g,p,F,x0,x1,z0,z1,su,{H=0,nome,alto=1.15,campi=3}={}){const c=K.in_,zm=(z0+z1)/2,l=x1-x0,xm=(x0+x1)/2;for(const z of[z0+.03,z1-.03])p.b(l,alto-.22,.025,xm,(alto+.22)/2,z,c).b(l,.05,.07,xm,alto,z,ACC).b(l,.12,.06,xm,.22,z,c);p.b(l-.05,.03,z1-z0-.08,xm,.62,zm,ACC);
  for(let i=0;i<=campi;i++)for(const z of[z0+.05,z1-.05]){const x=x0+.05+(l-.1)*i/campi;if(H&&i%campi===0){p.b(.1,H-.05,.1,x,(H+.05)/2,z,c);piede(p,x,z,.18,c)}else{piedino(p,x,z,.16,.05,ACC);p.b(.03,alto-.25,.035,x,(alto+.22)/2,z,ACC)}}
  const f=su>0?z1:z0;for(let i=0;i<campi;i++)p.b(.13,.025,.03,x0+l*(i+.5)/campi,alto-.2,f+su*.005,K.ne);if(nome)scritta(g,nome,xm-.1,alto-.1,f-su*.03+su*.016,.72,su>0?0:PI);
  if(H){for(const z of[z0+.05,z1-.05])p.b(l,F.TE,.07,xm,H-F.TE/2,z,c);p.b(.07,F.TE,z1-z0,x0+.05,H-F.TE/2,zm,c);if(F.TE>.3)marchio(g,xm,H-F.TE/2,f+su*.0,.42,su>0?0:PI)}
  for(const z of[z0+.12,z1-.12])p.b(.05,.95,.05,x0+.03,alto+.5,z,K.gi).b(.02,.8,.02,x0,alto+.5,z,K.ne)}

// ---------- linea di riempimento e ciclo, comuni alle quattro ----------
function linea(S,g,p,F,mis,sacco,{colNastro=K.ne,colonne=K.bl}={}){
  const {xf,pa,jf,N,ks,d,H,W}=F,L=mis.lung,LG=mis.larg,y=.8,yl=y+L,yt=1.06,ym=.9,chi=S.o.chiude,xs=xf+ks*pa,teste=N===2?[xf-pa,xf]:[xf],x0=teste[0],yr=H-.17;
  const P1=x=>F.AN?V3(x,yt,F.bz):V3(x+F.P1[0],yt,F.P1[1]+d*L/2),P0=x=>V3(x+F.P0[0],ym+.03,F.P0[1]+d*L/2),P2=x=>V3(x,yl,0);   // punti della bocca
  // nastro a stecche, spalle forate, sponde dopo il becco, gambe
  const n0=x0-.45,n1=-.34,xn=(n0+n1)/2;p.b(n1-n0,.04,.32,xn,y-.035,0,K.ne);for(let x=n0+.05;x<n1;x+=.085)p.b(.05,.02,.36,x,y-.01,0,colNastro);for(const s of[-1,1]){p.b(n1-n0,.18,.025,xn,y-.13,s*.21,ACC).b(.5,.2,.02,.05,y-.13,s*.34,ACC);for(let x=n0+.12;x<n1;x+=.24)p.c(.018,.008,x,y-.11,s*.226,K.ne,'z',.018,10);
    p.b(-.05-xf-.45,.17,.014,(xf+.45-.05)/2,y+.13,s*(mis.alt/2+.05),ACC).b(.12,.17,.014,xf+.4,y+.13,s*(mis.alt/2+.09),ACC,0,s*.7);for(const x of[xf+.7,xs+.5,-.35]){p.a([x,y+.13,s*(mis.alt/2+.05)],[x,y+.13,s*.42],.01,ACC,8).b(.04,.32,.04,x,y,s*.42,ACC).b(.05,.03,.22,x,y-.14,s*.32,ACC)}
    for(let i=0;i<2;i++)p.tb([[n0+.1,y-.27,s*(.23+.025*i)],[-1.6,y-.26,s*(.23+.025*i)],[-.4,y-.27,s*(.23+.025*i)]],.011,i?TUBI:K.ar,5)}
  for(const x of[n0+.12,xf+.45,xs+.6,-.5])for(const s of[-1,1])p.b(.07,y-.52,.06,x,(y-.22+.3)/2,s*.21,ACC).b(.15,.012,.13,x,.32,s*.21,ACC);p.c(.05,.36,n0,y-.05,0,K.ne,'z',.05,16);motore(p,-.75,y-.33,.1,'z',.95);
  // due colonne con viti e guide che regolano l'altezza delle guide della bocca
  for(const x of[xf+.42,-.1])for(const s of[-1,1]){p.b(.1,H-.5,.09,x,(H-.5)/2+.3,s*.66,colonne).b(.04,H-.7,.025,x,(H-.7)/2+.36,s*.605,'#dcdfe2').b(.18,.02,.18,x,.32,s*.66,ACC).b(.15,.18,.08,x,yl+.1,s*.58,K.gr);p.a([x+.045,.4,s*.6],[x+.045,H-.3,s*.6],.011,ACC,8);motore(p,x,H-.06,s*.66,'y',.62)}
  for(const x of[xf+.42,-.1])p.b(.08,.08,1.3,x,H-.24,0,ACC);for(const s of[-1,1])p.b(-.1-xf-.42,.07,.05,(xf+.32)/2,yl+.1,s*.52,ACC);catena(p,[[-.02,yl+.15,-.72],[-.02,H-.45,-.74],[.08,H-.28,-.74],[.2,H-.45,-.74],[.2,yl+.1,-.74]],.05,.03);
  // guide che tengono la bocca: davanti si interrompono alla chiusura
  const g0=xf+LG/2+.12,l0=xs-LG/2-.1,l1=xs+pa-LG/2+.1;for(const s of[-1,1])for(const [a,b] of s<0?[[g0,-.36]]:[[g0,l0],[l1,-.36]])if(b-a>.08){p.b(b-a,.05,.025,(a+b)/2,yl-.05,s*.055,K.sc).b(b-a,.08,.07,(a+b)/2,yl+.03,s*.14,ACC);for(let x=a+.07;x<b;x+=.17)p.c(.02,.026,x,yl-.01,s*.07,'#dcdfe2','y',.02,10);for(const x of b-a<.5?[(a+b)/2]:[a+.12,b-.12]){p.t([x,yl+.05,s*.17],[x,yl+.1,s*.5],.035,ACC);p.tb([[x,yl+.08,s*.17],[x+.09,yl+.28,s*.3],[x-.04,yl+.13,s*.5]],.008,TUBI,5)}}
  // testa di riempimento: condotto, piastre bianche con le camme, barre, ganasce che tengono i lati della bocca
  const hc=F.h-.12,becchi_=[],gan=[];for(const x of teste){p.b(.3,Math.max(.1,hc-yl-.42),.26,x,(hc+yl+.42)/2,0,K.in_).b(.38,.03,.34,x,yl+.47,0,ACC).b(.38,.03,.34,x,hc-.02,0,ACC);for(const s of[-1,1]){p.b(.045,.05,1.24,x+s*.27,yl+.56,0,ACC).b(.08,.34,.022,x+s*.13,yl+.5,d*.19,K.bi,0,0,s*.14).c(.04,.024,x+s*.105,yl+.67,d*.19,K.bi,'z',.04,16).c(.04,.024,x+s*.155,yl+.33,d*.19,K.bi,'z',.04,16).c(.014,.05,x+s*.115,yl+.62,d*.2,K.sc,'z',.014,10).b(.03,.26,.028,x+s*.128,yl+.5,d*.193,K.sc,0,0,s*.14);p.tb([[x+s*.16,yl+.66,d*.2],[x+s*.27,yl+.86,d*.26],[x+s*.2,yl+1.0,d*.1],[x+s*.16,H+.05,0]],.01,TUBI,6)}
    p.b(.16,.18,.07,x,yl+.6,d*.17,ACC);cilindro(p,[x,yl+.72,d*.2],[x,yl+.42,d*.2],.024);p.tb([[x-.1,yl+.62,-d*.16],[x-.3,yl+.8,-d*.2],[x-.28,H+.1,-d*.1]],.03,CREMA,8);
    const b=gruppo(g,x,0,0);b.rotation.y=PI/2;new Pz().b(.2,.34,.24,0,.15,0,ACC).b(LG*.56,.02,.2,0,0,0,K.gr).m(b);becchi_.push([b,becchi(b,LG*.9)]);
    for(const s of[-1,1]){const k=new Pz();k.b(.05,.07,.024,0,-.02,.03,ACC).b(.05,.07,.024,0,-.02,-.03,ACC).b(.05,.05,.1,s*.05,.02,0,K.sc).b(.03,.52,.04,s*.07,.28,0,ACC).a([s*.05,.02,0],[s*.14,.02,0],.012,'#dcdfe2',8);gan.push([k.m(g),x,s])}}
  // pile su tappeti verdi, tavola di apertura con i rullini bianchi, colonne delle ventose
  const tot=26,pile=F.pile||[0,-.85,-1.7];for(const xh of teste){const q=P0(xh),zc=q.z-d*L/2,t=P1(xh);
    for(const [i,o] of(N===2?[0,-1.75]:pile).entries()){const x=q.x+o;for(const s of[-1,1])p.b(.13,.02,L+.16,x+s*LG*.27,ym-.05,zc,K.ve);for(const s of[-1,1]){p.c(.03,.14,x+s*LG*.27,ym-.075,zc+s*(L/2+.06),ACC,'x',.03,12);p.b(.02,.3,.025,x+s*(LG/2+.02),ym+.08,zc+d*L*.3,ACC)}p.b(.03,.26,.03,x,ym+.06,zc-d*(L/2+.03),ACC);const n=tot-i*5;for(let j=0;j<n;j++)p.b(LG,.0045,L,x+(j%3-1)*.002,ym-.036+j*.0026+.0,zc,(n-j)%2?S.col:'#ffffff')}
    const e=t.z-d*.27,tz=e-d*(L-.16)/2,tl=L-.16;for(let i=0;i<7;i++)p.b(LG+.12,.014,tl/7-.02,t.x,yt-.022,e-d*tl*(i+.5)/7,K.sc);for(const s of[-1,1])p.b(.03,.06,tl,t.x+s*(LG/2+.07),yt-.05,tz,ACC);for(let i=-2;i<3;i++)p.c(.017,.03,t.x+i*LG/5,yt-.022,e+d*.012,'#f3f5f7','x',.017,12);p.a([t.x-LG/2-.06,yt-.022,e+d*.012],[t.x+LG/2+.06,yt-.022,e+d*.012],.007,ACC,8);for(const s of[-1,1])for(const z of[e-d*.05,e-d*(tl-.05)])p.b(.05,yt-.38,.05,t.x+s*(LG/2+.07),(yt-.08+.3)/2,z,ACC)}
  // apertura: colonna per lato con lo slittino della ventosa di sopra, traversa e cilindro per quella di sotto
  const apri=[],LA=LG*.24;for(const xh of teste){const t=P1(xh),z=t.z-d*.05;for(const s of[-1,1]){const cx=t.x+s*(LG/2+.16);if(!(N===2&&(xh===xf)===(s<0)))p.b(.06,yt+.2,.05,cx+s*.03,(yt+.2)/2+.3,z,ACC).b(.02,.55,.02,cx,yt+.12,z,'#dcdfe2');
      const k=new Pz();k.b(LG/2+.16-LA+.03,.035,.04,s*(LG/2+.16+LA)/2,.17,0,ACC).a([s*LA,.16,0],[s*LA,.04,0],.009,'#dcdfe2',8).c(.026,.03,s*LA,.02,0,TUBI,'y',.014,14).b(.07,.1,.06,s*(LG/2+.15),.17,0,K.sc);k.tb([[s*LA,.12,.01],[s*LA*1.5,.26,.03],[s*(LG/2+.1),.24,.02]],.006,TUBI,5);apri.push([k.m(g),t,s])}
    const k=new Pz();k.b(LG*.8,.035,.05,0,-.12,0,ACC);for(const s of[-1,1])k.a([s*LA,-.1,0],[s*LA,-.03,0],.009,'#dcdfe2',8).c(.014,.03,s*LA,-.02,0,TUBI,'y',.026,14);k.a([0,-.12,0],[0,-.34,0],.012,'#dcdfe2',8);apri.push([k.m(g),t,0]);p.c(.03,.3,t.x,yt-.52,z,'#cacfd4','y',.03,14).b(LG+.3,.05,.05,t.x,yt-.69,z,ACC)}
  // vie di corsa: lungo z ad angolo, lungo x in linea con una trave che segue
  const carri=[],travi=[];for(const xh of teste){const a=P0(xh),t=P1(xh);if(F.AN){const z0=-d*.3,z1=a.z-d*.3;for(const s of[-1,1])p.b(.05,.09,Math.abs(z1-z0),xh+s*.1,yr+.07,(z0+z1)/2,ACC).b(.015,.02,Math.abs(z1-z0),xh+s*.1,yr+.02,(z0+z1)/2,'#dcdfe2');catena(p,[[xh+.17,yr+.12,z0],[xh+.17,yr+.14,(z0+z1)/2],[xh+.17,yr+.12,z1]],.05,.03)}}
  if(!F.AN){const a=P0(x0).x-.2,b=xf+.15;for(const s of[-1,1])p.b(b-a,.09,.05,(a+b)/2,yr+.12,s*.74,ACC).b(b-a,.02,.015,(a+b)/2,yr+.08,s*.74,'#dcdfe2');catena(p,[[a,yr+.2,-.68],[(a+b)/2,yr+.22,-.68],[b,yr+.2,-.68]],.05,.03);for(const x of teste)for(let i=0;i<2;i++)travi.push(new Pz().b(.09,.06,1.5,0,yr+.05,0,K.gr).b(.13,.09,.09,0,yr+.09,.72,K.ne).b(.13,.09,.09,0,yr+.09,-.72,K.ne).m(g))}
  const asta=()=>new Pz().b(.05,1,.05,0,.5,0,'#dcdfe2').m(g);
  for(const x of teste){const k=new Pz();k.b(LG+.02,.05,.05,0,.1,-d*.36,ACC).b(.12,.1,.1,0,.12,-d*.36,K.gr);for(const s of[-1,1])k.b(.03,.04,.36,s*(LG/2-.01),.1,-d*.2,ACC).b(.035,.09,.02,s*(LG/2-.02),.045,-d*.045,ACC).b(.05,.035,.03,s*(LG/2-.02),.02,-d*.05,K.sc);k.tb([[LG*.3,.12,-d*.36],[LG*.2,.24,-d*.38],[.03,.3,-d*.37]],.008,TUBI,5);
    const v=new Pz();v.b(LG*.8,.035,.05,0,.17,0,ACC).b(.1,.08,.1,0,.2,0,K.gr);for(const s of[-1,1])v.a([s*LA,.16,0],[s*LA,.04,0],.009,'#dcdfe2',8).c(.026,.03,s*LA,.02,0,TUBI,'y',.014,14).tb([[s*LA,.12,.01],[s*LA*1.2,.24,.04],[s*.04,.3,.02]],.006,TUBI,5);carri.push({x,pinza:k.m(g),a1:asta(),vent:v.m(g),a2:asta()})}
  // chiusura
  const barre=[],xc=xs+pa*.42;
  if(chi==='cuce'){const q=new Pz();q.b(.26,.34,.2,0,.0,-.16,CREMA).b(.14,.07,.24,-.03,.2,-.06,CREMA).b(.12,.24,.05,-.03,.12,.07,CREMA).b(.1,.02,.05,-.03,-.02,.055,ACC).b(.3,.16,.16,.02,-.04,-.32,K.sc).c(.06,.03,.0,.06,-.27,K.ne,'z',.06,18).c(.022,.02,-.06,.12,.1,K.ne,'z').b(.05,.025,.1,.15,-.03,.0,K.sc).b(.08,.1,.12,0,-.05,-.45,ACC).b(.1,.9,.1,0,-.3,-.52,colonne);motore(q,.02,.16,-.36,'x',.8,K.ne);q.tb([[-.05,.24,.05],[-.12,.4,.1],[-.1,.5,.3]],.003,FILO,4);q.m(g).position.set(xc,yl,0);
    p.b(.6,.02,.24,xc+.45,yl+.5,.5,ACC).b(.04,Math.max(.1,H-yl-.65),.04,xc+.45,(H-.15+yl+.5)/2,.4,ACC);for(const s of[-1,1])p.c(.085,.2,xc+.45+s*.16,yl+.61,.5,FILO,'y',.06,22).c(.025,.03,xc+.45+s*.16,yl+.725,.5,K.ve).tb([[xc+.45+s*.16,yl+.74,.5],[xc+.3,H-.1,.4],[xc-.1,yl+.5,.3]],.003,FILO,4)}
  else if(chi==='pinch'){for(const s of[-1,1]){p.b(pa*1.05,.17,.1,xc,yl-.02,s*.095,s<0?K.ch:ACC).b(pa*1.05,.05,.03,xc,yl-.05,s*.035,RA);for(const e of[-1,1])p.c(.05,.06,xc+e*pa*.47,yl+.1,s*.09,K.ne,'y',.05,16).b(.05,.05,.36,xc+e*pa*.3,yl+.05,s*.31,ACC);p.tb([[xc-.2,yl+.07,s*.12],[xc-.1,yl+.35,s*.2],[xc,H-.2,s*.4]],.018,K.ne,6)}p.b(.34,.26,.2,xc,yl+.28,-.28,K.bi).b(.26,.12,.01,xc,yl+.3,-.175,'#7fc4ee').b(.1,.05,.3,xc,yl+.24,-.42,ACC);motore(p,xc+.35,yl+.24,-.12,'y',.7)}
  else for(const [x,co] of[[xs,RA],[xs+pa,TUBI]])for(const s of[-1,1]){const k=new Pz();k.b(LG+.08,.055,.045,0,0,s*.035,ACC).b(LG+.05,.024,.014,0,0,s*.006,co);for(const e of[-1,1])k.a([e*LG*.32,0,s*.05],[e*LG*.32,0,s*.32],.012,'#dcdfe2',8).b(.05,.04,.05,e*LG*.32,.03,s*.075,K.bi).tb([[e*LG*.32,.045,s*.08],[e*LG*.3,.17,s*.14],[e*LG*.2,.2,s*.3]],.009,co===RA?K.ne:TUBI,5);barre.push([k.m(g),x,s]);p.b(LG+.1,.07,.05,x,yl-.045,s*.5,K.gr);for(const e of[-1,1])p.c(.026,.16,x+e*LG*.32,yl-.045,s*.42,'#cacfd4','z',.026,12)}
  p.m(g);
  // ---------- ciclo ----------
  const nuovo=()=>{const o=sacco();o.rotation.order='XYZ';g.add(o);return o},ritto=new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,PI/2,'YZX')),RX=V3(1,0,0),giu=new T.Quaternion().setFromAxisAngle(V3(0,0,1),-PI/2),q=new T.Quaternion(),u=V3(0,1,0),M=V3(0,0,0);
  // bocca larga LG: in fondo è piatta come il sacco, in cima è un ovale
  const collare=()=>{const n=32,h=.24,P=[],I=[];for(let i=0;i<=n;i++){const a=i/n*PI*2;for(const [j,r,w] of[[0,.13,1.005],[.45,.5,1],[1,1,.9]])P.push(Math.cos(a)*r,j*h,Math.sin(a)*w)}for(let i=0;i<n;i++)for(const j of[0,1]){const a=i*3+j;I.push(a,a+1,a+3,a+1,a+4,a+3)}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setIndex(I);e.computeVertexNormals();const o=new T.Mesh(e,mat(S.col,{side:T.DoubleSide,roughness:.45}));g.add(o);return o};
  const APERTO=.27;   // mezza apertura della bocca in larghezze di sacco
  // sacco per la bocca M, coricato di a (1 = steso), pieno da .09 a 1, bocca aperta di k
  const metti=(o,c,M,a,pieno,k)=>{const t=a*PI/2,l=L-.2*k;u.set(0,Math.cos(t),d*Math.sin(t));q.setFromAxisAngle(RX,d*t).multiply(ritto);o.quaternion.copy(q);o.position.copy(M).addScaledVector(u,l/2-L);o.scale.set(l/L,pieno,1);if(c){c.visible=k>.02;c.position.copy(M).addScaledVector(u,-.24);c.quaternion.copy(q).multiply(giu);c.scale.set(.004+LG*APERTO*k,1,LG*.5)}};
  const capi=teste.map(x=>({x,s:[nuovo(),nuovo(),nuovo()],c:[collare(),collare()]})),coda=Array.from({length:N===2?3:jf-1},nuovo),riga=coda.concat(capi.map(c=>c.s[0])).map(()=>{const o=lastra(g,LG*.97,chi==='pinch'?.05:.012,.008,0,0,0,mat(chi==='cuce'?FILO:chi==='pinch'?'#c9d3df':'#9fb4d0'));return o});
  const chiuso=(o,x,m)=>{const v=chi==='salda'?lim(x,xs-.02,xs+.03):lim(x+LG/2,xc,xc+LG),fuori=1-lim(x,-.45,-.32);o.visible=v>.01&&fuori>.01;o.scale.set(LG*.97*v,(chi==='pinch'?.05:.012)*fuori,mis.alt*.1+.006);o.position.set(x+LG*.485*(1-v),yl-(chi==='pinch'?.03:.045),0)};
  // con due becchi il ciclo dura due sacchi: la coppia si riempie insieme e parte insieme, l'uscita resta di uno alla volta
  let pari=0,prima=0;
  g.userData.anima=f=>{if(f<prima-.5)pari=1-pari;prima=f;const U=N===2?pari+f:f,F_=N===2?(U<1.6?U*.375:U-1):U,m=tra(f,.72,1);
    const esci=tra(F_,.72,1),apro=tra(F_,.2,.38),porto=tra(F_,.78,.985),prendo=tra(F_,.62,.72),tiro=tra(F_,.8,1),pieno=.09+.91*tra(F_,.15,.6),serro=tra(F_,.63,.71),entra=su_giu(F_,.02,.1,.56,.64),versa=su_giu(F_,.1,.15,.52,.57);
    let r=0;for(const [i,o] of coda.entries()){const x=N===2?xf+pa*(1+i+pari+m):-.3-(i+1)*pa+pa*m,via=N===2&&i===2&&pari;o.visible=!via;M.set(x,yl,0);metti(o,null,M,0,1,0);chiuso(riga[r],x);if(via)riga[r].visible=false;r++}
    for(const [i,{x,s,c}] of capi.entries()){const p0=P0(x),p1=P1(x),p2=P2(x);
      M.set(x+N*pa*esci,yl,0);metti(s[0],c[0],M,0,pieno,1-serro);chiuso(riga[r++],M.x);
      // il secondo sacco: steso sulla tavola, bocca aperta, poi sale e si raddrizza sotto il becco
      M.lerpVectors(p1,p2,porto);M.y=p1.y+(p2.y-p1.y)*lim(porto,0,.7);const bocca2=M.clone();metti(s[1],c[1],M,1-tra(porto,.1,1),.09,apro);
      // il terzo: la ventosa alza la bocca dalla pila e lo tira sulla tavola
      M.lerpVectors(p0,p1,tiro);M.y+=.14*Math.sin(PI*lim(F_,.72,1));metti(s[2],null,M,1,.09,0);
      const v=carri[i],torno=tra(F_,.02,.17),cala=su_giu(F_,.62,.71,1,1.01),pr=1-tra(F_,.0,.04);
      // ventosa: alla pila si abbassa sulla bocca, poi la segue; al ritorno resta alta
      const vx=F_<.6?p1.x+(p0.x-p1.x)*torno:M.x,vz=(F_<.6?p1.z+(p0.z-p1.z)*torno:M.z)-d*.05,vy=F_<.6?p1.y+(p0.y-p1.y)*torno+.2*tra(F_,0,.03):M.y+.2*(1-prendo);v.vent.position.set(vx,vy+.004,vz);v.a2.position.set(vx,vy+.2,vz);v.a2.scale.y=Math.max(.02,yr+.04-vy-.2);
      // carro con le pinze: lascia il sacco al becco, torna alla tavola dietro la ventosa, prende i lati della bocca
      const tc=tra(F_,.2,.44),su=.13*su_giu(F_,.03,.07,.46,.56),cx=F_<.6?p2.x+(p1.x-p2.x)*tc:bocca2.x,cz=(F_<.6?p2.z+(p1.z-p2.z)*tc:bocca2.z)-d*su,cy=(F_<.6?p2.y+(p1.y-p2.y)*tc:bocca2.y)+su;v.pinza.position.set(cx,cy,cz);v.a1.position.set(cx,cy+.14,cz-d*.36);v.a1.scale.y=Math.max(.02,yr+.04-cy-.14);
      if(travi.length){travi[i*2].position.x=cx;travi[i*2+1].position.x=vx}
      const [b,valve]=becchi_[i];b.position.y=yl+.36-.15*entra;for(const o of valve)o.rotation.z=o.userData.s*(.02+.1*versa)}
    for(const [o,x,s] of gan)o.position.set(x+s*(LG/2+.0+.07*(tra(F_,.7,.74)-tra(F_,.97,1))),yl+.0,0);
    // ventose di apertura: toccano la bocca, si allontanano con le pareti, poi si levano di mezzo di lato
    const tocca=tra(F_,.1,.18),levo=tra(F_,.6,.7)-tra(F_,.99,1)*0,ap=LG*APERTO*apro;for(const [o,t,s] of apri){const via=Math.max(1-tocca,levo);o.position.set(t.x+s*(LG*.36)*via,s?t.y+.004+ap+.05*via:t.y-.004-ap-.22*via,t.z-d*.05)}
    const st=su_giu(f,.06,.14,.6,.68);for(const [o,x,s] of barre)o.position.set(x,yl-.045,s*(.003+.1*(1-st)))};
  return{y,yl,teste,xs,xc}}

// ---------- IABA 600: in linea ----------
altre.iaba600=(S,mis,G,sacco)=>{const F=pianta('iaba600',S),g=gruppo(),p=new Pz(),v=gruppo(g),{muro,pedana}=pareti(S,g,p,v,F),{W,H,h,xf}=F,c=K.in_,hp=h,porta=S.o.aperta?()=>{}:anta,x0=-4.25;
  // davanti: lamiera piena ai capi, anta alta sul becco, campata della cucitura con le due antine e il vetro delle rocche
  muro('x',W,1,[[x0,-3.75,'p'],[-3.75,-1.95,'a',1],[-1.95,0,'o'],[0,.5,'p']]);p.b(1.95,.14,.06,-.975,.25,W-.03,c).b(1.85,.09,.06,-.975,1.6,W-.03,c);for(const x of[-1.86,-1.4]){p.b(.44,.6,.025,x+.22,1.95,W-.01,c);bordo(p,x+.02,x+.42,1.68,2.23,W+.004,1);p.b(.025,.14,.03,x+.34,1.95,W+.03,K.ne)}porta(p,v,'x',-.94,-.06,1.67,2.28,W-.02,1,{cer:1});porta(p,v,'x',-1.88,-.06,.34,1.53,W-.02,1,{cer:1,man:-.25});if(!S.o.aperta)stemma(g,-1.1,1.25,W+.008,.42);
  muro('x',-W,-1,[[x0,-2.7,'a'],[-2.7,-1.1,'a',1],[-1.1,.5,'a']]);muro('z',.5,1,[[-W,W,'u']]);muro('z',x0,-1,[[-W,W,'o']]);if(!S.o.aperta)stemma(g,.508,1.85,.62,.34,PI/2);pedana(x0,.45,-W+.05,W-.05);
  for(const x of[-3.4,-1.6,-.2])p.b(.05,.05,2*W,x,H-.05,0,K.ac);torretta(p,.35,H,-W+.12);aria(p,-4.28,1.35,W+.05);
  cassone(S,g,p,F,-6.7,x0,-1,.36,-1,{campi:3});quadro(p,g,-4.85,.72,1.05,2.05,.42);
  const s0=-5.75,s1=-2.05,z0=-1.35,z1=1.3;palco(p,s0,s1,z0,z1,hp,{puntone:.75,lato:'z1',varco:[-4.95,-4.3]});scaletta(g,-4.62,z1+.12,hp,PI,c);
  // sul soppalco: tramoggia di scorta, coclea inclinata, pesatrice bassa sul becco
  if(S.o.dosa==='netto'){tramoggia(p,g,-5.05,-.25,hp+.35,hp+1.25,.42,.5,.14,.45,.3);inclinata(p,g,[-5.05,hp+.3,hp],[xf-.15,hp+1.0,hp],-.25,.13);pesa(p,g,xf,-.1,hp+.02,.62,.62,.7);p.b(1.1,.1,.5,-3.75,hp+.06,-.25,K.ac);p.c(.12,.42,xf+.45,hp+.25,.4,'#cacfd4','y',.12,20).c(.12,.42,xf+.45,hp+.25,-.5,'#cacfd4','y',.12,20);p.tb([[xf+.2,hp+.6,.3],[xf+.4,hp+.85,.35],[xf+.55,hp+.5,.4]],.03,TUBI,8)}else dosatore(p,g,xf,hp+.02,.95,S.o.dosa);
  tronco(p,[xf-.42,xf+.42,-.4,.4,hp-.13],[xf-.17,xf+.17,-.15,.15,hp-.75],K.ac,.014);motore(p,xf+.55,H+.3,-.1,'y',1.05);p.b(.3,.16,.2,xf+.4,H+.1,-.1,K.sc);p.tb([[xf+.3,hp-.2,.4],[xf+.6,hp-.5,.5],[xf+1.0,hp-.35,.2],[s1-.1,hp-.15,.1]],.035,K.ch,8);
  linea(S,g,p,F,mis,sacco);v.visible=!S.o.aperta;return g};

// ---------- IABA 800 S: ad angolo come nella foto, oppure in linea ----------
altre.iaba800=(S,mis,G,sacco)=>{const F=pianta('iaba800',S),{AN,W,H,h:hp,xf}=F,g=gruppo(),p=new Pz(),v=gruppo(g),{muro,pedana}=pareti(S,g,p,v,F),c=K.in_,x0=AN?-4.4:-6.3,xm=-3.1;
  if(AN){muro('x',W,1,[[xm,-1.9,'a'],[-1.9,-.7,'a'],[-.7,.5,'a']]);muro('z',xm,1,[[W,2.1,'a'],[2.1,3.3,'a']]);muro('x',3.3,1,[[x0,xm,'s']]);muro('z',x0,-1,[[W,1.65,'v'],[1.65,3.3,'o']]);pedana(x0+.05,xm-.05,W-.05,3.25);cassone(S,g,p,F,-8.05,x0,1.7,3.3,1,{H,nome:'IABA-800-S'});marchio(g,(x0+xm)/2,.66,3.315,.8)}
  else{muro('x',W,1,[[x0,-5.2,'s'],[-5.2,-3.95,'a'],[-3.95,-2.5,'a'],[-2.5,-1,'a'],[-1,.5,'a']]);cassone(S,g,p,F,-8.95,x0,-.85,.85,1,{H,nome:'IABA-800-S'});marchio(g,(x0-5.2)/2,.66,W+.015,.7)}
  muro('x',-W,-1,AN?[[x0,-2.8,'a'],[-2.8,-1.2,'a'],[-1.2,.5,'a']]:[[x0,-4.4,'a'],[-4.4,-2.8,'a'],[-2.8,-1.2,'a'],[-1.2,.5,'a']]);muro('z',.5,1,[[-W,W,'u']]);muro('z',x0,-1,[[-W,W,AN?'v':'o']]);pedana(x0+.05,.45,-W+.05,W-.05);
  p.b(.5,.72,.2,-.5,.75,W+.1,c).b(.02,.12,.03,-.32,.75,W+.215,K.ne);bordo(p,-.73,-.27,.41,1.09,W+.204,1);torretta(p,.35,H,-W+.12);quadroGirato(g,-.1,-W-.3,PI,1,1.9,.4);aria(p,-2.95,.5,W+.05);
  const s0=AN?-5.6:-5.3,s1=-1.4,z0=-1.3,z1=1.5;palco(p,s0,s1,z0,z1,hp,{puntone:.75,lato:'z1',varco:AN?[-2.15,-1.5]:[-5.2,-4.55]});scaletta(g,AN?-1.83:-4.87,z1+.12,hp,PI,c);
  if(S.o.dosa==='netto'){pesa(p,g,xf,0,hp+.35,.66,.72,.66);tronco(p,[xf-.33,xf+.33,-.33,.33,hp+.37],[xf-.2,xf+.2,-.2,.2,hp+.05],K.in_);p.b(.75,.3,.55,xf+.3,hp+1.27,0,c);const xt=xf+.75;pesa(p,g,xt,0,hp+.9,.56,.55,.6);for(const a of[-1,1])for(const b of[-1,1])p.b(.06,.95,.06,xt+a*.25,hp+.48,b*.28,c);tramoggia(p,g,xt,0,hp+1.45,hp+2.75,.58,.58,.2,.5,.34);
    tramoggia(p,g,s0+.7,0,hp+.72,hp+1.6,.5,.5,.13,.1,0);inclinata(p,g,[s0+.55,hp+.55,hp],[xf-.18,hp+1.45,hp],0,.12);cassetta(p,xf+.1,hp+1.5,.33,.14,.14,.08)}else dosatore(p,g,xf,hp+.02,1,S.o.dosa);
  tronco(p,[xf-.42,xf+.42,-.4,.4,hp-.13],[xf-.17,xf+.17,-.15,.15,hp-.68],K.ac,.014);motore(p,xf-.5,hp-.5,.1,'x',1.1);for(const s of[-1,1])p.tb([[xf-.3,hp-.25,s*.3],[xf-.7,hp-.3,s*.35],[xf-.65,hp-.65,s*.3],[xf-.2,hp-.75,s*.2]],.03,K.ne,8);
  if(S.o.chiude==='cuce'){const y=1.45;p.b(.95,.025,.22,-1.05,y,W-.16,ACC);for(const x of[-1.4,-1.05,-.7])p.c(.09,.24,x,y+.13,W-.16,FILO,'y',.045,22)}
  linea(S,g,p,F,mis,sacco,{colonne:ACC});v.visible=!S.o.aperta;return g};

// ---------- IABA 600 D: due becchi ----------
altre.iaba600d=(S,mis,G,sacco)=>{const F=pianta('iaba600d',S),{AN,W,H,h:hp,xf,pa}=F,g=gruppo(),p=new Pz(),v=gruppo(g),{muro,pedana}=pareti(S,g,p,v,F),c=K.in_,x0=AN?-5.6:-8.75,xm=-2.95,zf=4.2,xe=xf-pa;
  if(AN){muro('x',W,1,[[xm,-2.35,'p'],[-2.35,-1.0,'a',1],[-1.0,.5,'a']]);muro('z',xm,1,[[W,2.5,'a'],[2.5,zf,'a',1]]);muro('x',zf,1,[[x0,-4.3,'s'],[-4.3,xm,'s',1]]);muro('z',x0,-1,[[W,2.1,'v'],[2.1,zf,'o']],{loghi:false});pedana(x0+.05,xm-.05,W-.05,zf-.05);cassone(S,g,p,F,-9.25,x0,2.15,zf,1,{H,nome:'IABA-600-D',alto:1.05})}
  else{muro('x',W,1,[[x0,-7,'s'],[-7,-5.4,'a',1],[-5.4,-3.85,'a',1],[-3.85,-2.35,'a',1],[-2.35,-.95,'a',1],[-.95,.5,'a']]);cassone(S,g,p,F,-10.85,x0,-.9,.9,1,{H,nome:'IABA-600-D',alto:1.05})}
  muro('x',-W,-1,AN?[[x0,-4.2,'v'],[-4.2,-2.6,'a',1],[-2.6,-1.05,'a',1],[-1.05,.5,'a',1]]:[[x0,-7.1,'a'],[-7.1,-5.5,'a'],[-5.5,-4.1,'a'],[-4.1,-2.6,'a',1],[-2.6,-1.05,'a',1],[-1.05,.5,'a',1]]);muro('z',.5,1,[[-W,W,'u']]);muro('z',x0,-1,[[-W,W,AN?'v':'o']]);pedana(x0+.05,.45,-W+.05,W-.05);
  torretta(p,.35,H,W-.12);pannello(p,g,-.7,1.45,-W-.45,{alto:2.35,zc:-W,ry:PI,l:.5});
  // soppalco grande con la scala a gabbia sul lato dell'uscita
  const s0=AN?-5.75:-6.1,s1=-1.45,z0=-1.25,z1=AN?zf+.18:1.25,d=gruppo(g),q=new Pz();d.rotation.y=PI/2;palco(q,-z1,-z0,s0,s1,hp,{puntone:.95,lato:'z1',varco:[-z1+.15,-z1+.8]});q.m(d);scaletta(g,s1+.12,z1-.47,hp,-PI/2,c);
  for(const x of[xe,xf]){if(S.o.dosa==='netto'){tramoggia(p,g,x,0,hp+.62,hp+1.85,.35,.62,.15,.12,.4);pesa(p,g,x,0,hp+.02,.6,.6,.7);p.c(.05,.05,x+.2,hp+.66,.42,K.gi)}else if(S.o.dosa==='coclea')dosatore(p,g,x,hp+.02,.72,'coclea');else if(x===xf)dosatore(p,g,(xe+xf)/2,hp+.02,.95,'multi');   // una multiteste sola serve i due becchi
    
    tronco(p,[x-.36,x+.36,-.38,.38,hp-.13],[x-.16,x+.16,-.14,.14,hp-.55],K.ac,.014);p.b(.2,.2,.16,x,hp-.35,-.42,K.bl)}
  p.b(.75,1.3,.35,s1-.5,hp+.68,-.85,c).b(.012,1.2,.01,s1-.5,hp+.68,-.67,K.gr);stemma(g,s1-.62,hp+1.0,-.67,.24);motore(p,s1-1.2,hp+.2,-.8,'x',1);aria(p,s1-1.9,hp+.5,-.95);
  for(let i=0;i<4;i++)p.tb([[s1-.3-.05*i,hp-.1,-1.0],[s1-.1,H+.3+.04*i,-1.0],[-.7,H+.1+.03*i,-.8],[-.3,H-.2,-.7]],.014,i%2?TUBI:K.ch,6);
  if(S.o.chiude==='cuce'){p.b(.7,.025,.24,-.2,1.6,W+.12,ACC);for(const x of[-.35,-.05])p.c(.085,.2,x,1.71,W+.12,FILO,'y',.06,22);catena(p,[[.1,1.55,W+.1],[.16,1.2,W+.12],[.08,.9,W+.1],[.02,1.2,W+.1]],.05,.03)}
  linea(S,g,p,F,mis,sacco,{colNastro:'#2458b5',colonne:ACC});v.visible=!S.o.aperta;return g};

// ---------- Universal 1200: cabina bassa e larga, magazzino di fianco, soppalco arancione sul becco ----------
altre.uni1200=(S,mis,G,sacco)=>{const F={...pianta('uni1200',S),pile:[0,.85]},{W,H,h:hp,xf}=F,g=gruppo(),p=new Pz(),v=gruppo(g),{muro,pedana}=pareti(S,g,p,v,F),c=K.in_,x0=-4.1,xm=-1,zf=-4.1;
  // testata a monte: tutta la profondità della macchina; poi fianco del magazzino con tapparella, imbocco e quadro
  muro('z',x0,-1,[[zf,-1.85,'a',1],[-1.85,-.75,'v'],[-.75,1.2,'a']]);muro('x',zf,-1,[[x0,-3.1,'s'],[-3.1,-1.75,'o'],[-1.75,xm,'p']]);muro('z',xm,1,[[zf,-1.85,'p']]);muro('x',-1.85,1,[[-2.1,xm,'p']]);muro('z',-1.8,1,[[-1.85,-W,'v']]);
  muro('x',-W,-1,[[-1.8,-.65,'a'],[-.65,.5,'a']]);muro('x',1.2,1,[[x0,-2.6,'a'],[-2.6,-1.05,'a'],[-1.05,.5,'a']]);muro('z',.5,1,[[-W,1.2,'u']]);pedana(x0+.05,xm-.05,zf+.05,-1.9);pedana(x0+.05,.45,-W+.05,1.15);
  // tetto pieno sul magazzino con pompa del vuoto e soffiante, serbatoio dell'aria e isole di valvole
  p.b(xm-x0,.02,2.3,(x0+xm)/2,H+.01,(zf-1.8)/2,K.ac);motore(p,-3.6,H+.17,zf+.55,'z',1.5,'#b9bec3');p.b(.34,.3,.3,-3.6,H+.17,zf+1.0,K.ne);for(let i=0;i<5;i++)p.b(.36,.012,.32,-3.6,H+.06+i*.055,zf+1.0,K.sc);p.b(.36,.24,.6,-3.75,H+.14,-1.95,K.sc);for(let i=0;i<4;i++)p.c(.05,.01,-3.935,H+.16,-2.17+i*.14,K.ne,'x',.05,14);p.a([-3.75,H+.17,-1.5],[-3.75,H+.17,-1.0],.1,TUBI,20);
  for(let i=0;i<5;i++)p.tb([[-3.6+.05*i,H+.05,-.9],[-3.4+.05*i,H+.16+.02*i,-.5],[-3.5+.05*i,H+.1,.2],[-3.4+.05*i,H+.02,.8]],.012,i%3?TUBI:K.ne,5);
  // cassone delle pile, visto dall'imbocco, con le barriere gialle; quadro sullo spigolo
  p.b(1.25,.72,.03,-2.43,.72,-3.62,c);scritta(g,'UNIVERSAL',-2.43,.98,-3.637,.6,PI);for(const x of[-3.04,-1.82])p.b(.05,.9,.05,x,1.1,zf+.02,K.gi).b(.02,.75,.02,x,1.1,zf-.01,K.ne);p.b(1.25,.03,1.5,-2.43,.6,-2.95,ACC);quadroGirato(g,-1.38,zf+.02,PI,.78,2.1,.42);
  // soppalco: montanti e puntoni grigi, parapetto arancione aperto davanti alla scala
  const s0=-5,s1=-1.2,z0=-1.3,z1=1.85,xs=(s0+s1)/2,zs=(z0+z1)/2,A=K.ar;for(const x of[s0,s1])for(const z of[z0,z1]){const a=x===s0?1:-1,b=z===z0?1:-1;p.b(.13,hp-.03,.13,x,(hp-.03)/2,z,K.ac);piede(p,x,z,.28,K.ac);p.t([x,hp-.95,z],[x+a*.8,hp-.12,z],.09,K.ac).t([x,hp-.95,z],[x,hp-.12,z+b*.8],.09,K.ac)}
  for(const z of[z0,z1])p.b(s1-s0+.13,.14,.1,xs,hp-.07,z,K.ac);for(const x of[s0,s1,xs])p.b(.1,.14,z1-z0,x,hp-.07,zs,K.ac);p.b(s1-s0+.1,.015,z1-z0+.1,xs,hp+.006,zs,K.gr);for(let x=s0+.1;x<s1;x+=.12)p.b(.012,.01,z1-z0,x,hp+.018,zs,K.ac);
  const ring=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.5));for(let i=0;i<=n;i++)p.b(.05,1.1,.05,a[0]+(b[0]-a[0])*i/n,hp+.56,a[1]+(b[1]-a[1])*i/n,A);for(const [y,h] of[[.08,.14],[.55,.045],[1.08,.045]])p.t([a[0],hp+y,a[1]],[b[0],hp+y,b[1]],a[1]===b[1]?h:.04,A,a[1]===b[1]?.04:h)};
  ring([s0,z0],[s1,z0]);ring([s0,z0],[s0,z1]);ring([s1,z0],[s1,z1]);ring([s0,z1],[-2.05,z1]);scaletta(g,-1.65,z1+.12,hp,PI,A);
  // due pesatrici affiancate sotto una tramoggia sola, imbuto grande che le riunisce sul becco
  if(S.o.dosa==='netto'){for(const x of[xf-.42,xf+.42]){pesa(p,g,x,0,hp+.02,.72,.55,.95);tronco(p,[x-.32,x+.32,-.42,.42,hp+1.02],[x-.32,x+.32,-.3,.3,hp+.58],K.in_);stemma(g,x,hp+.82,-.385,.2,PI);motore(p,x,hp+.85,.6,'x',.9)}p.b(1.4,.06,.8,xf,hp+1.05,0,K.gr);tramoggia(p,g,xf,0,hp+1.08,hp+2.4,1,.62,.32,.75,.5)}else dosatore(p,g,xf,hp+.02,1.05,S.o.dosa);
  tronco(p,[xf-.85,xf+.85,-.6,.6,hp-.13],[xf-.3,xf+.3,-.25,.25,H+.62],K.ac,.014);for(const a of[-1,1])for(const b of[-1,1])p.b(.07,.62,.07,xf+a*.42,H+.32,b*.4,c);for(const s of[-1,1])p.b(.92,.07,.07,xf,H+.62,s*.4,c).b(.07,.07,.87,xf+s*.42,H+.62,0,c);tronco(p,[xf-.3,xf+.3,-.25,.25,H+.62],[xf-.15,xf+.15,-.13,.13,H+.1],K.ac,.014);
  linea(S,g,p,{...F,h:H+.24},mis,sacco,{colNastro:'#2458b5',colonne:ACC});v.visible=!S.o.aperta;return g};

// ingombri, punto di vista come nella foto e primo piano su apertura, riempimento e chiusura
const vista={iaba600:[.5,.08],iaba800:[.56,.08,.45,.2],iaba600d:[.8,.06,.45,.2],uni1200:[-2.36,.17]};
for(const k in vista){const ciclo={};R.MIE[k]={posa(S,q){const F=pianta(k,S);return{...q,h:F.alto,box:F.box,esce:[[-.3,.8,0],[.95,.8,0]]}},
  vista(S){const F=pianta(k,S),v=vista[k],l=v[2]&&!F.AN;Object.assign(ciclo,F.AN?k==='uni1200'?{az:-.5,el:.2,d:4.7,loc:[-2.7,1.25,-.1]}:{az:3.35,el:.2,d:4.7,loc:[F.xf+(F.N>1?.3:.75),1.25,.1]}:{az:k==='iaba600'?.12:-.1,el:.12,d:5,loc:[F.xf-.1,1.3,0]});return{az:l?v[2]:v[0],el:l?v[3]:v[1]}},ciclo}}
})();
