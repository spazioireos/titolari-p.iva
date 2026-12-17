/* Collaudo rev 2 di TITOLARI DI PARTITA IVA (dati INVENTATI): documenti firmati allegati (collection «allegatiPiva», pezzi in «parti»).
   Banco comune 8340 (cartella tpiva/), finta Firebase.  Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev2.cjs [porta] [cartella-png] */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const PNG = process.argv[3] || '';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const scheda = (x) => { const o = { codice: '', dip: false, col: false, piva: false, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const INC = (id, ogg, av) => ({ id, anaId: 'A1', nome: 'ROSSI ANNA', oggetto: ogg, qualifica: '', ambito: '', struttura: 'CAG PROVA', luogo: '', dataContratto: '', dataAvvio: av, dataConclusione: '30/06/2027',
  tipoComp: 'ora', tariffa: 25, monteOre: 100, importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1 });
const DOCS = {
  'anagrafiche/A1': scheda({ cognome: 'ROSSI', nome: 'ANNA', piva: true, partitaIva: '01234567897', cf: 'RSSNNA90A41F205X' }),
  'anagrafiche/A2': scheda({ cognome: 'VERDI', nome: 'LUCA', piva: true, partitaIva: '01234567897', cf: 'VRDLCU80A01F205X' }),
  'incarichiPiva/I1': INC('I1', 'Laboratorio di musica', '01/09/2026'), 'incarichiPiva/I2': INC('I2', 'Consulenza grafica', '01/01/2027')
};
const seme = (id, extra) => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: Object.assign({ 'users/ADMIN0001': { role: 'admin', name: 'AMMINISTRAZIONE' } }, DOCS, extra || {}) } });
async function apri(br, id, opz){
  opz = opz || {};
  const ctx = await br.newContext({ viewport: opz.vp || { width: 1400, height: 950 }, acceptDownloads: true });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x.s; if (x.cfg) window.__fakefb = x.cfg; }, { s: seme(id, opz.extra), cfg: opz.cfg || null });
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message.slice(0, 160)));
  pg.__risp = []; pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); const r = pg.__risp.length ? pg.__risp.shift() : true; (r ? d.accept() : d.dismiss()).catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail, #btnSalva', { timeout: 15000 });
  if (await pg.$('#lgMail')) { await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva', { timeout: 15000 }); }
  await pg.waitForTimeout(700); return { ctx, pg, E };
}
const dump = pg => pg.evaluate(p => __fakefb.dump(p), FO);
const allDB = async pg => { const d = await dump(pg); const m = {}, p = {}; Object.keys(d).forEach(k => { let r; if ((r = /^allegatiPiva\/([^/]+)$/.exec(k))) m[r[1]] = d[k]; else if ((r = /^allegatiPiva\/([^/]+)\/parti\/(\d+)$/.exec(k))) (p[r[1]] = p[r[1]] || []).push(d[k]); }); return { m, p, d }; };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const pdfFinto = (n, sem) => { const h = Buffer.from('%PDF-1.4\n% documento di prova INVENTATO\n'); const b = Buffer.alloc(n); for (let i = 0; i < n; i++) b[i] = (i * 7 + sem) % 251; h.copy(b); return b; };
async function scegliFileDa(pg, sel, nome, buf, mime){ const fc = pg.waitForEvent('filechooser'); await pg.click(sel); const f = await fc; await f.setFiles({ name: nome, mimeType: mime || 'application/pdf', buffer: buf }); await pg.waitForTimeout(500); }
async function apriRossi(pg){ await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300); }
(async () => {
  const br = await chromium.launch();
  const A = await apri(br, 'tp2a'); const pg = A.pg;
  T('R01 targhetta rev 2 o successiva', (m => m && +m[1] >= 2)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))), await pg.innerText('.testa .rev'));
  await apriRossi(pg);
  let sc = await pg.innerText('#scheda');
  T('R02 scheda della persona: «📎 Documenti firmati (0)», pulsante «Allega contratto firmato», «Nessun documento allegato»', /📎 Documenti firmati \(0\)/.test(sc) && /Nessun documento allegato/.test(sc) && !!(await pg.$('[data-allega="A1"][data-allinc=""]')));
  /* incarico aperto */
  await pg.locator('.inc-riga', { hasText: 'Laboratorio di musica' }).click(); await pg.waitForTimeout(300);
  T('R03 incarico aperto: riquadro «Documenti firmati di questo incarico (0)» e pulsante per allegare a questo incarico', /Documenti firmati di questo incarico \(0\)/.test(await pg.innerText('.inc.aperto')) && !!(await pg.$('.inc.aperto [data-allega="A1"][data-allinc="I1"]')));
  /* tipo di file sbagliato, vuoto, troppo grande */
  pg.__dial = []; await scegliFileDa(pg, '.inc.aperto [data-allinc="I1"]', 'virus.exe', Buffer.from('MZ'), 'application/octet-stream');
  T('R04 file .exe rifiutato con il motivo, nessun modulo', /si allegano solo PDF/.test(pg.__dial[0] || '') && !(await pg.$('#allOk')), pg.__dial[0]);
  pg.__dial = []; await scegliFileDa(pg, '.inc.aperto [data-allinc="I1"]', 'vuoto.pdf', Buffer.alloc(0));
  T('R05 file vuoto rifiutato', /è vuoto/.test(pg.__dial[0] || ''), pg.__dial[0]);
  pg.__dial = []; await scegliFileDa(pg, '.inc.aperto [data-allinc="I1"]', 'enorme.pdf', Buffer.alloc(10 * 1024 * 1024 + 1, 65));
  T('R06 file oltre 10 MB rifiutato con la dimensione', /il massimo è 10 MB/.test(pg.__dial[0] || ''), pg.__dial[0]);
  T('R07 nessuna scrittura in «allegatiPiva» dopo i rifiuti', Object.keys((await allDB(pg)).d).filter(k => /^allegatiPiva/.test(k)).length === 0);
  /* allegato piccolo dall'incarico */
  const f1 = pdfFinto(40000, 3);
  await scegliFileDa(pg, '.inc.aperto [data-allinc="I1"]', 'Contratto ROSSI firmato.pdf', f1);
  const mod = await pg.innerText('#modale-corpo');
  T('R08 modulo: persona, nome del file e dimensione; incarico già scelto (I1); tipo «contratto firmato»; caselle gialle', /ROSSI ANNA/.test(mod) && /Contratto ROSSI firmato\.pdf/.test(mod) && /39 KB/.test(mod) && await pg.inputValue('#allInc') === 'I1' && await pg.inputValue('#allTipo') === 'contratto' &&
    (await pg.$eval('#allTipo', e => getComputedStyle(e).backgroundColor)) === 'rgb(255, 253, 231)', mod.replace(/\n/g, ' ').slice(0, 200));
  { const st = await pg.$eval('#allOk', b => { const c = getComputedStyle(b); return c.backgroundColor + ' ' + c.color; });   /* dalla rev 8: anche i Salva dei riquadri sono rossi con la scritta gialla */
    if (st !== 'rgb(225, 6, 0) rgb(255, 230, 0)' && !/^rgb\(/.test(st)) T('R08b colore del pulsante del modulo', false, st);
    else if (/rev ([0-9]+)/.exec(await pg.innerText('.testa .rev'))[1] >= 8) T('R08b pulsante «⬆ Carica nell\'archivio» rosso vivo con scritta gialla (rev 8)', st === 'rgb(225, 6, 0) rgb(255, 230, 0)', st); }
  await pg.fill('#allNote', 'firmato digitalmente il 31/08'); await pg.click('#allOk'); await pg.waitForTimeout(1200);
  let db = await allDB(pg); let ids = Object.keys(db.m);
  const m1 = db.m[ids[0]];
  T('R09 caricato SUBITO nell\'archivio (senza 💾): una scheda con persona, incarico, tipo, nome, dimensione, impronta SHA-256', ids.length === 1 && m1.anaId === 'A1' && m1.incaricoId === 'I1' && m1.tipo === 'contratto' && m1.nomeFile === 'Contratto ROSSI firmato.pdf' && m1.byte === f1.length && m1.sha256 === sha(f1) && m1.mime === 'application/pdf' && m1.note === 'firmato digitalmente il 31/08' && m1.parti === 1, JSON.stringify(m1).slice(0, 250));
  T('R10 un pezzo, e il pezzo è il file intero', (db.p[ids[0]] || []).length === 1 && Buffer.from(db.p[ids[0]][0].b64, 'base64').equals(f1));
  T('R11 il 💾 resta spento (l\'allegato non passa dal salvataggio)', await pg.$eval('#btnSalva', b => b.disabled));
  sc = await pg.innerText('#scheda');
  T('R12 a video: riga grigia nella persona e nell\'incarico, «📎 1» nella riga dell\'incarico', /📎 Documenti firmati \(1\)/.test(sc) && /Documenti firmati di questo incarico \(1\)/.test(sc) && /📎 1/.test(await pg.innerText('.inc.aperto .inc-riga')) &&
    (await pg.$eval('.all-riga', e => getComputedStyle(e).backgroundColor)) === 'rgb(241, 245, 249)', sc.replace(/\n/g, ' ').slice(0, 300));
  /* file grande in più pezzi, dalla persona, senza incarico */
  const f2 = pdfFinto(1100000, 9);
  await scegliFileDa(pg, '[data-allega="A1"][data-allinc=""]', 'Proroga ROSSI.pdf', f2);
  T('R13 dalla persona l\'incarico parte da «nessun incarico in particolare»', await pg.inputValue('#allInc') === '');
  await pg.selectOption('#allTipo', 'modifica'); await pg.click('#allOk'); await pg.waitForTimeout(2500);
  db = await allDB(pg); const id2 = Object.keys(db.m).find(k => db.m[k].nomeFile === 'Proroga ROSSI.pdf');
  const pz = (db.p[id2] || []).sort((a, b) => a.i - b.i);
  T('R14 file da 1,1 MB in 3 pezzi (ognuno sotto 1 MB), ricomposti = file originale', db.m[id2] && db.m[id2].parti === 3 && pz.length === 3 && pz.every(x => x.b64.length <= 700000) && Buffer.from(pz.map(x => x.b64).join(''), 'base64').equals(f2), db.m[id2] && db.m[id2].parti);
  /* scarica e apri */
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.locator('.all-riga', { hasText: 'Proroga ROSSI' }).first().locator('[data-allscarica]').click()]);
  const fd = path.join(OUT, 'scaricato.pdf'); await dl.saveAs(fd);
  T('R15 «⬇ Scarica»: stesso nome e stessi byte del file caricato', dl.suggestedFilename() === 'Proroga ROSSI.pdf' && fs.readFileSync(fd).equals(f2), dl.suggestedFilename());
  await pg.waitForTimeout(400);
  /* Chromium senza schermo non ha il visore PDF: il PDF aperto nella scheda nuova arriva come scaricamento dalla scheda nuova (blob:) */
  let popDl = null; const popP = A.ctx.waitForEvent('page', { timeout: 15000 }).then(p => { p.on('download', d => { popDl = d; }); return p; });
  await pg.locator('.all-riga', { hasText: 'Contratto ROSSI firmato' }).first().locator('[data-allapri]').click(); const pop = await popP;
  for (let k = 0; k < 40 && !popDl && !/^blob:/.test(pop.url()); k++) await pg.waitForTimeout(200);
  let okPop = /^blob:/.test(pop.url()); if (popDl){ const fp = path.join(OUT, 'aperto.pdf'); await popDl.saveAs(fp); okPop = /^blob:/.test(popDl.url()) && fs.readFileSync(fp).equals(f1); }
  T('R16 «👁 Apri» (PDF): la scheda nuova riceve il file dall\'archivio (stessi byte)', okPop, popDl ? popDl.url() : pop.url()); await pop.close();
  /* dati */
  await pg.waitForTimeout(300);
  await pg.locator('.all-riga', { hasText: 'Proroga ROSSI' }).first().locator('[data-alldati]').click(); await pg.waitForTimeout(300);
  await pg.selectOption('#allInc', 'I2'); await pg.fill('#allNote', 'proroga al 2027'); await pg.click('#allOk'); await pg.waitForTimeout(800);
  db = await allDB(pg);
  T('R17 «✎ Dati»: agganciato all\'incarico I2 con la nota, i pezzi non cambiano', db.m[id2].incaricoId === 'I2' && db.m[id2].note === 'proroga al 2027' && /Consulenza grafica/.test(db.m[id2].incaricoDesc) && (db.p[id2] || []).length === 3);
  /* integrità: un pezzo alterato */
  await pg.evaluate(([p, k]) => { const d = __fakefb.dump(p); const x = d[k]; x.b64 = 'QUFB' + x.b64.slice(4); __fakefb.seed(p, { [k]: x }); }, [FO, 'allegatiPiva/' + id2 + '/parti/0001']);
  pg.__dial = []; await pg.locator('.all-riga', { hasText: 'Proroga ROSSI' }).first().locator('[data-allscarica]').click(); await pg.waitForTimeout(1500);
  T('R18 pezzo alterato nell\'archivio: non lo consegna e lo dice («impronta di controllo non torna»)', /impronta di controllo non torna/.test(pg.__dial[0] || ''), pg.__dial[0]);
  /* eliminazione */
  pg.__risp = [false]; pg.__dial = []; await pg.locator('.all-riga', { hasText: 'Proroga ROSSI' }).first().locator('[data-allelimina]').click(); await pg.waitForTimeout(400);
  T('R19 «🗑»: conferma che nomina file, tipo, persona; Annulla = resta', /ELIMINARE il documento «Proroga ROSSI\.pdf» \(proroga o modifica firmata/.test(pg.__dial[0] || '') && /di ROSSI ANNA/.test(pg.__dial[0] || '') && !!(await allDB(pg)).m[id2], pg.__dial[0]);
  pg.__risp = [true]; await pg.locator('.all-riga', { hasText: 'Proroga ROSSI' }).first().locator('[data-allelimina]').click(); await pg.waitForTimeout(800);
  db = await allDB(pg);
  T('R20 confermando: scheda e pezzi cancellati subito', !db.m[id2] && !db.p[id2] && Object.keys(db.m).length === 1);
  /* eliminare l'incarico: i documenti restano */
  pg.__risp = [false]; pg.__dial = []; await pg.click('.inc.aperto [data-elimina]'); await pg.waitForTimeout(300);
  T('R21 eliminando l\'incarico la domanda dice che i documenti allegati restano nella scheda della persona', /I 1 documenti firmati allegati a questo incarico NON si cancellano/.test(pg.__dial[0] || ''), pg.__dial[0]);
  /* backup con i documenti */
  pg.__risp = [true];
  const [db1] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#btnBackup')]); const fb = path.join(OUT, 'backup-rev2.json'); await db1.saveAs(fb);
  const bk = JSON.parse(fs.readFileSync(fb, 'utf8'));
  T('R22 backup con i documenti: schema 1, «allegati» con il file dentro (stessi byte)', bk.__schema === 1 && Array.isArray(bk.allegati) && bk.allegati.length === 1 && Buffer.from(bk.allegati[0].b64, 'base64').equals(f1), db1.suggestedFilename());
  pg.__risp = [false];
  const [db2] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#btnBackup')]); const fb2 = path.join(OUT, 'backup-rev2-senza.json'); await db2.saveAs(fb2);
  T('R23 rispondendo Annulla: backup senza i documenti', !('allegati' in JSON.parse(fs.readFileSync(fb2, 'utf8'))));
  /* backup con un documento rovinato rifiutato */
  const rotto = JSON.parse(JSON.stringify(bk)); rotto.allegati[0].byte = 5;
  const carica = async (nome, buf) => { const fcP = pg.waitForEvent('filechooser'); await pg.click('#btnRipr'); const f2b = await fcP; await f2b.setFiles({ name: nome, mimeType: 'application/json', buffer: buf }); await pg.waitForTimeout(1200); };
  pg.__dial = []; await carica('rotto.json', Buffer.from(JSON.stringify(rotto)));
  T('R24 backup con un documento che non torna con la sua dimensione: rifiutato, niente toccato', /Backup rifiutato/.test(pg.__dial[0] || '') && /non torna con la sua dimensione/.test(pg.__dial[0] || ''), pg.__dial[0]);
  /* ripristino: si cancellano i documenti dall'archivio e si rimettono dal backup */
  await pg.evaluate(p => { const d = __fakefb.dump(p); const keep = {}; Object.keys(d).forEach(k => { if (!/^allegatiPiva/.test(k)) keep[k] = d[k]; }); __fakefb.reset(p); __fakefb.seed(p, keep); }, FO);
  await pg.click('#btnRileggi2'); await pg.waitForTimeout(800);
  pg.__risp = [true, true, true]; pg.__dial = []; await carica('buono.json', fs.readFileSync(fb)); await pg.waitForTimeout(1500);
  db = await allDB(pg); const idr = Object.keys(db.m)[0];
  T('R25 ripristino: la domanda conta i documenti; il documento torna con i suoi pezzi e gli stessi byte', /1 documenti firmati \(1 da rimettere/.test(pg.__dial[0] || '') && idr === bk.allegati[0].id && Buffer.from(db.p[idr].map(x => x.b64).join(''), 'base64').equals(f1) && db.m[idr].sha256 === sha(f1), pg.__dial.join(' | ').slice(0, 300));
  pg.__risp = [true, true, true]; pg.__dial = []; await carica('buono.json', fs.readFileSync(fb)); await pg.waitForTimeout(1200);
  db = await allDB(pg);
  T('R26 ripristinando di nuovo: niente doppioni (0 da rimettere)', Object.keys(db.m).length === 1 && /0 da rimettere/.test(pg.__dial[0] || ''), pg.__dial[0]);
  T('R27 zero errori di pagina', A.E.length === 0, A.E.join(' | '));
  if (PNG){ await apriRossi(pg); await pg.locator('.inc-riga', { hasText: 'Laboratorio di musica' }).click(); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(PNG, 'tp2-1400.png'), fullPage: true }); }
  await A.ctx.close();
  /* scrittura che cade a metà: i pezzi già scritti si tolgono */
  const B = await apri(br, 'tp2b', { cfg: { deny: [{ re: '^allegatiPiva/[^/]+$', op: 'write' }] } });
  await apriRossi(B.pg); B.pg.__dial = [];
  await scegliFileDa(B.pg, '[data-allega="A1"][data-allinc=""]', 'Prova linea.pdf', pdfFinto(900000, 1)); await B.pg.click('#allOk'); await B.pg.waitForTimeout(2500);
  const dbB = await allDB(B.pg);
  T('R28 se la scheda non arriva: «NON allegato», i pezzi già scritti tolti, niente a metà', /Documento NON allegato/.test(B.pg.__dial[0] || '') && /non è rimasto niente a metà/.test(B.pg.__dial[0] || '') && Object.keys(dbB.d).filter(k => /^allegatiPiva/.test(k)).length === 0, B.pg.__dial[0]);
  T('R29 il modulo resta aperto per riprovare', !!(await B.pg.$('#allOk')) && !(await B.pg.$eval('#allOk', b => b.disabled)));
  await B.ctx.close();
  /* lettura negata (regole nuove non ancora pubblicate): il resto funziona */
  const C = await apri(br, 'tp2c', { cfg: { deny: [{ coll: 'allegatiPiva', op: 'read' }] } });
  await apriRossi(C.pg);
  const scC = await C.pg.innerText('#scheda');
  T('R30 lettura dei documenti negata: incarichi visibili, avviso rosso che chiede se le regole nuove sono pubblicate', /Incarichi \(2\)/.test(scC) && /Non riesco a leggere i documenti allegati: il database ha negato il permesso \(le regole nuove sono pubblicate in console\?\)/.test(scC), scC.replace(/\n/g, ' ').slice(0, 300));
  C.pg.__dial = []; await C.pg.click('[data-allega="A1"][data-allinc=""]'); await C.pg.waitForTimeout(400);
  T('R31 e «Allega» lo dice invece di caricare', /non si può allegare niente/.test(C.pg.__dial[0] || ''), C.pg.__dial[0]);
  T('R32 zero errori di pagina (casi di errore)', B.E.length === 0 && C.E.length === 0, B.E.concat(C.E).join(' | '));
  await C.ctx.close();
  /* incarico non salvato e telefono */
  const D = await apri(br, 'tp2d', { vp: { width: 390, height: 844 }, extra: { 'allegatiPiva/AX1': { id: 'AX1', anaId: 'A1', nome: 'ROSSI ANNA', incaricoId: 'I1', incaricoDesc: 'Laboratorio di musica', tipo: 'contratto', note: 'nota di prova piuttosto lunga per vedere che vada a capo', nomeFile: 'Un nome di file molto lungo senza spazi_contratto_firmato_digitalmente_versione_definitiva.pdf.p7m', mime: 'application/pkcs7-mime', byte: 4, sha256: '', caricato: 1765700000000, da: ADMIN, parti: 1 }, 'allegatiPiva/AX1/parti/0000': { i: 0, b64: 'QUJDRA==' } } });
  await apriRossi(D.pg);
  T('R33 un .p7m non ha «👁 Apri» ma ha «⬇ Scarica»', !(await D.pg.$('[data-allapri="AX1"]')) && !!(await D.pg.$('[data-allscarica="AX1"]')));
  await D.pg.click('#btnNuovoInc'); await D.pg.waitForTimeout(300);
  T('R34 incarico nuovo non salvato: «Salva prima l\'incarico col 💾»', /Salva prima l'incarico col 💾/.test(await D.pg.innerText('.inc.aperto')));
  T('R35 a 390px niente scorrimento laterale, nome lunghissimo dentro lo schermo', (await D.pg.evaluate(() => document.documentElement.scrollWidth)) <= 390, await D.pg.evaluate(() => document.documentElement.scrollWidth));
  const piccole = await D.pg.evaluate(() => Array.from(document.querySelectorAll('.all-riga *, .inc-all *')).filter(e => e.childNodes.length && Array.from(e.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12.5).length);
  T('R36 nessuna scritta sotto i 12,5px nei riquadri nuovi', piccole === 0, piccole);
  if (PNG) await D.pg.screenshot({ path: path.join(PNG, 'tp2-390.png'), fullPage: true });
  T('R37 zero errori di pagina (telefono)', D.E.length === 0, D.E.join(' | '));
  await D.ctx.close(); await br.close();
  console.log('\n=== tp-rev2: ' + P + ' superati, ' + F + ' falliti ===');
})().catch(e => { console.error(e); process.exit(1); });
