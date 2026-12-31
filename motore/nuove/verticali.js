// Confezionatrici verticali: film dalla bobina, collare, tubo, saldatura verticale, ganasce con la lama, sacco sul nastro.
// Quote dai disegni del catalogo (pagine 9, 15, 21, 27, 33), aspetto dalle foto. Il tubo di formatura è in x=0, z=0; davanti = +x, quadro a −z, scala a +z dove non detto.
(function(){
const T=THREE,{altre,Pz,M,K,mat,gruppo,lastra,lis,lim,motore,torretta,piede,piedino,bullone,cilindro,catena,avviso,griglia,aria,pannello,marchio,stemma,scala,parapetto,dosatore,tronco,anta,volantino,cassetta,golfare,bordo}=MODELLI,R=REGOLE,PI=Math.PI;
const TUBI='#2f6fd0',ACC='#b9bec3',ROSSO='#c8322b',tra=(f,a,b)=>lis(lim(f,a,b)),su_giu=(f,a,b,c,d)=>Math.min(tra(f,a,b),1-tra(f,c,d)),mix=(a,b,k)=>a+(b-a)*k;
// pal: soppalco [x0,x1,z0,z1]; hp piano; h,w corpo; xr..xf corpo in x; yj ganasce; yf film sopra il corpo; yc collare; yi imbuto; bob: bobina [x,y]; sc scala [lato,posizione]; kd scala del dosatore
const D={
 mf50:{hp:2.503,pal:[-1.19,1.07,-1.38,1.38],h:1.51,w:.96,xr:-1.07,xp:-.27,xf:.4,yj:.76,yf:1.6,yc:1.76,yi:1.98,bob:[-1.74,.445],sc:['x0',1.03],cab:1,cs:K.in_,cr:K.in_,piastre:1,kd:{netto:.68,multi:.77,coclea:.68},km:1.12,qh:1.98,fine:1.45},
 mf52:{hp:2.893,pal:[-1.45,1.44,-1.46,1.46],h:1.66,w:1.1,xr:-1.18,xp:-.3,xf:.45,yj:.92,yf:1.76,yc:1.99,yi:2.45,bob:[-1.75,.41],sc:['z1',-1.05],cab:1,cs:K.ac,cr:K.ar,piastre:1,arco:1,kd:{netto:.8,multi:.77,coclea:.72},km:1.12,qh:2.1,fine:1.75},
 mf54:{hp:2.32,pal:[-1.75,.4,-1.42,1.42],h:1.62,w:1.46,xr:-1.16,xp:-.34,yj:1.02,yf:1.74,yc:2.12,yi:2.3,bob:[-1.6,.45],sc:['z0',-1.2],cs:K.gr,cr:K.ar,piastre:1,portale:1,kd:{netto:1.2,multi:1,coclea:1.1},km:.95,qh:2.1,qz:1,sonde:1,fine:1.4},
 mf58:{hp:2.96,pal:[-1.96,.36,-1.42,1.42],h:1.9,w:1.65,xr:-1.24,xp:-.36,yj:1.27,yf:2.05,yc:2.5,yi:2.8,bob:[-1.72,.43],sc:['z1',-.35],cs:K.gr,cr:K.ar,portale:1,ante:K.ar,kd:{netto:1.21,multi:1,coclea:1.1},km:1,sonde:1,colonna:1,tubo:1,fine:1.6},
 mf60:{hp:3.998,pal:[-1.6,.68,-2.24,1.0],h:2.25,w:1.66,xr:-1.66,xp:-.38,yj:1.42,yf:2.4,yc:2.98,yi:3.4,bob:[-2.2,.455],sc:['x0',-1.75],cs:'#b9c1ca',cr:'#b9c1ca',tr:1,kd:{netto:.9,multi:.9,coclea:.85},km:1.15,qh:2.42,schermo:1,giostra:1,fine:1.75},
 };
D.mf52v={...D.mf52,cs:K.in_,cr:K.in_,piastre:0,arco:0,braccio:1,sc:['z1',-1.05],aperto:1,verso:-1,fine:3.75};
D.mf60v={...D.mf60,pal:[-1.6,.68,-1.24,2.0],cs:K.in_,cr:K.in_,sc:['x0',1.5],qz:1,pulpito:1,giostra:0,schermo:0,fine:4.35};
// quote che dipendono dal sacco e dalla versione
const quote=(S,k)=>{const o={...D[k]},m=R.misure(S);
  if(k==='mf52'&&!S.o.speedy)Object.assign(o,{hp:2.31,pal:[-1.755,.505,-1.065,1.065],yc:1.92,yi:2.18,kd:{netto:.9,multi:.9,coclea:.8}});
  if(k==='mf50'&&!S.o.speedy)Object.assign(o,{solo:1,h:1.425,w:.508,xr:-.47,xp:-.2,xf:0,cab:0,yj:.66,yf:1.49,yc:1.62,yi:1.78,bob:[-.62,.95]});
  if(S.o.dosa==='multi'&&!o.solo)o.pal=[...o.pal.slice(0,1),Math.max(o.pal[1],k==='mf60'||k==='mf60v'?.88:.94),...o.pal.slice(2)];   // la multitesta è larga: il piano la tiene tutta
  if(k==='mf54'&&S.o.dosa==='multi'){o.hp=2.6;o.yi=2.36}   // disegno della versione con multitesta: piano 2600, totale 4643
  o.nastro=.36;o.yj=Math.max(o.yj,m.lung+o.nastro+.09);o.x0={mf50:.14,mf52:.17,mf52v:.17}[k]||.23;o.su=Math.atan2(.8-o.nastro,(k==='mf52v'?1.38:k==='mf60v'?1.6:o.fine)-o.x0);return o};
const MIE={};
// regole.js ricorda la posa senza guardare versione, dosatore, carosello e peso: qui vale l'ingombro più grande e l'uscita non cambia mai
for(const k in D)MIE[k]={posa(S,q){const o=quote({...S,o:{...S.o,speedy:1,dosa:'netto'}},k),P=o.pal,s=o.sc,V=k==='mf52v'||k==='mf60v';
    return{...q,h:Math.max(o.hp+2.3*o.kd.netto+(o.sonde?.18:0),o.hp+2.05*o.kd.multi),box:[Math.min(P[0]-(s[0]==='x0'?.66:.1),o.bob[0]-.35),o.fine,P[2]-(s[0]==='z0'?.68:.12),k==='mf60v'?2.2:P[3]+(s[0]==='z1'?.68:.12)],esce:V?[[k==='mf52v'?3.2:3.45,.8,0],[o.fine,.8,0]]:[[o.x0,o.nastro,0],[o.fine,.8,0]]}},
    vista:()=>['mf50','mf52','mf60'].includes(k)?{az:1.05,el:.16}:{az:.8,el:.16},ciclo:{az:.95,el:.12,d:{mf50:2.4,mf52:2.8,mf52v:2.8,mf54:3.9,mf58:4.6,mf60:5.4,mf60v:5.4}[k],loc:[.1,{mf50:.88,mf52:1.02,mf52v:1.02,mf54:1.2,mf58:1.45,mf60:1.7,mf60v:1.7}[k],0]}};
Object.assign(R.MIE,MIE);

// superficie a maglia: F(u,v) con u e v da 0 a 1
function velo(g,F,nu,nv,m){const e=new T.BufferGeometry(),P=new Float32Array((nu+1)*(nv+1)*3),I=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1)}
  e.setAttribute('position',new T.BufferAttribute(P,3));e.setIndex(I);const o=new T.Mesh(e,m);o.castShadow=true;o.frustumCulled=false;g.add(o);
  o.userData.fai=F=>{let n=0;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=F(i/nu,j/nv);P[n++]=p[0];P[n++]=p[1];P[n++]=p[2]}e.attributes.position.needsUpdate=true;e.computeVertexNormals()};o.userData.fai(F);return o}
