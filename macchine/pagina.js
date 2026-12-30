import { montaTutte } from '../prova/mf-prova.js'
import { confronta } from '../prova/mf-confronto.js'
document.querySelectorAll('[data-mf-confronto]').forEach(async e => { e.mfConfronto = await confronta(e) }); montaTutte()
// solo nella demo: il pannello porta alla pagina di prova dell'altra macchina invece che alla scheda ufficiale
const PAGINE = {"confezionatrice-verticale-mf-50": "mf50", "confezionatrice-verticale-mf-52": "mf52", "confezionatrice-verticale-mf-52-vacuum": "mf52v", "confezionatrice-verticale-mf-54": "mf54", "confezionatrice-verticale-mf-58": "mf58", "confezionatrice-verticale-mf-60": "mf60", "confezionatrice-verticale-mf-60-vacuum": "mf60v", "ffs-formatrice-tubolare": "tube", "flow-pack": "flow", "insaccatrice-automatica-mf-pouch-1000": "pouch1000", "insaccatrice-automatica-mf-pouch-3000": "pouch3000", "insaccatrice-automatica-mf-pouch-3000-flexi": "flexi", "insaccatrice-sbs-2000-sacchi-doppio-fondo-quadro": "sbs2000", "sbs-1200": "sbs1200", "insaccatrice-semiautomatica": "dr", "insaccatrice-automatica-iaba-600": "iaba600", "insaccatrice-automatica-iaba-800-s": "iaba800", "insaccatrice-automatica-iaba-1000": "iaba1000", "insaccatrice-automatica-iaba-600-d": "iaba600d", "insaccatrice-automatica-universal-1200": "uni1200", "fardellatrice-mf-bundlee-h": "bundleh", "fardellatrice-mf-bundlee-v": "bundlev", "cartonatrice-mf-cube": "cube", "cartonatrice-wrap-around": "wrap", "pallettizzatore-mf-pca-smart": "smart", "pallettizzatore-mf-pca-smart-pro": "smartpro", "pallettizzatore-cartesiano-mf-pca-700-700-twin": "p700", "pallettizzatore-irb-460": "irb", "pallettizzatore-6-colonne-mf-prc-1000": "prc", "pallettizzatore-a-spinta-psm-1500s": "psm", "mf-spw-20": "spw", "avvolgipallet-mf-wrap-35": "wrap35", "avvolgipallet-mf-wrap-60": "wrap60"}
addEventListener('mf-prova', e => { if (e.detail.azione === 'vai') { e.preventDefault(); location.href = `mockup-${PAGINE[e.detail.scheda]}.html` } })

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
