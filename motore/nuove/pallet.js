// Pallettizzatori e avvolgipallet rifatti da vicino. Quote dai disegni dei cataloghi: PCA 700 e TWIN p. 27, PRC p. 21, PSM p. 33, SPW p. 9, WRAP 35 p. 15, WRAP 60 p. 21.
// IRB 460: nessun disegno nel catalogo, bracci e basamento sono stimati. I sacchi, i pallet e il film steso li muove scena.js: qui si seguono i suoi tempi.
(function(){
const T=THREE,R=REGOLE,{altre,Pz,M,K,mat,gruppo,lastra,lis,lim,motore,torretta,quadro,piede,bullone,cilindro,catena,avviso,griglia,aria,marchio,stemma,gamba,parapetto,persona,ACC,TUBI,golfare,volantino,cassetta,tra,su_giu}=MODELLI;
const ZN='#b9bec3',ZC='#cacfd4',CR='#dcdfe2',PI=Math.PI,mats={},tinta=c=>mats[c]||=mat(c,{roughness:.42,envMapIntensity:.3});
// piastra sagomata nel piano xy, spessa s, coi bordi smussati; foro = altro contorno
const estr=(g,l,s,c,{z=0,foro}={})=>{const f=new T.Shape(l.map(q=>new T.Vector2(...q)));if(foro)f.holes.push(new T.Path(foro.map(q=>new T.Vector2(...q))));const e=new T.ExtrudeGeometry(f,{depth:s-.016,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2});e.translate(0,0,z-s/2+.008);const m=new T.Mesh(e,tinta(c));m.castShadow=m.receiveShadow=true;g.add(m);return m};
// contorno di due cerchi uniti, dall'origine a l lungo x
const fuso=(l,a,b,n=10)=>{const k=Math.asin((a-b)/l),P=[];for(let i=0;i<=n;i++){const t=PI/2-k+(PI+2*k)*i/n;P.push([Math.cos(t)*a,Math.sin(t)*a])}for(let i=0;i<=n;i++){const t=-PI/2+k+(PI-2*k)*i/n;P.push([l+Math.cos(t)*b,Math.sin(t)*b])}return P};
// piede zincato tondo delle rulliere: disco svasato, vite, dadi
const tondo=(p,x,z,su)=>{p.c(.085,.016,x,.008,z,ZN,'y',.08,18).c(.075,.035,x,.033,z,ZN,'y',.026,18).c(.014,su-.05,x,(su+.05)/2,z,CR,'y',.014,8).c(.027,.02,x,.075,z,'#8f959b','y',.027,6).c(.027,.02,x,su-.02,z,'#8f959b','y',.027,6)};
// rulliera zincata per pallet da x0 a x1: spalle a C con asole e bulloni, rulli, motoriduttore sotto
function pista(p,x0,x1,z,{w=1.25,h=.6,mot=1,piedi=1}={}){
  const l=x1-x0,m=(x0+x1)/2,n=Math.max(1,Math.round(l/.121)-1);
  for(const s of[-1,1]){const a=z+s*(w/2+.03);p.b(l,.26,.012,m,h-.15,a,ZN).b(l,.012,.055,m,h-.016,a+s*.022,ZC).b(l,.012,.055,m,h-.274,a+s*.022,ZC);for(let x=x0+.06;x<x1-.03;x+=.18)p.c(.009,.01,x,h-.05,a+s*.01,'#8f959b','z',.009,6);for(let x=x0+.28;x<x1-.15;x+=.62)p.b(.028,.09,.006,x,h-.15,a+s*.006,K.ne).c(.034,.008,x+.22,h-.17,a+s*.006,K.sc,'z',.034,12)}
  for(let i=0;i<=n;i++)p.c(.038,w,x0+l*(i+.5)/(n+1),h-.038,z,CR,'z',.038,10);
  if(piedi)for(let i=0,k=Math.max(2,Math.round(l/1.3)+1);i<k;i++){const x=x0+.16+(l-.32)*i/(k-1);for(const s of[-1,1]){tondo(p,x,z+s*(w/2-.02),h-.28);p.b(.09,.16,.09,x,h-.32,z+s*(w/2-.02),ZN)}p.b(.06,.06,w-.1,x,h-.3,z,ZN)}
  if(mot){motore(p,m+.12,h-.36,z-.2,'z',.95);p.b(.14,.16,.12,m+.12,h-.34,z+.02,K.sc)}}
// magazzino dei pallet vuoti in linea: montanti svasati, forche che reggono la pila, rulliera fino alla macchina
function magazzino(p,g,S,x,z,fino,c=K.gr){
  const [L,W]=base(S),y=.8,n=8;pista(p,x-L/2-.12,fino,z);
  for(const i of[-1,1])for(const j of[-1,1]){const a=x+i*(L/2-.12),b=z+j*.8;p.b(.11,2.05,.09,a,1.025,b,c);p.t([a,2.03,b],[a,2.36,b+j*.1],.11,c,.09);piede(p,a,b,.28,c)}
  for(const j of[-1,1]){const b=z+j*.8;p.b(L-.3,.32,.02,x,1.5,b+j*.03,K.ar).b(.09,1.6,.07,x,1.12,b+j*.07,K.bl).b(L-.35,.07,.07,x,y+.02,b-j*.09,K.bl);cilindro(p,[x+.13,.5,b+j*.09],[x+.13,1.35,b+j*.09],.03);for(const i of[-.3,.3])p.b(.09,.035,.34,x+i,y+.05,b-j*.26,K.sc);for(const i of[-1,1])for(const k of[-.1,.1])bullone(p,x+i*(L/2-.2),1.5+k,b+j*.042,'z')}
  for(const i of[-1,1])p.b(.07,.07,1.7,x+i*(L/2-.12),.24,z,c);stemma(g,x+.32,1.5,z+.842,.3);pila(p,x,y+.07,z,n,L,W)}
const pila=(p,x,y,z,n,L,W)=>{for(let i=0;i<n;i++){const h=y+i*.146;for(let j=0;j<5;j++)p.b(L,.022,W*.155,x,h+.133,z-W*.42+j*W*.21,K.le);for(const s of[-1,0,1]){for(const k of[-1,0,1])p.b(.14,.1,W*.13,x+k*(L/2-.07),h+.06,z+s*W*.43,'#bd8f58');p.b(L,.02,W*.12,x,h+.01,z+s*W*.43,K.le)}}};
// ingombro del pallet nel verso in cui lo mette il motore
const base=S=>{const C=R.carico(S);return C.gira?[C.Q,C.P]:[C.P,C.Q]};
// tavola a rulli inox del sacco, sopra l'ultimo tratto di nastro
function tavolina(p,x0,x1,y,w,c=K.in_){const m=(x0+x1)/2,l=x1-x0;p.b(l,.008,w,m,y-.005,0,K.sc);for(let x=x0+.045;x<x1-.02;x+=.085)p.c(.024,w-.02,x,y-.02,0,CR,'z',.024,10);for(const s of[-1,1]){p.b(l,.13,.014,m,y-.035,s*(w/2+.012),c).b(l,.012,.05,m,y-.095,s*(w/2-.01),c).a([x0,y+.13,s*(w/2+.03)],[x1,y+.13,s*(w/2+.03)],.012,CR,10);for(const x of[x0+.12,x1-.12])p.b(.02,.2,.012,x,y+.05,s*(w/2+.032),c);for(let x=x0+.1;x<x1;x+=.22)bullone(p,x,y-.03,s*(w/2+.022),'z',.01)}
  for(const x of[x0+.1,x1-.1]){for(const s of[-1,1])gamba(p,x,y-.1,s*(w/2-.03),.055,c);p.b(.045,.045,w-.06,x,.32,0,c)}for(const s of[-1,1])p.b(l-.2,.045,.045,m,.32,s*(w/2-.03),c);motore(p,m,y-.2,-w/2+.08,'z',.8)}
// catena portacavi viva lungo z: il ramo basso resta nella canalina, quello alto segue il carro
function portacavi(g,x,y,z0,z1,r=.09){const k=new Pz(),m=(z0+z1)/2,l=z1-z0;k.b(.14,.012,l,x,y-.03,m,ZC).b(.012,.06,l,x-.07,y-.005,m,ZC);for(let z=z0+.03;z<z1;z+=.055)k.b(.09,.036,.046,x,y,z,K.ne);k.m(g);
  const alto=(q=>{for(let i=0;i<20;i++)q.b(.09,.036,.042,0,0,(i+.5)*.05,K.ne);return q.m(g)})(new Pz()),giro=(q=>{for(let i=0;i<7;i++){const a=(i+.5)/7*PI;q.b(.09,.036,.04,0,r-r*Math.cos(a),r*Math.sin(a),K.ne,PI-a)}return q.m(g)})(new Pz());
  return z=>{const f=m+(z-m)/2,d=z-f;alto.position.set(x,y+2*r,f);alto.scale.z=Math.abs(d)<.01?.01:d;giro.position.set(x,y,f);giro.scale.z=d<0?1:-1}}

// ---------- pinza a pettine delle foto: corpo grigio con lo stemma, alberi con supporti blu, dita curve. Origine sul fondo del sacco ----------
function mani(g,S,C,{n=6,sotto=.15,apre=.55,vuoto=S.o.testa==='ventose',dito='#8d9398'}={}){
  const h=C.alt,l=C.lung,w=C.larg,t=gruppo(g),p=new Pz(),q=w/2+.035;
  p.c(.06,.12,0,h+.5,0,K.sc).c(.115,.035,0,h+.455,0,K.bl,'y',.115,24).c(.09,.03,0,h+.425,0,CR,'y',.09,24);for(let i=0;i<8;i++)bullone(p,Math.cos(i*.785)*.095,h+.476,Math.sin(i*.785)*.095,'y',.009);
  p.b(l*.46,.15,.24,0,h+.335,0,'#a9aeb3').b(l*.5,.016,.28,0,h+.415,0,ACC);for(const s of[-1,1]){stemma(t,0,h+.337,s*.1225,Math.min(.2,l*.36),s>0?0:PI);for(const x of[-1,1])bullone(p,x*l*.205,h+.385,s*.124,'z',.009)}
  cassetta(p,-l*.32,h+.4,0,.12,.09,.12);for(const i of[0,1,2])p.tb([[-l*.3,h+.44,.03*i-.03],[-l*.18,h+.52+.02*i,.05*i-.06],[-.02,h+.55,.08-.06*i],[l*.16,h+.47,.1-.1*i]],.008,[K.ro,K.ne,TUBI][i],6);
  if(vuoto){
    p.b(l*.84,.04,.05,0,h+.23,-w*.27,ACC).b(l*.84,.04,.05,0,h+.23,w*.27,ACC);for(const x of[-l*.36,0,l*.36])p.b(.05,.04,w*.7,x,h+.225,0,ACC);p.b(l*.3,.05,.16,0,h+.26,0,K.bl);
    for(const x of[-l*.34,-l*.115,l*.115,l*.34])for(const z of[-w*.27,w*.27]){p.c(.012,.14,x,h+.15,z,CR,'y',.012,8).c(.02,.05,x,h+.19,z,K.sc);[[.046,.016,.012],[.034,.014,.027],[.042,.014,.041],[.03,.014,.055],[.036,.012,.068]].forEach(([r,a,y])=>p.c(r,a,x,h+y-.004,z,K.ne,'y',r*.86,16));p.tb([[x,h+.1,z+.02],[x+.03,h+.17,z*.8],[x*.6,h+.3,z*.4]],.006,TUBI,5)}
    p.c(.045,.2,l*.33,h+.33,0,K.bl,'y',.045,16).tb([[l*.33,h+.42,0],[l*.3,h+.53,.05],[.1,h+.56,.09],[0,h+.6,.09]],.022,K.ne,8);t.userData.apri=()=>{}}
  else{
    p.b(l*.88,.03,.06,0,h+.265,0,ACC);for(const x of[-l*.41,l*.41])p.b(.03,.075,2*q+.05,x,h+.25,0,ACC);for(const x of[-l*.14,l*.14])p.b(.04,.05,2*q,x,h+.265,0,ACC);
    for(const s of[-1,1]){p.c(.016,l*.92,0,h+.24,s*q,CR,'x',.016,14);for(const x of[-l*.41,l*.41])p.b(.055,.075,.075,x,h+.24,s*q,K.bl).b(.07,.016,.08,x,h+.205,s*q,K.bl);for(const x of[-l*.27,l*.27])cilindro(p,[x,h+.36,s*.03],[x,h+.285,s*(q-.01)],.024)}
    // il pressasacco a molla tiene fermo il sacco mentre la pinza corre
    p.b(l*.5,.014,w*.36,0,h+.018,0,K.sc);for(const x of[-l*.18,l*.18])p.c(.01,.24,x,h+.14,0,CR,'y',.01,8).c(.02,.12,x,h+.1,0,K.ne,'y',.02,10);
    const A=[-1,1].map(s=>{const a=gruppo(t,0,h+.24,s*q),k=new Pz(),Y=-(h+.24),F=[[0,0],[-.05,.03],[-.12,.045],[Y+(sotto?.055:.02),.04],...sotto?[[Y+.012,.015],[Y+.002,-.04],[Y+.004,-sotto]]:[]];
      for(let i=0;i<n;i++){const x=(i-(n-1)/2)*l*.82/(n-1);for(let j=1;j<F.length;j++)k.t([x,F[j-1][0],s*F[j-1][1]],[x,F[j][0],s*F[j][1]],.034,dito,.012);k.b(.05,.05,.05,x,0,0,K.sc)}k.b(l*.84,.03,.016,0,-.13,s*.052,dito);k.m(a);return a});
    t.userData.apri=f=>A.forEach((a,i)=>a.rotation.x=(i?-1:1)*f*apre)}
  p.m(t);return t}
// presa, corsa e posa. pp = momento in cui il motore conta il sacco sul pallet. La pinza si ferma poco sopra, apre e il sacco cade
const giro=(G,C,muovi,alto,pp)=>{const u=G.ini[G.ini.length-1],e=pp/.72,cade=.07;return(p,d,mano,ferma)=>{
  const t=(a,b)=>tra(p,a*e,b*e),va=p<pp,q=(p-pp)/(1-pp),hi=Math.max(u[1]+.15,d.y+cade,Math.min(alto-C.alt,Math.max(u[1],d.y)+.38)),rf=d.lungo?0:PI/2;
  const l=ferma?0:va?t(.1,.54):1-tra(q,.15,.82),su=ferma?0:va?Math.min(t(.04,.2),1):1-tra(q,.7,.97),giu=ferma?0:va?t(.48,.66):1-tra(q,0,.25),ap=ferma?1:va?1-t(0,.04)+t(.675,.72):1;
  let y=u[1]+(hi-u[1])*su;y+=(d.y+cade-y)*giu;const x=u[0]+(d.x-u[0])*l,z=u[2]+(d.z-u[2])*l,lascia=va?lim(p,.68*e,.72*e):0;
  muovi(x,y,z,rf*l,ap);mano.visible=!ferma&&va;mano.position.set(x,y-cade*lascia*lascia+C.alt/2,z);mano.rotation.y=rf*l}};

// ---------- PCA 700 e TWIN: 2150 × 3370 (5600) × 4390 ----------
altre.p700=(S,C,G)=>{
  const g=gruppo(),p=new Pz(),R0=R.rulli(S),tw=S.o.twin,a=R0?.45:0,H=3.13+a,TOP=4.39+a,X=.92,z1=G.box[3]-.17,z0=tw?-z1:-.645,zm=(z0+z1)/2,c='#c3c9cf',y=G.ini[0][1],P=G.pal[0][1],BX=-X;
  for(const x of[-X,X]){const sx=Math.sign(x);for(const z of[z0,z1]){const s=z===z0?1:-1;p.b(.15,H-.95,.15,x,(H-.95)/2,z,c).b(.165,.95,.165,x,H-.475,z,c);piede(p,x,z,.31,c);p.b(.19,.014,.19,x,H-.96,z,c).b(.19,.014,.19,x,H-.944,z,c);
      // fazzoletto pieno sotto la trave, piastre di giunzione coi bulloni in vista
      p.l3([x,H-.24,z+s*.07],[x,H-.82,z+s*.07],[x,H-.24,z+s*.62],.15,c);for(const f of[-1,1]){p.b(.012,.42,.13,x+f*.083,H-1.02,z,c);for(let i=0;i<4;i++)for(const j of[-.035,.035])bullone(p,x+f*.092,H-1.18+i*.1,z+j,'x',.01);for(let i=0;i<4;i++)for(let j=0;j<2;j++)bullone(p,x+f*.084,H-.08-j*.09,z+s*(.05+i*.15),'x',.01)}}
    p.b(.15,.24,z1-z0+.15,x,H-.12,zm,c).b(.05,.035,z1-z0,x,H+.018,zm,CR).b(.018,.03,z1-z0,x-sx*.05,H+.015,zm,K.sc)}
  for(const z of[z0,z1]){p.b(2*X,.2,.13,0,H-.1,z,c).b(2*X-.1,.07,.07,0,H-.84,z,c).b(.06,.62,.06,0,H-.51,z,c);for(const s of[-1,1])p.t([s*(X-.07),H-.24,z],[s*.04,H-.8,z],.06,c)}p.b(2*X,.09,.07,0,.34,z1,c);
  // cavi arancioni sotto la trave e giù per la gamba dietro
  for(const i of[0,1])p.tb([[BX-.1-.02*i,H-.07,z1-.3],[BX-.1-.02*i,H-.07,zm],[BX-.1-.02*i,H-.08,z0+.02],[BX-.1-.02*i,H-.3,z0-.02],[BX-.1-.02*i,H*.45,z0-.02],[BX-.09-.02*i,.12,z0]],.011,K.ar);for(let i=1;i<5;i++)p.b(.012,.03,.07,BX-.082,H*i/5.5,z0,K.sc);
  marchio(g,0,H-.1,z1+.0675,.4);marchio(g,-X-.0775,H-.12,z1-.55,.4,-PI/2);avviso(p,X,1.5,z1+.077,.1);torretta(p,X,H+.03,z0);tw?quadro(p,g,.83,-.62,.6,1.8,.3):quadro(p,g,-.1,-.86,.7,1.8,.3);
  // ingresso: nastro del motore, pressa, tavola a rulli inox 1110 × 870 con la battuta
  const xs=G.ini[1][0]+C.lung/2+.03,w=Math.max(.62,C.larg+.16);tavolina(p,-.66,.46,y,w);p.b(.022,.17,w*.8,xs,y+.085,0,'#8c4a35').b(.05,.03,w*.5,xs+.03,y+.03,0,K.in_);for(const s of[-1,1])cilindro(p,[xs+.2,y+.09,s*.12],[xs+.015,y+.09,s*.12],.02);p.b(.03,.12,w*.6,xs+.2,y+.06,0,K.in_);
  {const x=-.93,q=w/2+.06,al=y+C.alt+.5;for(const s of[-1,1]){p.b(.3,al-y+.12,.014,x,(al+y-.12)/2,s*q,K.in_);p.b(.012,al-y+.1,.05,x-.15,(al+y-.1)/2,s*(q-.02),K.in_).b(.012,al-y+.1,.05,x+.15,(al+y-.1)/2,s*(q-.02),K.in_);for(const i of[-.1,.1])gamba(p,x+i,y-.12,s*(q-.02),.05,K.in_);for(const k of[.08,.3])bullone(p,x,y+k,s*(q+.008),'z');cilindro(p,[x,al-.03,s*(q-.1)],[x,y+C.alt+.1,s*(q-.1)],.022,.55)}p.b(.32,.014,2*q,x,al,0,K.in_).b(.014,.2,2*q,x-.155,al-.1,0,K.in_);
    p.c(.07,2*q-.16,x,y+C.alt+.055,0,K.bl,'z',.07,24).c(.02,2*q-.04,x,y+C.alt+.055,0,CR,'z').a([x,al,0],[x,al+.09,0],.014,K.sc);volantino(p,x,al+.1,0,.08,'z');stemma(g,x-.163,al-.1,0,.19,-PI/2);stemma(g,x,al-.17,q+.008,.17)}
  if(!R0)for(const q of G.pal){const f=Math.sign(q[1]);p.b(1.1,.05,.09,0,.025,q[1]-f*.55,ZN);for(const x of[-.5,.5])p.b(.12,.11,.14,x,.055,q[1]-f*.6,ZN)}
  if(R0&&S.o.mag)magazzino(p,g,S,-2.65,P,-.78,c);p.m(g);
  // carro sulle travi lunghe: ponte blu con la fila di fissaggi, due motori, catene
  const po=gruppo(g,0,H,0),k=new Pz();k.b(2*X+.24,.26,.16,0,.19,-.2,K.bl).b(2*X+.24,.03,.05,0,.335,-.16,CR).b(.03,.05,.03,0,.19,-.11,CR);for(const h of[.1,.28])k.b(2*X,.028,.02,0,h,-.112,CR);for(let i=-6;i<7;i++){k.c(.016,.012,i*.14,.19,-.116,CR,'z',.016,10);k.c(.016,.012,i*.14,.19,-.284,CR,'z',.016,10)}
  for(const x of[-X,X]){k.b(.2,.09,.56,x,.08,-.08,K.sc).b(.012,.2,.5,x+Math.sign(x)*.1,.06,-.08,K.bl);for(const z of[-.28,.12])k.c(.045,.05,x,.045,z,K.gr,'x')}k.a([-X,.12,-.33],[X,.12,-.33],.016,CR);motore(k,X+.02,.28,-.36,'x',.95);k.b(.2,.2,.14,X-.16,.2,-.34,K.bl);k.b(2*X,.012,.12,0,.345,-.24,ZC);for(let x=-X;x<X*.1;x+=.055)k.b(.046,.034,.08,x,.372,-.24,K.ne);k.b(.1,.16,.16,-X-.1,.13,-.02,K.sc);k.m(po);marchio(po,.5,.19,-.1085,.32);
  const segue=portacavi(g,-X-.2,H-.02,z0+.05,z1-.05),ca=gruppo(po),j=new Pz(),A0=-.24,A1=TOP-H;
  j.b(.32,.42,.025,0,.19,-.09,ACC).b(.34,.3,.02,0,.2,.115,ACC);for(const s of[-1,1])j.b(.02,.4,.2,s*.15,.19,.01,ACC).b(.018,A1-A0,.15,s*.094,(A0+A1)/2,0,ZC).b(.012,A1-A0-.1,.03,s*.107,(A0+A1)/2,.03,CR);j.b(.19,A1-A0,.014,0,(A0+A1)/2,-.076,ZC).b(.22,.02,.18,0,A1,0,K.sc);for(let i=0;i<6;i++)for(const s of[-1,1])bullone(j,s*.13,.05+i*.05,.128,'z',.008);
  motore(j,.3,.3,.02,'x',.9,K.bl);motore(j,-.05,.52,-.2,'x',.7,K.sc);j.b(.12,.14,.14,.2,.3,.02,K.sc);cassetta(j,-.24,.3,.06,.12,.16,.08);aria(j,-.42,.03,.13);catena(j,[[-.14,.36,-.12],[-.14,.8,-.12],[-.14,A1-.05,-.12],[-.1,A1+.1,-.12],[-.05,A1-.05,-.12]],.06,.035);j.tb([[.13,A1-.1,.05],[.14,.7,.06],[.2,.36,.06]],.012,K.ne);j.m(ca);
  const colonna=(l,s)=>{const q=new Pz();q.b(s,l,s,0,l/2,0,'#c4262e').b(.03,l-.04,.012,0,l/2,s/2+.005,CR);for(const i of[-1,1])q.b(.012,l-.04,.03,i*(s/2+.005),l/2,0,CR);return q.b(s+.03,.02,s+.03,0,.01,0,K.sc).m(g)},B=colonna(1.6,.13),D=colonna(1.5,.095),mano=mani(g,S,C),su=C.alt+.56,basso=.85+a,alt=2.85+a;
  g.userData={tipo:'presa',magX:-2.65,ciclo:giro(G,C,(x,y,z,r,ap)=>{po.position.z=z;ca.position.x=x;segue(z);mano.position.set(x,y,z);mano.rotation.y=r;mano.userData.apri(ap);const b=y+su;D.position.set(x,b,z);B.position.set(x,basso+1.25+(TOP-1.6-basso-1.25)*lim(b,basso,alt),z)},2.33+a,.6)};return g};

// ---------- robot a quattro assi tipo IRB 460: doppio parallelogramma, polso sempre dritto ----------
altre.irb=(S,C,G)=>{
  const g=gruppo(),p=new Pz(),R0=R.rulli(S),hp=R0?1.12:.84,bx=.78,bz=.32,y0=hp+.74,of=.26,a1=.945,a2=1.025,pw=.22,b='#eceff1',P=G.pal[0][1],y=G.ini[0][1];
  // basamento saldato, imbullonato a terra
  for(const i of[-1,1])for(const j of[-1,1]){p.b(.11,hp-.04,.11,bx+i*.31,hp/2,bz+j*.31,'#8b9096');p.b(.2,.02,.2,bx+i*.33,.01,bz+j*.33,'#8b9096');for(const k of[-1,1])bullone(p,bx+i*.33+k*.07,.026,bz+j*.33-k*.07)}for(const s of[-1,1])for(const h of[.2,hp-.12])p.b(.52,.09,.07,bx,h,bz+s*.31,'#8b9096').b(.07,.09,.52,bx+s*.31,h,bz,'#8b9096');for(const s of[-1,1])p.t([bx-.27,.25,bz+s*.31],[bx+.27,hp-.17,bz+s*.31],.06,'#8b9096').t([bx+s*.31,.25,bz-.27],[bx+s*.31,hp-.17,bz+.27],.06,'#8b9096');p.b(.76,.03,.76,bx,hp-.015,bz,'#8b9096');
  p.c(.27,.1,bx,hp+.05,bz,K.sc,'y',.26,32).b(.2,.12,.26,bx+.3,hp+.08,bz,K.sc);for(let i=0;i<10;i++)bullone(p,bx+Math.cos(i*.628)*.3,hp+.006,bz+Math.sin(i*.628)*.3,'y',.015);p.tb([[bx+.4,hp+.08,bz-.05],[bx+.52,hp-.1,bz-.1],[bx+.44,.4,bz-.2],[bx+.5,.06,bz-.5],[1.15,.05,-.8]],.025,K.ne,8);
  // ingresso: tavola a rulli con le sponde e la battuta
  const xs=G.ini[1][0]+C.lung/2+.03,w=Math.max(.62,C.larg+.16);tavolina(p,-1.6,G.ini[1][0]+.48,y,w);p.b(.02,.16,w*.8,xs,y+.08,0,K.sc);for(const s of[-1,1])cilindro(p,[xs+.18,y+.08,s*.12],[xs+.01,y+.08,s*.12],.02);p.b(.03,.11,w*.6,xs+.18,y+.055,0,K.in_);
  quadro(p,g,1.25,-1.02,.75,1.8,.36);if(R.magazzino(S))magazzino(p,g,S,-2.75,P,-.78,'#a3a9ae');
  // console su colonnina, come a destra nella foto
  p.b(.09,1,.09,1.45,.5,P+.84,K.bi).b(.46,.3,.09,1.42,1.12,P+.87,K.bi,-.7).b(.19,.12,.01,1.35,1.165,P+.918,'#7fc4ee',-.7).b(.34,.02,.26,1.45,.01,P+.84,K.bi);for(let i=0;i<4;i++)p.c(.012,.016,1.33+i*.05,1.045,P+.97,[K.ve,K.bl,K.gi,K.ne][i]);p.c(.026,.03,1.58,1.12,P+.92,K.ro);p.m(g);
  const tr=gruppo(g,bx,0,bz),t=new Pz();t.c(.26,.14,0,hp+.17,0,b,'y',.27,32).c(.275,.02,0,hp+.245,0,K.sc,'y',.275,32);
  estr(tr,[[-.3,hp+.25],[.27,hp+.25],[.33,hp+.42],[of+.17,y0-.06],[of+.13,y0+.12],[of,y0+.17],[of-.14,y0+.11],[-.05,y0-.1],[-.28,y0-.16],[-.34,hp+.4]],.24,b);
  for(const s of[-1,1]){t.c(.175,.07,of,y0,s*.155,b,'z',.175,30).c(.13,.03,of,y0,s*.205,'#d3d8dc','z',.13,30);for(let i=0;i<8;i++)bullone(t,of+Math.cos(i*.785)*.15,y0+Math.sin(i*.785)*.15,s*.195,'z',.01);t.c(.1,.24,of,y0,s*.33,'#d3d8dc','z',.1,24).c(.104,.02,of,y0,s*.3,K.sc,'z',.104,24).c(.085,.04,of,y0,s*.465,K.sc,'z',.085,24).b(.09,.06,.1,of,y0+.11,s*.34,'#d3d8dc')}motore(t,-.18,hp+.62,0,'y',1.15,'#d3d8dc');t.m(tr);
  // bielle del parallelogramma: sempre parallele ai bracci, lunghezza fissa
  const biella=(l,r=.018)=>new Pz().a([0,0,0],[l,0,0],r,'#d3d8dc',10).c(.036,.05,0,0,0,b,'z',.036,16).c(.036,.05,l,0,0,b,'z',.036,16).m(tr);
  const q1=gruppo(tr,of,y0,0),k1=new Pz();estr(q1,fuso(a1,.17,.125),.13,b,{foro:fuso(a1-.42,.07,.055).map(([x,y])=>[x+.24,y])});for(const s of[-1,1]){k1.c(.12,.03,a1,0,s*.08,b,'z',.12,26).c(.06,.02,a1,0,s*.1,K.sc,'z',.06,20);for(let i=0;i<8;i++)bullone(k1,a1+Math.cos(i*.785)*.09,Math.sin(i*.785)*.09,s*.1,'z',.009)}k1.tb([[.05,.16,.1],[.3,.2,.11],[.62,.17,.11],[a1,.14,.11]],.026,TUBI,8);for(const x of[.3,.62])k1.b(.05,.07,.07,x,.18,.1,K.sc);k1.m(q1);
  const q2=gruppo(tr),k2=new Pz(),AR=[[-.33,-.07],[-.36,.02],[-.3,.09],[-.02,.155],[.18,.17],[.55,.15],[.86,.1],[a2+.05,.065],[a2+.085,0],[a2+.05,-.065],[.82,-.03],[.5,.0],[.2,-.07],[.02,-.15],[-.12,-.13]];estr(q2,AR,.13,b);for(const s of[-1,1])k2.c(.14,.05,0,0,s*.085,b,'z',.14,28).c(.08,.05,a2,0,s*.075,b,'z',.08,22).c(.045,.02,a2,0,s*.105,K.sc,'z',.045,18);k2.c(.05,.17,-.31,0,0,K.sc,'z',.05,18);
  k2.tb([[-.1,.16,.05],[.15,.24,.06],[.5,.23,.06],[.85,.19,.06],[a2,.2,.05],[a2+.13,.14,.05]],.026,TUBI,8).tb([[-.1,.16,-.02],[.15,.22,-.01],[.5,.215,0],[.85,.17,0],[a2,.17,0],[a2+.12,.11,0]],.018,K.ne,8);for(const x of[.15,.5,.85])k2.b(.045,.1,.12,x,.185,.03,K.sc);k2.m(q2);
  // triangolo del gomito: tiene l'angolo e lo passa alla biella alta del polso
  const tri=gruppo(tr);estr(tri,[[-.23,.05],[-.21,.13],[.03,.27],[.09,.24],[.1,-.04],[.02,-.08],[-.08,-.05]],.02,b,{z:-.13});const r1=biella(a1),r2=biella(a2),r3=biella(a1,.022),man=gruppo(tr);new Pz().b(.05,.05,.3,0,0,0,K.sc).m(man);
  const po=gruppo(tr),k3=new Pz();estr(po,[[-.06,-.05],[-.05,.06],[.02,.24],[.08,.25],[.14,.13],[pw+.08,.08],[pw+.09,-.07],[pw-.08,-.08],[.06,-.08]],.12,b);k3.c(.085,.1,pw,.06,0,'#d3d8dc','y',.085,24).c(.07,.12,pw,.17,0,'#d3d8dc','y',.07,22).c(.075,.03,pw,.235,0,K.sc,'y',.075,22).c(.075,.06,pw,-.1,0,K.sc,'y',.075,24).tb([[.12,.14,.05],[.3,.24,.12],[.42,.06,.16],[.36,-.16,.13],[pw+.05,-.26,.1]],.026,TUBI,8).tb([[.12,.11,0],[.34,.18,.05],[.4,.0,.08],[.34,-.14,.06],[pw+.04,-.24,.05]],.016,K.ne,8).tb([[.12,.12,-.03],[.3,.27,-.1],[.44,.08,-.14],[.36,-.14,-.13],[pw+.05,-.25,-.1]],.018,TUBI,8);k3.m(po);
  const mano=mani(g,S,C),su=C.alt+.56,o1=[-.22,.09],o2=[.05,.24];
  g.userData={tipo:'presa',magX:-2.75,ciclo:giro(G,C,(x,yy,z,r,ap)=>{const dx=x-bx,dz=z-bz,o=Math.hypot(dx,dz)-of-pw,h=yy+su+.13-y0,d=Math.min(a1+a2-.005,Math.hypot(o,h)),A=Math.atan2(h,o)+Math.acos(lim((a1*a1+d*d-a2*a2)/(2*a1*d),-1,1)*2-1),ex=of+a1*Math.cos(A),ey=y0+a1*Math.sin(A),B=Math.atan2(y0+h-ey,of+o-ex);
    tr.rotation.y=Math.atan2(-dz,dx);q1.rotation.z=A;q2.position.set(ex,ey,0);q2.rotation.z=B;tri.position.set(ex,ey,0);po.position.set(of+o,y0+h,0);
    r1.position.set(of+o1[0],y0+o1[1],-.13);r1.rotation.z=A;r2.position.set(ex+o2[0],ey+o2[1],-.1);r2.rotation.z=B;const mx=-.31*Math.cos(B),my=-.31*Math.sin(B);r3.position.set(of+mx,y0+my,.13);r3.rotation.z=A;man.position.set(of+mx,y0+my,.0);
    mano.position.set(x,yy,z);mano.rotation.y=r;mano.userData.apri(ap)},9,.72)};return g};

// ---------- pezzi dei due pallettizzatori a strati ----------
const presaL=()=>{const L=window.SCENA?.dentro?.L;return L?.presa&&L.C?[L.presa,L]:null};
// testa che prende il sacco all'ingresso, lo gira e lo accompagna al suo posto nello strato. Lascia, si alza e torna mentre il sacco finisce la corsa sui rulli
function giratore(g,S,C,x0,y,zr,{alto=1.1,xa=x0-.35,xb=.75,col=K.bl}={}){
  const p=new Pz(),q=y+alto;for(const s of[-1,1])p.b(xb-xa,.1,.07,(xa+xb)/2,q,s*zr,col).b(xb-xa,.022,.022,(xa+xb)/2,q+.06,s*zr,CR);p.m(g);
  const po=gruppo(g,0,q+.12,0),k=new Pz();for(const x of[-.1,.1])k.b(.06,.09,2*zr+.16,x,.02,0,ACC);for(const s of[-1,1])k.b(.3,.05,.12,0,-.04,s*zr,K.sc);k.b(.012,.05,2*zr,.14,.02,0,CR);motore(k,0,.09,-zr-.02,'z',.7);k.m(po);
  const ca=gruppo(po),j=new Pz();j.b(.3,.05,.26,0,.09,0,K.bl).b(.2,.3,.02,0,.2,-.11,ACC).c(.05,.12,0,.17,0,K.sc);motore(j,0,.34,0,'y',.75);for(const s of[-1,1])cilindro(j,[s*.12,.5,.08],[s*.12,-.05,.08],.024,.9);aria(j,-.3,.12,.16);j.m(ca);
  const mano=mani(g,S,C,{n:8,sotto:0,apre:.09,vuoto:0,dito:ACC}),as=new Pz().c(.032,alto-.1,0,(alto-.1)/2,0,CR,'y',.032,16).m(g),su=C.alt+.56;
  return()=>{const P=presaL();let t=1,x=x0,z=0,r=0;if(P){t=Math.min(1,P[0].t/P[1].tp);const C=P[1].C,o=C.posto(C.di(P[1].kF)+P[0].j),T=.78,a=lis(Math.min(t,T)),b=1-tra(t,.84,.97),f=t<T?a:lis(T)*b;x=x0+(o.x-x0)*f;z=o.z*f;r=(o.lungo?0:PI/2)*Math.min(1,f*2.2)}
    const h=(alto-su-.1)*su_giu(t,.79,.86,.95,1),ap=P?Math.max(1-lim(t,0,.05),tra(t,.76,.79)):1;po.position.x=x;ca.position.z=z;mano.position.set(x,y+h,z);mano.rotation.y=r;mano.userData.apri(ap);as.position.set(x,y+h+su,z)}}
// tavola di formazione: rulli alternati a piatti d'alluminio, come nelle foto di dettaglio
const tavola=(p,x0,x1,z0,z1,y,c)=>{const l=x1-x0,w=z1-z0,m=(x0+x1)/2,n=(z0+z1)/2;p.b(l,.02,w,m,y-.055,n,K.sc);for(let x=x0+.05,i=0;x<x1-.02;x+=.075,i++)i%2?p.b(.05,.02,w-.06,x,y-.012,n,ACC):p.c(.024,w-.06,x,y-.026,n,CR,'z',.024,10);for(const z of[z0,z1])p.b(l,.14,.03,m,y-.075,z,c);for(const x of[x0,x1])p.b(.03,.14,w,x,y-.075,n,c)};
// barra che spinge lo strato: faccia piatta, guide tonde, si alza per tornare indietro
const spintore=(g,l,h,c=K.ro)=>{const k=new Pz();k.b(l,h,.03,0,h/2+.012,-.015,ACC).b(l,.05,.05,0,h+.02,-.045,c);for(const x of[-l*.36,l*.36])k.b(.06,.06,.5,x,h+.03,-.27,c).b(.1,.12,.1,x,h+.04,-.5,K.sc);cilindro(k,[0,h+.05,-.55],[0,h+.05,-.06],.03);for(let i=-3;i<4;i++)bullone(k,i*l*.14,h*.5,.003,'z',.01);return k.m(g)};

// ---------- PRC 1000: sei colonne, 11700 × 4400 × 4450 ----------
altre.prc=(S,C,G)=>{
  const g=gruppo(),p=new Pz(),H=3.72,X=1,y=G.ini[1][1],P=G.pal[0][1],zs=[-.68,.72,2.44],c=K.bi,[LX,LZ]=base(S),ex=Math.max(.6,LX/2),ez=Math.max(.4,LZ/2),R0=R.rulli(S),zt=y-.08;
  for(const x of[-X,X])for(const z of zs){const sx=Math.sign(x);p.b(.26,H,.26,x,H/2,z,c);piede(p,x,z,.46,c);for(let h=.4;h<H-.3;h+=.32)p.c(.016,.006,x,h,z+.1315,K.sc,'z',.016,10).c(.016,.006,x+sx*.1315,h,z,K.sc,'x',.016,10);p.b(.3,.02,.3,x,1.87,z,c).b(.3,.02,.3,x,1.892,z,c);for(const h of[1.8,1.96])for(const i of[-.08,.08])bullone(p,x+i,h,z+.134,'z',.012);if(z>0)p.b(.05,H-.7,.03,x-sx*.09,H/2+.15,z+(z>2?-.142:.142),CR)}
  for(const z of zs)p.b(2*X+.26,.28,.2,0,H+.02,z,c);for(const x of[-X,X])p.b(.2,.28,zs[2]-zs[0],x,H+.02,(zs[0]+zs[2])/2,c).b(.12,.14,zs[1]-zs[0],x,y-.33,.02,c);p.b(2*X,.12,.1,0,1.55,zs[2],c).b(2*X,.12,.1,0,1.87,zs[0],c);
  marchio(g,-.42,H+.02,zs[2]+.103,.62);stemma(g,X+.133,H-.55,zs[2],.18,PI/2);for(const x of[-X,X])avviso(p,x,1.55,zs[2]+.134,.11);torretta(p,X,H+.16,zs[2]);
  // tetto: albero con le ruote delle catene, motoriduttore grande davanti, uno per la traslazione
  p.a([-X-.1,H+.3,zs[2]-.02],[X+.1,H+.3,zs[2]-.02],.03,CR,14);motore(p,.32,H+.32,zs[2]+.02,'x',1.9);p.b(.26,.3,.28,-.12,H+.31,zs[2]-.02,K.bl);for(const x of[-X,X])for(const z of[zs[1],zs[2]]){const o=z===zs[1]?.02:-.02;p.c(.13,.05,x,H+.3,z+o,K.sc,'x',.13,22).c(.05,.09,x,H+.3,z+o,ACC,'x').b(.14,.2,.03,x,H+.24,z+o-.07,c).b(.14,.2,.03,x,H+.24,z+o+.07,c)}p.a([-X-.1,H+.3,zs[1]+.02],[X+.1,H+.3,zs[1]+.02],.03,CR,14);for(const x of[-X,X])catena(p,[[x+.0,H+.43,zs[1]+.02],[x,H+.43,1.4],[x,H+.43,zs[2]-.02]],.03,.02,K.sc);
  p.b(.16,.12,zs[2]-zs[0],.1,H+.22,(zs[0]+zs[2])/2-.1,c);motore(p,.1,H+.42,-.1,'x',1.15);p.b(2*X,.012,.13,0,H+.17,zs[0]-.02,ZC);catena(p,[[-X+.1,H+.2,zs[0]-.02],[0,H+.2,zs[0]-.02],[X-.4,H+.2,zs[0]-.02]],.1,.045);catena(p,[[X+.17,.9,zs[1]],[X+.17,2.5,zs[1]],[X+.17,3.05,zs[1]],[X+.17,3.2,zs[1]+.1],[X+.17,3.05,zs[1]+.2],[X+.17,2.1,zs[1]+.2]],.07,.04);aria(p,-X+.22,1.62,zs[2]+.06);
  // soffietti neri sotto il piano e pannelli blu a rete alla quota dello strato
  for(const x of[-X,X]){const sx=Math.sign(x);for(let i=0;i<9;i++)p.b(.045+.03*(i%2),.045,zs[2]-zs[1]-.3,x,y-.4-i*.046,(zs[1]+zs[2])/2,K.ne);for(const h of[y+.08,y+.64])p.b(.04,.05,zs[2]-zs[1]-.26,x+sx*.1,h,(zs[1]+zs[2])/2,K.bl);for(let i=0;i<5;i++)p.b(.03,.56,.03,x+sx*.1,y+.36,zs[1]+.17+i*(zs[2]-zs[1]-.34)/4,K.bl);for(let i=1;i<8;i++)p.b(.006,.006,zs[2]-zs[1]-.3,x+sx*.1,y+.08+i*.07,(zs[1]+zs[2])/2,ACC);for(let z=zs[1]+.2;z<zs[2]-.16;z+=.075)p.b(.006,.54,.006,x+sx*.1,y+.36,z,ACC)}
  for(let i=0;i<9;i++)p.b(2*X-.3,.045,.045+.03*(i%2),0,y-.4-i*.046,zs[2]-.02,K.ne);for(const h of[y+.02,y+.62])p.b(2*X-.26,.05,.04,0,h,zs[2]+.03,K.bl);for(let x=-X+.2;x<X-.15;x+=.075)p.b(.006,.58,.006,x,y+.32,zs[2]+.03,ACC);for(let i=1;i<8;i++)p.b(2*X-.3,.006,.006,0,y+.02+i*.075,zs[2]+.03,ACC);
  // tavola di formazione, sponde, ingresso
  tavola(p,-.86,.86,-.56,Math.min(.62,P-ez-.12),y,c);for(const s of[-1,1])p.b(.02,.18,1.1,s*.85,y+.1,.02,ZC).b(.03,.05,1.1,s*.87,y+.2,.02,K.bl);p.b(.02,.16,.5,.835,y+.09,0,K.ro);
  for(const s of[-1,1])p.b(1.1,.12,.03,-1.5,y-.04,s*.36,c);for(const x of[-1.95,-1.35])p.b(.09,y-.12,.09,x,(y-.12)/2,-.33,c).b(.09,y-.12,.09,x,(y-.12)/2,.33,c).b(.07,.07,.6,x,.4,0,c);for(const s of[-1,1])for(let x=G.ini[0][0]+.6;x<-2.2;x+=1.3){const h=G.ini[0][1]+(y-G.ini[0][1])*(x-G.ini[0][0])/(G.ini[1][0]-G.ini[0][0]);p.b(.05,.2,.03,x,h+.08,s*.33,K.in_)}
  // passerella in lamiera mandorlata e scala, dal lato opposto al pallet
  {const u=y-.52,a=-1.1,b=2.05,z=-1.62,w=-.86;p.b(b-a,.03,w-z,(a+b)/2,u,(z+w)/2,ZC).b(.85,.03,1.25,b-.42,u,-.24,ZC);for(let x=a+.08;x<b;x+=.09)for(let q=z+.08;q<w;q+=.14)p.b(.05,.004,.01,x,u+.017,q+(Math.round(x/.09)%2)*.07,'#8f959b',0,.7);for(const q of[z,w])p.b(b-a,.1,.05,(a+b)/2,u-.06,q,c);for(const x of[a+.05,.5,b-.05])for(const q of[z+.03,w-.03]){p.b(.08,u-.1,.08,x,(u-.1)/2,q,c);piede(p,x,q,.2,c)}
    p.b(.08,u-.1,.08,b-.05,(u-.1)/2,.34,c);const r=(A,B)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(l/.9));for(let i=0;i<=n;i++){const x=A[0]+(B[0]-A[0])*i/n,q=A[1]+(B[1]-A[1])*i/n;p.b(.04,1.08,.04,x,u+.55,q,K.in_)}for(const h of[.55,1.08])p.a([A[0],u+h,A[1]],[B[0],u+h,B[1]],.02,K.in_);p.t([A[0],u+.08,A[1]],[B[0],u+.08,B[1]],.012,K.in_,.12)};r([a,z],[b,z]);r([a,z],[a,w]);r([b,w],[b,.38]);r([b,.38],[1.25,.38]);
    const n=10,x1=4.75;for(let i=1;i<n;i++)p.b(.25,.03,w-z-.08,b+(x1-b)*i/n,u*(1-i/n),(z+w)/2,ZC).b(.02,.05,w-z-.08,b+(x1-b)*i/n+.12,u*(1-i/n)-.02,(z+w)/2,ZN);for(const q of[z+.02,w-.02]){p.t([b,u-.04,q],[x1,.04,q],.18,c,.03);p.t([b,u+1.08,q],[x1-.1,1.12,q],.04,K.in_).t([b,u+.55,q],[x1-.1,.6,q],.03,K.in_);for(const f of[.02,.34,.66,.96])p.b(.04,1.06,.04,b+(x1-b)*f,u*(1-f)+.55,q,K.in_)}}
  quadro(p,g,-2.6,-1.3,1.1,2,.42);if(R.magazzino(S))magazzino(p,g,S,-3.3,P,-.78,c);
  if(!R0)for(const s of[-1,1])p.b(1.2,.05,.08,0,.025,P+s*(ez+.12),ZN);p.m(g);
  // lamiere che si aprono sotto lo strato, su guide lineari
  const zl=P-.02,wl=Math.min(1.3,zs[2]-zs[1]-.36),lame=[-1,1].map(s=>{const k=new Pz(),l=ex+.08;k.b(l,.014,wl,0,-.007,0,CR).b(.05,.06,wl,s*(l/2-.03),-.04,0,K.bl);for(const z of[-wl/2+.03,wl/2-.03])k.b(l,.03,.03,0,-.03,z,ACC);cilindro(k,[s*(l/2-.05),-.045,.2],[s*(l/2+.3),-.045,.2],.022);return k.m(g)}),lb=(ex+.08)/2;
  // culla che solleva il pallet: quattro bracci fra i rulli, appesi alle catene
  const culla=gruppo(g),k=new Pz(),zc=ez+.13;for(const s of[-1,1]){k.b(2*X-.3,.12,.08,0,-.0,s*zc,K.bl);for(const x of[-X+.2,X-.2])k.b(.1,.34,.1,x,.12,s*zc,K.bl).b(.06,.1,.12,x,.24,s*zc+s*.04,K.sc)}for(const x of[-.42,-.18,.18,.42])k.b(.045,.05,2*zc,x,-.028,0,K.bl);k.m(culla);
  const funi=[-1,1].flatMap(i=>[-1,1].map(s=>{const o=new Pz().b(.022,1,.012,0,-.5,0,K.sc).m(g);o.position.set(i*(X-.2),H+.2,P+s*(zc+.05));return o}));
  // piastra che assesta lo strato dopo la posa
  const pressa=gruppo(g),q=new Pz();q.b(2*ex-.06,.03,Math.min(wl-.06,2*ez),0,.015,0,ACC).b(1.1,.06,.1,0,.06,0,K.bl).b(.1,.06,.7,-.35,.06,0,K.bl).b(.1,.06,.7,.35,.06,0,K.bl);for(const x of[-.35,.35])q.c(.022,1.1,x,.62,.15,CR,'y',.022,12);cilindro(q,[0,.95,0],[0,.08,0],.045,.6);q.m(pressa);
  const spinge=spintore(g,1.62,Math.max(.1,C.alt*.8)),testa=giratore(g,S,C,-1.05,y,.56,{alto:H-y-.18,xa:-1.45,xb:.87});
  g.userData={tipo:'strati',alza:1,tavola:y,arrivo:[-1.05,0],magX:-3.3,
    strato(c,yp,gira,liv){const f=c==null?0:c,sp=lis(lim(f,0,.45))*(1-tra(f,.6,.88)),ap=tra(f,.46,.6)-tra(f,.9,1),z0=-ez-.08;
      spinge.position.set(0,y+.3*su_giu(f,.5,.58,.9,.98),z0+P*sp);lame.forEach((o,i)=>o.position.set((i?1:-1)*(lb+(ex+.08)*ap),y,zl));culla.position.set(0,yp-.005,P);funi.forEach(o=>o.scale.y=Math.max(.1,H+.2-yp-.25));
      const giu=su_giu(f,.76,.83,.88,.98),riposo=y+C.alt+.12;pressa.position.set(0,riposo+(liv-.03+C.alt-riposo)*giu,P);testa()}};return g};

