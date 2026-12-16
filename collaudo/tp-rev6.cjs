/* Collaudo rev 6 di TITOLARI DI PARTITA IVA (dati INVENTATI): {{FRASE_RENDICONTAZIONE}} (art. 8) a ore e a corpo; col modello vero ver9 (secondo argomento)
   anche l'art. 1 senza «da svolgersi in modalità» e l'art. 9 senza la L. 633/1941.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev6.cjs [porta] [modello-vero-ver9.docx (facoltativo)] */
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
  'incarichiPiva/I1': Object.assign({}, base, { id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Con massimale', struttura: 'CENTRO', tipoComp: 'ora' }),
  'incarichiPiva/I2': Object.assign({}, base, { id: 'I2', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Senza massimale', struttura: 'CENTRO', tipoComp: 'ora', monteOre: null, rivalsa: 'inps', regime: 'ord' }),
  'incarichiPiva/I3': Object.assign({}, base, { id: 'I3', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'A corpo', struttura: 'CENTRO', tipoComp: 'corpo', tariffa: null, monteOre: 40, importoCorpo: 900 })
};
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: Object.assign({ 'users/ADMIN0001': { role: 'admin' } }, DOCS) } });
const p = t => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
async function modello(righe){
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + righe.map(p).join('') + '</w:body></w:document>');
  return z.generateAsync({ type: 'nodebuffer' });
}
async function testo(buf){ const z = await JSZip.loadAsync(buf); return (await z.file('word/document.xml').async('string')).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
async function carica(pg, f){ const fc = pg.waitForEvent('filechooser'); await pg.click('#btnModello'); (await fc).setFiles(f); await pg.waitForTimeout(700); }
async function apriInc(pg, ogg){ await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300); await pg.locator('.inc-riga', { hasText: ogg }).click(); await pg.waitForTimeout(400); }
async function genera(pg, ogg){
  await apriInc(pg, ogg); pg.__dial = [];
  const dl = pg.waitForEvent('download', { timeout: 4000 }).catch(() => null); await pg.click('[data-genera]'); const d = await dl;
  return { t: d ? await testo(fs.readFileSync(await d.path())) : '', dial: pg.__dial.join(' / ') };
}
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 950 } });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme('tp6'));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message));
  pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); d.accept().catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  T('Y01 targhetta rev 6 o successiva', (m => m && +m[1] >= 6)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))));
  const ORA = 'La rendicontazione ha finalità esclusive di quantificazione del corrispettivo e di tracciabilità del servizio reso ai committenti ed enti finanziatori.';
  const CORPO = 'La rendicontazione ha finalità esclusive di tracciabilità del servizio reso ai committenti ed enti finanziatori.';
  const fN = path.join(OUT, 'tp6-modello.docx'); fs.writeFileSync(fN, await modello(['8. Rendicontazione: ... in cui opera. {{FRASE_RENDICONTAZIONE}}', 'compenso {{FRASE_COMPENSO}}'])); await carica(pg, fN);
  let r = await genera(pg, 'Con massimale');
  T('Y02 a ore: art. 8 con «quantificazione del corrispettivo» (come prima), nessuna domanda', r.t.indexOf('in cui opera. ' + ORA) >= 0 && !r.dial, r.dial);
  r = await genera(pg, 'Senza massimale');
  T('Y03 a ore senza massimale: stessa frase', r.t.indexOf(ORA) >= 0 && !r.dial, r.dial);
  r = await genera(pg, 'A corpo');
  T('Y04 a corpo: art. 8 senza «quantificazione del corrispettivo»', r.t.indexOf('in cui opera. ' + CORPO) >= 0 && r.t.indexOf('quantificazione') < 0 && !r.dial, r.dial);
  T('Y05 «❓ Segnaposto» elenca {{FRASE_RENDICONTAZIONE}}', await (async () => { await pg.click('#btnSegn'); await pg.waitForTimeout(300); const t = await pg.innerText('body'); await pg.keyboard.press('Escape').catch(() => {}); return /\{\{FRASE_RENDICONTAZIONE\}\}/.test(t); })());
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  const fV = path.join(OUT, 'tp6-vecchio.docx'); fs.writeFileSync(fV, await modello(['8. ... La rendicontazione ha finalità esclusive di quantificazione del corrispettivo.', 'compenso {{FRASE_COMPENSO}}'])); await carica(pg, fV);
  r = await genera(pg, 'A corpo');
  T('Y06 modello di prima (senza il segnaposto nuovo): contratto come prima, nessuna domanda in più', /complessivo a corpo di € 900,00/.test(r.t) && /quantificazione del corrispettivo\./.test(r.t) && !r.dial, r.dial);
  if (VERO) {
    await carica(pg, VERO);
    r = await genera(pg, 'A corpo');
    T('Y07 modello vero, a corpo: art. 1 «… l\'attività di EDUCATORE, frontale.», senza «da svolgersi in modalità»', /l'attività di EDUCATORE, frontale\.\n/.test(r.t) && r.t.indexOf('da svolgersi in modalità') < 0, (r.t.match(/1\. Oggetto[^\n]*/) || [''])[0]);
    T('Y08 modello vero, a corpo: art. 8 con la frase senza corrispettivo', r.t.indexOf('in cui opera. ' + CORPO) >= 0 && r.t.indexOf('quantificazione del corrispettivo') < 0);
    T('Y09 modello vero: art. 9 «… dei diritti di utilizzazione. Il Professionista garantisce …», niente L. 633/1941', /dei diritti di utilizzazione\. Il Professionista garantisce/.test(r.t) && r.t.indexOf('633/1941') < 0);
    T('Y10 modello vero, a corpo: nessun {{…}} rimasto, nessuna domanda', !/\{\{|\}\}/.test(r.t) && !r.dial, r.dial);
    r = await genera(pg, 'Con massimale');
    T('Y11 modello vero, a ore: art. 8 con «quantificazione del corrispettivo», nessun {{…}}', r.t.indexOf('in cui opera. ' + ORA) >= 0 && !/\{\{|\}\}/.test(r.t) && !r.dial, r.dial);
  }
  T('Y12 nessun errore di pagina', !E.length, E.join(' | '));
  await br.close(); console.log('\n=== tp-rev6: ' + P + ' superati, ' + F + ' falliti ==='); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
