// Confronto fra modelli: due macchine sullo stesso palco, nella stessa scala, che fanno lo stesso lavoro.
//   <section data-mf-confronto="pallettizzatori"> titolo, elenco delle macchine, tabella </section>
//   import { confronta } from '/prova/mf-confronto.js';  const c = await confronta(elemento);  …  c?.smonta()
// I dati stanno in confronti.json. Se qualcosa non si carica resta la pagina di base, con elenco e tabella.
const QUI = new URL('.', import.meta.url), file = p => new URL(p, QUI).href
let dati; const leggi = () => dati ||= fetch(file('confronti.json')).then(r => { if (!r.ok) throw Error(r.status); return r.json() })
const num = n => n.toLocaleString('it', { useGrouping: 'always', maximumFractionDigits: 1 }), ORE = 8, INIZIO = 8, DURATA = 12000
const ora = h => { const m = Math.round((INIZIO + h) * 60); return `${m / 60 | 0}:${String(m % 60).padStart(2, '0')}` }
const tempo = h => { const m = Math.round(h * 60); return [m >= 60 && `${m / 60 | 0} ${m < 120 ? 'ora' : 'ore'}`, m % 60 && `${m % 60} minuti`].filter(Boolean).join(' e ') || 'meno di un minuto' }
const peso = kg => kg < 1 ? kg * 1000 + ' g' : num(kg) + ' kg'
const el = (tag, classe = '', testo = '') => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo) e.textContent = testo; return e }

export async function confronta(qui) {
  const quale = qui.dataset.mfConfronto; let D, F
  try { D = await leggi(); F = D.famiglie[quale] } catch { return null }
  if (!F || !qui.isConnected || qui.querySelector('.mfc-vivo')) return null
  const M = F.macchine.filter(m => qui.querySelector(`[data-mf-macchina="${m.slug}"]`)); if (M.length < 2) return null
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, stretto = matchMedia('(max-width:860px)'), fine = new AbortController, { signal } = fine
  const trova = s => M.findIndex(m => m.slug === s), duo = [Math.max(0, trova(F.partenza[0])), 1]; duo[1] = trova(F.partenza[1]); if (duo[1] < 0 || duo[1] === duo[0]) duo[1] = duo[0] ? 0 : 1
  const via = (m, n) => qui.querySelectorAll(`[data-mf-macchina="${m.slug}"] .mfc-vie a`)[n]?.href
  const L = { prod: F.prodotti[0], kg: F.pesi[F.pesi.length > 3 ? 2 : F.pesi.length - 1] || 0, fa: F.risposte?.[0], ora: F.cursore[3] }   // il lavoro di chi guarda
  { const adatte = p => M.filter(m => !m.prodotti || m.prodotti.includes(p)).length; L.prod = F.prodotti.reduce((a, b) => adatte(b) > adatte(a) ? b : a) }
  if (F.pesi.length) L.kg = F.pesi.reduce((a, b) => { const q = kg => duo.filter(i => sta(M[i], kg)).length; return q(b) > q(a) || q(b) === q(a) && Math.abs(b - 25) < Math.abs(a - 25) ? b : a })
  function sta(m, kg) { return !m.kg || !kg || kg >= m.kg[0] && kg <= m.kg[1] }
  // perché una macchina non va bene per questo lavoro, in parole semplici
  function limite(m) {
    if (F.risposte && !m.fa.includes(L.fa) && L.fa !== 'Va bene tutto') return `Non adatta: ${L.fa.toLowerCase()}`
    if (m.prodotti && !m.prodotti.includes(L.prod)) return `Non indicata per ${D.prodotti[L.prod].toLowerCase()}`
    if (F.pesi.length && !sta(m, L.kg)) return L.kg > m.kg[1] ? `Arriva a ${peso(m.kg[1])}` : `Parte da ${peso(m.kg[0])}`
    return '' }
  const basta = m => !limite(m) && m.vel >= L.ora
  const giusta = () => M.find(basta)   // in confronti.json vanno dalla più piccola alla più grande

  // ---------- struttura ----------
  const V = el('div', 'mfc-vivo'), vista = 'mfc-' + quale
  const chip = (nome, titolo, voci, ora) => `<fieldset><legend>${titolo}</legend><div class="mfc-chip">${voci.map(([v, t]) => `<label><input type="radio" name="${vista}-${nome}" value="${v}"${String(v) === String(ora) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`
  const attrezzo = (a, t, d, si) => `<button type="button" data-t="${a}" aria-pressed="${!!si}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg><span>${t}</span></button>`
  V.innerHTML = `<div class="mfc-scegli${M.length > 2 ? '' : ' mfc-solo2'}" role="group" aria-label="Scegli le due macchine da confrontare">${M.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="false"><img src="${file(m.img)}" alt="" width="64" height="64"><span><b>${m.nome}</b><small></small></span></button>`).join('')}</div>
