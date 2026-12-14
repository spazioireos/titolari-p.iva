/* Collaudo rev 4 di TITOLARI DI PARTITA IVA (dati INVENTATI): «nato/a» e «Sig./Sig.ra» senza sesso, frase del compenso (ore / a corpo),
   frase della pausa (con / senza / una data sola), date con l'articolo (il / l'8, dal / dall'11), modello di prima (ver5) ancora valido.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev4.cjs [porta] [modello-vero-ver6.docx (facoltativo)]
   Il modello vero di Christian NON sta nel repository. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const LIB = '/home/user/rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/'; const JSZip = require(LIB + 'jszip');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const VERO = process.argv[3] || '';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const sch = x => { const o = { codice: '', dip: false, col: false, piva: true, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '01234567897', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const base = { qualifica: 'EDUCATORE', ambito: '', luogo: '', tariffa: 23.5, monteOre: 100, importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1,
  modalita: 'frontale', preavvisoGg: 15, penale: 100, sogliaInatt: 30, rimborso: 'no', cadenza: 'mensile', giornoLiq: 8, giornoFogli: 5, volumeOre: 'Allegato A', pausaDal: '19/12/2026', pausaAl: '10/01/2027',
  luogoFirma: 'Milano', noteInt: '', accessoDati: 'comuni', resp28: 'no', corsoGdpr: 'si', corsoGdprNote: '', allegatoA: 'si', statutoInviati: 'si', docIdentita: 'si' };
const DOCS = {
  'anagrafiche/A1': sch({ cognome: 'ROSSI', nome: 'ANNA', sesso: 'F', cf: 'RSSNNA90A41F205X', email: 'a@esempio.it', dataNascita: '05/03/1990', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA UNO 1' }),
  'anagrafiche/A2': sch({ cognome: 'VERDI', nome: 'LUCA', sesso: 'M', cf: 'VRDLCU80A01F205X', email: 'l@esempio.it', dataNascita: '08/01/1980', luogoNascita: 'ESEMPIO', luogoRes: 'ESEMPIO', indRes: 'VIA DUE 2' }),
  'anagrafiche/A3': sch({ cognome: 'NERI', nome: 'ALEX', sesso: '', cf: 'NRELXA85A01F205X', email: 'x@esempio.it', dataNascita: '11/08/1985', luogoNascita: 'ESEMPIO', luogoRes: 'ESEMPIO', indRes: 'VIA TRE 3' }),
  'incarichiPiva/I1': Object.assign({}, base, { id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Laboratori', struttura: 'CENTRO', tipoComp: 'ora', dataContratto: '07/10/2026', dataAvvio: '12/10/2026', dataConclusione: '11/06/2027' }),
  'incarichiPiva/I2': Object.assign({}, base, { id: 'I2', anaId: 'A2', nome: 'VERDI LUCA', oggetto: 'Supervisione', struttura: 'SEDE', tipoComp: 'ora', dataContratto: '08/02/2027', dataAvvio: '11/02/2027', dataConclusione: '08/05/2027', pausaDal: '', pausaAl: '' }),
  'incarichiPiva/I3': Object.assign({}, base, { id: 'I3', anaId: 'A3', nome: 'NERI ALEX', oggetto: 'Progetto a corpo', struttura: 'SEDE', tipoComp: 'corpo', tariffa: null, monteOre: null, importoCorpo: 1500, dataContratto: '01/09/2027', dataAvvio: '01/09/2027', dataConclusione: '01/12/2027' }),
  'incarichiPiva/I4': Object.assign({}, base, { id: 'I4', anaId: 'A3', nome: 'NERI ALEX', oggetto: 'Una data sola', struttura: 'SEDE', tipoComp: 'corpo', tariffa: null, monteOre: null, importoCorpo: null, dataContratto: '01/09/2027', dataAvvio: '01/09/2027', dataConclusione: '01/12/2027', pausaDal: '19/12/2027', pausaAl: '' })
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
const NUOVO = ['{{NOME_COGNOME}}, {{NATO_A}} in {{LUOGO_NASCITA}} {{DATA_NASCITA_CON_ARTICOLO}}', 'decorre {{DATA_AVVIO_CON_ARTICOLO}} {{DATA_CONCLUSIONE_CON_ARTICOLO}}',
  'è determinato un compenso {{FRASE_COMPENSO}}, a fronte', '13. Note integrative: {{FRASE_PAUSA}}', 'sottoscritto {{DATA_CONTRATTO_CON_ARTICOLO}}', 'Gentile {{SIG}} {{NOME_COGNOME_TITOLO}},'];
const VECCHIO = ['{{NOME_COGNOME}}, {{NATO_A}} in {{LUOGO_NASCITA}} il {{DATA_NASCITA_ESTESA}}', 'decorre dal {{DATA_AVVIO_ESTESA}}', 'compenso parametrato a € {{TARIFFA_ORARIA}} per ora', 'pausa tra il giorno {{PAUSA_INIZIO}} e il giorno {{PAUSA_FINE}}'];
async function testo(buf){ const z = await JSZip.loadAsync(buf); return (await z.file('word/document.xml').async('string')).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
async function carica(pg, f){ const fc = pg.waitForEvent('filechooser'); await pg.click('#btnModello'); (await fc).setFiles(f); await pg.waitForTimeout(700); }
async function genera(pg, nome, ogg, risp){
  await pg.locator('.voce', { hasText: nome }).click(); await pg.waitForTimeout(300); await pg.locator('.inc-riga', { hasText: ogg }).click(); await pg.waitForTimeout(400);
  pg.__risp = risp || [true]; pg.__dial = [];
  const dl = pg.waitForEvent('download', { timeout: 4000 }).catch(() => null); await pg.click('[data-genera]'); const d = await dl;
  return { t: d ? await testo(fs.readFileSync(await d.path())) : '', dial: pg.__dial.join(' / ') };
}
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 950 } });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme('tp4'));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message));
  pg.__risp = []; pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); const r = pg.__risp.length ? pg.__risp.shift() : true; (r ? d.accept() : d.dismiss()).catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  T('W01 targhetta rev 4 o successiva', (m => m && +m[1] >= 4)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))));
  const fN = path.join(OUT, 'tp4-nuovo.docx'); fs.writeFileSync(fN, await modello(NUOVO)); await carica(pg, fN);
  let r = await genera(pg, 'ROSSI', 'Laboratori');
  T('W02 donna: «nata in PROVOPOLI il 5 marzo 1990», «Gentile Sig.ra»', /ANNA ROSSI, nata in PROVOPOLI il 5 marzo 1990/.test(r.t) && /Gentile Sig\.ra Anna Rossi/.test(r.t), r.t.split('\n')[0]);
  T('W03 a ore: «compenso parametrato a € 23,50 per ora di prestazione resa, a fronte»', /compenso parametrato a € 23,50 per ora di prestazione resa, a fronte/.test(r.t));
  T('W04 pausa: frase con le due date e «il Professionista resta libero»', /Note integrative: È prevista una pausa delle attività del servizio tra il giorno 19\/12\/2026 e il giorno 10\/01\/2027\. Durante tale periodo il Professionista resta libero/.test(r.t));
  T('W05 «decorre dal 12 ottobre 2026 all\'11 giugno 2027», «sottoscritto il 7 ottobre 2026», nessuna domanda', /decorre dal 12 ottobre 2026 all'11 giugno 2027/.test(r.t) && /sottoscritto il 7 ottobre 2026/.test(r.t) && !r.dial, r.dial);
  r = await genera(pg, 'VERDI', 'Supervisione');
  T('W06 uomo, giorno 8: «nato in ESEMPIO l\'8 gennaio 1980», «Gentile Sig. Luca»', /nato in ESEMPIO l'8 gennaio 1980/.test(r.t) && /Gentile Sig\. Luca Verdi/.test(r.t), r.t.split('\n')[0]);
  T('W07 «decorre dall\'11 febbraio 2027 all\'8 maggio 2027», «sottoscritto l\'8 febbraio 2027»', /decorre dall'11 febbraio 2027 all'8 maggio 2027/.test(r.t) && /sottoscritto l'8 febbraio 2027/.test(r.t));
  T('W08 senza pausa: «Non sono previste pause delle attività del servizio.», nessuna domanda', /Note integrative: Non sono previste pause delle attività del servizio\./.test(r.t) && !r.dial, r.dial);
  r = await genera(pg, 'NERI', 'Progetto a corpo');
  T('W09 sesso mancante: «nato/a in ESEMPIO l\'11 agosto 1985», «Gentile Sig./Sig.ra Alex Neri»', /ALEX NERI, nato\/a in ESEMPIO l'11 agosto 1985/.test(r.t) && /Gentile Sig\.\/Sig\.ra Alex Neri/.test(r.t), r.t.split('\n')[0]);
  T('W10 a corpo: «compenso complessivo a corpo di € 1.500,00, a fronte», senza «per ora», nessuna domanda', /compenso complessivo a corpo di € 1\.500,00, a fronte/.test(r.t) && !/per ora/.test(r.t) && !r.dial, r.dial);
  T('W11 giorno 1: «decorre dal 1° settembre 2027 al 1° dicembre 2027»', /decorre dal 1° settembre 2027 al 1° dicembre 2027/.test(r.t));
  r = await genera(pg, 'NERI', 'Una data sola', [false]);
  T('W12 importo a corpo mancante e una sola data della pausa: domanda prima di scaricare con FRASE_COMPENSO e FRASE_PAUSA; Annulla = niente file', /FRASE_COMPENSO/.test(r.dial) && /FRASE_PAUSA/.test(r.dial) && !r.t, r.dial);
  const fV = path.join(OUT, 'tp4-vecchio.docx'); fs.writeFileSync(fV, await modello(VECCHIO)); await carica(pg, fV);
  r = await genera(pg, 'NERI', 'Progetto a corpo', [true]);
  T('W13 modello di prima (ver5): i segnaposto vecchi funzionano ancora («nato/a», «il 11 agosto» come prima)', /nato\/a in ESEMPIO il 11 agosto 1985/.test(r.t) && /decorre dal 1° settembre 2027/.test(r.t));
  if (VERO) {
    await carica(pg, VERO);
    for (const [n, o] of [['ROSSI', 'Laboratori'], ['VERDI', 'Supervisione'], ['NERI', 'Progetto a corpo']]) {
      r = await genera(pg, n, o);
      T('W14 modello vero (' + n + '): nessun {{…}} rimasto, nessuna domanda', !/\{\{|\}\}/.test(r.t) && !r.dial && r.t.length > 1000, r.dial);
    }
  }
  T('W15 nessun errore di pagina', !E.length, E.join(' | '));
  await br.close(); console.log('\nSUPERATI ' + P + ' · FALLITI ' + F); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
