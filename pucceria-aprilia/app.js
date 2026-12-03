/* ============ DA MODIFICARE: dati della pucceria ============ */
const CONFIG = {
  nome: 'La Pucceria',
  telefono: '+39XXXXXXXXXX',            // per il link "Chiama": internazionale, senza spazi
  telefonoVisibile: '+39 XXX XXX XXXX', // come appare sul sito
  whatsapp: '39XXXXXXXXXX',             // solo cifre, con il 39 davanti, senza "+"
  indirizzo: { via: 'Via [da inserire]', cap: '04011', citta: 'Aprilia', provincia: 'LT' },
  piva: 'XXXXXXXXXXX',
  instagram: '',                        // es. 'https://www.instagram.com/...' (vuoto = nascosto)
  // 0 = domenica … 6 = sabato. Più fasce al giorno; [] = chiuso. Per mezzanotte scrivi '24:00'.
  orari: {
    1: [],
    2: [['18:30', '23:30']],
    3: [['18:30', '23:30']],
    4: [['18:30', '23:30']],
    5: [['18:30', '24:00']],
    6: [['12:00', '15:00'], ['18:30', '24:00']],
    0: [['12:00', '15:00'], ['18:30', '23:30']],
  },
};
/* ============================================================ */

const GIORNI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const SCHEMA_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const { via, cap, citta, provincia } = CONFIG.indirizzo;
const indirizzo = `${via}, ${cap} ${citta} (${provincia})`;
const waLink = (testo) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(testo)}`;

/* --- Contatti nel markup --- */
const testi = { nome: CONFIG.nome, telefono: CONFIG.telefonoVisibile, indirizzo, piva: CONFIG.piva, anno: new Date().getFullYear() };
const link = {
  tel: `tel:${CONFIG.telefono}`,
  whatsapp: waLink(`Ciao ${CONFIG.nome}! Vorrei fare un ordine.`),
  maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${CONFIG.nome}, ${indirizzo}`)}`,
  instagram: CONFIG.instagram,
};
$$('[data-c]').forEach((el) => { el.textContent = testi[el.dataset.c] ?? el.textContent; });
$$('[data-link]').forEach((el) => {
  const href = link[el.dataset.link];
  el.hidden = !href;
  if (href) el.href = href;
});

/* --- Orari (sempre sull'ora italiana, ovunque sia il visitatore) --- */
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

function adessoInItalia() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  return { giorno: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), minuti: Number(p.hour) * 60 + Number(p.minute) };
}

function statoApertura() {
  const { giorno, minuti } = adessoInItalia();
  for (const [da, a] of CONFIG.orari[giorno] ?? []) {
    if (minuti >= toMin(da) && minuti < toMin(a)) return { aperto: true, testo: `Aperto ora · chiude alle ${a}` };
  }
  for (let d = 0; d < 7; d++) {
    const g = (giorno + d) % 7;
    const prossima = (CONFIG.orari[g] ?? []).find(([da]) => d > 0 || toMin(da) > minuti);
    if (prossima) {
      const quando = d === 0 ? 'oggi' : d === 1 ? 'domani' : GIORNI[g].toLowerCase();
      return { aperto: false, testo: `Chiuso · apre ${quando} alle ${prossima[0]}` };
    }
  }
  return { aperto: false, testo: 'Chiuso' };
}

function aggiornaStato() {
  const s = statoApertura();
  $$('[data-stato]').forEach((el) => {
    el.classList.toggle('is-open', s.aperto);
    $('.status-text', el).textContent = s.testo;
  });
}

function tabellaOrari() {
  const oggi = adessoInItalia().giorno;
  $('#orari-tabella').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((g) => {
    const fasce = CONFIG.orari[g] ?? [];
    const testo = fasce.length ? fasce.map(([da, a]) => `${da}–${a}`).join(' · ') : 'Chiuso';
    return `<tr${g === oggi ? ' class="today"' : ''}><th scope="row">${GIORNI[g]}</th><td>${esc(testo)}</td></tr>`;
  }).join('');
}

aggiornaStato();
tabellaOrari();
setInterval(aggiornaStato, 60_000);

/* --- Dati strutturati per Google (scheda locale) --- */
const ld = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: CONFIG.nome,
  servesCuisine: ['Pugliese', 'Street food'],
  priceRange: '€',
  telephone: CONFIG.telefono,
  url: location.origin + location.pathname,
  hasMenu: `${location.origin}${location.pathname}#menu`,
  address: { '@type': 'PostalAddress', streetAddress: via, postalCode: cap, addressLocality: citta, addressRegion: provincia, addressCountry: 'IT' },
  openingHoursSpecification: Object.entries(CONFIG.orari).flatMap(([g, fasce]) => fasce.map(([opens, closes]) => ({
    '@type': 'OpeningHoursSpecification', dayOfWeek: SCHEMA_DAYS[g], opens, closes: closes === '24:00' ? '23:59' : closes,
  }))),
  ...(CONFIG.instagram && { sameAs: [CONFIG.instagram] }),
};
const ldTag = document.createElement('script');
ldTag.type = 'application/ld+json';
ldTag.textContent = JSON.stringify(ld);
document.head.append(ldTag);