// ---------- PSM 1500/S: a spinta, 13225 × 7848 × 4632 con le linee ----------
altre.psm=(S,C,G)=>{
  const g=gruppo(),p=new Pz(),y=G.ini[1][1],P=G.pal[0][1],zt=P-1.34,H=4.3,X=1.09,c=K.bi,[LX,LZ]=base(S),ex=Math.max(.6,LX/2),ez=Math.max(.4,LZ/2),as=G.ini[2][0];
  // portale: due colonne, traversa col marchio, bande arancioni, guide blu, catene di sollevamento
  for(const x of[-X,X]){const s=Math.sign(x);p.b(.28,H-.3,.4,x,(H-.3)/2,zt,c);piede(p,x,zt,.56,c);p.b(.02,H-1.4,.3,x+s*.15,H/2+.4,zt,K.ar).b(.035,H-.7,.1,x-s*.155,H/2,zt,K.bl).b(.04,H-.7,.025,x-s*.175,H/2,zt,CR);for(const z of[-.1,.1])p.b(.03,H-.5,.02,x-s*.08,H/2+.15,zt+.21+Math.abs(z)*.1,K.sc);for(let h=.6;h<H-.6;h+=.42)for(const i of[-.09,.09])bullone(p,x+i,h,zt+.203,'z',.012);p.b(.32,.34,.44,x,H-.46,zt,c);catena(p,[[x+s*.2,1.1,zt+.1],[x+s*.2,2.6,zt+.1],[x+s*.2,3.5,zt+.1],[x+s*.2,3.66,zt],[x+s*.2,3.5,zt-.1],[x+s*.2,2.5,zt-.1]],.08,.045);avviso(p,x,1.7,zt+.203,.11);
    p.c(.13,.05,x,H+.12,zt,K.sc,'x',.13,24).c(.05,.12,x,H+.12,zt,ACC,'x').b(.18,.24,.03,x,H+.08,zt-.12,c).b(.18,.24,.03,x,H+.08,zt+.12,c)}
  p.b(2*X+.3,.44,.36,0,H-.22,zt,c).a([-X-.1,H+.12,zt],[X+.1,H+.12,zt],.03,CR,14);motore(p,.18,H+.16,zt,'x',1.7,'#c9ced3');p.b(.24,.26,.26,-.2,H+.13,zt,K.bl);marchio(g,0,H-.22,zt+.184,.95);torretta(p,X+.02,H+.0,zt+.1);aria(p,X-.5,H-.55,zt-.24);p.b(2*X,.12,.1,0,.3,zt,c);
  // formazione dello strato: telaio, nastri, sponde; il piano arriva fino al portale
  const zA=-.72,zB=zt-.28;tavola(p,-1.02,1.02,zA,.72,y,c);p.b(2.0,.02,zB-.72,0,y-.012,(zB+.72)/2,CR).b(2.04,.12,zB-.72,0,y-.09,(zB+.72)/2,c);for(let x=-.8;x<.9;x+=.4)p.b(.03,.006,zB-.74,x,y+.001,(zB+.72)/2,K.ve);for(const s of[-1,1]){p.b(.02,.17,zB+.2,s*1.0,y+.09,(zB+.2)/2-.1,ZC);p.b(.04,.05,zB-zA,s*1.03,y+.2,(zA+zB)/2,K.bl)}
  for(const x of[-1.02,1.02])for(const z of[zA,.72,zB-.05]){p.b(.1,y-.15,.1,x,(y-.15)/2,z,c);piede(p,x,z,.24,c)}for(const z of[zA,.72,zB-.05])p.b(2.04,.09,.08,0,.4,z,c);for(const x of[-1.02,1.02])p.b(.08,.09,zB-zA,x,.4,(zA+zB)/2,c);motore(p,.5,y-.3,-.1,'x',1.1);motore(p,-.4,y-.3,.9,'x',1.1);
  // secondo portale basso, sopra l'ingresso: porta lo spintore e la testa che gira il sacco
  const h2=2.72;for(const x of[-1.16,1.16]){for(const z of[-1.12,2.06]){p.b(.14,h2-.14,.14,x,(h2-.14)/2,z,c);piede(p,x,z,.3,c)}p.b(.14,.28,3.32,x,h2-.0,.47,c);for(let z=-.95;z<2;z+=.3)p.c(.016,.006,x+Math.sign(x)*.072,h2,z,K.sc,'x',.016,10);p.b(.03,.03,3.1,x-Math.sign(x)*.085,h2-.08,.47,CR)}for(const z of[-1.12,2.06])p.b(2.32,.2,.13,0,h2,z,c);motore(p,.3,h2+.2,-1.12,'x',1.3);p.a([-1.1,h2+.2,-1.12],[1.1,h2+.2,-1.12],.022,CR);stemma(g,1.234,h2,1.2,.24,PI/2);
  // ingresso: nastro inclinato (lo fa il motore), rulliera e pressa blu a volantino
  const fa=G.ini[1][0];for(let x=fa+.05;x<as-.3;x+=.1)p.c(.034,.62,x,y-.036,0,CR,'z',.034,10);for(const s of[-1,1]){p.b(as+.0-fa+.0,.15,.03,(fa+as)/2-.0,y-.07,s*.34,c).a([fa,y+.12,s*.35],[as-.1,y+.12,s*.35],.013,CR);for(let x=fa+.2;x<as;x+=.55)p.b(.02,.18,.012,x,y+.04,s*.357,c)}for(const x of[fa+.15,-2.55,as-.45]){for(const s of[-1,1]){p.b(.08,y-.15,.08,x,(y-.15)/2,s*.32,c);piede(p,x,s*.32,.18,c)}p.b(.06,.06,.6,x,.4,0,c)}motore(p,-2.2,y-.22,-.3,'z',1);
  {const a=-3.35,h=y+C.alt;for(let x=a-.48;x<a+.5;x+=.12)p.c(.045,.58,x,h+.05,0,K.bl,'z',.045,14);for(const s of[-1,1]){p.b(1.1,.1,.03,a,h+.06,s*.32,K.bl);for(const i of[-.42,.42])p.b(.07,h-y+.62,.07,a+i,(h+y)/2+.2,s*.4,c)}for(const i of[-.42,.42])p.b(.07,.07,.87,a+i,h+.5,0,c);p.b(.9,.07,.12,a,h+.5,0,c).c(.018,.42,a,h+.32,0,CR).b(.7,.04,.1,a,h+.13,0,K.bl);volantino(p,a,h+.6,.0,.1,'z');p.c(.014,.09,a,h+.56,0,K.sc)}
  quadro(p,g,1.7,zt-.85,.9,1.81,.42);if(R.magazzino(S))magazzino(p,g,S,-2.7,P,-.78,c);
  p.b(.1,1.05,.1,1.62,.52,P+1.45,c).b(.5,.38,.12,1.6,1.16,P+1.48,c,-.7).b(.22,.15,.01,1.53,1.22,P+1.515,'#7fc4ee',-.7).b(.36,.02,.3,1.62,.01,P+1.45,c);for(let i=0;i<4;i++)p.c(.014,.02,1.46+i*.07,1.07,P+1.585,[K.ve,K.bl,K.gi,K.ne][i]);p.c(.028,.03,1.78,1.1,P+1.555,K.ro);if(!R.rulli(S))for(const s of[-1,1])p.b(1.2,.05,.08,0,.025,P+s*(ez+.12),ZN);p.m(g);
  // carrello che scende con lo strato: fianchi a triangolo, trave a cassone davanti, rulli petrolio, lamiera che si sfila
  const car=gruppo(g),k=new Pz(),zf=P+ez+.42,zr=zt+.26,Xc=X-.2;for(const s of[-1,1]){const x=s*(Xc-.02);k.l3([x,-.2,zr],[x,.72,zr],[x,-.2,zf],.05,c).b(.05,.3,zf-zr,x,-.17,(zf+zr)/2,c).b(.05,.95,.44,x,.24,zt+.06,c);for(const h of[.62,-.12])k.c(.055,.05,s*(X-.12),h,zt+.0,K.sc,'x',.055,18);k.b(.03,.06,zf-zr-.1,s*(Xc-.07),-.05,(zf+zr)/2,K.ve);for(let i=0;i<4;i++)k.c(.03,.012,s*(Xc+.01),-.17,zr+.2+i*(zf-zr-.4)/3,K.sc,'x',.03,12)}
  k.b(2*Xc,.3,.24,0,-.15,zf+.02,c).b(2*Xc-.1,.05,.05,0,.05,zf-.12,K.bl);for(const x of[-.62,0,.62])k.c(.055,.02,x,-.15,zf+.15,K.bl,'z',.055,18).c(.02,.03,x,-.15,zf+.155,CR,'z');for(const x of[-.8,-.45,-.2,.2,.45,.8])for(const h of[-.05,-.25])bullone(k,x,h,zf+.145,'z',.012);marchio(car,-.3,-.15,zf+.1425,.24);motore(k,.42,.12,zf+.04,'x',.95);motore(k,-.5,.12,zf+.04,'x',.95,'#c9ced3');k.c(.045,2*Xc-.1,0,-.05,zr+.03,K.te,'x',.045,18).c(.035,2*Xc-.1,0,-.09,zf-.17,K.te,'x',.035,18).a([-Xc,.6,zr-.02],[Xc,.6,zr-.02],.025,CR);for(const s of[-1,1]){catena(k,[[s*(Xc-.1),-.09,zr+.05],[s*(Xc-.1),-.09,P],[s*(Xc-.1),-.09,zf-.2]],.03,.02,K.sc);cilindro(k,[s*.55,.62,zr-.02],[s*.55,.3,zr-.02],.028,.75)}k.b(2*Xc-.2,.012,P-ez-.06-zt+.26,0,-.022,(P-ez-.06+zt-.26)/2,ACC);for(const x of[-.5,0,.5])k.b(.05,.05,P-ez-zt+.2,x,-.055,(P-ez-.06+zt-.26)/2,c);k.m(car);
  const lam=new Pz();lam.b(2*Xc-.2,.012,2*ez+.16,0,-.006,0,CR).b(2*Xc-.2,.04,.05,0,-.03,ez+.06,ACC).b(2*Xc-.2,.04,.05,0,-.03,-ez-.06,ACC);const la=lam.m(car),ferma=new Pz().b(2*Xc-.24,.13,.02,0,.075,0,K.bl).b(2*Xc-.24,.03,.05,0,.15,-.01,ACC).m(car);
  const spinge=spintore(g,1.8,Math.max(.1,C.alt*.8)),br=new Pz();for(const s of[-1,1])br.b(.05,1,.05,s*.62,.5,-.5,c).b(.12,.05,.12,s*1.05,1,-.5,K.sc);br.b(2.2,.08,.08,0,1,-.5,c);const bra=br.m(g),testa=giratore(g,S,C,as,y,.56,{alto:h2-y-.1,xa:as-.4,xb:1.16});
  g.userData={tipo:'strati',tavola:y,arrivo:[as,0],magX:-2.7,
    strato(c,yp,gira,liv){const f=c==null?0:c,giu=lis(lim(f,.32,.68)),torna=tra(f,.86,1),q=liv-.0,sp=lis(lim(f,0,.3))*(1-tra(f,.38,.8)),su=.3*su_giu(f,.31,.38,.84,.94);
      spinge.position.set(0,y+su,-ez-.08+P*sp);bra.position.set(0,y+su+.1,-ez-.08+P*sp);bra.scale.y=Math.max(.1,h2-y-su-.12);
      car.position.y=y+(liv-y)*(giu-torna);la.position.z=P-(2*ez+.2)*(tra(f,.7,.84)-torna);const st=su_giu(f,.33,.4,.86,.92);ferma.position.set(0,.25*(1-st),P-ez-.06);testa();return y+(liv-y)*giu}};return g};

