// Flowpack, fardellatrici, MF CUBE e WRAP AROUND rifatte dalle foto (31/12/2026). Nessun disegno quotato: ingombri stimati dalla prospettiva delle foto.
(function(){
const T=THREE,{altre,Pz,M,K,mat,gruppo,lastra,lis,lim,motore,torretta,quadro,piede,piedino,bullone,cilindro,catena,avviso,griglia,aria,pannello,marchio,stemma,vetro3,ACC,TUBI,anta,golfare,volantino,cassetta,bordo,tra,su_giu}=MODELLI,R=REGOLE;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),EU=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YZX')),PI=Math.PI,U1=V(1,1,1);
const CART='#cfa269',CART2='#b98d53',BRACE='#8a2420',TEFLON='#b8703f',NERO='#30363d';
const cubo=new T.BoxGeometry(1,1,1);cubo.userData.tieni=1;
const pezzo=(g,l,h,s,x,y,z,m)=>{const o=lastra(g,l,h,s,x,y,z,m);o.geometry=cubo;o.castShadow=!m.transparent;o.receiveShadow=true;return o};
const cartone=[CART,CART2].map(c=>mat(c,{roughness:.95})),nastroAd=mat('#ecd0a0',{roughness:.3}),colla=mat('#f4e3a0',{roughness:.3}),pvc=mat('#dcebf6',{transparent:true,opacity:.36,roughness:.12,depthWrite:false,side:T.DoubleSide});

// ---------- tempo e sacchetti ----------
// Il motore dà solo un giro libero f e i sacchetti raccolti n: da qui si ricava q, il giro della confezione appena completata (0 = lascia il posto, 1 = esce), e s, il viaggio dell'ultimo sacchetto arrivato
function orologio(per,k=1){let n0=null,f0=0,d=0,h=9,e=9,tot=0,D=3,intero=0;return(f,n=0)=>{if(n0===null){n0=tot=n;f0=f;d=D*n/per}let df=(f-f0+1)%1;if(df>.6)df=0;f0=f;d+=df;h+=df;e+=df;const nuovi=n-n0+(n<n0?per:0);
  if(nuovi){h=0;if(Math.floor((tot+nuovi)/k)>Math.floor(tot/k))e=0;tot+=nuovi}if(n<n0){if(intero||d>1)D=Math.max(.3,d);intero=1;d=0}n0=n;return{q:Math.min(1,d/D),s:Math.min(1,h*per/D),u:e*per/D,n:Math.min(n,per)}}}
const posto=(C,m,i)=>{const [a,b,h]=C.ritto?[m.alt,m.larg,m.lung]:[m.lung,m.larg,m.alt],x=(i%C.nx-(C.nx-1)/2)*a,z=(Math.floor(i/C.nx)%C.ny-(C.ny-1)/2)*b,y=(Math.floor(i/C.nx/C.ny)+.5)*h+.005;return{p:C.gira?V(z,y,-x):V(x,y,z),r:EU(0,C.gira?PI/2:0,C.ritto?PI/2:0)}};
// le forme dei sacchetti sono quelle del motore: la sua pila si spegne e la confezione vive qui
const pila=g=>{const o=g.userData.radice.parent?.children.find(o=>o.isInstancedMesh);if(o)o.visible=false;return o};
const STR=V(.965,1,.965);   // un filo più stretti: contro il cartone non devono bucarlo
const mucchio=(g,o,L,sc=U1)=>{const m=new T.InstancedMesh(o.geometry,o.material,L.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.sacco=1;L.forEach((k,i)=>m.setMatrixAt(i,new T.Matrix4().compose(k.p,k.r,sc)));g.add(m);return m};
const singolo=(g,o)=>{const m=new T.Mesh(o.geometry,o.material);m.castShadow=m.receiveShadow=true;m.userData.sacco=1;g.add(m);return m};
// in piedi: uno alla volta scivolano sulla tavola, si girano e vanno al loro posto, dal più lontano
function raccolta(g,C,mis,base,P0,Q0){
  const L=[...Array(C.per).keys()].map(i=>posto(C,mis,i)).sort((a,b)=>b.p.x-a.p.x||Math.abs(a.p.z)-Math.abs(b.p.z));let mu,via,mano;
  return{posa:.7,passo:1,avvia(){if(mu)return 1;const o=pila(g);if(!o)return 0;mu=mucchio(g,o,L);via=mucchio(g,o,L);mano=singolo(g,o);mu.position.copy(base);return 1},
    muovi({q,s,n},dove,fine){const t=Math.min(1,s/.7),parte=n===0,i=parte?C.per-1:n-1,vola=t<1&&(parte?q<1:1);mu.count=Math.max(0,n-(vola&&!parte?1:0));via.count=C.per-(vola&&parte?1:0);via.visible=q<fine;via.position.copy(dove);mano.visible=vola;
      const A=(parte?dove:base).clone().add(L[i].p),o=P0.clone(),r=Q0.clone().slerp(L[i].r,tra(t,0,.42));o.z+=(A.z-o.z)*tra(t,.4,.62);o.x+=(A.x-o.x)*tra(t,.5,1);o.y=A.y;mano.position.copy(o);mano.quaternion.copy(r);return{o,r}}}}
// stesi: i sacchetti compongono lo strato sul piano di presa, la testa lo prende intero e lo cala. P0,Q0 = fine del nastro e verso d'arrivo
function strati(g,C,mis,base,P0,Q0,su){
  const k=C.nx*C.ny,A=C.nx*mis.lung,B=C.ny*mis.larg,R1=EU(0,C.gira?PI/2:0,0),avanti=V(1,0,0).applyQuaternion(Q0),Pc=P0.clone().addScaledVector(avanti,A/2+mis.lung*.1),alta=Math.max(P0.y,base.y+C.alt)+su,TP=.3,TR=Math.min(k*.62-.22,.22*C.per),RR=Math.min(k*.2,.12*C.per);
  const L=[...Array(C.per).keys()].map(i=>posto(C,mis,i)),S=[...Array(k).keys()].map(i=>V((i%C.nx-(C.nx-1)/2)*mis.lung,0,(Math.floor(i/C.nx)-(C.ny-1)/2)*mis.larg)).sort((a,b)=>b.x-a.x||Math.abs(a.z)-Math.abs(b.z));let mu,via,piano,mano,pz,mz;
  return{alta,Pc,A,B,S,avanti,posa:TP+TR,passo:k,avvia(){if(mu)return 1;const o=pila(g);if(!o)return 0;mu=mucchio(g,o,L,STR);via=mucchio(g,o,L,STR);mu.position.copy(base);piano=gruppo(g);piano.position.copy(Pc);piano.quaternion.copy(Q0);mano=gruppo(g);pz=S.map(()=>singolo(piano,o));mz=S.map(p=>{const m=singolo(mano,o);m.position.copy(p);m.scale.copy(STR);return m});return 1},
    muovi({q,s,u,n},dove,fine){const j=n%k,c=n-j,parte=c===0,vola=u<TP+TR&&(!parte||q<fine),t=lim(u,TP,TP+TR),z=(parte?C.per:c)-1,w=tra(s,0,.28);mu.count=Math.max(0,c-(vola&&!parte?k:0));via.count=C.per-(vola&&parte?k:0);via.visible=q<fine;via.position.copy(dove);mano.visible=vola;
      // l'ultimo arrivato si affianca, poi avanza al suo posto
      const entra=(m,i)=>{const p=S[i];m.position.set(-A/2-mis.lung*.1+(p.x+A/2+mis.lung*.1)*tra(w,.3,1),0,p.z*tra(w,0,.5))};pz.forEach((m,i)=>{m.visible=i<j;if(i===j-1)entra(m,i);else m.position.copy(S[i])});mz.forEach((m,i)=>{if(i===k-1&&!j)entra(m,i);else m.position.copy(S[i])});
      const G=(parte?dove:base).clone();G.y+=L[z].p.y;const o=Pc.clone().lerp(G,tra(t,.22,.66));o.y=t<.6?P0.y+(alta-P0.y)*tra(t,0,.25):G.y+(alta-G.y)*(1-tra(t,.64,1));const r=Q0.clone().slerp(R1,tra(t,.24,.62));mano.position.copy(o);mano.quaternion.copy(r);
      // la testa scende a strato completo, lo accompagna, risale e torna sopra il piano di presa
      const h=o.clone(),hr=r.clone(),v=lim(u,TP+TR,TP+TR+RR);if(u<TP)h.y+=(alta-P0.y)*(1-tra(u,0,.28));else if(!vola||v>0){h.copy(G).lerp(Pc,tra(v,.25,.95));h.y=G.y+(alta-G.y)*tra(v,0,.35);hr.slerp(Q0,tra(v,.3,.95))}h.y+=mis.alt/2;return{h,hr}}}}
// testa a ventose: piastra, soffietti, tubi. L'origine è il labbro delle ventose
function testaVentose(g,rac,mis,su){const k=new Pz(),l=rac.A-mis.lung*.3,w=rac.B-mis.larg*.3,X=mis.lung*.2,Z=mis.larg*.2;k.b(l,.022,w,0,.085,0,ACC).b(l*.4,.05,w*.5,0,.12,0,K.gr).c(.05,.09,0,.17,0,K.sc);for(const p of rac.S)for(const x of[-X,X])for(const z of rac.S.length>4?[0]:[-Z,Z])k.c(.02,.03,p.x+x,.012,p.z+z,K.ve,'y',.014,12).c(.014,.03,p.x+x,.04,p.z+z,K.ve,'y',.02,12).c(.009,.04,p.x+x,.07,p.z+z,ACC,'y',.009,8);for(const x of[-1,1])for(const z of[-1,1])k.tb([[x*l*.3,.09,z*w*.3],[x*l*.34,.17,z*w*.3],[x*.05,.24,z*.03]],.008,TUBI,5);
  k.b(.07,su,.07,0,.2+su/2,0,ACC).b(.018,su-.06,.078,0,.2+su/2,0,K.ne).b(.09,.03,.09,0,.2+su,0,K.gr);return k.m(g)}

// ---------- fogli e scatole che si piegano ----------
// lembo incernierato sul bordo: a = 0 steso in fuori, 90° verticale, 180° chiuso sopra. verso -1 = piega verso il basso
function lembo(g,x,y,z,ry,l,h,m=cartone[0],verso=1,s=.005){const f=gruppo(g,x,y,z);f.rotation.y=ry;const c=gruppo(f);pezzo(c,l,s,h+.01,0,0,h/2,m);c.userData.a=(a)=>{c.rotation.x=-verso*a*PI/180};c.userData.a(0);return c}
// scatola americana: quattro pareti che da piatte si aprono a parallelogramma, con le otto falde
function americana(g,C,lungo){const {lung:l,larg:w,alt:h}=C,G=gruppo(g),e=w/2-.002,muri=[l,w,l,w].map((L,i)=>{const p=gruppo(G);pezzo(p,L,h,.005,L/2,h/2,0,lungo&&i%2===0?[cartone[1],cartone[1],cartone[1],cartone[1],lungo,cartone[1]]:cartone[i%2]);const o=i%2?0:.006;return{p,su:lembo(p,L/2,h+o,0,0,L-.006,e,cartone[i%2]),giu:lembo(p,L/2,-o,0,0,L-.006,e,cartone[i%2],-1)}});
  // fa = apertura (0 piatta, 90 aperta); falde dei lati lunghi (i pari) e dei corti (i dispari)
  G.userData.forma=(fa,suL,suC,giuL,giuC)=>{const a=fa*PI/180,dx=Math.cos(a)*w,dz=-Math.sin(a)*w,P=[[-l/2,w/2,0],[l/2,w/2,a],[l/2+dx,w/2+dz,PI],[-l/2+dx,w/2+dz,a+PI]];muri.forEach((m,i)=>{const [x,z,r]=P[i];m.p.position.set(x,0,z);m.p.rotation.y=r;m.su.userData.a(i%2?suC:suL);m.giu.userData.a(i%2?giuC:giuL)})};return G}
// foglio wrap around: fondo, due fianchi, coperchio attaccato al fianco davanti con il lembo di colla, alette in testa. Il vassoio è lo stesso senza coperchio
function foglio(g,C,tipo){const {lung:l,larg:w}=C,h=tipo==='cassa'?C.alt:C.alt*(tipo==='plateau'?.3:.45),G=gruppo(g),al=Math.min(w/2-.004,h*1.2),B=h*.26,A=[0,1].map(i=>lembo(G,0,0,i?w/2:-w/2,i?0:PI,l,h)),cop=tipo==='cassa'?lembo(A[1],0,0,h,0,l,w):null,inc=cop&&lembo(cop,0,0,w,0,l,h*.28);pezzo(G,l,.005,w,0,0,0,cartone[0]);
  const alette=[],teste=[],sopra=[];for(const s of[-1,1]){for(const a of A)alette.push(lembo(a,s*l/2,0,h/2,s*PI/2,h-.006,tipo==='cassa'?al:.05,cartone[1]));teste.push(lembo(G,s*l/2,0,0,s*PI/2,w-.006,tipo==='cassa'?B:h,cartone[1]));if(cop)sopra.push(lembo(cop,s*l/2,0,w/2,s*PI/2,w-.006,B,cartone[1]))}
  if(tipo==='plateau')for(const s of[-1,1])for(const a of A)pezzo(a,.05,.005,C.alt-h,s*(l/2-.025),0,(h+C.alt)/2,cartone[0]);
  const punti=[];if(cop)for(const s of alette)punti.push(pezzo(s,.012,.002,al*.7,h*.36,.004,al*.5,colla),pezzo(s,.012,.002,al*.7,-h*.36,.004,al*.5,colla));
  // fianchi, alette, teste, coperchio, incollatura
  G.userData.forma=(fi,ale,te,co=0,li=0,coll=0)=>{A.forEach(a=>a.userData.a(fi));alette.forEach(a=>a.userData.a(ale));teste.forEach(a=>a.userData.a(te));if(cop){cop.userData.a(co);inc.userData.a(li);sopra.forEach(a=>a.userData.a(Math.max(0,te-90)*2))}for(const o of punti)o.visible=!!coll};return G}
// stampa del cliente sul lato lungo, la stessa del motore; si tiene solo l'ultima
let stampa=null;function lato(S,C){if(stampa)for(const m of stampa){m.map?.dispose();m.dispose()}const c=CONFEZIONI.scatola(C,{americana:S.m.raggruppa==='cube',nastro:false,nome:R.marchio?.(S)||'',riga:`${C.per} × ${R.kgn(S.kg)}, ${R.PRODOTTI[S.prod].nome}`});c.geo.dispose();stampa=[...new Set(c.mat)];return c.mat[4]}

// ---------- struttura ----------
const palo=(p,x,z,h,s=.08,c=K.in_)=>{p.b(s,h-.11,s,x,(h+.11)/2,z,c);piedino(p,x,z,.13,.055,K.ne)};
const riga=(p,a,b,z,y,h,s=.08,c=K.in_)=>p.b(b-a,h,s,(a+b)/2,y,z,c),riga2=(p,a,b,x,y,h,s=.08,c=K.in_)=>p.b(s,h,b-a,x,y,(a+b)/2,c);
// gabbia a vetri: divisioni xs lungo il fronte, ante su z0 e z1, vetri fissi in testa. varchi = lati lasciati liberi
function gabbia(S,g,p,v,xs,z0,z1,y0,H,{lati='ab',doppie=[],testata=.1,loghi=1,fissa=[]}={}){
  const porta=S.o.aperta?()=>{}:anta,a=xs[0],b=xs[xs.length-1],W=.04;for(const z of[z0,z1]){for(const x of xs)palo(p,x,z,H);riga(p,a,b,z,H-testata/2,testata);riga(p,a,b,z,.17,.1)}
  for(const x of[a,b]){riga2(p,z0,z1,x,H-testata/2,testata);riga2(p,z0,z1,x,.17,.1)}p.b(b-a,.014,z1-z0,(a+b)/2,.2,(z0+z1)/2,K.gr);
  [z0,z1].forEach((z,k)=>{const s=k?1:-1;for(let i=1;i<xs.length;i++){const u=xs[i-1]+W+.015,w=xs[i]-W-.015;if(!fissa.includes(k+''+i))porta(p,v,'x',u,w,y0,H-testata-.015,z+s*.03,s,{cer:i%2?1:-1,man:i%2?w-.07:u+.07});if(loghi&&(i+k)%2)stemma(v,(u+w)/2-(w-u)*.2,H-testata-.22,z+s*.046,.2,s>0?0:PI)}});
  if(lati.includes('a'))porta(p,v,'z',z0+W+.02,z1-W-.02,y0+.62,H-testata-.015,a-.02,-1,{cer:0});if(lati.includes('b'))porta(p,v,'z',z0+W+.02,z1-W-.02,y0+.62,H-testata-.015,b+.02,1,{cer:0})}
// pulsantiera sospesa a un braccio di tubo quadro chiaro con gli snodi neri, come nelle foto. (x,z) = pannello, (xa,za) = colonnina sul tetto
function braccio(p,g,x,y,z,xa,za,H,su,ry=0){pannello(p,g,x,y,z,{ry,l:.56});p.b(.09,su-y-.24,.075,x,(su+y+.24)/2,z,K.ch).b(.12,.12,.11,x,su,z,K.sc).t([x,su,z],[xa,su,za],.085,K.ch,.075).b(.11,.12,.11,xa,su-.01,za,K.sc).c(.05,su-H,xa,(su+H)/2,za,K.sc,'y',.06,16);torretta(p,x,su+.05,z)}
const cavi=(p,x,y,z,n=5,l=.5)=>{for(let i=0;i<n;i++)p.tb([[x+i*.03,y,z],[x+.05+i*.035,y-l*.4,z+.05],[x-.05+i*.05,y-l*.8,z+.02*i],[x+.15+i*.06,y-l,z+.1]],.009,[TUBI,K.ar,TUBI,K.ne,'#d9d2bd'][i%5],5)};

// ---------- fardellatrici ----------
// bandelle del forno: strisce appese che si alzano dove passa il pacco
function bandelle(g,x,y0,y1,w,meta){const n=9,L=y1-y0,o=[...Array(n)].map((_,i)=>{const z=(i-(n-1)/2)*w/n,k=gruppo(g,x,y1,z);pezzo(k,.007,L,w/n+.006,(i%2)*.006,-L/2,0,BANDA[i%2]);return[k,z]});
  return(xc,l,alto)=>{const A=Math.acos(Math.max(.05,Math.min(1,(y1-alto)/L))),dA=xc+l/2-x,dB=xc-l/2-x,su=dA<=0?0:dB<Math.sin(A)*L*.75?Math.min(A,Math.atan2(dA,Math.max(.02,y1-alto))):A*(1-lim(dB,Math.sin(A)*L*.75,Math.sin(A)*L*.75+.12));for(const [k,z] of o)k.rotation.z=Math.abs(z)<meta+w/n/2?su:su*.12}}
const BANDA=[mat(BRACE,{roughness:.38}),mat('#7a1f1c',{roughness:.38})];
// film teso su una spezzata in xy: tratti rigidi, così anche l'AR li registra
function velo(g,n,w){const l=[...Array(n)].map(()=>{const o=pezzo(g,1,.0022,w,0,0,0,pvc);o.castShadow=false;return o});return(P,k=1)=>l.forEach((o,i)=>{const a=P[i],b=P[i+1],d=a&&b?Math.hypot(b[0]-a[0],b[1]-a[1]):0;o.visible=d>.003;if(d>.003){o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);o.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);o.scale.set(d,.0022,w*k)}})}
// parte comune: tavola nera, spintore, film sopra e sotto, barra che salda e taglia, forno. xc = piano della saldatura
const YF=.85;
function fardella(S,g,p,v,mis,C,xc,o0,o1,OW,OH){
  const V_=!!C.ritto,xp=xc-.55,x0=xp-(V_?.63:1.08),y=YF,l=C.lung,w=C.larg,h=C.alt,yt=y+h,LF=w+.16,fermo=xc+.1+l/2,esce=o0+.6,yr=y+Math.max(.44,h+.16),ym=y+h*.5;
  // tavola di raccolta con le sponde, nastro blu dopo la barra
  p.b(xc-.05-x0,.02,.72,(xc-.05+x0)/2,y-.012,0,NERO).b(xc-.05-x0,.07,.05,(xc-.05+x0)/2,y-.055,.34,ACC).b(xc-.05-x0,.07,.05,(xc-.05+x0)/2,y-.055,-.34,ACC);for(const x of[x0+.08,xc-.16])for(const s of[-1,1])p.b(.07,y-.29,.07,x,(y-.09+.2)/2,s*.32,K.gr).b(.14,.014,.14,x,.215,s*.32,K.gr);
  for(const s of[-1,1]){p.b(l+.08,.1,.012,xp,y+.06,s*(w/2+.022),ACC);for(const x of[-1,1])p.a([xp+x*l*.35,y+.06,s*(w/2+.03)],[xp+x*l*.35,y+.06,s*.42],.009,ACC,8).b(.05,.09,.04,xp+x*l*.35,y+.05,s*.42,K.gr)}
  const n0=xc+.05,n1=o0+.02;p.b(n1-n0,.024,.62,(n0+n1)/2,y-.014,0,TUBI).b(n1-n0-.04,.1,.56,(n0+n1)/2,y-.09,0,K.gr);for(const x of[n0,n1])p.c(.026,.62,x,y-.028,0,TUBI,'z',.026,16);for(const s of[-1,1]){p.b(n1-n0,.12,.03,(n0+n1)/2,y-.07,s*.335,K.in_);for(const x of[n0+.1,n1-.1]){p.b(.06,y-.34,.06,x,(y-.14+.2)/2,s*.33,K.gr);bullone(p,x,y-.06,s*.352,'z')}p.a([n0+.06,y+.1,s*(w/2+.1)],[n1+.02,y+.1,s*(w/2+.1)],.011,'#dcdfe2',8);p.a([n0+.12,y+.1,s*(w/2+.1)],[n0+.12,y-.05,s*.345],.009,K.gr,8)}motore(p,(n0+n1)/2,y-.24,.12,'z',.85,NERO);
  // bobine: sopra sul supporto a sbalzo motorizzato, sotto a terra davanti al nastro
  const bx=xc-.42,by=1.78,cx=xc-.32,cy=.44,Rs=.135;for(const [x,q,r] of[[bx,by,Rs],[cx,cy,.12]]){p.c(r,LF,x,q,0,'#e6eef5','z',r,36).c(.04,LF+.03,x,q,0,'#c9a36a','z',.04,18).c(.018,.98,x,q,0,ACC,'z');for(const s of[-1,1]){p.an(r*.72,.0025,x,q,s*(LF/2+.001),'#c4d0db').c(.06,.05,x,q,s*(LF/2+.05),K.sc,'z').b(.2,.16,.03,x-.02,q-.02,s*.48,ACC)}}
  for(const s of[-1,1]){p.t([bx,by-.05,s*.5],[xc-.08,by+.2,s*.5],.06,ACC,.04).b(.3,.06,.05,cx,cy-.14,s*.48,K.gr).b(.06,.2,.06,cx,cy-.17,s*.48,K.gr)}motore(p,bx-.02,by,.62,'z',.8,NERO);motore(p,cx-.02,cy,-.62,'z',.7,NERO);
  // rulli di rinvio e ballerino, film dalle bobine al piano di saldatura
  const rx=xc-.03,A=[[bx+Rs*.6,by+Rs*.8],[bx+.2,by+.06],[bx+.12,1.5],[bx+.3,yr+.12],[rx-.0,yr]],B=[[cx+.08,cy+.09],[cx+.2,cy+.02],[cx+.1,cy+.22],[rx,y-.14]];
  for(const P of[A.slice(1),B.slice(1)])for(const [x,q] of P)p.c(.02,.94,x-.018,q+.004,0,ACC,'z',.02,14);velo(g,4,LF)(A);velo(g,3,LF)(B);for(const s of[-1,1])p.b(.05,.42,.02,bx+.16,1.62,s*.48,ACC).b(.24,.03,.02,cx+.14,cy+.12,s*.48,ACC);
  // telaio della saldatura: montanti con guide e viti, cilindri, barra sopra e barra sotto
  for(const s of[-1,1]){p.b(.11,1.86,.08,xc+.01,1.13,s*.56,ACC).b(.03,1.3,.02,xc+.01,1.1,s*.512,K.ne).b(.2,.02,.16,xc+.01,.21,s*.56,K.gr);cilindro(p,[xc+.09,2.0,s*.47],[xc+.09,1.5,s*.47],.03,.7);if(s>0)p.tb([[xc+.1,2.0,s*.47],[xc+.13,1.9,s*.53],[xc+.09,1.5,s*.61],[xc+.03,1.0,s*.61]],.009,TUBI,6)}p.b(.14,.09,1.24,xc+.02,2.06,0,ACC);cassetta(p,xc+.12,1.72,.6,.12,.2,.08);catena(p,[[xc+.16,2.0,.66],[xc+.16,1.6,.68],[xc+.22,1.45,.68],[xc+.28,1.6,.68],[xc+.28,1.9,.68]],.06,.035);
  const barra=u=>{const k=new Pz();k.b(.05,.07,LF+.12,0,u*.05,0,ACC).b(.026,.022,LF+.04,0,u*.011,0,TEFLON).b(.07,.05,.98,.03,u*.1,0,K.sc);for(const s of[-1,1])k.b(.07,.16,.05,.03,u*.12,s*.475,K.gr).b(.03,.05,.05,.03,u*.06,s*(LF/2-.05),K.bi);if(u>0)k.b(.003,.03,LF,-.002,.0,0,'#dcdfe2');return k.m(g)},bs=barra(1),bg=barra(-1),spia=new T.Mesh(new T.SphereGeometry(.02,12,8),new T.MeshBasicMaterial({color:'#ff8a1f'}));spia.position.set(xc+.05,1.85,.62);g.add(spia);
  // spintore: esce da sotto la tavola dietro la fila e la porta oltre il film
  const sp=(()=>{const k=new Pz(),hp=Math.min(.2,h*.75);k.b(.014,hp,w*.88,-.007,hp/2+.015,0,'#dcdfe2');for(const s of[-1,1])k.b(.2,.03,.03,-.1,.05,s*w*.25,ACC).b(.03,.34,.03,-.2,-.11,s*w*.25,ACC);return k.m(g)})();for(const s of[-1,1])p.c(.014,xc-x0,(xc+x0)/2,y-.3,s*.2,'#dcdfe2','x',.014,10);
  // raccolta: in piedi scivolano sulla tavola con il girasacchi, stesi li posa la testa a ventose
  const P0=V(x0,y+(V_?mis.lung:mis.alt)/2,0),rac=V_?raccolta(g,C,mis,V(xp,y,0),P0,EU(0,PI/2,PI/2)):strati(g,C,mis,V(xp,y,0),P0,new T.Quaternion(),.09+mis.alt/2);
  let testa,carro;if(V_){const k=new Pz();k.b(.012,mis.lung*.55,mis.larg*.75,-.006,0,0,'#dcdfe2').b(.03,.03,.3,-.02,.02,.2,ACC).b(.05,.14,.05,-.02,.02,.36,NERO);testa=k.m(g);p.c(.012,xc-x0+.1,(xc+x0)/2-.05,y+mis.lung*.5+.02,.44,'#dcdfe2','x',.012,10).b(xc-x0,.05,.05,(xc+x0)/2,y+mis.lung*.5-.04,.47,ACC);for(const s of[-1,1])p.c(.07,.05,x0,y+.07,s*(mis.larg/2+.13),NERO,'y',.06,22).b(.16,.05,.16,x0,y+.01,s*(mis.larg/2+.13),ACC)}
  else{testa=testaVentose(g,rac,mis,.55);const k=new Pz();k.b(.2,.16,.12,0,0,-.1,NERO).b(.16,.2,.05,0,0,.0,ACC);motore(k,0,.14,-.12,'y',.6,NERO);carro=k.m(g);p.b(1.5,.09,.07,xp-.45,1.93,-.24,ACC).b(1.5,.02,.02,xp-.45,1.985,-.24,'#dcdfe2');for(const x of[xp-1.17,xp+.25])p.b(.06,.06,.6,x,1.93,-.5,ACC);catena(p,[[xp-.8,2.0,-.34],[xp-.4,2.02,-.34],[xp,2.0,-.34]],.06,.035)}
  // forno di termoretrazione: basamento, cassa, bocche, tappeto a rete, ventilatore
  const xm=(o0+o1)/2,OL=o1-o0,W=OW/2,bo=y-.1,co=K.ac;p.b(OL,bo-.16,OW,xm,(bo+.16)/2,0,co).b(OL,.36,OW,xm,OH-.18,0,co);for(const s of[-1,1])p.b(OL,OH-bo-.34,W-.34,xm,(bo+OH-.34)/2,s*(W+.34)/2,co);p.b(OL-.02,.03,.68,xm,y-.03,0,K.sc);
  for(const x of[o0,o1])for(const s of[-1,1]){p.b(.012,OH-bo-.34,.04,x,(bo+OH-.34)/2,s*.36,K.in_)}for(const s of[-1,1]){for(const x of[o0+.03,o1-.03])p.b(.05,OH-.15,.012,x,(OH+.15)/2,s*(W+.004),K.in_);p.b(OL,.04,.014,xm,OH-.02,s*(W+.004),K.in_).b(OL,.05,.03,xm,bo+.0,s*(W+.008),K.in_).b(OL,.05,.014,xm,.19,s*(W+.004),K.in_);for(let x=o0+.1;x<o1;x+=.3)for(const q of[OH-.03,bo+.06])bullone(p,x,q,s*(W+.012),'z',.008);for(const x of[o0+.12,o1-.12])piedino(p,x,s*(W-.1),.17,.06,ACC)}
  const rete=(a,b)=>{p.b(b-a,.012,.62,(a+b)/2,y-.012,0,NERO);for(let x=a+.012;x<b;x+=.026)p.b(.007,.005,.62,x,y-.004,0,'#8f959b')};rete(o0,o0+.32);rete(o1-.3,o1+.32);for(const s of[-1,1])p.b(.36,.1,.03,o1+.17,y-.05,s*.335,ACC);p.c(.035,.62,o1+.32,y-.045,0,K.sc,'z',.035,14);
  const apri=bandelle(g,o0+.012,y+.012,OH-.35,.68,w/2),apri2=bandelle(g,o1-.012,y+.012,OH-.35,.68,w/2);
  const passo=orologio(C.per,rac.passo),web=velo(g,6,LF),pac=velo(g,6,LF),J=1/C.per,I=Math.min(rac.passo*J,.25),a=rac.posa*J,p0=a+.08*I,p1=a+.36*I,r1=a+.52*I,c0=r1+.02*I,c1=c0+.045,t1=c1+.13,t2=t1+.05,B0=xp-l/2,B1=xc+.1,loc=V();
  g.userData.pila=[xp,y];g.userData.radice=g;g.userData.anima=(f,n)=>{if(!rac.avvia())return;const k=passo(f,n),q=k.q,spinge=tra(q,p0,p1),va=lis(lim(q,t2,.985)),bar=su_giu(q,c0,c1,t1,t2),fuso=q>t1-.03,xb=B0+(B1-B0)*spinge+(esce-l/2-B1)*va,xf=xb+l,xx=xb+l/2,ritira=tra(q,.8,.96);
    const m=rac.muovi(k,V(xx,y,0),.999);if(V_){const u=tra(k.s,.7,.8),v=tra(k.s,.8,.95),b=V(m.o.x-mis.alt/2-.004,m.o.y,m.o.z);if(k.s<.29)b.x=P0.x-mis.larg/2-.02;else if(k.s<.36)b.x+=(1-lim(k.s,.29,.36))*(mis.alt-mis.larg)/2;testa.position.set(b.x+(P0.x-mis.larg/2-.02-b.x)*v,b.y+.0,b.z*(1-v));testa.position.x-=.03*u}
    else{testa.position.copy(m.h);testa.quaternion.copy(m.hr);carro.position.set(m.h.x,1.93,-.14)}
    const torna=tra(q,p1,r1);sp.position.set(B0-.03+(xb+.026-B0)*spinge*(q<p1?1:0)+(q>=p1?(B1-B0+.026)*(1-torna):0),y-.26*(1-su_giu(q,a,p0,r1,r1+.08*I)),0);
    // la barra scende dietro la fila, salda i due film e taglia in mezzo: davanti resta il fardello, dietro la tenda per il prossimo
    bs.position.set(xc,yr+.07+(ym-yr-.07)*bar,0);bg.position.set(xc,y-.13+(ym-y+.13)*bar,0);spia.visible=bar>.9;
    const Rt=[rx,yr],Rb=[rx,y-.14],in_=xf>rx,bx_=Math.max(xb,rx+.001);if(!in_||fuso){const e=fuso?(1-lim(q,t1,t2)):0;web([Rt,[rx+(xc-rx)*e,ym],Rb])}else{const pu=Math.min(yr+(yt-yr)*lim(xc,rx,xf),yr+.07+(ym-yr-.07)*bar),pg=Math.max(y-.004,y-.13+(ym-y+.13)*bar);web(bar>.02?[Rt,[xc,pu],[bx_,Math.min(yt+.004,yt)],[xf,yt],[xf,y+.002],[xc,pg],Rb]:[Rt,[xf,yt+.003],[xf,y+.002],[xc-.0,y+.002],Rb])}
    const cd=(.1-.09*ritira);if(fuso)pac([[xb-cd,ym],[xb,yt+.002],[xf,yt+.002],[xf,y+.002],[xb,y+.002],[xb-cd,ym]],1-.13*ritira);else pac([]);
    apri(xx,l,yt);let E=null;const ra=g.parent?.parent;if(ra)for(const o of ra.children)if(o.isMesh&&o.userData.sacco&&!o.isInstancedMesh){g.worldToLocal(loc.copy(o.position));if(Math.abs(loc.z)<.1&&loc.x>o1-.9&&loc.x<o1+.9&&(!E||Math.abs(loc.x-o1-.1)<Math.abs(E-o1-.1)))E=loc.x}E===null?apri2(o1-9,l,yt):apri2(E,l,yt)};
  return{y,xp,x0,esce}}
