// Le confezioni MF TECNO in 3D, ricostruite a mano dalle immagini di mftecno.com/it/stili-di-confezione (proporzioni a occhio, non misurate).
// Metri. Il sacco è steso: lunghezza su x (testa a +x), spessore su y, larghezza su z. Una sola materia per sacco: a sinistra nella stampa il fronte, a destra i fianchi.
(function(){
const T=THREE,MF='#174f90',CARTONE='#cfa269',QUI=new URL('.',document.currentScript.src).href,FRONTE=.66;
const immagine=f=>{const i=new Image();i.src=QUI+f;return i},SLOGAN=immagine('sacco-mf.png'),LOGO=immagine('logo-blu.png');
const pronte=Promise.all([SLOGAN,LOGO].map(i=>i.decode().catch(()=>{})));
// ogni riga: quota da 0 a 1, larghezza, spessore, bordi assottigliati, soffietto, 1 = resta anche nella forma leggera
const specchio=s=>[...s,...s.slice(0,-1).reverse().map(([t,...r])=>[1-t,...r])];
const FORME={
  cuscino:{e:3.2,salda:[[0,.045],[.955,1]],s:specchio([[0,.98,.015,0,0,1],[.045,.98,.02,0,0],[.08,.965,.42,.6,0],[.15,.95,.82,.6,0,1],[.28,.94,.98,.55,0],[.5,.94,1,.53,0,1]])},
  soffietti:{e:5,salda:[[.95,1]],s:[[0,.9,.55,.12,0,1],[.018,.955,.82,.1,0],[.06,.975,.97,.08,0],[.3,.975,1,.1,.02,1],[.6,.975,.98,.12,.05],[.78,.97,.8,.12,.12,1],[.89,.955,.36,.1,.16],[.95,.945,.03,0,0,1],[1,.945,.015,0,0,1]]},
  quadro:{e:7,salda:[[.94,1]],s:[[0,.93,.95,.02,0,1],[.012,.965,1,.04,0],[.35,.965,1,.06,0,1],[.74,.965,.99,.06,.02,1],[.86,.92,.52,.05,.14],[.94,.85,.04,0,0,1],[1,.85,.015,0,0,1]]},
  quattro:{e:7,ala:.034,salda:[[.945,1]],s:[[0,.91,1,.02,0,1],[.3,.91,1,.05,.01,1],[.72,.91,.98,.05,.05,1],[.86,.91,.5,.05,.16],[.945,.91,.035,0,0,1],[1,.91,.015,0,0,1]]},
  doppio:{e:8,salda:[[.945,.972]],s:[[0,.93,.94,.02,0,1],[.012,.975,1,.03,0],[.45,.975,1,.05,0,1],[.9,.975,1,.03,0],[.925,.97,.98,.02,0,1],[.985,.87,.62,0,0],[1,.85,.58,0,0,1]]},
  doypack:{e:2.6,salda:[[.9,1]],zip:.87,s:[[0,.84,.8,.5,0,1],[.025,.92,.95,.55,0],[.2,.945,1,.66,0,1],[.5,.965,.78,.76,0,1],[.7,.98,.42,.8,0],[.84,.995,.07,.5,0,1],[.88,1,.03,0,0],[.972,1,.02,0,0],[.99,.975,.018,0,0],[1,.92,.015,0,0,1]]},
  totani:{e:5,salda:[[.9,1]],zip:.865,s:[[0,.95,.98,.03,0,1],[.015,.985,1,.05,0],[.35,.98,.98,.09,.02,1],[.58,.93,.82,.12,.08],[.73,.82,.34,.12,.14,1],[.8,.74,.05,0,0],[.815,.765,.035,0,0,1],[.965,.765,.02,0,0],[.985,.75,.02,0,0],[1,.7,.015,0,0,1]]},
  pinch:{e:5,salda:[[.9,.915]],s:[[0,.94,.5,.04,0,1],[.03,.955,.72,.08,0],[.07,.975,.97,.09,0],[.3,.975,1,.1,.01,1],[.72,.975,.98,.1,.03],[.88,.97,.86,.08,.04,1],[.93,.965,.6,.03,0],[.985,.95,.42,.02,0,1],[1,.94,.38,0,0,1]]},   // testa piegata e incollata: è la chiusura pinch top
  film:{e:9,s:[[0,.93,.9,.02,0,1],[.035,.99,.98,.03,0,1],[.965,.99,.98,.03,0,1],[1,.93,.9,.02,0,1]]}};
// lontano: 0 da vicino, 1 dentro un fardello, 2 dentro un fardello con tanti sacchetti
function sacco(m,tipo,lontano=0){
  const F=FORME[tipo]||FORME.cuscino,{lung:l,larg:w,alt:h}=m,S=lontano?F.s.filter(r=>r[5]):F.s,nf=[10,4,2][lontano],ns=[4,2,1][lontano],P=[],U=[],I=[];
  const giri=S.map(([t,a,b,p,g])=>{
    const x=(t-.5)*l,yc=(b-1)*h*.17,ye=b*h/2*(1-p),za=a*w/2,ala=lontano<2&&F.ala?F.ala*w:0,fronte=[],fianco=[];
    if(ala)fronte.push([-za-ala,ye]);for(let j=0;j<=nf;j++){const s=2*j/nf-1;fronte.push([s*za,b*h/2*(1-p*Math.pow(Math.abs(s),F.e))])}if(ala)fronte.push([za+ala,ye]);
    if(ala)fianco.push([za+ala,ye]);for(let k=0;k<=ns;k++){const q=1-2*k/ns;fianco.push([za-g*w/2*(1-Math.abs(q)),q*(ala?ye*.985:ye)])}if(ala)fianco.push([za+ala,-ye]);
    const gira=v=>v.map(([z,y])=>[-z,-y]),metti=(v,fuori)=>v.map(([z,y],i)=>[x,yc+y,z,fuori?FRONTE+.03+(1-FRONTE-.06)*i/(v.length-1):FRONTE*(.5+(y<0||fuori===null?-z:z)/w),t]);
    return[metti(fronte),metti(fianco,1),metti(gira(fronte),null),metti(gira(fianco),1)]});
  const punto=([x,y,z,u,v])=>{P.push(x,y,z);U.push(u,v);return P.length/3-1};
  const telo=(A,B)=>{const a=A.map(punto),b=B.map(punto);for(let j=1;j<a.length;j++)I.push(a[j-1],a[j],b[j-1],a[j],b[j],b[j-1])};
  for(let k=0;k<4;k++){const r=giri.map(g=>g[k].map(punto));for(let i=1;i<r.length;i++)for(let j=1;j<r[i].length;j++){const a=r[i-1][j-1],b=r[i-1][j],c=r[i][j-1],d=r[i][j];I.push(a,b,c,b,d,c)}}
  const fondo=v=>v.map(([x,y,z])=>[x,y,z,.84,.5]);{const g=giri[0];telo(fondo([...g[2]].reverse()),fondo(g[0]))}{const g=giri[giri.length-1];telo(fondo(g[0]),fondo([...g[2]].reverse()))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.addGroup(0,I.length,0);g.computeVertexNormals();return g}

// ---------- stampa ----------
const tela=(w,h,fai)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=8;const g=c.getContext('2d'),via=()=>{g.setTransform(1,0,0,1,0,0);fai(g);x.needsUpdate=true};via();if(!SLOGAN.naturalWidth||!LOGO.naturalWidth)pronte.then(via);return x};
const chiaro=c=>{const k=new T.Color(c);return k.r*.3+k.g*.59+k.b*.11>.55};
const scritta=(g,t,x,y,largo,n,peso=700)=>{do g.font=`${peso} ${n}px "Space Grotesk",Satoshi,sans-serif`;while(g.measureText(t).width>largo&&(n*=.94)>1);g.fillText(t,x,y);return n};
const inTinta=(img,colore)=>{const c=document.createElement('canvas');c.width=img.naturalWidth||1;c.height=img.naturalHeight||1;const g=c.getContext('2d');if(img.naturalWidth)g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=colore;g.fillRect(0,0,c.width,c.height);return c};
// pieghe del film e righe delle saldature, uguali per tutti i sacchi di quello stile
const pieghe={};
function rilievo(tipo){if(pieghe[tipo])return pieghe[tipo];const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),F=FORME[tipo],W=512*FRONTE;let seme=7;const r=()=>(seme=seme*16807%2147483647)/2147483647;
  g.fillStyle='#808080';g.fillRect(0,0,512,512);g.lineCap='round';
  for(let i=0;i<70;i++){const lato=r()<.5,dx=lato?1:-1,x=lato?0:W,y=r()<.6?(r()<.5?40+r()*90:400+r()*90):r()*512,l=30+r()*90,ex=x+dx*l,ey=y+(256-y)*.35*r()+(r()-.5)*40,s=r()<.5?'255,255,255':'0,0,0';for(const n of[26,18,11]){g.strokeStyle=`rgba(${s},.055)`;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*l*.5,y+(r()-.5)*14,ex,ey);g.stroke()}}
  for(const [a,b] of F.salda||[]){g.fillStyle='#808080';g.fillRect(0,(1-b)*512,512,(b-a)*512);g.fillStyle='#b4b4b4';for(let y=(1-b)*512+2;y<(1-a)*512-1;y+=5)g.fillRect(0,y,512,2)}
  if(F.zip){g.fillStyle='#e0e0e0';for(const d of[0,8])g.fillRect(0,(1-F.zip)*512+d,W,4)}
  const x=new T.CanvasTexture(c);x.anisotropy=4;return pieghe[tipo]=x}