// sezione del tubo di film: u da -1 a 1, 0 dietro, ±1 sul sormonto davanti; n = quanto è squadrata; gu = soffietto che rientra dai fianchi
const sez=(u,rx,rz,n=2.2,gu=0)=>{const a=u*PI,C=Math.cos(a),N=Math.sin(a),e=2/n,x=-rx*Math.sign(C)*Math.abs(C)**e;return[x,rz*Math.sign(N)*Math.abs(N)**e*(1-gu*Math.max(0,1-Math.abs(x)/(rx*.75+1e-6)))]};
// tratto dritto fra due punti nel piano x-y, per film e nastri
const stendi=(o,a,b,w,s=.004)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);o.scale.set(l,s,w);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);o.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);return o};
// gruppo girato, per i pezzi della libreria che guardano da una parte sola
const girato=(g,x,z,ry,fa)=>{const q=gruppo(g,x,0,z),p=new Pz();q.rotation.y=ry;fa(p,q);if(p.vp.length)p.m(q)};

// soppalco: angoli con le piastre imbullonate o con i puntoni, arco sul bordo davanti dove passa il tubo
function impalcato(p,g,o){const [x0,x1,z0,z1]=o.pal,h=o.hp,c=o.cs,xm=(x0+x1)/2,zm=(z0+z1)/2,l=x1-x0,w=z1-z0,s=.12;
  for(const x of[x0,x1])for(const z of[z0,z1]){const sx=x===x0?1:-1,sz=z===z0?1:-1;p.b(s,h-.02,s,x,h/2,z,c);piede(p,x,z,.28,c);
    for(const [ux,uz] of[[sx,0],[0,sz]]){if(!o.piastre){p.t([x,h-.8,z],[x+ux*.68,h-.1,z+uz*.68],.08,c);continue}
      const e=.066,O=(d,y)=>[x+ux*d-(uz?sx*e:0),y,z+uz*d-(ux?sz*e:0)];p.l3(O(-.06,h-.5),O(-.06,h),O(.52,h),.014,c).l3(O(-.06,h-.5),O(.07,h-.5),O(.52,h),.014,c).l3(O(.07,h-.5),O(.52,h-.13),O(.52,h),.014,c);for(const [d,y] of[[-.02,.07],[.03,.2],[-.02,.32],[.03,.43],[.17,.07],[.32,.07],[.45,.07]]){const v=O(d,h-y);bullone(p,v[0]-(uz?sx*.01:0),v[1],v[2]-(ux?sz*.01:0),uz?'x':'z',.014)}}
    if(o.tr){const y=h*.6;for(const [ux,uz] of[[sx,0],[0,sz]])if(!(x===x1&&uz))p.t([x,y-.62,z],[x+ux*.5,y-.05,z+uz*.5],.07,c)}}
  if(o.tr){const y=h*.6;for(const z of[z0,z1])p.b(l,.1,.09,xm,y,z,c);p.b(.09,.1,w,x0,y,zm,c)}
  for(const z of[z0,z1])p.b(l+s,.13,.09,xm,h-.065,z,c);p.b(.09,.13,w,x0,h-.065,zm,c);
  if(o.arco){const a=.46,b=.3;for(const [q,r] of[[z0,-a],[a,z1]])p.b(.09,.13,r-q,x1,h-.065,(q+r)/2,c);const yb=h-.065,yt=h+b-.19,A=[[yb,-a-.03],[yb+.02,-a+.02],[yt-.08,-a+.09],[yt-.02,-a+.15],[yt,-a+.23]],Q=[...A,...A.map(([y,z])=>[y,-z]).reverse()];Q.slice(1).forEach((q,i)=>p.t([x1,Q[i][0],Q[i][1]],[x1,...q],.09,c,.13));for(const [y,z] of Q.slice(1,-1))p.c(.065,.09,x1,y,z,c,'x',.065,20);lastra(g,.012,.13,.44,x1+.062,h+b-.19,0,mat(o.cr));marchio(g,x1+.07,h+b-.19,0,.3,PI/2)}else p.b(.09,.13,w,x1,h-.065,zm,c),stemma(g,x1+.052,h-.065,0,.24,PI/2);
  for(let i=1;i<4;i++)if(Math.abs(x0+l*i/4)>.3)p.b(.06,.1,w,x0+l*i/4,h-.07,zm,c);
  // grigliato, aperto attorno al tubo
  const B=.24;for(const [a,b,q,r] of[[x0,-B,z0,z1],[B,x1,z0,z1],[-B,B,z0,-B],[-B,B,B,z1]])if(b>a)p.b(b-a,.022,r-q,(a+b)/2,h+.011,(q+r)/2,K.gr);for(let x=x0+.1;x<x1;x+=.12)if(Math.abs(x)>B)p.b(.012,.012,w,x,h+.028,zm,K.sc);
  parapetto(p,x0,x1,z0,z1,h+.02,o.cr);
  const [lato,q]=o.sc,cancello=(x,z,ux,uz)=>{for(const s of[-1,1])p.b(.05,1.12,.05,x+ux*s*.3,h+.58,z+uz*s*.3,o.cr);for(const y of[.25,.95])p.b(.05,.09,.05,x+ux*.36,h+y,z+uz*.36,K.ne)};
  if(lato==='x0'){girato(g,x0-.1,q,PI/2,P=>scala(P,0,0,h,o.cr));cancello(x0,q,0,1)}else if(lato==='z1'){girato(g,q,z1+.1,PI,P=>scala(P,0,0,h,o.cr));cancello(q,z1,1,0)}else{scala(p,q,z0-.1,h,o.cr);cancello(q,z0,1,0)}}