// ---------- pezzi degli avvolgipallet ----------
// carrello del film: bobina, rulli di prestiro, piastre. Il film esce da (0,0) verso +z; la bobina sta verso +x. Le macchine a specchio usano scale negativa
function carrello(g,{n=6,cx=.62,cz=-.2,mot=1}={}){
  const p=new Pz(),l=cx+.2,m=l/2-.05,c='#a4a9ae';for(const s of[-1,1]){p.b(l*.72,.03,.2,m*.72,s*.3,-.045,c).b(.3,.03,.3,cx-.02,s*.3,cz+.02,c)}
  for(const h of[-.2,.2])p.b(.3,.05,.02,cx-.02,h,cz-.13,c);p.b(.05,.62,.03,cx+.1,0,cz-.13,c).b(.05,.62,.03,cx-.14,0,cz-.13,c);for(let i=0;i<n;i++){const x=.01+i*.082,z=i%2?-.085:-.01,k=i%3===1;p.c(k?.036:.03,.56,x,0,z,k?K.ne:CR,'y',k?.036:.03,18).c(.014,.63,x,0,z,K.sc,'y',.014,8)}
  p.c(.125,.5,cx,0,cz,'#f1f5f7','y',.125,32).c(.045,.56,cx,0,cz,'#b98f5c','y',.045,16).c(.07,.02,cx,.33,cz,K.sc,'y',.07,16).c(.02,.09,cx,.37,cz,K.ne);p.b(.16,.44,.004,cx-.12,0,cz+.075,'#f1f5f7',0,-.75);
  if(mot){motore(p,.2,.4,-.07,'x',.8,'#c9ced3');p.b(.16,.1,.14,.06,.37,-.05,'#c9ced3');volantino(p,.06,.44,-.05,.06,'y');for(let i=0;i<n-1;i++)p.c(.032,.016,.01+i*.082,-.325,i%2?-.085:-.01,K.sc,'y',.032,14)}
  p.b(.11,.18,.08,-.09,-.06,-.07,K.ar).c(.022,.03,-.09,-.02,-.02,K.ro,'z').c(.012,.02,-.115,-.1,-.025,K.ve,'z').c(.012,.02,-.07,-.1,-.025,K.bl,'z');
  p.m(g);return g}