// il pressino su colonnine in uscita: piatto che assesta il fardello
const uscita=(p,a,b,y)=>{p.b(b-a,.012,.63,(a+b)/2,y+.001,0,TUBI);for(const s of[-1,1])p.b(b-a,.13,.035,(a+b)/2,y-.06,s*.345,ACC)};

altre.bundleh=(S,mis,G,sacco,C)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),xc=-1.3,o0=-.35,o1=1.5,H=2.15,porta=S.o.aperta?()=>{}:anta,a=-3.2,b=-.42,z0=-1.2,z1=1.05,zs=.62,xs=.62;
  const {y}=fardella(S,g,p,v,mis,C,xc,o0,o1,1.36,1.66);
  // cabina più larga del forno, con lo spigolo davanti smussato verso l'uscita come nella foto
  const xi=b-xs;for(const [x,z] of[[a,z0],[-1.9,z0],[xi,z0],[b,z0+zs],[b,z1],[-1.55,z1],[a,z1]])palo(p,x,z,H);for(const [q,h] of[[H-.05,.1],[.17,.1]]){riga(p,a,xi,z0,q,h);riga(p,a,b,z1,q,h);riga2(p,z0,z1,a,q,h);riga2(p,z0+zs,z1,b,q,h);p.t([xi,q,z0],[b,q,z0+zs],h,K.in_,.08)}p.b(xi-a,.014,z1-z0,(a+xi)/2,.2,(z0+z1)/2,K.gr).b(b-xi,.014,z1-z0-zs,(b+xi)/2,.2,(z0+zs+z1)/2,K.gr);
  const y0=.24,y1=H-.12;porta(p,v,'x',a+.06,-1.95,y0,y1,z0-.03,-1,{cer:1,man:-2.02});porta(p,v,'x',-1.85,xi-.06,y0,y1,z0-.03,-1,{cer:-1,man:-1.78});porta(p,v,'x',a+.06,-1.6,y0,y1,z1+.03,1,{man:-1.67});porta(p,v,'x',-1.5,b-.06,y0,y1,z1+.03,1,{cer:-1,man:-1.43});porta(p,v,'z',z0+.06,z1-.06,1.3,y1,a-.03,-1,{cer:0});porta(p,v,'z',z0+zs+.08,-.72,y0,y1,b+.03,1,{cer:0});porta(p,v,'z',-.68,z1-.06,1.72,y1,b+.03,1,{cer:0});
  {const q=new Pz(),d=gruppo(g,xi,0,z0);d.rotation.y=-Math.atan2(zs,xs);const L=Math.hypot(xs,zs),vv=gruppo(d);porta(q,vv,'x',.07,L-.07,y0,y1,-.03,-1,{cer:-1,man:.16});stemma(vv,L*.62,1.75,-.046,.2,PI);if(!S.o.aperta)avviso(q,L*.5,1.0,-.03,.07);q.m(d);vv.visible=!S.o.aperta}
  stemma(v,-1.2,1.75,z0-.046,.2,PI);stemma(v,-2.2,1.75,z1+.046,.2);torretta(p,-2.3,H,-.6);p.b(.5,.22,.3,-2.3,H+.1,-.3,K.ac);marchio(g,-2.3,H+.1,-.453,.26,PI);
  // forno: marchio e cartelli sui fianchi, quadro elettrico agganciato in basso, ventilatore a chiocciola sul tetto
  const xm=(o0+o1)/2;for(const s of[-1,1]){marchio(g,xm+.05,1.36,s*.693,.5,s>0?0:PI);const d=gruppo(g),q=new Pz();d.rotation.y=s>0?0:PI;avviso(q,s*(xm-.42),1.3,.688,.08);avviso(q,s*(xm+.52),1.3,.688,.08);q.m(d)}
  p.b(1.3,.62,.3,.3,.42,-.83,K.gr).b(.008,.56,.01,.36,.42,-.982,K.ne).b(1.32,.02,.32,.3,.74,-.83,K.in_);{const d=gruppo(g),q=new Pz();d.rotation.y=PI;griglia(q,-.78,.28,.984,.2,.16,'#dcdfe2');q.c(.03,.03,-.05,.62,.99,K.gi,'z').c(.024,.04,-.05,.62,1.0,K.ro,'z').b(.1,.14,.004,.1,.5,.984,K.gi);avviso(q,.1,.52,.988,.05);q.m(d)}
  p.c(.17,.13,1.2,1.92,-.1,'#e6e9ec','z',.17,30).c(.09,.02,1.2,1.92,-.17,K.ne,'z',.09,20).b(.14,.2,.13,1.33,1.8,-.1,'#e6e9ec').b(.3,.03,.4,1.2,1.68,-.05,ACC);motore(p,1.2,1.92,.1,'z',.95);p.c(.06,.12,.1,1.7,.2,K.gr).c(.09,.02,.1,1.77,.2,K.gr);
  // uscita: puntoni ai lati, nastro blu, colonnine nere e pressino
  for(const s of[-1,1])p.t([o1-.02,1.5,s*.56],[o1+.16,1.5,s*.56],.07,K.in_).t([o1+.14,1.5,s*.56],[o1+.38,y+.02,s*.5],.07,K.in_).b(.5,.05,.12,o1+.22,y-.02,s*.45,K.in_);
  uscita(p,o1+.36,3.0,y);const xq=2.45,pr=y+C.alt;for(const x of[xq-.3,xq+.3])for(const s of[-1,1]){p.c(.032,.62,x,.42,s*.42,'#cacfd4','y',.032,16).b(.1,.14,.1,x,.78,s*.42,K.ne).c(.05,.08,x,.3,s*.42,K.ne,'y',.05,16);piedino(p,x,s*.42,.13,.07);p.a([x,.84,s*.42],[x,pr+.36,s*.42],.013,ACC,8)}for(const s of[-1,1])p.a([xq-.3,.3,s*.42],[xq+.3,.3,s*.42],.025,'#cacfd4',12);p.a([xq,.3,-.42],[xq,.3,.42],.025,'#cacfd4',12);
  p.b(.72,.03,.92,xq,pr+.37,0,K.ch);for(const s of[-1,1])p.c(.022,.32,xq+s*.16,pr+.42,0,K.sc,'y',.022,14);cilindro(p,[xq,pr+.72,0],[xq,pr+.12,0],.032,.6);p.tb([[xq,pr+.68,0],[xq+.2,pr+.62,.2],[xq+.34,pr+.3,.44],[xq+.3,y,.46]],.009,TUBI,6).tb([[xq,pr+.5,.02],[xq-.2,pr+.6,.25],[xq-.36,pr+.2,.45],[xq-.3,y-.1,.47]],.009,TUBI,6);cassetta(p,xq+.42,pr+.1,-.42,.1,.14,.08);
  const pre=new Pz().b(Math.min(.62,C.lung+.05),.014,Math.min(.6,C.larg+.1),0,.02,0,ACC).b(.24,.03,.3,0,.04,0,K.gr).b(.012,.05,.5,-.28,.04,0,ACC).b(.012,.05,.5,.28,.04,0,ACC).m(g);
  for(const x of[-2.7,-1.7])p.t([x,1.95,.5],[x,1.95,1.0],.05,ACC);aria(p,-2.75,.7,-1.05);cavi(p,-2.4,.6,-1.0);cassetta(p,-2.75,1.5,.95,.2,.26,.1);
  p.m(g);v.visible=!S.o.aperta;const an=g.userData.anima,loc=V();
  g.userData.anima=(f,n)=>{an(f,n);let k=0;const ra=g.parent?.parent;if(ra)for(const o of ra.children)if(o.isMesh&&o.userData.sacco&&!o.isInstancedMesh){g.worldToLocal(loc.copy(o.position));if(Math.abs(loc.z)<.1)k=Math.max(k,1-lim(Math.abs(loc.x-xq),.05,.3))}pre.position.set(xq,pr+.005+.12*(1-lis(k)),0)};
  return g};

