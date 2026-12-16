/* Collaudo rev 5 di TITOLARI DI PARTITA IVA (dati INVENTATI): massimale di ore (anche non determinato) e {{FRASE_VOLUME}};
   casella «Volume massimo di ore» tolta; con il modello vero (secondo argomento) controlla che le cinque frasi tolte non ci siano più.
   Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev5.cjs [porta] [modello-vero-ver7.docx (facoltativo)] */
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
  await ctx.addInitScript(x => { window.__FAKEFB_SEED__ = x; }, seme('tp5'));
  const pg = await ctx.newPage(); const E = []; pg.on('pageerror', e => E.push(e.message));
  pg.__dial = []; pg.on('dialog', d => { pg.__dial.push(d.message()); d.accept().catch(() => {}); });
  await pg.goto(BASE + 'tpiva/'); await pg.waitForSelector('#lgMail'); await pg.fill('#lgMail', ADMIN); await pg.fill('#lgPwd', PWD); await pg.click('#lgOk'); await pg.waitForSelector('#btnSalva'); await pg.waitForTimeout(700);
  T('X01 targhetta rev 5 o successiva', (m => m && +m[1] >= 5)(/rev (\d+) · /.exec(await pg.innerText('.testa .rev'))));
  await apriInc(pg, 'Con massimale');
  const lab = await pg.$eval('[data-inc="monteOre"]', e => e.closest('label').innerText);
  T('X02 casella «Massimale di ore (vuoto = non determinato)», gialla', /Massimale di ore \(vuoto = non determinato\)/.test(lab) && (await pg.$eval('[data-inc="monteOre"]', e => getComputedStyle(e).backgroundColor)) === 'rgb(255, 253, 231)', lab);
  T('X03 casella «Volume massimo di ore» tolta', !(await pg.$('[data-inc="volumeOre"]')));
  T('X04 con massimale: «Compenso massimo (20 €/ora × 100 ore)» € 2.000,00', /Compenso massimo \(20 €\/ora × 100 ore\)\s*€ 2\.000,00/.test(await pg.innerText('#calc')));
  await apriInc(pg, 'Senza massimale');
  const cal = await pg.innerText('#calc'), avv = await pg.innerText('.inc.aperto');
  T('X05 senza massimale: importi di un\'ora (20,00 + rivalsa 0,80 = 20,80; IVA 4,58; totale 25,38; ritenuta 4,16; netto 21,22) e la nota', /Compenso per ogni ora resa \(massimale di ore non determinato\)\s*€ 20,00/.test(cal) && /€ 20,80/.test(cal) && /€ 4,58/.test(cal) && /€ 25,38/.test(cal) && /€ 4,16/.test(cal) && /€ 21,22/.test(cal) && /gli importi sono quelli di un'ora resa/.test(cal), cal.replace(/\n/g, ' | '));
  T('X06 senza massimale nessun avviso sul massimale (né «tetto di ore»)', !/tetto di ore|massimale di ore manca|manca il massimale/i.test(avv), (avv.match(/.{0,60}tetto di ore.{0,40}/) || [''])[0]);
  await apriInc(pg, 'A corpo');
  T('X07 a corpo: anche qui la casella del massimale, e il compenso resta l\'importo a corpo (€ 900,00)', !!(await pg.$('.inc.aperto [data-inc="monteOre"]')) && /Compenso massimo \(a corpo\)\s*€ 900,00/.test(await pg.innerText('#calc')));
  const fN = path.join(OUT, 'tp5-modello.docx'); fs.writeFileSync(fN, await modello(['7. Volume delle prestazioni: {{FRASE_VOLUME}}', 'compenso {{FRASE_COMPENSO}}'])); await carica(pg, fN);
  let r = await genera(pg, 'Con massimale');
  T('X08 «… è di 100 ore, oltre il quale il Professionista non è tenuto a operare, salvo diverso accordo scritto tra le Parti.»', /Volume delle prestazioni: Il volume massimo delle prestazioni – dirette e\/o indirette – è di 100 ore, oltre il quale il Professionista non è tenuto a operare, salvo diverso accordo scritto tra le Parti\./.test(r.t) && !r.dial, r.dial);
  r = await genera(pg, 'Senza massimale');
  T('X09 «Il volume massimo delle prestazioni – dirette e/o indirette – non è determinato.», nessuna domanda', /Volume delle prestazioni: Il volume massimo delle prestazioni – dirette e\/o indirette – non è determinato\.$/m.test(r.t) && /parametrato a € 20,00 per ora/.test(r.t) && !r.dial, r.dial);
  r = await genera(pg, 'A corpo');
  T('X10 a corpo con massimale 40: «è di 40 ore» e «complessivo a corpo di € 900,00»', /è di 40 ore, oltre il quale/.test(r.t) && /complessivo a corpo di € 900,00/.test(r.t));
  /* la casella si svuota e si salva vuota */
  await apriInc(pg, 'Con massimale'); const el = pg.locator('[data-inc="monteOre"]'); await el.fill(''); await el.press('Tab'); await pg.waitForTimeout(200);
  await pg.click('#btnSalva'); await pg.waitForTimeout(800);
  const db = await pg.evaluate(p => __fakefb.dump(p), FO); const i1 = (db['incarichiPiva/I1'] || (db.docs || {})['incarichiPiva/I1']) || JSON.stringify(db).match(/"I1"[^}]*monteOre[^,]*/);
  T('X11 svuotata e 💾: nell\'archivio il massimale è vuoto (non 0) e il 💾 non si è rifiutato', !/Non salvo/.test(pg.__dial.join(' ')) && /"monteOre":null/.test(JSON.stringify(db).match(/"I1"[\s\S]{0,2000}/) ? JSON.stringify(db).match(/"id":"I1"[^}]*/)[0] : ''), (JSON.stringify(db).match(/"id":"I1"[^}]*/) || [''])[0].slice(0, 200));
  if (VERO) {
    await carica(pg, VERO); r = await genera(pg, 'Senza massimale');
    const via = ['secondo quanto dettagliato nella scheda delle prestazioni', 'Resta ferma la facoltà di recesso', 'nel periodo contrattuale è definito nella scheda', 'non costituisce forma di controllo sull\'orario', 'non è soggetto ad alcun potere direttivo'];
    T('X12 modello vero: le cinque frasi tolte non ci sono più', via.every(v => r.t.indexOf(v) < 0), via.filter(v => r.t.indexOf(v) >= 0).join(' | '));
    T('X13 modello vero: art. 1 finisce con «… {{MODALITA}}.» (dal ver9 senza «da svolgersi in modalità»; dal ver10 «… EDUCATORE.», senza la modalità), art. 11 «… ; e che resta libero di svolgere analoga attività a favore di terzi.», art. 8 «… enti finanziatori.»', /((in modalità |EDUCATORE, )frontale|l'attività di EDUCATORE)\.\n/.test(r.t) && /e che resta libero di svolgere analoga attività a favore di terzi\.\n/.test(r.t) && /committenti ed enti finanziatori\.\n/.test(r.t));
    T('X14 modello vero: art. 7 «non è determinato», nessun {{…}}, nessuna domanda', /7\. Volume delle prestazioni: Il volume massimo delle prestazioni – dirette e\/o indirette – non è determinato\./.test(r.t) && !/\{\{|\}\}/.test(r.t) && !r.dial, r.dial);
  }
  T('X15 nessun errore di pagina', !E.length, E.join(' | '));
  await br.close(); console.log('\n=== tp-rev5: ' + P + ' superati, ' + F + ' falliti ==='); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
