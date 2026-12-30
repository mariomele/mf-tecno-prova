# «Prova ora»: codice e modelli per le schede macchina

Demo: https://mariomele.github.io/mf-tecno-prova/

**Si aggiunge una funzione alle schede esistenti, non si sostituiscono le pagine.** Le pagine `mockup-*.html` mostrano solo come si comporta. Prototipo non ufficiale: misure e valori sono indicativi finché non vengono confermati.

## Cosa inserire nella scheda

Il riquadro al posto della foto principale. Tutto il resto della pagina non si tocca.

1. **HTML**: in una pagina `macchine/mockup-*.html`, l'elemento `<div class="scheda" id="scheda">` con quello che contiene.
2. **CSS**: nello `<style>` della stessa pagina, le regole di `.eroe`, `.scheda`, `.vista`, `.scelta`, `.prova`, `.ar`, `.pausa`, `.aperta`, `.dalvivo`, `.chiudi`, `#guarda`, `#filmato`, `#ar-codice`, più i blocchi `@container` e `::view-transition`.
3. **JavaScript**: il file `js/….js` richiamato in fondo alla pagina, poi `ar/ar.js`.

Lo script usa gli `id` `eroe` (contenitore di riquadro e testo) e `scheda`: in un componente conviene passarli come riferimenti. Per ogni macchina cambiano solo pannello, file AR, metri liberi, codice del video, foto e testi alternativi.

## Cosa caricare

| Cartella | Contenuto |
|---|---|
| `macchine/prova.html`, `macchine/js/`, `motore.js`, `three.min.js` | pannello e modelli 3D di 31 macchine |
| `pca-smart/prova.html`, `pca-smart/js/`, `pca-smart/demo/`, `pca-smart/delivery/` | pannello e modelli 3D di PCA SMART e SMART PRO |
| `macchine/ar/`, `pca-smart/ar/` | modelli AR: `.usdz` per iPhone, `.glb` per Android |

Le due cartelle devono restare una accanto all'altra, nello stesso dominio della scheda.

## Regole del server

- Le pagine del pannello devono potersi aprire in un riquadro dello stesso sito: `X-Frame-Options: SAMEORIGIN` e `frame-ancestors 'self'`, solo per questa cartella.
- `script-src 'self'` basta: non ci sono script dentro le pagine. Serve `style-src 'unsafe-inline'`.
- `frame-src` deve ammettere `www.youtube-nocookie.com`. Il video si carica quando la vista Video compare, anche nel giro automatico: va collegato al consenso ai cookie.
- Tipi di file: `.usdz` `model/vnd.usdz+zip`, `.glb` `model/gltf-binary`.
- Compressione attiva su `.js` e `.html`.
- I file `.glb` devono essere raggiungibili in https senza password, altrimenti l'AR su Android non parte.
- Il carattere Satoshi arriva da `api.fontshare.com`: sostituire quel collegamento con il file già presente nel sito.

## Le 33 macchine

