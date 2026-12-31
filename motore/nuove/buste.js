// Buste e sacchetti già pronti, rifatti da vicino (31/12/2026): POUCH 1000 a giostra, POUCH 3000 in linea, FLEXI da bobina, SBS 2000, SBS 1200, semiautomatica DR.
// DR: quote dai due disegni del catalogo. Per le altre il catalogo non ha disegni: ingombri letti dalle foto con i parapetti da 1,1 m, indicativi.
(function(){
const T=THREE,R=REGOLE,{altre,Pz,M,K,gruppo,lastra,mat,lis,lim,motore,torretta,piede,piedino,bullone,cilindro,catena,avviso,griglia,aria,pannello,marchio,stemma,scala,parapetto,soppalco,dosatore,persona,quadro,ACC,TUBI,tronco,palco,anta,golfare,volantino,cassetta,bordo,bocca,ventosa,becchi,tra,su_giu}=MODELLI;
const RO=Math.PI/2,NA='#1b8a72',GC='#a9afb3',BR='#a8744c',SCU='#8f959b';
const BO={doypack:1,totani:.765,soffietti:.945,quadro:.85,doppio:.9,cuscino:.98},bordoBusta=(S,mis)=>mis.larg*(BO[S.o.sacco]||.95);   // larghezza della bocca, per stile
const ritto=o=>{o.rotation.order='YZX';o.rotation.set(0,RO,RO);return o};   // in piedi, lato largo lungo x
const togli=S=>S.o.aperta?()=>{}:anta;   // «Guarda dentro» toglie le ante intere, non solo i vetri

// ---------- pezzi comuni ----------
// cabina: zoccolo chiuso fino a by, montanti, testata, ante a vetro. buchi = campate senza anta, 'a0' davanti (z1), 'd0' dietro (z0), 'sx' e 'dx' ai capi
function cabina(p,v,S,xs,z0,z1,by,h,{c=K.in_,s=.06,te=.1,y0=.12,buchi=[],pan=c,cop=ACC,piedi=1,muro}={}){
  const porta=togli(S),x0=xs[0],x1=xs[xs.length-1],xm=(x0+x1)/2,l=x1-x0,zm=(z0+z1)/2,w=z1-z0;
  for(const [z,u,n] of[[z0,-1,'d'],[z1,1,'a']]){for(const x of xs){p.b(s,h-y0,s,x,(h+y0)/2,z,c);if(piedi)piedino(p,x,z,y0+.02,.055,SCU)}p.b(l,te,s,xm,h-te/2,z,c).b(l,s,s,xm,y0+s/2,z,c);
    xs.slice(1).forEach((b,i)=>{const a=xs[i],f=z+u*.012;if(by>y0+.2){p.b(b-a-s,by-y0-s,.02,(a+b)/2,(by+y0+s)/2,z,pan);bordo(p,a+s/2+.02,b-s/2-.02,y0+s+.03,by-.03,f,u)}if(muro===n){p.b(b-a-s,h-te-by,.012,(a+b)/2,(h-te+by)/2,z,K.ch);for(const y of[by+.06,h-te-.06])for(const x of[a+.12,b-.12])bullone(p,x,y,z-u*.008,'z',.008)}else if(!buchi.includes(n+i))porta(p,v,'x',a+s/2+.012,b-s/2-.012,by+.025,h-te-.015,z,u,{cer:i%2?-1:1,man:i%2?a+s/2+.09:b-s/2-.09})})}
  for(const [x,u,n] of[[x0,-1,'sx'],[x1,1,'dx']]){p.b(s,te,w,x,h-te/2,zm,c).b(s,s,w,x,y0+s/2,zm,c);if(by>y0+.2)p.b(.02,by-y0-s,w-s,x,(by+y0+s)/2,zm,pan);if(!buchi.includes(n))porta(p,v,'z',z0+s/2+.012,z1-s/2-.012,by+.025,h-te-.015,x,u,{cer:0})}
  if(by>y0+.2)p.b(l-.02,.02,w-.02,xm,by,zm,cop);else p.b(l,.03,w,xm,y0+.02,zm,cop);for(const x of xs.slice(1,-1))p.b(s*.8,s*.8,w,x,h-te/2,zm,c)}
// nastro con sponde forate, rulli ai capi e gambe
function tappeto(p,x0,x1,y,w,{c=NA,sp=K.in_,terra,h=.12,m}={}){const xm=(x0+x1)/2,l=x1-x0;p.b(l,.02,w,xm,y-.012,0,c);for(const s of[-1,1]){const z=s*(w/2+.016);p.b(l+.04,h,.02,xm,y-h/2+.012,z,sp);for(let x=x0+.12;x<x1-.05;x+=.24)p.c(.014,.006,x,y-h*.45,z+s*.012,K.ne,'z',.014,10)}
  for(const x of[x0,x1])p.c(.034,w,x,y-.036,0,K.sc,'z');if(terra!==undefined)for(const x of[x0+.18,x1-.18])for(const s of[-1,1])p.b(.05,y-h-terra+.02,.04,x,(y-h+terra)/2,s*w*.36,ACC).b(.12,.012,.1,x,terra+.008,s*w*.36,ACC);if(m)motore(p,x1-.15,y-.16,m*(w/2+.12),'z',.62)}
// scala inclinata a mano, sale da (xa,0) a (xb,h) con i corrimano tondi
function rampa(p,xa,xb,h,z,w,c=K.in_){const d=xb-xa,n=Math.round(h/.27),t=k=>[xa+d*k,h*k];for(const s of[-1,1]){const q=z+s*w/2;p.t([xa,.04,q],[xb,h,q],.035,c,.13);piedino(p,xa,q,.09,.05,K.ne);const e=Math.sign(d);p.tb([[xa-e*.02,.3,q],[xa-e*.2,.5,q],[xa-e*.1,.98,q],[xa+d*.5,h*.5+.92,q],[xb-e*.05,h+.98,q],[xb+e*.12,h+.9,q],[xb+e*.12,h+.05,q]],.018,c,8).tb([[xa-e*.1,.62,q],[xa+d*.5,h*.5+.5,q],[xb,h+.5,q]],.013,c,6);p.a([xa+d*.5,h*.5,q],[xa+d*.5,h*.5+.92,q],.014,c,8)}
  for(let i=1;i<=n;i++){const [x,y]=t(i/(n+.4));p.b(.17,.025,w,x,y,z,ACC)}}
// parapetto di tubo tondo piegato
function tondo(p,pt,y,c=K.in_){for(const h of[.55,1.08])pt.slice(1).forEach((b,i)=>{const a=pt[i];p.a([a[0],y+h,a[1]],[b[0],y+h,b[1]],h>1?.024:.017,c,10)});for(const [x,z] of pt){p.a([x,y,z],[x,y+1.08,z],.024,c,10);p.c(.026,.01,x,y+1.08,z,c,'y',.022,12)}pt.slice(1).forEach((b,i)=>{const a=pt[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=1;k<Math.round(l/.75);k++){const t=k/Math.round(l/.75);p.a([a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t,y+1.08,a[1]+(b[1]-a[1])*t],.017,c,8)}})}
// dal dosatore alla busta: tubo sotto il soppalco e cono di rame, come nella foto della POUCH 3000
function discesa(p,x,su,ym,LB){const a=ym+.95;if(su>a)p.c(.1,su-a+.02,x,(su+a)/2,0,K.in_,'y',.1,22).c(.115,.03,x,a+.1,0,K.gr,'y',.115,22);tronco(p,[x-.19,x+.19,-.17,.17,a],[x-LB*.3-.035,x+LB*.3+.035,-.095,.095,ym+.52],BR,.008);p.b(.42,.03,.38,x,a+.01,0,ACC);for(const s of[-1,1])p.b(.04,.3,.006,x,a-.2,s*.15,ACC,s*.17)}

// ---------- utensili delle stazioni: G ha l'origine sotto la busta, x lungo il flusso, z verso chi guarda. Ognuno rende la sua animazione ----------
// y = fondo della busta, top = trave da cui pendono, nk = collo da piegare (doppio fondo quadro), su = lato della meccanica
function utensili(S,mis,{y,top,nk=0,pinze=1,dz=-1}){
  const L=mis.lung,LG=mis.larg,al=mis.alt,LB=bordoBusta(S,mis),yl=y+L,ym=yl+nk,ap=(q,z)=>{const h=Math.min(top,ym+.24);q.b(.05,top-z+.05,.04,0,(top+z)/2,dz*.3,ACC).b(.05,.05,.64,0,h,0,ACC).b(.05,h-z+.05,.035,0,(h+z)/2,-dz*.3,ACC);return h};
  const U={L,LG,al,LB,yl,ym,
    apre(G){const k=new Pz(),r=gruppo(G);r.rotation.y=RO;const v=[-1,1].map(s=>ventosa(r,LB,s));const h=ap(k,ym);k.a([0,h,0],[0,ym+.17,0],.012,ACC,8).c(.012,.1,0,ym+.12,0,TUBI,'y',.03,12).tb([[0,h+.02,0],[.09,h+.1,.05*dz],[.05,top-.02,.25*dz]],.008,TUBI);cilindro(k,[0,ym,-.42],[0,ym,-.28],.02);cilindro(k,[0,ym,.42],[0,ym,.28],.02);k.m(G);
      return f=>{const a=su_giu(f,.1,.3,.6,.7),vi=1-su_giu(f,.02,.1,.62,.71);v.forEach((o,i)=>{const s=i?1:-1;o.position.set(s*(.004+LB*.24*a+.1*vi),ym-.03,0)})}},
    riempie(G){const r=gruppo(G),k=new Pz();r.rotation.y=RO;const b=gruppo(r),v=becchi(b,LB);k.b(.15,.3,LB*.6+.02,0,.14,0,K.gr).b(.19,.02,LB*.6+.07,0,.02,0,ACC);k.m(b);b.scale.x=Math.max(.5,Math.min(1,LB/.32));for(const s of[-1,1]){const q=new Pz();cilindro(q,[s*.13,.3,0],[s*.085,.0,0],.016);q.m(b)}
      return f=>{b.position.y=ym+.35-.13*su_giu(f,.04,.12,.56,.63);const w=su_giu(f,.12,.17,.48,.55);for(const o of v)o.rotation.z=o.userData.s*(.02+.13*w)}},
    // due palette battono sui fianchi e fanno scendere il prodotto
    batte(G){const v=[-1,1].map(s=>{const k=new Pz();k.b(LG*.6,L*.35,.012,0,0,s*.006,'#f4f1e8').b(.05,.05,.03,0,0,s*.025,K.gr);cilindro(k,[0,0,s*.24],[0,0,s*.04],.02);const o=k.m(G);o.position.y=y+L*.32;return[o,s]});return f=>{const c=su_giu(f,.04,.1,.6,.68);for(const [o,s] of v)o.position.z=s*(al*.5+.012+.07*(1-c)+(c>.9?.006*Math.sin(f*170):0))}},
    // rulli che scorrono sulla zip e la chiudono
    zip(G){const c=gruppo(G,0,y+L*.866,0),k=new Pz();for(const s of[-1,1])k.c(.02,.03,0,0,s*.023,'#f4f1e8','y').b(.03,.05,.02,0,.04,s*.03,K.gr).a([0,.06,s*.03],[0,.1,s*.2],.008,ACC,8);k.b(.05,.04,.44,0,.11,0,ACC);k.m(c);const q=new Pz();q.a([-LB*.7,y+L*.866+.13,.2],[LB*.7,y+L*.866+.13,.2],.011,'#dcdfe2',8);for(const s of[-1,1])q.b(.03,top-y-L*.866-.1,.03,s*LB*.7,(top+y+L*.866+.12)/2,.2,ACC);q.m(G);const m=LB/2-(pinze?.045:.01);
      return f=>{const t=tra(f,.08,.55),r=tra(f,.74,1);c.position.x=-m+2*m*(t-r);c.position.y=y+L*.866+.09*su_giu(f,.64,.72,.95,1)+(f<.72?0:0)}},
    // barre: calde con il teflon arancione, fredde con i tubi dell'acqua
    salda(G,freddo){const yq=yl-.022+nk*.55,l=LB-(pinze?.06:-.03),st=new Pz();ap(st,yq-.04);
      const b=[-1,1].map(s=>{const k=new Pz();k.b(l,.045,.032,0,0,s*.018,freddo?ACC:K.sc).b(l,.026,.004,0,0,s*.001,freddo?'#dcdfe2':K.ar);for(const e of[-1,1]){k.a([e*l*.28,0,s*.03],[e*l*.28,0,s*.36],.008,'#dcdfe2',8);st.b(.03,.05,.05,e*l*.28,yq,s*.3,K.gr).b(.05,.05,.04,e*l*.14,yq,s*.3,ACC);freddo?k.tb([[e*l*.4,.02,s*.02],[e*l*.42,.09,s*.08],[e*l*.3,.16,s*.2]],.007,TUBI):k.tb([[e*l*.44,0,s*.03],[e*l*.48,.05,s*.09],[e*l*.3,.12,s*.2]],.005,K.ar)}k.b(.07,.03,.02,0,.02,s*.044,K.gr);const o=k.m(G);o.position.y=yq;return[o,s]});
      for(const s of[-1,1])cilindro(st,[0,yq,s*.44],[0,yq,s*.33],.026);st.m(G);return f=>{const c=su_giu(f,.03,.1,.6,.68);for(const [o,s] of b)o.position.z=s*(.002+.055*(1-c))}},
    // marcatore: scrive la data sulla busta ancora vuota
    data(G){const k=new Pz(),h=y+L*.6;k.b(.09,.11,.12,0,h,.15,K.ne).b(.05,.05,.02,0,h,.082,ACC).b(.03,top-h,.03,0,(top+h)/2,.2,ACC).tb([[0,h+.05,.18],[.06,h+.2,.2],[.03,top-.05,.21]],.009,K.ne);k.m(G);return()=>{}},
    // lama che stende il collo di lato, con l'ugello della colla a fianco
    piega(G){const b=gruppo(G,0,yl+.004,0),k=new Pz();k.b(LB+.02,nk+.02,.008,0,nk/2+.012,.01,ACC).b(LB*.5,.03,.03,0,nk+.03,.02,K.gr);k.m(b);const q=new Pz();for(const s of[-1,1])q.b(.03,top-yl-nk,.03,s*(LB/2+.07),(top+yl+nk)/2,.1,ACC).c(.016,.05,s*(LB/2+.055),yl+.01,.04,ACC,'x');q.b(LB+.18,.04,.04,0,top,.1,ACC).c(.012,.12,-LB*.2,yl+nk+.12,-.1,K.ne,'y',.018).b(.05,.08,.05,-LB*.2,yl+nk+.21,-.1,K.ar);q.m(G);
      return f=>{b.rotation.x=.8-(.8+1.5)*su_giu(f,.06,.36,.52,.68)}},
    // piastra calda che preme la testa piegata
    preme(G){const k=new Pz();k.b(LB+.02,.03,Math.max(.06,al*.8),0,.018,0,K.sc).b(LB+.01,.004,Math.max(.05,al*.76),0,.002,0,K.ar).b(.1,.05,.08,0,.055,0,ACC).a([0,.08,0],[0,.36,0],.013,'#dcdfe2',8);for(const s of[-1,1])k.a([s*LB*.34,.03,0],[s*LB*.34,.36,0],.008,'#dcdfe2',8);const o=k.m(G),q=new Pz();q.b(LB+.06,.05,.09,0,yl+.36,0,ACC).c(.035,.22,0,yl+.5,0,'#cacfd4').c(.042,.02,0,yl+.61,0,K.ne).b(.04,Math.max(.05,top-yl-.38),.04,.09,(top+yl+.38)/2,-.03,ACC);q.m(G);return f=>{o.position.y=yl+.006+.09*(1-su_giu(f,.05,.16,.58,.68))}}};
  return U}

// ---------- braccio che prende la busta vuota dal magazzino e la mette in piedi in stazione ----------
// zc,yc = centro della busta nel magazzino; phi = quanto è coricata (-90° sul nastro, meno sullo scivolo); s = faccia presa dalle ventose
function preleva(g,B,{x,y,L,LB,zc,yc,phi,s,alza,trave}){
  const A=gruppo(g),k=new Pz();for(const i of[-1,1])for(const h of[.05,.3])k.c(.024,.02,i*LB*.26,L*h,s*.012,TUBI,'z',.013,14).a([i*LB*.26,L*h,s*.02],[i*LB*.26,L*h,s*.07],.007,ACC,8);for(const h of[.05,.3])k.b(LB*.66,.03,.02,0,L*h,s*.08,ACC);k.b(.035,L*.25+.12+(alza?.3:0),.025,0,L*.17+(alza?.18:.04),s*.1,ACC).tb([[LB*.26,L*.3,s*.07],[LB*.4,L*.45,s*.12],[.02,L*.5,s*.11]],.007,TUBI);if(!alza)k.a([0,L*.1,s*.1],[0,L*.1,s*.26],.018,ACC,10).b(.16,.05,.05,0,L*.1,s*.27,K.gr);k.m(A);
  const zeta=t=>[zc*(1-t),yc+(y+L/2-yc)*t+(phi<-1?.1*Math.sin(t*Math.PI):.04*Math.sin(t*Math.PI)),phi*(1-t)],metti=(o,t,d,u=0)=>{const [z,h,a]=zeta(t);o.rotation.x=a;o.position.set(x,h+u-Math.sin(a)*d*s,z+Math.cos(a)*d*s)};
  return f=>{metti(B,tra(f,.24,.54),0);const via=tra(f,.6,.67),d=.1*(via+1-tra(f,.06,.2)),su=alza?alza*su_giu(f,.64,.74,.92,1):0;metti(A,f<.58?tra(f,.24,.54):1-tra(f,.74,.93),d*(f<.6?1:1),su)}}

// ---------- linea a passo: catena ad anello con pinze (o tasche) che portano le buste da una stazione all'altra ----------
// posti: j=0 è l'uscita, j=n il prelievo. ruoli[j] = utensile. Mentre gli utensili lavorano la catena è ferma
function linea(g,p,S,mis,sacco,{y,pa,n,xe=-.3,ruoli,jr,terra,top,dz=-1,tasca=0,nk=0,arriva}){
  const U=utensili(S,mis,{y,top,nk,pinze:!tasca,dz}),{L,LG,al,LB,yl,ym}=U,X=j=>xe-j*pa,ra=pa/Math.PI,zf=tasca?al/2+.05:.17,yc=tasca?y+Math.min(.14,L*.25):yl-.06,tz=new Pz(),xa=X(n),l=n*pa,xm=(xa+xe)/2,anime=[],ja=jr+1;
  // catena, pignoni, guida e colonne: stanno dietro le buste
  for(const z of[zf,zf+2*ra])tz.b(l,.035,.014,xm,yc,dz*z,K.ne);for(const x of[xa,xe]){tz.c(ra-.012,.03,x,yc,dz*(zf+ra),ACC,'y',ra-.012,28).c(.028,.16,x,yc-.04,dz*(zf+ra),K.sc);const e=x===xa?-1:1;for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI;tz.b(ra*.42,.035,.014,x+e*Math.sin(a)*ra,yc,dz*(zf+ra-Math.cos(a)*ra),K.ne,0,dz*e*-a)}}
  tz.b(l-.1,.05,Math.max(.04,2*ra-.06),xm,yc-.05,dz*(zf+ra),ACC);for(let x=xa+.25;x<xe;x+=.9)tz.b(.07,yc-.07-terra,.07,x,(yc-.07+terra)/2,dz*(zf+ra),ACC).b(.16,.014,.16,x,terra+.01,dz*(zf+ra),ACC);motore(tz,xe-.35,yc-.24,dz*(zf+ra),'y',.85);tz.m(g);
  // porta-buste: due bracci con le pinze ai bordi, oppure una tasca di alluminio aperta davanti
  const anello=gruppo(g);anello.scale.z=-dz;const k=new Pz(),N=2*n+2,dita=[];
  if(tasca){const h=Math.min(.3,L*.55),q=h/2+y+.02-yc;k.b(.12,.05,.03,0,0,.012,ACC);for(const s of[-1,1]){k.b(.01,h,al+.015,s*(LG/2+.01),q,zf+.004,ACC).b(.055,h,.01,s*(LG/2-.014),q,zf-al/2-.012,ACC).b(.02,.03,al*.9,s*(LG/2+.022),q-h*.3,zf,K.gr).b(.02,.03,al*.9,s*(LG/2+.022),q+h*.3,zf,K.gr);k.b(LG/2+.01,.03,.016,s*LG/4,0,zf-al/2-.022,ACC)}}
  else{k.b(.13,.055,.045,0,0,.018,ACC).b(.05,.03,.05,0,.04,.02,K.gr);for(const s of[-1,1])k.a([s*.045,0,.03],[s*(LB/2+.012),0,zf-.05],.011,'#cacfd4',10).b(.026,.045,.06,s*(LB/2+.014),0,zf-.03,ACC).b(.034,.034,.01,s*(LB/2-.006),0,zf-.008,K.ne)}
  const corpo=k.m(),dito=s=>{const q=new Pz();q.b(.009,.034,.034,s*.005,0,.004,ACC).b(.036,.034,.01,-s*.014,0,.019,K.ne);return q.m()},D=tasca?[]:[-1,1].map(dito);
  const carri=[...Array(N)].map((_,i)=>{const c=gruppo(anello);c.add(i?corpo.clone():corpo);D.forEach((d,j)=>{const s=j?1:-1,o=i?d.clone():d;o.position.set(s*(LB/2+.022),0,zf-.01);c.add(o);dita.push([o,s,i])});return c});
  // buste: ognuna è un gruppo con l'origine a metà altezza; il collo da piegare sta sopra
  const buste=[];for(let j=1;j<=n;j++){const b=gruppo(g),o=ritto(sacco());b.add(o);let c=null;if(nk){c=gruppo(b,0,L/2,0);lastra(c,LB,nk,.004,0,nk/2,0,mat(S.col))}buste[j]=[b,o,c]}
  const colli=[ja,jr].map(j=>{const r=gruppo(g);r.rotation.y=RO;return[bocca(r,LB,nk+.11,S.col),r,j]});
  ruoli.forEach((nomi,j)=>{for(const nome of[].concat(nomi||[])){const G=gruppo(g,X(j),0,0);anime.push(nome==='freddo'?U.salda(G,1):U[nome](G))}});
  const jp=ruoli.findIndex(r=>[].concat(r||[]).includes('piega')),prende=arriva(buste[n][0],{x:X(n),X,U});
  return{U,X,anima:f=>{const m=tra(f,.72,1);
    carri.forEach((c,i)=>{const u=(i+m)%N;let a=0,x=xe,z=0;if(u<=n)x=xa+u*pa;else if(u<n+1)a=Math.PI*(u-n);else if(u<=2*n+1){a=Math.PI;x=xe-(u-n-1)*pa}else{a=Math.PI*(u-2*n);x=xa}c.rotation.y=a;c.position.set(x+ra*Math.sin(a),yc,-zf-ra+ra*Math.cos(a))});
    // la pinza chiude quando la busta è in stazione e apre in uscita, prima di girare
    for(const [o,s,i] of dita){const j=n-i,chiuso=j<1||j>n?0:j===n?tra(f,.54,.6):j===1?1-tra(f,.93,1):1;o.rotation.y=s*1.25*(1-chiuso)}
    for(let j=1;j<=n;j++){const [b,o,c]=buste[j],pn=j>ja?.09:j===ja?.09+.2*tra(f,.12,.32):j===jr?.29+.71*tra(f,.14,.52):1;o.scale.y=pn;if(j<n||f>.58){b.rotation.x=0;b.position.set(X(j)+pa*m,y+L/2,0)}else prende(f);
      if(c){c.visible=j>ja||j<jr||(j===ja&&f<.12)||(j===jr&&f>.69);c.rotation.x=j<jp?-1.54:j===jp?-1.54*tra(f,.12,.36):0}}
    if(f>.58)prende(f);
    for(const [o,r,j] of colli){const a=j===ja?tra(f,.1,.3)*(1-.2*m):(.8+.2*tra(f,0,.08))*(1-tra(f,.6,.7));o.visible=a>.02;o.userData.apri(a);r.position.set(X(j)+(j===ja?pa*m:0),ym-nk-.105,0)}
    for(const a of anime)a(f)}}}

// ---------- MF POUCH 3000 ----------
altre.pouch3000=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),y=.78,pa=.4,n=8,W=.62,H=2.12,by=.42,xf=-.3-5*pa,L=mis.lung,LG=mis.larg,hp=2.95;
  cabina(p,v,S,[-4,-2.95,-1.85,-.75,.35],-W,W,by,H,{pan:GC,s:.05,buchi:['sx','dx'],muro:'d'});for(const x of[-4,-2.95])p.b(.055,1.35,.03,x+(x<-3.5?.04:-.04),1.3,W+.04,K.gi).b(.02,1.3,.012,x+(x<-3.5?.04:-.04),1.3,W+.058,K.ne);
  for(const x of[-3.5,-2.4,-1.3])stemma(v,x,1.86,W+.006,.26);p.c(.075,.55,-3.3,H-.24,-.36,K.bl,'x').c(.05,.6,-3.3,H-.24,-.36,K.bl,'x');aria(p,-2.75,1.78,-W+.1);torretta(p,-3.95,H,-W+.05);
  // davanti in basso: basamento con le gambe a triangolo, tubi dell'aria, cartello
  for(const x of[-3.4,-1.5])for(const s of[-1,1])p.l3([x-.3,by,s*(W+.02)],[x+.3,by,s*(W+.02)],[x,.1,s*(W+.02)],.02,GC);avviso(p,-3.1,.33,W+.03,.09);
  // retro: quadro e lamiera chiusa, come nella parte destra della foto
  {const q=new Pz(),d=gruppo(g);d.rotation.y=Math.PI;quadro(q,d,.75,W+.27,1.3,1.85,.4);q.m(d)}
  palco(p,-3.15,-.55,-1.2,1.2,hp,{puntone:.7,lato:'z0',varco:[-1.2,-.62]});scala(p,-.9,-1.3,hp,K.in_);stemma(g,-1.85,hp-.058,1.256,.2);stemma(g,-.494,hp-.058,0,.2,RO);dosatore(p,g,xf,hp+.02,.95,S.o.dosa);
  const zc=.2,ymg=.88;
  const li=linea(g,p,S,mis,sacco,{y,pa,n,jr:5,terra:by,top:H-.14,ruoli:[0,'freddo','salda','salda',S.o.zip?['batte','zip']:'batte','riempie','apre','data',0],arriva:(b,{x,U})=>preleva(g,b,{x,y,L,LB:U.LB,zc,yc:ymg+.02,phi:-RO,s:1})});discesa(p,xf,hp-.1,li.U.ym,li.U.LB);
  const q=new Pz(),d=gruppo(g);tappeto(q,-2.95,-.37,y,.2,{c:'#eef1f4',terra:by,h:.09,m:1});q.m(d);
  // magazzino: nastro verde lungo con le buste accavallate, sponde regolabili, basamento basso
  const x0=-5.9,x1=li.X(n)+LG/2+.03,xm=(x0+x1)/2,w=L+.06,b=new Pz(),B=gruppo(g,0,0,zc);tappeto(b,x0,x1,ymg-.02,w,{sp:K.ch,h:.17});
  for(const s of[-1,1]){b.b(x1-x0-.6,.1,.014,xm-.1,ymg+.06,s*(w/2-.012),BR);for(const x of[-5.4,-4.9,-4.3]){b.b(.03,.34,.02,x,ymg+.06,s*(w/2+.04),ACC).a([x,ymg+.16,s*(w/2+.05)],[x,ymg+.16,s*(w/2-.03)],.008,ACC,8).c(.02,.03,x,ymg+.16,s*(w/2+.07),K.ne,'z')}for(const x of[-5.45,-4.55])b.b(.13,.018,.03,x,ymg-.08,s*(w/2+.045),K.ne)}volantino(b,-4.2,ymg-.1,w/2+.07,.075);stemma(B,-5,ymg-.09,w/2+.03,.15);
  b.b(1.75,.1,w-.05,-5,.42,0,GC);for(let x=-5.8;x<-4.2;x+=.1)b.b(.06,.012,w-.1,x,.475,0,K.sc);for(const x of[-5.6,-4.4])for(const s of[-1,1]){b.l3([x-.24,.4,s*(w/2-.04)],[x+.24,.4,s*(w/2-.04)],[x,.1,s*(w/2-.04)],.03,GC);piedino(b,x,s*(w/2-.04),.12,.06,SCU);b.l3([x-.1,ymg-.18,s*(w/2)],[x+.1,ymg-.18,s*(w/2)],[x,.46,s*(w/2)],.016,K.ch)}motore(b,-5.75,ymg-.2,-w/2-.1,'z',.8);b.b(.36,.12,.2,-4.75,ymg+.36,0,ACC).b(.04,.3,.04,-4.75,ymg+.22,-w/2-.02,ACC).b(.04,.04,w/2+.02,-4.75,ymg+.36,-w/4,ACC).c(.05,.12,-4.75,ymg+.46,0,K.ch).c(.03,w*.6,-4.75,ymg+.09,0,K.sc,'z');
  {const xn=li.X(n);for(let i=0;i<34;i++){const x=xn-i*.05;if(x<x0+.2)break;b.b(LG*.97,.003,L*.97,x-.002,ymg-.002+.012*(i?1:0)+(i%2)*.001,0,i%2?'#ffffff':S.col,0,0,i?.045:0)}}b.m(B);
  // pulsantiera su piantana a rotelle
  p.b(.5,.05,.4,.55,.12,1.35,K.in_).b(.07,.85,.07,.55,.55,1.3,K.in_);for(const i of[-1,1])for(const s of[-1,1])p.c(.04,.03,.55+i*.2,.05,1.35+s*.15,TUBI,'z');pannello(p,g,.55,1.17,1.36,{l:.46});p.tb([[.55,.2,1.2],[.4,.04,1],[.3,.03,.5],[-.1,.1,-W]],.018,K.ne);
  p.m(g);v.visible=!S.o.aperta;g.userData.anima=li.anima;return g};