function verticale(k,S,mis,sacco){
  const o=quote(S,k),g=gruppo(),p=new Pz(),v=gruppo(g),ap=!!S.o.aperta,{h,w,xr,xp,yj,yf,yc,yi,hp}=o,L=mis.lung,LG=mis.larg,al=mis.alt,st=S.o.sacco,squadra=['quadro','quattro','doppio'].includes(st),soff=squadra||st==='soffietti',n=squadra?5:2.3;
  const V=k==='mf52v'||k==='mf60v',W=2*(LG+al),rz=LG*.44,rx=Math.max(al*.46,LG*.17),drop=.42*LG+.04,yt=yj+.17,ybr=yc-drop,zg=LG/2+.12,colf=S.col,piu=k==='mf50'?.7:k.startsWith('mf52')?.85:1;
  const fm=mat(colf,{side:T.DoubleSide,roughness:.38,envMapIntensity:.5,...(ap?{transparent:true,opacity:.5,depthWrite:false}:{})}),fp=mat(colf,{side:T.DoubleSide,roughness:.38,envMapIntensity:.5});
  // ---------- struttura e dosatore ----------
  if(!o.solo){impalcato(p,g,o);const z=o.kd[S.o.dosa]||1,q=gruppo(g,0,hp+.02,0),d=new Pz();q.scale.setScalar(z);dosatore(d,q,0,0,S.o.dosa==='multi'?o.km:Math.min(1,o.km+.05),S.o.dosa);
    if(o.sonde&&S.o.dosa==='netto')for(const x of[-.55,-.15])d.c(.02,.1,x,2.33,0,ACC).c(.07,.07,x,2.4,0,K.ch);d.m(q)}
  const co=K.in_,F=xp;
  // ---------- corpo ----------
  const y0=.14,H=h-y0,zb=w/2,cc=o.solo||o.cab?K.ch:K.in_;
  p.b(xp-xr,H,w,(xp+xr)/2,y0+H/2,0,co).b(xp-xr+.04,.09,w+.04,(xp+xr)/2,y0+.02,0,K.gr);
  if(o.solo){for(const x of[xr+.08,xp-.05])for(const s of[-1,1])p.c(.045,.03,x,.045,s*(zb-.07),K.ne,'z').b(.05,.07,.05,x,.1,s*(zb-.07),K.gr)}else for(const x of[xr+.12,xp-.1])for(const s of[-1,1])piedino(p,x,s*(zb-.1),y0);
  // fianchi: ante con oblò scuro bombato, oppure lamiera con due maniglie incassate
  for(const s of[-1,1]){const xm=(xr+xp)/2,l=xp-xr;if(o.cab){p.b(l*.86,H*.9,.02,xm,y0+H*.5,s*(zb+.008),K.ch).b(l*.5,H*.62,.03,xm,y0+H*.52,s*(zb+.02),'#1d2733').b(l*.4,H*.54,.02,xm,y0+H*.52,s*(zb+.035),'#2c3a49');for(const y of[.25,.5,.75])p.b(.04,.09,.04,xm-l*.41,y0+H*y,s*(zb+.02),K.ne)}
    else{p.b(l*.88,H*.86,.02,xm,y0+H*.49,s*(zb+.01),o.ante||'#cacfd4');for(const y of[.22,.78])p.b(.16,.055,.012,xm,y0+H*y,s*(zb+.022),K.gr).b(.12,.03,.012,xm,y0+H*y,s*(zb+.026),K.ne);bordo(p,xm-l*.42,xm+l*.42,y0+H*.08,y0+H*.9,s*(zb+.022),s)}
    stemma(g,xm,y0+H*.66,s*(zb+(o.cab?.05:.024)),.2,s>0?0:PI)}
  if(o.cab){ // cabina davanti: ante a vetro dal corpo al fronte, apertura in basso per il nastro
    const xf=o.xf,yb=Math.max(.72,.42+al+.2),zo=Math.max(.27,LG/2+.12);for(const s of[-1,1]){p.b(.05,H,.05,xf-.025,y0+H/2,s*(zb-.025),co);p.b(xf-xp,.05,.05,(xf+xp)/2,h-.025,s*(zb-.025),co).b(xf-xp,.05,.05,(xf+xp)/2,y0+.025,s*(zb-.025),co);piedino(p,xf-.06,s*(zb-.06),y0);p.t([xp,h-.32,s*(zb-.01)],[xf,h-.05,s*(zb-.01)],.03,cc)}
    p.b(.05,.05,w,xf-.025,h-.025,0,co);p.b(xf-xp,.012,w*.5-rz-.06,(xf+xp)/2,h+.002,zb-(w*.5-rz-.06)/2,co).b(xf-xp,.012,w*.5-rz-.06,(xf+xp)/2,h+.002,-zb+(w*.5-rz-.06)/2,co);
    for(const s of[-1,1]){if(!ap){p.b(.05,yb-y0,.03,xf-.025,(y0+yb)/2,s*zo,co);const a=s>0?[.008,zb]:[-zb,-.008];anta(p,v,'z',a[0],a[1],yb,h-.06,xf+.012,1,{man:s*.07,cer:s>0?-1:1});anta(p,v,'z',s>0?zo+.02:-zb,s>0?zb:-zo-.02,y0+.05,yb-.03,xf+.012,1,{cer:0});anta(p,v,'x',xp+.02,xf-.01,y0+.05,h-.36,s*(zb+.012),s,{cer:1})}}
    if(!ap){p.b(.02,.035,w,xf+.012,yb-.015,0,co);avvisoX(p,xf+.03,h-.22,zb*.55,.11)}
  }else if(!o.solo){ // fronte aperto: colonne, fianchi e portale
    const zc=zb+.03,yp=o.portale?Math.min(hp-.04,yi+.1):h;for(const s of[-1,1]){p.b(.14,(o.portale?hp-.05:h)-.1,.11,xp+.08,((o.portale?hp-.05:h)+.1)/2,s*zc,o.portale?o.cs:co);piedino(p,xp+.08,s*zc,.1);if(o.portale)p.b(.12,hp-.05-h,.11,xr+.1,(hp-.05+h)/2,s*zc,o.cs);
      p.b(.02,.2,.07,xp+.16,yj+.05,s*zc,K.ch);for(const [i,c] of[[0,K.ro],[1,K.ve],[2,K.bl]])p.c(.014,.02,xp+.175,yj+.11-i*.055,s*zc,c,'x');p.b(.012,.17,.1,xp+.012,yj-.32,s*(zb*.62),K.ch);for(const i of[-1,1])for(const j of[-1,0,1])p.c(.011,.016,xp+.022,yj-.32+j*.045,s*(zb*.62)+i*.024,j?K.gr:K.bl,'x')}
    if(o.portale){p.b(.12,.13,2*zc-.2,xp+.09,yp-.02,0,o.cs);for(const s of[-1,1])p.t([xp+.09,yp-.14,s*zc],[xp+.09,yp-.02,s*(zc-.16)],.12,o.cs)}
    p.b(.02,.05,2*zc,xp+.02,yj+.3,0,K.ac);stemma(g,xp+.012,yj-.55,0,.2,PI/2)}
  // quadro elettrico accostato, schermo verso chi lavora
  if(!o.solo){const s=o.qz||-1,l=.48,q=o.qh||h+.3,x=xp-.42,z=s*(zb+l/2+.07),pr=.8;p.b(pr,q-.16,l,x,.14+(q-.16)/2,z,co).b(pr+.02,.1,l+.02,x,.12,z,K.gr).b(pr+.03,.02,l+.03,x,q,z,K.ac);for(const i of[-1,1])for(const j of[-1,1])piedino(p,x+i*(pr/2-.07),z+j*(l/2-.07),.08);const xf=x+pr/2;p.b(.015,q-.34,l-.05,xf+.006,.14+(q-.16)/2,z,'#cacfd4').b(.03,.14,.025,xf+.022,q*.5,z+l*.38,K.ne);for(const y of[.3,q-.2])p.b(.03,.08,.025,xf+.012,y,z-l*.46,K.gr);
    if(!o.colonna&&!o.braccio&&!o.pulpito)pannello(p,g,xf+.05,1.5,z,{ry:PI/2,l:.36});stemma(g,xf+.016,q*.88,z,.2,PI/2);p.b(.012,.18,.24,xf+.014,.42,z,K.ch);for(let i=0;i<5;i++)p.b(.006,.012,.2,xf+.022,.36+i*.03,z,K.gr);if(q+.5<hp)torretta(p,x-.2,q,z);p.b(.05,.05,Math.max(.05,Math.abs(z)-l/2-zb+.05),x,q*.55,s*(zb+.03),K.gr);
    if(!o.cab||1)p.tb([[x+.3,.2,z+s*.0],[xf+.06,.1,z-s*.1],[xf+.1,.05,z-s*.3],[xp+.1,.2,s*(zb-.15)]],.016,K.ne)}
  if(o.colonna){const z=-(zb+.32);p.b(.09,.05,.34,xp+.1,1.42,-(zb+.18),K.gr);pannello(p,g,xp+.16,1.42,z,{ry:PI/2,l:.4});torretta(p,xp+.13,1.62,z-.1)}
  if(o.braccio){const [,x1,z0]=o.pal;p.a([x1,1.95,z0],[x1+.05,1.95,z0-.05],.03,K.ch).b(.07,.07,.5,x1+.06,1.95,z0+.22,K.ch).a([x1+.06,1.95,z0+.45],[x1+.06,1.72,z0+.45],.028,K.ch);p.b(.14,.34,.44,x1+.06,1.52,z0+.45,K.ch);pannello(p,g,x1+.17,1.52,z0+.45,{ry:PI/2,l:.38})}
  if(o.pulpito){const x=1.15,z=1.95;p.b(.38,.02,.38,x,.01,z,K.gr).b(.09,.85,.09,x,.44,z,co).b(.24,.3,.46,x,1,z,K.ch);pannello(p,g,x+.15,1.03,z,{ry:PI/2,l:.4});p.tb([[x-.05,.55,z],[x-.1,.1,z-.2],[x-.6,.03,z-.4],[xp+.2,.05,zb+.3],[xp-.1,.25,zb+.2]],.018,K.ch,7)}
  for(const s of o.cab&&!o.braccio&&!o.solo?[0,1]:[])if(o.pal[1]>.8){const [,x1,z0]=o.pal;cassettaX(p,x1-.1,1.45+s*.24,z0)}

  // ---------- film: bobina, rinvii e ballerino ----------
  const [bx,by]=o.bob,rb=o.solo?.125:.3,rl=(q,x,y,r=.028)=>q.c(r,W+.04,x,y,0,ACC,'z',r,16),pg=o.solo?.6:1,xg=o.solo?bx-.02:Math.max(bx+.12,xr-.42),za=W/2+.07;
  const P0=[bx+rb*.72,by+rb*.7],PA=[xr-.1*pg,o.solo?1.12:1.12],PB=[xr-.24*pg,o.solo?1.02:.86],PC=[xg,o.solo?1.24:1.28],PE=[xr-.12*pg,yf+.02],PF=[-(rx+.12),yf];
  {const q=new Pz();q.c(rb,W,0,0,0,colf,'z',rb,36).c(rb*.3,W+.02,0,0,0,'#c9a877','z',rb*.3,20);for(const s of[-1,1])for(let i=0;i<3;i++){const a=i*PI*2/3;q.b(rb*.5,.02,.012,Math.cos(a)*rb*.62,Math.sin(a)*rb*.62,s*(W/2+.002),K.bi,0,0,a)}q.c(.022,2*za+.06,0,0,0,ACC,'z');var rotolo=q.m(gruppo(g,bx,by,0))}
  for(const s of[-1,1]){const z=s*za;p.b(Math.max(.05,xr-bx+.02),.07,.04,(xr+bx)/2,by-.03,z,K.gr).b(.12,.12,.05,bx,by,z,K.sc);if(!o.solo)p.t([bx+.05,by-.05,z],[xr,.2,z],.05,K.gr);p.b(xr-xg+.06,yf-.85,.012,(xr+xg)/2-.02,(yf+.85)/2+.02,z+s*.012,co);
    // sponde dei rulli sopra il corpo
    p.b(-xr+PF[0]+.1,.14,.014,(xr+PF[0])/2,(h+yf)/2+.01,z,co);p.b(.06,Math.max(.04,yf-h),.03,PF[0]+.02,(yf+h)/2,z,co)}
  p.b(.05,.05,2*za,xg+.03,.9,0,K.gr);volantino(p,bx,by,za+.07,o.solo?.04:.07);for(const [x,y] of[PA,PC,PE,PF,[(PE[0]+PF[0])/2,yf]])rl(p,x,y-.03);motore(p,PE[0],yf-.05,-(za+.12),'z',.55);
  const ball=new Pz();rl(ball,0,0,.032);for(const s of[-1,1])ball.b(.22*pg,.03,.012,.1*pg,.02,s*(W/2+.035),K.gr);const ballo=ball.m(gruppo(g)),tr=[[P0,PA],[PA,PB],[PB,PC],[PC,PE],[PE,PF]].map(([a,b])=>stendi(lastra(g,1,1,1,0,0,0,fp),a,b,W));

  // ---------- collare, tubo, imbuto ----------
  const bo=u=>{const [x,z]=sez(u,rx+.004,rz+.004,n);return[x,yc-drop*Math.abs(u)**1.25,z]},spalla=(u,t,su=0,k=1)=>{const b=bo(u),a=[PF[0],PF[1],u*W/2*k],q=Math.sin(t*PI)*.05;return[mix(a[0],b[0],t)+Math.sin(t*PI)*Math.abs(u)**2*(rx+.05)-su*.3,mix(a[1],b[1],t)+q*(1-Math.abs(u)*.5)-su,mix(a[2],b[2],t**.85)]};
  velo(g,(i,j)=>spalla(i*2-1,j),40,8,fm);const lam=mat(k==='mf60v'||o.portale?K.gr:'#c3c7ca',{side:T.DoubleSide,metalness:.6,roughness:.35});velo(g,(i,j)=>spalla(i*2-1,mix(.3,1,j),.009,1.08),40,6,lam);
  // piastra che regge il collare, due colonnine e il tubo con il suo imbuto
  const zp=rz+.09;for(const s of[-1,1]){p.b(rx+.1-xp,.03,.04,(rx+.1+xp)/2,ybr-.05,s*zp,ACC).b(.04,Math.max(.03,ybr-.05-h),.05,xp+.03,(ybr-.05+h)/2,s*zp,ACC);p.a([rx+.08,ybr-.05,s*rz*.9],[rx+.08,yi-.03,s*rz*.9],.011,ACC,10)}p.b(.04,.03,2*zp+.04,rx+.09,ybr-.05,0,ACC);
  p.b(.05,.014,rz*1.8+.06,rx+.075,yi-.03,0,ACC);
  const tm=ap?mat('#cfe0f2',{transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false,roughness:.1}):M.ix.clone();if(!ap){tm.color=MODELLI.col('#cbccca');tm.vertexColors=false;tm.side=T.DoubleSide}
  velo(g,(i,j)=>{const [x,z]=sez(i*2-1,rx-.006,rz-.006,n);return[x,mix(yi,yt-.02,j),z]},36,1,tm);{const c=Math.min(.34,Math.max(.16,hp-yi-.12)),R0=Math.max(rz*1.35,.14)*(o.solo?.8:1),yu=yi+(o.solo?.14:Math.min(c,.34));velo(g,(i,j)=>{const [x,z]=sez(i*2-1,mix(R0,rx,j),mix(R0,rz,j),mix(2.2,n,j));return[x,mix(yu,yi,j),z]},36,1,tm);if(!o.solo&&hp-yu>.1){p.c(.1*piu,Math.min(.5,hp-yu-.02),0,hp-Math.min(.5,hp-yu-.02)/2,0,co,'y',.17*piu,24);p.an(.105*piu,.012,0,hp-Math.min(.5,hp-yu-.02)+.02,0,K.gr,'y');if(hp-yu>.7)p.c(.1*piu,hp-yu-.5,0,(yu+hp-.5)/2,0,'#eceff1','y',.1*piu,20)}var ycade=yu;stemma(g,R0*.75+.02,mix(yu,yi,.35),0,.12*piu+.02,PI/2)}
  if(o.tubo){p.tb([[.06,yi-.08,.1],[.2,yi-.06,.26],[.3,yi-.1,0],[.24,yi-.14,-.5],[xp,yi-.2,-.74],[xr+.3,h+.2,-.6]],.045,K.ch,10);p.an(rz+.02,.02,0,yi-.08,0,K.bl,'y');motore(p,xr+.3,h+.12,-.45,'x',1,K.sc)}

  // ---------- film sul tubo, sormonto, tacche ----------
  velo(g,(i,j)=>{const b=bo(i*2-1);return[b[0],mix(b[1],yt,j),b[2]]},40,4,fm);const sorm=lastra(g,.004,ybr-yt+.02,Math.max(.012,LG*.05),rx+.007,(ybr+yt)/2,0,mat(colf,{roughness:.6}));sorm.material.color.multiplyScalar(.82);
  const tacche=[0,1,2,3,4,5].map(()=>lastra(g,.005,.022,.03,rx*.95+.002,0,rz*.42,mat(K.ne)));{const [x]=sez(.86,rx+.004,rz+.004,n);tacche.forEach(t=>{t.position.x=x+.003;t.position.z=sez(.86,rx,rz,n)[1]})}
  const collo=velo(g,()=>[0,0,0],36,8,fm);
  // saldatore verticale davanti sul sormonto: barra con il suo cilindro, portata da un braccio che gira intorno al tubo
  const yb0=yt+.05,yb1=Math.max(yb0+.12,Math.min(ybr-.12,yb0+.75*piu)),yb=(yb0+yb1)/2,lb=yb1-yb0,zs=rz+.2;p.b(.05,.07,zs*2,rx+.2,yb,0,K.ac);for(const s of[-1,1])p.b(rx+.2-xp,.06,.045,(rx+.2+xp)/2,yb,s*zs,K.ac).b(.02,.14,.1,xp+.01,yb,s*zs,K.gr);p.c(.03,.09,rx+.2,yb,0,K.bi,'x').b(.03,.05,.05,rx+.24,yb,0,K.gr);
  const vert=new Pz();vert.b(.035,lb,.045,.022,0,0,K.in_).b(.008,lb*.96,.02,.002,0,0,'#a5713f').b(.02,lb*.9,.05,.048,0,0,K.gr).a([.05,0,0],[.15,0,0],.012,ACC,10);for(const s of[-1,1])vert.c(.012,.05,.07,s*lb*.36,0,K.ro,'x');const saldaV=vert.m(gruppo(g));p.tb([[rx+.2,yb+.03,.05],[rx+.24,yb+.2,.12],[rx+.1,yb+.3,zs],[xp,yb+.25,zs+.03]],.008,K.ar,5).tb([[rx+.2,yb-.03,-.05],[rx+.25,yb-.12,-.12],[rx+.1,yb-.05,-zs-.05],[xp,yb+.1,-zs-.04]],.008,TUBI,5);
  // traino: due cinghie rosse ai fianchi con le loro pulegge
  const tb1=Math.min(yb1,yb0+.42*piu),ty=(yb0+tb1)/2,tl=tb1-yb0,rp=.036,pul=[];for(const s of[-1,1]){const z=s*(rz+.012+rp);for(const e of[-1,1]){p.b(.045,tl-2*rp,.007,0,ty,z+e*(rp-.002),ROSSO);const q=new Pz();q.c(rp-.004,.05,0,0,0,K.ch,'x',rp-.004,18);for(let i=0;i<3;i++)q.b(.054,.012,rp*1.5,0,0,0,K.gr,i*PI/3);const m=q.m(gruppo(g,0,ty+e*(tl/2-rp),z));m.userData.s=s;pul.push(m);for(let i=0;i<7;i++){const a=(e>0?0:PI)+PI*(i+.5)/7;p.b(.045,.007,.018,0,ty+e*(tl/2-rp)+Math.sin(a)*(rp-.002),z+Math.cos(a)*(rp-.002),ROSSO,-(a-PI/2))}}
    p.b(.012,tl,.09,-.034,ty,z,K.gr).b(-xp-.03,.05,.03,(xp-.03)/2,ty,z+s*.03,K.ac);motore(p,-.1,tb1-rp,z+s*.1,'z',.42)}
  // ---------- soffietti, spigoli, fondo doypack, fustella ----------
  const lame=[];if(soff||st==='doypack')for(const s of st==='doypack'?[1]:[-1,1]){const q=new Pz();q.l3([0,-.03,-s*.0],[0,.09,0],[0,.03,s*.07],Math.max(.008,al*.1),ACC).b(.03,.03,.16,0,.03,s*.12,K.gr);const m=q.m(gruppo(g,0,yj+.07,0));m.userData.s=s;lame.push(m);p.b(.05,.05,.1,0,yj+.1,s*(rz+.24),K.bi).b(-xp,.03,.03,xp/2,yj+.1,s*(rz+.26),K.ac)}
  const angoli=[];if(squadra){const y1=yb0+.03,l=Math.min(.24,lb*.6);for(const a of[-1,1])for(const s of[-1,1]){const [x,z]=[a*rx,s*rz],q=new Pz();q.b(.02,l,.05,a*.014,0,s*.002,'#a5713f',0,-a*s*PI/4).b(.03,l*.9,.03,a*.036,0,s*.018,K.gr,0,-a*s*PI/4).a([a*.036,0,s*.02],[a*.085,0,s*.07],.008,ACC,8);const m=q.m(gruppo(g,x,y1+l/2,z));m.userData.q=[a,s];angoli.push(m);p.b(.05,.05,.05,x+a*.1,y1+l/2,z+s*.085,K.bi);p.b(Math.abs(x+a*.1-xp),.022,.022,(x+a*.1+xp)/2,y1+l/2,z+s*.1,K.ac);
    lastra(g,.012,yb0+.0-yt+l,.003,x*.96+a*.006,yt+(yb0-yt+l)/2,z*.96+s*.006,fm).rotation.y=-a*s*PI/4}}
  const fust=S.o.maniglia?[-1,1].map(s=>{const q=new Pz();q.b(.05,.05,Math.min(.14,LG*.45),s*.03,0,0,K.sc).b(.012,.026,Math.min(.1,LG*.32),s*.0,0,0,ACC).a([s*.05,0,0],[s*.12,0,0],.012,ACC,8);for(const z of[-1,1])p.b(rx+.24,.025,.025,s*(rx+.24)/2,yj+.12,z*(zg+.05),K.ac);p.b(.04,.05,2*zg+.13,s*(rx+.24),yj+.12,0,K.ac).c(.03,.07,s*(rx+.2),yj+.12,0,K.bi,'x');const m=q.m(gruppo(g,0,yj+.12,0));m.userData.s=s;return m}):[];
  if(S.o.maniglia)for(const z of[-1,1])p.b(-xp-rx-.2,.025,.025,(xp-rx-.2)/2,yj+.12,z*(zg+.05),K.ac);

  // ---------- ganasce orizzontali: due barre su guide tonde, la lama esce fra le due saldature ----------
  const Xa=Math.max(.075,al*.5+.045),Xg=Xa+.17,lg=2*zg+.14;for(const s of[-1,1]){p.c(.019,Xg-xp,(Xg+xp)/2,yj,s*zg,'#dcdfe2','x',.019,16);p.b(.03,.13,.13,xp+.02,yj,s*zg,K.gr)}p.b(.055,.12*piu,lg+.06,Xg,yj,0,K.ac);for(const s of[-1,1])bullone(p,Xg+.03,yj,s*zg,'x',.02);avvisoX(p,Xg+.03,yj,.0,.07);for(const s of[-1,1])p.c(.035*piu,.1,Xg+.07,yj,s*LG*.28,K.bi,'x',.035*piu);p.b(.03,.09*piu,LG*.56+.1,Xg+.125,yj,0,K.gr);
  const gan=[-1,1].map(s=>{const q=new Pz();for(const y of[-1,1])q.b(.03,.03,LG+.05,s*.017,y*.027,0,y>0?'#a5713f':'#a5713f');for(let i=-6;i<7;i++)for(const y of[-1,1])q.b(.003,.026,.004,s*.0015,y*.027,i*LG/13,K.sc);q.b(.055,.1,lg,s*.058,0,0,'#9fb0c0');for(const z of[-1,1])q.c(.034,.07,s*.058,0,z*zg,K.bi,'x',.034,16).tb([[s*.07,.05,z*LG*.3],[s*.09,.09,z*LG*.36],[s*.06,.1,z*zg],[s*.04,.04,z*(zg+.05)]],.007,z>0?TUBI:K.ar,5);q.a([s*.08,0,0],[s*.16,0,0],.014,ACC,10);const m=q.m(gruppo(g,0,yj,0));m.userData.s=s;return m}),
    lama=(()=>{const q=new Pz();q.b(.07,.004,LG+.03,.035,0,0,'#dcdfe2');return q.m(gruppo(g,0,yj,0))})(),spie=[-1,1].map(s=>{const m=lastra(g,.012,.05,LG+.04,0,yj,0,M.luce);m.visible=false;return m});

  // ---------- scivolo a dita e sponde del nastro ----------
  const cs=Math.cos(o.su),sn=Math.sin(o.su),sulN=x=>o.nastro+(x-o.x0)*Math.tan(o.su),xs=o.x0-L/2*cs-.05,vv=o.verso||1;
  if(vv>0)for(let i=-2;i<3;i++){const z=i*Math.max(.04,LG*.19);p.tb([[xs+.02,sulN(xs)+.012,z],[xs-.03,sulN(xs)+.05,z],[xs-.05,sulN(xs)+.14,z],[xs-.05,sulN(xs)+.26,z]],.01,K.in_,6)}
  if(vv>0)p.b(.03,.05,LG+.12,xs-.055,sulN(xs)+.24,0,K.in_);if(vv>0)for(const s of[-1,1])p.t([xs-.055,sulN(xs)+.24,s*(LG/2+.04)],[xp,sulN(xs)+.24,s*(LG/2+.04)],.03,K.gr);
  const zn=Math.max(.225,LG/2+.05),xe=k==='mf52v'?1.38:k==='mf60v'?1.6:o.fine,sponda=(xa,xb)=>{for(const s of[-1,1]){p.t([xa,sulN(xa)+.075,s*(zn+.025)],[xb,sulN(xb)+.075,s*(zn+.025)],.012,'#cacfd4',.11);for(const f of[.15,.85]){const x=mix(xa,xb,f);p.b(.025,.16,.02,x,sulN(x)+.0,s*(zn+.04),K.gr)}}};
  if(xe-o.x0>.7)sponda(o.x0+.2,xe-.25);
  const nastro=(a,b)=>{const m=stendi(lastra(g,1,1,1,0,0,0,M.nastro),[a[0],a[1]-.012],[b[0],b[1]-.012],.42,.024),d=Math.atan2(b[1]-a[1],b[0]-a[0]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(const s of[-1,1])p.b(l,.12,.035,(a[0]+b[0])/2,(a[1]+b[1])/2-.06,s*.228,K.in_,0,0,d);for(const q of[a,b])p.c(.04,.42,q[0],q[1]-.045,0,K.sc,'z');const N=Math.max(2,Math.round(l/1));for(let i=0;i<N;i++){const f=(i+.5)/N*.8+.12,x=mix(a[0],b[0],f),y=mix(a[1],b[1],f)-.1;for(const s of[-1,1]){p.b(.05,y-.08,.05,x,(y+.08)/2,s*.21,K.in_);piedino(p,x,s*.21,.1)}}motore(p,b[0]-.12,b[1]-.12,.36,'z',.7);return m};
  // piatto d'invito sotto il sacco che si posa, prima del nastro
  {const a=[xs+.02,sulN(xs+.02)-.006],b=[o.x0-.05,sulN(o.x0-.05)-.006];p.t([...a,0],[...b,0],.012,K.in_,LG+.1);p.b(.04,.1,LG*.8,(a[0]+b[0])/2,(a[1]+b[1])/2-.06,0,K.gr);p.t([(a[0]+b[0])/2,(a[1]+b[1])/2-.09,0],[xp,(a[1]+b[1])/2-.09,0],.05,K.gr)}

  // ---------- vuoto a valle ----------
  const linea=V?(k==='mf52v'?campane(g,p,S,L,LG,al,o,nastro):vuoto60(g,p,L,LG,al,o,nastro)):null;
  if(o.giostra||S.o.giostra)giostra(g,p,o,LG,al,rx,rz,n,k);
  if(o.solo){ // MF 50 standard: bilancia e canali vibranti su due colonne, dietro al tubo
    const y=1.86;for(const s of[-1,1])p.b(.05,yi+.42-h,.05,xr+.1,(yi+.42+h)/2,s*.2,co);p.b(.5,.04,.46,xr+.2,yi+.4,0,K.ac);p.b(.34,.2,.34,xr+.16,yi+.3,0,K.ch);tronco(p,[-.09,.09,-.09,.09,yi+.38],[-.045,.045,-.045,.045,yi+.2],co);p.b(.2,.02,.22,0,yi+.39,0,K.ac);for(const s of[-1,1])p.b(.3,.035,.09,-.11,yi+.45,s*.06,K.in_);tronco(p,[xr-.05,xr+.37,-.21,.21,2.36],[xr+.08,xr+.24,-.08,.08,yi+.47],co);p.b(.46,.02,.46,xr+.16,2.355,0,K.ac);p.b(.05,.3,.05,xr-.0,2.1,0,co);pannello(p,g,xp+.04,1.18,-.4,{ry:PI/2,l:.24});p.b(.05,.05,.2,xp+.0,1.18,-.3,K.gr);avvisoX(p,xp+.012,h-.12,.17,.06)}
  if(!o.solo)aria(p,xp-.05,.62,zb+.1);
  p.m(g);

  // ---------- prodotto che cade nel tubo: si vede solo con la macchina aperta ----------
  const NG=ap?320:0,gr=.02*Math.cbrt(Math.max(.2,S.kg/15)),dose=NG?new T.InstancedMesh(new T.IcosahedronGeometry(Math.min(gr,rx*.22),0),mat({farina:'#f1e8d6',zucchero:'#f7f7f4',riso:'#f3ecd9',pellet:'#cf9d5e',plastica:'#e8edf3',caffe:'#5a3822'}[S.prod]||'#b98d53',{roughness:.9}),NG):null,mm=new T.Matrix4();if(dose){dose.frustumCulled=false;g.add(dose)}
  const sacchi=(V?[0,1,2]:[0]).map(()=>{const q=gruppo(g),b=sacco();q.add(b);if(vv<0)q.rotation.y=PI;return{q,b}});
  g.userData.anima=(f,dt=0)=>{
    // 0–.32 il film scende di un sacco e il prodotto lo segue; .4–.66 ganasce chiuse, due saldature e taglio; poi il sacco cade sul nastro
    const giu=tra(f,.02,.32),ch=su_giu(f,.36,.43,.66,.73),taglio=su_giu(f,.55,.59,.61,.65),salda=f>.43&&f<.62,pieno=.1+.9*tra(f,.16,.42),cade=lim(f,.68,.86)**2,corica=tra(f,.8,.99);
    const x=Xa*(1-ch);gan.forEach(m=>m.position.x=m.userData.s*(x+.003));lama.position.x=x+.02-(.05+x)*taglio;spie.forEach((m,i)=>{m.visible=salda;m.position.x=(i?1:-1)*.022});
    const sv=su_giu(f,.34,.39,.66,.71);saldaV.position.set(rx+.012+.03*(1-sv),yb,0);angoli.forEach(m=>{const [a,s]=m.userData.q,e=.018*(1-sv);m.position.x=a*e;m.position.z=s*e});
    const gu=su_giu(f,.33,.38,.7,.76);lame.forEach(m=>{m.position.z=m.userData.s*(mix(rz+.03,rz*.62,gu)+.0)});fust.forEach(m=>m.position.x=m.userData.s*mix(rx+.045,.004,su_giu(f,.44,.48,.52,.56)));
    pul.forEach(m=>m.rotation.x=-m.userData.s*giu*Math.max(1,Math.round(L/(2*PI*rp)*3))*2*PI/3);rotolo.rotation.z=giu*Math.max(1,Math.round(L/(2*PI*rb)*3))*2*PI/3;
    // il ballerino sale quando il traino tira, poi torna giù mentre la bobina svolge
    const by1=PB[1]+(o.solo?.05:.14)*Math.sin(PI*lim(f,.02,.6)),B=[PB[0],by1];ballo.position.set(B[0],B[1],0);stendi(tr[1],PA,B,W);stendi(tr[2],B,PC,W);
    tacche.forEach((t,i)=>{const y=yt+.02+(i+1-giu)*L*.5*2;t.position.y=y;t.visible=y<ybr-.02&&y>yt});
    // collo di film fra il tubo e le ganasce: tondo mentre scende, stretto piatto quando si salda. Sotto resta la bocca del sacco che si riempie
    const so=soff?.45*gu:0,lp=Math.min(.1,L*.25)*giu*(f<.62?1:0);
    const stretto=f>.62?ch>.5?.02:.02:Math.max(.02,(1-ch)*tra(f,.02,.12)*.95);
    collo.userData.fai((i,j)=>{const u=i*2-1,t=j<.625?j/.625:1,sotto=j>.625?(j-.625)/.375:0,s=lis(t),[a,b]=sez(u,mix(rx,rx*stretto+.002,s),mix(rz,LG*.485,s*(1-stretto*.6)),mix(n,2,s),so*s),kx=sotto?mix(1,Math.max(1,al*.5*pieno/(rx*stretto+.002)),sotto*.9):1;return[a*kx,yt-(yt-yj)*t-lp*sotto,b]});
    // sacco
    const s0=sacchi[0],sc=Math.max(.01,giu),lu=L*sc,yh=yj-lu/2,a=mix(PI/2,vv>0?o.su:-o.su,corica),X=mix(0,o.x0,vv>0?corica:tra(f,.76,.99));s0.b.visible=giu>.01;s0.b.scale.set(sc,pieno,1);
    if(f<.68){s0.q.position.set(0,yh,0);s0.b.rotation.z=PI/2}else{const da=yj-L/2,y=sulN(X)+Math.sin(Math.abs(a-(vv>0?o.su:-o.su)))*L/2+Math.abs(Math.cos(a))*al/2;s0.q.position.set(X,corica>0?y:mix(da,y,cade),0);s0.b.rotation.z=a}
    if(linea)linea(f,sacchi,sulN,PI);
    if(dose){for(let i=0;i<NG;i++){const r=(i*.618)%1,t=lim(f,.08+r*.18,.24+r*.18),q=(i*.7548)%1*2-1,w2=(i*.5698)%1*2-1,yy=mix(ycade-.02,yj-L*mix(.93,.25,r),t*t),dentro=yy<yj+.05,kk=t>0&&t<1&&(yy>yj||giu>.98)?1:0;mm.makeScale(kk,kk,kk);mm.setPosition(q*(dentro?al*.25:rx*.62),yy,w2*rz*.62);dose.setMatrixAt(i,mm)}dose.instanceMatrix.needsUpdate=true}
  };
  g.userData.anima(.5,0);return g}
// cartello di pericolo sul lato +x e cassetta sul montante
function avvisoX(p,x,y,z,s){const t=(k,d,c)=>p.l3([x+d,y-s*.34*k,z+s*.58*k],[x+d,y-s*.34*k,z-s*.58*k],[x+d,y+s*.67*k,z],.003,c);t(1,0,K.ne);t(.76,.002,K.gi);p.b(.002,s*.36,s*.09,x+.005,y+s*.03,z,K.ne)}
function cassettaX(p,x,y,z){p.b(.1,.19,.2,x-.01,y,z+.06,'#6f86a3').b(.012,.12,.13,x-.066,y,z+.06,K.ch).b(.012,.12,.13,x+.046,y,z+.06,TUBI);for(let i=-1;i<2;i++)p.c(.011,.04,x+.0,y-.11,z+.06+i*.05,K.ne)}

// carosello del cambio formato: quattro tubi con collare appesi a una crociera, braccio imperniato al montante davanti a +z
function giostra(g,p,o,LG,al,rx,rz,n,k){
  const x=k==='mf58'?.93:o.pal[1]-.2,z=k==='mf58'?1.02:-1.25,zf=z>0?o.pal[3]:o.pal[2],y=o.yi+.05,yb=k==='mf58'?1.35:1.75,r=.36,c=gruppo(g,x,0,z),q=new Pz(),gri='#c3c9ce',lm=mat(gri,{side:T.DoubleSide,metalness:.5,roughness:.4});
  p.b(.1,.09,Math.abs(zf-z)+.05,x,y+.08,(zf+z)/2,gri).b(Math.abs(o.pal[1]-x)+.05,.09,.1,(o.pal[1]+x)/2,y+.08,zf,gri).c(.045,.26,x,y+.1,z,ACC).c(.09,.05,x,y+.0,z,K.gr);
  q.c(.07,.09,0,y-.06,0,K.gr);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,C=Math.cos(a),N=Math.sin(a),X=C*r*1.35,Z=N*r*1.35,b=a+PI/2,d=.085,Rx=Math.min(.12,Math.max(.06,rx))*(i%2?.75:1.1),Rz=Math.min(.15,Math.max(.08,rz))*(i%2?.7:1.05),e=gruppo(c,X,0,Z);q.t([C*.05,y-.06,N*.05],[C*r*1.75,y-.06,N*r*1.75],.05,gri,.06);
    for(const s of[-1,1]){q.a([X+Math.cos(b)*s*(Rz+.05),y-.06,Z+Math.sin(b)*s*(Rz+.05)],[X+Math.cos(b)*s*(Rz+.05),y-.5,Z+Math.sin(b)*s*(Rz+.05)],.01,ACC,8);q.a([X,y-.06,Z],[X+Math.cos(b)*s*(Rz+.05),y-.06,Z+Math.sin(b)*s*(Rz+.05)],.016,gri,8).c(.016,.05,X+Math.cos(b)*s*(Rz+.07),y-.08,Z+Math.sin(b)*s*(Rz+.07),K.bi)}
    q.a([X-Math.cos(b)*(Rz+.05),y-.5,Z-Math.sin(b)*(Rz+.05)],[X-Math.cos(b)*(Rz-.01),y-.5,Z-Math.sin(b)*(Rz-.01)],.01,ACC,8).a([X+Math.cos(b)*(Rz+.05),y-.5,Z+Math.sin(b)*(Rz+.05)],[X+Math.cos(b)*(Rz-.01),y-.5,Z+Math.sin(b)*(Rz-.01)],.01,ACC,8);
    e.rotation.y=-a;velo(e,(i,j)=>{const [u,w]=sez(i*2-1,Rx,Rz,n);return[u,mix(y-.12,yb,j),w]},24,1,lm);velo(e,(i,j)=>{const [A,B]=sez(i*2-1,Rx+.004+.1*j,Rz+.004+.13*j,mix(n,6,j));return[A,y-.16-.24*j,B]},24,4,lm)}
  q.m(c);}