// lembo del film quando il motore non lo disegna: prima dell'aggancio e dopo l'ultimo giro
function coda(g){const q=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(12),3);q.setAttribute('position',a);q.setIndex([0,1,2,2,1,3]);const o=new T.Mesh(q,M.teso);o.frustumCulled=false;g.add(o);
  return(A,B,ha=.25,hb=.25)=>{o.visible=!!A;if(!A)return;a.setXYZ(0,A[0],A[1]-ha,A[2]);a.setXYZ(1,A[0],A[1]+ha,A[2]);a.setXYZ(2,B[0],B[1]-hb,B[2]);a.setXYZ(3,B[0],B[1]+hb,B[2]);a.needsUpdate=true;q.computeVertexNormals()}}
// pinza, filo caldo e pattino che salda la coda sul pallet. Sta sdraiato mentre si avvolge e si alza alla fine. s = lato (verso di z), y = perno
function saldatore(g,x,z,y,s,faccia){
  const p=new Pz();p.b(.3,.02,.24,x,.01,s*(z+.02),K.sc).b(.12,y-.05,.12,x,y/2,s*(z+.02),'#a4a9ae').c(.045,.2,x,y,s*z,K.sc,'z',.045,18);for(const i of[-1,1])for(const j of[-1,1])bullone(p,x+i*.12,.026,s*(z+.02)+j*.09);cilindro(p,[x+.04,.12,s*(z+.1)],[x+.09,y-.02,s*(z+.1)],.024);p.m(g);
  const b=gruppo(g,x,y,s*z),k=new Pz();k.b(.12,.72,.07,0,.33,s*.02,K.bl).b(.16,.05,.1,0,.0,0,K.sc);for(const h of[.2,.52]){k.c(.012,.1,0,h,s*-.05,CR,'z');k.b(.09,.07,.06,0,h,s*.07,K.sc)}k.tb([[-.03,.02,s*.07],[-.04,.3,s*.08],[-.02,.5,s*.09]],.008,TUBI,6);
  // la pinza tiene il film che resta alla bobina; il filo caldo sta fra pinza e pattino
  k.b(.02,.62,.05,.15,.36,s*-.03,ACC).b(.12,.04,.04,.09,.64,s*.0,ACC).b(.12,.04,.04,.09,.1,s*.0,ACC);for(const h of[.08,.66])k.b(.03,.03,.05,.095,h,s*-.04,'#e8e2d2');k.a([.095,.08,s*-.06],[.095,.66,s*-.06],.004,K.ro,6);k.m(b);
  const g1=new Pz().b(.018,.62,.035,0,0,0,K.ar).m(b),pat=gruppo(b),j=new Pz();j.b(.09,.52,.03,0,.36,0,K.sc).b(.075,.5,.014,0,.36,s*-.02,'#2b2f33');for(const h of[.2,.52])j.c(.011,.4,0,h,s*.2,CR,'z',.011,10);j.m(pat);const via=z-.07-faccia;
  return t=>{const su=t<.5?1-tra(t,.1,.125):tra(t,.9,.93),pr=su_giu(t,.93,.945,.975,.995),ch=t<.5?1-tra(t,.09,.1):tra(t,.945,.955);b.rotation.z=(1-su)*PI/2;pat.position.z=-s*(.05+(via-.05)*pr);g1.position.set(.17+.03*(1-ch),.36,-s*.03);return[x+.15,y+.36,s*(z-.04)]}}
