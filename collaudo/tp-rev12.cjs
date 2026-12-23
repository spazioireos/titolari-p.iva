/* Collaudo rev 12 di TITOLARI DI PARTITA IVA (dati INVENTATI). Christian: «In collaboratori, quando inserisco un servizio, proponimi servizi già registrati
   per facilitarmi. Inoltre il pulsante SALVA va ovunque in alto a destra» → «fai lo stesso in dipendenti e partita iva» → «Oggetto e Struttura».
   «Struttura» propone le strutture degli altri incarichi; sopra «Oggetto dell'incarico» la tendina «📋 Riprendi un oggetto già scritto…».
   Confronto con la rev 11 (/tpiva11/ = localizza.py su `git show <rev 11>:index.html`). Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev12.cjs [porta] */
const { chromium } = require('playwright');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/';
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const sch = x => { const o = { codice: '', dip: false, col: false, piva: true, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '01234567897', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const base = { qualifica: 'EDUCATORE', ambito: '', luogo: '', dataContratto: '07/10/2026', dataAvvio: '12/10/2026', dataConclusione: '11/06/2027', tipoComp: 'ora', tariffa: 23.5, monteOre: 100,
  importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1, luogoFirma: 'Milano', corsoGdpr: 'si', allegatoA: 'si', statutoInviati: 'si', docIdentita: 'si' };
const OGG1 = 'Supervisione pedagogica dell\'équipe del servizio di educativa scolastica';
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: { 'users/ADMIN0001': { role: 'admin' },
  'anagrafiche/A1': sch({ cognome: 'ROSSI', nome: 'ANNA', sesso: 'F', cf: 'RSSNNA90A41F205X', email: 'a@esempio.it', dataNascita: '05/03/1990', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA UNO 1' }),
  'anagrafiche/A2': sch({ cognome: 'VERDI', nome: 'LUCA', sesso: 'M', cf: 'VRDLCU85A01F205X', email: 'l@esempio.it', dataNascita: '01/01/1985', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA DUE 2', partitaIva: '01234567897' }),
  'incarichiPiva/I1': Object.assign({ id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: OGG1, struttura: 'Istituto Comprensivo Prova' }, base),
  'incarichiPiva/I3': Object.assign({ id: 'I3', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Laboratorio teatrale', struttura: '  istituto comprensivo  PROVA ' }, base),
  'incarichiPiva/I2': Object.assign({ id: 'I2', anaId: 'A2', nome: 'VERDI LUCA', oggetto: '', struttura: '' }, base) } } });
const dump = pg => pg.evaluate(p => window.__fakefb.dump(p), FO);
async function entra(br, dir, id, w){
  const ctx = await br.newContext({ viewport: { width: w || 1280, height: 900 }, deviceScaleFactor: process.env.PNG ? 2 : 1 });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme(id));
  const pg = await ctx.newPage(); pg.E = []; pg.D = []; pg.on('pageerror', e => pg.E.push(e.message.slice(0, 160))); pg.on('dialog', d => { pg.D.push(d.message()); (pg.no ? d.dismiss() : d.accept()).catch(() => {}); });
  await pg.goto(BASE + dir + '/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  await pg.locator('.voce', { hasText: 'VERDI' }).click(); await pg.waitForTimeout(300);
  await pg.locator('.inc-riga').first().click(); await pg.waitForTimeout(400);
  return { ctx, pg };
}
const info = pg => pg.evaluate(() => { const i = document.querySelector('[data-inc="struttura"]'), r = document.querySelector('[data-riprendi="oggetto"]'), b = document.getElementById('btnSalva').getBoundingClientRect();
  return { list: i && i.getAttribute('list'), opz: i && i.list ? [...i.list.options].map(o => o.value) : [], rip: r ? [...r.options].map(o => o.textContent) : null, ripv: r ? [...r.options].map(o => o.value) : [],
    sw: document.documentElement.scrollWidth, dx: Math.round(innerWidth - b.right), top: Math.round(b.top),
    bott: [...document.querySelectorAll('button')].filter(x => x.offsetParent).map(x => x.innerText.replace(/\s+/g, ' ').trim()),
    stileRip: r ? (c => ({ bg: c.backgroundColor, fs: c.fontSize, h: r.getBoundingClientRect().height }))(getComputedStyle(r)) : null }; });
(async () => {
  const br = await chromium.launch();
  const A = await entra(br, 'tpiva11', 'tp12a'); const a = await info(A.pg);
  T('R00 rev 11 (prima): né suggerimenti sulla struttura né tendina sull\'oggetto', !a.list && a.rip === null); await A.ctx.close();
  const B = await entra(br, 'tpiva', 'tp12b'); const b = await info(B.pg);
  T('R01 targhetta rev 12 o successiva', (m => m && +m[1] >= 12)((await B.pg.evaluate(() => document.body.innerText)).match(/rev (\d+) ·/)));
  T('R02 «Struttura» propone le strutture degli altri incarichi, senza doppioni (maiuscole e spazi ignorati)', b.list === 'tp-sugg-struttura' && b.opz.length === 1 && b.opz[0] === 'Istituto Comprensivo Prova', b.opz.join(' · '));
  T('R03 tendina «📋 Riprendi un oggetto già scritto…» con gli oggetti degli altri incarichi, in ordine alfabetico', b.rip && b.rip[0] === '📋 Riprendi un oggetto già scritto…' && JSON.stringify(b.ripv.slice(1)) === JSON.stringify(['Laboratorio teatrale', OGG1]), (b.rip || []).join(' | '));
  T('R04 la tendina non è un dato: bianca, scritta 13px, alta almeno 38px', b.stileRip && b.stileRip.bg === 'rgb(255, 255, 255)' && b.stileRip.fs === '13px' && b.stileRip.h >= 38, JSON.stringify(b.stileRip));
  T('R05 stessi pulsanti della rev 11', JSON.stringify(a.bott) === JSON.stringify(b.bott), b.bott.length + '/' + a.bott.length);
  T('R06 larghezza della pagina identica', a.sw === b.sw, a.sw + '→' + b.sw);
  T('R07 💾 Salva in alto a destra (≤ 20px dal bordo destro e dall\'alto)', b.dx <= 20 && b.top <= 20, b.dx + ' / ' + b.top);
  if (process.env.PNG){ await B.pg.screenshot({ path: process.env.PNG + '/ant-tp-1280.png', fullPage: false }); await B.pg.locator('.grp').first().screenshot({ path: process.env.PNG + '/ant-tp-incarico.png' }); }
  /* oggetto vuoto: si copia senza domande */
  await B.pg.selectOption('[data-riprendi="oggetto"]', OGG1); await B.pg.waitForTimeout(300);
  T('R08 oggetto vuoto: scelto, si copia senza domande', (await B.pg.inputValue('[data-inc="oggetto"]')) === OGG1 && B.pg.D.length === 0);
  T('R09 il 💾 si accende (modifica da salvare)', !(await B.pg.$eval('#btnSalva', x => x.disabled)));
  /* oggetto già scritto: chiede; Annulla lascia com'era */
  B.pg.no = true; await B.pg.selectOption('[data-riprendi="oggetto"]', 'Laboratorio teatrale'); await B.pg.waitForTimeout(300);
  T('R10 oggetto già scritto: chiede prima di sostituire; Annulla lo lascia com\'era', B.pg.D.length === 1 && /Sostituire l'oggetto/.test(B.pg.D[0]) && (await B.pg.inputValue('[data-inc="oggetto"]')) === OGG1 && (await B.pg.inputValue('[data-riprendi="oggetto"]')) === '');
  B.pg.no = false; await B.pg.selectOption('[data-riprendi="oggetto"]', 'Laboratorio teatrale'); await B.pg.waitForTimeout(300);
  T('R11 OK sostituisce', (await B.pg.inputValue('[data-inc="oggetto"]')) === 'Laboratorio teatrale');
  await B.pg.fill('[data-inc="struttura"]', 'Istituto Comprensivo Prova'); await B.pg.dispatchEvent('[data-inc="struttura"]', 'change'); await B.pg.waitForTimeout(200);
  const pre = await dump(B.pg);
  T('R12 prima del 💾 nel database niente cambia', pre['incarichiPiva/I2'].oggetto === '' && pre['incarichiPiva/I2'].struttura === '');
  await B.pg.click('#btnSalva'); await B.pg.waitForTimeout(1200);
  const post = await dump(B.pg);
  T('R13 col 💾 oggetto e struttura arrivano nel database', post['incarichiPiva/I2'].oggetto === 'Laboratorio teatrale' && post['incarichiPiva/I2'].struttura === 'Istituto Comprensivo Prova', JSON.stringify([post['incarichiPiva/I2'].oggetto, post['incarichiPiva/I2'].struttura]));
  T('R14 gli altri incarichi non sono toccati', post['incarichiPiva/I1'].oggetto === OGG1 && post['incarichiPiva/I3'].struttura === '  istituto comprensivo  PROVA ');
  T('R15 nessun errore di pagina (1280px)', B.pg.E.length === 0, B.pg.E.join(' | ')); await B.ctx.close();
  const C = await entra(br, 'tpiva', 'tp12c', 390); const c = await info(C.pg);
  T('R16 390px: suggerimenti presenti, nessuno scorrimento laterale', c.opz.length === 1 && c.rip && c.sw <= 390, c.sw);
  T('R17 390px: nessun errore di pagina', C.pg.E.length === 0, C.pg.E.join(' | ')); await C.ctx.close();
  /* primo incarico in assoluto: niente tendina (non c'è niente da riprendere) */
  await br.close(); console.log('\ntp-rev12: ' + P + ' superati, ' + F + ' falliti');
})();