altre.bundlev=(S,mis,G,sacco,C)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),xc=-1.0,o0=-.1,o1=1.95,H=2.3,W=.95;const {y}=fardella(S,g,p,v,mis,C,xc,o0,o1,1.5,1.6);
  gabbia(S,g,p,v,[-3.3,-2.28,-1.08,-.14],-W,W,.24,H,{lati:'',loghi:0});for(const x of[-3.3,-.14])lastra(v,.008,H-1.55-.12,2*W-.12,x,(H-.1+1.55)/2,0,vetro3);
  // testata sul tetto con marchio e torretta, traversa e luci interne
  p.b(.36,.2,.9,-1.74,H+.1,-.45,K.ac);marchio(g,-1.74,H+.1,-.903,.26,PI);p.c(.045,.05,-1.76,H+.22,-.7,K.ne).c(.04,.07,-1.76,H+.28,-.7,K.ro).c(.04,.04,-1.76,H+.34,-.7,K.ne);p.b(1.7,.05,.06,-1.5,2.12,-.2,ACC).b(.9,.03,.05,-2.8,2.1,-.5,'#f4f8fb').b(.9,.03,.05,-.65,2.1,-.5,'#f4f8fb');for(const x of[-3.15,-.3])for(const s of[-1,1])golfare(p,x,H,s*.8);
  {const d=gruppo(g),q=new Pz();d.rotation.y=PI;for(const x of[1.62,2.4])for(const h of[1.32,1.2])avviso(q,x-.05,h,W+.06,.075);
    // forno: due sportelli chiari in basso, marchio e cartello
    marchio(g,1.0,1.28,-.765,.44,PI);q.b(.09,.17,.004,-1.0,.78,.768,K.gi);avviso(q,-1.0,.8,.772,.05);for(const x of[-1.42,-.52]){q.b(.52,.32,.02,x,.42,.76,'#e9eae4').b(.05,.03,.02,x,.44,.775,K.ne);for(const i of[-1,1])for(const j of[-1,1])bullone(q,x+i*.23,.42+j*.13,.772,'z',.009)}
    // quadro elettrico alto sull'angolo d'ingresso, a filo della cabina
    quadro(q,d,3.62,.72,.52,2.12,.5);q.m(d)}marchio(g,1.0,1.28,.765,.44);
  p.c(.13,.18,.6,1.7,.1,K.gr).c(.16,.02,.6,1.8,.1,K.in_);motore(p,.6,1.95,.1,'y',.9);
  // uscita: fianchi inclinati bassi e nastro blu
  for(const s of[-1,1])p.t([o1,1.38,s*.62],[o1+.26,1.38,s*.62],.05,K.in_).t([o1+.24,1.4,s*.62],[o1+.4,y+.04,s*.55],.05,K.in_).b(.46,.09,.1,o1+.2,y-.03,s*.47,K.in_);uscita(p,o1+.38,2.95,y);
  // dentro: asse delle bobine e della saldatura, gruppo aria, cavi arancio, catene
  aria(p,-3.05,.7,-.78);cavi(p,-2.9,.55,-.5,5,.32);cavi(p,-2.2,.5,-.3,5,.28);for(const x of[-2.9,-2.1,-1.5]){p.b(.06,1.9,.06,x,1.15,.8,ACC);cilindro(p,[x+.1,1.9,.7],[x+.1,1.35,.6],.028)}catena(p,[[-2.9,2.05,.62],[-2.2,2.08,.62],[-1.3,2.05,.62]],.07,.04);cassetta(p,-2.5,1.6,.84,.24,.3,.1);p.b(.5,.16,.14,-2.95,.62,.62,K.sc);motore(p,-2.7,.44,.5,'x',.9,NERO);
  p.m(g);v.visible=!S.o.aperta;return g};

