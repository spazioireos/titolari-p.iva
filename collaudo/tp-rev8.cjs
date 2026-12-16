/* Collaudo rev 8 di TITOLARI DI PARTITA IVA (dati INVENTATI): «Qualifica / ruolo» e «Ambito di lavoro» come tendine (le stesse di Collaboratori e Dipendenti)
   con «ALTRO…»; etichette uguali alle altre app; 💾 rosso vivo con scritta gialla in alto a destra, grigiolino se non c'è niente da salvare.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev8.cjs [porta] */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const LIB = '/home/user/rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/'; const JSZip = require(LIB + 'jszip');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const VERO = process.argv[3] || '';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const sch = x => { const o = { codice: '', dip: false, col: false, piva: true, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '01234567897', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const base = { qualifica: 'EDUCATORE', ambito: '', luogo: '', tariffa: 20, monteOre: 100, importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1,
  modalita: 'frontale', preavvisoGg: 15, penale: 100, sogliaInatt: 30, rimborso: 'no', cadenza: 'mensile', giornoLiq: 8, giornoFogli: 5, volumeOre: 'da Allegato A (scheda prestazioni)', pausaDal: '', pausaAl: '',
  luogoFirma: 'Milano', noteInt: '', accessoDati: 'comuni', resp28: 'no', corsoGdpr: 'si', corsoGdprNote: '', allegatoA: 'si', statutoInviati: 'si', docIdentita: 'si', dataContratto: '01/10/2026', dataAvvio: '01/10/2026', dataConclusione: '30/06/2027' };
const DOCS = {
  'anagrafiche/A1': sch({ cognome: 'ROSSI', nome: 'ANNA', sesso: 'F', cf: 'RSSNNA90A41F205X', email: 'a@esempio.it', dataNascita: '05/03/1990', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA UNO 1' }),
  'incarichiPiva/I1': Object.assign({}, base, { id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'In elenco', struttura: 'CENTRO', tipoComp: 'ora', ambito: 'CENTRO/I DI AGGREGAZIONE' }),
  'incarichiPiva/I2': Object.assign({}, base, { id: 'I2', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Fuori elenco', struttura: 'CENTRO', tipoComp: 'ora', qualifica: 'PSICOLOGO', ambito: 'scuola primaria' })
};
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: Object.assign({ 'users/ADMIN0001': { role: 'admin' } }, DOCS) } });
const QUAL = ["INSEGNANTE", "INSEGNANTE/ISTRUTTORE", "TECNICO ESPERTO E/O ISTRUTTORE PER LABORATORI", "ASSISTENTE IN AREA SOCIO-EDUCATIVA", "ASSISTENTE IN AREA SOCIO-EDUCATIVA / RICREATIVA", "ASSISTENTE EDUCATIVO/LUDICO-EDUCATIVO", "ASSISTENTE EDUCATIVO E/O ALLA COMUNICAZIONE", "ANIMATORE / ASSISTENTE EDUCATIVO", "EDUCATORE", "COORDINATORE EDUCATIVO / REFERENTE", "SUPERVISORE", "FORMATORE", "IMPIEGATO", "IMPIEGATO DI CONCETTO / REFERENTE DI UNITÀ PRODUTTIVA", "ADDETTO ALLE PULIZIE", "ADDETTO ALLA CUSTODIA", "ADDETTO ALLA CUSTODIA E/O ALLA VIGILANZA", "ADDETTO AD ATTIVITA' SEGRETARIALI E/O DI CUSTODIA E VIGILANZA"];
const AMB = ["ISTITUTO/I SCOLASTICO/I", "CENTRO/I DI AGGREGAZIONE", "SEDE SOCIETARIA", "UFFICIO/I", "DOMICILIO PROPRIO", "STRUTTURE VARIE SUL TERRITORIO", "ALTRO/I LUOGO/I DEL TERRITORIO"];
async function apriInc(pg, ogg){ await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300); await pg.locator('.inc-riga', { hasText: ogg }).click(); await pg.waitForTimeout(400); }
const stile = (pg) => pg.$eval('#btnSalva', b => { const c = getComputedStyle(b); return { bg: c.backgroundColor, col: c.color, dis: b.disabled }; });
const dbInc = (pg, id) => pg.evaluate(id => { const d = window.__fakefb.dump('spazio-ireos-foglio-ore'); return d['incarichiPiva/' + id] || null; }, id);
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme('tp8'));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message)); pg.on('dialog', d => d.accept().catch(() => {}));
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  T('A01 targhetta rev 8 o successiva', (m => m && +m[1] >= 8)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))));
  let st = await stile(pg);
  T('A02 💾 senza modifiche: grigiolino e spento', st.dis && st.bg === 'rgb(229, 231, 235)' && st.col === 'rgb(156, 163, 175)', JSON.stringify(st));
  const pos = await pg.evaluate(() => { const b = document.getElementById('btnSalva'), r = b.getBoundingClientRect(), az = b.parentNode; return { ultimo: az.lastElementChild === b, destra: Math.round(window.innerWidth - r.right), top: Math.round(r.top) }; });
  T('A03 💾 ultimo pulsante a destra, in alto', pos.ultimo && pos.destra < 40 && pos.top < 60, JSON.stringify(pos));
  await apriInc(pg, 'In elenco');
  const lab = await pg.$$eval('.inc.aperto .fld > span', v => v.map(x => x.textContent));
  T('A04 etichette uguali alle altre app', ['Qualifica / ruolo', 'Ambito di lavoro', 'Struttura (nome istituto / centro)', 'Comune e indirizzo', 'Data contratto', 'Data avvio', 'Data conclusione', 'Compenso: orario o a corpo'].every(l => lab.indexOf(l) >= 0) && !lab.some(l => /Data di |Data del |Ambito \(scuola/.test(l)), lab.slice(0, 12).join(' | '));
  const opt = k => pg.$$eval('[data-lista="' + k + '"] option', v => v.map(o => o.textContent));
  const oq = await opt('qualifica'), oa = await opt('ambito');
  T('A05 tendina «Qualifica / ruolo»: le 18 voci comuni + ALTRO…', JSON.stringify(oq) === JSON.stringify([''].concat(QUAL, ['ALTRO…'])), oq.length);
  T('A06 tendina «Ambito di lavoro»: le 7 voci comuni + ALTRO…', JSON.stringify(oa) === JSON.stringify([''].concat(AMB, ['ALTRO…'])), oa.length);
  T('A07 valori in elenco mostrati selezionati (EDUCATORE, CENTRO/I DI AGGREGAZIONE), nessuna casella ALTRO', await pg.$eval('[data-lista="qualifica"]', s => s.value) === 'EDUCATORE' && await pg.$eval('[data-lista="ambito"]', s => s.value) === 'CENTRO/I DI AGGREGAZIONE' && !(await pg.$('[data-inc="qualifica"]')));
  const fld = await pg.$eval('[data-lista="qualifica"]', s => { const c = getComputedStyle(s); return c.backgroundColor + ' ' + c.borderTopColor; });
  T('A08 tendina gialla col bordo ambra', fld === 'rgb(255, 253, 231) rgb(245, 158, 11)', fld);
  await pg.selectOption('[data-lista="qualifica"]', 'FORMATORE'); await pg.waitForTimeout(300);
  st = await stile(pg);
  T('A09 con una modifica: 💾 rosso vivo con scritta gialla, acceso', !st.dis && st.bg === 'rgb(225, 6, 0)' && st.col === 'rgb(255, 230, 0)', JSON.stringify(st));
  await pg.selectOption('[data-lista="ambito"]', '__altro'); await pg.waitForTimeout(300);
  T('A10 «ALTRO…» apre la casella di testo (vuota) e la mette in fuoco', !!(await pg.$('[data-inc="ambito"]')) && await pg.$eval('[data-inc="ambito"]', i => i.value === '' && document.activeElement === i));
  await pg.fill('[data-inc="ambito"]', 'PALESTRA COMUNALE'); await pg.waitForTimeout(200);
  await pg.click('#btnSalva'); await pg.waitForTimeout(1200);
  let d = await dbInc(pg, 'I1');
  T('A11 💾: salvati qualifica FORMATORE e ambito scritto in ALTRO…', d && d.qualifica === 'FORMATORE' && d.ambito === 'PALESTRA COMUNALE', d && (d.qualifica + ' / ' + d.ambito));
  st = await stile(pg); T('A12 dopo il 💾 torna grigiolino', st.dis && st.bg === 'rgb(229, 231, 235)', JSON.stringify(st));
  await pg.locator('.inc-riga', { hasText: 'In elenco' }).click(); await pg.waitForTimeout(200);
  await apriInc(pg, 'Fuori elenco');
  T('A13 valore fuori elenco (PSICOLOGO) non perso: tendina su ALTRO… e casella col valore', await pg.$eval('[data-lista="qualifica"]', s => s.value) === '__altro' && await pg.$eval('[data-inc="qualifica"]', i => i.value) === 'PSICOLOGO' && await pg.$eval('[data-inc="ambito"]', i => i.value) === 'scuola primaria');
  await pg.fill('[data-inc="qualifica"]', 'PSICOLOGO CLINICO'); await pg.click('#btnSalva'); await pg.waitForTimeout(1200);
  d = await dbInc(pg, 'I2'); T('A14 testo libero cambiato e salvato, l\'ambito fuori elenco resta', d && d.qualifica === 'PSICOLOGO CLINICO' && d.ambito === 'scuola primaria', d && (d.qualifica + ' / ' + d.ambito));
  await pg.selectOption('[data-lista="qualifica"]', 'EDUCATORE'); await pg.waitForTimeout(300);
  T('A15 da ALTRO… si torna a una voce dell\'elenco: casella sparisce', !(await pg.$('[data-inc="qualifica"]')) && await pg.$eval('[data-lista="qualifica"]', s => s.value) === 'EDUCATORE');
  await pg.setViewportSize({ width: 390, height: 800 }); await pg.waitForTimeout(400);
  const sc = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
  T('A16 a 390px nessuno scorrimento laterale', sc.sw <= sc.w, JSON.stringify(sc));
  T('A17 nessun errore di pagina', !E.length, E.join(' | '));
  await br.close(); console.log('\n=== tp-rev8: ' + P + ' superati, ' + F + ' falliti ==='); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
