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
  const P=R.PRODOTTI[S.prod].nome,t=R.marchio(S)||P;let n=150;do{g.font=`700 ${n}px "Space Grotesk",sans-serif`;n-=6}while(g.measureText(t).width>570&&n>30);g.fillText(t,384,250);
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
  g.fillStyle=S.col;g.fillRect(lato?140:300,lato?110:20,lato?232:190,lato?164:120);g.fillStyle='#144182';g.fillRect(lato?140:300,lato?160:58,lato?232:190,lato?66:46);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const w=R.marchio(S)||R.PRODOTTI[S.prod].nome;let n=48;do{g.font=`700 ${n}px "Space Grotesk",sans-serif`;n-=3}while(g.measureText(w).width>(lato?210:170)&&n>12);g.fillText(w,lato?256:395,lato?194:82);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=8;return x}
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
  g.userData={C,c,conta(n){c.count=n;for(const o of ff)o.visible=n>=o.userData.da},avvolto(f,t=1){film.visible=f>0;film.scale.y=Math.max(.01,(C.alto-.08)*f);film.position.y=.1+film.scale.y/2;if(cop)cop.visible=t>.52}};g.userData.conta(quanti);return g}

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
function linea(S,{cade=[],guarda:gu,spenta}={}){
  const prima=L&&L.p&&{box:JSON.stringify(L.p.box),c:dove&&L.scatole[dove]?.getCenter(V(0,0,0))};
  const pieno=L&&L.car?Math.min(.9,L.car[L.k].n/L.C.tot):.55;libera();vesti(S);const p=R.pianta(S),C=R.carico(S),rulli=R.rulli(S),mano=f=>S.st[f]==='mano',G=p.g;
  L={S,p,C,G,rulli,F:p.F,st:{},presa:null,car:[],k:0,viaggio:[],t:0,tf:0,nati:0,presi:0,finiti:0,fermi:0,pronti:[],kF:0,C1:null,su:{},tav:[],grp:null,spenta};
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
  const [x0,z0,x1,z1]=p.box,suolo=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshBasicMaterial({color:col('#c9d6e8'),transparent:true,opacity:.2,depthWrite:false}));suolo.rotation.x=-Math.PI/2;suolo.position.set((x0+x1)/2,.002,(z0+z1)/2);suolo.renderOrder=-2;suolo.userData.terra=1;mondo.add(suolo);const q=new T.LineLoop(new T.BufferGeometry().setFromPoints([V(x0,.02,z0),V(x1,.02,z0),V(x1,.02,z1),V(x0,.02,z1)]),new T.LineDashedMaterial({color:col('#7f95b8'),dashSize:.25,gapSize:.18}));q.computeLineDistances();q.userData.terra=1;mondo.add(q);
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
  if(L.gioco||L.attesa){L.rulli?suiRulli(dt):colMuletto(dt);return}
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
  if(L.tipo==='presa'){const g=L.gioco,i=Math.min(P?P.j:g?g.i:c.n,C.tot-1),q=C.posto(i);u.ciclo(g?g.p:P?Math.min(1,P.t/L.tp):0,{x:c.x+q.x+(g?g.off:0),z:c.z+q.z,y:L.piano+q.y,lungo:q.lungo},L.mano,!P&&!g);if(P?.giu)L.mano.visible=false}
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
  const sin=largo-2*margini.sx/Math.max(320,box.clientWidth);
  const P=sc.flatMap(([a,b])=>[a[0],b[0]].flatMap(x=>[a[1],b[1]].flatMap(y=>[a[2],b[2]].map(z=>V(x,y,z))))),e=new T.Box3().setFromPoints(P),c=cam.clone();e.getCenter(meta.fuoco);
  const des=V(0,0,0),su=V(0,0,0),q=V(0,0,0);for(let giro=0;giro<3;giro++)for(let d=3;d<110;d*=1.02){mira(c,{...meta,d});let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){q.copy(p).project(c);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
    if(x1-x0<=largo+sin&&y1-y0<=alto+basso){meta.d=d;const h=d*Math.tan(cam.fov*Math.PI/360);c.matrixWorld.extractBasis(des,su,q);meta.fuoco.addScaledVector(des,((x0+x1)/2-(largo-sin)/2)*h*cam.aspect).addScaledVector(su,((y0+y1)/2-(alto-basso)/2)*h);break}}}