// MF 52 VACUUM: giostra a una o due campane; il sacco entra a sinistra, gira sotto vuoto e la campana si apre dall'altra parte
function campane(g,p,S,L,LG,al,o,nastro){
  const xc=2.14,due=S.o.campana>1,r=due?.38:0,yp=.8,lc=L+.12,wc=LG+.12,hc=Math.max(.2,al+.1),Rt=due?r+lc/2+.04:lc/2+.12;
  nastro([o.x0-.05,o.nastro],[1.38,.8]);p.c(Rt*.55,.5,xc,.36,0,K.in_,'y',Rt*.55,32).c(Rt*.62,.05,xc,.09,0,K.gr,'y',Rt*.62,32).c(Rt+.02,.05,xc,yp-.075,0,K.ac,'y',Rt+.02,48);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;piedino(p,xc+Math.cos(a)*Rt*.55,Math.sin(a)*Rt*.55,.1)}
  for(let x=1.42+.03;x<xc-Rt-.03;x+=.05)p.c(.018,.4,x,yp-.022,0,ACC,'z');for(let x=xc+Rt+.05;x<3.18;x+=.05)p.c(.018,.4,x,yp-.022,0,ACC,'z');for(const s of[-1,1]){p.b(Math.max(.02,3.2-xc-Rt),.09,.03,(3.2+xc+Rt)/2,yp-.05,s*.215,K.in_);p.b(.05,yp-.1,.05,3.05,(yp-.1)/2,s*.215,K.in_)}
  // colonna con la pompa e il quadro del vuoto, dietro
  const zq=-(Rt+.34);p.b(.62,1.5,.4,xc,.85,zq,K.in_).b(.64,.1,.42,xc,.05,zq,K.gr);stemma(g,xc,1.3,zq+.205,.22);pannello(p,g,xc+.0,1.02,zq+.24,{l:.36});torretta(p,xc+.2,1.6,zq);p.b(.1,.1,-zq,xc,1.62,zq/2,K.in_).c(.07,.16,xc,1.55,0,K.gr).c(.045,.5,xc,1.33,0,ACC).c(.18,.24,xc-.55,.2,zq+.05,K.bl,'x').b(.4,.05,.3,xc-.5,.05,zq+.05,K.sc);p.tb([[xc-.4,.3,zq+.05],[xc-.42,.8,zq+.1],[xc-.38,1.5,zq+.1],[xc-.1,1.7,zq+.3],[xc,1.72,-.04],[xc,1.66,0]],.03,K.ch,9);
  const gi=gruppo(g,xc,yp,0),t=new Pz();t.c(Rt,.03,0,-.034,0,'#dcdfe2','y',Rt,48);if(due)t.b(2*r,.05,.07,0,hc+.33,0,K.ac).c(.075,.1,0,hc+.33,0,K.gr);else t.b(.1,.05,.1,0,hc+.33,0,K.ac);t.c(.05,hc+.3,0,due?(hc+.3)/2:hc+.4,0,ACC,'y',.05,20);t.m(gi);
  const cp=(due?[-1,1]:[0]).map(s=>{const q=new Pz(),e=.012;for(const a of[-1,1])q.b(lc,.03,e,0,.015,a*wc/2,K.ne).b(e,.03,wc,a*lc/2,.015,0,K.ne).b(.03,hc,.03,a*lc/2,hc/2,wc/2,K.in_).b(.03,hc,.03,a*lc/2,hc/2,-wc/2,K.in_);q.b(lc+.03,.04,wc+.03,0,hc,0,K.in_).c(.025,.3,0,hc+.17,0,'#dcdfe2').c(.02,.05,lc*.3,hc+.04,0,TUBI).tb([[lc*.3,hc+.06,0],[lc*.25,hc+.2,.03],[.03,hc+.3,.03]],.012,TUBI,6);const c=gruppo(gi,s*r,0,0);q.m(c);for(const a of[-1,1]){lastra(c,lc-.03,hc-.03,.008,0,hc/2,a*wc/2,M.vetro);lastra(c,.008,hc-.03,wc-.03,a*lc/2,hc/2,0,M.vetro)}return c});
  return(f,B,sulN)=>{const su=al+.05,b1=B[1],b2=B[2],xi=o.x0,k=tra(f,0,.24),alt=al/2,pos=(b,x)=>{const s=lim(x,1.2,1.5);b.q.position.set(x,Math.min(sulN(x),yp)+alt,0);b.b.rotation.z=-o.su*(1-s);b.b.scale.set(1,1-.12*0,1)};
    if(due){ // .28–.36 le campane scendono, .42–.9 mezzo giro sotto vuoto, poi si aprono: a fine giro si sono scambiate di posto
      const apre=Math.max(1-tra(f,.27,.36),tra(f,.92,.99)),gr=tra(f,.42,.9)*PI;gi.rotation.y=-gr;cp.forEach(c=>c.position.y=su*apre);
      if(f<=.42)pos(b1,mix(xi,xc-r,k));else{b1.q.position.set(xc-r*Math.cos(gr),yp+alt,-r*Math.sin(gr));b1.b.rotation.z=0}b1.q.rotation.y=PI-gr*1;
      // il sacco lasciato dal giro di prima esce verso destra
      b2.q.position.set(mix(xc+r,3.2,tra(f,.02,.27)),yp+alt,0);b2.q.rotation.y=0;b2.b.rotation.z=0;b2.b.visible=f<.985}
    else{const apre=Math.max(1-tra(f,.3,.4),tra(f,.88,.98));cp[0].position.y=su*apre;pos(b1,mix(xi,xc,tra(f,0,.28)));b1.q.rotation.y=PI;b2.q.position.set(mix(xc,3.2,tra(f,.0,.26)),yp+alt,0);b2.q.rotation.y=PI;b2.b.rotation.z=0;b2.b.visible=f<.985}}}
