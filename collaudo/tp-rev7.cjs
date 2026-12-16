/* Collaudo rev 7 di TITOLARI DI PARTITA IVA (dati INVENTATI): tolta dal modulo la casella «Modalità di esecuzione» (il dato resta e {{MODALITA}} funziona
   ancora con un modello di prima); col modello vero ver10 (secondo argomento): art. 1 senza la modalità, intestazione a destra, oggetto centrato in grassetto,
   consenso privacy e atto di nomina che cominciano su una pagina nuova.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev7.cjs [porta] [modello-vero-ver10.docx (facoltativo)] */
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
async function xmlDi(buf){ const z = await JSZip.loadAsync(buf); return z.file('word/document.xml').async('string'); }
async function generaX(pg, ogg){
  await apriInc(pg, ogg); pg.__dial = [];
  const dl = pg.waitForEvent('download', { timeout: 4000 }).catch(() => null); await pg.click('[data-genera]'); const d = await dl;
  const b = d ? fs.readFileSync(await d.path()) : null;
  return { t: b ? await testo(b) : '', x: b ? await xmlDi(b) : '', dial: pg.__dial.join(' / ') };
}
const parDi = (x, frammento) => { const i = x.indexOf(frammento); if (i < 0) return ''; const a = x.lastIndexOf('<w:p ', i), a2 = x.lastIndexOf('<w:p>', i); return x.slice(Math.max(a, a2), x.indexOf('</w:p>', i)); };
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 950 } });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme('tp7'));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message));
  pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); d.accept().catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  T('Z01 targhetta rev 7 o successiva', (m => m && +m[1] >= 7)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))));
  await apriInc(pg, 'A corpo');
  const corpoTxt = await pg.innerText('body');
  T('Z02 nel modulo non c\'è più «Modalità di esecuzione»', corpoTxt.indexOf('Modalità di esecuzione') < 0 && /Qualifica/i.test(corpoTxt));
  T('Z03 il gruppo «L\'incarico» c\'è ancora con le altre caselle', /L'incarico/i.test(corpoTxt) && /Oggetto/i.test(corpoTxt));
  const fV = path.join(OUT, 'tp7-vecchio.docx'); fs.writeFileSync(fV, await modello(["1. ... l'attività di {{QUALIFICA}}, da svolgersi in modalità {{MODALITA}}.", 'compenso {{FRASE_COMPENSO}}'])); await carica(pg, fV);
  let r = await generaX(pg, 'A corpo');
  T('Z04 modello di prima con {{MODALITA}}: il valore salvato arriva ancora («frontale»), nessuna domanda', /l'attività di EDUCATORE, da svolgersi in modalità frontale\./.test(r.t) && !r.dial, r.dial);
  if (VERO) {
    await carica(pg, VERO);
    r = await generaX(pg, 'A corpo');
    T('Z05 modello vero: art. 1 «… l\'attività di EDUCATORE.» senza la modalità', /l'attività di EDUCATORE\.\n/.test(r.t) && r.t.indexOf('frontale') < 0, (r.t.match(/1\. Oggetto[^\n]*/) || [''])[0]);
    const testa = r.x.slice(0, r.x.lastIndexOf('<w:p ', r.x.indexOf('OGGETTO: LETTERA'))), nDx = (testa.match(/<w:jc w:val="right"\/>/g) || []).length, nCe = (testa.match(/<w:jc w:val="center"\/>/g) || []).length;
    T('Z06 intestazione (Gent., nome, residenza: i tre paragrafi prima dell\'oggetto) allineata a destra', nDx === 3 && nCe === 0, 'destra ' + nDx + ', centro ' + nCe);
    const pO = parDi(r.x, 'OGGETTO: LETTERA');
    T('Z07 oggetto centrato e in grassetto', /<w:jc w:val="center"\/>/.test(pO) && /<w:r><w:rPr><w:b\/>/.test(pO), pO.slice(0, 220));
    const pC = parDi(r.x, 'CONSENSO AL TRATTAMENTO'), pI = parDi(r.x, 'INFORMATIVA SUL TRATTAMENTO'), pA = parDi(r.x, 'ATTO DI NOMINA');
    T('Z08 i tre documenti: consenso privacy su pagina nuova (con l\'informativa sotto), atto di nomina su pagina nuova', /pageBreakBefore/.test(pC) && !/pageBreakBefore/.test(pI) && (/pageBreakBefore/.test(pA) || /w:type="page"/.test(r.x.slice(r.x.indexOf('INFORMATIVA SUL'), r.x.indexOf('ATTO DI NOMINA')))));
    T('Z09 modello vero, a corpo: nessun {{…}} rimasto, nessuna domanda', !/\{\{|\}\}/.test(r.t) && !r.dial, r.dial);
    r = await generaX(pg, 'Con massimale');
    T('Z10 modello vero, a ore: nessun {{…}}, nessuna domanda, art. 8 come prima', !/\{\{|\}\}/.test(r.t) && !r.dial && /quantificazione del corrispettivo/.test(r.t), r.dial);
  }
  T('Z11 nessun errore di pagina', !E.length, E.join(' | '));
  await br.close(); console.log('\n=== tp-rev7: ' + P + ' superati, ' + F + ' falliti ==='); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