const alti=()=>Math.max(...L.F.map(f=>L.scatole[f].max.y));
const tutte=()=>{const [x,z]=L.p.fine;return[...L.F.map(f=>[L.scatole[f].min.toArray(),L.scatole[f].max.toArray()]),[[x-.7,0,z-.7],[x+.7,1.8,z+.7]]]};
const margini={su:30,giu:40,sx:0},sotto=()=>1-2*margini.giu/Math.max(260,box.clientHeight),sopra=()=>1-2*margini.su/Math.max(260,box.clientHeight); // spazio per i comandi sopra la scena
function inquadra(modo){if(!L)return;dove='';const [x0,z0,x1,z1]=L.p.box;if(modo==='alto'){meta.az=x1-x0>=z1-z0||cam.aspect<1?0:Math.PI/2;meta.el=1.5;adatta([x0,0,z0],[x1,alti(),z1],.95,sotto(),sopra())}
  else{ // l'angolo che avvicina di più la linea e mostra il davanti delle macchine
    meta.el=z1-z0<9?.34:.62;let m=null;for(const az of[-.95,-.6,-.35,.4,.65,.95]){meta.az=az;stringi(tutte(),.93,sotto(),sopra());const f=L.F.reduce((s,k)=>{const a=L.p.posti[k][2]*Math.PI/180;return s+Math.cos(az+a)},0)/L.F.length,c=meta.d*(1.3-.3*f);if(!m||c<m.c)m={c,az}}meta.az=m.az;stringi(tutte(),.93,sotto(),sopra())}if(fermo)salta()}
function guarda(f){box.querySelectorAll('.effetto').forEach(e=>e.remove());box.classList.remove('vola');if(!L||!L.scatole[f])return;dove=f;const b=L.scatole[f];if(f.startsWith('t:')){const l=L.p.link[f.slice(2)];meta.az=.6-l.tr[0].a*Math.PI/180;meta.el=.62;adatta(b.min.clone().addScalar(-.5).setY(0).toArray(),b.max.clone().addScalar(.5).setY(1.4).toArray(),.85,sotto(),sopra());if(fermo)salta();return}
  const a=L.p.posti[f][2]*Math.PI/180,S=L.S,davanti=f==='impila'&&S.st.impila!=='mano'&&['smart','pro'].includes(S.m.impila)&&R.magazzino(S);meta.el=davanti?.42:.3;
  // di tre quarti, dal lato in cui le altre macchine non coprono questa
  const q=b.getCenter(V(0,0,0)),altre=L.F.filter(k=>k!==f).map(k=>L.scatole[k].clone().expandByScalar(.2)),copre=v=>altre.filter(k=>new T.Ray(q,V(Math.sin(v)*Math.cos(meta.el),Math.sin(meta.el),Math.cos(v)*Math.cos(meta.el))).intersectsBox(k)).length;let m=null;for(const v of(davanti?[-.62,-.3,-.95]:[.55,-.55,.2,.95,-.95]).map(v=>v-a)){const c=copre(v);if(!m||c<m.c)m={c,v}}meta.az=m.v;
  const c=L.G[f].box,[x0,z0,x1,z1]=R.area(L.p.posti[f],davanti?[c[0],c[1],c[2],1.6]:c);adatta([x0+.2,0,z0+.3],[x1-.2,b.max.y,z1-.2],.95,sotto(),sopra());if(fermo)salta()}
const salta=()=>{vista.fuoco.copy(meta.fuoco);for(const k of['d','az','el'])vista[k]=meta[k]};
function cadono(dt){if(L)for(const f in L.su){const g=L.st[f];if(L.su[f]<1){const era=L.su[f],u=L.su[f]=Math.min(1,era+dt/.55);g.visible=u>0;g.position.y=6*(1-Math.pow(Math.max(0,u),2.4));if(era<=0&&u>0)suona('vento',.35);if(u<1)continue;
    const [x0,z0,x1,z1]=L.p.aree[f];L.colpo={f,t:0};scossa(.75);suona('schianto',1);polvere((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2)}
  }if(L?.colpo){const o=L.colpo,g=L.st[o.f];o.t+=dt;g.scale.y=o.t>.55?1:1-.06*Math.exp(-o.t*8)*Math.cos(o.t*26);if(o.t>.55)L.colpo=null}}

// ---------- effetti: scossa, polvere, suoni ----------
const suona=(n,v)=>window.SCENA.suono?.(n,v);
let trauma=0,nube=null;const scossa=v=>{if(!fermo)trauma=Math.min(1,trauma+v)};
function trema(dt){if(!trauma)return;trauma=Math.max(0,trauma-dt*1.9);const t=performance.now()/1000,k=trauma*trauma*vista.d*.006,e=cam.matrixWorld.elements;cam.position.x+=(e[0]*Math.sin(t*61)+e[4]*Math.sin(t*73))*k;cam.position.y+=(e[1]*Math.sin(t*61)+e[5]*Math.sin(t*73))*k;cam.position.z+=(e[2]*Math.sin(t*61)+e[6]*Math.sin(t*73))*k;cam.updateMatrixWorld()}
// un anello di polvere che esce da sotto la macchina
function polvere(x,z,a,b,y=.12,n=46){
  if(fermo)return;if(!nube){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
    const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(new Float32Array(46*3),3));nube=new T.Points(o,new T.PointsMaterial({map:new T.CanvasTexture(c),color:col('#aebbd0'),transparent:true,depthWrite:false,size:.7}));nube.frustumCulled=false;nube.userData.terra=1;scena.add(nube)}
  nube.t=0;nube.y=y;nube.k=Math.min(1,(a+b)/1.4);nube.g=[...Array(46)].map((_,i)=>{const t=i/46*Math.PI*2+Math.random()*.2,c=Math.cos(t),s=Math.sin(t),m=1/Math.max(Math.abs(c)/a,Math.abs(s)/b);return[x+c*m,z+s*m,c,s,.6+Math.random()*1.1,Math.random()*.35]});nube.visible=true;nube.geometry.setDrawRange(0,n)}
