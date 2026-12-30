// il modulo si apre già scritto: tipo dall'indirizzo, come sul sito di oggi; prodotto e linea lasciati dal configuratore
const F = document.getElementById('modulo'), tipo = new URLSearchParams(location.search).get('tipo'); let d = {}
try { d = JSON.parse(sessionStorage.getItem('mf-richiesta')) || {} } catch {}
for (const r of F.elements.tipo) r.checked = r.value === tipo
F.elements.prodotto.value = d.prodotto || ''; F.elements.messaggio.value = d.messaggio || ''
F.onsubmit = e => e.preventDefault()
document.getElementById('copia').onclick = async e => { const b = e.currentTarget, m = F.elements.messaggio; try { await navigator.clipboard.writeText(m.value); b.textContent = 'Copiato' } catch { m.focus(); m.select() } }