// ---------- SBS 2000 ----------
altre.sbs2000=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),y=.92,pa=.38,n=9,W=.6,H=2.12,by=.44,L=mis.lung,LG=mis.larg,al=mis.alt,X=j=>-.3-j*pa,jr=7,xf=X(jr),xm=X(n),nk=S.o.sacco==='doppio'?Math.min(.1,al*.75):0,x0=-4.2,x1=.35;
  cabina(p,v,S,[x0,xm+.42,-1.95,-.78,x1],-W,W,by,H,{c:SCU,s:.085,te:.11,cop:SCU,buchi:['a0','dx'],muro:'d',piedi:0});for(const x of[x0+.05,-1.95,x1-.05])for(const s of[-1,1])p.b(.2,.02,.2,x,.02,s*W,SCU).b(.09,.12,.09,x,.07,s*W,SCU);
  for(const x of[-2.95,-1.62,-.45])marchio(v,x,1.92,W+.016,.24);avviso(p,-3.55,.3,W+.012,.1);
  // davanti alla prima campata: vetro accanto allo scivolo
  togli(S)(p,v,'x',x0+.05,xm-LG/2-.09,by+.03,H-.13,W,1,{cer:0});
  // colonna di dosaggio sul tetto: coclea verticale con cono, oppure pesatrice su un telaio
  if(S.o.dosa==='coclea'){dosatore(p,g,xf,H+.24,.72,'coclea');p.b(1.05,.06,.5,xf-.3,H+.03,0,SCU).b(.12,1.1,.14,xf-.36,H+.58,-.1,SCU);for(let i=0;i<4;i++)p.tb([[xf-.42,H+1.1,-.18],[xf-.5+.02*i,H+.8,-.22],[xf-.48+.03*i,H+.35,-.2],[xf-.5+.03*i,H+.04,-.2]],.011,i%2?TUBI:K.ar,5)}
  else{p.b(1.15,.06,1.1,xf,H+.1,0,SCU);for(const s of[-1,1])p.b(.07,.12,1.1,xf+s*.5,H+.03,0,SCU);dosatore(p,g,xf,H+.13,.8,S.o.dosa)}
  const tilt=-.42,zc=.27,yc=y+L/2+.05;
  const li=linea(g,p,S,mis,sacco,{y,pa,n,jr,terra:by,top:H-.13,tasca:1,nk,ruoli:[0,0,'freddo',nk?'preme':'salda',nk?'piega':'data',nk?'salda':'batte','batte','riempie','apre',0],arriva:(b,{x,U})=>preleva(g,b,{x,y,L,LB:U.LB,zc,yc,phi:tilt,s:-1,alza:L*.55+.12})});discesa(p,xf,H+.02,li.U.ym,li.U.LB);
  tappeto(p,X(n)-.2,X(1)-.2,y,Math.min(.12,al),{c:'#dcdfe2',terra:by,h:.07});tappeto(p,X(1)-.18,-.37,y,.2,{c:K.ne,terra:by,m:1});
  p.b(.62,.42,.1,-1.35,1.55,-W+.07,K.ch).b(.54,.34,.02,-1.35,1.55,-W+.13,K.gr);for(let i=0;i<9;i++)p.b(.035,.12,.03,-1.55+i*.05,1.58,-W+.15,i%3?K.ne:K.ba).tb([[-1.55+i*.05,1.5,-W+.16],[-1.53+i*.05,1.36,-W+.2],[-1.6+i*.03,1.27,-W+.1]],.006,TUBI,5);catena(p,[[-2.35,1.3,-W+.1],[-2.35,1.7,-W+.1],[-2.25,1.82,-W+.1],[-2.15,1.7,-W+.1],[-2.15,1.42,-W+.1]],.07,.035);p.tb([[xf-.35,H-.12,-.4],[xf-.42,1.8,-.36],[xf-.3,1.6,-.3],[xf-.2,1.72,-.2]],.04,'#eef1f4',10);
  scivolo(p,g,S,{x:xm,zc,yc,tilt,L,LG,fuori:W+.5,terra:by,q:1,c:SCU});
  // pannello sul braccio, a destra in alto
  pannello(p,g,x1+.42,1.52,W+.1,{ry:.25,l:.46});p.a([x1-.02,H-.08,W-.05],[x1+.42,H-.08,W+.09],.045,K.ch,14).a([x1+.42,H-.08,W+.09],[x1+.42,1.74,W+.09],.045,K.ch,14).c(.065,.13,x1+.42,H-.08,W+.09,ACC,'y',.065,16).c(.07,.12,x1-.02,H-.06,W-.05,K.ne);torretta(p,x1-.08,H,W-.12);
  p.m(g);v.visible=!S.o.aperta;g.userData.anima=li.anima;return g};