// ---------- MF CUBE ----------
// La linea del cartone corre lungo x del gruppo ln: forma a -2, carico a 0, chiusura da 1.3. Ad angolo ln gira di un quarto di giro (foto principale), in linea resta parallela al prodotto (catalogo, pagina 2)
const YC=.72,FO=-2,CH=1.42,ES=2.2,ZL=1.2;
altre.cube=(S,mis,G,sacco,C)=>{
  const AN=S.o.piantac!=='linea',g=gruppo(),ln=gruppo(g,0,0,AN?0:ZL),p=new Pz(),v=gruppo(ln),y=YC,{lung:l,larg:w,alt:h}=C,e=w/2,porta=S.o.aperta?()=>{}:anta;if(AN)ln.rotation.y=PI/2;ln.updateMatrixWorld(true);
  const nz=S.o.sigilla==='nastro',PZ=AN?-.95:-ZL;
  // via a rulli con i nastri rossi che stringono la scatola ai fianchi
  for(const s of[-1,1]){p.b(4.9,.14,.04,-.15,y-.1,s*.36,K.in_);for(const [a,b] of[[-1.5,-.62],[-.5,.72],[.86,2.1]]){p.b(b-a,.075,.06,(a+b)/2,y+.09,s*(e+.045),K.ro).b(b-a-.06,.012,.075,(a+b)/2,y+.134,s*(e+.05),ACC);for(const x of[a,b])p.c(.03,.075,x,y+.09,s*(e+.045),K.ro,'y',.03,14).c(.012,.1,x,y+.09,s*(e+.045),ACC,'y',.012,8);for(const x of[a+.15,b-.15])p.a([x,y+.09,s*(e+.08)],[x,y+.03,s*.36],.011,ACC,8)}for(const x of[-1.45,-.7,.7,2.0])p.b(.07,y-.28,.07,x,(y-.17+.11)/2,s*.33,K.gr),piedino(p,x,s*.33,.13,.05,ACC)}
  for(let x=-1.42;x<2.25;x+=.085)if(Math.abs(x)>.02||1)for(const s of[-1,1])p.c(.02,.24,x,y-.025,s*.22,'#cacfd4','z',.02,9);motore(p,.6,y-.3,.1,'z',.9);motore(p,-1.1,y-.3,.1,'z',.9);
  // corpo di formatura con il magazzino dei cartoni stesi, in piedi di taglio sul lato
  const gab=(xs,a,b,H,o)=>gabbia(S,ln,p,v,xs,a,b,.24,H,o),HF=1.98;gab([-3.05,-1.95,-.85],-.72,.72,HF,{lati:'',testata:.14});p.b(.02,1.5,.5,-3.075,1.02,-.4,K.in_);bordo(p,-2.95,-.95,HF-.12,HF-.02,-.762,-1);
  {const q=new Pz(),d=gruppo(ln,-3.05,0,0);d.rotation.y=-PI/2;q.b(.5,1.15,.12,-.42,1.12,.07,K.gr).b(.17,.12,.01,-.42,1.4,.132,K.ne).b(.14,.09,.004,-.42,1.4,.139,'#7fc4ee');for(let i=0;i<4;i++)q.c(.013,.02,-.54+i*.07,1.2,.137,[K.ve,K.bl,K.ro,K.bi][i],'z');q.c(.034,.008,-.42,1.06,.135,K.gi,'z').c(.024,.03,-.42,1.06,.15,K.ro,'z');q.b(.34,.3,.1,-.42,.4,.06,K.gr);aria(q,-.3,.78,.12);volantino(q,-.05,1.5,.1,.06);volantino(q,-.05,.62,.1,.06);stemma(d,.15,1.62,.03,.2);q.m(d)}
  const MZ=.86,lb=l+w,ya=y-e,hb=h+w;for(let i=0;i<20;i++)p.b(lb,hb,.0075,FO+w/2,y+h/2,MZ+.02+i*.014,i%2?CART:'#c49659');for(const x of[-1,1])p.b(.05,HF-.3,.05,FO+w/2+x*(lb/2+.05),(HF-.3)/2+.12,MZ+.34,K.in_).b(.012,.12,.42,FO+w/2+x*(lb/2+.02),y+h/2,MZ+.14,ACC);p.b(lb+.2,.05,.44,FO+w/2,ya-.05,MZ+.16,K.in_).b(lb*.8,.05,.03,FO+w/2,y+h+e*.6,MZ+.33,K.sc).b(lb*.6,.3,.03,FO+w/2,y+h*.5,MZ+.33,ACC);for(const x of[-1.2,1.2])palo(p,FO+.12+x*.88,1.3,HF-.2);riga(p,FO-.94,FO+1.18,1.3,HF-.25,.1);riga(p,FO-.94,FO+1.18,1.3,.17,.1);for(const x of[FO-.94,FO+1.18]){riga2(p,.72,1.3,x,HF-.25,.1);riga2(p,.72,1.3,x,.17,.1)}cilindro(p,[FO+.1,y+h*.5,1.24],[FO+.1,y+h*.5,MZ+.34],.026);
  // braccio che prende il cartone, ventosa opposta che lo apre, piegatori del fondo
  const bra=(s)=>{const k=new Pz();k.b(l*.7,.04,.04,0,0,s*.09,ACC).b(.04,.36,.04,0,-.0,s*.09,ACC).b(.05,.05,.5,0,0,s*.34,K.gr);for(const x of[-1,1])for(const j of[-1,1])k.a([x*l*.28,j*.13,s*.02],[x*l*.28,j*.13,s*.09],.008,ACC,8).c(.026,.02,x*l*.28,j*.13,s*.01,TUBI,'z',.02,14).b(.02,.28,.02,x*l*.28,0,s*.09,ACC).tb([[x*l*.28,j*.13,s*.09],[x*l*.2,j*.1,s*.18],[0,.05,s*.24]],.008,TUBI,5);return k.m(ln)},b1=bra(1),b2=bra(-1);p.b(1.7,.07,.07,FO+.1,y+h*.62+.3,-.62,ACC).b(.07,.07,1.3,FO-.5,1.72,0,ACC).b(.07,.07,1.3,FO+.6,1.72,0,ACC);catena(p,[[FO-.5,1.78,-.5],[FO-.5,1.8,0],[FO-.5,1.78,.5]],.06,.035);for(const s of[-1,1])cilindro(p,[FO+s*.55,.3,-.3],[FO+s*.4,.5,-.12],.024);
  const pie=[-1,1].map(s=>{const k=new Pz();k.b(.05,.02,.16,0,0,0,'#2c9a4b').b(.03,.26,.03,0,-.13,0,ACC);return k.m(ln)});aria(p,FO-.75,.5,-.6);cavi(p,FO-.3,.45,-.5);
  // cassetta bianca con il marchio e torretta
  p.b(.95,.3,.42,-2.0,HF+.15,-.1,K.bi);marchio(ln,-2.0,HF+.15,-.313,.42,PI);marchio(ln,-2.0,HF+.15,.113,.42);marchio(ln,-2.478,HF+.15,-.1,.34,-PI/2);torretta(p,-2.9,HF,-.6);
  // corpo del pick and place: davanti alla linea, dal lato del prodotto
  const z0=PZ-(AN?1.15:.62),z1=-.5,HT=2.32,zm=(z0+z1)/2;gab([-.8,.8],z0,z1,HT,{lati:'',loghi:1,testata:.14,fissa:['11']});for(const x of[-.8,.8])for(const z of[z0,z1]){piede(p,x,z,.22,K.in_)}for(const x of[-1,1]){porta(p,v,'z',z0+.06,AN?zm:PZ-.36,.24,HT-.16,x*.83,x,{man:z0+.2,cer:-1});if(AN)porta(p,v,'z',zm+.04,z1-.06,.24,HT-.16,x*.83,x,{cer:1})}
  if(AN){/* il prodotto entra dalla parete di fondo del corpo: sotto resta il varco */}
  for(const x of[-.5,.5])p.b(.09,.12,.62-z0,x,HT+.06,(.62+z0)/2,K.in_);for(const x of[-.5,.5])palo(p,x,.62,HT+.1,.07);riga(p,-.55,.55,.62,HT+.05,.1);for(const x of[-.5,.5])p.b(.02,.02,.56-z0,x,HT+.13,(.56+z0)/2,'#dcdfe2');catena(p,[[.62,HT+.1,z0+.1],[.62,HT+.12,-.6],[.62,HT+.1,.4]],.08,.045);
  const P0w=V(AN?-.95:0,.85+mis.alt/2,0),P0=ln.worldToLocal(P0w.clone()),Q0=ln.quaternion.clone().invert(),rac=strati(ln,C,mis,V(0,y,0),P0,Q0,.12+mis.alt/2+(e*.62));
  // piano di presa dopo la fine del nastro, dove si compone lo strato
  {const L=rac.A+mis.lung*.2+.06,W=rac.B+.08,c=P0.clone().addScaledVector(rac.avanti,L/2);p.b(AN?W:L,.02,AN?L:W,c.x,.838,c.z,K.gr);const f=P0.clone().addScaledVector(rac.avanti,L+.005);p.b(AN?W:.01,.05,AN?.01:W,f.x,.86,f.z,ACC);for(const x of[-.15,.15])p.t([c.x+x,.2,PZ-.02],[c.x+x,.83,PZ-.02],.05,ACC).b(.05,.05,.3,c.x+x,.8,PZ+(AN?-.14:0),ACC)}
  const testa=testaVentose(ln,rac,mis,Math.max(1,HT+.42-rac.alta)),car=(()=>{const k=new Pz();k.b(1.08,.1,.2,0,0,0,ACC).b(.24,.34,.16,.0,.12,-.13,K.bl).b(.2,.4,.06,0,.1,.09,ACC);motore(k,.22,.16,-.1,'y',.75,NERO);for(const s of[-1,1])k.b(.08,.07,.24,s*.5,-.02,0,NERO);k.tb([[-.06,.3,.02],[-.14,.62,.1],[-.34,.58,.24],[-.4,.15,.3],[-.3,.05,.12]],.034,'#e8e2cf',10);return k.m(ln)})();
  // soffiante e colonna con il tubo bianco del vuoto sul tetto
  p.c(.17,.16,-.45,HT+.34,z0+.3,'#cacfd4','x',.17,26).c(.1,.05,-.33,HT+.34,z0+.3,K.gr,'x',.1,20).b(.5,.04,.42,-.4,HT+.14,z0+.3,K.gr);motore(p,-.68,HT+.34,z0+.3,'x',1.05,'#8f959b');p.b(.08,.86,.08,-.66,HT+.43,-.62,K.in_).tb([[-.35,HT+.45,z0+.36],[-.25,HT+.8,z0+.5],[-.5,HT+.86,-.8],[-.64,HT+.8,-.64]],.04,'#e8e2cf',10).c(.05,.12,-.64,HT+.84,-.62,ACC);
  if(AN)braccio(p,ln,-.36,1.45,z0-.42,-.36,z0+.25,HT,2.72,PI);else braccio(p,ln,.55,1.45,z0-.3,.55,z0+.2,HT,2.72,PI);
  // corpo di chiusura: nastratrice o colla sopra e sotto, spingitori ai lati
  gab([.98,1.78,2.62],-.72,.72,HF,{testata:.14,lati:''});for(const x of[.98,2.62])lastra(v,.008,HF-1.55,1.3,x,(HF+1.35)/2,0,vetro3);const yt=y+h,TX=CH+.42;p.b(.09,1.75,.09,TX,1.0,-.56,ACC).b(.09,.08,.6,TX,yt+.42,-.3,ACC).b(.09,1.75,.09,TX,1.0,.56,ACC).b(.02,1.5,.02,TX-.055,1.05,-.56,'#dcdfe2');volantino(p,TX,HF+.05,-.56,.06);
  if(nz)for(const [u,b] of[[1,yt+.02],[-1,y-.03]]){p.b(.44,.14,.014,TX,b+u*.13,.05,TUBI).b(.44,.14,.014,TX,b+u*.13,-.05,TUBI).c(.1,.05,TX-.04,b+u*.27,0,'#d9b478','z',.1,26).c(.04,.056,TX-.04,b+u*.27,0,'#ffffff','z',.04,16).c(.024,.07,TX-.19,b+u*.04,0,K.ar,'z',.024,16).c(.024,.07,TX+.18,b+u*.04,0,K.ar,'z',.024,16).b(.02,.05,.06,TX+.04,b+u*.05,0,'#dcdfe2').b(.003,.006,.05,TX-.13,b+u*.16,0,'#ecd0a0')}
  else{p.b(.34,.42,.28,TX+.42,.5,.42,K.ar).b(.3,.03,.24,TX+.42,.73,.42,K.ne);for(const s of[-1,1])p.b(.14,.08,.05,TX-.5,yt+.22,s*.12,K.ar).c(.01,.05,TX-.5,yt+.16,s*.12,ACC).tb([[TX-.5,yt+.26,s*.12],[TX-.2,yt+.5,.3],[TX+.3,yt+.3,.5],[TX+.42,.74,.44]],.014,K.ne,7);p.b(.5,.02,.12,TX,yt+.035,0,ACC).b(.3,.05,.08,TX,yt+.07,0,K.gr)}
  aria(p,2.0,.6,.6);cavi(p,1.3,.5,.4);p.b(.24,.3,.14,2.72,1.35,-.5,K.bi);for(let i=0;i<3;i++)p.c(.013,.03,2.66+i*.05,1.42,-.575,[K.ve,K.ro,K.bl][i],'z');avviso(p,1.4,HF-.07,.765,.07);
  // spalle basse fra i corpi, come nella foto: testata inox continua
  for(const s of[-1,1])riga(p,-.85,.98,s>0?.68:.68,HF-.07,.12);
  p.m(ln);v.visible=!S.o.aperta;
  // piegatori delle falde alte
  const pg=[-1,1].map(s=>{const k=new Pz();k.b(.02,.05,w*.6,0,0,0,'#2c9a4b').b(.03,.7,.03,s*.02,.35,0,ACC);return k.m(ln)}),str=lato(S,C),A=americana(ln,C,str),B=americana(ln,C,str),D=americana(ln,C,str),na=[0,1].map(i=>pezzo(ln,1,.002,.05,0,0,0,nz?nastroAd:colla));
  D.position.set(0,y,0);D.userData.forma(90,50,50,180,180);const passo=orologio(C.per,rac.passo),I=1/C.per,a=(rac.posa+.02)*I,b=a+Math.min(rac.passo*.58*I,.16),sc=V();
  g.userData.pila=[0,y];ln.userData.radice=g;g.userData.anima=(f,n)=>{if(!rac.avvia())return;const k=passo(f,n),q=k.q,m=tra(q,a,b),r=x=>b+(1-b)*x,fuori=tra(q,r(.42),r(.97));
    const xa=CH*m+(ES-CH)*fuori;sc.set(xa,y,0);const mi=tra(q,r(.04),r(.16)),ma=tra(q,r(.18),r(.36));A.position.copy(sc);A.userData.forma(90,50+130*ma,50+130*mi,180,180);
    // cartone nuovo: preso dal magazzino, portato in linea, aperto, fondo piegato; nella finestra del cambio passa al carico
    const pre=q<b?1:tra(q,r(.16),r(.4)),ap=q<b?1:tra(q,r(.42),r(.6)),gc=q<b?1:tra(q,r(.62),r(.74)),gl=q<b?1:tra(q,r(.76),r(.9)),zn=(MZ-w/2)*(1-pre);B.position.set(FO*(q<b?1-m:1),y,q<b?0:zn);B.userData.forma(5+85*ap,90-40*(q<b?1:tra(q,r(.6),r(.8))),90-40*(q<b?1:tra(q,r(.6),r(.8))),90+90*gl,90+90*gc);B.visible=q<b||q>r(.14);
    const st=q<b?tra(q,a*.2,a*.8):1-su_giu(q,r(.0),r(.13),r(.9),r(.99));b1.position.set(FO,y+h*.5,q<b?w/2+.14*st+.01:q<r(.13)?w/2+.15+(MZ-w/2-.15)*tra(q,b,r(.13)):zn+w/2+.01);if(q>r(.9))b1.position.z=w/2+.01+.0*st;
    const u=q<b?1:q<r(.4)?1-tra(q,r(.02),r(.24)):ap;b2.position.set(FO+w*Math.cos((5+85*u)*PI/180),y+h*.5,w/2-w*Math.sin((5+85*u)*PI/180)-.01-.12*(q<b?1:1-su_giu(q,r(.4),r(.42),r(.88),r(.98))));
    pie.forEach((o,i)=>{const s=i?1:-1,d=q<b?0:su_giu(q,r(.6),r(.74),r(.9),r(.98)),t=gc*PI/2*(q<b?0:1);o.position.set(FO+s*(l/2+.03-(.03+e*.55)*Math.sin(t)*d),y-.03-e*.55*(1-Math.sin(t)*d)-.1*(1-d),0)});
    pg.forEach((o,i)=>{const s=i?1:-1,d=su_giu(q,r(.02),r(.16),r(.2),r(.3));o.position.set(CH+s*(l/2+.16-(.16+e*.5)*d),yt+.24-.215*d,0)});
    // nastro o cordone di colla lungo la giunta, posato mentre la scatola passa sotto la testa
    const x0=TX-.12,lu=Math.max(0,Math.min(l,xa+l/2-x0));na.forEach((o,i)=>{o.visible=nz?lu>.004:!i&&q>r(.1)&&ma<.7;if(nz){o.scale.set(lu,.002,.05);o.position.set(xa+l/2-lu/2,i?y-.011:yt+.011,0)}else{o.scale.set(l*.8,.003,.014);o.position.set(xa,yt+.006,0)}});
    A.visible=q<.999;D.visible=q>=b;
    const w_=rac.muovi(k,sc,.999);testa.position.copy(w_.h);testa.quaternion.copy(w_.hr);car.position.set(AN?0:w_.h.x*.0,HT+.19,w_.h.z)};
  return g};