// MF 60 VACUUM: linea a valle con una campana a ponte, volantino d'altezza, quadro alto e uscita con le sponde
function vuoto60(g,p,L,LG,al,o,nastro){
  const xc=2.35,yp=.8,lc=L+.16,wc=LG+.16,hc=al+.14,zc=wc/2+.13,xu=3.45,hp=yp+hc+al+.55,m=nastro([o.x0-.05,o.nastro],[1.6,.8]);nastro([1.62,.8],[xu-.03,.8]);
  for(const x of[xc-lc/2+.05,xc+lc/2-.05])for(const s of[-1,1]){p.c(.032,hp-.1,x,hp/2+.05,s*zc,'#dcdfe2','y',.032,20);piedino(p,x,s*zc,.1,.06)}p.b(lc+.12,.1,2*zc+.14,xc,hp,0,K.in_).b(lc+.1,.05,.06,xc,.45,zc,K.ac).b(lc+.1,.05,.06,xc,.45,-zc,K.ac);p.c(.06,.3,xc,hp+.2,0,K.bi).c(.066,.03,xc,hp+.35,0,K.gr);p.c(.012,.2,xc+lc*.3,hp+.14,0,ACC);volantino(p,xc+lc*.3,hp+.24,0,.1,'z');p.b(.2,.14,.02,xc-lc*.25,hp-.0,zc+.09,K.ch);stemma(g,xc-lc*.25,hp,zc+.102,.18);stemma(g,xc+lc*.2,.7,.25,.16);
  const zq=-(zc+.42);p.b(.75,2.0,.45,xc+.35,1.1,zq,K.in_).b(.77,.1,.47,xc+.35,.05,zq,K.gr);stemma(g,xc+.35,1.75,zq+.23,.3);pannello(p,g,xc+.35,1.3,zq+.27,{l:.44});torretta(p,xc+.6,2.1,zq);p.b(.55,.06,.4,xc-.5,.06,zq,K.sc).c(.16,.5,xc-.5,.28,zq,K.bl,'x').c(.1,.06,xc-.78,.28,zq,K.ne,'x');p.tb([[xc-.4,.42,zq],[xc-.42,1.1,zq+.05],[xc-.3,hp+.25,zq+.15],[xc-.2,hp+.28,-.2],[xc-.2,hp+.06,0]],.035,K.ch,9);
  for(const s of[-1,1]){p.b(.82,.12,.014,3.92,.92,s*(Math.max(.24,LG/2+.06)),'#cacfd4');for(const x of[3.6,4.2])p.b(.03,.36,.02,x,.82,s*Math.max(.25,LG/2+.075),K.gr)}
  const c=gruppo(g,xc,yp,0),q=new Pz();for(const a of[-1,1]){q.b(lc,.035,.02,0,.018,a*wc/2,K.ne).b(.02,.035,wc,a*lc/2,.018,0,K.ne);for(const s of[-1,1])q.b(.035,hc,.035,a*lc/2,hc/2,s*wc/2,K.in_)}q.b(lc+.04,.05,wc+.04,0,hc,0,K.in_).b(lc*.7,.05,2*zc+.03,0,hc+.05,0,K.ac).c(.03,al+.5,0,hc+.05+(al+.5)/2,0,'#dcdfe2');for(const x of[-1,1])for(const s of[-1,1])q.c(.05,.09,x*(lc/2-.05),hc+.05,s*zc,K.gr);q.m(c);for(const a of[-1,1]){lastra(c,lc-.03,hc-.04,.01,0,hc/2,a*wc/2,M.vetro);lastra(c,.01,hc-.04,wc-.03,a*lc/2,hc/2,0,M.vetro)}
  return(f,B,sulN)=>{const b1=B[1],b2=B[2],k=tra(f,0,.24),pos=(b,x)=>{b.q.position.set(x,Math.min(sulN(x),yp)+al/2,0);b.b.rotation.z=o.su*(1-lim(x,1.35,1.75))};pos(b1,mix(o.x0,xc,k));pos(b2,mix(xc,xu,tra(f,.0,.3)));b2.b.visible=f<.985;c.position.y=yp+(al+.06)*Math.max(1-tra(f,.28,.38),tra(f,.88,.98))}}

for(const k in D)altre[k]=(S,mis,G,sacco)=>verticale(k,S,mis,sacco);
})();