/* --- Ordine via WhatsApp --- */
const STORAGE_KEY = 'pucceria-ordine';
const prodotti = new Map($$('.dish').map((el) => {
  const nome = $('h4', el).textContent.trim();
  const bottone = $('.add', el);
  bottone.setAttribute('aria-label', `Aggiungi ${nome} all'ordine`);
  return [el.dataset.id, { nome, prezzo: parseFloat($('.price', el).textContent.replace(/[^\d,]/g, '').replace(',', '.')), bottone }];
}));

let ordine;
try { ordine = new Map(JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []); } catch { ordine = new Map(); }
for (const id of ordine.keys()) if (!prodotti.has(id)) ordine.delete(id);

const cartbar = $('#cartbar');
const dialog = $('#ordine');

function totali() {
  let pezzi = 0, totale = 0;
  for (const [id, q] of ordine) { pezzi += q; totale += q * prodotti.get(id).prezzo; }
  return { pezzi, totale };
}

function render() {
  const { pezzi, totale } = totali();
  cartbar.hidden = pezzi === 0;
  document.body.classList.toggle('has-cart', pezzi > 0);
  $('#cartbar-n').textContent = pezzi;
  $('#cartbar-tot').textContent = euro.format(totale);
  $('#ordine-tot').textContent = euro.format(totale);

  for (const [id, p] of prodotti) {
    const q = ordine.get(id) ?? 0;
    p.bottone.dataset.qty = q;
    p.bottone.textContent = q ? `+ Aggiungi · ${q}` : '+ Aggiungi';
  }

  $('#ordine-lista').innerHTML = [...ordine].map(([id, q]) => {
    const p = prodotti.get(id);
    return `<li class="cart-row" data-id="${esc(id)}">
      <span class="cart-name">${esc(p.nome)}</span>
      <span class="qty"><button type="button" data-step="-1" aria-label="Togli un ${esc(p.nome)}">−</button><span>${q}</span><button type="button" data-step="1" aria-label="Aggiungi un ${esc(p.nome)}">+</button></span>
      <span class="line-total">${euro.format(q * p.prezzo)}</span>
    </li>`;
  }).join('');

  if (!pezzi && dialog.open) dialog.close();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...ordine])); } catch { /* storage pieno o bloccato */ }
}

function cambia(id, delta) {
  const q = (ordine.get(id) ?? 0) + delta;
  if (q > 0) ordine.set(id, q); else ordine.delete(id);
  render();
}

document.addEventListener('click', (e) => {
  const add = e.target.closest('.add');
  if (add) {
    cambia(add.closest('.dish').dataset.id, 1);
    cartbar.classList.remove('bump');
    void cartbar.offsetWidth; // riavvia l'animazione
    cartbar.classList.add('bump');
    return;
  }
  const step = e.target.closest('[data-step]');
  if (step) cambia(step.closest('.cart-row').dataset.id, Number(step.dataset.step));
});

$('#cartbar-btn').addEventListener('click', () => dialog.showModal());
$('[data-close]', dialog).addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
$('#svuota').addEventListener('click', () => { ordine.clear(); render(); });

$('#ordine-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (/\D/.test(CONFIG.whatsapp)) {
    alert('Numero WhatsApp non ancora impostato: modifica CONFIG.whatsapp in app.js.');
    return;
  }
  const f = new FormData(e.currentTarget);
  const righe = [...ordine].map(([id, q]) => { const p = prodotti.get(id); return `• ${q}× ${p.nome} — ${euro.format(q * p.prezzo)}`; });
  const testo = [
    `Ciao ${CONFIG.nome}! Vorrei ordinare:`,
    '',
    ...righe,
    '',
    `Totale: ${euro.format(totali().totale)}`,
    `Nome: ${f.get('nome')}`,
    `Ritiro alle: ${f.get('ora')}`,
    ...(f.get('note').trim() ? [`Note: ${f.get('note').trim()}`] : []),
  ].join('\n');
  window.open(waLink(testo), '_blank', 'noopener');
});

render();