// col = MF: la grafica MF TECNO del sito. Con un altro colore o con un nome: la stampa del cliente
function tinta({m,tipo='cuscino',col=MF,nome='',prodotto='',peso='',maniglia,zip,carta}){
  const F=FORME[tipo],W=1024*FRONTE,map=tela(1024,1024,g=>{
    g.fillStyle=col;g.fillRect(0,0,1024,1024);const lum=chiaro(col),A=lum?'rgba(0,0,0,':'rgba(255,255,255,',B=lum?'rgba(255,255,255,':'rgba(0,10,40,';
    if(['soffietti','quadro','quattro','totani','pinch'].includes(tipo)){for(let y=0;y<700;y+=4){const f=g.createLinearGradient(W,0,1024,0),k=.32*(1-y/700);f.addColorStop(0,'rgba(0,10,40,0)');f.addColorStop(.5,`rgba(0,10,40,${k})`);f.addColorStop(1,'rgba(0,10,40,0)');g.fillStyle=f;g.fillRect(W,y,1024-W,4)}}
    g.save();g.beginPath();g.rect(0,0,W,1024);g.clip();const H=100*m.lung/m.larg;g.scale(W/100,1024/H);   // da qui il fronte è largo 100 e le proporzioni sono quelle vere
    const forma=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y*H):g.moveTo(x,y*H));g.fill()};
    forma(B+'.16)',[0,0],[52,0],[78,.62],[0,.9]);forma(A+'.09)',[27,.24],[52,.7],[64,1],[0,1],[0,.72]);forma(A+'.12)',[100,.52],[100,.78],[38,.93],[46,.72]);
    for(const [a,b] of F.salda||[]){g.fillStyle='rgba(0,10,40,.14)';g.fillRect(0,(1-b)*H,100,(b-a)*H)}
    if(F.ala)for(const x of[0,95.5]){g.fillStyle='rgba(0,10,40,.2)';g.fillRect(x,0,4.5,H);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x?x-.5:4.5,0,.5,H)}
    if(tipo==='doypack'){g.strokeStyle='rgba(0,10,40,.3)';g.lineWidth=1;g.beginPath();g.moveTo(3,H*.8);g.quadraticCurveTo(50,H*1.08,97,H*.8);g.stroke()}
    if(zip&&F.zip){g.fillStyle='rgba(255,255,255,.5)';for(const d of[0,1.7])g.fillRect(0,(1-F.zip)*H+d,100,.7)}
    g.textAlign='center';g.textBaseline='middle';const cy=H*(tipo==='totani'?.6:tipo==='doppio'?.54:.55),su=Math.min(1,H/125);
    if(col===MF&&!nome){const k=Math.min(60,H*.56*SLOGAN.naturalWidth/(SLOGAN.naturalHeight||1))||0;if(k)g.drawImage(SLOGAN,50-k/2,cy-k*SLOGAN.naturalHeight/SLOGAN.naturalWidth/2,k,k*SLOGAN.naturalHeight/SLOGAN.naturalWidth)}
    else{g.fillStyle=lum?'#0d1f3f':'#fff';const t=nome||prodotto,parole=t.split(' '),meta=parole.length>1&&t.length>9?Math.ceil(parole.length/2):0,righe=meta?[parole.slice(0,meta).join(' '),parole.slice(meta).join(' ')]:[t];let y=cy-(righe.length*11+8)*su;
      for(const r of righe){scritta(g,r,50,y,76,20*su);y+=20*su}if(nome){scritta(g,prodotto,50,y,70,9*su,500);y+=12*su}scritta(g,peso,50,y+2*su,60,(nome?9:12)*su,500)}
    if(maniglia){g.fillStyle='#0b1a33';g.beginPath();g.ellipse(50,H*.1,13,2.6,0,0,7);g.fill()}g.restore()});
  return new T.MeshStandardMaterial({map,bumpMap:rilievo(tipo),bumpScale:carta?.0015:.004,roughness:carta?.8:.36,envMapIntensity:carta?.2:.4})}
