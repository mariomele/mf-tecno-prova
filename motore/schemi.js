// Regole di posa: stesse formule verificate della demo in 3D Builds. Misure in mm, x lungo il lato corto del pallet.
(function(g){
const NOMI=['A colonna','Incrociato','Tre più due','A girandola','Tutti girati','A fasce','Sfalsata','Compatta','Più colli'];
// P e Q: lato corto e lato lungo; lim: portata in kg. 1 e 2 da epal-pallets.org; 3 e 5 dalle schede CHEP; 4 è il T11 giapponese, con altezza dal ministero dei trasporti
const PALLET={1:{P:800,Q:1200,h:144,lim:1500},2:{P:1000,Q:1200,h:162,lim:1250},3:{P:1016,Q:1219,h:141,lim:1270},4:{P:1100,Q:1100,h:144,lim:1000},5:{P:1165,Q:1165,h:150,lim:2000}};
const fl=v=>Math.floor(v+1e-9), c100=v=>Math.max(0,Math.min(100,v));
// tipi di strato: 0 file dritte, 1 file girate, 2 tre più due, 3 girandola
function strato(tipo,P,Q,L,W,pari){
  const o=[],m=pari&&tipo>1?-1:1;
  if(tipo<2){
    const a=tipo?L:W,b=tipo?W:L;
    const nx=Math.max(1,Math.min(tipo?2:5,fl((P+5)/a))),ny=Math.max(1,Math.min(tipo?6:3,fl((Q+5)/b)));
    const gx=nx>1?c100((P-nx*a)/(nx-1)):0,gy=ny>1?c100((Q-ny*b)/(ny-1)):0;
    for(let j=0;j<nx*ny;j++)o.push({x:(j%nx-(nx-1)/2)*(a+gx),y:((ny-1)/2-Math.floor(j/nx))*(b+gy),giro:tipo});
  }else if(tipo===2){
    const g=c100(P-L-W),t=L+W+g,g3=c100((Q-3*W)/2),g2=c100(Q-2*L);
    for(let j=0;j<5;j++)o.push(j<3?{x:m*(L/2-t/2),y:(1-j)*(W+g3),giro:1}:{x:m*(t/2-W/2),y:(3.5-j)*(L+g2),giro:0});
  }else{
    const t=L+W+Math.max(0,Math.min(20,P-L-W)),a=t/2-L/2,b=t/2-W/2;
    [[-b,a,0],[a,b,1],[b,-a,0],[-a,-b,1]].forEach(([x,y,giro])=>o.push({x:m*x,y,giro}));
  }
  return o;
}
// fila per fila lungo i lato lungo: ogni fila è dritta (0) o girata (1). modo: 0 distribuita, 1 sfalsata, 2 compatta
function file(tipi,P,Q,L,W,pari,modo=0){
  const prof=t=>t?W:L,lar=t=>t?L:W,n=t=>Math.max(1,fl((P+5)/lar(t))),o=[],tot=tipi.reduce((s,t)=>s+prof(t),0);
  const gy=modo===2||tipi.length<2?0:c100((Q-tot)/(tipi.length-1));
  let y=(tot+gy*(tipi.length-1))/2;
  tipi.forEach((t,r)=>{const k=n(t),libero=Math.max(0,P-k*lar(t)),gx=modo||k<2?0:c100(libero/(k-1)),dx=modo===1?((r+pari)%2?1:-1)*Math.min(100,libero)/2:0;
    for(let j=0;j<k;j++)o.push({x:(j-(k-1)/2)*(lar(t)+gx)+dx,y:y-prof(t)/2,giro:t});
    y-=prof(t)+gy});
  return o;
}
// quante file dritte e quante girate stanno nei lato lungo con più colli, almeno una per tipo
function fasce(P,Q,L,W){
  let m=[0,1,1];const nd=Math.max(1,fl((P+5)/W)),ng=Math.max(1,fl((P+5)/L));
  for(let a=1;a*L+W<=(Q+5);a++)for(let b=1;a*L+b*W<=(Q+5);b++)if(a*nd+b*ng>m[0])m=[a*nd+b*ng,a,b];
  return [...Array(m[1]).fill(0),...Array(m[2]).fill(1)];
}
const sporge=(s,P,Q,L,W)=>Math.max(0,...s.map(q=>Math.max(Math.abs(q.x)+(q.giro?L:W)/2-P/2,Math.abs(q.y)+(q.giro?W:L)/2-Q/2)));
function schema(i,epal,L,W){
  if(i===8){ // tra gli altri schemi, quello con più colli che non sporge; se sporgono tutti, quello che sporge meno
    const t=NOMI.slice(0,8).map((_,k)=>schema(k,epal,L,W)),colli=s=>s.strati[0].length+s.strati[1].length,dentro=t.filter(s=>s.sporge<1);
    const s=dentro.length?dentro.reduce((a,b)=>colli(b)>colli(a)?b:a):t.reduce((a,b)=>b.sporge<a.sporge?b:a);
    return {...s,nome:NOMI[8],come:s.nome};
  }
  const {P,Q}=PALLET[epal],f=fasce(P,Q,L,W),dritte=Array(Math.max(1,fl((Q+5)/L))).fill(0),d=strato(0,P,Q,L,W),r=strato(1,P,Q,L,W),meglio=L<=P+5&&r.length>d.length?r:d;
  const [e,o]=[[meglio,meglio],[d,r],[strato(2,P,Q,L,W),strato(2,P,Q,L,W,1)],[strato(3,P,Q,L,W),strato(3,P,Q,L,W,1)],[r,r],[file(f,P,Q,L,W,0),file([...f].reverse(),P,Q,L,W,1)],[file(dritte,P,Q,L,W,0,1),file(dritte,P,Q,L,W,1,1)],[file(dritte,P,Q,L,W,0,2),file(dritte,P,Q,L,W,1,2)]][i];
  return {nome:NOMI[i],strati:[e,o],sporge:Math.max(sporge(e,P,Q,L,W),sporge(o,P,Q,L,W))};
}
g.SCHEMI={NOMI,PALLET,schema};
})(globalThis);