// scivolo inclinato dei sacchetti vuoti: stanno in piedi uno dietro l'altro, la spinta è il loro peso. q = lato della macchina
function scivolo(p,g,S,{x,zc,yc,tilt,L,LG,fuori,terra,q,c}){
  const t=Math.abs(tilt),d=gruppo(g,x,yc,q*zc),b=new Pz(),l=(fuori-zc)/Math.cos(t),i=.5;d.rotation.order='YXZ';d.rotation.y=q>0?0:Math.PI;d.rotation.x=-t;
  b.b(LG+.08,.02,l+.06,0,-L/2-.012,l/2-.02,ACC);for(const s of[-1,1]){b.b(.014,Math.min(.2,L*.5),l,s*(LG/2+.02),-L/2+Math.min(.1,L*.25),l/2+.03,ACC).b(.03,.05,l+.1,s*(LG/2+.035),-L/2-.03,l/2,c).a([s*(LG/2+.035),-L/2+.01,l*.3],[s*(LG/2+.035),L*.3,l*.3],.01,ACC,8);b.c(.02,.03,s*(LG/2+.05),-L/2+.1,l*.55,K.ne,'x');b.b(.012,.06,.03,s*(LG/2-.004),L*.3,-.006,ACC)}
  const nb=Math.floor((l-.16)/.011);for(let k=1;k<nb;k++)b.b(LG*.96,L*.97,.003,0,0,k*.011,k%2?'#ffffff':S.col);const z=nb*.011+.02;b.b(LG*.8,L*.6,.02,0,-L*.1,z,ACC).b(.05,.05,.12,0,-L/2+.05,z+.05,K.gr);b.b(LG+.12,.17,.2,0,-L/2-.02,l+.02,ACC);b.c(.028,.04,LG*.35,-L/2-.02,l+.14,K.ne,'z');avviso(b,0,-L/2-.01,l+.122,.09);b.m(d);
  // mensola che lo regge, con la vite di regolazione
  const zz=q*(fuori-.12),yy=yc-L/2*Math.cos(t)+(fuori-zc)*Math.sin(t)-.17;p.b(.1,Math.max(.1,yy-terra+.15),.08,x,(yy+terra-.15)/2,q*(zc+.42),c).t([x,yy-.02,q*(zc+.42)],[x,yy+.02,zz],.06,c);motore(p,x+.1,terra+.05,q*(zc+.44),'x',.5,ACC)}

