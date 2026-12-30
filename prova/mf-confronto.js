// Confronto fra modelli: il cursore indica la macchina giusta, la casella nasconde le righe uguali. I riquadri 3D li monta mf-prova.js.
export function confronta(el) {
  const modelli = [...el.querySelectorAll('.mfc-modello')], cursore = el.querySelector('input[type=range]'), numero = el.querySelector('output'), esito = el.querySelector('.mfc-esito'), casella = el.querySelector('.mfc-filtro input'), tabella = el.querySelector('table')
  const D = el.dataset, colonne = i => tabella.querySelectorAll(`tr>:nth-child(${i + 2})`), scritto = n => n.toLocaleString('it', { useGrouping: 'always' })
  function scegli() {
    const v = +cursore.value, i = modelli.findIndex(m => v <= +m.dataset.max)
    numero.textContent = `${scritto(v)} ${cursore.dataset.unita}`; cursore.setAttribute('aria-valuetext', numero.textContent)
    modelli.forEach((m, j) => { m.classList.toggle('mfc-giusto', i === j); colonne(j).forEach(c => c.classList.toggle('mfc-giusto', i === j)) })
    const b = document.createElement('b'), M = modelli[i]?.dataset; b.textContent = M ? M.nome : D.oltre || 'Parlane con un tecnico'
    if (M) return esito.replaceChildren('La macchina giusta è ', b, `: ${M.arriva}.`)
    if (!D.oltre) return esito.replaceChildren(b)
    const a = document.createElement('a'); a.href = D.oltreVai; a.textContent = 'Vedi la scheda'
    esito.replaceChildren('Ti serve di più: guarda ', b, `, ${D.oltreArriva}. `, a)
  }
  const filtra = () => tabella.classList.toggle('mfc-solo', casella.checked)
  cursore.oninput = scegli; casella.onchange = filtra
  el.querySelectorAll('.mfc-scelta,.mfc-filtro').forEach(e => { e.hidden = false }); scegli(); filtra()
}
