/* Collaudo rev 9 di TITOLARI DI PARTITA IVA (dati e modello INVENTATI): una graffa staccata da Word in un altro pezzo di testo
   («{{NOME_COGNOME}» + «}», «{» + «{SIG}}») si riattacca. Confronto con la rev 8 congelata (/tpiva8/ del banco comune).
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev9.cjs [porta] [modello-vero.docx (facoltativo)]
   Il modello vero di Christian NON sta nel repository. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const LIB = '/home/user/rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/'; const JSZip = require(LIB + 'jszip');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const VERO = process.argv[3] || '';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const scheda = x => { const o = { codice: '', dip: false, col: false, piva: true, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '01234567897', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
const I1 = { id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Laboratorio', qualifica: 'INSEGNANTE', ambito: '', struttura: 'CENTRO DI PROVA', luogo: '', dataContratto: '07/10/2026', dataAvvio: '12/10/2026', dataConclusione: '11/06/2027',
  tipoComp: 'ora', tariffa: 23.5, monteOre: 100, importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1, luogoFirma: 'Milano', corsoGdpr: 'si', allegatoA: 'si', statutoInviati: 'si', docIdentita: 'si' };
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: { 'users/ADMIN0001': { role: 'admin' },
  'anagrafiche/A1': scheda({ cognome: 'ROSSI', nome: 'ANNA', sesso: 'F', cf: 'RSSNNA90A41F205X', email: 'a@esempio.it', dataNascita: '05/03/1990', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI', indRes: 'VIA UNO 1' }), 'incarichiPiva/I1': I1 } } });
async function modello(){
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  const p = t => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    p('{{NOME_COGNOME}}, {{NATO_A}} in {{LUOGO_NASCITA}}') +
    '<w:p><w:r><w:t xml:space="preserve">Il Professionista ({{NOME_COGNOME}</w:t></w:r><w:proofErr w:type="gramStart"/><w:r><w:rPr><w:highlight w:val="yellow"/></w:rPr><w:t>}</w:t></w:r><w:r><w:t xml:space="preserve">)  Firmare qui</w:t></w:r></w:p>' +
    '<w:p><w:r><w:t xml:space="preserve">Gentile {</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>{SIG}} {{NOME_COGNOME_TITOLO}},</w:t></w:r></w:p>' +
    p('graffe sole: { e } restano') + '</w:body></w:document>');
  return z.generateAsync({ type: 'nodebuffer' });
}
async function prova(br, dir, buf, id){
  const ctx = await br.newContext({ viewport: { width: 1400, height: 950 }, acceptDownloads: true });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme(id));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message.slice(0, 160))); const D = []; pg.on('dialog', d => { D.push(d.message()); d.accept().catch(() => {}); });
  await pg.goto(BASE + dir + '/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  const rev = await pg.innerText('.testa .rev');
  const fc = pg.waitForEvent('filechooser'); await pg.click('#btnModello'); await (await fc).setFiles({ name: 'Modello.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: buf }); await pg.waitForTimeout(800);
  await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300); await pg.locator('.inc-riga', { hasText: VERO ? '' : 'Laboratorio' }).first().click(); await pg.waitForTimeout(400);
  D.length = 0; const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('[data-genera]')]);
  const f = path.join(OUT, 'r9-' + dir + '.docx'); await dl.saveAs(f);
  const xml = await (await JSZip.loadAsync(fs.readFileSync(f))).file('word/document.xml').async('string');
  const t = xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  await ctx.close(); return { rev, t, xml, D: D.slice(), E };
}
(async () => {
  const br = await chromium.launch(); const buf = VERO ? fs.readFileSync(VERO) : await modello();
  const a = await prova(br, 'tpiva8', buf, 'tp9a'), b = await prova(br, 'tpiva', buf, 'tp9b');
  T('W00 versioni a confronto: rev 8 e rev 9 o successiva', /rev 8 /.test(a.rev) && (m => m && +m[1] >= 9)(/rev (\d+) /.exec(b.rev)), a.rev + ' / ' + b.rev);
  const resti = x => (x.t.match(/\{\{[^}\n]*\}\}?/g) || []);
  T('W01 rev 8: segnaposto rimasti nella lettera (difetto riprodotto)', resti(a).length > 0, resti(a).join(' '));
  T('W02 rev 9: nessun segnaposto rimasto', resti(b).length === 0, resti(b).join(' ') || 'nessuno');
  T('W03 rev 9: nessuna domanda prima di scaricare', b.D.length === 0, b.D.join(' | ').slice(0, 200));
  if (!VERO){
    T('W04 rev 9: «Il Professionista (ANNA ROSSI)  Firmare qui» (graffa di chiusura staccata)', /Il Professionista \(ANNA ROSSI\)  Firmare qui/.test(b.t), (b.t.match(/Il Professionista[^\n]*/) || [''])[0]);
    T('W05 rev 9: «Gentile Sig.ra Anna Rossi,» (graffa d\'apertura staccata)', /Gentile Sig\.ra Anna Rossi,/.test(b.t), (b.t.match(/Gentile[^\n]*/) || [''])[0]);
    T('W06 graffe sole nel testo restano come sono', /graffe sole: \{ e \} restano/.test(b.t));
  }
  T('W07 il documento resta XML ben formato (stesso numero di <w:t> aperti e chiusi)', (b.xml.match(/<w:t[ >]/g) || []).length === (b.xml.match(/<\/w:t>/g) || []).length);
  T('W08 zero errori di pagina', a.E.length + b.E.length === 0, a.E.concat(b.E).join(' | '));
  await br.close(); console.log('\n=== tp-rev9: ' + P + ' superati, ' + F + ' falliti ===');
})().catch(e => { console.error(e); process.exit(1); });