// pressore dall'alto: colonna, braccio, stelo e piatto che gira col pallet
function pressore(g,x,z,h){
  const p=new Pz(),c='#a4a9ae';p.b(.14,h,.14,x,h/2,z,c).b(.12,.14,-z+.12,x,h-.07,z/2,c).b(-x+.08,.12,.12,x/2,h-.07,0,c).c(.05,.75,0,h+.02,0,CR,'y',.05,18).c(.065,.05,0,h-.36,0,K.sc);piede(p,x,z,.3,c);p.l3([x,h-.14,z+.07],[x,h-.6,z+.07],[x,h-.14,z+.5],.06,c);p.m(g);
  const o=new Pz().b(.7,.03,.7,0,.015,0,'#2b2f33').b(.95,.05,.06,0,.055,.24,K.ro).b(.95,.05,.06,0,.055,-.24,K.ro).b(.06,.05,.6,0,.056,0,K.ro).c(.08,.08,0,.11,0,K.sc).m(g),st=new Pz().c(.026,1,0,.5,0,CR,'y',.026,14).m(g);
  return(f,su,a)=>{const y=h-.62+(su-h+.62)*f;o.position.y=y;o.rotation.y=a;st.position.y=y+.12;st.scale.y=Math.max(.05,h-.3-y-.12)}}
