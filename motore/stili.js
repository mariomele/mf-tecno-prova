// Gli stili di confezione nei pannelli di «Prova ora»: nomi del sito, immagini (stili/*.webp, rifatte da rifai.py stili) e bottoni.
// Chi fa cosa: pagine «Stili di confezione» e schede macchina di mftecno.com, lette il 30/12/2026. Gli elenchi delle macchine che riempiono stanno in regole.js (COMANDI).
(function(){
const QUI=new URL('.',document.currentScript.src).href,DAL_SITO=['cuscino','soffietti','quadro'];   // per i pallettizzatori il sito dice «sacchi, fardelli e scatole»; i tre tipi di sacco li nomina sulla PRC 1000
const NOMI={cuscino:'Cuscino',soffietti:'Soffietto',quattro:'Quattro saldature',quadro:'Fondo quadro',doppio:'Doppio fondo quadro',doypack:'Doypack',totani:'Totani',
  sacchi:'Sacchi',fardelli:'Fardelli',scatole:'Scatole',americana:'Scatola americana',cassa:'Wrap around',vassoio:'Vassoio',coperchio:'Vassoio con coperchio',plateau:'Plateau'};
const FONDELLO={soffietti:'Soffietto con fondello'},SUOI={mf50:{doypack:'Simil-Doypack'},mf52v:{quadro:'Fondo quadro, sottovuoto'},mf60v:{quadro:'Fondo quadro, sottovuoto',quattro:'Quattro saldature, sottovuoto'},sbs2000:FONDELLO,sbs1200:FONDELLO};
const SOLO={bundleh:['cuscino','soffietti'],bundlev:['quadro']},FOTO={sacchi:'cuscino',fardelli:'fardello',scatole:'americana'};
document.head.insertAdjacentHTML('beforeend','<style>.fila.stili{grid-auto-flow:row;grid-template-columns:repeat(3,minmax(0,1fr))}.fila.stili span{align-content:start;gap:2px;padding:4px 3px 8px;font-size:13px;overflow-wrap:break-word}.fila.stili img{display:block;width:64px;height:64px;object-fit:contain}</style>');
const bottoni=(nome,lista,scelto,k)=>lista.map(v=>`<label><input type="radio" name="${nome}" value="${v}"${v===scelto?' checked':''}><span><img src="${QUI}stili/${FOTO[v]||v}.webp" alt="" width="64" height="64">${SUOI[k]?.[v]||NOMI[v]}</span></label>`).join('');
const fila=(titolo,...a)=>`<fieldset><legend>${titolo}</legend><div class="fila stili">${bottoni(...a)}</div></fieldset>`;
window.STILI={SOLO,DAL_SITO,COLLI:['sacchi','fardelli','scatole'],PICCOLI:['crocchette','riso','zucchero','farina'],bottoni,fila}})();