// ---------- SBS 1200: chi lavora sta dietro (-z), come nella foto, dove il flusso va verso sinistra ----------
altre.sbs1200=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),y=.82,pa=.52,n=8,W=.68,H=2.1,by=.16,L=mis.lung,LG=mis.larg,al=mis.alt,X=j=>-.3-j*pa,jr=6,xf=X(jr),nk=S.o.sacco==='doppio'?Math.min(.13,al*.75):0,x0=-4.95,x1=.4,hp=2.62,LA='#9aa1a6';
  cabina(p,v,S,[x0,-3.75,-2.65,-1.3,x1],-W,W,by,H,{s:.075,te:.09,buchi:['d0','dx'],muro:'a',piedi:0});for(const x of[x0+.04,-2.2,x1-.04])for(const s of[-1,1])p.b(.2,.02,.2,x,.02,s*W,K.in_).b(.09,.1,.09,x,.07,s*W,K.in_);
  togli(S)(p,v,'x',x0+.05,X(n)-LG/2-.1,by+.03,H-.11,-W,-1,{cer:0});for(const x of[-.4,-1.75,-2.6,-4.3])p.c(.05,.12,x,H+.06,.1,ACC);
  for(const [a,b] of[[x0,-2.65],[-2.65,x1]])for(const z of[-.32,.32])p.b(b-a,.05,.05,(a+b)/2,by+.05,z,ACC);for(const x of[-4,-3,-2,-1])p.b(.05,.05,1.3,x,by+.05,0,ACC);
  // soppalco grigio imbullonato, fascia e parapetto arancioni, pesatrice chiusa nella sua cabina di vetro
  const [s0,s1,zz]=[xf-1.05,xf+1.2,1.24],sm=(s0+s1)/2,ve=gruppo(g);soppalco(p,s0,s1,-zz,zz,hp,LA,K.ar,1);for(const z of[-zz,zz])p.b(s1-s0+.12,.27,.03,sm,hp+.15,z+Math.sign(z)*.05,K.ar);for(const x of[s0,s1])p.b(.03,.27,2*zz+.1,x+Math.sign(x-sm)*.06,hp+.15,0,K.ar);
  dosatore(p,g,xf,hp+.08,.86,S.o.dosa);const alto=hp+(S.o.dosa==='multi'?1.62:S.o.dosa==='coclea'?2.5:2.35),lw=.84,cx=S.o.dosa==='multi'?xf:xf-.24;
  for(const x of[-1,0,1])for(const z of[-1,0,1])if(x||z)p.b(.05,alto-hp,.05,cx+x*lw,(alto+hp)/2,z*lw,ACC);for(const h of[hp+.72,alto])for(const s of[-1,1])p.b(2*lw,.05,.05,cx,h,s*lw,ACC).b(.05,.05,2*lw,cx+s*lw,h,0,ACC);for(const s of[-1,1]){lastra(ve,2*lw,alto-hp,.006,cx,(alto+hp)/2,s*lw,MODELLI.vetro3);lastra(ve,.006,alto-hp,2*lw,cx+s*lw,(alto+hp)/2,0,MODELLI.vetro3)}p.b(2*lw,.02,2*lw,cx,alto+.02,0,ACC);for(const [x,z] of[[-.6,-.6],[.6,-.6],[0,.2],[-.55,.6]])p.c(.045,.22,cx+x,alto+.12,z,ACC);for(const x of[-.45,.4])marchio(g,cx+x,alto-.17,-lw-.03,.26,Math.PI);marchio(g,cx-lw-.03,alto-.17,-.3,.26,-RO);
  // scala gialla dietro, sale lungo il flusso
  {const q=1.24+.42;for(const s of[-1,1])p.t([s1+1.15,.05,q+s*.24],[s1-.02,hp,q+s*.24],.05,K.gi,.1);for(let i=1;i<10;i++)p.b(.16,.03,.46,s1+1.15-1.17*i/10,hp*i/10,q,K.gi);p.b(.7,.05,.5,s1-.35,hp+.02,q,K.gi)}
  const tilt=.62,zc=.3,yc=y+L/2+.06;
  const li=linea(g,p,S,mis,sacco,{y,pa,n,jr,terra:by,top:H-.12,tasca:1,nk,dz:1,ruoli:[0,'freddo',nk?'preme':'salda',nk?'piega':'data',nk?'salda':'batte','batte','riempie','apre',0],arriva:(b,{x,U})=>preleva(g,b,{x,y,L,LB:U.LB,zc:-zc,yc,phi:tilt,s:1,alza:L*.55+.14})});discesa(p,xf,hp-.1,li.U.ym,li.U.LB);
  scivolo(p,g,S,{x:X(n),zc,yc,tilt,L,LG,fuori:W+.52,terra:.42,q:-1,c:ACC});
  const u=Math.min(.18,al);tappeto(p,X(n)-.24,X(3)+.2,y,u,{c:'#eef1f4',terra:by,h:.1});tappeto(p,X(3)+.24,-.37,y,Math.max(.2,u),{c:K.bl,terra:by,h:.14});for(const x of[-1.35,-.95,-.45])motore(p,x,y-.22,-.26,'x',.72,ACC);
  // guide bianche che stringono i soffietti, scarico degli scarti, tubi
  for(const s of[-1,1])p.b(1.3,.03,.02,(X(5)+X(3))/2,y+L*.62,s*(al/2+.02),'#f4f1e8');for(const x of[X(5)+.26,X(4)+.26,X(3)+.2])for(const s of[-1,1])p.a([x,y+L*.62,s*(al/2+.03)],[x,y+L*.62,s*.34],.009,ACC,8).b(.04,y+L*.62-by,.04,x,(y+L*.62+by)/2,s*.36,ACC);
  p.b(.4,.012,.42,-2.5,.5,-.3,ACC,-.7).b(.012,.2,.4,-2.7,.56,-.3,ACC).b(.012,.2,.4,-2.3,.56,-.3,ACC);catena(p,[[-1.9,1.15,.5],[-1.9,1.62,.5],[-1.8,1.76,.5],[-1.7,1.62,.5],[-1.7,1.3,.5]],.07,.035);aria(p,-3.4,1.6,.55);for(let i=0;i<4;i++)p.tb([[-1.2,.24,-.5-.03*i],[-.7,.23,-.52-.03*i],[-.2,.25,-.48-.03*i],[.2,.4,-.4-.03*i]],.012,[K.ar,K.gi,TUBI,'#d9d2bd'][i],5);
  // cofano lungo sulla piegatura e saldatura della testa: con «Guarda dentro» si leva
  if(!S.o.aperta){const h=li.U.yl+.1,k=new Pz();k.b(1.35,.3,.44,X(2),h+.17,.02,K.in_).b(1.3,.03,.36,X(2),h+.335,.02,ACC);k.m(g);const q=new Pz(),d=gruppo(g,X(2),0,-.2);d.rotation.y=Math.PI;for(const [x,y] of[[.45,h+.2],[.45,h+.09],[-.1,h+.2],[-.1,h+.09],[-.5,h+.2]])avviso(q,x,y,.003,.085);q.m(d)}
  p.l3([X(4)+.1,li.U.yl+.02,-.06],[X(4)+.1,li.U.yl+.14,-.2],[X(3)-.1,li.U.yl+.02,-.03],.006,K.ar);
  // due schermi sul braccio e condizionatore del quadro in testa
  {const xa=S.o.aperta?x1-.04:-1.3,x=xa+(S.o.aperta?.42:-.45),e=Math.sign(xa-x),z=-W-.36,q=new Pz(),d=gruppo(g,x,1.42,z);d.rotation.y=Math.PI;q.b(.72,.56,.1,0,0,0,K.bi).b(.74,.58,.05,0,0,-.03,ACC);for(const h of[.12,-.12]){q.b(.3,.19,.01,-.12,h,.052,K.ne).b(.25,.145,.006,-.12,h,.058,'#7fc4ee')}for(let i=0;i<4;i++)for(const s of[0,1])q.c(.014,.016,.13+s*.08,.17-i*.075,.055,[K.ve,K.bl,K.gi,K.ne][(i+s)%4],'z');q.c(.03,.03,.28,-.2,.06,K.ro,'z').c(.045,.006,.28,-.2,.052,K.gi,'z');q.m(d);p.a([x,1.7,z],[x,1.98,z],.045,K.ch,14).a([x,1.96,z],[x+e*.35,1.96,z+.1],.045,K.ch,14).c(.07,.14,x+e*.4,1.97,z+.12,K.sc).t([x+e*.4,1.97,z+.12],[xa,1.97,-W],.09,K.sc)}   // con «Guarda dentro» il braccio è girato verso l'uscita
  p.b(.02,H-.35,2*W-.15,x1+.02,H/2+.12,.42,K.in_).b(.2,.85,.42,x1+.14,1.35,-.36,K.ch);{const q=new Pz(),d=gruppo(g,x1+.14,1.1,-.36);d.rotation.y=Math.PI;griglia(q,0,0,.213,.14,.24);q.m(d)}torretta(p,x1-.1,H,.5);
  p.m(g);v.visible=!S.o.aperta;g.userData.anima=li.anima;return g};

