// Tasto AR: il modello si scarica solo al tocco. iPhone → file usdz, Android → glb, computer → codice QR della pagina.
(() => {
  const QUI = new URL('.', document.currentScript.src), tasto = document.getElementById('ar'), { file: NOME = 'MF-TECNO-PCA-SMART', spazio = '6 × 3,5' } = tasto.dataset   // il modello lo dice il tasto; senza indicazioni è la SMART
  const file = e => new URL(NOME + e, QUI).href
  const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  tasto.onclick = () => {
    if (iphone()) {   // Safari apre la fotocamera solo da un link rel=ar con dentro un'immagine; la misura resta bloccata a quella vera
      const a = document.createElement('a'); a.rel = 'ar'; a.href = file('.usdz') + '#allowsContentScaling=0'; a.append(new Image()); a.click()
    } else if (/Android/.test(navigator.userAgent)) {   // vuole un indirizzo https raggiungibile da Google
      location.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(file('.glb'))}&mode=ar_preferred&resizable=false&title=${NOME.replace(/-/g, '%20')}#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href)};end;`
    } else inquadra()
  }
  function inquadra() {
    let d = document.getElementById('ar-codice')
    if (!d) {
      d = document.createElement('dialog'); d.id = 'ar-codice'; d.setAttribute('aria-labelledby', 'ar-titolo')
      let q = ''; try { q = disegna(qr(location.href.split('#')[0])) } catch { q = '<p>Apri questa pagina dal telefono e tocca il tasto AR.</p>' }
      d.innerHTML = `<h2 id="ar-titolo">Guardala nel tuo capannone</h2>${q}<p>Inquadra il codice con il telefono e tocca «AR»: la macchina compare a grandezza vera davanti a te.</p><p class="nota">Servono circa ${spazio} metri liberi. Le misure sono indicative, non sostituiscono il rilievo.</p><button type="button">Chiudi</button>`
      d.querySelector('button').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close() }; document.body.append(d)
    }
    d.showModal()
  }
  const disegna = m => `<svg viewBox="-4 -4 ${m.length + 8} ${m.length + 8}" role="img" aria-label="Codice QR di questa pagina" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${m.length + 8}v${m.length + 8}h-${m.length + 8}z"/><path d="${m.map((r, y) => r.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`
  // shortcut: un solo formato di QR (versione 5, correzione L, maschera 0), indirizzi fino a 106 caratteri; oltre serve una libreria
  function qr(testo) {
    const N = 37, DATI = 108, EC = 26, b = [...new TextEncoder().encode(testo)]; if (b.length > 106) throw Error('indirizzo lungo')
    const bit = [0, 1, 0, 0], metti = (v, n) => { for (let i = n - 1; i >= 0; i--) bit.push(v >> i & 1) }
    metti(b.length, 8); b.forEach(v => metti(v, 8)); for (let i = 0; i < 4; i++) bit.push(0)
    const w = []; for (let i = 0; i < bit.length; i += 8) w.push(parseInt(bit.slice(i, i + 8).join(''), 2))
    for (let i = 0; w.length < DATI; i++) w.push(i % 2 ? 17 : 236)
    const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x = x * 2 ^ (x > 127 ? 285 : 0) }
    const per = (a, c) => a && c ? E[(L[a] + L[c]) % 255] : 0
    let g = [1]; for (let i = 0; i < EC; i++) { const n = [...g, 0]; g.forEach((v, j) => n[j + 1] ^= per(v, E[i])); g = n }
    const r = [...w, ...Array(EC).fill(0)]; for (let i = 0; i < DATI; i++) { const f = r[i]; g.forEach((v, j) => r[i + j] ^= per(v, f)) }
    const flusso = [...w, ...r.slice(DATI)].flatMap(v => [7, 6, 5, 4, 3, 2, 1, 0].map(i => v >> i & 1))
    const m = Array.from({ length: N }, () => Array(N)), quadro = (cy, cx, R, f) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (m[cy + y] && cx + x >= 0 && cx + x < N) m[cy + y][cx + x] = +f(Math.max(Math.abs(x), Math.abs(y))) }
    for (const [y, x] of [[3, 3], [3, N - 4], [N - 4, 3]]) quadro(y, x, 4, d => d < 2 || d === 3)
    quadro(30, 30, 2, d => d !== 1); for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = +!(i % 2)
    const fmt = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0]   // livello L, maschera 0
    fmt.forEach((v, i) => { m[8][i < 6 ? i : i < 8 ? i + 1 : N - 15 + i] = v; m[i < 7 ? N - 1 - i : i < 9 ? 15 - i : 14 - i][8] = v })
    m[N - 8][8] = 1; m[8][N - 8] = fmt[7]
    let k = 0; for (let c = N - 1, su = true; c > 0; c -= 2, su = !su) { if (c === 6) c--; for (let i = 0; i < N; i++) for (const x of [c, c - 1]) { const y = su ? N - 1 - i : i; if (m[y][x] === undefined) m[y][x] = (flusso[k++] || 0) ^ +((x + y) % 2 === 0) } }
    return m
  }
})()
