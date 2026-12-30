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
new T.TextureLoader().load(new URL('logo-blu.png',document.currentScript.src).href,t=>{TX[0]=t;TX[1]=new T.CanvasTexture(ovale(t.image));for(const u of TX){u.encoding=T.sRGBEncoding;u.anisotropy=8}for(const [m,o] of marchi)metti(m,TX[o]);marchi.length=0},undefined,()=>{});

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
// guarda verso +x: gomiti e ginocchia piegano, le mani arrivano sotto il sacco
const sfera=new T.SphereGeometry(1,16,12);sfera.userData.tieni=1;
function persona(){
  const g=gruppo(),br=[],av=[],ga=[],gi=[],TU='#26334d',MA='#2f6fc4',GR='#dfe6ee',tondo=(p,r,x,y,z,c,sy=1)=>{q.set(0,0,0,1);return p._(sfera,r,r*sy,r,x,y,z,c)},arto=(su,x,y,z,f)=>{const a=gruppo(su,x,y,z),p=new Pz();f(p);p.m(a);return a};
  for(const s of[-1,1]){const a=arto(g,0,.88,s*.095,p=>tondo(p.c(.066,.4,0,-.2,0,TU,'y',.088),.068,0,-.4,0,TU));ga.push(a);gi.push(arto(a,0,-.4,0,p=>tondo(p.c(.05,.36,0,-.19,0,TU,'y',.064).c(.058,.1,0,-.36,0,K.ne),.062,.09,-.43,0,K.ne,.75).b(.2,.08,.11,.04,-.44,0,K.ne)))}
  // il busto è un tronco schiacciato: spalle larghe, fianchi stretti, gilet con due bande chiare
  const bu=gruppo(g),p=new Pz();bu.scale.x=.66;tondo(p.c(.165,.12,0,.9,0,TU,'y',.165).c(.165,.44,0,1.17,0,MA,'y',.205),.205,0,1.39,0,MA,.42).c(.187,.045,0,1.1,0,GR,'y',.19).c(.2,.045,0,1.24,0,GR,'y',.203);p.m(bu);
  for(const s of[-1,1]){const a=arto(g,0,1.4,s*.225,p=>tondo(tondo(p.c(.043,.27,0,-.14,0,MA,'y',.056),.062,0,0,0,MA),.045,0,-.28,0,MA));br.push(a);av.push(arto(a,0,-.28,0,p=>tondo(p.c(.034,.22,0,-.12,0,K.pe,'y',.042),.05,.005,-.27,0,K.ne,1.25)))}
  const h=new Pz();tondo(tondo(h.c(.05,.1,0,1.5,0,K.pe),.108,.005,1.62,0,K.pe,1.18),.022,.115,1.61,0,K.pe).m(g);
  const k=new T.Mesh(new T.SphereGeometry(.135,20,10,0,Math.PI*2,0,Math.PI/2),mat('#ffd21f',{roughness:.4}));k.position.y=1.66;const t=new T.Mesh(new T.CylinderGeometry(.155,.155,.012,24),k.material);t.position.set(.025,1.662,0);k.castShadow=true;g.add(k,t);
  g.userData.passo=(f,porta)=>{[0,Math.PI].forEach((d,i)=>{ga[i].rotation.z=Math.sin(f+d)*.45;gi[i].rotation.z=-Math.max(0,Math.cos(f+d))*.7*Math.min(1,Math.abs(f));br[i].rotation.z=porta?.45:Math.sin(f+d+Math.PI)*.4;av[i].rotation.z=porta?1.02:.22})};g.userData.passo(0,0);return g}