function spolvera(dt){if(!nube?.visible)return;nube.t+=dt;const f=nube.t/1.1;if(f>=1){nube.visible=false;return}const p=nube.geometry.attributes.position,e=1-Math.pow(1-f,3);nube.g.forEach(([x,z,c,s,v,h],i)=>p.setXYZ(i,x+c*v*e*nube.k,nube.y+h*e*nube.k,z+s*v*e*nube.k));p.needsUpdate=true;nube.material.opacity=.55*(1-f);nube.material.size=(.35+.6*e)*nube.k}

// ---------- la prova: la pinza la guida chi guarda ----------
const AMPIO=.36,BUONI=[.045,.13];
function suPallet(){const c=L.car[L.k],[x,z]=R.nel(L.p.posti.impila,c.x,c.z),a=L.p.posti.impila[2]*Math.PI/180;dove='impila';meta.az=-.3-a;meta.el=.56;adatta([x-1.15,.3,z-.7],[x+1.15,2.05,z+.75],.94,sotto(),sopra())}
// n sacchi da posare; dico(i, centimetri fuori, 0 perfetto / 1 buono / 2 storto) a ogni posa, dico(null) alla fine
function gioca(n,dico){const c=L.car[L.k];L.spenta=0;L.presa=null;L.storti=[];c.n=0;c.g.userData.conta(0);L.gioco={n,dico,i:0,p:0,t:-1.5,off:0,fase:'va'};
  const m=L.sacco=gruppo(L.st.impila),l=L.C.lung,w=L.C.larg,k=(c,o)=>new T.MeshBasicMaterial({color:col(c),transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});m.userData.segno=lastra(m,l,.004,w,0,0,0,k('#ffd21f',.75));
  const q=m.userData.quadro=gruppo(m);q.userData.mat=k('#144182',1);for(const s of[-1,1]){lastra(q,l+.05,.012,.035,0,.012,s*(w/2+.008),q.userData.mat);lastra(q,.035,.012,w+.05,s*(l/2+.008),.012,0,q.userData.mat)}m.visible=false;ultima=suPallet;ultima.di=suPallet;suPallet()}
function posa(){const g=L?.gioco;if(!g||g.fase!=='mira')return false;g.fase='giu';window.SCENA.mira?.(false);return true}
function guida(dt){
  if(L?.raddrizza!==undefined){L.raddrizza=Math.min(1,L.raddrizza+dt/.45);drizza(1-lis(L.raddrizza));if(L.raddrizza>=1){L.storti=[];delete L.raddrizza}}
  const g=L?.gioco;if(!g)return;const c=L.car[L.k],q=L.C.posto(Math.min(g.i,L.C.tot-1)),m=L.sacco,d=L.ult.n;
  if(g.t<0){g.t+=dt;return}
  if(g.fase==='va'){if(!g.p&&d[0]&&d[0].s>=L.ult.ls-.3){usa(d[0].g);d.shift()}g.p=Math.min(.578,g.p+dt/1.35*.578);const f=lis(lim(g.p,.35,.578));g.off=AMPIO*f*(g.i%2?-1:1);if(g.p>=.578){g.fase='mira';g.t=0;window.SCENA.mira?.(true)}}
  else if(g.fase==='mira'){g.t+=dt;g.off=AMPIO*(g.i%2?-1:1)*Math.cos(g.t*(1.75+g.i*.13))}
  else if(g.fase==='giu'){g.p+=dt/.3*.14;if(g.p>=.718){g.p=.721;g.fase='su';const e=g.off,a=Math.abs(e),voto=a<=BUONI[0]?0:a<=BUONI[1]?1:2,x=voto?Math.max(-.16,Math.min(.16,e)):e;
      L.storti.push({i:g.i,x,r:voto===2?e*.7:e*.25,su:voto===2?.035:0});c.n=g.i+1;c.g.userData.conta(c.n);drizza(1);const [X,Z]=R.nel(L.p.posti.impila,c.x+q.x+x,c.z+q.z);scossa(voto===2?.5:.34);suona('posa',1);suona(voto===2?'storto':voto?'':'perfetto',.8);polvere(X,Z,L.C.lung/2,L.C.larg/2,L.piano+q.y+.03,24);
      cartello(V(X,L.piano+q.y+.55,Z),voto?voto===1?`Buono, fuori di ${Math.round(a*100)} cm`:`Storto, fuori di ${Math.round(a*100)} cm`:'Perfetto',voto?'':'bravo');g.dico(g.i,Math.round(a*100),voto)}}
  else if(g.fase==='su'){g.p=Math.min(1,g.p+dt/.55*.28);if(g.p>=1){g.i++;g.p=0;g.off=0;g.fase='va';if(g.i>=g.n){L.gioco=null;usa(m);L.sacco=null;L.attesa=1;g.dico(null);return}}}
  m.visible=g.fase!=='su';if(m.visible){m.position.set(c.x+q.x,L.piano+q.y+.004,c.z+q.z);m.rotation.y=q.lungo?0:Math.PI/2;const k=m.userData.quadro,su=g.p>.5;k.visible=su;k.position.set(q.lungo?g.off:0,0,q.lungo?0:g.off);k.userData.mat.color.copy(col(Math.abs(g.off)<=BUONI[0]?'#ffffff':'#144182'))}}
