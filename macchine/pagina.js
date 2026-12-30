import { montaTutte } from '../prova/mf-prova.js'
import { confronta } from '../prova/mf-confronto.js'
document.querySelectorAll('[data-mf-confronto]').forEach(async e => { e.mfConfronto = await confronta(e) }); montaTutte()
// solo nella demo: il pannello porta alla pagina di prova dell'altra macchina invece che alla scheda ufficiale
const PAGINE = {"confezionatrice-verticale-mf-50": "mf50", "confezionatrice-verticale-mf-52": "mf52", "confezionatrice-verticale-mf-52-vacuum": "mf52v", "confezionatrice-verticale-mf-54": "mf54", "confezionatrice-verticale-mf-58": "mf58", "confezionatrice-verticale-mf-60": "mf60", "confezionatrice-verticale-mf-60-vacuum": "mf60v", "ffs-formatrice-tubolare": "tube", "flow-pack": "flow", "insaccatrice-automatica-mf-pouch-1000": "pouch1000", "insaccatrice-automatica-mf-pouch-3000": "pouch3000", "insaccatrice-automatica-mf-pouch-3000-flexi": "flexi", "insaccatrice-sbs-2000-sacchi-doppio-fondo-quadro": "sbs2000", "sbs-1200": "sbs1200", "insaccatrice-semiautomatica": "dr", "insaccatrice-automatica-iaba-600": "iaba600", "insaccatrice-automatica-iaba-800-s": "iaba800", "insaccatrice-automatica-iaba-1000": "iaba1000", "insaccatrice-automatica-iaba-600-d": "iaba600d", "insaccatrice-automatica-universal-1200": "uni1200", "fardellatrice-mf-bundlee-h": "bundleh", "fardellatrice-mf-bundlee-v": "bundlev", "cartonatrice-mf-cube": "cube", "cartonatrice-wrap-around": "wrap", "pallettizzatore-mf-pca-smart": "smart", "pallettizzatore-mf-pca-smart-pro": "smartpro", "pallettizzatore-cartesiano-mf-pca-700-700-twin": "p700", "pallettizzatore-irb-460": "irb", "pallettizzatore-6-colonne-mf-prc-1000": "prc", "pallettizzatore-a-spinta-psm-1500s": "psm", "mf-spw-20": "spw", "avvolgipallet-mf-wrap-35": "wrap35", "avvolgipallet-mf-wrap-60": "wrap60", "insaccatrice-big-bag": "bigbag", "svuota-big-bag": "svuota", "trasporto-tubolare-a-catena": "tubolare", "trasportatori-a-coclea": "coclea", "trasportatore-a-coclea-tubolare": "cocleatubo", "trasportatore-a-coclea-a-cassa-aperta": "cocleacassa", "trasportatore-a-palette": "palette", "trasportatore-a-catena-redler": "redler", "elevatore-a-tazze": "tazze", "elevatore-a-bilancelle": "bilancelle", "vibrovaglio": "vibrovaglio"}
addEventListener('mf-prova', e => { if (e.detail.azione === 'vai') { e.preventDefault(); location.href = `mockup-${PAGINE[e.detail.scheda]}.html` } })

// freccette, puntini e dito cambiano la foto grande: il riquadro 3D se ne accorge e la mostra
document.querySelectorAll('.sfoglia').forEach(s => { const L = JSON.parse(s.dataset.foto), foto = s.parentElement.querySelector('img'), punti = [...s.querySelectorAll(':scope > div button')]; let i = 0, x0 = null
  const vai = (n, verso) => { i = (n + L.length) % L.length; foto.alt = L[i][1]; foto.src = L[i][0]; punti.forEach((p, k) => p.setAttribute('aria-current', k === i)); new Image().src = L[(i + 1) % L.length][0]
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) foto.animate([{ translate: verso * 60 + 'px 0', opacity: .2 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }) }
  s.querySelector('.prima').onclick = () => vai(i - 1, -1); s.querySelector('.dopo').onclick = () => vai(i + 1, 1); punti.forEach((p, k) => p.onclick = () => vai(k, k < i ? -1 : 1))
  const r = s.parentElement, inFoto = () => getComputedStyle(s).display !== 'none'
  r.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' && inFoto() && !e.target.closest('button') ? e.clientX : null }); r.addEventListener('pointerup', e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 40) vai(i + (d < 0 ? 1 : -1), d < 0 ? 1 : -1) })
  // col dito: finché ci sono foto si scorrono quelle; dalla prima all'indietro si torna a Video e 3D, come nelle altre schede
  let t0 = null; r.addEventListener('touchstart', e => { t0 = inFoto() && e.touches.length === 1 ? e.touches[0] : null }, { passive: true, capture: true })
  r.addEventListener('touchend', e => { if (!t0) return; const f = e.changedTouches[0], x = f.clientX - t0.clientX, y = f.clientY - t0.clientY; t0 = null
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y) * 1.5 || (x > 0 && i === 0)) return
    e.preventDefault(); e.stopImmediatePropagation(); vai(i + (x < 0 ? 1 : -1), x < 0 ? 1 : -1) }, { capture: true })
  foto.draggable = false })

// dalla scheda alla linea: chi ne ha già una la ritrova, chi ha provato un prodotto se lo porta dietro
const alla = document.querySelector('[data-linea]'); let toccata = false
if (alla) {
  const k = alla.dataset.linea, scrivi = () => {
    let s = ''; try { s = JSON.parse(sessionStorage.getItem('mf-linea'))?.s || '' } catch {}
    const p = new URLSearchParams(s), st = (p.get('s') || '').split('.'), gia = (p.get('m') || '').split('.').some((m, i) => m === k && st[i] === 'nuova' && (i !== 1 || +p.get('kg') < 5))
    const [t, d] = gia ? ['Torna alla tua linea', 'Questa macchina è già dentro'] : s ? ['Provala nella tua linea', 'Vedi come sta con le altre'] : ['Vedila in una linea', 'Con le macchine prima e dopo']
    alla.querySelector('b').textContent = t; alla.querySelector('i').textContent = d
    const x = !s && toccata && document.querySelector('.mfp-pannello')?.contentWindow?.VETRINA?.scelte?.()
    alla.href = gia ? '../linea/#' + s : '../linea/?' + new URLSearchParams({ m: k, ...x }) }
  addEventListener('pageshow', scrivi); alla.addEventListener('click', scrivi); addEventListener('mf-prova', e => { if (e.detail.azione === 'opzione') toccata = true })
}