// ---------- MF POUCH 3000 FLEXI: ad angolo come nella foto (la formatura arriva da davanti), oppure in linea ----------
let dritta=0;   // il primo piano segue la disposizione
altre.flexi=(S,mis,G,sacco)=>{
  dritta=S.o.pianta==='linea';
  const AN=S.o.pianta!=='linea',g=gruppo(),p=new Pz(),v=gruppo(g),y=.78,pa=.4,n=8,W=.62,H=2.1,by=.16,X=j=>-.3-j*pa,xf=X(5),xn=X(n),L=mis.lung,LG=mis.larg,hp=2.9,e=.36,BI='#e9ecef';
  cabina(p,v,S,[xn-.52,xn+.52,-1.95,-.75,.35],-W,W,by,H,{s:.05,te:.08,buchi:AN?['a0','dx']:['sx','dx'],muro:'d'});for(const x of[-2.45,-1.3])stemma(v,x,1.84,W+.006,.27);stemma(v,-.2,1.84,W+.006,.27);
  for(const z of[-.35,.35])p.b(.85-xn,.05,.05,(xn+.2)/2-.1,by+.05,z,ACC);catena(p,[[xn+.1,H,-.4],[xn+.2,H+.2,-.4],[xn+.45,H+.22,-.4],[xn+.6,H,-.4]],.08,.04);motore(p,xn+.3,H+.12,-.1,'x',.9);torretta(p,.25,H,-W+.1);aria(p,-1.6,.5,W-.12);aria(p,-2.7,1.72,-W+.1);p.c(.06,.5,-1.2,1.86,-W+.12,K.bl,'x');
  palco(p,-2.92,-.5,-1.25,1.25,hp,{puntone:.7,lato:'z0',varco:[-1.15,-.57]});scala(p,-.86,-1.35,hp,K.in_);stemma(g,-1.7,hp-.058,1.306,.2);dosatore(p,g,xf+.04,hp+.02,.84,S.o.dosa);
  const li=linea(g,p,S,mis,sacco,{y,pa,n,jr:5,terra:by,top:H-.12,ruoli:[0,'freddo','salda','salda',S.o.zip?['batte','zip']:'batte','riempie','apre',0,0],arriva:(b,{U})=>{
    // la busta appena tagliata passa dal nastro di film alla catena: ad angolo il braccio la gira di un quarto, in linea la porta avanti
    const P=gruppo(g,AN?xn+e:xn,0,AN?e:0),k=new Pz(),c=AN?-e:0,ya=y+L*.72;for(const s of[-1,1])k.c(.022,.02,c+s*U.LB*.27,ya-.05,c+.012,TUBI,'z',.012,14).a([c+s*U.LB*.27,ya-.05,c+.02],[c+s*U.LB*.27,ya-.05,c+.07],.007,ACC,8);k.b(U.LB*.68,.03,.02,c,ya-.05,c+.08,ACC);
    if(AN)k.t([c,ya-.05,c+.09],[-.04,ya-.05,-.02],.04,ACC).c(.05,.14,0,ya-.05,0,K.gr);else k.b(.03,L*.45,.03,c,ya+L*.17,.1,ACC).b(.05,.05,.3,c,ya+L*.4,-.02,ACC);k.m(P);if(AN)p.c(.035,H-by-.1,xn+e,(H+by)/2,e,'#dcdfe2','y',.035,16).b(.16,.02,.16,xn+e,by+.02,e,ACC);else p.b(.7,.05,.06,xn-.2,ya+L*.4+.04,-.16,ACC);
    const metti=(o,t,d)=>{if(AN){const a=RO*(1-t),x=-e,z=-e+d;o.position.set(xn+e+x*Math.cos(a)+z*Math.sin(a),o.position.y,e-x*Math.sin(a)+z*Math.cos(a));o.rotation.y=a}else o.position.set(xn-.45*(1-t),o.position.y,d)};
    return f=>{const t=f<.58?tra(f,.16,.5):1-tra(f,.68,.95),d=.07*(tra(f,.6,.66)-tra(f,.95,1));if(f<=.58){b.position.y=y+L/2;b.rotation.x=0;metti(b,t,0)}else b.rotation.y=0;if(AN){const a=RO*(1-t);P.rotation.y=a;P.position.set(xn+e+d*Math.sin(a),0,e+d*Math.cos(a))}else P.position.set(xn-.45*(1-t),0,d)}}});
  discesa(p,xf,hp-.1,li.U.ym,li.U.LB);{const q=new Pz(),d=gruppo(g);tappeto(q,-2.7,-.37,y,.2,{c:'#eef1f4',terra:by,h:.09,m:1});q.m(d)}
  // uscita: nastro lungo in un cassone di acciaio con la testata scura
  for(const s of[-1,1]){p.b(1.78,.42,.03,1.29,.53,s*.27,K.in_);bordo(p,.45,2.1,.36,.7,s*.287,s);for(const x of[.55,2.05])piedino(p,x,s*.22,.33,.06,SCU)}p.b(.06,.46,.5,2.2,.5,0,K.ne);marchio(g,2.232,.56,0,.3,RO);for(const x of[.55,2.05])p.b(.06,.05,.5,x,.34,0,SCU);
  // pulsantiera inclinata sul montante del soppalco
  pannello(p,g,-.1,1.3,1.42,{ry:.5,l:.44});p.a([-.12,1.4,1.38],[-.5,1.55,1.28],.035,K.ch,12);cassetta(p,-.42,1.85,1.3,.12,.16,.1);
  const F=gruppo(g,AN?xn:xn-.45,0,AN?2*e:0);if(AN)F.rotation.y=RO;const gira=forma(F,S,mis,sacco,{y,BI});
  p.m(g);v.visible=!S.o.aperta;g.userData.anima=f=>{li.anima(f);gira(f)};return g};
// formatura da bobina, disegnata lungo x: l'ultima busta tagliata sta in x=0. Il film piano scende sul triangolo, si piega a V e diventa due pareti in piedi
function forma(F,S,mis,sacco,{y,BI}){
  const L=mis.lung,LG=mis.larg,yl=y+L,p=new Pz(),v=gruppo(F),W=.5,a0=-.3,a1=-3.62,c1=-4.95,c0=-5.95,H=1.62,HC=1.98,col=S.col,nb=Math.floor((a0-a1+.12)/LG),passo=Math.max(1,Math.round(.36/LG)),fm=mat(col,{side:T.DoubleSide,roughness:.4}),va=a1-.02,xr=c1+.32,film=[];
  // tratto basso: tre campate a doppia anta in telaio bianco
  const xs=[a1,a1+(a0-a1)/3,a1+(a0-a1)*2/3,a0];cabina(p,v,S,xs,-W,W,.2,H,{c:BI,s:.05,te:.07,y0:.1,buchi:['sx','dx'],muro:'d'});xs.slice(1).forEach((x,i)=>{const m=(x+xs[i])/2;for(const s of[-1,1])v.add(new Pz().a([m+s*.05,.5,W+.05],[m+s*.05,1.4,W+.05],.017,'#b9bec3',10).m());stemma(v,m-.3,1.42,W+.02,.17);avviso(p,m+.08,H-.035,W+.028,.06)});
  // due cabine alte: pannelli bianchi con le finestre, bobina in basso, maniglioni e cartelli
  const xc=[c0,c1,a1-.03];cabina(p,v,S,xc,-W-.04,W+.04,.2,HC,{c:BI,s:.055,te:.09,y0:.1,cop:BI,muro:'d',buchi:['dx']});p.b(a1-c0,.03,2*W+.1,(a1+c0)/2,HC+.01,0,BI);
  if(!S.o.aperta)for(const [a,b] of[[c0,c1],[c1,a1-.03]]){const z=W-.03,l=b-a;p.b(l*.3,1.5,.012,a+l*.17,1.08,z,BI).b(l*.68,.36,.012,a+l*.64,1.02,z,BI).b(l*.1,1.5,.012,b-l*.08,1.08,z,BI);p.l3([a+l*.3,1.84,z],[a+l*.62,1.84,z],[a+l*.3,1.45,z],.012,BI);stemma(v,a+l*.66,1.74,W+.056,.2);p.b(.09,.24,.004,b-l*.27,1.72,W+.052,K.gi);avviso(p,b-l*.27,1.77,W+.054,.05);avviso(p,b-l*.27,1.67,W+.054,.05)}
  // bobine su perni che girano, film che sale sul rullo e poi si piega
  const giro=[];for(const [x,r,h] of[[xr+.42,.33,.5],[c0+.5,.36,.55]]){const b=gruppo(F,x,h,0),k=new Pz();k.c(r,2*Math.min(L,.45),0,0,0,col,'z',r,36).c(r*.98,2*Math.min(L,.45)+.006,0,0,0,'#f3f4f6','z',r*.98,36).c(.1,2*Math.min(L,.45)+.05,0,0,0,K.ne,'z').c(.03,2*W,0,0,0,ACC,'z');for(let i=0;i<5;i++){const a=i*1.257;k.b(r*.75,.05,.02,Math.cos(a)*r*.5,Math.sin(a)*r*.5,Math.min(L,.45)+.012,K.ne,0,0,a)}k.m(b);giro.push([b,r]);for(const s of[-1,1])p.b(.08,h+.02,.05,x,h/2+.05,s*(W-.05),ACC)}
  const lf=2*Math.min(L,.45),web=(a,b)=>p.b(Math.hypot(b[0]-a[0],b[1]-a[1]),.003,lf,(a[0]+b[0])/2,(a[1]+b[1])/2,0,col,0,0,Math.atan2(b[1]-a[1],b[0]-a[0])),rullo=(x,h,r=.03)=>p.c(r,2*W-.06,x,h,0,'#dcdfe2','z',r,18),yt=yl;
  web([xr+.1,.56],[xr-.12,.98]);rullo(xr-.12,1.0);web([xr-.14,1.0],[xr-.02,yt-.03]);rullo(xr,yt-.034);web([c0+.86,.55],[c0+.82,1.3]);rullo(c0+.79,1.32);web([c0+.78,1.35],[c0+.35,1.62]);rullo(c0+.33,1.6);p.b(.2,.12,2*W-.1,c0+.3,1.7,0,K.sc);
  // V: gli orli restano alla quota della bocca e si chiudono, il centro scende e diventa il fondo
  {const N=14,P=[],I=[];for(let i=0;i<=N;i++){const t=i/N,x=xr+(va-xr)*t,z=lf/2*(1-t)+.004;for(const s of[-1,1])P.push(x,yt,s*z,x,yt-L*t,s*.002)}for(let i=0;i<N;i++)for(const o of[0,2]){const a=i*4+o;I.push(a,a+1,a+4,a+1,a+5,a+4)}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setIndex(I);e.computeVertexNormals();const m=new T.Mesh(e,fm);m.castShadow=true;F.add(m);
    for(const s of[-1,1])p.a([xr+.03,yt-.02,s*(lf/2-.05)],[va+.0,y+.05,s*.02],.012,'#dcdfe2',10).c(.018,L+.1,va+.02,y+L/2,s*.024,'#dcdfe2','y',.018,14);p.a([xr,yt-.05,0],[va-.05,y-.03,0],.014,'#dcdfe2',10).b(.06,.5,.06,va-.2,y-.3,0,ACC)}
  // striscia di buste unite: avanza di una busta a ciclo e poi sta ferma sotto le barre
  const sotto=fm.clone();sotto.polygonOffset=true;sotto.polygonOffsetFactor=sotto.polygonOffsetUnits=3;lastra(F,-LG/2-va,L*.96,.0003,(va-LG/2)/2,y+L/2,0,sotto);for(let i=1;i<=nb;i++){const o=ritto(sacco());o.scale.y=.12;F.add(o);film.push([o,i])}
  p.b(a0-a1,.05,.1,(a0+a1)/2,y-.07,0,ACC);for(let x=a1+.25;x<a0;x+=.8)p.b(.06,y-.3,.06,x,(y+.1)/2,0,ACC);p.b(a0-a1,.06,.05,(a0+a1)/2,H-.14,-.3,ACC);
  // barre: prima il fondo, poi i fianchi (due calde e una fredda). Stanno sui confini fra una busta e l'altra
  const barre=[],barra=(x,h,l,al,tipo)=>{for(const s of[-1,1]){const k=new Pz();k.b(l,al,.03,0,0,s*.018,tipo==='freddo'?ACC:'#eef1f4').b(l*.8,al*.97,.004,0,0,s*.001,tipo==='freddo'?'#dcdfe2':K.ar);const alta=al>l;for(const e of[-1,1]){const u=e*(alta?al:l)*.33;k.a(alta?[0,u,s*.03]:[u,0,s*.03],alta?[0,u,s*.17]:[u,0,s*.17],.008,'#dcdfe2',8).b(.05,.05,.03,alta?0:u,alta?u:0,s*.045,K.gr)}k.tb(alta?[[0,al/2,s*.02],[.03,al/2+.12,s*.06],[-.02,H-h-.2,s*.12]]:[[l*.4,0,s*.03],[l*.5,-.1,s*.08],[l*.3,-.25,s*.12]],.007,TUBI);const o=k.m(F);o.position.set(x,h,0);barre.push([o,s])}
    for(const s of[-1,1]){if(al>l){p.b(.045,al+.12,.04,x,h,s*.21,ACC);avviso(p,x,h+al*.3,.232,.04)}else p.b(l+.04,.05,.04,x,h,s*.21,ACC);p.b(.04,h-.2,.04,x,(h+.2)/2,s*.21,ACC);p.b(.04,.04,.2,x,.3,s*.12,ACC);cilindro(p,[x,h,s*.36],[x,h,s*.22],.024)}};
  const conf=i=>-(i*passo+.5)*LG,C=i=>-(i*passo)*LG;for(const i of[1,2])if(C(9-i)>a1+.1)barra(C(9-i),y+.03,LG*.9,.045);let q=0;for(let i=6;i>=3;i--)if(conf(i)>a1+.1)barra(conf(i),y+L/2,.035,L,q++>2?'freddo':'');
  // rulli di traino, zip dalla sua bobina, fotocellula e taglio
  const tr=conf(2)+LG/2,rul=[-1,1].map(s=>{const o=new Pz().c(.032,L*.8,0,0,0,K.sc,'y',.032,16).c(.034,.05,0,L*.2,0,K.ar,'y',.034,16).m(F);o.position.set(tr,y+L*.5,s*.036);return o});motore(p,tr,y-.26,.04,'y',.7);p.b(.12,.03,.2,tr,y+L+.02,0,ACC);
  if(S.o.zip){const x=C(8)-LG*.3;p.c(.14,.07,x,H+.32,0,'#f4f1e8','z',.14,26).c(.04,.1,x,H+.32,0,K.ne,'z').b(.05,.36,.05,x,H+.16,-.08,ACC).a([x+.12,H+.28,0],[x+.2,yl+.03,0],.004,'#f4f1e8',5);barra(C(7),y+L*.866,LG*.9,.03)}
  const lame=[-1,1].map(s=>{const o=new Pz().b(.008,L+.04,.05,0,0,s*.026,'#dcdfe2').b(.05,L+.08,.03,0,0,s*.06,s>0?K.ar:K.gr).m(F);o.position.set(-LG/2,y+L/2,0);return[o,s]});for(const s of[-1,1])p.b(.05,.05,.12,-LG/2,y-.05,s*.17,ACC).b(.05,H-y-L,.05,-LG/2,(H+y+L)/2,s*.17,ACC);
  // schermo sul braccio a L rovesciata
  {const x=xs[1]+.35;p.a([x-.55,H,-.1],[x-.55,H+.34,-.1],.035,K.ch,12).a([x-.55,H+.34,-.1],[x-.1,H+.34,.1],.035,K.ch,12);p.b(.44,.3,.07,x+.1,H+.22,.14,K.bi).b(.32,.22,.01,x+.05,H+.22,.18,K.ne).b(.29,.19,.004,x+.05,H+.22,.187,'#7fc4ee')}
  p.m(F);v.visible=!S.o.aperta;return f=>{const m=tra(f,.72,1),c=su_giu(f,.08,.16,.58,.67),t=su_giu(f,.02,.06,.1,.16);for(const [o,i] of film)o.position.set(-(i-m)*LG,y+L/2,0);for(const [o,s] of barre)o.position.z=s*(.004+.05*(1-c));for(const [o,s] of lame)o.position.z=s*(.0+.055*(1-t));giro.forEach(([b,r],i)=>{if(!i)b.rotation.z=-m*1.257});rul.forEach((o,i)=>o.rotation.y=(i?1:-1)*m*RO)}}   // la bobina ha cinque razze: a fine passo è uguale a prima

