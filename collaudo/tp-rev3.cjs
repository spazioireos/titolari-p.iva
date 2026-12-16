/* Collaudo rev 3 di TITOLARI DI PARTITA IVA (dati INVENTATI): campi della lettera d'incarico (clausole, privacy, prima dell'invio),
   valori di partenza, controlli, segnaposto nuovi nel contratto Word.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev3.cjs [porta] [modello-vero.docx (facoltativo)] [cartella-png]
   Senza il modello vero usa un modello INVENTATO con gli stessi segnaposto. Il modello vero di Christian NON sta nel repository. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const cp = require('child_process');
const LIB = '/home/user/rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/'; const JSZip = require(LIB + 'jszip');
const PORTA = process.argv[2] || '8340'; const BASE = 'http://127.0.0.1:' + PORTA + '/'; const VERO = process.argv[3] || ''; const PNG = process.argv[4] || '';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FO = 'spazio-ireos-foglio-ore', ADMIN = 'spazioireos@gmail.com', PWD = 'prova123';
let P = 0, F = 0; const T = (id, ok, d) => { ok ? P++ : F++; console.log((ok ? '  OK  ' : '  NO  ') + id + (d !== undefined ? '  -> ' + String(d).slice(0, 300) : '')); return ok; };
const C13 = ['cognome', 'nome', 'sesso', 'dataNascita', 'luogoNascita', 'cf', 'email', 'indRes', 'capRes', 'luogoRes', 'indDom', 'capDom', 'luogoDom'];
const scheda = (x) => { const o = { codice: '', dip: false, col: false, piva: false, archiviata: false, ver: 1, legami: {}, diff: [], partitaIva: '', ragSoc: '', pec: '' }; C13.forEach(c => o[c] = ''); return Object.assign(o, x); };
/* incarico salvato con la rev 2: senza i campi nuovi */
const I1 = { id: 'I1', anaId: 'A1', nome: 'ROSSI ANNA', oggetto: 'Laboratorio di musica', qualifica: 'INSEGNANTE', ambito: '', struttura: 'CENTRO DI PROVA', luogo: '', dataContratto: '07/10/2026', dataAvvio: '12/10/2026', dataConclusione: '11/06/2027',
  tipoComp: 'ora', tariffa: 23.5, monteOre: 100, importoCorpo: null, regime: 'forf', rivalsa: 'no', cassaNome: '', cassaPct: null, note: '', creato: 1, modificato: 1, ver: 1 };