// barre rosse che portano il foglio di copertura
const barre=(g,ex,ez)=>{const p=new Pz();for(const s of[-1,1])p.b(2*ex+.1,.05,.06,0,.07,s*ez,K.ro).b(2*ex,.03,.02,0,.03,s*ez,K.sc);p.b(.06,.05,2*ez,-ex*.8,.09,0,K.ro).b(.06,.05,2*ez,ex*.8,.09,0,K.ro);p.m(g);return lastra(g,2*ex+.06,.012,2*ez+.06,0,.012,0,M.blu)};

// ---------- SPW 20: 2512 × 1700 × 2228 ----------
altre.spw=S=>{
  const g=gruppo(),p=new Pz(),cx=-.2,cz=-1.36,c='#9a9fa4',b='#e6e9ec',[LX,LZ]=base(S),ex=LX/2+.03,ez=LZ/2+.03;
  p.c(.85,.05,0,.027,0,b,'y',.85,72).b(1,.05,.95,0,.027,-1.18,b);for(let i=0;i<4;i++){const a=.5+i*PI/2;p.b(.12,.02,.09,Math.cos(a)*.88,.012,Math.sin(a)*.88,b,0,-a);bullone(p,Math.cos(a)*.905,.026,Math.sin(a)*.905)}
  // colonna in lamiera piegata: costa aperta a sinistra, dove corre il carrello
  p.b(.3,2.13,.29,cx,1.115,cz,c).b(.31,.02,.3,cx,2.19,cz,'#8d9298').b(.32,.05,.31,cx,.075,cz,'#8d9298').b(.004,2,.06,cx-.151,1.12,cz+.05,K.ne);catena(p,[[cx-.155,.2,cz+.05],[cx-.155,1.1,cz+.05],[cx-.155,2.05,cz+.05]],.014,.008,K.sc);
  marchio(g,cx+.02,1.84,cz+.147,.27);
  // sportello stretto coi comandi
  const x=cx+.156;p.b(.014,1.12,.19,x,1.36,cz+.0,'#b4b9bd');for(const h of[.88,1.36,1.84])p.b(.024,.055,.05,x+.006,h,cz-.115,K.ne);p.b(.01,.11,.13,x+.01,1.73,cz+.0,K.ne).b(.004,.075,.09,x+.017,1.735,cz+.0,'#7fc4ee').b(.006,.09,.09,x+.009,1.54,cz+.035,K.gi).c(.024,.035,x+.025,1.54,cz+.035,K.ro,'x').c(.012,.02,x+.016,1.56,cz-.03,K.bl,'x').c(.012,.02,x+.016,1.52,cz-.03,K.ne,'x').b(.004,.15,.075,x+.009,1.33,cz+.02,K.gi);for(const h of[1.365,1.3])p.l3([x+.013,h-.022,cz-.005],[x+.013,h-.022,cz+.045],[x+.013,h+.022,cz+.02],.002,K.ne);
  // scatola del motore col coperchio inclinato
  const sc=estr(g,[[-.25,.05],[.25,.05],[.25,.31],[.17,.4],[-.25,.45]],.42,c);sc.position.set(.21,0,cz+.03);marchio(g,.12,.33,cz+.243,.19);p.c(.075,.02,.31,.19,cz+.25,K.bl,'z',.075,28);for(let i=-2;i<3;i++)p.b(.11,.008,.006,.31,.19+i*.024,cz+.262,'#16306f');p.b(.16,.004,.1,.12,.424,cz+.02,K.gi,0,0,-.12);p.tb([[.4,.12,cz-.18],[.6,.05,cz-.22],[.95,.02,cz-.2]],.013,K.ne);
  if(S.o.rampa){const r=estr(g,[[0,.005],[1.02,.005],[0,.062]],1.12,ZC);r.rotation.y=-PI/2;r.position.z=.87;const rc=[];for(let i=0;i<=12;i++){const x=-.56+i*.0933;rc.push([x,-Math.sqrt(.7396-x*x)])}const pt=estr(g,[...rc,[.56,-.9],[-.56,-.9]],.03,ZC);pt.rotation.x=-PI/2;pt.position.y=.048;for(const s of[-1,1])p.b(.05,.05,1,s*.56,.045,1.38,K.gi,.055);for(let i=0;i<7;i++)p.b(.98,.004,.012,0,.063-i*.0078,.98+i*.13,'#8f959b',.055)}p.m(g);
  const tav=gruppo(g),t=new Pz();t.c(.815,.03,0,.07,0,'#1348b8','y',.815,72).c(.09,.004,0,.087,0,'#1a55cc','y',.09,28);for(let i=0;i<6;i++)t.c(.011,.006,Math.cos(i*1.047)*.06,.09,Math.sin(i*1.047)*.06,CR);for(let i=0;i<3;i++)t.c(.008,.004,Math.cos(i*2.09)*.6,.087,Math.sin(i*2.09)*.6,K.sc);t.m(tav);
  const F=[-.42,0,-1.13],car=gruppo(g,F[0],.5,F[2]);car.scale.x=-1;carrello(car,{n:3,cx:.3,cz:-.2,mot:0});new Pz().b(.2,.3,.06,-.02,0,-.18,'#8d9298').m(car);
  const pr=S.o.premi?pressore(g,.62,-1.42,3.1):null,o=persona(),lem=coda(g);o.position.set(-1.3,0,-.9);g.add(o);
  g.userData={y0:.09,film:()=>[F[0],car.position.y,F[2]],anima(t,a,alto,on){tav.rotation.y=a;const f=on?lim(t,.12,.88):0;car.position.y=.45+(alto-.4)*(1-Math.abs(1-2*f));pr?.(on?tra(t,.05,.1)*(1-tra(t,.91,.97)):0,.09+alto,a);
    // l'operatore aggancia il lembo, si scosta, alla fine taglia e lo ferma sul pallet
    const v=on?1-tra(t,.1,.14)+tra(t,.86,.9):1,y=car.position.y;o.position.set(-1.45+.32*v,0,-1.15+.3*v);o.rotation.y=-.35;o.userData.passo(0,v>.5);
    if(on&&(t<=.1||t>=.9&&t<.95))lem([F[0],y,F[2]],[-ex,y,-ez],.25,t<.05?.06:.2);else if(!on||t>=.95)lem([F[0],y,F[2]],[F[0]-.16,y-.12,F[2]+.12],.25,.1);else lem()}};return g};

