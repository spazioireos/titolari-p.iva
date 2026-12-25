/* Collaudo rev 13 di TITOLARI DI PARTITA IVA (dati INVENTATI): adozione della libreria comune v1 (raccolta degli errori nel browser, Fase 1).
   Confronto con la rev 12 in /tpiva12/ (localizza.py su `git show <rev 12>:index.html`): stessa pagina, stessi pulsanti, stesse funzioni.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev13.cjs [porta] */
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
const testo = pg => pg.evaluate(() => document.body.innerText.replace(/rev 1\d · \d\d[a-z]{3}\d\d/g, 'REV').replace(/\s+/g, ' '));
const pulsanti = pg => pg.$$eval('button', bs => bs.map(b => [b.innerText.trim(), b.getAttribute('data-col') || '', getComputedStyle(b).backgroundColor, b.id].join('|')));
const registro = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('spazioireos_errori') || '[]'));
async function salvaStruttura(pg, v){
  const inp = pg.locator('[data-inc="struttura"]');
  await inp.fill(v); await inp.dispatchEvent('change'); await pg.waitForTimeout(250);
  await pg.click('#btnSalva'); await pg.waitForTimeout(1500);
}
(async () => {
  const br = await chromium.launch();
  const REVF = (fs.readFileSync(path.join(__dirname, '..', 'corpo.js'), 'utf8').match(/var REV = "(rev \d+)"/) || [])[1]; const DATAF = (fs.readFileSync(path.join(__dirname, '..', 'corpo.js'), 'utf8').match(/var REV_DATA = "(\w+)"/) || [])[1];
  const V = await apri(br, 'tpiva12', 't12'); const A = await apri(br, 'tpiva', 't13'); const pg = A.pg;
  T('R01 targhetta ' + REVF + ' · ' + DATAF, (await pg.innerText('body')).indexOf(REVF + ' · ' + DATAF) >= 0);
  T('R02 la rev 12 non ha la libreria, la ' + REVF + ' sì (v1)', await V.pg.evaluate(() => typeof window.GSI) === 'undefined' && /^v[1-9]/.test(await pg.evaluate(() => window.GSI && GSI.versione)));
  const t12 = await testo(V.pg), t13 = await testo(pg);
  T('R03 stessa pagina della rev 12 (testo uguale, salvo la targhetta)', t12 === t13, t12.length + ' / ' + t13.length);
  const p12 = await pulsanti(V.pg), p13 = await pulsanti(pg);
  T('R04 stessi pulsanti, stessi colori e stessi id della rev 12', JSON.stringify(p12) === JSON.stringify(p13), p13.length + ' pulsanti');
  T('R05 in uso normale il registro degli errori resta vuoto', (await registro(pg)).length === 0);
  await salvaStruttura(pg, 'Istituto Prova Due');
  let d = await dump(pg);
  T('R06 il 💾 salva come prima (nel database, nessun avviso, registro vuoto)', d['incarichiPiva/I2'] && d['incarichiPiva/I2'].struttura === 'Istituto Prova Due' && !pg.D.some(x => /NIENTE SALVATO/.test(x)) && (await registro(pg)).length === 0, pg.D.join(' | '));
  await pg.evaluate(() => { setTimeout(() => { throw new Error('errore di prova provocato'); }, 0); }); await pg.waitForTimeout(400);
  let r = await registro(pg);
  T('R07 un errore di pagina finisce nel registro con app e revisione', r.length === 1 && r[0].app === 'Titolari P.IVA' && r[0].rev === REVF && r[0].tipo === 'pagina' && /prova/.test(r[0].msg), JSON.stringify(r[0]));
  await pg.evaluate(() => { window.__fakefb.failWrites = true; });
  await salvaStruttura(pg, 'Istituto Prova Tre');
  r = await registro(pg); d = await dump(pg);
  T('R08 salvataggio non riuscito: avviso di sempre, niente nel database, riga «database» nel registro', pg.D.some(x => /NIENTE SALVATO/.test(x)) && d['incarichiPiva/I2'].struttura === 'Istituto Prova Due' && r.some(x => x.tipo === 'database' && x.app === 'Titolari P.IVA'), r.map(x => x.tipo + ':' + x.msg).join(' | '));
  T('R09 nel registro non ci sono nomi, mail o partite IVA', !/VERDI|LUCA|@|01234567897/.test(JSON.stringify(r)), JSON.stringify(r).slice(0, 200));
  await pg.evaluate(() => { window.__fakefb.failWrites = false; });
  await pg.click('#btnSalva'); await pg.waitForTimeout(1500); d = await dump(pg);
  T('R10 tornata la linea, il 💾 salva', d['incarichiPiva/I2'].struttura === 'Istituto Prova Tre', d['incarichiPiva/I2'].struttura);
  T('R11 nessun errore di pagina oltre a quello provocato', A.E.filter(e => !/prova provocato/.test(e)).length === 0 && V.E.length === 0, A.E.concat(V.E).join(' | '));
  await A.ctx.close(); await V.ctx.close();
  const S = await apri(br, 'tpiva', 'senza', { senzaLib: true });
  T('R12 se la libreria non si carica, l\'app si apre lo stesso', await S.pg.evaluate(() => typeof window.GSI) === 'undefined');
  await salvaStruttura(S.pg, 'Istituto Senza Libreria'); d = await dump(S.pg);
  T('R13 … e salva come prima, senza errori di pagina', d['incarichiPiva/I2'].struttura === 'Istituto Senza Libreria' && S.E.length === 0, S.E.join(' | ') + S.pg.D.join(' | '));
  await S.ctx.close();
  const M = await apri(br, 'tpiva', 'tel', { vp: { width: 390, height: 844 } });
  const sw = await M.pg.evaluate(() => document.documentElement.scrollWidth);
  T('R14 390px senza scorrimento laterale', sw <= 390, sw); await M.ctx.close();
  await br.close(); console.log('\nSUPERATI ' + P + ' · FALLITI ' + F); process.exit(F ? 1 : 0);
})();