// quanto resta dello storto: 1 come li ha posati, 0 tutti a posto
function drizza(k){const u=L.car[0].g.userData;for(const s of L.storti){const q=L.C.posto(s.i);u.c.setMatrixAt(s.i,mtx.compose(V(q.x+s.x*k,q.y+L.C.alt/2+s.su*k,q.z),qt.setFromEuler(new T.Euler(0,(q.lungo?0:Math.PI/2)+s.r*k,s.su*k*1.6)),UNO))}u.c.instanceMatrix.needsUpdate=true}
const lascia=()=>{if(!L)return;L.gioco=null;L.attesa=0;if(L.sacco){usa(L.sacco);L.sacco=null}if(L.storti?.length)L.raddrizza=0}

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
function scatto(w,h,fai){const era={a:cam.aspect,m:mondo,l:L,d:dove,s:sacco,c:collo,v:{...meta,fuoco:meta.fuoco.clone()},vv:{...vista,fuoco:vista.fuoco.clone()},};scena.remove(mondo);mondo=gruppo(scena);L=null;sacco={};collo={};ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const sx=margini.sx,ex=ren.toneMappingExposure,li=luce.intensity,nv=nube?.visible;margini.sx=0;ren.toneMappingExposure=LUCE;luce.intensity=.74;velo.visible=lampade.visible=false;if(nv)nube.visible=false;
  fai();salta();mira(cam,vista);ren.render(scena,cam);const u=ren.domElement.toDataURL('image/jpeg',.86);margini.sx=sx;ren.toneMappingExposure=ex;luce.intensity=li;velo.visible=true;lampade.visible=buio>0;if(nv)nube.visible=true;libera();spoglia();scena.remove(mondo);mondo=era.m;scena.add(mondo);L=era.l;dove=era.d;sacco=era.s;collo=era.c;Object.assign(meta,era.v);Object.assign(vista,era.vv);cam.aspect=era.a;cam.updateProjectionMatrix();misuraTela.w=0;if(L)area();return u}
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
function misuraTela(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return false;const k=Math.min(nitido,devicePixelRatio);if(misuraTela.w!==w||misuraTela.h!==h||misuraTela.k!==k){misuraTela.w=w;misuraTela.h=h;misuraTela.k=k;ren.setPixelRatio(k);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();return 'nuova'}return true}
let nitido=2,perso=false,segni={},tocca=()=>{},cielo;
function avvia(nodo,suTocco){
  box=nodo;tocca=suTocco;ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.LinearToneMapping;box.prepend(ren.domElement);
  scena=new T.Scene();scena.background=new T.Color('#ffffff');cam=new T.PerspectiveCamera(32,1.5,.1,220);mondo=gruppo(scena);
  ambiente();cielo=new T.HemisphereLight(0xffffff,0xb9c4d6,.5);scena.add(cielo);luce=new T.DirectionalLight(0xfff6e8,.74);luce.castShadow=true;luce.shadow.mapSize.set(2048,2048);luce.shadow.normalBias=.03;luce.shadow.bias=-.0004;scena.add(luce,luce.target);ombre(V(0,0,0),1.8);
  const t=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.17}));t.rotation.x=-Math.PI/2;t.receiveShadow=true;t.renderOrder=-1;t.userData.terra=1;scena.add(t);
  velo=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));velo.rotation.x=-Math.PI/2;velo.renderOrder=-3;velo.userData.terra=1;scena.add(velo);accendini();toni();
  const giu=new Map();let dist=0,mosso=0;const e=ren.domElement;
  e.tabIndex=0;e.setAttribute('role','application');e.setAttribute('aria-label','Vista 3D. Frecce per girarla, più e meno per avvicinarla');
  e.addEventListener('keydown',v=>{const g={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[v.key];if(v.ctrlKey||v.metaKey||v.altKey)return;if(g){meta.az+=g[0];meta.el=Math.max(.05,Math.min(1.5,meta.el+g[1]))}else if(v.key==='+'||v.key==='=')zoom(.85);else if(v.key==='-')zoom(1/.85);else return;v.preventDefault()});
  // se la scheda grafica si ferma a metà, la pagina continua senza 3D
  e.addEventListener('webglcontextlost',()=>{perso=true;fineTurno();window.SCENA.persa?.()});
  e.addEventListener('pointerdown',v=>{onore=null;giu.set(v.pointerId,v);mosso=giu.size>1?99:0;e.setPointerCapture(v.pointerId)});
  e.addEventListener('pointermove',v=>{const o=giu.get(v.pointerId);if(!o){e.style.cursor=quale(v)?'pointer':'';return}giu.set(v.pointerId,v);mosso+=Math.abs(v.clientX-o.clientX)+Math.abs(v.clientY-o.clientY);if(giu.size===1){meta.az-=(v.clientX-o.clientX)*.006;meta.el=Math.max(.05,Math.min(1.5,meta.el+(v.clientY-o.clientY)*.005))}
    else{const [a,b]=[...giu.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)zoom(dist/d);dist=d}});
  e.addEventListener('pointerup',v=>{if(giu.delete(v.pointerId)&&mosso<8&&!posa()){const f=quale(v);if(f)tocca(f)}dist=0});e.addEventListener('pointercancel',v=>{giu.delete(v.pointerId);dist=0});
  e.addEventListener('wheel',v=>{v.preventDefault();zoom(Math.exp(v.deltaY*.0012))},{passive:false});
  for(const f of [...R.FASI,...R.TR.map(f=>'t:'+f)]){const b=document.createElement('button');b.type='button';b.className='segno';b.hidden=true;b.onclick=()=>tocca(f,1);if(f[1]===':'){b.className+=' piu';b.textContent='+';b.setAttribute('aria-label','Cambia il collegamento '+R.COLL[f.slice(2)])}box.append(b);segni[f]=b}
  requestAnimationFrame(giro)}