<div class="mfc-palco" data-modo="lati">
<div class="mfc-posto" data-n="0"></div><div class="mfc-posto" data-n="1"></div>
<div class="mfc-mano"></div>
<div class="mfc-tenda" role="slider" tabindex="0" aria-label="Sposta la linea fra le due macchine" aria-valuemin="0" aria-valuemax="100"><i><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></i></div>
<div class="mfc-nomi"><p data-n="0"></p><p data-n="1"></p></div>
<div class="mfc-attrezzi" role="group" aria-label="Come guardarle">${attrezzo('sopra', 'Una sull’altra', 'M12 3v18M4 6h5v12H4zM20 6h-5v12h5z')}${attrezzo('alto', 'Dall’alto', 'M4 4h16v16H4zM4 12h16M12 4v16')}${attrezzo('quote', 'Misure', 'M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v3')}</div>
</div>
<div class="mfc-plancia"><div class="mfc-lavoro"><h2>Il tuo lavoro</h2>
${F.prodotti.length > 1 && M.some(m => m.prodotti) ? chip('prod', 'Prodotto', F.prodotti.map(p => [p, D.prodotti[p]]), L.prod) : ''}${F.pesi.length ? chip('kg', 'Peso', F.pesi.map(p => [p, peso(p)]), L.kg) : ''}${F.risposte ? chip('fa', F.domanda, F.risposte.map(r => [r, r]), L.fa) : ''}
<div class="mfc-quanti"><label for="${vista}-ora">Quanti all’ora?</label><output for="${vista}-ora"></output><input type="range" id="${vista}-ora" min="${F.cursore[0]}" max="${F.cursore[1]}" step="${F.cursore[2]}" value="${L.ora}"></div></div>
<div class="mfc-giornata"><div class="mfc-testa"><h2>Una giornata di lavoro</h2><p class="mfc-ora" aria-hidden="true"></p></div>
<p class="mfc-compito"></p>
<div class="mfc-corse">${[0, 1].map(n => `<div class="mfc-corsa" data-n="${n}"><p><b></b><span></span></p><div class="mfc-pista"><i></i></div></div>`).join('')}</div>
<button type="button" class="mfc-via"></button><p class="mfc-esito" role="status"></p></div></div>
<div class="mfc-diverse"><h2>Cosa cambia fra le due</h2><div class="mfc-barre"></div><div class="mfc-formati"></div><div class="mfc-perche">${[0, 1].map(n => `<div data-n="${n}"><h3></h3><p></p><ul></ul><div class="mfc-azioni"><a class="mfc-pieno">Contattaci</a><a>Vedi la scheda</a></div></div>`).join('')}</div></div>`
  const $ = s => V.querySelector(s), $$ = s => [...V.querySelectorAll(s)], palco = $('.mfc-palco'), posti = $$('.mfc-posto'), tenda = $('.mfc-tenda'), avvio = $('.mfc-via')
  qui.querySelector('.mfc-elenco').before(V); qui.classList.add('mfc-acceso')

  // ---------- le due scene 3D ----------
  const scena = [null, null], C = { az: .5, el: .2, tocco: calmo }; let sopra = false, alto = false, quote = false, visibile = false, taglio = 50, giro = 0
  function metti(n) {
    const m = M[duo[n]], p = posti[n]; scena[n] = null; p.replaceChildren(); p.classList.remove('mfc-pronto')
    const foto = el('img'), f = el('iframe'); foto.src = file(m.img); foto.alt = `${m.nome} al lavoro, modello 3D`; f.title = `${m.nome} in 3D`; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); p.append(foto, f)
    if (visibile) f.src = file('pannello/prova.html?m=' + m.m) }
  const finestra = n => posti[n].querySelector('iframe')?.contentWindow
  addEventListener('message', e => {
    if (e.origin !== location.origin || e.data !== 'pronta') return
    const n = [0, 1].find(n => finestra(n) === e.source); if (n === undefined) return
    scena[n] = e.source.VETRINA; scena[n].apri(false); lavora(n); marcia(); scena[n].quote(quote); scena[n].persona(true); requestAnimationFrame(() => requestAnimationFrame(() => posti[n].classList.add('mfc-pronto'))) }, { signal })
  function lavora(n) { scena[n]?.lavora({ prod: L.prod, kg: L.kg }) }
  function marcia() {   // le macchine vere vanno al ritmo chiesto; durante la giornata al loro massimo, accelerate
    [0, 1].forEach(n => { const s = scena[n], m = M[duo[n]]; if (!s) return
      const ferma = !!limite(m) || calmo || corsa && corsa.finita[n]
      s.marcia(!ferma, corsa ? m.vel : Math.min(m.vel, L.ora), corsa ? Math.max(2, Math.min(20, 4000 / m.vel)) : 1); s.inVista = visibile }) }
  function camera() {   // stessa distanza e stessa altezza per tutte e due: così le grandezze si confrontano davvero
    const p = scena.filter(Boolean).map(s => s.partenza).filter(x => x.d); if (!p.length) return
    const d = Math.max(...p.map(x => x.d)) * (quote ? 1.1 : sopra ? 1.02 : .88), y = Math.max(...p.map(x => x.y)) * (sopra ? .84 : 1); if (!C.tocco) C.az = .5 + .42 * Math.sin(giro / 9000)
    scena.forEach(s => s?.vista(alto ? { az: 0, el: 1.5, d: d * 1.05, y: 0 } : { az: C.az, el: C.el, d, y })) }
  const guarda = new IntersectionObserver(e => { visibile = e.at(-1).isIntersecting; if (visibile) posti.forEach((p, n) => { const f = p.querySelector('iframe'); if (f && !f.src) f.src = file('pannello/prova.html?m=' + M[duo[n]].m) }); marcia(); if (visibile && !quadro) batti() }, { rootMargin: '100px' })
  let quadro = 0, prima = 0
  function batti(t) { if (quadro && t === undefined) return; quadro = 0; if (signal.aborted || !visibile && !corsa) return; if (t) { giro += Math.min(60, t - prima); prima = t } camera(); if (corsa) avanza(t); quadro = requestAnimationFrame(batti) }

  // si trascina il palco: girano insieme
  const mano = $('.mfc-mano'); let presa = null
  mano.onpointerdown = e => { presa = e; mano.setPointerCapture(e.pointerId) }
  mano.onpointermove = e => { if (!presa) return; C.tocco = true; if (alto) attrezzi.alto(); C.az -= (e.clientX - presa.clientX) * .007; if (e.pointerType === 'mouse') C.el = Math.max(.03, Math.min(1.4, C.el + (e.clientY - presa.clientY) * .005)); presa = e }
  mano.onpointerup = mano.onpointercancel = () => { presa = null }
  // la tenda: a sinistra una macchina, a destra l’altra
  function taglia(v) { taglio = Math.max(4, Math.min(96, v)); palco.style.setProperty('--mfc-taglio', taglio + '%'); tenda.setAttribute('aria-valuenow', Math.round(taglio)); tenda.setAttribute('aria-valuetext', `${Math.round(taglio)}% ${M[duo[0]].nome}`) }
  tenda.onpointerdown = e => { tenda.setPointerCapture(e.pointerId); e.preventDefault(); tenda.focus({ preventScroll: true }) }
  tenda.onpointermove = e => { if (!tenda.hasPointerCapture(e.pointerId)) return; const r = palco.getBoundingClientRect(); taglia((e.clientX - r.left) / r.width * 100) }
  tenda.onkeydown = e => { const d = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key]; if (d) { e.preventDefault(); taglia(taglio + d) } }
  const premi = (t, si) => $(`[data-t=${t}]`).setAttribute('aria-pressed', si)
  const attrezzi = {
    sopra() { sopra = !sopra; premi('sopra', sopra); palco.dataset.modo = sopra ? 'sopra' : 'lati'; if (sopra) taglia(50) },
    alto() { alto = !alto; premi('alto', alto) },
    quote() { quote = !quote; premi('quote', quote); scena.forEach(s => s?.quote(quote)) } }
  $$('[data-t]').forEach(b => { b.onclick = () => attrezzi[b.dataset.t]() })

  // ---------- la giornata: stesso lavoro, si vede chi finisce prima ----------
  let corsa = null
  const lavoro = () => L.ora * ORE, fatti = (n, h) => limite(M[duo[n]]) ? 0 : Math.min(lavoro(), M[duo[n]].vel * h)
  function scrivi(h) {
    const tot = lavoro(); $('.mfc-ora').textContent = h === null ? '' : 'Ore ' + ora(h)
    $$('.mfc-corsa').forEach((c, n) => {
      const m = M[duo[n]], no = limite(m), f = h === null ? 0 : fatti(n, h), t = tot / m.vel, finita = h !== null && !no && t <= h + 1e-6
      c.classList.toggle('mfc-no', !!no); c.classList.toggle('mfc-finita', finita); c.querySelector('b').textContent = m.nome
      c.querySelector('span').textContent = no || (finita ? `Finito alle ${ora(t)}` : h === null ? `Fino a ${num(m.vel)} all’ora` : num(Math.floor(f)))
      c.querySelector('i').style.transform = `scaleX(${f / tot})`
      const s = $(`.mfc-nomi [data-n="${n}"] em`); s.hidden = !!no || h === null; s.textContent = finita ? `Finito alle ${ora(t)}` : num(Math.floor(f)); s.classList.toggle('mfc-fine', finita) }) }
  function avanza(t) {
    corsa.da ??= t; const h = Math.min(ORE, (t - corsa.da) / DURATA * ORE); scrivi(h)
    const f = [0, 1].map(n => !!limite(M[duo[n]]) || lavoro() / M[duo[n]].vel <= h); if (f.join() !== corsa.finita.join()) { corsa.finita = f; marcia() }
    if (h >= ORE || f.every(Boolean)) chiudi() }
  function chiudi() {
    corsa = null; marcia(); const [a, b] = duo.map(i => M[i]), ok = [a, b].filter(m => !limite(m)), t = m => lavoro() / m.vel; scrivi(Math.min(ORE, Math.max(0, ...ok.map(t)))); tasto()
    const e = $('.mfc-esito'), q = f => f <= ORE
    if (!ok.length) e.textContent = 'Nessuna delle due va bene per questo lavoro. Cambia macchina o lavoro.'
    else if (ok.length === 1) e.textContent = `Solo ${ok[0].nome} può fare questo lavoro${q(t(ok[0])) ? `: finisce alle ${ora(t(ok[0]))}.` : `, ma in ${ORE} ore arriva a ${num(ok[0].vel * ORE)} ${F.cosa}.`}`
    else if (a.vel === b.vel) e.textContent = q(t(a)) ? 'Finiscono insieme: qui la velocità è la stessa. Guarda sotto che cosa le distingue.' : 'Hanno la stessa velocità, e per questo lavoro non basta un turno.'
    else { const [v, l] = a.vel > b.vel ? [a, b] : [b, a]
      e.textContent = q(t(l)) ? `${v.nome} finisce ${tempo(t(l) - t(v))} prima. Bastano tutte e due.` : q(t(v)) ? `${v.nome} finisce alle ${ora(t(v))}. Con ${l.nome} restano indietro ${num(lavoro() - l.vel * ORE)} ${F.cosa}.` : `Non basta nessuna delle due: ${v.nome} arriva a ${num(v.vel * ORE)} ${F.cosa} in ${ORE} ore.` } }
  function tasto() { avvio.textContent = corsa ? 'Ferma' : 'Fai partire la giornata' }
  function azzera() { corsa = null; $('.mfc-esito').textContent = ''; scrivi(null); tasto(); marcia() }
  avvio.onclick = () => {
    if (corsa) return azzera(); if (duo.every(i => limite(M[i])) || calmo) return chiudi()
    qui.dispatchEvent(new CustomEvent('mf-prova', { bubbles: true, detail: { azione: 'giornata', macchina: duo.map(i => M[i].slug).join(' / ') } }))
    corsa = { finita: [false, false] }; $('.mfc-esito').textContent = ''; tasto(); marcia(); palco.scrollIntoView({ block: stretto.matches ? 'center' : 'start', behavior: 'smooth' }); batti() }

  // ---------- differenze ----------
  function barre() {
    const [a, b] = duo.map(i => M[i]), righe = [['Velocità massima', m => m.vel, v => `${num(v)} ${F.cosa} all’ora`], ['Peso massimo', m => m.kg?.[1], peso], ['Volume del sacco', m => m.litri, v => num(v) + ' litri'], ['Potenza installata', m => m.kw, v => num(v) + ' kW']].map(([t, f, s]) => [t, f(a), f(b), s]).filter(r => r[1] && r[2]), uguali = righe.filter(r => r[1] === r[2])
    $('.mfc-barre').replaceChildren(...righe.filter(r => r[1] !== r[2]).map(([t, x, y, s]) => { const r = el('div', 'mfc-barra'), top = Math.max(x, y); r.append(el('h3', '', t), ...[[x, a], [y, b]].map(([v, m], n) => { const l = el('p'), i = el('i'); l.dataset.n = n; i.style.setProperty('--v', v / top); l.append(el('span', 'mfc-chi', m.nome + ': '), el('b', '', s(v)), i); return l })); return r }),
      ...(uguali.length ? [el('p', 'mfc-uguali', 'Uguali per tutte e due: ' + uguali.map(([t, x, , s]) => `${t.toLowerCase()} ${s(x)}`).join(', ') + '.')] : []))
    // il sacco (o la scatola) più grande, disegnato nella stessa scala
    const g = $('.mfc-formati'), fa = a.formato, fb = b.formato; g.replaceChildren(); if (fa && fb && fa.join() !== fb.join()) {
      const H = Math.max(fa[1], fb[1]), W = Math.max(fa[0], fb[0]), nome = { scatole: 'La scatola più grande', buste: 'La busta più grande', confezioni: 'La confezione più grande' }[F.cosa] || 'Il sacco più grande'
      const box = ([w, h], n) => `<g transform="translate(${n * W * 1.25} ${H - h})"><rect width="${w}" height="${h}" rx="${F.cosa === 'scatole' ? 6 : W * .06}" class="mfc-f${n}"/>${F.cosa === 'scatole' ? `<path d="M0 ${h * .14}H${w}" class="mfc-r"/>` : `<path d="M${w * .04} ${h * .07}H${w * .96}M${w * .04} ${h * .93}H${w * .96}" class="mfc-r"/>`}</g>`
      g.innerHTML = `<h3>${nome}, nella stessa scala</h3><svg viewBox="${-W * .02} ${-H * .02} ${W * 2.29} ${H * 1.04}" role="img" aria-label="${a.nome} ${fa.join(' per ')} millimetri, ${b.nome} ${fb.join(' per ')} millimetri">${box(fa, 0)}${box(fb, 1)}</svg><div class="mfc-didascalie">${[[a, fa], [b, fb]].map(([m, f]) => `<p><b>${f[0]} × ${f[1]} mm</b>${m.nome}</p>`).join('')}</div>` }
    $$('.mfc-perche>div').forEach((d, n) => { const m = M[duo[n]]; d.querySelector('h3').textContent = m.nome; d.querySelector('p').textContent = m.che; d.querySelector('ul').replaceChildren(...m.punti.map(p => el('li', '', p))); d.querySelectorAll('a').forEach((x, i) => { x.href = via(m, i) || '#'; x.setAttribute('aria-label', `${x.textContent}: ${m.nome}`) }) }) }

  // ---------- tutto si aggiorna da qui ----------
  function aggiorna() {
    const g = giusta(); V.querySelector('output').textContent = `${num(L.ora)} ${F.cosa}`
    $$('.mfc-scegli button').forEach((b, i) => { const m = M[i], no = limite(m); b.setAttribute('aria-pressed', duo.includes(i)); b.dataset.n = duo.indexOf(i); b.classList.toggle('mfc-no', !!no); b.classList.toggle('mfc-giusta', m === g); b.querySelector('small').textContent = no || (m === g ? 'Consigliata' : m.vel < L.ora ? `Arriva a ${num(m.vel)}` : 'Va bene') })
    const c = $('.mfc-compito'); c.textContent = `${num(lavoro())} ${F.cosa} in ${ORE} ore. `
    const lenta = !g && M.filter(m => !limite(m)).sort((a, b) => b.vel - a.vel)[0], porta = x => { if (duo.includes(M.indexOf(x))) return; const b = el('button', 'mfc-porta', 'Mettila sul palco'); b.type = 'button'; b.onclick = () => scegli(M.indexOf(x)); c.append(b) }
    if (lenta) { c.append('La più veloce per questo lavoro è ', el('b', '', lenta.nome), `, che arriva a ${num(lenta.vel)} all’ora. `); porta(lenta) }
    else if (!g) c.append('Per questo lavoro serve una soluzione su misura: parlane con un tecnico.')
    else { c.append('Per questo lavoro basta ', el('b', '', g.nome), '. '); porta(g) }
    posti.forEach((p, n) => p.classList.toggle('mfc-no', !!limite(M[duo[n]])))
    $$('.mfc-nomi p').forEach((p, n) => { const m = M[duo[n]], no = limite(m); p.replaceChildren(el('b', '', m.nome), el('em')); if (no) p.append(el('span', '', no)) })
    azzera() }
  let vecchio = 0   // chi entra prende il posto di chi è sul palco da più tempo, mai quello della consigliata
  function scegli(i) { if (duo.includes(i)) return; const g = M.indexOf(giusta()); if (duo[vecchio] === g) vecchio = 1 - vecchio; duo[vecchio] = i; metti(vecchio); vecchio = 1 - vecchio; barre(); aggiorna() }
  $('.mfc-scegli').onclick = e => { const b = e.target.closest('button'); if (b) scegli(+b.dataset.i) }
  $('.mfc-lavoro').addEventListener('input', e => {
    const n = e.target.name.split('-').pop(), v = e.target.value
    if (e.target.type === 'range') L.ora = +v; else if (n === 'kg') L.kg = +v; else L[n] = v
    if (n === 'prod' || n === 'kg') [0, 1].forEach(lavora); aggiorna() })
  metti(0); metti(1); barre(); aggiorna(); guarda.observe(palco)
  return { el: qui, scegli: s => scegli(trova(s)), get stato() { return { duo: duo.map(i => M[i].slug), pronte: scena.map(Boolean), corsa: !!corsa, lavoro: { ...L }, giusta: giusta()?.slug } }, smonta() { fine.abort(); guarda.disconnect(); cancelAnimationFrame(quadro); V.remove(); qui.classList.remove('mfc-acceso') } }
}
