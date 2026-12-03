# La Pucceria · Aprilia

Sito statico (HTML/CSS/JS, zero dipendenze, zero build): menu, ordine da asporto via WhatsApp, orari con "aperto ora", contatti.

## Cosa modificare prima di pubblicare

1. **`app.js` → `CONFIG`**: nome, telefono, numero WhatsApp, indirizzo, P. IVA, Instagram, orari. È l'unica fonte: testi, link, tabella orari e dati strutturati per Google si aggiornano da soli.
2. **`index.html` → menu**: piatti e prezzi. Il carrello legge nome e prezzo direttamente da `<h4>` e `.price`, quindi basta cambiare il testo. Ogni `.dish` ha bisogno di un `data-id` univoco.
3. **Testi da verificare**: le frasi su impasto, cottura, "da gustare sul posto", "paghi al ritiro" sono segnaposto: tieni solo quelle vere.

Per trovare i segnaposto: `grep -rn "XXX\|da inserire" .`

## Anteprima locale

```bash
python3 -m http.server 8000   # poi apri http://localhost:8000
```

## Pubblicazione

Qualsiasi hosting statico va bene: Netlify (trascina la cartella), Vercel, Cloudflare Pages, GitHub Pages.

## Note

- Niente Google Fonts né mappa incorporata: nessun cookie di terze parti, quindi niente banner cookie. Il carrello usa solo `localStorage` (tecnico).
- La P. IVA in pagina è obbligatoria per i siti di attività commerciali.
- Allergeni: la nota nel menu rimanda al personale; se vuoi, aggiungi l'elenco per piatto.