const raggio=new T.Raycaster(),pt=V(0,0,0);
function quale(v){if(!L||!ascolta)return null;const r=box.getBoundingClientRect();raggio.setFromCamera({x:(v.clientX-r.left)/r.width*2-1,y:1-(v.clientY-r.top)/r.height*2},cam);let b=null,m=1e9;for(const f in L.scatole)if(raggio.ray.intersectBox(L.scatole[f],pt)){const d=pt.distanceTo(cam.position)+(f[1]===':'?0:.6);if(d<m){m=d;b=f}}return b}
let ascolta=false;
function etichette(){const r=box.clientWidth,h=box.clientHeight,on=L&&ascolta;const y=[];for(const f in segni){const b=segni[f],piu=f[1]===':';if(!on||turno||!L.scatole[f]||piu&&(proposta||oggi)||dove&&(dove!==f||piu)){b.hidden=true;continue}const q=L.scatole[f],pr=!piu&&proposta?.f===f,sotto=pr&&r<700,p=(piu?V(q.mezzo[0],q.max.y+.15,q.mezzo[1]):sotto?V((q.min.x+q.max.x)/2,0,q.max.z):V((q.min.x+q.max.x)/2,q.max.y+.35,(q.min.z+q.max.z)/2)).project(cam);b.classList.toggle('proposta',pr);if(!piu){const t=pr?proposta.testo:R.nomeDi(L.S,f);if(b.textContent!==t){b.textContent=t;b.setAttribute('aria-label',R.FARE[f]+': '+t)}}b.hidden=false;b.classList.toggle('scelta',dove===f);const w=b.offsetWidth/2+6,X=Math.max(w,Math.min(r-w,(p.x+1)/2*r));const H=b.offsetHeight;let Y=Math.max(margini.su,Math.min(h-(sotto?H/2+4:margini.giu),(1-p.y)/2*h+(sotto?H/2+6:0)));
  // sul telefono l'invito sta sotto, così non copre chi lavora; gli altri si spostano finché trovano posto
  for(let i=0,s;i<8&&(s=y.find(([a,c,l,k])=>Math.abs(a-X)<l+w&&Math.abs(c-Y)<(k+H)/2+4));i++)Y=s[1]+(s[3]+H)/2+5;if(Y>h-H/2){b.hidden=true;continue}y.push([X,Y,w,H]);b.style.transform=`translate(${X}px,${Y}px) translate(-50%,-50%)`}}
