/* Collaudo rev 1 di TITOLARI DI PARTITA IVA (dati INVENTATI): elenco da Anagrafiche, incarichi, calcoli fiscali, 💾, contratto Word,
   backup/ripristino, Excel A4, telefono. Banco comune 8340 (cartella tpiva/), finta Firebase.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev1.cjs [porta] [cartella-png] */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const cp = require('child_process');
const LIB = '/home/user/rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/';
const JSZip = require(LIB + 'jszip'); const EJ = require(LIB + 'exceljs');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const PNG = process.argv[3] || '';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const scheda = (x) => { const o = { codice: '', dip: false, col: false, piva: false, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const DOCS = {
  'anagrafiche/A1': scheda({ cognome: 'ROSSI', nome: 'ANNA', piva: true, partitaIva: '01234567897', cf: 'RSSNNA90A41F205X', pec: 'anna@pec.it', indRes: 'VIA UNO 1', capRes: '20100', luogoRes: 'PROVOPOLI', dataNascita: '01/01/1990', luogoNascita: 'PROVOPOLI' }),
  'anagrafiche/A2': scheda({ cognome: 'VERDI', nome: 'LUCA', piva: true, partitaIva: '12345' }),
  'anagrafiche/A3': scheda({ cognome: 'NERI', nome: 'PIA', dip: true }),
  'anagrafiche/A4': scheda({ cognome: 'BLU', nome: 'ADA', piva: true, archiviata: true, partitaIva: '11111111115' })
};
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: Object.assign({ 'users/ADMIN0001': { role: 'admin', name: 'AMMINISTRAZIONE' } }, DOCS) } });
async function apri(br, id, vp){
  const ctx = await br.newContext({ viewport: vp || { width: 1400, height: 950 }, acceptDownloads: true });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme(id));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message.slice(0, 160)));
  pg.__risp = []; pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); const r = pg.__risp.length ? pg.__risp.shift() : true; (r ? d.accept() : d.dismiss()).catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail, #btnSalva', { timeout: 15000 });
  if (await pg.$('#lgMail')) { await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva', { timeout: 15000 }); }
  await pg.waitForTimeout(600); return { ctx, pg, E };
}
const dump = pg => pg.evaluate(p => __fakefb.dump(p), FO);
const incDB = async pg => { const d = await dump(pg); return Object.keys(d).filter(k => /^incarichiPiva\//.test(k)).map(k => d[k]); };
const calc = pg => pg.$$eval('#calc tr', r => r.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
async function scrivi(pg, k, v){ const el = pg.locator('[data-inc="' + k + '"]'); await el.fill(''); await el.type(String(v)); await el.press('Tab'); await pg.waitForTimeout(150); }
async function scegli(pg, k, v){ await pg.selectOption('[data-inc="' + k + '"]', v); await pg.waitForTimeout(300); }
async function modelloDocx(){
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  const p = t => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    p('Contratto con {{COGNOME}} {{NOME}}, C.F. {{CODICE_FISCALE}}') +
    '<w:p><w:r><w:t xml:space="preserve">Partita IVA {{PARTITA </w:t></w:r><w:r><w:t xml:space="preserve">IVA}} PEC {{PEC}}</w:t></w:r></w:p>' +
    p('Oggetto: {{OGGETTO}} dal {{DATA_AVVIO}} al {{Data di conclusione}}') + p('Compenso {{TIPO_COMPENSO}}: € {{TARIFFA_ORARIA}} l\'ora per {{MONTE_ORE}} ore, massimo € {{COMPENSO_MASSIMO}}') +
    p('Regime {{REGIME}}, {{RIVALSA}} € {{IMPORTO_RIVALSA}}, IVA {{IVA}} € {{IMPORTO_IVA}}, totale € {{TOTALE_FATTURA}}, ritenuta € {{IMPORTO_RITENUTA}}, netto € {{NETTO}}') +
    p('{{CLAUSOLA_FISCALE}}') + p('Struttura: {{STRUTTURA}}') + '</w:body></w:document>');
  return z.generateAsync({ type: 'nodebuffer' });
}
(async () => {
  const br = await chromium.launch();
  const A = await apri(br, 'tp1'); const pg = A.pg;
  T('T01 targhetta rev 1', /rev [0-9]+ · /.test(await pg.innerText('.testa .rev')));
  let voci = await pg.$$eval('.voce .v-nome', v => v.map(x => x.innerText));
  T('T02 elenco: solo i titolari P.IVA non archiviati (ROSSI, VERDI), non il dipendente NERI né l\'archiviata BLU', JSON.stringify(voci) === '["ROSSI ANNA","VERDI LUCA"]', voci.join(','));
  await pg.check('#vediArch'); await pg.waitForTimeout(300); voci = await pg.$$eval('.voce .v-nome', v => v.map(x => x.innerText));
  T('T03 «mostra anche gli archiviati» fa comparire BLU', voci.indexOf('BLU ADA') >= 0, voci.join(','));
  await pg.uncheck('#vediArch'); await pg.waitForTimeout(200);
  await pg.locator('.voce', { hasText: 'VERDI' }).click(); await pg.waitForTimeout(300);
  T('T04 VERDI: avviso partita IVA che non torna e codice fiscale mancante (da Anagrafiche)', /partita IVA scritta in Anagrafiche non torna/.test(await pg.innerText('#scheda')) && /manca il codice fiscale/.test(await pg.innerText('#scheda')));
  await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300);
  const sd = await pg.innerText('.sch-dati');
  T('T05 ROSSI: dati grigi da Anagrafiche (partita IVA, PEC, residenza), nessun avviso', /01234567897/.test(sd) && /anna@pec\.it/.test(sd) && /VIA UNO 1/.test(sd) && !(await pg.$('#scheda .avv-giallo')), sd.replace(/\n/g, ' '));
  const prima = JSON.stringify(await incDB(pg));
  await pg.click('#btnNuovoInc'); await pg.waitForTimeout(300);
  await scrivi(pg, 'oggetto', 'Laboratorio di musica'); await scrivi(pg, 'struttura', 'CAG PROVA');
  await scrivi(pg, 'dataAvvio', '01/09/2026'); await scrivi(pg, 'dataConclusione', '30/06/2027'); await scrivi(pg, 'dataContratto', '25/08/2026');
  await scrivi(pg, 'tariffa', '25'); await scrivi(pg, 'monteOre', '100');
  await scegli(pg, 'rivalsa', 'inps');
  let c = await calc(pg);
  T('T06 forfettario + rivalsa INPS: compenso 2.500, rivalsa 100, imponibile 2.600, IVA 0, totale 2.600, ritenuta 0, netto 2.600', c.join('|') === 'Compenso massimo (25 €/ora × 100 ore) € 2.500,00|rivalsa INPS 4% € 100,00|Imponibile € 2.600,00|IVA (non applicata: regime forfettario) € 0,00|Totale fattura € 2.600,00|Ritenuta d\'acconto (non applicata: regime forfettario) € 0,00|Netto da pagare € 2.600,00', c.join('|'));
  T('T07 nota del bollo da 2 € sopra 77,47 €', /bollo da 2 €/.test(await pg.innerText('#calc')));
  await scegli(pg, 'regime', 'ord'); c = await calc(pg);
  T('T08 ordinario + rivalsa INPS: IVA 572 (22% di 2.600), totale 3.172, ritenuta 520 (20% di compenso + rivalsa), netto 2.652', /IVA 22% € 572,00/.test(c.join('|')) && /Totale fattura € 3\.172,00/.test(c.join('|')) && /Ritenuta d'acconto 20% \(su € 2\.600,00\) € 520,00/.test(c.join('|')) && /Netto da pagare € 2\.652,00/.test(c.join('|')), c.join('|'));
  await scegli(pg, 'rivalsa', 'cassa'); await scrivi(pg, 'cassaNome', 'Cassa prova'); await scrivi(pg, 'cassaPct', '4'); c = await calc(pg);
  T('T09 ordinario + cassa 4%: IVA 572, totale 3.172, ritenuta 500 (solo sul compenso), netto 2.672', /contributo integrativo Cassa prova 4% € 100,00/.test(c.join('|')) && /IVA 22% € 572,00/.test(c.join('|')) && /su € 2\.500,00\) € 500,00/.test(c.join('|')) && /Netto da pagare € 2\.672,00/.test(c.join('|')), c.join('|'));
  T('T10 niente scritto nell\'archivio prima del 💾', JSON.stringify(await incDB(pg)) === prima);
  await pg.locator('[data-inc="tariffa"]').fill(''); await pg.locator('[data-inc="tariffa"]').type('-30,5'); await pg.locator('[data-inc="tariffa"]').press('Tab'); await pg.waitForTimeout(200);
  T('T11 il meno non entra: «-30,5» diventa 30,5', await pg.inputValue('[data-inc="tariffa"]') === '30,5', await pg.inputValue('[data-inc="tariffa"]'));
  await scrivi(pg, 'tariffa', '25');
  await scrivi(pg, 'dataConclusione', '31/02/2027');
  pg.__dial = []; await pg.click('#btnSalva'); await pg.waitForTimeout(400);
  T('T12 data impossibile: il 💾 si rifiuta e lo dice, niente scritto', /Non salvo/.test(pg.__dial[0] || '') && /non è una data vera/.test(pg.__dial[0] || '') && JSON.stringify(await incDB(pg)) === prima, pg.__dial[0]);
  await scrivi(pg, 'dataConclusione', '30/06/2027');
  await pg.click('#btnSalva'); await pg.waitForTimeout(900);
  let db = await incDB(pg);
  T('T13 col 💾 l\'incarico arriva nell\'archivio con i suoi dati (numeri veri)', db.length === 1 && db[0].anaId === 'A1' && db[0].tariffa === 25 && db[0].monteOre === 100 && db[0].regime === 'ord' && db[0].rivalsa === 'cassa' && db[0].cassaPct === 4 && db[0].dataConclusione === '30/06/2027', JSON.stringify(db[0]));
  /* contratto Word */
  pg.__risp = [true]; pg.__dial = [];
  const fc1 = pg.waitForEvent('filechooser'); await pg.click('[data-genera]'); const fc = await fc1;
  const dlP = pg.waitForEvent('download', { timeout: 15000 });
  await fc.setFiles({ name: 'Modello prova.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: await modelloDocx() });
  const dl = await dlP; const fdoc = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(fdoc);
  T('T14 senza modello lo chiede, lo memorizza e scarica il contratto col nome giusto', /non c'è ancora il modello Word/i.test(pg.__dial[0] || '') && /^Contratto P\.IVA ROSSI ANNA 2026 - \d\d[a-z]{3}\d\d - rev\d+ - \d\d\.\d\d\.docx$/.test(dl.suggestedFilename()), dl.suggestedFilename());
  const xml = await (await JSZip.loadAsync(fs.readFileSync(fdoc))).file('word/document.xml').async('string'); const tx = xml.replace(/<[^>]+>/g, '');
  T('T15 contratto: dati anagrafici, partita IVA (segnaposto a parole spezzato da Word), date e importi al loro posto', /Contratto con ROSSI ANNA, C\.F\. RSSNNA90A41F205X/.test(tx) && /Partita IVA 01234567897 PEC anna@pec\.it/.test(tx) && /dal 01\/09\/2026 al 30\/06\/2027/.test(tx) && /€ 25,00 l'ora per 100 ore, massimo € 2\.500,00/.test(tx) && /totale € 3\.172,00, ritenuta € 500,00, netto € 2\.672,00/.test(tx), tx.slice(0, 300));
  T('T16 clausola fiscale dell\'ordinario con la cassa, nessun segnaposto rimasto', /regime ordinario/.test(tx) && /contributo integrativo della cassa professionale non è soggetto a ritenuta/.test(tx) && !/\{\{/.test(tx));
  /* dato vuoto: chiede prima di scaricare */
  await pg.locator('[data-inc="struttura"]').fill(''); await pg.locator('[data-inc="struttura"]').press('Tab'); await pg.waitForTimeout(200);
  pg.__risp = [false]; pg.__dial = []; await pg.click('[data-genera]'); await pg.waitForTimeout(800);
  T('T17 dato vuoto (Struttura): domanda prima di scaricare, Annulla = niente file', /resteranno VUOTI questi dati[^\n]*STRUTTURA/.test(pg.__dial[0] || ''), pg.__dial[0]);
  await scrivi(pg, 'struttura', 'CAG PROVA');
  /* secondo incarico a corpo */
  await pg.click('#btnNuovoInc'); await pg.waitForTimeout(300);
  await scrivi(pg, 'oggetto', 'Consulenza grafica'); await scegli(pg, 'tipoComp', 'corpo'); await scrivi(pg, 'importoCorpo', '1.234,56');
  c = await calc(pg);
  T('T18 a corpo forfettario senza rivalsa: «1.234,56» letto giusto, totale = netto = 1.234,56', /Compenso massimo \(a corpo\) € 1\.234,56/.test(c.join('|')) && /Netto da pagare € 1\.234,56/.test(c.join('|')), c.join('|'));
  await pg.click('#btnSalva'); await pg.waitForTimeout(900);
  T('T19 due incarichi nell\'archivio', (await incDB(pg)).length === 2);
  /* reload */
  await pg.reload(); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300);
  T('T20 dopo il ricaricamento ROSSI ha 2 incarichi, il modello Word è ricordato', /Incarichi \(2\)/.test(await pg.innerText('#scheda')) && /Modello Word ✓/.test(await pg.innerText('#btnModello')));
  /* Excel */
  const [dx] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#btnExcel')]); const fx = path.join(OUT, dx.suggestedFilename()); await dx.saveAs(fx);
  const wb = new EJ.Workbook(); await wb.xlsx.readFile(fx); const ws = wb.worksheets[0]; let tot = null; ws.eachRow(r => { if (/^TOTALE/.test(String(r.getCell(1).value || ''))) tot = r; });
  T('T21 Excel A4 orizzontale, una pagina in larghezza, intestazione ripetuta, «Pagina N di M», autore Christian', ws.pageSetup.paperSize === 9 && ws.pageSetup.orientation === 'landscape' && ws.pageSetup.fitToWidth === 1 && !!ws.pageSetup.printTitlesRow && /Pagina &P di &N/.test(ws.headerFooter.oddFooter) && wb.creator === 'Christian', dx.suggestedFilename());
  T('T22 Excel: totale compensi 3.734,56 e netto 3.906,56', tot && Math.abs(tot.getCell(9).value - 3734.56) < 0.001 && Math.abs(tot.getCell(15).value - 3906.56) < 0.001, tot && [tot.getCell(9).value, tot.getCell(15).value].join(' '));
  const d = path.join(OUT, 'pdf'); fs.mkdirSync(d, { recursive: true }); try { cp.execSync('cd ' + JSON.stringify(d) + ' && timeout 120 soffice --headless --convert-to pdf ' + JSON.stringify(fx) + ' >/dev/null 2>&1'); } catch (e) {}
  const pdf = path.join(d, path.basename(fx).replace(/\.xlsx$/, '.pdf')); const inf = fs.existsSync(pdf) ? cp.execSync('pdfinfo ' + JSON.stringify(pdf)).toString() : '';
  T('T23 LibreOffice → PDF in A4', /\(A4\)/.test(inf), (/Pages:\s+\d+/.exec(inf) || [''])[0]);
  if (PNG && fs.existsSync(pdf)) cp.execSync('pdftoppm -png -r 70 -f 1 -l 1 ' + JSON.stringify(pdf) + ' ' + JSON.stringify(path.join(PNG, 'tp1-excel')));
  /* backup */
  const [db1] = await Promise.all([pg.waitForEvent('download'), pg.click('#btnBackup')]); const fb = path.join(OUT, 'backup.json'); await db1.saveAs(fb);
  const bk = JSON.parse(fs.readFileSync(fb, 'utf8'));
  T('T24 backup: app, schema 1, 2 incarichi e il modello Word', bk.__app === 'Titolari P.IVA' && bk.__schema === 1 && bk.incarichi.length === 2 && bk.modello && bk.modello.nome === 'Modello prova.docx', db1.suggestedFilename());
  /* eliminazione */
  await pg.locator('.inc-riga', { hasText: 'Consulenza grafica' }).click(); await pg.waitForTimeout(300);
  pg.__risp = [false]; pg.__dial = []; await pg.click('[data-elimina]'); await pg.waitForTimeout(300);
  T('T25 elimina: conferma che nomina l\'incarico; Annulla = resta', /ELIMINARE l'incarico «Consulenza grafica» di ROSSI ANNA/.test(pg.__dial[0] || '') && /Incarichi \(2\)/.test(await pg.innerText('#scheda')), pg.__dial[0]);
  pg.__risp = [true]; await pg.click('[data-elimina]'); await pg.waitForTimeout(300);
  T('T26 confermando sparisce a video ma resta nell\'archivio fino al 💾', /Incarichi \(1\)/.test(await pg.innerText('#scheda')) && (await incDB(pg)).length === 2);
  await pg.click('#btnSalva'); await pg.waitForTimeout(900);
  T('T27 col 💾 è cancellato dall\'archivio', (await incDB(pg)).length === 1);
  /* ripristino */
  const carica = async (nome, buf) => { const fcP = pg.waitForEvent('filechooser'); await pg.click('#btnRipr'); const f2 = await fcP; await f2.setFiles({ name: nome, mimeType: 'application/json', buffer: buf }); await pg.waitForTimeout(900); };
  pg.__dial = []; await carica('rotto.json', Buffer.from('{"__app":"Anagrafiche"}'));
  T('T28 backup sbagliato rifiutato, niente toccato', /Backup rifiutato/.test(pg.__dial[0] || '') && (await incDB(pg)).length === 1, pg.__dial[0]);
  pg.__risp = [true, true, true]; pg.__dial = []; await carica('buono.json', fs.readFileSync(fb)); await pg.waitForTimeout(800);
  T('T29 ripristino del backup: tornano 2 incarichi', (await incDB(pg)).length === 2, pg.__dial.join(' | ').slice(0, 200));
  T('T30 zero errori di pagina', A.E.length === 0, A.E.join(' | '));
  if (PNG){ await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300); await pg.locator('.inc-riga').first().click(); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(PNG, 'tp1-1400.png'), fullPage: true }); }
  await A.ctx.close();
  /* telefono */
  const B = await apri(br, 'tp1b', { width: 390, height: 844 }); await B.pg.locator('.voce', { hasText: 'ROSSI' }).click(); await B.pg.waitForTimeout(300);
  await B.pg.click('#btnNuovoInc'); await B.pg.waitForTimeout(300);
  const larg = await B.pg.evaluate(() => document.documentElement.scrollWidth);
  T('T31 a 390px niente scorrimento laterale', larg <= 390, larg);
  if (PNG) await B.pg.screenshot({ path: path.join(PNG, 'tp1-390.png'), fullPage: true });
  T('T32 zero errori di pagina (telefono)', B.E.length === 0, B.E.join(' | '));
  await br.close(); console.log('\n=== tp-rev1: ' + P + ' superati, ' + F + ' falliti ==='); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
