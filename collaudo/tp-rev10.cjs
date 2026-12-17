/* Collaudo rev 10 di TITOLARI DI PARTITA IVA (dati INVENTATI): Salva in alto a destra del suo riquadro, rosso acceso con scritta gialla;
   «Annulla» in fondo, morello con scritta gialla; grigiolini se non utilizzabili. Confronto con la rev 9 congelata (/tpiva9/ del banco comune).
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev10.cjs [porta] [cartella-png]
   /tpiva9/ = localizza.py su `git show 065bb87:index.html` (rev 9). */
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
(async () => {
  const br = await chromium.launch();
  /* --- rev 9 a confronto --- */
  const A = await entra(br, 'tpiva9', 'tp10a');
  await apriAllega(A.pg, 'Contratto prova.pdf', pdfFinto(30000, 2));
  const a1 = await posMod(A.pg, '#allOk'), aAn = await stileDi(A.pg, '#allAnn');
  T('Z00 rev 9 (prima): il Salva della finestra sta in fondo, accanto ad «Annulla» bianco', a1.inAzioni && !a1.inTitolo && aAn.bg === 'rgb(255, 255, 255)', JSON.stringify(a1) + ' ' + aAn.bg);
  if (PNG) await A.pg.screenshot({ path: path.join(PNG, 'tp-rev9-finestra.png') });
  await A.ctx.close();
  /* --- rev 10 --- */
  const B = await entra(br, 'tpiva', 'tp10b'); const pg = B.pg;
  T('Z01 targhetta rev 10 o successiva', (m => m && +m[1] >= 10)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))), await pg.innerText('.testa .rev'));
  const pS = await pg.evaluate(() => { const b = document.getElementById('btnSalva'), r = b.getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { ultimo: b.parentNode.lastElementChild === b, destra: Math.round(window.innerWidth - r.right), top: Math.round(r.top), libero: el === b || b.contains(el) }; });
  T('Z02 💾 Salva della pagina: ultimo in alto a destra, non coperto', pS.ultimo && pS.destra < 40 && pS.top < 60 && pS.libero, JSON.stringify(pS));
  await apriAllega(pg, 'Contratto prova.pdf', pdfFinto(30000, 2));
  if (PNG) await pg.screenshot({ path: path.join(PNG, 'tp-rev10-finestra.png') });
  const b1 = await posMod(pg, '#allOk');
  T('Z03 «⬆ Carica nell\'archivio» nella riga del titolo, in alto a destra della finestra, non coperto', b1.inTitolo && !b1.inAzioni && b1.dTop < 40 && b1.dDestra < 30 && b1.libero, JSON.stringify(b1));
  const sOk = await stileDi(pg, '#allOk');
  T('Z04 Salva rosso acceso #e10600, scritta #ffe600, bordo 2px #7f0000, 900, 15px, alto ≥40, angoli 8px', sOk.bg === 'rgb(225, 6, 0)' && sOk.col === 'rgb(255, 230, 0)' && sOk.bc === 'rgb(127, 0, 0)' && sOk.bw === '2px' && sOk.fw === '900' && sOk.fs === '15px' && sOk.h >= 40 && sOk.br === '8px', JSON.stringify(sOk));
  const bA = await posMod(pg, '#allAnn'), sAn = await stileDi(pg, '#allAnn');
  T('Z05 «Annulla» in fondo alla finestra (sotto il Salva, ultimo riquadro), non coperto', bA.inAzioni && bA.top > b1.top + 40 && bA.dFondo < 30 && bA.libero, JSON.stringify(bA));
  T('Z06 Annulla morello #5b2a6b, scritta #ffe600, bordo 2px #3b1846, 800, alto ≥36, angoli 8px', sAn.bg === 'rgb(91, 42, 107)' && sAn.col === 'rgb(255, 230, 0)' && sAn.bc === 'rgb(59, 24, 70)' && sAn.bw === '2px' && sAn.fw === '800' && sAn.h >= 36 && sAn.br === '8px', JSON.stringify(sAn));
  T('Z07 testi invariati («⬆ Carica nell\'archivio», «Annulla»)', (await pg.innerText('#allOk')).trim() === '⬆ Carica nell\'archivio' && (await pg.innerText('#allAnn')).trim() === 'Annulla');
  await pg.click('#allAnn'); await pg.waitForTimeout(300);
  T('Z08 Annulla chiude senza caricare niente', !(await pg.$('#modale.on')) && (await schede(pg)).length === 0, (await schede(pg)).length);
  /* durante il caricamento: Salva e Annulla non utilizzabili, grigiolini */
  await apriAllega(pg, 'Contratto grande.pdf', pdfFinto(1100000, 5));
  const durante = await pg.evaluate(() => { document.getElementById('allOk').click(); const g = id => { const b = document.getElementById(id), c = getComputedStyle(b); return { dis: b.disabled, bg: c.backgroundColor, col: c.color, bc: c.borderTopColor }; }; return { ok: g('allOk'), an: g('allAnn') }; });
  const grig = x => x.dis && x.bg === 'rgb(229, 231, 235)' && x.col === 'rgb(156, 163, 175)' && x.bc === 'rgb(203, 213, 225)';
  T('Z09 mentre carica: Salva e Annulla spenti e grigiolini (#e5e7eb / #9ca3af / #cbd5e1)', grig(durante.ok) && grig(durante.an), JSON.stringify(durante));
  await pg.waitForTimeout(3000);
  const dopo = await schede(pg);
  T('Z10 il Salva carica ancora: una scheda in «allegatiPiva», finestra chiusa', dopo.length === 1 && !(await pg.$('#modale.on')), dopo.join(' '));
  /* finestra «✎ Dati» */
  await pg.click('[data-alldati]'); await pg.waitForTimeout(400);
  const b2 = await posMod(pg, '#allOk');
  T('Z11 «💾 Salva i dati» in alto a destra della finestra, «Annulla» in fondo', b2.inTitolo && b2.dTop < 40 && b2.dDestra < 30 && b2.libero && (await posMod(pg, '#allAnn')).inAzioni && (await pg.innerText('#allOk')).trim() === '💾 Salva i dati', JSON.stringify(b2));
  await pg.fill('#allNote', 'nota rev 10'); await pg.click('#allAnn'); await pg.waitForTimeout(300);
  let d = await dump(pg); T('Z12 Annulla non salva la nota', d[dopo[0]].note !== 'nota rev 10', d[dopo[0]].note);
  await pg.click('[data-alldati]'); await pg.waitForTimeout(400); await pg.fill('#allNote', 'nota rev 10'); await pg.click('#allOk'); await pg.waitForTimeout(800);
  d = await dump(pg); T('Z13 «💾 Salva i dati» salva ancora la nota', d[dopo[0]].note === 'nota rev 10', d[dopo[0]].note);
  /* incarico: «↶ Annulla le modifiche» morello, 💾 della pagina */
  await pg.locator('.inc-riga', { hasText: 'Laboratorio' }).first().click(); await pg.waitForTimeout(400);
  await pg.selectOption('[data-inc="regime"]', 'ord'); await pg.waitForTimeout(400);   /* una scelta ridisegna l'incarico: compare «↶ Annulla le modifiche» */
  const sM = await stileDi(pg, '[data-annulla]'), sSal = await stileDi(pg, '#btnSalva');
  T('Z14 «↶ Annulla le modifiche» dell\'incarico morello con scritta gialla, testo invariato', sM.bg === 'rgb(91, 42, 107)' && sM.col === 'rgb(255, 230, 0)' && /↶ Annulla le modifiche/.test(await pg.innerText('[data-annulla]')), JSON.stringify(sM));
  T('Z15 💾 della pagina acceso: rosso acceso con scritta gialla', !sSal.dis && sSal.bg === 'rgb(225, 6, 0)' && sSal.col === 'rgb(255, 230, 0)', JSON.stringify(sSal));
  if (PNG) await pg.screenshot({ path: path.join(PNG, 'tp-rev10-incarico.png') });
  await pg.click('[data-annulla]'); await pg.waitForTimeout(400);
  d = await dump(pg); const sSal2 = await stileDi(pg, '#btnSalva');
  T('Z16 Annulla le modifiche: regime tornato, niente scritto, 💾 spento grigiolino', d['incarichiPiva/I1'].regime === 'forf' && (await pg.inputValue('[data-inc="regime"]')) === 'forf' && sSal2.dis && sSal2.bg === 'rgb(229, 231, 235)' && !(await pg.$('[data-annulla]')), JSON.stringify(sSal2));
  await pg.fill('[data-inc="oggetto"]', 'Laboratorio salvato'); await pg.locator('[data-inc="oggetto"]').blur(); await pg.waitForTimeout(300); await pg.click('#btnSalva'); await pg.waitForTimeout(800);
  d = await dump(pg); T('Z17 il 💾 della pagina salva ancora', d['incarichiPiva/I1'].oggetto === 'Laboratorio salvato', d['incarichiPiva/I1'].oggetto);
  T('Z18 zero errori di pagina (1280)', pg.E.length === 0, pg.E.join(' | '));
  await B.ctx.close();
  /* --- 390px --- */
  const C = await entra(br, 'tpiva', 'tp10c', 390); const q = C.pg;
  const pq = await q.evaluate(() => { const b = document.getElementById('btnSalva'), r = b.getBoundingClientRect(), t = document.querySelector('.testa .tit > div').getBoundingClientRect(), rv = document.querySelector('.testa .rev').getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { destra: Math.round(window.innerWidth - r.right), top: Math.round(r.top), dentro: r.left >= 0 && r.right <= window.innerWidth, libero: el === b || b.contains(el), nonCopre: t.right <= r.left && rv.right <= r.left, sw: document.documentElement.scrollWidth }; });
  T('Z19 390px: 💾 della pagina in alto a destra, dentro lo schermo, non coperto e non sopra al titolo, pagina senza scorrimento laterale', pq.dentro && pq.destra < 40 && pq.top < 30 && pq.libero && pq.nonCopre && pq.sw <= 390, JSON.stringify(pq));
  for (const w of [768, 1024]){   /* la testata va a capo: il 💾 resta nella riga del titolo, a destra, e non copre il titolo */
    await q.setViewportSize({ width: w, height: 900 }); await q.waitForTimeout(300);
    const pw = await q.evaluate(() => { const b = document.getElementById('btnSalva'), r = b.getBoundingClientRect(), t = document.querySelector('.testa .tit > div').getBoundingClientRect(), rv = document.querySelector('.testa .rev').getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { destra: Math.round(window.innerWidth - r.right), top: Math.round(r.top), libero: el === b || b.contains(el), nonCopre: t.right <= r.left && rv.right <= r.left, sw: document.documentElement.scrollWidth }; });
    T('Z19' + (w === 768 ? 'b' : 'c') + ' ' + w + 'px: 💾 in alto a destra, non coperto e non sopra al titolo', pw.destra < 40 && pw.top < 30 && pw.libero && pw.nonCopre && pw.sw <= w, JSON.stringify(pw));
  }
  await q.setViewportSize({ width: 390, height: 900 }); await q.waitForTimeout(300);
  await apriAllega(q, 'Contratto prova.pdf', pdfFinto(30000, 4));
  const c1 = await posMod(q, '#allOk'), c2 = await posMod(q, '#allAnn'), sw = await q.evaluate(() => document.documentElement.scrollWidth);
  if (PNG) await q.screenshot({ path: path.join(PNG, 'tp-rev10-finestra-390.png') });
  T('Z20 390px: Salva in alto a destra della finestra, Annulla in fondo, tutti e due dentro lo schermo e non coperti, niente scorrimento laterale', c1.inTitolo && c1.dDestra < 30 && c1.dTop < 80 && c1.dentroVista && c1.libero && c2.inAzioni && c2.top > c1.top && c2.dentroVista && c2.libero && sw <= 390, JSON.stringify(c1) + ' ' + JSON.stringify(c2) + ' sw ' + sw);
  T('Z21 zero errori di pagina (390)', q.E.length === 0, q.E.join(' | '));
  await C.ctx.close(); await br.close(); console.log('\n=== tp-rev10: ' + P + ' superati, ' + F + ' falliti ===');
})().catch(e => { console.error(e); process.exit(1); });