const zoom=k=>{meta.d=Math.max(1,Math.min(90,meta.d*k))};
// ---------- luce, turno e cartellini ----------
let piazzale=null,oggi=false,tono=0,turno=null,proposta=null,sole=null;const BIANCO=new T.Color('#ffffff'),GRIGIO=new T.Color('#e3e8ef');
const NOTTE=new T.Color('#0a1730'),LUCE=.92;let buio=0,acc=null,velo=null,lampade=null,onore=null;
function toni(){scena.background.copy(BIANCO).lerp(GRIGIO,tono).lerp(NOTTE,buio);box.style.setProperty('--fondo','#'+scena.background.getHexString());ren.toneMappingExposure=LUCE-.78*buio;cielo.intensity=.5-.1*tono;luce.intensity=.74+2.6*buio;velo.material.color.copy(scena.background).convertSRGBToLinear();velo.material.opacity=.9-.16*buio;lampade.visible=buio>0;lampade.userData.k?.forEach((o,i)=>{const on=!i||acc&&acc.n>=i;o.fascio.material.opacity=on?.5*Math.min(1,buio*1.6)*(i?1:.8):0;o.pozza.material.opacity=on?.75*Math.min(1,buio*1.4):0;o.vetro.material.color.set(on?'#fffbe8':'#26344f')})}
// tre lampade da capannone sopra la macchina: una veglia, le altre si accendono con l'interruttore
function accendini(){
  const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new T.CanvasTexture(c)},sfuma=tela(128,128,g=>{for(let y=0;y<128;y++){const l=8+y*.42,r=g.createLinearGradient(64-l,0,64+l,0),a=.5*Math.pow(1-y/128,1.3);for(const [p,k] of[[0,0],[.25,.3],[.5,1],[.75,.3],[1,0]])r.addColorStop(p,`rgba(255,246,220,${a*k})`);g.fillStyle=r;g.fillRect(64-l,y,2*l,1)}}),tonda=tela(256,256,g=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(170,196,240,.62)');r.addColorStop(.55,'rgba(110,145,205,.24)');r.addColorStop(1,'rgba(60,90,150,0)');g.fillStyle=r;g.fillRect(0,0,256,256)}),luceMat=(m,x)=>new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,toneMapped:false,...x});
  lampade=gruppo(scena);lampade.userData.terra=1;lampade.visible=false;lampade.userData.k=[0,-3.4,3.4].map(x=>{const g=gruppo(lampade,x,5.2,0),p=new T.Mesh(new T.CylinderGeometry(.1,.36,.42,28,1,true),new T.MeshBasicMaterial({color:col('#1b2943'),side:T.DoubleSide,toneMapped:false})),v=new T.Mesh(new T.CircleGeometry(.33,28),new T.MeshBasicMaterial({toneMapped:false})),f=new T.Sprite(new T.SpriteMaterial({map:sfuma,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending})),z=new T.Mesh(new T.PlaneGeometry(8.4,8.4),luceMat(tonda));const cavo=new T.Mesh(new T.CylinderGeometry(.012,.012,6),p.material);cavo.position.y=3.2;v.rotation.x=Math.PI/2;v.position.y=-.2;f.scale.set(6.4,5.4,1);f.position.y=-2.75;z.rotation.x=-Math.PI/2;z.position.y=-5.19;z.renderOrder=-2;g.add(p,cavo,v,f,z);return{fascio:f,pozza:z,vetro:v}})}
// v=1 spegne; v=0 accende una lampada dopo l'altra e poi porta la scena al bianco
function notte(v,subito){if(v||subito||fermo){acc=null;buio=v;if(v&&L){const [x,z]=L.p.posti.impila;lampade.position.set(x+.1,0,z+.3)}toni()}else if(buio)acc={t:0,n:0}}
function luci(dt){
  const m=oggi?1:0;let cambia=tono!==m;if(cambia)tono=fermo||Math.abs(m-tono)<.004?m:tono+(m-tono)*(1-Math.exp(-dt*4));
  if(acc){acc.t+=dt;while(acc.n<3&&acc.t>=acc.n*.34){acc.n++;suona('luce',1-acc.n*.18);scossa(.2)}buio=acc.t<.95?1-.1*acc.n:.7*(1-lis(Math.min(1,(acc.t-.95)/1.1)));cambia=1;if(acc.t>=2.05){acc=null;buio=0}}
  if(cambia)toni();
  if(!turno)return;turno.t=(performance.now()-turno.da)/1000;if(turno.svela&&turno.t>turno.svela){turno.svela=0;panorama();suona('vento',.5)}const f=Math.min(1,turno.t/12),{c,r}=sole,a=(f-.5)*2.4; // il sole gira e a sera scalda
  luce.position.set(c.x+Math.sin(a)*r*1.5,r*(1.1+1.1*Math.cos(a)),c.z+r*1.1);luce.color.set('#fff6e8').lerp(new T.Color('#ffc58a'),Math.max(0,f*2.2-1.2));if(piazzale)piazzale.count=Math.round(piazzale.n*f);const d=turno.dico;if(f>=1)turno=null;d(f);if(!turno)ombre(c,r)}
