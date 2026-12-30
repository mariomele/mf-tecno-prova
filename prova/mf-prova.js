// Riquadro 3D · Video · Foto con «Prova ora» e AR. Si aggancia alla foto principale di una scheda e la tiene come vista «Foto».
//   <div class="pd-hero-card" data-mf-prova="pallettizzatore-mf-pca-smart"><img …></div>
//   import { monta } from '/prova/mf-prova.js';  const m = await monta(elemento);  …  m?.smonta()
// Se la macchina è spenta, manca o qualcosa non si carica, la pagina resta com'è, con la sua foto.
import { apriAR } from './ar.js'
const QUI = new URL('.', import.meta.url), file = p => new URL(p, QUI).href
let dati; const leggi = () => dati ||= fetch(file('macchine.json')).then(r => { if (!r.ok) throw Error(r.status); return r.json() })
const TUTTE = new Set   // riquadri montati: «Prova ora» ne tiene aperto uno alla volta

export async function monta(el, scelte = {}) {
  const chi = scelte.macchina || el.dataset.mfProva; let M
  try { M = (await leggi())[chi] } catch { return null }
  let foto = el.querySelector('img'); if (!M?.attiva || !foto || !el.isConnected || el.classList.contains('mfp')) return null
  if (!document.querySelector('link[data-mfp]')) await new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = file('mf-prova.css'); l.dataset.mfp = ''; l.onload = l.onerror = ok; document.head.append(l) })
  if (!el.isConnected || el.classList.contains('mfp')) return null

  const fisso = 'mfFisso' in el.dataset, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = new AbortController, { signal } = fine
  const griglia = el.closest('.pd-hero-grid,[data-mf-griglia]') || el.parentElement
  const pezzi = document.createElement('div'); pezzi.className = 'mfp-pezzi'
  pezzi.innerHTML = `<img class="mfp-vista" data-v="3d" alt="">
<div class="mfp-vista mfp-film" data-v="video"><button type="button" class="mfp-guarda"><img alt=""><svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="38" fill="#fff"/><path d="M30 23v30l24-15z" fill="currentColor"/></svg></button></div>
<iframe class="mfp-pannello" tabindex="-1" aria-hidden="true"></iframe>
<div class="mfp-scelta" role="group" aria-label="Cosa mostrare"><button type="button" data-a="3d"><img alt="">3D</button><button type="button" data-a="video"><img alt="">Video</button><button type="button" data-a="foto"><img alt="">Foto</button></div>
<button type="button" class="mfp-prova">Prova ora</button>
<button type="button" class="mfp-ar" aria-label="AR: prova nel tuo capannone"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M11 5.5l5 2.8v5.4l-5 2.8-5-2.8V8.3zM6 8.3l5 2.8 5-2.8M11 11.1v5.4M1.5 5.5v-4h4M20.5 5.5v-4h-4M1.5 16.5v4h4M20.5 16.5v4h-4"/></svg><span class="mfp-corto">AR</span><span class="mfp-lungo">Prova nel tuo capannone</span></button>
<button type="button" class="mfp-pausa" hidden></button>
<button type="button" class="mfp-chiudi" aria-label="Chiudi la prova" title="Chiudi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`
  const $ = s => pezzi.querySelector(s), dalvivo = $('.mfp-pannello'), filmato = $('.mfp-film'), guarda = $('.mfp-guarda'), prova = $('.mfp-prova'), pausa = $('.mfp-pausa'), chiudi = $('.mfp-chiudi')
  $('[data-v="3d"]').src = $('[data-a="3d"] img').src = file(M.fermo); $('[data-v="3d"]').alt = `Modello 3D ${M.nome} al lavoro`
  if (M.video) guarda.querySelector('img').src = $('[data-a=video] img').src = file(M.video.fermo); else { $('[data-a=video]').remove(); filmato.remove() } guarda.setAttribute('aria-label', `Guarda il video ${M.nome}`)
  $('[data-a=foto] img').src = foto.currentSrc || foto.src; dalvivo.title = `${M.nome} in 3D da girare e regolare`
  foto.classList.add('mfp-vista', 'mfp-foto'); foto.dataset.v = 'foto'; el.append(pezzi); el.classList.add('mfp')

  let viste = [foto, ...pezzi.querySelectorAll('.mfp-vista')], tasti = [...pezzi.querySelectorAll('[data-a]')]
  const giro = { '3d': [M.video ? 'video' : 'foto', 4000], video: ['foto', 2000], foto: ['3d', 2000] }   // finché nessuno tocca si passa da una vista all'altra
  let ora = '3d', timer = 0, toccato = calmo || fisso, pronta = false, visibile = true, fermo3d = calmo, opzione = false, dopoPagina = false
  const conta = (azione, altro) => el.dispatchEvent(new CustomEvent('mf-prova', { bubbles: true, cancelable: true, detail: { azione, macchina: chi, ...altro } }))   // per le statistiche
  // 3D e video si comportano nello stesso modo: partono, si fermano, dicono se sono fermi
  const tre = { get paused() { return fermo3d }, play() { fermo3d = false; vivo(); icona() }, pause() { fermo3d = true; vivo(); icona() } }
  const tubo = !M.video ? { partito: false, paused: true, play() {}, pause() {} } : M.video.file ? daFile() : daYouTube()
  const film = () => ora === '3d' ? pronta ? tre : null : ora === 'video' ? tubo : null
  function icona() {
    const v = film(), fermo = !timer && (!v || v.paused); pausa.hidden = !v && !timer
    pausa.setAttribute('aria-label', fermo ? 'Avvia il movimento' : 'Ferma il movimento')
    pausa.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="${fermo ? 'M5 2.5v13l10-6.5z' : 'M4 3h3.5v12H4zM10.5 3H14v12h-3.5z'}"/></svg>` }
  function mostra(q, parti = true) {
    ora = q; viste.forEach(v => v.classList.toggle('mfp-attiva', v.dataset.v === q))
    q === 'video' && parti ? tubo.play() : tubo.pause()
    tasti.forEach(t => t.setAttribute('aria-pressed', t.dataset.a === q)); if (q === '3d') fermo3d = !parti; vivo(); icona() }
  function avanti() { timer = setTimeout(() => { mostra(giro[ora][0]); avanti() }, ora === 'video' && !tubo.partito ? 6000 : giro[ora][1]) }   // il primo avvio del video può metterci qualche secondo
  function basta() { toccato = true; clearTimeout(timer); timer = 0 }
  function via() { if (!toccato && !timer && !signal.aborted) { avanti(); icona() } }   // il giro parte quando il 3D è pronto, o comunque dopo 6 secondi
  function partito() { guarda.classList.add('mfp-via'); if (ora !== 'video') tubo.pause(); else if (!tubo.partito && timer) { clearTimeout(timer); tubo.partito = true; avanti() } tubo.partito = true }   // i 2 secondi contano da quando si muove davvero

  function daFile() {
    const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', src: file(M.video.file) }); filmato.prepend(v)
    v.onplaying = () => { partito(); icona() }; v.onpause = icona
    return { partito: false, get paused() { return v.paused }, play() { v.play().catch(() => {}) }, pause() { v.pause() } } }
  function daYouTube() {   // si carica la prima volta che si mostra e parte da solo, senza audio (con l'audio i browser lo bloccano)
    let quadro, fermo = true, sente = false; const id = M.video.youtube, scrivi = o => quadro.contentWindow?.postMessage(JSON.stringify(o), '*'), ordina = func => scrivi({ event: 'command', func, args: [] })
    addEventListener('message', e => {
      if (!quadro || e.source !== quadro.contentWindow) return; let s; try { s = JSON.parse(e.data) } catch { return }
      sente = true; s = s.info?.playerState; if (s === undefined) return
      fermo = s !== 1 && s !== 3; if (s === 1) partito(); icona() }, { signal })
    return { partito: false, get paused() { return fermo }, pause() { if (quadro) ordina('pauseVideo') }, play() {
      if (quadro) return ordina('playVideo')
      quadro = document.createElement('iframe'); quadro.title = `Video ${M.nome}`; quadro.allow = 'autoplay'; quadro.tabIndex = -1; quadro.referrerPolicy = 'strict-origin-when-cross-origin'
      quadro.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${id}&rel=0&enablejsapi=1&controls=0&origin=${encodeURIComponent(location.origin)}`
      filmato.prepend(quadro); const chiama = setInterval(() => sente || signal.aborted ? clearInterval(chiama) : scrivi({ event: 'listening', id: 1, channel: 'widget' }), 250) } } }

  // il 3D si carica dopo la pagina e solo quando il riquadro si vede, così non la rallenta; chi chiede meno movimento lo carica solo aprendo
  const quieto = f => (window.requestIdleCallback || setTimeout)(f)
  function carica() { if (!dalvivo.src) dalvivo.src = file(M.pannello) }
  const aperta = () => el.classList.contains('mfp-aperta')
  function vivo() {
    const ap = aperta(), si = pronta && (ap || ora === '3d'); dalvivo.classList.toggle('mfp-pronta', si); dalvivo.tabIndex = ap && si ? 0 : -1; dalvivo.setAttribute('aria-hidden', !ap)
    const V = pronta && dalvivo.contentWindow?.VETRINA; if (V) { V.apri(ap); V.inVista = si && visibile && (ap || !fermo3d) } }   // fuori schermo non disegna e non consuma
  function vesti() {   // il pannello usa il carattere della pagina, senza chiamare servizi esterni
    const d = dalvivo.contentDocument; let css = ''
    for (const s of document.styleSheets) try { for (const r of s.cssRules) if (r instanceof CSSFontFaceRule && /satoshi/i.test(r.cssText)) css += r.cssText.replace(/url\("?([^")]+)"?\)/g, (_, u) => `url("${new URL(u, s.href || location.href)}")`) } catch { if (/satoshi/i.test(s.href)) d.head.append(Object.assign(d.createElement('link'), { rel: 'stylesheet', href: s.href })) }
    if (css) d.head.append(Object.assign(d.createElement('style'), { textContent: css }))
    d.addEventListener('click', e => {
      const a = e.target.closest?.('[data-scheda]'); if (a) { e.preventDefault(); if (conta('vai', { scheda: a.dataset.scheda })) location.href = new URL(`../${a.dataset.scheda}/`, location.href); return }
      if (!opzione && e.target.closest?.('button,label,input,select')) { opzione = true; conta('opzione') } }) }
  const vista = new IntersectionObserver(e => { visibile = e.at(-1).isIntersecting; if (visibile && dopoPagina) quieto(carica); vivo() }); vista.observe(el)
  addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== dalvivo.contentWindow) return
    if (e.data === 'pronta') { pronta = true; vesti(); vivo(); icona(); via() } if (e.data === 'errore') via(); if (e.data === 'chiudi') chiudi.click() }, { signal })

  function testata() {   // se il sito ha una testata che resta fissa in alto, il riquadro aperto le sta sotto
    return Math.max(0, ...[...document.querySelectorAll('header,nav,[class*=fixed],[class*=sticky]')].map(e => {
      const r = e.getBoundingClientRect(); return /fixed|sticky/.test(getComputedStyle(e).position) && r.top < 5 && r.width > innerWidth * .8 && r.height < innerHeight / 3 ? r.bottom : 0 })) }
  function centra() { if (!aperta()) return; const h = testata(); el.style.setProperty('--mfp-testata', h + 'px'); const r = el.getBoundingClientRect(); scrollBy({ top: r.top - h - Math.max(12, (innerHeight - h - r.height) / 2), behavior: 'instant' }) }
  function cambia(si) {
    const fai = () => { el.classList.toggle('mfp-aperta', si); griglia.classList.toggle('mfp-larga', si); vivo(); if (si) { centra(); setTimeout(centra, 500) } else el.scrollIntoView({ block: 'nearest', behavior: 'instant' }); (si ? chiudi : prova).focus({ preventScroll: true }) }
    if (!document.startViewTransition || calmo) return fai()
    el.style.viewTransitionName = 'mfp-scheda'; const libera = () => { el.style.viewTransitionName = '' }; const t = document.startViewTransition(fai); t.ready.catch(() => {}); t.finished.then(libera, libera) }
  function apri() { if (aperta()) return; TUTTE.forEach(m => m.chiudi()); basta(); mostra('3d'); carica(); cambia(true); conta('apri') }
  function richiudi() { if (!aperta()) return; cambia(false); mostra('3d', !calmo) }
  prova.onpointerenter = prova.onfocus = carica; prova.onclick = apri; $('[data-v="3d"]').onclick = apri; chiudi.onclick = richiudi
  tasti.forEach(t => t.onclick = () => { basta(); mostra(t.dataset.a) })
  pausa.onclick = () => { const v = film(), auto = timer; basta(); if (v) auto || !v.paused ? v.pause() : v.play(); icona() }
  guarda.onclick = () => { basta(); tubo.play(); icona() }
  filmato.onclick = e => { if (!guarda.contains(e.target)) pausa.click() }   // un tocco sul video lo ferma o lo riavvia
  if (!M.ar) $('.mfp-ar').remove(); else $('.mfp-ar').onclick = () => { basta(); icona(); conta('ar'); apriAR(file('ar/' + M.ar), M.nome, M.spazio) }
  addEventListener('keydown', e => e.key === 'Escape' && richiudi(), { signal })
  // col dito si scorre fra 3D, Video e Foto; in verticale la pagina scorre come sempre
  let dito
  el.addEventListener('touchstart', e => { dito = aperta() || e.touches.length > 1 ? null : e.touches[0] }, { passive: true, signal })
  el.addEventListener('touchcancel', () => { dito = null }, { signal })
  el.addEventListener('touchend', e => {
    if (!dito) return; const f = e.changedTouches[0], x = f.clientX - dito.clientX, y = f.clientY - dito.clientY; dito = null
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y) * 1.5) return
    e.preventDefault(); const ordine = tasti.map(b => b.dataset.a), verso = x < 0 ? 1 : -1; basta(); mostra(ordine[(ordine.indexOf(ora) + verso + 3) % 3])
    if (!calmo) [...viste.filter(v => v.classList.contains('mfp-attiva')), dalvivo].forEach(v => v.animate([{ transform: `translateX(${verso * 70}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' })) }, { signal })

  // le miniature del sito cambiano la foto principale: quando succede la si mostra
  const cambioFoto = new MutationObserver(e => {
    if (e.every(x => pezzi.contains(x.target))) return
    const nuova = [...el.querySelectorAll('img')].find(i => !pezzi.contains(i)); if (!nuova) return
    if (nuova !== foto) { viste = viste.map(v => v === foto ? nuova : v); foto = nuova; foto.dataset.v = 'foto' }
    foto.classList.add('mfp-vista', 'mfp-foto'); $('[data-a=foto] img').src = foto.src; if (!aperta()) { basta(); mostra('foto') } })
  cambioFoto.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
  // se il sito riscrive le classi del riquadro (per esempio cambiando miniatura) le nostre tornano al loro posto
  const cambioClasse = new MutationObserver(() => { if (!el.classList.contains('mfp')) { el.classList.add('mfp', ...(griglia.classList.contains('mfp-larga') ? ['mfp-aperta'] : [])); vivo() } })
  cambioClasse.observe(el, { attributes: true, attributeFilter: ['class'] })
  const m = { el, apri, chiudi: richiudi, mostra(q) { basta(); mostra(q) }, get stato() { return { ora, pronta, giro: !!timer, aperta: aperta(), video: tubo.partito && !tubo.paused } },
    smonta() { fine.abort(); clearTimeout(timer); vista.disconnect(); cambioFoto.disconnect(); cambioClasse.disconnect(); pezzi.remove(); TUTTE.delete(m); delete el.mfProva; foto.classList.remove('mfp-vista', 'mfp-foto', 'mfp-attiva'); el.classList.remove('mfp', 'mfp-aperta'); griglia.classList.remove('mfp-larga') } }
  TUTTE.add(m); el.mfProva = m; mostra('3d', !calmo)
  if (!calmo) { const dopo = () => { if (signal.aborted) return; dopoPagina = true; if (visibile) quieto(carica); setTimeout(via, 6000) }; document.readyState === 'complete' ? dopo() : addEventListener('load', dopo, { signal }) }
  return m
}
export const montaTutte = (dove = document) => Promise.all([...dove.querySelectorAll('[data-mf-prova]')].map(e => monta(e)))