// ---------- WRAP AROUND ----------
// Prodotto in arrivo dietro (z = 0), linea del cartone davanti a z = ZW con i magazzini alti e inclinati sul fianco
const ZW=.95,WF=-1.3,WK=1.3;
altre.wrap=(S,mis,G,sacco,C)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),ln=gruppo(g,0,0,ZW),y=YC,{lung:l,larg:w,alt:h}=C,tipo=C.tipo==='scatola'?'cassa':S.o.cartone,porta=S.o.aperta?()=>{}:anta,H=2.12,zb=-.55,zf=2.45,zt=1.82,a=-2.05,b=2.25,yt=y+h;
  // struttura: fondo dritto, fronte inclinato; pavimento a griglia
  const pend=t=>zf+(zt-zf)*lim(t,.12,H);for(const x of[a,.05,b]){palo(p,x,zb,H);if(x!==.05)p.t([x,.12,zf],[x,H,zt],.09,K.in_,.09);piedino(p,x,zf,.13,.06);riga2(p,zb,zt,x,H-.05,.1);riga2(p,zb,zf,x,.17,.1)}for(const x of[a,b])palo(p,x,.62,H);riga(p,a,b,zb,H-.05,.1);riga(p,a,b,zt,H-.05,.1);riga(p,a,b,zb,.17,.1);riga(p,a,b,zf,.17,.1);p.b(b-a,.014,zf-zb,(a+b)/2,.2,(zf+zb)/2,K.gr);for(let x=a+.15;x<b;x+=.15)p.b(.012,.008,zf-zb-.1,x,.21,(zf+zb)/2,K.sc);
  porta(p,v,'x',a+.06,0,.24,H-.12,zb-.03,-1,{man:-.08});porta(p,v,'x',.1,b-.06,.24,H-.12,zb-.03,-1,{cer:-1,man:.18});for(const [x,s] of[[a,-1],[b,1]]){porta(p,v,'z',zb+.06,.56,1.3,H-.12,x+s*.03,s,{cer:0});porta(p,v,'z',.68,zt-.08,s>0?1.45:.24,H-.12,x+s*.03,s,{man:.78,cer:-1});stemma(v,x+s*.046,1.84,1.3,.2,s*PI/2)}stemma(v,-1.6,1.84,zb-.046,.2,PI);
  // vetro obliquo del fronte fra un magazzino e l'altro
  const inc=Math.atan2(zf-zt,H-.12),obl=(x0,x1)=>{if(S.o.aperta)return;const d=gruppo(v,0,.12,zf);d.rotation.x=-inc;lastra(d,x1-x0,1.88,.008,(x0+x1)/2,1.0,0,vetro3);for(const u of[.35,1.0,1.65])p.b(.07,.06,.03,x0+.03,.12+u*Math.cos(inc),zf-u*Math.sin(inc)+.02,K.ne);p.a([x1-.1,.5,pend(.5)+.05],[x1-.1,1.7,pend(1.7)+.05],.016,K.bi,10)};
  // magazzino: due longheroni inclinati, fogli appoggiati, vasca con i bordi rossi, motoriduttore della vasca in basso
  const hb=Math.min(1.25,2*h+w),mag=(x,lar,alt,n)=>{const d=gruppo(g,x,.12,zf),q=new Pz();d.rotation.x=-inc;for(const s of[-1,1]){q.b(.09,1.98,.06,s*(lar/2+.09),1.06,.06,ACC).b(.03,1.7,.03,s*(lar/2+.09),1.05,.105,'#dcdfe2').b(.02,alt*.8,.2,s*(lar/2+.025),.86+alt*.4,.16,'#cacfd4');motore(q,s*(lar/2+.09),.4,.13,'y',.7,NERO);for(const u of[.25,.75,1.5,1.9])bullone(q,s*(lar/2+.09),u,.093,'z',.01)}
      for(let i=0;i<n;i++)q.b(lar,alt,.0065,0,.86+alt/2,.03+i*.013,i%2?CART:'#c49659');if(n)q.b(lar*.7,.05,.02,0,.86+alt+.02,.03+n*.0065,K.sc);q.m(d);
      const zc=pend(.95);for(const s of[-1,1]){p.b(.025,.13,.72,x+s*(lar/2+.035),.92,zc+.3,ACC).b(.03,.016,.72,x+s*(lar/2+.035),.992,zc+.3,K.ro).c(.065,.024,x+s*(lar/2+.035),.92,zc+.66,ACC,'x',.065,20).l3([x+s*(lar/2+.035),.86,zc+.05],[x+s*(lar/2+.035),.86,zc+.42],[x+s*(lar/2+.035),.62,zc-.02],.014,ACC)}p.b(lar+.05,.012,.66,x,.865,zc+.3,ACC).b(lar+.1,.03,.05,x,.84,zc+.58,K.gr);catena(p,[[x-lar/2,.24,pend(.3)+.12],[x,.23,pend(.3)+.14],[x+lar/2,.24,pend(.3)+.12]],.06,.035)};
  const lf=tipo==='cassa'?l+Math.min(w/2,h*1.2)*2:l+h*.9,la=Math.min(1.0,lf);mag(WF,la,Math.min(1.1,hb),22);mag(WK-.05,Math.min(.8,la),Math.min(.8,w+h*.7),tipo==='coperchio'?22:9);mag(.05,.62,.8,0);obl(-.68,-.42);obl(.52,.72);
  // assi verticali sul tetto con le catene: testa dei sacchetti, chiusura, prese dei fogli
  for(const [x,z] of[[WF,.7],[WK,.55]]){p.b(.13,.72,.1,x,H+.36,z,ACC).b(.03,.66,.03,x+.05,H+.36,z+.06,'#dcdfe2').b(1.0,.06,.12,x,H+.03,z,K.sc);catena(p,[[x+.14,H+.08,z],[x+.17,H+.42,z],[x+.25,H+.58,z],[x+.33,H+.42,z],[x+.33,H+.1,z]],.07,.04);motore(p,x-.16,H+.14,z,'z',.8,NERO)}for(const z of[.1,1.35])riga(p,a,b,z,H-.02,.06,.07);
  p.b(.05,.5,.05,-1.9,H+.25,.0,K.ro);catena(p,[[-1.75,H+.04,0],[-1.72,H+.4,0],[-1.66,H+.52,0],[-1.6,H+.4,0]],.06,.035);braccio(p,g,a-.42,1.45,.55,a+.12,.95,H,H+.56,-PI/2);p.t([a+.12,H,.6],[a+.12,H,1.3],.06,K.in_);
  {const q=new Pz(),d=gruppo(g);aria(q,-.5,.56,2.36);q.b(.5,.24,.03,-.3,.6,2.33,ACC);q.m(d)}cavi(p,-1.6,.55,1.6);cavi(p,.4,.55,1.7);cavi(p,1.6,.6,.3);{const q=new Pz(),d=gruppo(g);d.rotation.y=PI;quadro(q,d,-1.55,.8,.9,1.85,.36);q.m(d)}
  // linea del cartone: tappeti blu a catena, guide, piano di carico
  const LC=[[-2.0,2.2]];for(const s of[-1,1])for(const [u,t] of LC){p.b(t-u,.05,.07,(t+u)/2,y-.032,ZW+s*Math.min(.13,w*.3),TUBI).b(t-u,.1,.09,(t+u)/2,y-.11,ZW+s*Math.min(.13,w*.3),K.gr);for(let x=u+.05;x<t;x+=.075)p.b(.05,.006,.064,x,y-.005,ZW+s*Math.min(.13,w*.3),'#2560b4')}for(const x of[-1.8,-.65,.65,1.95]){p.b(.08,.09,.95,x,y-.2,ZW,ACC);for(const s of[-1,1])p.b(.08,y-.42,.08,x,(y-.24+.2)/2,ZW+s*.42,ACC)}motore(p,-.95,y-.26,ZW-.1,'z',.9);
  for(const s of[-1,1])p.a([-.55,y+.12,ZW+s*(w/2+.03)],[b-.02,y+.12,ZW+s*(w/2+.03)],.012,'#dcdfe2',8);for(const x of[-.5,.45,1.95])for(const s of[-1,1])p.a([x,y+.12,ZW+s*(w/2+.03)],[x,y-.2,ZW+s*.44],.01,K.gr,8);
  const P0=V(0,.85+mis.alt/2,-ZW),rac=strati(ln,C,mis,V(0,y+.004,0),P0,new T.Quaternion(),.12+mis.alt/2),PL=rac.A+mis.lung*.2+.06,PW=Math.max(.4,rac.B+.08);p.b(PL,.02,PW,PL/2,.838,0,K.gr).b(PL,.16,.03,PL/2,.76,PW/2-.02,ACC).b(.02,.12,PW,PL+.01,.9,0,ACC);for(const x of[.04,PL-.04])for(const s of[-1,1])p.b(.05,.62,.05,x,.52,s*.16,ACC);
  // asse della testa: trave da dietro a davanti
  for(const s of[-1,1])p.b(.06,.1,1.75,s*.22,H-.12,.58,ACC).b(.016,.016,1.7,s*.22,H-.062,.58,'#dcdfe2');const testa=testaVentose(ln,rac,mis,Math.max(.7,H+.3-rac.alta)),car=(()=>{const k=new Pz();k.b(.56,.05,.18,0,0,0,ACC).b(.2,.26,.12,0,.1,-.1,NERO).b(.16,.3,.05,0,.1,.07,ACC);motore(k,.2,.12,-.06,'y',.6,NERO);k.tb([[-.05,.2,.04],[-.16,.36,.12],[-.3,.2,.18],[-.26,.0,.1]],.026,'#1f5a4a',8);return k.m(ln)})();
  // chiusura: piastre che accompagnano i fianchi, pistole della colla con il gruppo arancio, pressino
  p.b(.36,.4,.3,1.72,.42,-.25,K.ar).b(.32,.03,.26,1.72,.635,-.25,K.ne);for(const s of[-1,1]){p.b(.05,.14,.05,WK+s*(l/2+.2),y+h*.5+.14,ZW-w/2-.16,K.ar).c(.01,.05,WK+s*(l/2+.2),y+h*.5+.05,ZW-w/2-.16,ACC);p.tb([[WK+s*(l/2+.2),y+h*.5+.2,ZW-w/2-.16],[WK+s*(l/2+.2),1.5,ZW-w/2-.3],[1.72,1.3,.0],[1.72,.64,-.2]],.016,'#1f5a4a',8)}
  const sp=[-1,1].map(s=>{const k=new Pz();k.b(.016,Math.max(.1,h*.8),w*.7,0,0,0,ACC).b(.18,.05,.05,s*.1,0,0,K.gr).b(.08,.14,.14,s*.22,0,0,NERO).b(.045,1.15,.045,s*.22,.6,0,ACC);return k.m(ln)}),pia=[-1,1].map(s=>{const k=new Pz();k.b(l*.7,Math.max(.1,h*.7),.012,0,0,0,'#cacfd4').b(l*.7,.04,.016,0,-h*.3,0,'#8a5a2c').b(.05,.05,.16,0,0,s*.09,K.gr);return k.m(ln)}),pr=(()=>{const k=new Pz();k.b(l*.8,.014,w*.7,0,.007,0,ACC).b(.2,.04,.2,0,.035,0,K.gr).b(.06,.8,.06,0,.45,0,ACC);return k.m(ln)})();
  // presa del foglio: piastra a ventose su un braccio che ruota dal magazzino al piano
  const pre=(()=>{const k=new Pz();k.b(l*.7,.03,.05,0,.06,-w*.2,ACC).b(l*.7,.03,.05,0,.06,w*.2,ACC).b(.05,.03,w*.6,0,.09,0,ACC).b(.08,.1,.08,0,.13,0,K.gr);for(const x of[-1,1])for(const z of[-1,1])k.c(.024,.02,x*l*.28,.014,z*w*.2,TUBI,'y',.018,14).c(.008,.04,x*l*.28,.04,z*w*.2,ACC,'y',.008,8);return k.m(ln)})();
  // colonnina della presa, su un carrello che scorre sotto il tetto; sostegni delle piastre laterali
  const asta=new Pz().b(.07,1.35,.07,0,.8,0,ACC).b(.02,1.2,.02,0,.8,.045,K.ne).m(ln),slit=(()=>{const k=new Pz();k.b(.56,.05,.16,0,0,0,ACC).b(.16,.2,.1,0,.1,-.1,NERO);return k.m(ln)})();for(const s of[-1,1])p.b(.05,.08,1.5,WF+s*.24,H-.11,1.0,ACC);for(const s of[-1,1])p.b(.07,y+h*.5-.2,.07,WK,(y+h*.5+.2)/2,ZW+s*(w/2+.36),ACC).b(.1,.1,.12,WK,y+h*(tipo==='cassa'?.55:.22),ZW+s*(w/2+.34),NERO);
  p.m(g);v.visible=!S.o.aperta;const A=foglio(ln,C,tipo),B=foglio(ln,C,tipo),D=foglio(ln,C,tipo),cop=tipo==='coperchio'?foglio(ln,{lung:l+.012,larg:w+.012,alt:h*.3/.45},'vassoio'):null;
  const passo=orologio(C.per,rac.passo),I=1/C.per,t0=(rac.posa+.02)*I,t1=t0+Math.min(rac.passo*.58*I,.16),sc=V(),cas=tipo==='cassa',QS=new T.Quaternion(),QM=new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2-inc),su=cas?-5:0;
  // dove sta il foglio in magazzino: centro del fondo a metà altezza del foglio, faccia interna verso la linea
  const mz=V(WF,1.02+Math.min(1.1,hb)*.42,0);mz.z=pend(mz.y)-ZW+.02;
  const attesa=o=>cas?o.userData.forma(90,0,0,8,0):o.userData.forma(90,90,90);
  D.position.set(0,y+.002,0);attesa(D);
  g.userData.pila=[0,y];ln.userData.radice=g;g.userData.anima=(f,n)=>{if(!rac.avvia())return;const k=passo(f,n),q=k.q,m=tra(q,t0,t1),r=x=>t1+(1-t1)*x,xa=WK*m;sc.set(xa,y+.004,0);
    // A: piena, passa alla chiusura. Alette, colla, coperchio, incollatura e teste, poi il pressino tiene
    A.position.set(xa,y+.002,0);const al=tra(q,r(.03),r(.16)),co=tra(q,r(.26),r(.44)),li=tra(q,r(.44),r(.54)),te=tra(q,r(.5),r(.64)),pre_=su_giu(q,r(.6),r(.68),r(.86),r(.94));if(cas)A.userData.forma(90,90*al,te*90,8+82*co,90*li,q>r(.17)&&q<r(.66));else attesa(A);A.visible=q<.999;D.visible=q>=t1;
    sp.forEach((o,i)=>{const s=i?1:-1;o.position.set(WK+s*(l/2+.02+.17*(1-pre_)),y+h*.5+(h+.14)*(1-su_giu(q,r(.42),r(.58),r(.92),r(.99))),0)});pia.forEach((o,i)=>{const s=i?1:-1;o.position.set(WK,y+h*(cas?.55:.22),s*(w/2+.02+.12*(1-pre_)));o.visible=true});
    const giu=cop?su_giu(q,r(.2),r(.55),r(.86),r(.96)):pre_;pr.position.set(WK,yt+.012+(1.62-yt)*(1-giu),0);if(cop){const c=q>r(.14)&&q<.999;cop.visible=c;const e=q<r(.55)?pr.position.y:yt+.008;cop.position.set(WK,e-.002,0);cop.rotation.set(PI,0,0);cop.userData.forma(90*tra(q,r(.2),r(.5)),90,90*tra(q,r(.2),r(.5)))}
    // B: foglio nuovo dal magazzino al piano, fianchi su, poi avanza al carico quando il posto si libera
    const h_=q<t1?1:tra(q,r(.2),r(.52)),fi=q<t1?1:tra(q,r(.6),r(.82)),via=q<t1;B.position.set(via?WF*(1-m):WF,y+.002+(mz.y-y)*(1-h_)+.16*Math.sin(h_*PI),mz.z*(1-h_));B.quaternion.copy(QM).slerp(QS,h_);B.visible=via||q>r(.18);if(cas)B.userData.forma(90*fi,0,0,8*fi,0);else{const f2=via?1:tra(q,r(.8),r(.94));B.userData.forma(90*fi,90*tra(fi,.8,1),90*f2)}
    const st=via?1:su_giu(q,r(.02),r(.18),r(.52),r(.62));{const c=via?0:q<r(.18)?st:q<r(.52)?1-h_:0,al_=via?1:q>r(.52)?tra(q,r(.52),r(.6)):0;pre.quaternion.copy(QS).slerp(QM,c);const e=V(WF,y+.006,0).lerp(mz,c);if(!via&&q>r(.18)&&q<=r(.52))e.copy(B.position);e.y+=al_*.72+(q<r(.18)&&!via?.72*(1-st):0);pre.position.copy(e);asta.position.copy(e);slit.position.set(WF,H-.045,e.z)}
    const w_=rac.muovi(k,sc,.999);testa.position.copy(w_.h);testa.quaternion.copy(w_.hr);car.position.set(w_.h.x,H-.03,w_.h.z)};
  return g};

