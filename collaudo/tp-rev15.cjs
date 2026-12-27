/* Collaudo rev 15 di TITOLARI DI PARTITA IVA (dati INVENTATI): unica modifica, libreria comune v3 al posto della v2 (riprova delle righe del
   registro in attesa senza doppioni, collaudo del 27/12, B14-C7). Confronto con la rev 14 in /tpiva14/ (libreria v2). Banco comune 8340.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev15.cjs [porta] */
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
const testo = pg => pg.evaluate(() => document.body.innerText.replace(/rev 1[45] · \d\d[a-z]{3}\d\d/g, 'REV').replace(/\s+/g, ' '));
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

const dueRiprova = pg => pg.evaluate(async () => {
  const u = S.utente;
  const riga = i => ({ dest: 'esterni', il: new Date().toISOString(), riga: { uid: u.uid, chi: u.email, app: 'Titolari P.IVA', rev: REV, azione: 'prova coda ' + i, nCampi: 0 } });
  localStorage.setItem('spazioireos_registro_attesa', JSON.stringify([riga(1), riga(2)]));
  const coll = db.collection('registro');
  const r = await Promise.all([GSI.registro.riprova(coll, 'esterni', u), GSI.registro.riprova(coll, 'esterni', u)]);
  const s = await coll.get(); let n = 0; s.forEach(d => { if (/^prova coda/.test(d.data().azione)) n++; });
  return { lib: GSI.versione, scritte: r.map(x => x.scritte), cloud: n, coda: JSON.parse(localStorage.getItem('spazioireos_registro_attesa') || '[]').length };
});
(async () => {
  const br = await chromium.launch(); const ERR = [];
  const corpo = fs.readFileSync(path.join(__dirname, '..', 'corpo.js'), 'utf8');
  const REVF = (corpo.match(/var REV = "(rev \d+)"/) || [])[1], DATAF = (corpo.match(/var REV_DATA = "(\w+)"/) || [])[1];
  { const V = await apri(br, 'tpiva14', 'x14'); const e = await dueRiprova(V.pg); ERR.push(...V.E);
    T('V00 rev 14 (libreria v2): due riprova insieme sulla stessa coda di 2 righe → righe doppie (il difetto)', e.lib === 'v2' && e.cloud > 2, JSON.stringify(e)); await V.ctx.close(); }
  for (let n = 1; n <= 3; n++){
    const A = await apri(br, 'tpiva', 'a15' + n);
    if (n === 1) T('V01 targhetta «' + REVF + ' · ' + DATAF + '» e libreria comune v3', REVF === 'rev 15' && (await A.pg.innerText('body')).indexOf(REVF + ' · ' + DATAF) >= 0 && await A.pg.evaluate(() => window.GSI && GSI.versione) === 'v3');
    const e = await dueRiprova(A.pg); ERR.push(...A.E);
    T('V1' + n + ' ciclo ' + n + ': due riprova insieme → ogni riga arriva una volta, coda vuota', e.cloud === 2 && e.coda === 0 && e.scritte[0] + e.scritte[1] === 2, JSON.stringify(e)); await A.ctx.close();
  }
  { const A = await apri(br, 'tpiva', 'b15'); const pg = A.pg;
    await campo(pg, 'struttura', 'Istituto Nuovo'); await salva(pg);
    let r = await reg(pg), d = await dump(pg);
    T('V20 salvataggio: incarico salvato e UNA riga «modifica incarico» con ' + REVF, d['incarichiPiva/I2'].struttura === 'Istituto Nuovo' && r.length === 1 && r[0].rev === REVF && r[0].azione === 'modifica incarico', r.length + ' · ' + (r[0] && r[0].rev));
    await pg.evaluate(() => { __fakefb.deny = [{ coll: 'registro', op: 'write' }]; });
    await campo(pg, 'note', 'nota uno'); await salva(pg); await pg.waitForTimeout(1000);
    d = await dump(pg);
    T('V30 registro rifiutato: incarico salvato, nessuna riga nuova, una in attesa', d['incarichiPiva/I2'].note === 'nota uno' && (await reg(pg)).length === 1 && await attesa(pg) === 1, await attesa(pg));
    await pg.evaluate(() => { __fakefb.deny = null; }); await campo(pg, 'note', 'nota due'); await salva(pg); await pg.waitForTimeout(800);
    await pg.evaluate(() => GSI.registro.riprova(db.collection('registro'), 'esterni', S.utente)); await pg.waitForTimeout(800);
    r = await reg(pg);
    T('V31 al salvataggio dopo: la riga in attesa una volta (nota «scritta in ritardo») + quella nuova; una riprova in più non la rimanda', r.length === 3 && r.filter(z => /scritta in ritardo/.test(z.nota || '')).length === 1 && await attesa(pg) === 0, r.length + ' · ' + await attesa(pg));
    ERR.push(...A.E); await A.ctx.close(); }
  { const A = await apri(br, 'tpiva', 'd15'); const pg = A.pg;
    await pg.evaluate(() => localStorage.setItem('spazioireos_registro_attesa', JSON.stringify([{ dest: 'esterni', il: new Date().toISOString(), riga: { uid: 'ADMIN0001', app: 'Titolari P.IVA', rev: 'rev 14', azione: 'riga della v2', nCampi: 0 } }])));
    await campo(pg, 'struttura', 'Istituto D'); await salva(pg); await pg.waitForTimeout(800);
    await pg.evaluate(() => GSI.registro.riprova(db.collection('registro'), 'esterni', S.utente)); await pg.waitForTimeout(800);
    const r = (await reg(pg)).filter(x => x.azione === 'riga della v2');
    T('V40 una riga in attesa scritta dalla rev 14 (v2, senza segno) si manda una volta sola', r.length === 1 && await attesa(pg) === 0, r.length + ' · ' + await attesa(pg));
    ERR.push(...A.E); await A.ctx.close(); }
  { const Z = await apri(br, 'tpiva', 'e15', { senzaLib: true }); await campo(Z.pg, 'struttura', 'Istituto Z'); await salva(Z.pg);
    T('V50 senza la libreria comune: salva come prima, nessuna riga', (await dump(Z.pg))['incarichiPiva/I2'].struttura === 'Istituto Z' && (await reg(Z.pg)).length === 0 && await Z.pg.evaluate(() => !window.GSI), Z.E.join(' | '));
    ERR.push(...Z.E); await Z.ctx.close(); }
  for (const W of [1280, 390]){
    const vp = { width: W, height: 900 };
    const V = await apri(br, 'tpiva14', 'g14' + W, { vp }), A = await apri(br, 'tpiva', 'g15' + W, { vp });
    const t1 = await testo(V.pg), t2 = await testo(A.pg), p1 = (await pulsanti(V.pg)).join('\n'), p2 = (await pulsanti(A.pg)).join('\n');
    const sw = p => p.evaluate(() => document.documentElement.scrollWidth); const w1 = await sw(V.pg), w2 = await sw(A.pg);
    T('G' + W + ' ' + W + 'px: pagina, pulsanti, colori e larghezza identici alla rev 14', t1 === t2 && p1 === p2 && w1 === w2 && w2 <= W + 1, t1.length + '/' + t2.length + ' · ' + w1 + '→' + w2);
    ERR.push(...V.E, ...A.E); await V.ctx.close(); await A.ctx.close();
  }
  T('E00 nessun errore di pagina', ERR.length === 0, ERR.slice(0, 3).join(' | '));
  await br.close();
  console.log('\nTitolari P.IVA ' + REVF + ': ' + P + ' superati, ' + F + ' falliti'); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