const pellicola=()=>new T.MeshStandardMaterial({color:'#eef6fc',transparent:true,opacity:.2,roughness:.1,envMapIntensity:3,depthWrite:false,bumpMap:rilievo('film'),bumpScale:.006});

// ---------- fardelli, vassoi e scatole ----------
// i sacchetti fusi in una forma sola, con il film o il vassoio attorno: posto(i) è la matrice del sacchetto i, dal fondo. Gruppo 0 sacchetti, 1 film o vassoio
function mazzo(m,tipo,C,posto){
  const b=sacco(m,tipo,C.per>10?2:1),P=[],N=[],U=[],I=[[],[]],v=new T.Vector3,nm=new T.Matrix3;let o=0;
  const metti=(g,q,k)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;nm.getNormalMatrix(q);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q);P.push(v.x,v.y-C.alt/2,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u.getX(i),u.getY(i))}for(const i of g.index.array)I[k].push(i+o);o+=p.count;g!==b&&g.dispose()},sta=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
  for(let i=0;i<C.per;i++)metti(b,posto(i),0);
  if(C.tipo==='vassoio'){const h=C.alt*(C.forma==='plateau'?.3:.45);
    if(C.forma==='plateau')for(const x of[-1,1])for(const z of[-1,1]){metti(new T.BoxGeometry(.05,C.alt,.006),sta(x*(C.lung/2-.025),C.alt/2,z*(C.larg/2-.003)),1);metti(new T.BoxGeometry(.006,C.alt,.05),sta(x*(C.lung/2-.003),C.alt/2,z*(C.larg/2-.025)),1)}   // sponde basse e angoli alti
    if(C.forma==='coperchio'){metti(new T.BoxGeometry(C.lung+.012,.006,C.larg+.012),sta(0,C.alt,0),1);for(const s of[-1,1]){metti(new T.BoxGeometry(C.lung+.012,C.alt*.3,.006),sta(0,C.alt*.85,s*(C.larg/2+.004)),1);metti(new T.BoxGeometry(.006,C.alt*.3,C.larg+.012),sta(s*(C.lung/2+.004),C.alt*.85,0),1)}}
    for(const s of[-1,1]){metti(new T.BoxGeometry(C.lung,h,.006),sta(0,h/2,s*(C.larg/2-.003)),1);metti(new T.BoxGeometry(.006,h,C.larg),sta(s*(C.lung/2-.003),h/2,0),1)}}
  else metti(sacco({lung:C.lung+.008,larg:C.larg+.012,alt:C.alt},'film',1),sta(0,C.alt/2,0),1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I.flat());g.addGroup(0,I[0].length,0);g.addGroup(I[0].length,I[1].length,1);b.dispose();return g}
