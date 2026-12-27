/* Collaudo rev 14 di TITOLARI DI PARTITA IVA (dati INVENTATI): registro delle modifiche (Fase 2, P1) con la libreria comune v2.
   Confronto con la rev 13 in /tpiva13/ (localizza.py su `git show bb62d5d:index.html`).
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev14.cjs [porta] */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/';
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const sch = x => { const o = { codice: '', dip: false, col: false, piva: true, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '01234567897', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const base = { qualifica: 'EDUCATORE', ambito: '', luogo: '', dataContratto: '07/10/2026', dataAvvio: '12/10/2026', dataConclusione: '11/06/2027', tipoComp: 'ora', tariffa: 23.5, monteOre: 100,
  importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1, luogoFirma: 'Milano', corsoGdpr: 'si', allegatoA: 'si', statutoInviati: 'si', docIdentita: 'si' };
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: { 'users/ADMIN0001': { role: 'admin' },
  'anagrafiche/A2': sch({ cognome: 'VERDI', nome: 'LUCA', sesso: 'M', cf: 'VRDLCU85A01F205X', email: 'l@esempio.it', dataNascita: '01/01/1985', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA DUE 2' }),
  'incarichiPiva/I2': Object.assign({ id: 'I2', anaId: 'A2', nome: 'VERDI LUCA', oggetto: 'Laboratorio', struttura: 'Istituto Prova' }, base) } } });
const dump = pg => pg.evaluate(p => window.__fakefb.dump(p), FO);
async function apri(br, dir, id, opz){
  opz = opz || {};
  const ctx = await br.newContext({ viewport: opz.vp || { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme(id));
  if (opz.senzaLib) await ctx.route('**/gestionale-v*.js', r => r.abort());
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message.slice(0, 160)));
  pg.D = []; pg.on('dialog', d => { pg.D.push(d.message()); d.accept().catch(() => {}); });
  await pg.goto(BASE + dir + '/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk');
  await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  await pg.locator('.voce', { hasText: 'VERDI' }).click(); await pg.waitForTimeout(300);
  await pg.locator('.inc-riga').first().click(); await pg.waitForTimeout(400);
  return { ctx, pg, E };
}
const testo = pg => pg.evaluate(() => document.body.innerText.replace(/rev 1[3-9] · \d\d[a-z]{3}\d\d/g, 'REV').replace(/\s+/g, ' '));
const pulsanti = pg => pg.$$eval('button', bs => bs.map(b => [b.innerText.trim(), b.getAttribute('data-col') || '', getComputedStyle(b).backgroundColor, b.id].join('|')));
const registro = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('spazioireos_errori') || '[]'));
async function salvaStruttura(pg, v){
  const inp = pg.locator('[data-inc="struttura"]');
  await inp.fill(v); await inp.dispatchEvent('change'); await pg.waitForTimeout(250);
  await pg.click('#btnSalva'); await pg.waitForTimeout(1500);
}
const pdfFinto = (n, sem) => { const h = Buffer.from('%PDF-1.4\n% documento di prova INVENTATO\n'); const b = Buffer.alloc(n); for (let i = 0; i < n; i++) b[i] = (i * 7 + sem) % 251; h.copy(b); return b; };
async function scegliFileDa(pg, sel, nome, buf, mime){ const fc = pg.waitForEvent('filechooser'); await pg.click(sel); const f = await fc; await f.setFiles({ name: nome, mimeType: mime || 'application/pdf', buffer: buf }); await pg.waitForTimeout(500); }
const reg = async pg => { const d = await dump(pg); return Object.keys(d).filter(k => k.indexOf('registro/') === 0).map(k => d[k]).sort((a, b) => ((a.quando && a.quando.__ts) || 0) - ((b.quando && b.quando.__ts) || 0)); };
const ultima = async pg => { const r = await reg(pg); return r[r.length - 1] || {}; };
const attesa = pg => pg.evaluate(() => { try { return JSON.parse(localStorage.getItem('spazioireos_registro_attesa') || '[]').length; } catch (e) { return -1; } });
async function campo(pg, k, v){ const el = pg.locator('[data-inc="' + k + '"]'); await el.fill(v); await el.dispatchEvent('change'); await pg.waitForTimeout(200); }
async function salva(pg){ await pg.click('#btnSalva'); await pg.waitForTimeout(1500); }
(async () => {
  const br = await chromium.launch();
  const REVF = (fs.readFileSync(path.join(__dirname, '..', 'corpo.js'), 'utf8').match(/var REV = "(rev \d+)"/) || [])[1];
  const V = await apri(br, 'tpiva13', 't13'); const A = await apri(br, 'tpiva', 't14'); const pg = A.pg;
  T('G01 targhetta ' + REVF + ' e libreria comune v2 o più nuova', (await pg.innerText('body')).indexOf(REVF + ' · ' + (fs.readFileSync(path.join(__dirname, '..', 'corpo.js'), 'utf8').match(/var REV_DATA = "(\w+)"/) || [])[1]) >= 0 && /^v[2-9]$/.test(await pg.evaluate(() => window.GSI && GSI.versione)));   /* dalla rev 15: v3, data letta dal file */
  const t13 = await testo(V.pg), t14 = await testo(pg);
  T('G02 stessa pagina della rev 13 (salvo la targhetta)', t13 === t14, t13.length + ' / ' + t14.length);
  const p13 = (await pulsanti(V.pg)).join('\n'), p14 = (await pulsanti(pg)).join('\n');
  T('G03 stessi pulsanti, stessi colori', p13 === p14);
  // 1) modifica
  await campo(pg, 'struttura', 'Istituto Nuovo'); await campo(pg, 'tariffa', '25'); await salva(pg);
  let d = await dump(pg), x = await ultima(pg);
  T('R01 incarico salvato come prima', d['incarichiPiva/I2'].struttura === 'Istituto Nuovo' && d['incarichiPiva/I2'].tariffa === 25);
  T('R02 riga «modifica incarico» con persona e incarico', (await reg(pg)).length === 1 && x.app === 'Titolari P.IVA' && x.rev === REVF && x.azione === 'modifica incarico' && x.oggetto.nome === 'VERDI LUCA' && x.oggetto.incarico === 'Laboratorio (dal 12/10/2026 al 11/06/2027)' && x.oggetto.id === 'I2', JSON.stringify(x.oggetto));
  T('R03 campi per intero con le etichette: struttura e tariffa', JSON.stringify(x.campi) === JSON.stringify([{ c: 'Struttura (nome istituto / centro)', p: 'Istituto Prova', d: 'Istituto Nuovo' }, { c: 'Tariffa oraria €', p: '23,5', d: '25' }]), JSON.stringify(x.campi));
  T('R04 chi e quando', x.uid === 'ADMIN0001' && x.chi === ADMIN && x.quando && typeof x.quando.__ts === 'number');
  // 2) scelta scritta in parole
  await pg.selectOption('[data-inc="regime"]', 'ord'); await pg.waitForTimeout(200); await salva(pg); x = await ultima(pg);
  T('R05 le scelte si scrivono in parole (forfettario → ordinario)', JSON.stringify(x.campi) === JSON.stringify([{ c: 'Regime fiscale', p: 'forfettario', d: 'ordinario' }]), JSON.stringify(x.campi));
  // 3) nuovo incarico
  await pg.click('#btnNuovoInc'); await pg.waitForTimeout(300); await campo(pg, 'oggetto', 'Doposcuola'); await campo(pg, 'dataAvvio', '01/01/2027'); await campo(pg, 'dataConclusione', '30/06/2027'); await salva(pg);
  x = await ultima(pg);
  T('R06 nuovo incarico: azione «nuovo incarico», solo i campi scritti (con i valori di partenza)', x.azione === 'nuovo incarico' && x.campi.some(c => c.c === "Oggetto dell'incarico" && c.p === '' && c.d === 'Doposcuola') && !x.campi.some(c => c.d === '') && /Doposcuola \(dal 01\/01\/2027 al 30\/06\/2027\)/.test(x.oggetto.incarico), JSON.stringify(x.campi).slice(0, 240));
  const nuovoId = x.oggetto.id;
  // 4) eliminazione: tutti i valori che aveva
  await pg.click('.inc.aperto [data-elimina]'); await pg.waitForTimeout(300); await salva(pg);
  x = await ultima(pg);
  T('R07 incarico eliminato: riga con tutti i valori che aveva (per recuperarlo)', x.azione === 'incarico eliminato' && x.oggetto.id === nuovoId && x.campi.some(c => c.c === "Oggetto dell'incarico" && c.p === 'Doposcuola' && c.d === '') && !x.campi.some(c => c.p === ''), JSON.stringify(x.campi).slice(0, 200));
  // 5) documenti firmati
  await pg.locator('.inc-riga').first().click(); await pg.waitForTimeout(400);
  await scegliFileDa(pg, '.inc.aperto [data-allega]', 'Contratto VERDI.pdf', pdfFinto(30000, 2)); await pg.fill('#allNote', 'firmato'); await pg.click('#allOk'); await pg.waitForTimeout(2500);
  x = await ultima(pg);
  T('R08 documento allegato: nome, tipo, incarico, dimensione, impronta (il file no)', x.azione === 'documento firmato allegato' && x.oggetto.documento === 'Contratto VERDI.pdf' && x.campi.some(c => c.c === 'Documento' && c.d === 'Contratto VERDI.pdf') && x.campi.some(c => c.c === 'Impronta SHA-256' && /^[0-9a-f]{64}$/.test(c.d)) && x.campi.some(c => c.c === 'Che documento è' && c.d === 'contratto firmato') && JSON.stringify(x).length < 3000, JSON.stringify(x.campi).slice(0, 260));
  await pg.locator('.all-riga', { hasText: 'Contratto VERDI' }).first().locator('[data-alldati]').click(); await pg.waitForTimeout(300);
  await pg.selectOption('#allTipo', 'altro'); await pg.fill('#allNote', 'firmato digitalmente'); await pg.click('#allOk'); await pg.waitForTimeout(1200);
  x = await ultima(pg);
  T('R09 dati del documento cambiati: solo ciò che è cambiato', x.azione === 'dati del documento cambiati' && JSON.stringify(x.campi) === JSON.stringify([{ c: 'Che documento è', p: 'contratto firmato', d: 'altro documento' }, { c: 'Note', p: 'firmato', d: 'firmato digitalmente' }]), JSON.stringify(x.campi));
  await pg.locator('.all-riga', { hasText: 'Contratto VERDI' }).first().locator('[data-allelimina]').click(); await pg.waitForTimeout(1200);
  x = await ultima(pg);
  T('R10 documento eliminato: riga con i suoi dati', x.azione === 'documento firmato eliminato' && x.campi.some(c => c.c === 'Documento' && c.p === 'Contratto VERDI.pdf' && c.d === '') && x.campi.some(c => c.c === 'Allegato il'), JSON.stringify(x.campi).slice(0, 220));
  // 6) registro rifiutato
  const n0 = (await reg(pg)).length;
  await pg.evaluate(() => { __fakefb.deny = [{ coll: 'registro', op: 'write' }]; });
  if (!(await pg.$('.inc.aperto [data-inc="note"]'))) { await pg.locator('.inc-riga').first().click(); await pg.waitForTimeout(300); } await campo(pg, 'note', 'nota uno'); await pg.click('#btnSalva');
  const avv = await pg.waitForSelector('text=Registro delle modifiche non scritto', { timeout: 15000 }).then(() => true, () => false);
  d = await dump(pg);
  T('A01 registro rifiutato: incarico salvato, riga in attesa, avviso', d['incarichiPiva/I2'].note === 'nota uno' && (await reg(pg)).length === n0 && await attesa(pg) === 1 && avv);
  await pg.evaluate(() => { __fakefb.deny = null; }); await campo(pg, 'note', 'nota due'); await salva(pg);
  const r = await reg(pg);
  T('A02 al salvataggio dopo partono la riga in attesa (nota «scritta in ritardo») e la nuova', r.length === n0 + 2 && await attesa(pg) === 0 && r.some(z => /scritta in ritardo/.test(z.nota || '')));
  // 7) salvataggio fallito
  const n1 = (await reg(pg)).length;
  await pg.evaluate(() => { __fakefb.failWrites = true; }); await campo(pg, 'note', 'nota tre'); await salva(pg);
  T('A03 salvataggio non riuscito: nessuna riga, niente in attesa', (await reg(pg)).length === n1 && await attesa(pg) === 0 && pg.D.some(m => /NIENTE SALVATO/.test(m)));
  await pg.evaluate(() => { __fakefb.failWrites = false; });
  // 7b) ripristino da backup
  const bk = { __app: 'Titolari P.IVA', __schema: 1, __rev: 'rev 13', __creato: '2026-12-20T10:00:00.000Z', incarichi: [Object.assign({ id: 'I2', anaId: 'A2', nome: 'VERDI LUCA', oggetto: 'Laboratorio', struttura: 'Istituto Prova' }, base)] };
  { const fc = pg.waitForEvent('filechooser'); await pg.click('#btnRipr'); const f = await fc; await f.setFiles({ name: 'bk.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(bk)) }); await pg.waitForTimeout(2500); }
  x = await ultima(pg);
  T('R11 ripristino: riga «ripristino da backup» con la data e quanti incarichi', x.azione === 'ripristino da backup' && x.nCampi === 1 && /backup del 20\/12\/2026/.test(x.oggetto.nome) && /1 incarico riscritto/.test(x.nota || ''), JSON.stringify(x));
  // 8) senza libreria
  const Z = await apri(br, 'tpiva', 't14b', { senzaLib: true }); await campo(Z.pg, 'struttura', 'Istituto Z'); await salva(Z.pg);
  T('S01 senza la libreria: salva come prima, nessuna riga, nessun errore', (await dump(Z.pg))['incarichiPiva/I2'].struttura === 'Istituto Z' && (await reg(Z.pg)).length === 0 && Z.E.length === 0, Z.E.join(' | '));
  const M = await apri(br, 'tpiva', 't14c', { vp: { width: 390, height: 844 } });
  T('S02 390px senza scorrimento laterale', await M.pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  T('S03 nessun errore di pagina', A.E.length === 0 && V.E.length === 0 && M.E.length === 0, A.E.join(' | '));
  await br.close();
  console.log('\nTitolari P.IVA ' + REVF + ': ' + P + ' superati, ' + F + ' falliti'); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