const DOCS = {
  'anagrafiche/A1': scheda({ cognome: 'ROSSI', nome: 'ANNA', sesso: 'F', piva: true, partitaIva: '01234567897', cf: 'RSSNNA90A41F205X', email: 'anna.rossi@esempio.it', dataNascita: '05/03/1990', luogoNascita: 'PROVOPOLI', luogoRes: 'PROVOPOLI / PV', indRes: 'VIA UNO 1' }),
  'anagrafiche/A2': scheda({ cognome: 'VERDI', nome: 'LUCA', sesso: 'M', piva: true, partitaIva: '01234567897', cf: 'VRDLCU80A01F205X', email: 'luca@esempio.it', dataNascita: '01/01/1980', luogoNascita: 'ESEMPIO', luogoRes: 'ESEMPIO', indRes: 'VIA DUE 2' }),
  'incarichiPiva/I1': I1
};
const seme = id => ({ id, [FO]: { reset: true, users: [{ email: ADMIN, password: PWD, uid: 'ADMIN0001' }], docs: Object.assign({ 'users/ADMIN0001': { role: 'admin', name: 'AMMINISTRAZIONE' } }, DOCS) } });
async function apri(br, id){
  const ctx = await br.newContext({ viewport: { width: 1400, height: 950 }, acceptDownloads: true });
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme(id));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message.slice(0, 160)));
  pg.__risp = []; pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); const r = pg.__risp.length ? pg.__risp.shift() : true; (r ? d.accept() : d.dismiss()).catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail, #btnSalva', { timeout: 15000 });
  if (await pg.$('#lgMail')) { await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva', { timeout: 15000 }); }
  await pg.waitForTimeout(700); return { ctx, pg, E };
}
const dump = pg => pg.evaluate(p => __fakefb.dump(p), FO);
async function scrivi(pg, k, v){ const el = pg.locator('[data-inc="' + k + '"]'); await el.fill(''); if (v !== '') await el.type(String(v)); await el.press('Tab'); await pg.waitForTimeout(150); }
async function scegli(pg, k, v){ await pg.selectOption('[data-inc="' + k + '"]', v); await pg.waitForTimeout(300); }
async function modelloFinto(){
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  const p = t => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    p('{{NOME_COGNOME}}') + p('{{RESIDENZA_MAIUSCOLO}}') + p('{{NOME_COGNOME}}, {{NATO_A}} in {{LUOGO_NASCITA}} il {{DATA_NASCITA_ESTESA}}, residente in {{RESIDENZA}}, c.f. {{CODICE_FISCALE}}') +
    p('attività di {{QUALIFICA}}, da svolgersi in modalità {{MODALITA}}') + p('presso: {{STRUTTURA}}') +
    p('decorre dal {{DATA_AVVIO_ESTESA}} {{DATA_CONCLUSIONE_CON_ARTICOLO}}, almeno {{PREAVVISO_GIORNI}} giorni feriali') + p('penale di € {{PENALE_PREAVVISO}}') + p('inattività di almeno {{SOGLIA_INATTIVITA}} giorni') +
    p('compenso parametrato a € {{TARIFFA_ORARIA}} per ora') + p('{{FRASE_RIMBORSO}}') + p('cadenza {{CADENZA_FATTURAZIONE}}, liquidazione {{GIORNO_LIQUIDAZIONE_ESTESO}} giorno feriale') +
    p('foglio ore entro il giorno {{GIORNO_FOGLI_ORE}}') + p('email {{EMAIL}}') + p('pausa tra il giorno {{PAUSA_INIZIO}} e il giorno {{PAUSA_FINE}}') + p('{{LUOGO_FIRMA}}, {{DATA_CONTRATTO_ESTESA}}') +
    p('Gentile {{SIG}} {{NOME_COGNOME_TITOLO}},') + p('[{{ACCESSO_TUTTI}}] a tutti i dati') + p('[{{ACCESSO_COMUNI}}] esclusivamente ai dati comuni') + p('altra prova): {{CORSO_GDPR_NOTE}}') + '</w:body></w:document>');
  return z.generateAsync({ type: 'nodebuffer' });
}
async function testoDocx(buf){ const z = await JSZip.loadAsync(buf); return (await z.file('word/document.xml').async('string')).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
async function genera(pg, risp){
  pg.__risp = risp || [true]; pg.__dial = [];
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('[data-genera]')]);
  const f = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(f); return { f, t: await testoDocx(fs.readFileSync(f)), d: pg.__dial.slice() };
}
(async () => {
  const br = await chromium.launch();
  const A = await apri(br, 'tp3a'); const pg = A.pg;
  T('V01 targhetta rev 3 o successiva', (m => m && +m[1] >= 3)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))));
  await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300);
  await pg.locator('.inc-riga', { hasText: 'Laboratorio di musica' }).click(); await pg.waitForTimeout(400);
  const tit = await pg.$$eval('.inc.aperto .grp-tit', v => v.map(x => x.innerText));
  T('V02 gruppi nuovi: «Clausole del contratto», «Privacy (atto di nomina)», «Prima dell\'invio»', tit.indexOf('Clausole del contratto') >= 0 && tit.indexOf('Privacy (atto di nomina)') >= 0 && tit.indexOf("Prima dell'invio") >= 0, tit.join(' | '));
  const val = async k => pg.inputValue('[data-inc="' + k + '"]');
  const v = { mod: (await pg.$('[data-inc="modalita"]')) ? await val('modalita') : 'frontale sia indiretta (casella tolta dalla rev 7)', pre: await val('preavvisoGg'), pen: await val('penale'), sog: await val('sogliaInatt'), rim: await val('rimborso'), cad: await val('cadenza'), liq: await val('giornoLiq'), fog: await val('giornoFogli'), vol: (await pg.$('[data-inc="volumeOre"]')) ? await val('volumeOre') : 'Allegato A (casella tolta dalla rev 5)', lf: await val('luogoFirma'), acc: await val('accessoDati'), r28: await val('resp28'), gd: await val('corsoGdpr'), al: await val('allegatoA') };
  T('V03 incarico salvato prima della rev 3: valori di partenza della lettera d\'esempio', v.pre === '15' && v.pen === '100' && v.sog === '30' && v.rim === 'no' && v.cad === 'mensile' && v.liq === '8' && v.fog === '5' && /Allegato A/.test(v.vol) && v.lf === 'Milano' && v.acc === 'comuni' && v.r28 === 'no' && v.gd === 'si' && v.al === 'no' && /frontale sia indiretta/.test(v.mod), JSON.stringify(v));
  T('V04 … senza accendere il 💾 (niente da salvare solo per averlo aperto)', await pg.$eval('#btnSalva', b => b.disabled));
  T('V05 caselle nuove gialle col bordo ambra', (await pg.$eval('[data-inc="preavvisoGg"]', e => getComputedStyle(e).backgroundColor + ' ' + getComputedStyle(e).borderTopColor)) === 'rgb(255, 253, 231) rgb(245, 158, 11)');
  let av = await pg.innerText('#avvInc');
  T('V06 avviso «prima dell\'invio manca: Allegato A pronto, Statuto e Regolamento inviati, documento d\'identità ricevuto»', /prima dell'invio manca: Allegato A pronto, Statuto e Regolamento inviati, documento d'identità ricevuto/.test(av), av.replace(/\n/g, ' '));
  await scegli(pg, 'corsoGdpr', 'no');
  T('V07 corso GDPR «no»: compare la motivazione e l\'avviso chiede di scriverla', !!(await pg.$('[data-inc="corsoGdprNote"]')) && /corso GDPR non svolto/.test(await pg.innerText('#avvInc')));
  await scrivi(pg, 'corsoGdprNote', 'attestato in arrivo'); await scrivi(pg, 'giornoLiq', '40'); await scrivi(pg, 'pausaDal', '10/01/2027'); await scrivi(pg, 'pausaAl', '19/12/2026');
  av = await pg.innerText('#avvInc');
  T('V08 giorno 40 e pausa al rovescio: «Non si può salvare» con i due motivi', /giorno fra 1 e 31/.test(av) && /fine della pausa viene prima/.test(av), av.replace(/\n/g, ' '));
  pg.__dial = []; await pg.click('#btnSalva'); await pg.waitForTimeout(400);
  T('V09 … e il 💾 si rifiuta', /Non salvo/.test(pg.__dial[0] || ''), pg.__dial[0]);
  await scrivi(pg, 'giornoLiq', '11'); await scrivi(pg, 'pausaDal', '19/12/2026'); await scrivi(pg, 'pausaAl', '10/01/2027'); await scrivi(pg, 'dataContratto', '20/10/2026');
  T('V10 data del contratto dopo la decorrenza: avviso giallo (non blocca)', /data del contratto \(firma\) viene dopo la decorrenza/.test(await pg.innerText('#avvInc')));
  await scrivi(pg, 'dataContratto', '07/10/2026');
  await scegli(pg, 'accessoDati', 'tutti'); await scegli(pg, 'rimborso', 'si'); await scegli(pg, 'allegatoA', 'si'); await scegli(pg, 'statutoInviati', 'si'); await scegli(pg, 'docIdentita', 'si');
  T('V11 tutto spuntato: sparisce l\'avviso «prima dell\'invio»', !/prima dell'invio manca/.test(await pg.innerText('#avvInc')));
  await pg.click('#btnSalva'); await pg.waitForTimeout(900);
  const x = (await dump(pg))['incarichiPiva/I1'];
  T('V12 col 💾 i campi nuovi sono nell\'archivio (numeri veri)', x.preavvisoGg === 15 && x.penale === 100 && x.giornoLiq === 11 && x.pausaDal === '19/12/2026' && x.accessoDati === 'tutti' && x.corsoGdpr === 'no' && x.corsoGdprNote === 'attestato in arrivo' && x.rimborso === 'si' && x.allegatoA === 'si' && x.luogoFirma === 'Milano', JSON.stringify(x).slice(0, 300));
  /* modello */
  const buf = VERO ? fs.readFileSync(VERO) : await modelloFinto();
  const fc = pg.waitForEvent('filechooser'); await pg.click('#btnModello'); const f = await fc; await f.setFiles({ name: VERO ? 'Modello vero.docx' : 'Modello finto.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: buf }); await pg.waitForTimeout(800);
  let g = await genera(pg, [true]);
  const t = g.t;
  T('V13 contratto: nessuna domanda (tutti i dati ci sono) e nessun segnaposto rimasto', g.d.length === 0 && !/\{\{/.test(t), g.d.join(' | ') + ' ' + (t.match(/\{\{[^}]*\}\}/g) || []).join(','));
  T('V14 persona: «ANNA ROSSI», «nata in PROVOPOLI il 5 marzo 1990», residenza, codice fiscale, «Gentile Sig.ra Anna Rossi»', /ANNA ROSSI/.test(t) && /nata in PROVOPOLI il 5 marzo 1990/.test(t) && /PROVOPOLI \/ PV – VIA UNO 1/.test(t) && /RSSNNA90A41F205X/.test(t) && /Gentile Sig\.ra Anna Rossi/.test(t));
  T('V15 date: «dal 12 ottobre 2026 all\'11 giugno 2027», firma «Milano, 7 ottobre 2026»', /dal 12 ottobre 2026 all'11 giugno 2027/.test(t) && /Milano, 7 ottobre 2026/.test(t));
  T('V16 clausole: 15 giorni feriali, € 100,00, 30 giorni, € 23,50, cadenza mensile, «l\'11° giorno feriale», giorno 5, pausa 19/12/2026 – 10/01/2027', /almeno 15 giorni feriali/.test(t) && /€ 100,00/.test(t) && /almeno 30 giorni/.test(t) && /€ 23,50/.test(t) && /cadenza mensile/.test(t) && /l'11° giorno feriale/.test(t) && /giorno 5/.test(t) && /19\/12\/2026/.test(t) && /10\/01\/2027/.test(t));
  T('V17 rimborso «previsto»: la frase del rimborso cambia', /È previsto il rimborso delle spese/.test(t) && !/non è previsto alcun rimborso/.test(t));
  T('V18 privacy: [X] a tutti i dati, [ ] solo comuni; motivazione del corso GDPR al posto della riga', /\[X\] a tutti i dati/.test(t) && /\[ \] esclusivamente/.test(t) && /attestato in arrivo/.test(t));
  T('V19 email della persona', /anna\.rossi@esempio\.it/.test(t));
  if (VERO){ const ass = String(process.env.TP3_ASSENTI || '').split(',').map(x => x.trim()).filter(Boolean);   /* parole che NON devono restare (date da riga di comando: niente dati veri nel repository) */
    T('V19b modello vero: nessuna delle parole di TP3_ASSENTI rimasta (' + ass.length + ')', ass.length > 0 && ass.every(w => t.indexOf(w) < 0));
    const d = path.join(OUT, 'pdf3'); fs.mkdirSync(d, { recursive: true }); try { cp.execSync('cd ' + JSON.stringify(d) + ' && timeout 120 soffice --headless --convert-to pdf ' + JSON.stringify(g.f) + ' >/dev/null 2>&1'); } catch (e) {}
    const pdf = path.join(d, path.basename(g.f).replace(/\.docx$/, '.pdf')); const inf = fs.existsSync(pdf) ? cp.execSync('pdfinfo ' + JSON.stringify(pdf)).toString() : '';
    T('V19c il contratto vero si apre con LibreOffice (PDF)', /Pages:\s+\d+/.test(inf), (/Pages:\s+\d+/.exec(inf) || [''])[0]);
    if (PNG && inf) cp.execSync('pdftoppm -png -r 60 -f 1 -l 3 ' + JSON.stringify(pdf) + ' ' + JSON.stringify(path.join(PNG, 'contratto')));
  }
  /* uomo, accesso solo comuni, corso sì, rimborso no, pausa vuota */
  await pg.locator('.voce', { hasText: 'VERDI' }).click(); await pg.waitForTimeout(300); await pg.click('#btnNuovoInc'); await pg.waitForTimeout(300);
  await scrivi(pg, 'oggetto', 'Corso'); await ((await pg.$('[data-lista="qualifica"]')) ? (async () => { await pg.selectOption('[data-lista="qualifica"]', 'FORMATORE'); await pg.waitForTimeout(300); })() : scrivi(pg, 'qualifica', 'FORMATORE'));   /* dalla rev 8 la qualifica è una tendina */ await scrivi(pg, 'struttura', 'SEDE'); await scrivi(pg, 'dataContratto', '01/02/2027'); await scrivi(pg, 'dataAvvio', '01/02/2027'); await scrivi(pg, 'dataConclusione', '08/05/2027');
  await scrivi(pg, 'tariffa', '30'); await scrivi(pg, 'monteOre', '10'); await scrivi(pg, 'giornoLiq', '5');
  g = await genera(pg, [true]);
  T('V20 uomo: «nato», «Sig.»; «al 8» no: «all\'8 maggio 2027»; «il 5° giorno feriale»; [ ] tutti, [X] comuni; riga del corso GDPR vuota da firmare; frase del rimborso di serie', /nato in ESEMPIO/.test(g.t) && /Gentile Sig\. Luca Verdi/.test(g.t) && /all'8 maggio 2027/.test(g.t) && /il 5° giorno feriale/.test(g.t) && /\[ \] a tutti/.test(g.t) && /\[X\] esclusivamente/.test(g.t) && /altra prova\): ______________________________/.test(g.t) && /non è previsto alcun rimborso spese/.test(g.t), g.t.replace(/\n/g, ' ').slice(0, 300));
  /* rev 4: un modello con {{FRASE_PAUSA}} (modello vero ver6) scrive «Non sono previste pause…» e non chiede; uno coi segnaposto della pausa chiede */
  if (/Non sono previste pause/.test(g.t)) T('V21 pausa non scritta (modello con FRASE_PAUSA): «Non sono previste pause delle attività del servizio.» e nessuna domanda sulla pausa né sulle caselle [ ]', !/PAUSA|ACCESSO_/.test(g.d[0] || ''), g.d[0]);
  else T('V21 pausa non scritta: la domanda prima di scaricare nomina PAUSA_INIZIO e PAUSA_FINE (e non le caselle [ ])', /PAUSA_INIZIO/.test(g.d[0] || '') && /PAUSA_FINE/.test(g.d[0] || '') && !/ACCESSO_/.test(g.d[0] || ''), g.d[0]);
  pg.__dial = []; await pg.click('#btnSegn'); await pg.waitForTimeout(300);
  const seg = await pg.innerText('#modale-corpo');
  T('V22 «❓ Segnaposto» elenca i nuovi (NOME_COGNOME, DATA_AVVIO_ESTESA, PENALE_PREAVVISO, ACCESSO_COMUNI, COOP_RAGIONE_SOCIALE)', ['NOME_COGNOME', 'DATA_AVVIO_ESTESA', 'PENALE_PREAVVISO', 'ACCESSO_COMUNI', 'COOP_RAGIONE_SOCIALE'].every(k => seg.indexOf('{{' + k + '}}') >= 0));
  await pg.click('#btnChiudiMod');
  T('V23 zero errori di pagina', A.E.length === 0, A.E.join(' | '));
  if (PNG){ await pg.locator('.voce', { hasText: 'ROSSI' }).click(); await pg.waitForTimeout(300); await pg.locator('.inc-riga', { hasText: 'Laboratorio di musica' }).click(); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(PNG, 'tp3-1400.png'), fullPage: true }); }
  await A.ctx.close(); await br.close();
  console.log('\n=== tp-rev3: ' + P + ' superati, ' + F + ' falliti ===');
})().catch(e => { console.error(e); process.exit(1); });