// i pallet della giornata si allineano dietro la linea
function parco(n){
  if(piazzale?.parent)usa(piazzale);const {S,C,p}=L,[x0,z0,x1]=p.box,w=new Pz(),P=C.P,largo=Math.max(x1-x0,16),per=Math.max(6,Math.floor(largo/1.55));n=Math.min(300,Math.max(1,Math.round(n)));
  for(const s of[-1,0,1])w.b(P,.1,.12,0,.07,s*(C.Q/2-.08),K.le);w.b(P,.03,C.Q,0,C.H-.01,0,K.le);for(let k=0;k<C.strati;k++)w.b(P-.05-(k%2)*.03,C.alt*.95,C.Q-.04-(k%2)*.03,0,C.H+(k+.5)*C.alt,0,C.tipo==='scatola'?K.le:S.col);
  const m=w.m();piazzale=new T.InstancedMesh(m.geometry,m.material,n);piazzale.castShadow=piazzale.receiveShadow=true;piazzale.frustumCulled=false;piazzale.n=n;for(let i=0;i<n;i++)piazzale.setMatrixAt(i,mtx.makeTranslation((x0+x1)/2+(i%per-(per-1)/2)*1.55,0,z0-1.6-Math.floor(i/per)*1.6));piazzale.count=0;mondo.add(piazzale);
  const righe=Math.ceil(n/per),l=(per-1)/2*1.55+.6;return()=>{dove='';ultima=panorama;meta.el=.5;if(margini.sx||cam.aspect<1){meta.az=.98;meta.el=.4}else if(Math.abs(meta.az)>.5)meta.az=.5*Math.sign(meta.az);stringi([...tutte(),[[(x0+x1)/2-l,0,z0-1.6-(righe-1)*1.6-.6],[(x0+x1)/2+l,C.alto,z0-1]]],.94,sotto(),sopra());const r=Math.max(area.r,largo/2+righe);ombre(V((x0+x1)/2,0,(z0+p.box[3])/2-righe*.7),r)}}
let panorama=()=>{};
function fineTurno(){if(!turno)return;const d=turno.dico;turno=null;ombre(sole.c,sole.r);d(null)}
function effetto(f,testo){const b=L&&L.scatole[f];if(b)cartello(V((b.min.x+b.max.x)/2,b.max.y+.2,(b.min.z+b.max.z)/2),testo)}
function cartello(p,testo,cl=''){if(fermo)return;p.project(cam);const e=document.createElement('span');e.className='effetto '+cl;e.textContent=testo;box.append(e);box.classList.add('vola');const m=e.offsetWidth/2+8,w=box.clientWidth;e.style.left=Math.max(m,Math.min(w-m,(p.x+1)*w/2))+'px';e.style.top=Math.max(margini.su+30,(1-p.y)/2*box.clientHeight)+'px';setTimeout(()=>{e.remove();box.querySelector('.effetto')||box.classList.remove('vola')},2600)}
function ombre(c,r){sole={c,r};luce.color.set('#fff6e8');luce.position.set(c.x+r*.9,r*2.2,c.z+r*1.1);luce.target.position.copy(c);luce.target.updateMatrixWorld();const o=luce.shadow.camera;o.left=o.bottom=-r*1.25;o.right=o.top=r*1.25;o.near=.1;o.far=r*6;o.updateProjectionMatrix()}
function area(){const [x0,z0,x1,z1]=L.p.box;area.r=Math.hypot(x1-x0,z1-z0)/2;ombre(V((x0+x1)/2,0,(z0+z1)/2),area.r)}
let era=0,ultima=null;
function giro(t){if(perso)return;requestAnimationFrame(giro);if(window.VETRINA&&!VETRINA.inVista){era=t;return}const dt=Math.min(.12,(t-era)/1000);era=t;if(dt>0){quadro(dt);regge(dt)}}
// il riflesso costa un secondo disegno: se il computer fatica prima cala la nitidezza, poi il riflesso si spegne
let riflesso=true,visti=0,lenti=0;const regge=dt=>{if(!riflesso||document.hidden||!document.hasFocus())return;visti++;if(dt>.034)lenti++;if(visti<120)return;const male=lenti>80;visti=lenti=0;if(!male)return;if(nitido>1.4&&devicePixelRatio>1.4)nitido=1.4;else riflesso=false};
function ritrae(){
  if(!riflesso||fermo||box.clientWidth<700||!L){ren.render(scena,cam);return}
  // sotto il pavimento la stessa scena capovolta, poi un velo e la scena vera
  const giu=[...scena.children,...mondo.children].filter(o=>o.userData.terra&&o.visible),fondo=scena.background;giu.forEach(o=>o.visible=false);mondo.scale.y=-1;ren.shadowMap.autoUpdate=false;ren.render(scena,cam);
  mondo.scale.y=1;giu.forEach(o=>o.visible=true);ren.shadowMap.autoUpdate=true;scena.background=null;ren.autoClear=false;ren.clearDepth();ren.render(scena,cam);ren.autoClear=true;scena.background=fondo}