// ---------- FLOWPACK ----------
const XE=.45,YP=.86;
altre.flow=(S,mis,G,sacco)=>{
  const g=gruppo(),p=new Pz(),v=gruppo(g),k=new Pz(),y=YP,L=mis.lung,w=mis.larg,h=mis.alt,xj=XE-L/2,xa=Math.min(-.42,xj-.42),c=K.ac,cs=K.gr,ap=S.o.aperta,alto=S.o.bobina!=='basso',ym=y+h*.33,fi=S.col;
  // tavola di carico: canale con la catena a spintori, sponde regolabili, testata chiusa, pulsantiera
  const x0=-2.6,x1=xa-.1,tl=x1-x0,tm=(x0+x1)/2;p.b(tl,.13,.42,tm,y-.09,0,c).b(tl,.1,.34,tm,y-.2,0,cs).b(tl,.012,.4,tm,y-.022,0,K.in_);for(let x=x0+.38;x<x1;x+=.032)p.b(.024,.012,.026,x,y-.012,0,K.sc);for(const s of[-1,1]){p.b(tl-.3,.055,.012,tm+.15,y+.03,s*(w*.46+.012),'#dcdfe2').b(tl,.03,.03,tm,y-.02,s*.215,ACC);for(let x=x0+.5;x<x1;x+=.45)p.a([x,y+.03,s*(w*.46+.02)],[x,y+.03,s*.22],.007,ACC,8).c(.014,.03,x,y+.03,s*.225,K.ne,'z');for(let x=x0+.2;x<x1;x+=.3)bullone(p,x,y-.08,s*.213,'z',.009)}
  for(const x of[x0+.1])for(const s of[-1,1]){p.b(.055,y-.36,.055,x,(y-.22+.14)/2,s*.18,K.gr);piedino(p,x,s*.18,.16,.06,K.az)}p.b(.04,.04,.36,x0+.1,.36,0,K.gr);p.b(.36,.17,.42,x0+.2,y+.06,0,c).b(.36,.016,.44,x0+.2,y+.15,0,ACC);p.b(.1,.07,.05,x0+.22,y-.03,.24,'#6f8796').c(.022,.03,x0+.22,y+.015,.24,K.ro);stemma(g,tm+.28,y-.09,.213,.2);
  // corpo: trave, spalle a ponte con i piedi tondi azzurri, fianco imbullonato
  p.b(1.75,.24,.4,.1,y-.33,-.12,c);for(let x=-.6;x<.9;x+=.12)bullone(p,x,y-.28,.085,'z',.009),bullone(p,x,y-.4,.085,'z',.009);for(const x of[-.52,.5]){p.b(.13,.1,1.12,x,.24,-.1,cs);for(const s of[-1,1]){piedino(p,x,-.1+s*.5,.2,.075,K.az)}p.b(.13,.26,.3,x,.4,-.12,cs).l3([x+.05,.29,.36],[x+.05,.55,.06],[x+.05,.29,.04],.012,cs).l3([x-.05,.29,.36],[x-.05,.55,.06],[x-.05,.29,.04],.012,cs).b(.12,.012,.42,x,.42,.2,cs,.72)}
  // armadio dietro, alto, con il grande ovale
  p.b(.66,1.12,.34,.78,.86,-.5,cs).b(.68,.012,.36,.78,1.426,-.5,ACC);stemma(g,.78,1.24,-.326,.4);p.b(1.2,.5,.3,-.15,1.1,-.52,c).b(1.2,.012,.32,-.15,1.356,-.52,ACC);{const d=gruppo(g),q=new Pz();d.rotation.y=PI/2;griglia(q,.5,1.22,1.112,.1,.2,'#dcdfe2');griglia(q,.5,.5,1.112,.1,.2,'#dcdfe2');q.c(.02,.04,.42,.86,1.115,K.ne,'z').b(.05,.03,.004,.55,.9,1.112,K.gi);q.m(d);const e=gruppo(g),u=new Pz();e.rotation.y=PI;griglia(u,-.78,.6,.672,.34,.3,ACC);griglia(u,.15,1.1,.672,.5,.24,ACC);u.m(e)}for(const x of[-.55,.0,.62])p.c(.03,.02,x,1.44,-.45,ACC);
  // supporto della bobina a sbalzo: braccio sagomato, albero espansibile, rulli di rinvio
  const bx=alto?-.72:-.98,by=alto?1.74:1.36,Rb=alto?.165:.14,W=2*(w+h)+.05;p.b(.2,alto?.62:.28,.07,-.46,alto?1.58:1.4,-.44,cs).t([-.46,alto?1.86:1.5,-.44],[bx,by,-.44],.15,cs,.07).c(.085,.09,bx,by,-.43,cs,'z',.085,26).c(.026,.94,bx,by,.02,'#dcdfe2','z',.026,16);
  p.c(Rb,W,bx,by,.0,fi,'z',Rb,44);for(const s of[-1,1]){p.c(.04,.012,bx,by,s*(W/2+.004),'#c9a36a','z',.04,20).an(.052,.012,bx,by,s*(W/2+.02),K.sc);for(const r of[.7,.86])p.an(Rb*r,.002,bx,by,s*(W/2+.001),'#dfe5ec')}volantino(p,bx,by,.5,.03);
  // via del film fino alla spalla che lo piega a tubo
  const zr=.42,ru=alto?[[-.44,1.5],[-.62,1.4],[-.6,1.2]]:[[-.72,1.3],[-.62,1.2]],giro=[[bx+(alto?.1:.09),by-(alto?.13:.1)],...ru];for(const [x,q] of ru)p.c(.018,.86,x,q,-.02,'#dcdfe2','z',.018,14).b(.06,.06,.05,x,q,-.42,K.gr);const film=(a,b,l=W)=>p.b(Math.hypot(b[0]-a[0],b[1]-a[1]),.003,l,(a[0]+b[0])/2,(a[1]+b[1])/2,0,fi,0,0,Math.atan2(b[1]-a[1],b[0]-a[0]));giro.slice(1).forEach((b,i)=>film(giro[i],b));
  const ur=ru[ru.length-1],yt=y+h+.012,m=w/2+.006;for(const s of[-1,1]){const A=[ur[0],ur[1],s*m],B=[ur[0],ur[1],s*W/2],D=[xa,y-.006,s*m],E=[xa,yt,s*m];p.l3(A,B,D,.003,fi).l3(A,D,E,.003,fi);p.a([ur[0]+.02,ur[1]-.03,s*(m+.004)],[xa,yt-.006,s*(m+.004)],.006,ACC,6);p.b(.2,h+.05,.006,xa-.1,y+h/2+.02,s*(m-.008),'#dcdfe2').b(.1,.03,.1,xa-.05,y+.02,s*(m+.06),ACC)}p.l3([ur[0],ur[1],-m],[ur[0],ur[1],m],[xa,yt,m],.003,fi).l3([ur[0],ur[1],-m],[xa,yt,m],[xa,yt,-m],.003,fi);
  // tubo di film chiuso attorno al prodotto e aletta saldata sotto il piano, fra i rulli
  const te=xj-.07;const tb=new Pz();tb.b(te-xa,.004,w+.012,(te+xa)/2,yt,0,fi);for(const s of[-1,1])tb.b(te-xa,h+.014,.004,(te+xa)/2,y+h/2+.004,s*m,fi).l3([te,yt,s*m],[te,y,s*m],[xj-.008,ym,s*m],.003,fi);p.l3([te,yt,-m],[te,yt,m],[xj-.008,ym,m],.003,fi).l3([te,yt,-m],[xj-.008,ym,m],[xj-.008,ym,-m],.003,fi).b(xj-xa-.02,.035,.004,(xj+xa)/2-.01,y-.03,0,fi);tb.m(g,mat(fi,{transparent:true,opacity:.45,roughness:.3,depthWrite:false,side:T.DoubleSide}));
  for(const s of[-1,1])p.b(xj-xa-.03,.012,.16,(xj+xa)/2,y-.012,s*.1,'#dcdfe2');const xr=[xa+.09,xa+.2,xa+.31].filter(x=>x<xj-.07);const rul=[];xr.forEach((x,i)=>{for(const s of[-1,1]){const u=new Pz();u.c(.04,.018,0,0,0,i===1?TEFLON:ACC,'y',.04,22).c(.012,.09,0,-.045,0,K.gr);for(let j=0;j<8;j++)u.b(.004,.019,.01,.037*Math.cos(j*.785),0,.037*Math.sin(j*.785),K.ne,0,-j*.785);const o=u.m(g);o.position.set(x,y-.04,s*.043);rul.push([o,s])}p.b(.08,.05,.2,x,y-.14,0,NERO)});
  // ganasce rotanti: due alberi con le barre zigrinate e la lama
  const r=Math.max(.095,h*.68+.035),ga=[1,-1].map(s=>{const u=new Pz();u.c(.022,.56,0,0,0,'#dcdfe2','z',.022,16);for(const z of[-1,1])u.b(.05,r-.03,.03,0,-s*(r-.03)/2,z*(w/2+.045),ACC);u.b(.034,.03,w+.14,0,-s*(r-.016),0,ACC);for(let i=-1;i<2;i++)u.b(.005,.006,w+.12,i*.011,-s*(r-.002),0,TEFLON);if(s>0)u.b(.002,.008,w+.12,0,-s*(r+.001),0,'#dcdfe2');u.c(.05,.03,0,0,-.25,K.gr,'z',.05,20);const o=u.m(g);o.position.set(xj,ym+s*r,0);return o});
  p.b(.13,.5,.028,xj,y+h/2,-.3,c);for(const s of[-1,1])p.b(.022,.5,.022,xj+s*.1,y+h/2,.3,ACC).b(.24,.045,.035,xj,ym+s*r,.3,K.gr).c(.03,.012,xj,ym+s*r,.32,ACC,'z',.03,18);p.b(.13,.04,.62,xj,y+h/2+.27,0,c);motore(p,xj,1.25,-.36,'z',.7,NERO);
  // riparo anteriore: arco sagomato con i vetri, console inclinata, corrimano. Con «Guarda dentro» si toglie intero
  const zf=.36,q=ap?new Pz():p,x2=xa-.3,x3=.62;for(const [x,s] of[[x2,1],[-.02,1],[x3,-1]]){q.b(.035,.42,.03,x,y+.19,zf,ACC);q.tb([[x,y+.38,zf],[x,y+.46,zf-.03],[x,y+.52,zf-.12],[x,y+.535,-.36]],.017,ACC,8)}
  if(!ap){lastra(v,-.04-x2,.36,.008,(x2-.02)/2,y+.2,zf,vetro3);lastra(v,x3+.0,.36,.008,x3/2,y+.2,zf,vetro3);for(const [a,b] of[[x2,-.02],[-.02,x3]]){const o=lastra(v,b-a-.02,.008,.5,(a+b)/2,y+.535,-.1,vetro3),u=lastra(v,b-a-.02,.17,.008,(a+b)/2,y+.45,zf-.06,vetro3);u.rotation.x=-.75}
    const xk=-.2;p.b(.34,.34,.12,xk,y+.33,zf+.03,'#cacfd4',-.2).b(.36,.02,.18,xk,y+.5,zf-.02,ACC,-.2).b(.34,.22,.16,xk,y+.07,zf+.05,cs,.18).b(.23,.16,.008,xk,y+.4,zf+.082,K.ne,-.2).b(.2,.13,.006,xk,y+.4,zf+.088,'#7fc4ee',-.2);for(let i=0;i<3;i++)p.c(.013,.02,xk-.12+i*.055,y+.25,zf+.115,[K.ve,K.ro,K.bl][i],'z');p.c(.036,.01,xk+.09,y+.25,zf+.115,K.gi,'z').c(.026,.03,xk+.09,y+.25,zf+.13,K.ro,'z');
    p.b(x3-x2,.16,.03,(x3+x2)/2,y-.11,zf-.02,cs).b(x3-x2,.012,.14,(x3+x2)/2,y-.02,zf+.02,ACC).b(.5,.2,.2,xj+.02,y-.28,zf-.1,cs,.35);for(const x of[x2+.1,x2+.22,.12,.4])avviso(p,x,y-.12,zf-.002,.065);for(const x of[x2+.08,x2+.2])avviso(p,x,y+.06,zf+.008,.055);avviso(p,x3-.1,y+.06,zf+.008,.055)}
  p.a([x2-.02,y+.0,zf+.1],[x3+.02,y+.0,zf+.1],.015,'#dcdfe2',12);for(const x of[x2,x3])p.a([x,y+.0,zf+.1],[x,y-.03,zf-.04],.013,'#dcdfe2',10);
  // nastro d'uscita blu con il riparo trasparente
  const u0=xj+.05,u1=1.16;p.b(u1-u0,.018,.3,(u0+u1)/2,y-.008,0,TUBI).b(u1-u0-.04,.07,.36,(u0+u1)/2,y-.055,0,K.in_);for(const s of[-1,1])p.b(u1-u0,.05,.018,(u0+u1)/2,y-.035,s*.19,'#dcdfe2');for(const x of[u0,u1])p.c(.02,.3,x,y-.02,0,TUBI,'z',.02,14);p.b(.1,.05,.012,.95,y-.03,.205,K.ne);if(!ap){lastra(v,.5,.008,.42,.86,y+.2,-.05,vetro3);lastra(v,.5,.2,.008,.86,y+.1,.16,vetro3)}
  p.m(g);v.visible=!ap;
  // passo = lunghezza del sacchetto: catena, film e ganasce vanno insieme, un giro di ganascia per sacchetto
  const pane=new Pz();for(const [a,b,e,co] of[[.7,.5,.3,'#b9783a'],[.62,.22,.62,'#d29a55']])pane.b(L*a,h*b,w*.68*(a>.65?1:.86),0,h*e*(a>.65?.9:1),0,co);const G0=pane.m(null),nm=Math.ceil((xa+.12-x0-.3)/L)+1,pr=[],ps=[],spi=new Pz().b(.012,h*.55,w*.3,0,h*.24,0,ACC).m(null);for(let i=0;i<nm;i++){const o=new T.Mesh(G0.geometry,G0.material);o.castShadow=true;g.add(o);pr.push(o);const s=new T.Mesh(spi.geometry,spi.material);g.add(s);ps.push(s)}
  const pas=[sacco()];g.add(pas[0]);
  g.userData.anima=f=>{pr.forEach((o,i)=>{const x=xj-L/2+(f-i)*L-(L)*1;o.position.set(x,y,0);o.visible=x>x0+.12&&x<te-L*.4;ps[i].position.set(x-L*.43,y-.012,0);ps[i].visible=x-L*.43>x0+.35&&x-L*.43<xa-.1});ga.forEach((o,i)=>o.rotation.z=(i?-1:1)*f*PI*2);for(const [o,s] of rul)o.rotation.y=-s*f*L/.04;
    // il sacchetto in uscita: davanti già chiuso e tagliato dal giro prima, dietro lo chiude il giro di adesso
    pas[0].position.set(xj-L/2+f*L,y+h/2,0);pas[0].visible=f<.9999};
  return g};

