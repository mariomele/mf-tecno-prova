// La linea costruita attorno a una macchina, con il prodotto, il peso e il ritmo provati nella sua scheda.
// Se quella macchina non lavora quel prodotto si torna all'esempio di partenza.
const ATTORNO=(R,k,p,kg,q)=>{
  const T=R.intorno(R.nuovo(),k),f=R.MACCHINE[k].f;if(!Object.hasOwn(R.PRODOTTI,p||''))return T;
  const S=R.copia(T),sacco=S.o.sacco,altre=()=>{for(let i=0;i<2;i++){S.m[f]=k;for(const x of R.fasi(S))if(x!==f)S.m[x]=k==='bundlev'&&x==='riempi'?'mf50':R.consiglia(S,x);R.sistema(S)}};
  R.prodotto(S,p);if(R.pesiOk(p).includes(kg))R.pesa(S,kg);if(k==='bundlev')S.o.sacco=sacco;altre();
  S.q=R.ritmoOk(Math.min(q||T.q,R.corsa(S)));altre();while(R.avvisi(S).length&&S.q>50){S.q=Math.max(50,S.q-50);altre()}
  return S.m[f]===k&&R.fasi(S).includes(f)&&!R.avvisi(S).length?S:T};
if(typeof module!=='undefined')module.exports=ATTORNO;