const vassoio=()=>new T.MeshStandardMaterial({color:new T.Color(CARTONE).convertSRGBToLinear(),roughness:.95,envMapIntensity:.22,side:T.DoubleSide});
// americana: falde che si incontrano al centro, con nastro o colla. wrap around: un foglio solo, chiuso da una falda incollata sul lato lungo
function scatola({lung:l,larg:w,alt:h},{americana=true,nastro=true,nome='',riga=''}={}){
  const BRUNO='#7d5429',faccia=(a,b,fai)=>new T.MeshStandardMaterial({roughness:.92,envMapIntensity:.22,map:tela(512,Math.max(64,Math.round(512*b/a)),g=>{const H=g.canvas.height;g.fillStyle=CARTONE;g.fillRect(0,0,512,H);g.fillStyle='rgba(120,80,35,.05)';for(let x=0;x<512;x+=6)g.fillRect(x,0,2,H);fai(g,H);g.strokeStyle='rgba(105,68,28,.35)';g.lineWidth=3;g.strokeRect(1,1,510,H-2)})});
  const taglio=(g,...r)=>{g.fillStyle='rgba(90,56,20,.6)';g.fillRect(...r)};
  const marca=(g,H,largo)=>{g.fillStyle=BRUNO;g.textAlign='center';g.textBaseline='middle';const y=H*(americana?.5:.42);if(nome)scritta(g,nome,256,y,largo,Math.min(110,H*.4));else{const L=inTinta(LOGO,BRUNO),k=Math.min(largo,H*.42*L.width/L.height);g.drawImage(L,256-k/2,y-k*L.height/L.width/2,k,k*L.height/L.width)}if(riga)scritta(g,riga,256,y+Math.min(H*.3,110),largo,Math.min(30,H*.12),500)};
  const lungo=faccia(l,h,(g,H)=>{if(!americana){taglio(g,0,H*.72,512,3);g.fillStyle='rgba(255,235,200,.12)';g.fillRect(0,H*.72+3,512,H)}marca(g,H,330)});
  const corto=faccia(w,h,(g,H)=>{if(americana){if(nastro){g.fillStyle='rgba(236,208,160,.75)';g.fillRect(224,0,64,H*.2)}}else{taglio(g,0,H*.26,512,3);taglio(g,0,H*.74,512,3)}});
  const sopra=faccia(l,w,(g,H)=>{if(americana){if(nastro){g.fillStyle='rgba(236,208,160,.75)';g.fillRect(0,H/2-H*.09,512,H*.18)}taglio(g,0,H/2-1.5,512,3)}});
  return{geo:new T.BoxGeometry(l,h,w),mat:[corto,corto,sopra,corto,lungo,lungo]}}
window.CONFEZIONI={MF,pronte,sacco,tinta,pellicola,mazzo,vassoio,scatola}})();