// ---------- MF POUCH 1000: giostra a otto stazioni ----------
altre.pouch1000=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),y=.92,cx=-1.12,RG=.5,x0=-1.98,x1=-.2,W=.86,H=2.16,by=.72,L=mis.lung,LG=mis.larg,al=mis.alt,A=Math.PI/4,U=utensili(S,mis,{y,top:H-.12}),{LB,yl,ym}=U,zf=.19,yc=yl-.06,xp=.34;
  // base piena, vetrata, tetto mandorlato che a destra poggia su due montanti alti
  cabina(p,v,S,[x0,x1],-W,W,by,H,{s:.075,te:.1,y0:.2,buchi:['a0','dx']});togli(S)(p,v,'x',cx+LG/2+.13,x1-.05,by+.03,H-.12,W,1,{cer:-1,man:cx+LG/2+.2});p.c(.022,.012,-1.2,.62,W+.014,K.ne,'z');bordo(p,x0+.1,x1-.1,.3,.66,W+.018,1);for(const z of[-.55,.55])for(const y of[.9,1.4,1.9])p.b(.03,.1,.07,x1+.04,y,z,K.ne);
  const xm=(x0+xp)/2,lx=xp-x0+.1;for(const s of[-1,1]){p.b(.13,H-.09,.13,xp,(H+.09)/2+.0,s*W,K.in_);piedino(p,xp,s*W,.14,.085,SCU);p.b(xp-x1,.14,.07,(xp+x1)/2,H-.07,s*W,K.in_);p.b(lx,.09,.02,xm,H+.045,s*(W+.05),ACC);for(let i=0;i<Math.floor(lx/.06);i++)p.b(.035,.008,.004,x0-.02+i*.06,H+.045,s*(W+.062),K.in_,0,0,i%2?.7:-.7)}p.b(.14,.14,2*W,xp,H-.07,0,K.in_);for(const x of[x0-.05,xp+.05])p.b(.02,.09,2*W+.12,x,H+.045,0,ACC);for(let i=0;i<30;i++)p.b(.004,.008,.035,xp+.062,H+.045,-W+.03+i*.058,K.in_,i%2?.7:-.7);p.b(lx,.03,2*W+.1,xm,H+.075,0,ACC);for(let x=x0;x<xp;x+=.09)p.b(.03,.006,2*W,x,H+.092,0,K.in_);
  tondo(p,[[xp,-W+.55],[xp,W],[x0,W],[x0,-W],[xp-.02,-W]],H+.09);torretta(p,x1+.02,H+.09,W+.02);rampa(p,1.42,xp+.09,H+.05,-W+.24,.5);
  dosatore(p,g,cx-.02,H+.13,.86,S.o.dosa);
  // quadro alto in acciaio a sinistra, un po' più avanti della base, con lo schermo sul braccio
  {const x=x0-.3,z=W-.18,f=z+.31;p.b(.5,2,.6,x,1.14,z,K.in_).b(.44,1.9,.012,x,1.14,f,'#cacfd4');for(const s of[-1,1])for(const e of[-1,1])piedino(p,x+s*.2,z+e*.24,.14,.05,SCU);p.b(.2,.17,.02,x,1.86,f+.01,K.ne).b(.15,.12,.006,x,1.865,f+.022,'#dff1ff');for(let i=0;i<3;i++)p.b(.05,.06,.02,x-.1+i*.09,1.64,f+.01,K.ne);[K.ve,K.bl,K.bl,K.ro].forEach((c,i)=>p.c(.014,.025,x-.13+i*.08,1.52,f+.015,c,'z'));p.c(.036,.006,x+.17,1.42,f+.008,K.gi,'z').c(.024,.035,x+.17,1.42,f+.025,K.ro,'z').b(.08,.08,.02,x-.02,.98,f+.012,K.gi).b(.025,.06,.03,x-.02,.98,f+.025,K.ro);stemma(g,x-.05,1.3,f+.012,.22);avviso(p,x+.17,1.28,f+.004,.08);p.b(.08,.09,.004,x+.17,1.18,f+.008,K.gi);for(const h of[.4,1.1,1.8])p.c(.016,.02,x+.21,h,f+.01,ACC,'z',.016,8);
    p.a([x+.12,2.14,z+.1],[x+.12,2.42,z+.1],.02,ACC,10).a([x+.12,2.42,z+.1],[x-.02,2.42,z+.3],.02,ACC,10);const c=Math.cos(-.2),s=Math.sin(-.2);p.b(.34,.27,.04,x-.02,2.45,z+.33,K.ne,-.12,-.2).b(.28,.2,.006,x-.02+.024*s,2.452,z+.33+.024*c,'#7fc4ee',-.12,-.2)}
  // tavola: disco lucido bombato su colonna, camme e molle
  const gio=gruppo(g,cx,0,0),d=new Pz();d.c(.3,.05,0,yc-.02,0,ACC,'y',.3,48).c(.24,.035,0,yc+.022,0,K.in_,'y',.3,48).c(.1,.02,0,yc+.048,0,K.in_,'y',.24,40).c(.03,.03,0,yc+.06,0,ACC);for(let i=0;i<4;i++)bullone(d,Math.cos(i*RO+A/2)*.17,yc+.047,Math.sin(i*RO+A/2)*.17);d.m(gio);p.c(.15,yc-by-.05,cx,(yc+by-.05)/2,0,K.in_,'y',.15,30).c(.24,.05,cx,by+.03,0,ACC,'y',.24,34);
  const corpo=(()=>{const k=new Pz(),z=RG-.05;for(const s of[-1,1]){k.b(.05,.05,.16,s*.045,.03,RG-.2,ACC,0,s*.12).b(.055,.018,.12,s*.05,.062,RG-.2,K.in_,-.16,s*.12);k.a([s*.05,.02,RG-.13],[s*(LB/2+.015),0,z],.014,'#dcdfe2',12).c(.013,.05,s*.055,-.02,RG-.13,'#f4f1e8').b(.028,.045,.055,s*(LB/2+.015),0,RG-.03,ACC).b(.034,.036,.01,s*(LB/2-.006),0,RG-.008,K.ne)}return k.m()})(),dito=s=>new Pz().b(.009,.036,.034,s*.005,0,.004,ACC).b(.036,.036,.01,-s*.014,0,.019,K.ne).m(),D=[-1,1].map(dito);
  const poste=[...Array(8)].map((_,i)=>{const c=gruppo(gio),q=i?corpo.clone():corpo,di=D.map((o,j)=>{const w=i?o.clone():o;w.position.set((j?1:-1)*(LB/2+.024),yc,RG-.01);c.add(w);return w});q.position.y=yc;c.add(q);return[c,di]});
  // stazioni ferme attorno: 0 prelievo davanti, 1 data, 2 apertura, 3 riempimento, 4 assestamento e zip, 5 saldatura, 6 raffreddamento e uscita, 7 vuota
  const st=i=>{const c=gruppo(g,cx,0,0);c.rotation.y=-i*A;return gruppo(c,0,0,RG)},anime=[];[0,'data','apre','riempie',S.o.zip?['batte','zip']:'batte','salda',0].forEach((r,i)=>{for(const n of[].concat(r||[]))anime.push(U[n](st(i)))});
  const buste=[];for(let i=0;i<=6;i++){const c=gruppo(g),b=gruppo(c),o=ritto(sacco());b.add(o);buste.push([c,b,o])}
  const zm=W+.06-RG,tilt=-.14,prende=(()=>{const q=st(0);buste[0][0].remove(buste[0][1]);q.add(buste[0][1]);return preleva(st(0),buste[0][1],{x:0,y,L,LB,zc:zm,yc:y+L/2+.03,phi:tilt,s:-1,alza:L*.5+.1})})();
  const col=[2,3].map(i=>{const c=gruppo(g,cx,0,0),r=gruppo(c,0,ym-.105,RG);r.rotation.y=RO;return[bocca(r,LB,.11,S.col),c]});
  // sotto il soppalco il prodotto passa da un imbuto lucido inclinato verso la stazione 3
  {const a=3*A,fx=cx-Math.sin(a)*RG,fz=Math.cos(a)*RG;p.a([cx-.02,H-.02,0],[fx,ym+.84,fz],.1,K.in_,22).c(.045,.36,fx,ym+.68,fz,K.in_,'y',.17,26).c(.175,.02,fx,ym+.86,fz,ACC,'y',.175,26)}
  // magazzino: vassoio davanti con le buste in piedi, tubi azzurri e valvole sotto
  {const z0=RG+zm,l=.3,b=new Pz(),q=gruppo(g,cx,y+L/2+.03,z0);q.rotation.x=tilt;for(let i=1;i<24;i++)b.b(LG*.96,L*.97,.003,0,0,i*.009,i%2?'#ffffff':S.col);b.b(LG+.14,.02,l+.06,0,-L/2-.012,l/2,ACC).b(LG+.14,.17,.015,0,-L/2+.06,l+.03,K.in_).b(LG*.8,L*.6,.012,0,-L*.1,.23,ACC);for(const s of[-1,1])b.b(.012,.17,l+.06,s*(LG/2+.07),-L/2+.06,l/2,K.in_).b(.01,L*.8,.05,s*(LG/2+.012),-.02,.02,ACC).a([s*(LG/2+.02),-L/2,.12],[s*(LG/2+.02),L/2+.12,.12],.011,'#dcdfe2',10).b(.012,.05,.02,s*(LG/2-.004),L*.32,-.006,ACC);b.m(q);
    for(const s of[-1,1]){p.a([cx+s*.09,by,z0+.12],[cx+s*.09,y+.02,z0+.14],.018,'#dcdfe2',12);for(let i=0;i<3;i++)p.tb([[cx+s*(.05+.03*i),y,z0+.1],[cx+s*(.16+.02*i),y-.12,z0+.18],[cx+s*(.12+.02*i),by-.02,W+.05]],.007,TUBI,5);p.b(.1,.04,.05,cx+s*.13,by-.03,W+.04,K.ne)}p.a([cx+.3,by,W-.1],[cx+.3,1.4,W-.1],.017,'#dcdfe2',12);volantino(p,cx+.24,y+.03,z0+.2,.045,'x')}
  // colonnina con i pulsanti a destra e nastro di uscita fra i montanti
  p.b(.09,.24,.05,x1+.02,1.42,W-.32,K.sc);for(const h of[1.46,1.38])p.c(.016,.02,x1+.075,h,W-.32,K.ve,'x');for(const s of[-1,1])p.b(.95,.13,.025,-.06,y-.085,s*.245,K.ch);for(const x of[-.35,.1,.35])for(const s of[-1,1])p.c(.013,.008,x,y-.08,s*.26,K.ne,'z');p.b(.9,.02,.02,-.1,y+.1,.26,ACC).b(.9,.02,.02,-.1,y+.1,-.26,ACC);for(const x of[-.4,.25])for(const s of[-1,1])p.b(.02,.16,.02,x,y+.03,s*.27,ACC);
  // mano di uscita: prende la busta fredda alla stazione 6, la gira di un quarto e la posa sul nastro
  const mano=gruppo(g),k=new Pz();for(const s of[-1,1])k.b(.1,.035,.012,0,0,s*.012,K.ne).b(.06,.09,.02,0,.05,s*.026,ACC);k.b(.07,.05,.09,0,.11,0,K.gr).a([0,.12,0],[0,.42,0],.014,'#dcdfe2',10);k.m(mano);p.b(.8,.05,.06,-.42,yl+.42,-.12,ACC).b(.05,H-yl-.42,.05,x1+.0,(H+yl+.42)/2,-.12,ACC).c(.05,.12,-.62,yl+.47,-.12,K.ne);
  const M2=(o,t)=>{const x=cx+RG+(-.3-cx-RG)*t;o.position.x=x;o.rotation.y=RO*(1-t)};
  p.m(g);v.visible=!S.o.aperta;
  g.userData.anima=f=>{const m=tra(f,.72,1);poste.forEach(([c,di],i)=>{c.rotation.y=-(i+m)*A;const ch=i===0?tra(f,.54,.6):i===6?1-tra(f,.58,.66):i>6?0:1;di.forEach((o,j)=>o.rotation.y=(j?1:-1)*1.2*(1-ch))});
    buste.forEach(([c,b,o],i)=>{o.scale.y=i<2?.09:i===2?.09+.2*tra(f,.12,.32):i===3?.29+.71*tra(f,.14,.52):1;if(!i){prende(f);if(f>.58){b.position.set(0,y+L/2,0);b.rotation.x=0}b.parent.parent.rotation.y=-m*A;return}
      b.position.set(0,y+L/2,i===6?0:RG);if(i<6){c.position.set(cx,0,0);c.rotation.y=-(i+m)*A}else{c.position.set(0,0,0);M2(c,m)}});
    col.forEach(([o,c],i)=>{const a=i?(.8+.2*tra(f,0,.08))*(1-tra(f,.6,.7)):tra(f,.1,.3)*(1-.2*m);o.visible=a>.02;o.userData.apri(a);c.rotation.y=-(i+2+(i?0:m))*A});
    const t=f<.3?1-tra(f,.06,.3):m,su=su_giu(f,.02,.06,.36,.46);mano.position.set(0,yl-.02+.12*su,0);M2(mano,t);for(const a of anime)a(f)};
  return g};

