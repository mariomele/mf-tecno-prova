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