// ---------- WRAP 35: 6425 × 3175, colonna 3235 ----------
altre.wrap35=S=>{
  const g=gruppo(),p=new Pz(),cx=.19,cz=-1.345,H=3.175,c='#b3b3ad',[LX,LZ]=base(S),ez=LZ/2+.03,ex=LX/2+.03;
  pista(p,-3.206,-.99,0);pista(p,.976,3.2,0);
  // colonna: feritoia nera, stemma, catena portacavi, lanterna sul fianco
  p.b(.357,H,.39,cx,H/2+.03,cz,c).b(.37,.025,.4,cx,H+.035,cz,'#9b9b95').b(.56,.03,.6,cx,.015,cz,K.sc).b(.05,2.75,.006,cx+.09,1.72,cz+.197,K.ne);for(const s of[-1,1])for(const j of[-1,1])bullone(p,cx+s*.24,.036,cz+j*.25,'y',.02);for(const s of[-1,1])p.b(.022,2.75,.03,cx+.09+s*.045,1.72,cz+.205,CR);stemma(g,cx-.07,2.86,cz+.198,.17);p.b(.01,.09,.07,cx+.181,3.0,cz+.08,K.ne).c(.02,.03,cx+.19,3.0,cz+.08,K.sc,'x');
  p.b(.1,.02,.06,cx+.22,2.95,cz+.1,K.sc);['#d8d8d2',K.ve,K.gi,K.ro].forEach((q,i)=>p.c(.03,.06,cx+.25,2.99+i*.062,cz+.1,i?q:K.ne,'y',.03,16));avviso(p,cx-.09,1.95,cz+.198,.1);p.b(.3,.42,.02,cx,.55,cz+.205,K.ar);cassetta(p,cx+.24,.62,cz+.1,.12,.1,.12);motore(p,cx+.32,.3,cz,'x',1);
  quadro(p,g,-.95,-2.15,1.1,1.95,.4);
  // basamento zincato con la ralla
  p.b(1.35,.07,1.2,0,.075,0,ZN).b(.5,.07,.5,cx,.075,-.85,ZN).c(.36,.1,0,.16,0,K.sc,'y',.36,40).c(.4,.03,0,.2,0,'#8f959b','y',.4,40);for(let i=0;i<16;i++)bullone(p,Math.cos(i*.3927)*.375,.222,Math.sin(i*.3927)*.375,'y',.01);for(const x of[-.6,.6])for(const z of[-.54,.54]){p.c(.05,.04,x,.02,z,ZN);bullone(p,x,.118,z)}motore(p,-.5,.2,.38,'x',1,K.bl);p.tb([[-.6,.13,.5],[-1.1,.05,.6],[-1.6,.04,.72]],.014,'#8f959b');p.m(g);
  const tav=gruppo(g),t=new Pz();for(const s of[-1,1]){t.b(1.4,.15,.05,0,.475,s*.63,K.bl).b(1.4,.012,.08,0,.552,s*.62,K.bl).b(1.4,.012,.08,0,.4,s*.62,K.bl);for(let i=-5;i<6;i++)t.c(.013,.012,i*.121,.52,s*.66,CR,'z',.013,8);for(let i=-3;i<4;i++)bullone(t,i*.2,.43,s*.656,'z');t.b(.05,.15,1.22,s*.675,.475,0,K.bl)}for(let i=-5;i<6;i++)t.c(.038,1.2,i*.121,.562,0,CR,'z',.038,14);for(const x of[-.35,.35])t.b(.12,.1,1.24,x,.36,0,K.bl);t.c(.34,.07,0,.27,0,K.bl,'y',.34,36);
  motore(t,.12,.36,.62,'x',1.25,'#c9ced3');t.c(.085,.05,-.1,.42,.685,K.bl,'z',.085,8).b(.2,.16,.12,-.1,.4,.6,K.bl);for(let i=0;i<8;i++)bullone(t,-.1+Math.cos(i*.785)*.06,.42+Math.sin(i*.785)*.06,.712,'z',.008);t.m(tav);
  const F=[.33,0,-.97],car=gruppo(g,F[0],1,F[2]);carrello(car,{n:6,cx:.6,cz:-.27});new Pz().b(.16,.36,.05,-.05,0,-.155,K.sc).m(car);const cat=gruppo(car),k=new Pz();catena(k,[[.52,-.3,-.33],[.53,-.55,-.33],[.45,-.66,-.36],[.33,-.55,-.4],[.26,-.3,-.42]],.06,.035);k.m(cat);
  const pr=S.o.premi?pressore(g,-.3,-1.75,3.55):null,sal=saldatore(g,-.35,1.0,.72,-1,ez),lem=coda(g);let fo=null;
  if(S.o.top){const q=new Pz(),X=-1.55,Y=3.22;q.b(.14,Y,.14,X,Y/2,-1.1,c).b(2.0,.14,.12,X+.93,Y-.07,-.86,c).b(.12,.14,.3,X,Y-.07,-1,c).b(1.9,.02,.03,X+.95,Y+.01,-.86,CR);piede(q,X,-1.1,.3,c);q.l3([X+.07,Y-.14,-.95],[X+.07,Y-.6,-.95],[X+.6,Y-.14,-.95],.04,c);for(const s of[-1,1])q.b(.06,.6,.4,X-.55+s*0,.3,-1.45+s*.62,K.sc);q.c(.14,1.15,X-.55,.62,-1.45,'#5b8ed6','z',.14,28).c(.03,1.36,X-.55,.62,-1.45,CR,'z');q.m(g);
    const o=gruppo(g),fg=barre(o,ex,ez),w=new Pz();new Pz().b(1.1,.05,.06,0,.09,-.62,K.ro).b(.06,.05,.2,-.4,.09,-.56,K.ro).b(.06,.05,.2,.4,.09,-.56,K.ro).m(o);w.b(.16,.16,.16,-.0,0,0,K.bl).b(.1,.06,.3,0,-.1,.14,K.ro).c(.03,.42,0,-.1,.24,K.sc);const ca=w.m(g),st=new Pz().c(.022,1,0,.5,0,CR,'y',.022,12).m(g);
    fo=(t,su,a)=>{const v=su_giu(t,.42,.475,.53,.6),y=Math.max(2.72,su+.14),gi=su_giu(t,.485,.515,.522,.54),x=X*(1-v),yy=y+(su+.01-y)*gi;o.position.set(x,yy,0);fg.visible=t<.52||t>.68;ca.position.set(x,Y-.02,-.86);st.position.set(x,yy+.1,-.62);st.scale.y=Math.max(.05,Y-.14-yy-.1)}}
  g.userData={y0:.6,film:()=>[F[0],car.position.y,F[2]],anima(t,a,alto,on){const tt=on?t:0,f=lim(tt,.1,.9),su=.6+alto;tav.rotation.y=a;car.position.y=.92+(alto-.6)*(1-Math.abs(1-2*f));pr?.(on?tra(t,.03,.09)*(1-tra(t,.955,.995))*(fo?1-su_giu(t,.4,.44,.55,.6):1):0,su,a);fo?.(tt,su,a);
    const q=sal(tt),y=car.position.y;if(on&&t>=.9&&t<.955)lem([F[0],y,F[2]],[-ex,y,-ez]);else if(tt<=.1||t>=.955)lem([F[0],y,F[2]],[q[0],q[1],q[2]],.25,.2);else lem()}};return g};