// ---------- insaccatrice semiautomatica DR: chi lavora sta dietro (-z), come nella foto. Quote dai disegni del catalogo ----------
const quotaDR=S=>{const L=R.misure(S).lung;return Math.max(.3,Math.min(.8,1.45-L))};   // il nastro si alza e si abbassa secondo il sacco: la bocca è fissa a 1,457 m
altre.dr=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),N=+S.o.netto,L=mis.lung,LG=mis.larg,y=quotaDR(S),yb=y+L,LA='#d5d9dc',GR2='#b4babe',LB=LG*.96,cuce=S.o.chiude!=='salda',xt=1.12,hc=2.303;
  // colonna della pesatrice sul pavimento, con la mensola che porta il cono e la bocca
  for(const s of[-1,1])p.b(.1,.1,1.15,s*.36,.07,.38,GR2);p.b(.84,.1,.12,0,.07,.88,GR2).b(.62,hc-.1,.16,0,hc/2,.62,GR2).b(.56,1.1,.02,0,.85,.53,LA);for(const s of[-1,1])p.b(.08,.09,.62,s*.3,1.98,.32,GR2);griglia(p,0,.5,.707,.3,.2,GR2);
  if(N){tronco(p,[-.36,.36,-.33,.33,hc],[-.1,.1,-.1,.1,1.72],LA,.012);p.b(.78,.05,.72,0,hc,0,LA);stemma(g,0,2.14,-.3,.2,Math.PI);{const w=g.children[g.children.length-1];w.rotation.order='YXZ';w.rotation.x=.376;w.position.z=-.285}p.b(.09,.09,.012,0,1.96,-.225,K.gr,.42)}
  else p.c(.13,.5,0,2.02,0,LA,'y',.13,26).c(.16,.03,0,2.24,0,K.gr,'y',.16,26).b(.5,.4,.3,0,2.0,.3,LA);
  // quadretto inclinato con tasti e visore
  {const q=new Pz(),d=gruppo(g,0,1.8,-.42);d.rotation.order='YXZ';d.rotation.y=Math.PI;d.rotation.x=-.35;q.b(.8,.16,.06,0,0,0,GR2).b(.76,.125,.006,0,0,.032,'#6d757b');for(let i=0;i<5;i++)for(const s of[0,1])q.c(.011,.016,-.3+i*.05,.025-s*.05,.04,[K.ro,K.ve,K.gi,K.bl,K.ve,K.bi][(i+s*2)%6],'z');q.c(.034,.006,.06,0,.037,K.gi,'z').c(.024,.03,.06,0,.05,K.ro,'z').b(.16,.075,.01,.25,.005,.036,K.te).b(.12,.035,.004,.25,.012,.043,'#c9f2ec');q.m(d);for(const s of[-1,1])p.b(.04,.05,.45,s*.36,1.83,-.18,GR2)}
  // bocca ovale: due ganasce la stringono sul sacco
  p.c(.13,.3,0,1.6,0,K.in_,'y',.145,26);const bo=new Pz();bo.c(.115,Math.max(.12,1.55-yb+.1),0,(1.55+yb-.1)/2,0,K.in_,'y',.13,26);const Bo=bo.m(g);Bo.scale.z=.62;Bo.scale.x=Math.min(1.25,LB/.34);
  const gan=[-1,1].map(s=>{const k=new Pz();k.b(LB*.62,.07,.03,0,0,s*.03,K.ar).b(LB*.58,.05,.012,0,0,s*.01,K.ne).a([-LB*.25,.0,s*.05],[-LB*.25,.17,s*.16],.012,K.ar,8).a([LB*.25,0,s*.05],[LB*.25,.17,s*.16],.012,K.ar,8);return[k.m(g),s]});for(const s of[-1,1])cilindro(p,[s*.3,1.86,.2],[s*.2,1.62,.05],.025);for(let i=0;i<3;i++)p.tb([[.34,1.2+.05*i,.52],[.44,1.4,.3+.04*i],[.4,1.65,.15],[.2,1.72,.12]],.008,i%2?K.ar:TUBI);
  // soppalco chiaro con parapetto arancione, tramoggia e cassa di pesata (peso netto); solo il gruppo sulla colonna (peso lordo)
  const tram=(x,z,yt,l,w,y0,b)=>{tronco(p,[x-l/2,x+l/2,z-w/2,z+w/2,yt],[x-l/2,x+l/2,z-w/2,z+w/2,yt-.14],LA);tronco(p,[x-l/2,x+l/2,z-w/2,z+w/2,yt-.14],[x-b,x+b,z-b,z+b,y0],GR2);for(const s of[-1,1])p.b(l+.08,.025,.05,x,yt,z+s*w/2,LA).b(.05,.025,w+.08,x+s*l/2,yt,z,LA)};
  if(N){const a=-1.02,b=.98,z0=-1.12,z1=1.12,q=new Pz(),d=gruppo(g);d.rotation.y=Math.PI;soppalco(p,a,b,z0,z1,hc,LA);for(const x of[a,b])for(const z of[z0,z1])tronco(p,[x-.075,x+.075,z-.075,z+.075,.32],[x-.17,x+.17,z-.17,z+.17,.02],LA,.008);
    const O=K.ar;for(const z of[z0-.055,z1+.055])p.b(b-a+.12,.13,.02,(a+b)/2,hc+.07,z,O);for(const x of[a-.055,b+.055])p.b(.02,.13,z1-z0+.12,x,hc+.07,0,O);scala(q,.64,-z1-.1,hc,O);q.m(d);
    p.b(.9,.7,.66,0,2.653+.02,0,LA).b(.94,.02,.7,0,3.02,0,GR2);for(const s of[-1,1])p.b(.012,.6,.56,s*.457,2.67,0,O).b(.03,.05,.12,s*.475,2.72,0,K.ne);stemma(g,-.12,2.72,-.336,.34,Math.PI);p.c(.05,.24,.35,3.13,-.2,K.in_);p.b(.36,.38,.36,0,3.2,0,GR2).b(.44,.02,.44,0,3.391,0,LA);motore(p,-.32,3.18,0,'x',.75);cassetta(p,.24,3.2,-.1,.1,.14,.14);cilindro(p,[-.42,3.08,-.25],[-.2,3.3,-.18],.022);p.tb([[-.3,3.1,-.3],[-.5,3.3,-.3],[-.45,3.38,-.1],[-.2,3.34,0]],.01,TUBI,6);tram(0,0,4.189,.954,.884,3.4,.17)}
  else{p.b(.95,.12,.5,-.32,hc+.04,.22,GR2).b(.5,.1,.5,0,hc+.02,.2,GR2);p.c(.14,1.02,-.4,hc-.03+.24,0,LA,'x',.14,26).c(.17,.03,.11,hc+.21,0,K.gr,'x',.17,26);motore(p,-1.05+.0,hc+.21,0,'x',.95);tram(-.55,0,3.009,.767,.667,hc+.34,.12);p.b(.06,hc-.25,.06,-.8,hc/2,.5,GR2).b(.3,.05,.3,-.8,.03,.5,GR2);p.c(.05,.95,0,hc+.55,.06,LA).c(.06,.02,0,3.326,.06,K.gr);stemma(g,-.55,2.86,-.337,.24,Math.PI)}
  // nastro regolabile in altezza sulle sue colonne, sponda, motore blu in uscita, traguardo verde
  const w=.45,n0=-.42,n1=1.72;tappeto(p,n0,n1,y,w,{c:K.ne,sp:LA,h:.13});for(const s of[-1,1]){p.b(.5,.012,.05,-.1,y+.008,s*(w/2-.0),K.ve);for(const x of[-.18,1.46])for(let i=0;i<3;i++)p.b(.14,.012,.006,x,y-.03-i*.025,s*(w/2+.03),K.ne)}for(const x of[-.2,1.45]){p.b(.09,y+.12,.07,x,(y+.12)/2+.02,w/2+.09,GR2).a([x+.06,.1,w/2+.09],[x+.06,y+.1,w/2+.09],.011,'#dcdfe2',8);p.b(.09,.08,1.0,x,.06,.05,GR2).b(.05,.05,.5,x,y-.15,.05,GR2);piedino(p,x,-.42,.05);piedino(p,x,.52,.05)}marchio(g,.55,y-.05,-w/2-.03,.2,Math.PI);
  p.b(1.35,.05,.02,.95,y+.17,-w/2+.02,ACC).b(1.35,.05,.02,.95,y+.17,w/2-.02,ACC);for(const x of[.45,1.4]){p.a([x,y-.15,-w/2-.07],[x,y+.22,-w/2-.07],.011,ACC,8).a([x,y+.17,-w/2-.14],[x,y+.17,-w/2+.02],.009,ACC,8).c(.016,.03,x,y+.17,-w/2-.07,K.ne)}
  motore(p,n1-.12,y+.02,w/2+.18,'x',.75);p.b(.12,.14,.1,n1-.02,y-.03,w/2+.1,K.bl);
  // chiusura su colonna: la testa segue l'altezza del sacco
  const yk=yb-.045;p.b(.12,Math.max(1.55,yk+.35),.12,xt+.1,Math.max(1.55,yk+.35)/2,.62,GR2).b(.9,.08,.12,xt+.1,.05,.62,GR2);for(const s of[-1,1])p.b(.12,.08,.6,xt+.1+s*.4,.05,.4,GR2);p.a([xt-.0,.2,.6],[xt-.0,yk+.3,.6],.013,'#dcdfe2',8);
  const salda=[],testa=gruppo(g,xt,yk,0);let ago=null;
  if(cuce){const k=new Pz();k.b(.95,.2,.13,.1,.06,.36,GR2).b(.3,.3,.2,.1,.02,.46,GR2);for(let i=0;i<5;i++)k.b(.05,.012,.004,-.22+i*.09,.1,.293,K.ne);k.b(.24,.12,.2,0,.2,.13,K.ch).b(.1,.3,.09,-.06,.09,.08,K.bi).b(.13,.12,.16,.08,-.01,.1,K.bi).b(.2,.02,.16,0,-.075,.09,ACC).b(.16,.05,.1,0,.27,.09,K.ar);motore(k,.02,.42,.16,'y',.85);motore(k,-.34,.18,.24,'x',.7);k.c(.055,.02,.13,.22,.04,ACC,'x');for(const s of[-1,1])k.b(.52,.018,.016,-.38,-.02,s*.018,ACC).b(.4,.018,.016,.36,-.02,s*.018,ACC);for(const s of[-1,1])for(let i=0;i<4;i++)k.c(.02,.018,-.56+i*.11,-.035,s*.032,K.ne,'z',.02,12);k.b(.3,.03,.12,-.4,.02,.09,ACC);k.m(testa);
    ago=new Pz().a([-.06,-.02,.012],[-.06,-.11,.012],.003,ACC,5).b(.02,.04,.03,-.06,.0,.03,K.gr).m(testa);
    const h=Math.max(1.75,yk+.5);p.a([xt+.12,yk+.1,.5],[xt+.12,h+.62,.5],.014,ACC,8).b(.72,.025,.12,xt+.12,h,.5,LA).b(.72,.02,.02,xt+.12,h+.62,.5,LA);for(const s of[-1,1]){const x=xt+.12+s*.25;p.c(.1,.2,x,h+.12,.5,'#f4f1e8','y',.088,26).c(.035,.03,x,h+.235,.5,K.ve).tb([[x,h+.25,.5],[x,h+.61,.49],[xt-.0,h+.5,.3],[xt-.06,yk+.3,.06],[xt-.06,yk+.02,.012]],.0025,'#f4f1e8',4)}}
  else{const k=new Pz();k.b(.8,.24,.2,-.1,.24,.36,GR2).b(.8,.06,.5,-.1,.33,.14,GR2).b(.06,.3,.1,.32,.2,-.06,GR2).b(.06,.3,.1,-.52,.2,-.06,GR2);k.m(testa);cassetta(p,xt-.2,yk+.46,.36,.3,.2,.16);for(const s of[-1,1]){const b=new Pz();b.b(LB+.1,.06,.04,-.1,0,s*.024,K.sc).b(LB+.06,.03,.004,-.1,0,s*.002,K.ar);for(const e of[-1,1])b.a([-.1+e*LB*.3,0,s*.04],[-.1+e*LB*.3,0,s*.24],.01,'#dcdfe2',8);salda.push([b.m(testa),s]);cilindro(p,[xt-.1,yk+.02,s*.38],[xt-.1,yk+.02,s*.24],.028)}}
  // pedale giallo, sacchi pronti sul bancale
  p.b(.17,.05,.24,-.62,.03,-.55,K.gi).b(.17,.1,.05,-.62,.07,-.44,K.gi).b(.12,.03,.15,-.62,.065,-.58,K.ne).tb([[-.62,.04,-.42],[-.6,.02,-.1],[-.4,.02,.3],[-.2,.08,.5]],.011,K.ne);const xs=-.95,zs=-.62;p.b(.46,.62,.62,xs,.31,zs-.5,K.le);for(let k=0;k<12;k++)p.b(LG*.98,.009,Math.min(.95,L),xs,.63+k*.0095,zs-.5,k%2?'#ffffff':S.col);
  p.m(g);
  const pr=ritto(sacco()),ch=ritto(sacco()),om=persona(),nu=gruppo(g),nb=ritto(sacco());nb.scale.y=.07;nu.add(nb);g.add(pr,ch,om);om.position.set(-.4,0,-.86);const x1=xt-.1,xu=1.55;
  // ciclo: chi lavora infila il sacco, le ganasce lo stringono, si riempie, cade sul nastro e avanza; intanto quello prima viene chiuso
  g.userData.anima=f=>{const q=tra(f,.02,.14),m=tra(f,.72,1),pi=tra(f,.2,.62),st=su_giu(f,.14,.18,.64,.69);pr.scale.y=.07+.93*pi;pr.position.set(-.4*(1-q)*(1-m)+x1*m,y+L/2+(m>0?0:.0)+.012*(1-tra(f,.64,.7)),-.32*(1-q));ch.position.set(x1+(xu-x1)*m,y+L/2,0);
    for(const [o,s] of gan)o.position.set(0,yb-.07,s*(.075+.07*(1-st)));for(const [o,s] of salda)o.position.z=s*(.003+.06*(1-su_giu(f,.08,.18,.55,.66)));if(ago)ago.position.y=m>0&&m<1?.03*Math.sin(f*400):.02;
    const vi=f<.17||f>.72,e=tra(f,.8,.98),h=-RO*(f<.6?1-.28*q:.72+1.56*tra(f,.64,.77)-1.28*e);om.rotation.y=h;om.userData.passo(0,vi);
    const r=.61-.07*e;nu.visible=f>.7;nu.rotation.x=-RO*(1-e);nu.position.set(-.4+r*Math.cos(h),.74+(y+L/2+.012-.74)*e,-.86-r*Math.sin(h));if(f<.77)nu.position.set(-.4+r*Math.cos(-2.28*RO),.74,-.86-r*Math.sin(-2.28*RO))};   // si gira, prende il sacco nuovo dalla pila e lo porta alla bocca
  return g};
