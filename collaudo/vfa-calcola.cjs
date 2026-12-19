// V Formule App — Titolari P.IVA (19/12/2026): `calcola` estratta dal file VERO e confrontata con un ricalcolo INDIPENDENTE in centesimi interi,
// scritto dalle regole fiscali approvate da Christian il 14/12/2026 (CLAUDE.md). SOLO DATI INVENTATI. Uso: node collaudo/vfa-calcola.cjs [N]
//  compenso = tariffa × ore (orario) o importo a corpo · rivalsa = compenso × 4% (INPS) o × % cassa · imponibile = compenso + rivalsa
//  forfettario: niente IVA né ritenuta, bollo (detto, non sommato) sopra 77,47 € · ordinario: IVA 22% sull'imponibile, ritenuta 20% su compenso
//  + rivalsa INPS (non sul contributo della cassa), netto = totale − ritenuta.
const fs = require('fs');
const src = fs.readFileSync(process.env.APPF || (__dirname + '/../index.html'), 'utf8');
function prendi(inizio) { const i = src.indexOf(inizio); if (i < 0) throw new Error('manca ' + inizio); let j = src.indexOf('{', i), d = 0; for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}') { d--; if (d === 0) break; } } return src.slice(i, j + 1); }
const A = {}; new Function('A', prendi('function R2(') + '\n' + prendi('function calcola(') + ';A.calcola=calcola;')(A);
// arrotondamento al centesimo «commerciale» su numeri razionali esatti: valore = num / den (interi), metà in su
const tondo = (num, den) => { const s = num < 0 ? -1 : 1; num = Math.abs(num); return s * Math.floor((2 * num + den) / (2 * den)); };
function indip(x) { // tutto in interi: euro in centesimi, ore e % in centesimi di unità
  const tC = Math.round((+x.tariffa || 0) * 100), oC = Math.round((+x.monteOre || 0) * 100), kC = Math.round((+x.importoCorpo || 0) * 100);
  const orario = x.tipoComp !== 'corpo';
  const comp = orario ? (tC > 0 && oC > 0 ? tondo(tC * oC, 100) : 0) : (kC > 0 ? kC : 0);
  const pctC = x.rivalsa === 'inps' ? 400 : (x.rivalsa === 'cassa' ? Math.max(0, Math.round((+x.cassaPct || 0) * 100)) : 0);
  const riv = tondo(comp * pctC, 10000), imp = comp + riv, ord = x.regime === 'ord';
  const iva = ord ? tondo(imp * 22, 100) : 0, tot = imp + iva, base = ord ? comp + (x.rivalsa === 'inps' ? riv : 0) : 0, rit = tondo(base * 20, 100);
  return { compenso: comp, rivalsa: riv, imponibile: imp, iva, totale: tot, baseRit: base, ritenuta: rit, netto: tot - rit, bollo: !ord && imp > 7747 }; }
let ok = 0, ko = 0; function c(id, d, a, e, cond) { cond ? ok++ : ko++; console.log(`${cond ? 'SUPERATO' : 'FALLITO '} ${id} | ${d} | atteso ${a} | effettivo ${e}`); }
let seed = 2026; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const pick = a => a[Math.floor(r() * a.length)];
const N = parseInt(process.argv[2] || '20000', 10); let diff = 0; const es = []; const K = ['compenso', 'rivalsa', 'imponibile', 'iva', 'totale', 'baseRit', 'ritenuta', 'netto'];
for (let t = 0; t < N; t++) {
  const x = { tipoComp: r() < .6 ? 'orario' : 'corpo', tariffa: Math.round(r() * 8000) / 100, monteOre: pick([0, 1, 7.5, 12.25, 40, 150, 333.33, Math.round(r() * 50000) / 100]),
    importoCorpo: pick([0, 50, 77.46, 77.47, 77.48, 1500, Math.round(r() * 2e6) / 100]), regime: r() < .5 ? 'forf' : 'ord', rivalsa: pick(['no', 'inps', 'cassa']), cassaPct: pick([0, 2, 4, 5, 2.5]) };
  const a = A.calcola(x), b = indip(x);
  const bad = K.filter(k => Math.round(a[k] * 100) !== b[k]).concat(a.bollo !== b.bollo ? ['bollo'] : []);
  if (bad.length) { diff++; if (es.length < 4) es.push(JSON.stringify(x) + ' → ' + bad.map(k => k + ' app ' + a[k] + ' indip ' + (typeof b[k] === 'number' ? b[k] / 100 : b[k])).join(', ')); } }
c('T01', `calcola su ${N} incarichi casuali (orario/corpo, forfettario/ordinario, nessuna rivalsa/INPS/cassa, importi da 0 a 20.000 €)`, '0 differenze', diff + ' ' + es.join(' ; '), diff === 0);
const casi = [
  ['ordinario, 23,50 €/h × 100 h, INPS', { tipoComp: 'orario', tariffa: 23.5, monteOre: 100, regime: 'ord', rivalsa: 'inps' }, { compenso: 2350, rivalsa: 94, imponibile: 2444, iva: 537.68, totale: 2981.68, ritenuta: 488.8, netto: 2492.88 }],
  ['ordinario, corpo 1.500 €, cassa 4%: ritenuta solo sul compenso', { tipoComp: 'corpo', importoCorpo: 1500, regime: 'ord', rivalsa: 'cassa', cassaPct: 4 }, { compenso: 1500, rivalsa: 60, imponibile: 1560, iva: 343.2, totale: 1903.2, ritenuta: 300, netto: 1603.2 }],
  ['forfettario, 20 €/h × 3,87 h, INPS 4%: bollo sopra 77,47', { tipoComp: 'orario', tariffa: 20, monteOre: 3.87, regime: 'forf', rivalsa: 'inps' }, { compenso: 77.4, rivalsa: 3.1, imponibile: 80.5, iva: 0, totale: 80.5, ritenuta: 0, netto: 80.5, bollo: true }],
  ['forfettario esattamente 77,47: niente bollo', { tipoComp: 'corpo', importoCorpo: 77.47, regime: 'forf', rivalsa: 'no' }, { compenso: 77.47, imponibile: 77.47, totale: 77.47, bollo: false }],
  ['valori negativi o vuoti = 0', { tipoComp: 'orario', tariffa: -5, monteOre: '', regime: 'ord', rivalsa: 'inps' }, { compenso: 0, totale: 0, netto: 0 }]];
casi.forEach(([d, x, att], k) => { const a = A.calcola(x); const bad = Object.keys(att).filter(q => a[q] !== att[q]); c('T0' + (k + 2), d, JSON.stringify(att), bad.length ? bad.map(q => q + '=' + a[q]).join(' ') : 'uguali', !bad.length); });
console.log(`\n=== vfa-calcola Titolari: ${ok} superati, ${ko} falliti ===`); process.exit(ko ? 1 : 0);
