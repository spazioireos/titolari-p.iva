/* Collaudo rev 11 di TITOLARI DI PARTITA IVA (dati INVENTATI): colori dei pulsanti uguali alle altre app (Excel verde RAL 6037, Word blu RAL 5005,
   cancellare rosso #960018, Annulla morello, gli altri tortora con scritta morello e un'icona accanto al nome). Confronto con la rev 10 (/tpiva10/).
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev11.cjs [porta]
   /tpiva10/ = localizza.py su `git show 2b7a46b:index.html` (rev 10). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const PNG = process.argv[3] || '';
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const sch = x => { const o = { codice: '', dip: false, col: false, piva: true, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '01234567897', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const I1 = { id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Laboratorio', qualifica: 'EDUCATORE', ambito: '', struttura: 'CENTRO DI PROVA', luogo: '', dataContratto: '07/10/2026', dataAvvio: '12/10/2026', dataConclusione: '11/06/2027',
  tipoComp: 'ora', tariffa: 23.5, monteOre: 100, importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1, luogoFirma: 'Milano', corsoGdpr: 'si', allegatoA: 'si', statutoInviati: 'si', docIdentita: 'si' };
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: { 'users/ADMIN0001': { role: 'admin' },
  'anagrafiche/A1': sch({ cognome: 'ROSSI', nome: 'ANNA', sesso: 'F', cf: 'RSSNNA90A41F205X', email: 'a@esempio.it', dataNascita: '05/03/1990', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA UNO 1' }), 'incarichiPiva/I1': I1 } } });
const pdfFinto = (n, sem) => { const h = Buffer.from('%PDF-1.4\n% documento di prova INVENTATO\n'); const b = Buffer.alloc(n); for (let i = 0; i < n; i++) b[i] = (i * 7 + sem) % 251; h.copy(b); return b; };
const dump = pg => pg.evaluate(p => window.__fakefb.dump(p), FO);
const schede = async pg => Object.keys(await dump(pg)).filter(k => /^allegatiPiva\/[^/]+$/.test(k));
const stileDi = (pg, sel) => pg.$eval(sel, b => { const c = getComputedStyle(b), r = b.getBoundingClientRect(); return { bg: c.backgroundColor, col: c.color, bc: c.borderTopColor, bw: c.borderTopWidth, fw: c.fontWeight, fs: c.fontSize, br: c.borderTopLeftRadius, h: Math.round(r.height), dis: b.disabled }; });
/* posizione del pulsante dentro la finestra: distanza dall'alto e dalla destra del riquadro, e se è davvero lui al suo centro (non coperto) */
const posMod = (pg, sel) => pg.$eval(sel, b => { const c = document.getElementById('modale-corpo').getBoundingClientRect(), r = b.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2, el = document.elementFromPoint(x, y);
  return { dTop: Math.round(r.top - c.top), dDestra: Math.round(c.right - r.right), dFondo: Math.round(c.bottom - r.bottom), top: Math.round(r.top), dentroVista: r.left >= 0 && r.right <= window.innerWidth, libero: !!el && (el === b || b.contains(el)), inTitolo: !!b.closest('.mod-tit-riga'), inAzioni: !!b.closest('.mod-azioni') }; });
