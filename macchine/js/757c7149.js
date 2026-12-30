
// il filtro sta nell'indirizzo: le briciole delle schede e il tasto indietro ritrovano la stessa famiglia
const voci=[...document.querySelectorAll('.filtri a')],carte=[...document.querySelectorAll('.griglia li')]
function filtra(){const f=voci.some(v=>v.hash===location.hash)?location.hash.slice(1):'tutti';voci.forEach(v=>v.hash==='#'+f?v.setAttribute('aria-current','true'):v.removeAttribute('aria-current'));carte.forEach(c=>c.hidden=f!=='tutti'&&c.dataset.f!==f)}
addEventListener('hashchange',filtra);filtra()