| Macchina | Pannello | File AR | Metri liberi |
|---|---|---|---|
| Fardellatrice Orizzontale | `macchine/prova.html?m=bundleh` | `MF-TECNO-FARDELLATRICE-O` | 9 × 3 |
| Fardellatrice Verticale | `macchine/prova.html?m=bundlev` | `MF-TECNO-FARDELLATRICE-V` | 9,5 × 3 |
| Cartonatrice MF CUBE | `macchine/prova.html?m=cube` | `MF-TECNO-MF-CUBE` | 9 × 4 |
| Insaccatrice semiautomatica DR | `macchine/prova.html?m=dr` | `MF-TECNO-SERIE-DR` | 6 × 2,5 |
| MF POUCH 3000 FLEXI | `macchine/prova.html?m=flexi` | `MF-TECNO-POUCH-3000-FLEXI` | 11,5 × 3,5 |
| Flowpack | `macchine/prova.html?m=flow` | `MF-TECNO-FLOWPACK` | 7,5 × 2 |
| IABA 1000 | `macchine/prova.html?m=iaba1000` | `MF-TECNO-IABA-1000` | 10 × 4 |
| IABA 600 | `macchine/prova.html?m=iaba600` | `MF-TECNO-IABA-600` | 8 × 4 |
| IABA 600 D | `macchine/prova.html?m=iaba600d` | `MF-TECNO-IABA-600-D` | 10 × 4 |
| IABA 800 S | `macchine/prova.html?m=iaba800` | `MF-TECNO-IABA-800-S` | 9,5 × 4 |
| IRB 460 | `macchine/prova.html?m=irb` | `MF-TECNO-IRB-460` | 8,5 × 4,5 |
| MF 50 | `macchine/prova.html?m=mf50` | `MF-TECNO-MF-50` | 5 × 4 |
| MF 52 | `macchine/prova.html?m=mf52` | `MF-TECNO-MF-52` | 5 × 4 |
| MF 52 VACUUM | `macchine/prova.html?m=mf52v` | `MF-TECNO-MF-52-VACUUM` | 7 × 4 |
| MF 54 | `macchine/prova.html?m=mf54` | `MF-TECNO-MF-54` | 5,5 × 4,5 |
| MF 58 | `macchine/prova.html?m=mf58` | `MF-TECNO-MF-58` | 5,5 × 4,5 |
| MF 60 | `macchine/prova.html?m=mf60` | `MF-TECNO-MF-60` | 6 × 4,5 |
| MF 60 VACUUM | `macchine/prova.html?m=mf60v` | `MF-TECNO-MF-60-VACUUM` | 8,5 × 4,5 |
| MF PCA 700 TWIN | `macchine/prova.html?m=p700` | `MF-TECNO-PCA-700-TWIN` | 8,5 × 6,5 |
| MF POUCH 1000 | `macchine/prova.html?m=pouch1000` | `MF-TECNO-POUCH-1000` | 5,5 × 3,5 |
| MF POUCH 3000 | `macchine/prova.html?m=pouch3000` | `MF-TECNO-POUCH-3000` | 9,5 × 3,5 |
| MF PRC 1000 – 6 colonne | `macchine/prova.html?m=prc` | `MF-TECNO-PRC-1000` | 13,5 × 5,5 |
| MF PSM 1500/S | `macchine/prova.html?m=psm` | `MF-TECNO-PSM-1500-S` | 10 × 6 |
| SBS 1200 | `macchine/prova.html?m=sbs1200` | `MF-TECNO-SBS-1200` | 9,5 × 3,5 |
| SBS 2000 | `macchine/prova.html?m=sbs2000` | `MF-TECNO-SBS-2000` | 8 × 3,5 |
| MF PCA SMART | `pca-smart/prova.html` | `MF-TECNO-PCA-SMART` | 6 × 3,5 |
| MF PCA SMART PRO | `pca-smart/prova.html?modello=pro` | `MF-TECNO-PCA-SMART-PRO` | 5,5 × 3,5 |
| MF SPW 20 | `macchine/prova.html?m=spw` | `MF-TECNO-SPW-20` | 3,5 × 3,5 |
| FFS Formatrice Tubolare | `macchine/prova.html?m=tube` | `MF-TECNO-MF-TUBE` | 8 × 4 |
| Universal 1200 | `macchine/prova.html?m=uni1200` | `MF-TECNO-UNIVERSAL-1200` | 10 × 4 |
| WRAP AROUND | `macchine/prova.html?m=wrap` | `MF-TECNO-WRAP-AROUND` | 8,5 × 4 |
| MF WRAP 35 | `macchine/prova.html?m=wrap35` | `MF-TECNO-WRAP-35` | 9 × 4,5 |
| MF WRAP 60 | `macchine/prova.html?m=wrap60` | `MF-TECNO-WRAP-60` | 7,5 × 6 |