async function entra(br, dir, id, w){
  const ctx = await br.newContext({ viewport: { width: w || 1280, height: 900 }, deviceScaleFactor: PNG ? 2 : 1 });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme(id));
  const pg = await ctx.newPage(); pg.E = []; pg.D = []; pg.on('pageerror', e => pg.E.push(e.message.slice(0, 160))); pg.on('dialog', d => { pg.D.push(d.message()); d.accept().catch(() => {}); });
  await pg.goto(BASE + dir + '/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300);
  return { ctx, pg };
}
async function apriAllega(pg, nome, buf){ const fc = pg.waitForEvent('filechooser'); await pg.click('[data-allega="A1"][data-allinc=""]'); await (await fc).setFiles({ name: nome, mimeType: 'application/pdf', buffer: buf }); await pg.waitForTimeout(600); }
const st = (pg, sel) => pg.$eval(sel, b => { const c = getComputedStyle(b); return { bg: c.backgroundColor, col: c.color, col_: b.getAttribute('data-col') }; });
const visibili = pg => pg.$$eval('button', bs => bs.filter(b => b.offsetParent).map(b => b.innerText.replace(/\s+/g, ' ').trim()));
const ICONE = [['🚪 Esci', 'Esci'], ['↩️ Chiudi', 'Chiudi'], ['🔑 Entra come amministratore', 'Entra come amministratore'], ['🔄 Rileggi', '↻ Rileggi'], ['📝 Dati', '✎ Dati'], ['👁️ Apri', '👁 Apri'], ['⬇️ Scarica', '⬇ Scarica']];
const comeRev10 = t => { ICONE.forEach(([n, v]) => { if (t === n) t = v; }); return t; };
const VERDE = 'rgb(0, 139, 41)', BLU = 'rgb(21, 72, 137)', ROSSO = 'rgb(150, 0, 24)', TORT = 'rgb(216, 205, 176)', MOR = 'rgb(91, 42, 107)', BIANCO = 'rgb(255, 255, 255)', GIALLO = 'rgb(255, 230, 0)';
async function prepara(pg){
  await pg.locator('.inc-riga', { hasText: 'Laboratorio' }).first().click(); await pg.waitForTimeout(400);
  await pg.selectOption('[data-inc="regime"]', 'ord'); await pg.waitForTimeout(400);
  await apriAllega(pg, 'Contratto prova.pdf', pdfFinto(30000, 3)); await pg.click('#allOk'); await pg.waitForTimeout(1200);
}
(async () => {
  const br = await chromium.launch();
  const A = await entra(br, 'tpiva10', 'tp11a'); await prepara(A.pg); const t10 = await visibili(A.pg);
  T('R00 rev 10 (prima): nessun data-col, «Esci» senza icona', !(await A.pg.$('button[data-col]')) && t10.includes('Esci'), t10.join(' | '));
  await A.ctx.close();
  const B = await entra(br, 'tpiva', 'tp11b'); const pg = B.pg; await prepara(pg); const t11 = await visibili(pg);
  T('R01 targhetta rev 11 o successiva', (m => m && +m[1] >= 11)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))), await pg.innerText('.testa .rev'));
  T('R02 stessi pulsanti della rev 10, cambiano solo le icone volute', JSON.stringify(t11.map(comeRev10)) === JSON.stringify(t10), t11.join(' | '));
  T('R03 ogni pulsante visibile ha il suo colore (data-col)', await pg.$$eval('button', bs => bs.filter(b => b.offsetParent).every(b => b.hasAttribute('data-col'))));
  const ex = await st(pg, '#btnExcel'), mo = await st(pg, '#btnModello'), ge = await st(pg, '[data-genera]');
  T('R04 Excel verde RAL 6037 con scritta bianca', ex.bg === VERDE && ex.col === BIANCO, JSON.stringify(ex));
  T('R05 «📎 Modello Word» e «📄 Genera contratto» blu RAL 5005 con scritta bianca', mo.bg === BLU && ge.bg === BLU && mo.col === BIANCO && ge.col === BIANCO, JSON.stringify([mo, ge]));
  const el = await st(pg, '[data-elimina]'), ea = await st(pg, '[data-allelimina]');
  T('R06 «🗑 Elimina incarico» e 🗑 del documento rossi #960018 con scritta bianca', el.bg === ROSSO && ea.bg === ROSSO && el.col === BIANCO, JSON.stringify([el, ea]));
  const tort = ['#btnSegn', '#btnBackup', '#btnRipr', '#btnRileggi2', '#btnEsci', '#btnNuovoInc', '[data-allega][data-allinc=""]', '[data-alldati]', '[data-allscarica]', '[data-allapri]'];
  const ts = []; for (const s of tort) ts.push(await st(pg, s));
  T('R07 gli altri tortora con scritta morello (10 pulsanti)', ts.every(x => x.bg === TORT && x.col === MOR), JSON.stringify(ts.map(x => x.bg + '/' + x.col)));
  const sa = await st(pg, '#btnSalva'), an = await st(pg, '[data-annulla]');
  T('R08 restano come prima: 💾 Salva rosso acceso, «↶ Annulla le modifiche» morello con scritta gialla', sa.bg === 'rgb(225, 6, 0)' && sa.col_ === 'keep' && an.bg === MOR && an.col === GIALLO && an.col_ === 'keep', JSON.stringify([sa, an]));
  T('R09 l\'elenco delle persone resta com\'era', (await st(pg, '.voce')).col_ === 'keep');
  T('R10 icone accanto ai nomi', ['🚪 Esci', '🔄 Rileggi', '📝 Dati', '👁️ Apri', '⬇️ Scarica'].every(x => t11.includes(x)), t11.join(' | '));
  const pS = await pg.evaluate(() => { const b = document.getElementById('btnSalva'), r = b.getBoundingClientRect(); return { ultimo: b.parentNode.lastElementChild === b, destra: Math.round(innerWidth - r.right), top: Math.round(r.top), largo: document.documentElement.scrollWidth <= innerWidth }; });
  T('R11 💾 Salva ancora ultimo in alto a destra, nessuno scorrimento laterale (1280)', pS.ultimo && pS.destra < 40 && pS.top < 60 && pS.largo, JSON.stringify(pS));
  const n0 = pg.D.length; pg.removeAllListeners('dialog'); pg.on('dialog', d => { pg.D.push(d.message()); d.dismiss().catch(() => {}); });
  await pg.click('[data-elimina]'); await pg.waitForTimeout(400);
  T('R12 «🗑 Elimina incarico» chiede ancora conferma (annullando l\'incarico resta)', pg.D.length > n0 && !!(await pg.$('[data-elimina]')), pg.D.slice(n0).join(' / ').slice(0, 120));
  const [dx] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#btnExcel')]);
  T('R13 «📊 Excel» scarica ancora', /\.xlsx$/.test(dx.suggestedFilename()), dx.suggestedFilename());
  await pg.click('#btnSegn'); await pg.waitForTimeout(300); const ch = await st(pg, '#btnChiudiMod');
  T('R14 «↩️ Chiudi» tortora e chiude la finestra', ch.bg === TORT && (await pg.innerText('#btnChiudiMod')).trim() === '↩️ Chiudi', JSON.stringify(ch));
  await pg.click('#btnChiudiMod'); await pg.waitForTimeout(300);
  T('R15 finestra chiusa', !(await pg.$('#modale.on')));
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(400);
  T('R16 390px: nessuno scorrimento laterale', await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  pg.removeAllListeners('dialog'); pg.on('dialog', d => d.accept().catch(() => {}));
  await pg.click('#btnEsci'); await pg.waitForSelector('#lgMail', { timeout: 10000 }).catch(() => {});
  await pg.waitForFunction(() => { const x = document.getElementById('lgOk'); return x && x.getAttribute('data-col'); }, null, { timeout: 3000 }).catch(() => {}); // lo script dei colori gira al fotogramma dopo
  const lg = await st(pg, '#lgOk');
  T('R17 «🚪 Esci» esce ancora; «Entra» resta com\'era (verde)', !!(await pg.$('#lgMail')) && lg.col_ === 'keep' && lg.bg === 'rgb(21, 128, 61)', JSON.stringify(lg));
  T('R18 zero errori di pagina', pg.E.length === 0, pg.E.join(' | '));
  await br.close();
  console.log(`\nSUPERATI ${P} · FALLITI ${F}`); process.exit(F ? 1 : 0);
})();