// ---------- ingombri, viste, primi piani ----------
let dritta=0;   // il primo piano della CUBE cambia con la pianta; vista() passa a ogni rifacimento
Object.assign(R.MIE,{
  flow:{posa:(S,q)=>({...q,h:2.0,box:[-2.7,1.25,-.75,.55],esce:[[XE,YP,0],[1.2,YP,0]]}),vista:()=>({az:.3,el:.2}),ciclo:{az:.45,el:.32,d:1.35,loc:[.1,.95,0]}},
  bundleh:{posa:(S,q)=>({...q,h:2.65,box:[-3.75,3.1,-1.35,1.2],ini:[[-3.75,YF,0],[-1.3-.55-1.08,YF,0]],esce:[[.25,YF,0],[3.1,YF,0]]}),vista:()=>({az:2.42,el:.2}),ciclo:{az:2.62,el:.3,d:2.5,loc:[-1.05,1.05,0]}},
  bundlev:{posa:(S,q)=>({...q,h:2.75,box:[-4.1,3.05,-1.05,1.05],ini:[[-4.1,YF,0],[-1-.55-.63,YF,0]],esce:[[.5,YF,0],[3.05,YF,0]]}),vista:()=>({az:3.1,el:.1}),ciclo:{az:2.62,el:.3,d:2.5,loc:[-.8,1.05,0]}},
  cube:{posa:(S,q)=>S.o.piantac!=='linea'?{...q,h:3.45,box:[-3.1,1.5,-3.5,3.15],ini:[[-3.1,.85,0],[-.95,.85,0]],esce:[[0,YC,-ES],[0,YC,-3.1],[1.5,.8,-3.1]]}:{...q,h:3.45,box:[-3.4,3.3,-1.1,2.6],ini:[[-3.4,.85,0],[0,.85,0]],esce:[[ES,YC,ZL],[3.3,.8,ZL]]},vista:S=>(dritta=S.o.piantac==='linea')?{az:.25,el:.2}:{az:-.75,el:.2},get ciclo(){return dritta?{az:.2,el:.5,d:5.2,loc:[-.1,.95,1.1]}:{az:-1.0,el:.55,d:5,loc:[0,.9,.25]}}},
  wrap:{posa:(S,q)=>({...q,h:2.95,box:[-2.75,3.0,-1.05,3.1],ini:[[-2.75,.85,0],[0,.85,0]],esce:[[WK,YC,ZW],[3.0,.8,ZW]]}),vista:()=>({az:-.92,el:.12}),ciclo:{az:-.5,el:.5,d:4,loc:[-.15,1.0,.9]}}});
})();