// ---------- PCA SMART: pezzi del CAD (c_*); SMART PRO: pezzi della demo. In millimetri con z in alto ----------
const lin=x=>Math.pow(x/255,2.2),tieni={};
// nel file ogni valore è la differenza dal precedente dello stesso asse: pesa un quinto
const somma=(a,k)=>{for(let i=k;i<a.length;i++)a[i]+=a[i-k];return a};
function geo(n,ox=0,oy=0,oz=0){
  if(tieni[n])return tieni[n];const m=MODELLO[n],by=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,p=somma(new Int16Array(by(m.p)),3),P=new Float32Array(p.length);for(let i=0;i<p.length;i+=3){P[i]=p[i]/10-ox;P[i+1]=p[i+1]/10-oy;P[i+2]=p[i+2]/10-oz}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(somma(new Int8Array(by(m.n)),3),v=>v/127),3));g.setAttribute('color',new T.BufferAttribute(Float32Array.from(somma(new Uint8Array(by(m.c)),3),lin),3));g.setIndex(new T.BufferAttribute(somma(new Uint16Array(by(m.i)),1),1));g.userData.tieni=1;return tieni[n]=g}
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
  const g=gruppo(),pro=S.m.impila==='pro',c=pro?'':'c_',R=REGOLE.rulli(S),mag=REGOLE.magazzino(S),r=mm(g,-G.xc,.222),z=R?{mac:565,linea:243,piano:600,riposo:-450,sopra:-250}:{mac:0,linea:0,piano:0,riposo:-150,sopra:0},larg=mis.larg*1000,lung=mis.lung*1000,alt=mis.alt*1000;
  const mac=nodo(r,0,0,z.mac),li=nodo(r,0,0,z.linea);pezzo(geo('quadro'),nodo(r,mag?1130:S.o.prot?-200:pro?430:0,mag?-850:0));pezzo(geo(c+'fisso'),mac);pezzo(pro?lineaPro(R?0:1):geo('c_linea'),li);if(!pro&&!R&&!mag)pezzo(geo('c_battuta'),r).position.set(2000*G.xc-2640,-152,0);
  if(!(pro&&!R)){const l=Math.min(502,larg);pezzo(geo(c+'guidaA'),li).position.y=(502-l)/2;pezzo(geo(c+'guidaB'),li).position.y=-(502-l)/2;pezzo(geo(c+'rullo'),li).position.z=alt-243}
  const co=nodo(mac),br=nodo(co);pezzo(pro?allumina('colonna'):geo('c_colonna'),co);pezzo(pro?allumina('braccio'):geo('c_braccio'),br);
  if(pro){const c='#2b2f34';scatole([[210,210,420,-817,1072,1960,K.gr],[170,170,172,-817,1072,2256,c]]).m(mac);scatole([[160,170,170,1880,920,2907,K.gr],[300,150,150,2110,920,2907,c]]).m(co);scatole([[430,117,90,1664,-1249,2010,'#cacfd4']]).m(br)}
  const te=nodo(br);pezzo(geo(c+'testata'),te);const pi=nodo(te,1650,-850),ap=Math.max(.8,Math.min(1.7,(larg/2-3)/172));const cc=pezzo(geo(c+'corpo',1650,-850),pi),px=pro?172:195,pz=pro?1462:1349;cc.scale.x=pro?ap:(172*ap+35)/182;pezzo(geo(c+'pinza',1650,-850),pi);const pr=pezzo(geo(c+'pressore',1650,-850),pi),fd=pezzo(geo(c+'forcaDx',1650+px,-850,pz),pi),fs=pezzo(geo(c+'forcaSx',1650-px,-850,pz),pi);fd.position.z=fs.position.z=pz;fd.position.x=172*ap+(pro?0:45);fs.position.x=-fd.position.x;
  const forche=S.o.testa==='forche',base=forche?1188:1310-alt;if(!forche){fd.visible=fs.visible=pr.visible=false;cc.visible=pro;const a=Math.min(260,larg/2-45),b=Math.min(400,lung/2-50),ys=b>230?[-b,0,b]:[-b,b];scatole([...vent([-a,a],ys,0),...ys.map(y=>[2*a+40,40,30,0,y,100,'#b9bec3']),[40,2*b+40,30,0,0,130,'#b9bec3'],[180,260,24,0,0,155,K.bl]]).m(nodo(pi,0,0,base+alt))}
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