// ---------- WRAP 60: 5180 × 2390 × 4699, il braccio gira e il pallet sta fermo ----------
altre.wrap60=S=>{
  const g=gruppo(),p=new Pz(),X=1.1,Z0=-2.76,Z1=2.22,B=4.1,H=4.32,c='#b9b9b4',zm=(Z0+Z1)/2,[LX,LZ]=base(S),ex=LX/2+.03,ez=LZ/2+.03,zr=S.o.top?-3.3:Z0-.09;
  for(const x of[-X,X]){const sx=Math.sign(x);for(const z of[Z0,Z1]){const s=z<0?1:-1;p.b(.18,H,.18,x,H/2,z,c);piede(p,x,z,.36,c);for(const f of[-1,1])p.b(.014,.5,.15,x+f*.097,2.35,z,c).b(.15,.5,.014,x,2.35,z+f*.097,c);for(let i=0;i<4;i++)for(const j of[-.045,.045]){bullone(p,x+sx*.106,2.17+i*.12,z+j,'x',.012);bullone(p,x+j,2.17+i*.12,z-s*.106,'z',.012)}p.l3([x,B,z+s*.09],[x,B-.55,z+s*.09],[x,B,z+s*.6],.14,c)}
    p.b(.16,H-B,Z1-zr+.09,x,(B+H)/2,(Z1+zr)/2,c).b(.05,.035,Z1-zr,x,H+.018,(Z1+zr)/2,CR).b(.03,.03,Z1-zr,x-sx*.05,H+.015,(Z1+zr)/2,K.sc);for(let z=zr+.05;z<Z1;z+=.06)p.b(.014,.03,.028,x+sx*.055,H+.014,z,K.sc);for(let z=Z0+.4;z<Z1;z+=.5)p.c(.018,.008,x+sx*.083,(B+H)/2,z,K.sc,'x',.018,10)}
  // testate a V, traverse basse, crociera che regge la ralla
  for(const z of[Z0,Z1]){p.b(2*X,.2,.15,0,H-.1,z,c).b(2*X,.1,.1,0,3.25,z,c).b(2*X,.12,.1,0,2.35,z,c).b(.07,.85,.07,0,3.7,z,c);for(const s of[-1,1])p.t([s*(X-.08),4.1,z],[s*.05,3.3,z],.07,c)}p.b(2*X,.1,.1,0,.34,Z0,c).b(2*X,.1,.1,0,.34,Z1,c);for(const z of[.24,.62])p.b(2*X,.18,.13,0,H-.1,z,c);p.b(.7,.03,.9,0,B+.01,.23,c);
  p.c(.4,.07,0,B-.045,0,K.sc,'y',.4,40).c(.34,.06,0,B-.1,0,'#8f959b','y',.34,40);for(let i=0;i<14;i++)bullone(p,Math.cos(i*.4488)*.36,B+.03,Math.sin(i*.4488)*.36);motore(p,.32,B+.2,.42,'y',1.25);p.c(.08,.08,.32,B-.06,.42,K.sc,'y',.08,20);
  marchio(g,0,H-.1,Z1+.0775,.42);marchio(g,X+.083,(B+H)/2,.6,.55,PI/2);stemma(g,-X-.0935,1.6,Z1,.15,-PI/2);torretta(p,X,H+.03,Z1);for(const x of[-X,X])avviso(p,x,1.7,Z1+.092,.12);aria(p,-.4,2.5,Z1+.07);catena(p,[[X+.16,H+.02,Z0+.2],[X+.16,H+.02,0],[X+.16,H+.02,Z1-.4]],.09,.045);p.b(.12,.012,Z1-Z0-.5,X+.16,H-.01,zm-.1,ZC);
  pista(p,-2.39,2.39,0);quadro(p,g,1.8,Z1+.0,1.1,1.95,.42);for(const x of[-1.9,1.9])for(const z of[-.95,.95])p.b(.06,1.7,.06,x,.85,z,K.gi).b(.16,.012,.16,x,.006,z,K.gi).b(.014,1.3,.02,x-Math.sign(x)*.036,.95,z,K.ne);p.m(g);
  // braccio: trave blu, contrappeso, colonna grigia col carrello. Fermo sul lato +z, fuori dalla via del pallet
  const br=gruppo(g),k=new Pz(),mz=-.42,A=B-.24;k.c(.3,.09,0,A+.06,0,K.bl,'y',.3,36).b(3.1,.17,.2,.28,A-.07,0,K.bl).b(.2,.17,.62,1.76,A-.07,mz/2,K.bl).b(.72,.34,.42,-.95,A-.1,0,K.sc);for(let i=0;i<3;i++)k.b(.02,.35,.43,-1.15+i*.2,A-.1,0,'#42494f');k.b(.17,A-.62,.17,1.76,(A+.6)/2-.1,mz,c).b(.012,A-.75,.05,1.669,(A+.6)/2-.1,mz,CR).b(.012,A-.75,.02,1.668,(A+.6)/2-.1,mz-.06,K.ne).b(.2,.04,.2,1.76,.48,mz,K.sc);motore(k,1.76,A+.05,mz-.05,'z',1.1,K.bl);catena(k,[[1.88,A-.1,mz],[1.88,2.6,mz],[1.88,1.6,mz]],.07,.04);k.m(br);
  const F=[1.36,-.32],car=gruppo(br,F[0],1,F[1]),cc=gruppo(car);cc.rotation.y=PI/2;cc.scale.z=-1;carrello(cc,{n:6,cx:.6,cz:-.22});new Pz().b(.2,.4,.2,.2,0,-.1,K.sc).m(car);
  const sal=saldatore(g,-.35,1.0,.5,1,ez),lem=coda(g);let pr=null,fo=null;
  if(S.o.premi){const tb=(r,l,q)=>new Pz().c(r,l,0,-l/2,0,q,'y',r,20).m(g);tb(.085,1.02,CR).position.y=4.68;const a1=tb(.065,.98,ACC),a2=tb(.047,1,CR),o=new Pz().b(.7,.03,.7,0,.015,0,'#2b2f33').b(1.02,.05,.06,0,.055,.26,K.ro).b(1.02,.05,.06,0,.055,-.26,K.ro).b(.06,.05,.62,0,.056,0,K.ro).c(.09,.06,0,.1,0,K.sc).m(g);
    pr=(f,su)=>{const y=3.5+(su-3.5)*f;o.position.y=y;a1.position.y=Math.min(4.66,Math.max(3.78,y+1.75));a2.position.y=Math.min(4.64,a1.position.y-.05);a2.scale.y=Math.max(.05,a2.position.y-y-.12)}}
  if(S.o.top){const P0=-2.76,o=gruppo(g),fg=barre(o,ex,ez),q=new Pz();for(const s of[-1,1])q.b(.1,1.5,.1,s*.62,.86,0,c);q.b(1.34,.07,.1,0,.14,0,K.bl);q.m(o);const ca=gruppo(g,0,H,0),w=new Pz();w.b(2*X+.24,.16,.16,0,.17,-.42,K.bl);for(const s of[-1,1]){w.b(.18,.12,.62,s*X,.11,-.2,K.bl).b(.42,.12,.12,s*.88,.17,.0,K.bl);w.b(.16,.42,.03,s*.62,-.0,-.075,K.bl).b(.16,.42,.03,s*.62,-.0,.075,K.bl).b(.03,.42,.16,s*.71,0,0,K.bl)}motore(w,X-.2,.36,-.42,'x',1.05);motore(w,-.42,.36,-.42,'x',.9,'#c9ced3');w.m(ca);
    const z=new Pz(),zb=-3.42;z.c(.15,1.5,0,.5,zb,'#eef3f6','x',.15,32).c(.03,1.75,0,.5,zb,CR,'x');for(const s of[-1,1])z.b(.06,.62,.3,s*.84,.31,zb,c).b(.2,.02,.4,s*.84,.01,zb,c);z.b(1.7,.06,.06,0,.12,zb,c).c(.03,1.5,0,2.6,zb+.06,CR,'x');for(const s of[-1,1])z.t([s*.84,.6,zb],[s*.84,2.62,zb+.06],.06,c).t([s*.84,2.55,zb+.06],[s*1.02,2.55,Z0],.05,c);z.m(g);lastra(g,1.4,2,.006,0,1.6,zb+.1,M.blu);
    fo=(t,su)=>{const v=su_giu(t,.44,.475,.53,.56),y=Math.max(2.72,su+.14),gi=su_giu(t,.485,.512,.523,.54);const zz=P0*(1-v);o.position.set(0,y+(su+.01-y)*gi,zz);ca.position.z=zz;fg.visible=t<.52||t>.62}}
  // col foglio di copertura il braccio si ferma a metà ciclo: la corsa dei giri si divide in due
  const giri=t=>{const n=S.o.giri*2*PI,h=Math.round(S.o.giri/2)*2*PI;return fo?t<.5?h*lim(t,.1,.44):h+(n-h)*lim(t,.56,.9):n*lim(t,.1,.9)};
  g.userData={y0:.6,fisso:1,film(){const a=br.rotation.y,[x,z]=F;return[x*Math.cos(a)+z*Math.sin(a),car.position.y,-x*Math.sin(a)+z*Math.cos(a)]},anima(t,a,alto,on){const tt=on?t:0,su=.6+alto,n=S.o.giri*2*PI;br.rotation.y=-PI/2+giri(tt);const f=giri(tt)/n;car.position.y=.98+(alto-.65)*(1-Math.abs(1-2*f));pr?.(on?tra(t,.03,.09)*(1-tra(t,.955,.995))*(fo?1-su_giu(t,.44,.465,.535,.56):1):0,su);fo?.(tt,su);
    const q=sal(tt),F1=this.film();if(on&&t>=.9&&t<.955)lem(F1,[-ex,F1[1],ez]);else if(tt<=.1||t>=.955)lem(F1,q,.25,.2);else lem()}};return g};

Object.assign(R.MIE,{
  p700:{posa(S,q){const a=R.rulli(S)?1.3:.88,z=S.o.twin?2.8:2.57;return{...q,h:4.6,box:[q.box[0],1.15,S.o.twin?-z:-.95,z],ini:[[-1.15,a,0],[-.05,a,0]],pal:S.o.twin?[[0,1.72],[0,-1.72]]:[[0,1.6]]}},vista:()=>({az:-.9,el:.24}),ciclo:{az:-.75,el:.24,d:5,loc:[0,1.7,.8]}},
  irb:{posa(S,q){return{...q,h:3.6,box:[q.box[0],1.75,-1.3,2.62]}},vista:()=>({az:.32,el:.2}),ciclo:{az:.5,el:.2,d:6,loc:[.2,1.6,.8]}},
  prc:{posa(S,q){return{...q,h:4.45,box:[-6.3,4.85,-1.68,2.95],ini:[[-6.3,.75,0],[-2,2.72,0],[-1.05,2.72,0]],pal:[[0,1.52]]}},vista:()=>({az:.5,el:.2}),ciclo:{az:.38,el:.32,d:6.2,loc:[0,2.6,.9]}},
  psm:{posa(S,q){return{...q,h:4.63,box:[-6.4,2.25,-1.3,5.75],ini:[[-6.4,.55,0],[-3.9,1.66,0],[-1.45,1.66,0]],pal:[[0,4.1]]}},vista:()=>({az:.62,el:.26}),ciclo:{az:.45,el:.42,d:7.5,loc:[0,1.7,2.4]}},
  spw:{posa(S,q){return{...q,h:2.5,box:[-1,1,-1.85,S.o.rampa?1.95:1]}},vista:()=>({az:.72,el:.24}),ciclo:{az:-.35,el:.2,d:4,loc:[-.3,1,-.7]}},
  wrap35:{posa(S,q){return{...q,h:3.75,box:[-3.23,3.2,-2.45,.95]}},vista:()=>({az:.42,el:.18}),ciclo:{az:-.5,el:.25,d:3.6,loc:[-.1,1.1,-.8]}},
  wrap60:{posa(S,q){return{...q,h:4.8,box:[-2.4,2.4,S.o.top?-3.65:-2.95,2.45]}},vista:()=>({az:-.65,el:.16}),ciclo:{az:-.5,el:.25,d:4.6,loc:[0,1.2,.8]}}
});
})();