function quadro(dt){const m=misuraTela();if(!m)return;if(m==='nuova'&&ultima)ultima();cadono(dt);luci(dt);guida(dt);spolvera(dt);if(onore){onore.t+=dt/7;meta.az=onore.da+Math.PI*2*lis(Math.min(1,onore.t));if(onore.t>=1){meta.az=onore.da;vista.az-=Math.PI*2;onore=null}}avanza(fermo||L?.spenta?0:dt*(turno?60:VEL));const k=fermo?1:1-Math.exp(-dt*3.2);vista.fuoco.lerp(meta.fuoco,k);for(const n of['d','az','el'])vista[n]+=(meta[n]-vista[n])*k;if(SCENA.camera){SCENA.camera(cam,dt);D.ritaglia();ren.render(scena,cam);return}mira(cam,vista);trema(dt);ritrae();etichette()}
// arrivando da un'altra scena la vista salta al posto giusto: in viaggio i pallet uscirebbero dal bordo
const mostra=(f,r)=>S=>{const nuova=ultima?.di!==f;ascolta=false;ultima=()=>f(S);ultima.di=f;misuraTela();f(S);dove='';ombre(V(0,0,r>5?-1.5:0),r);if(nuova)salta()},torna=()=>dove?guarda(dove):inquadra();
const D={get L(){return L},get mondo(){return mondo},set VEL(v){VEL=v},linea,ombre,viaggia,suiRulli,nasce,usa,ritaglia(){if(window.taglia)taglia(mondo)},
  alto:()=>{let y=0;const b=new T.Box3();for(const f in L.st)if(L.st[f].visible){b.setFromObject(L.st[f]);y=Math.max(y,b.max.y)}return y}};
window.SCENA={dentro:D,prova1(d){passo(d);disegna(d)},solo:passo,muta(){ren.localClippingEnabled=true;scena.traverse(o=>{if(o.material?.isShadowMaterial){window.taglia?.(o);o.material.opacity=.14}});const e=ren.domElement;e.tabIndex=-1;e.removeAttribute('role');e.setAttribute('aria-hidden',true)},avvia,immagine,fotoLinea:suBianco(fotoLinea),fotoMacchina:suBianco(fotoMacchina),sacco:mostra(unSacco,1.2),ora:mostra(unOra,10),salta,quadro,inquadra(m){ultima=torna;inquadra(m)},guarda(f){ultima=torna;guarda(f)},
  linea(S,o={}){fineTurno();onore=null;L&&(L.gioco=null);ascolta=!o.muta;proposta=null;oggi=!!o.oggi;ultima=torna;misuraTela();linea(S,o);L.solo=o.solo},
  // la macchina che il sito consiglia: il cartellino sopra chi lavora a mano diventa un invito
  proponi(f,testo){proposta=f&&{f,testo}},effetto,notte,gioca,posa,lascia,
  // giro d'onore attorno alla linea finita; un tocco lo ferma
  onore(){if(!fermo)onore={t:0,da:meta.az}},
  // otto ore in pochi secondi: dico(0..1) a ogni passo, dico(null) se si interrompe
  // da = secondi in cui la camera resta sul pallet prima di allargarsi su tutta la giornata
  turno(n,dico,da=0){fineTurno();panorama=parco(n);if(!da||fermo)panorama();if(fermo){piazzale.count=piazzale.n;dico(1);return}turno={da:performance.now(),t:0,dico,svela:da}},fineTurno,dove:()=>dove,
  margini,stato:()=>L&&{tri:ren.info.render.triangles,riflesso,nitido,buio,gioco:L.gioco&&{fase:L.gioco.fase,off:L.gioco.off,i:L.gioco.i},nastro:L.fl.map(o=>o.n.length),grp:L.grp?.n,sul:L.car.map(c=>c.n),n:L.C.tot,presi:L.presi,nati:L.nati,finiti:L.finiti,fermi:L.fermi,viaggio:L.viaggio.length,t:L.t,muletto:L.mul?.job?.i,turno:turno?.t},prova(s){for(let i=0;i<s*4;i++)passo(.25);disegna(.25)}};
})();