R.PASSO.dr={};   // come le altre: il sacco nasce già chiuso e si corica sul nastro (la quota la danno MIE.dr)
Object.assign(R.MIE,{pouch3000:{posa:(S,q)=>({...q,h:S.o.dosa==='netto'?5.3:5.15,box:[-6.05,.95,-1.82,1.65],esce:[[-.3,.78,0],[.95,.8,0]]}),vista:()=>({az:-.5,el:.2}),ciclo:{az:-.02,el:.33,d:3.4,loc:[-2.05,1.08,0]}},
  sbs2000:{posa:(S,q)=>({...q,h:{coclea:4.6,multi:4.3,netto:4.6}[S.o.dosa],box:[-4.35,1.2,-.85,1.38],esce:[[-.3,.92,0],[1.2,.8,0]]}),vista:()=>({az:-.55,el:.2}),ciclo:{az:.02,el:.36,d:3.3,loc:[-2.2,1.12,0]}},
  sbs1200:{posa:(S,q)=>({...q,h:{coclea:5.36,multi:4.75,netto:5.2}[S.o.dosa],box:[-5.1,1.16,-1.53,1.95],esce:[[-.3,.82,0],[1.1,.8,0]]}),vista:()=>({az:Math.PI+.5,el:.2}),ciclo:{az:Math.PI+.35,el:.32,d:3.3,loc:[-2.6,1.12,0]}},
  flexi:{posa:(S,q)=>({...q,h:{coclea:5.1,multi:4.95,netto:5.25}[S.o.dosa],box:S.o.pianta==='linea'?[-10.1,2.35,-1.87,1.6]:[-4.2,2.35,-1.87,6.75],esce:[[-.3,.78,0],[2.25,.8,0]]}),vista:S=>S.o.pianta==='linea'?{az:.3,el:.2}:{az:.95,el:.2},ciclo:{el:.3,d:4.2,get az(){return dritta?.12:1.35},get loc(){return dritta?[-5.4,1.05,0]:[-3.5,1.05,2.7]}}},
  pouch1000:{posa:(S,q)=>({...q,h:{coclea:4.5,multi:4.32,netto:4.6}[S.o.dosa],box:[-2.6,1.66,-1.1,1.35],esce:[[-.3,.92,0],[1.5,.82,0]]}),vista:()=>({az:.55,el:.16}),ciclo:{az:.2,el:.4,d:2.5,loc:[-1.05,1.17,0]}},
  dr:{posa:(S,q)=>{const y=quotaDR(S);return{...q,h:S.o.netto?4.2:3.33,box:[-1.3,3,-1.75,1.75],esce:[[1.55,y,0],[2.6,y,0],[3,Math.max(y,.62),0]]}},vista:()=>({az:Math.PI-.62,el:.16})}});
})();
