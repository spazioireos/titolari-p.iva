/* ============================================================================================
   TITOLARI DI PARTITA IVA — incarichi e contratti dei titolari di partita IVA.
   Christian, 14/12/2026: «ho bisogno che si crei anche la sezione Titolari di partita iva con webapp che consenta di fare
   un contratto» → «Webapp nuova», «Da Anagrafiche», «Tuo modello Word», «Compenso orario o a corpo, Regime fiscale,
   Rivalsa/cassa» → «Nu* per costruire … con queste regole fiscali».
   Dati: Firebase progetto spazio-ireos-foglio-ore.
     - «anagrafiche»   : SOLA LETTURA, le schede con la spunta «Titolare P.IVA» (piva:true); i dati si cambiano solo in Anagrafiche.
     - «incarichiPiva» : un documento per incarico (doc-id = identificativo interno), anaId = scheda di Anagrafiche.
   Legge e scrive SOLO l'amministrazione (regole: regole-firestore/regole-14dic26.rules nel repository di Fogli ore).
   Il modello Word sta in questo browser (localStorage) e nel backup JSON, come in Collaboratori.
   ⚠️ Nel file NON c'è nessun dato personale: tutto arriva da Firebase dopo l'accesso.
   ⚠️ Mai salvataggio automatico: si scrive solo col 💾.
   ============================================================================================ */
var REV = "rev 14";
var REV_DATA = "25dic26";
/* rev 13 (23/12/2026, Fase 1): libreria comune v1, registro degli errori nel browser (spazioireos_errori). Senza libreria l'app funziona come prima. */
if (window.GSI && GSI.errori) { GSI.errori.avvia("Titolari P.IVA", REV); }
var SCHEMA = 1;
var COLL = "incarichiPiva";
var COLL_ANA = "anagrafiche";
var ADMIN_MAIL = "spazioireos@gmail.com";
var LS_MOD = "spazioireos_piva_modello";   /* modello Word: {nome, b64, quando} */

/* campi dell'incarico: [chiave, etichetta, tipo] (tipo: testo, area, data, num, scelta) */
var F_INC = [
  ["oggetto", "Oggetto dell'incarico", "area"], ["qualifica", "Qualifica / ruolo", "lista"],
  ["ambito", "Ambito di lavoro", "lista"], ["struttura", "Struttura (nome istituto / centro)", "testo"], ["luogo", "Comune e indirizzo", "testo"],
  ["dataContratto", "Data contratto", "data"], ["dataAvvio", "Data avvio", "data"], ["dataConclusione", "Data conclusione", "data"],
  ["tipoComp", "Compenso: orario o a corpo", "scelta"], ["tariffa", "Tariffa oraria €", "num"], ["monteOre", "Massimale di ore (vuoto = non determinato)", "num"], ["importoCorpo", "Importo a corpo €", "num"],
  ["regime", "Regime fiscale", "scelta"], ["rivalsa", "Rivalsa / cassa", "scelta"], ["cassaNome", "Nome della cassa professionale", "testo"], ["cassaPct", "Contributo della cassa %", "num"],
  ["note", "Note", "area"],
  /* rev 3: campi della lettera d'incarico di Christian (mappa «contratto_piva_mappa_campi», 14/12/2026) */
  ["modalita", "Modalità di esecuzione", "testo"],
  ["preavvisoGg", "Preavviso di recesso (giorni feriali)", "num"], ["penale", "Penale per mancato preavviso €", "num"],
  ["sogliaInatt", "Inattività che esonera dal preavviso (giorni)", "num"], ["rimborso", "Rimborso spese", "scelta"],
  ["cadenza", "Cadenza di fatturazione", "scelta"], ["giornoLiq", "Liquidazione: giorno feriale del mese", "num"],
  ["giornoFogli", "Foglio ore: consegna entro il giorno (del mese dopo)", "num"], ["volumeOre", "Volume massimo di ore (come si scrive nel contratto)", "testo"],
  ["pausaDal", "Pausa delle attività: dal", "data"], ["pausaAl", "Pausa delle attività: al", "data"], ["luogoFirma", "Luogo di firma", "testo"],
  ["noteInt", "Note integrative", "area"],
  ["accessoDati", "Accesso ai dati (atto di nomina)", "scelta"], ["resp28", "Nomina a Responsabile (art. 28 GDPR)", "scelta"],
  ["corsoGdpr", "Corso GDPR svolto o attestabile", "scelta"], ["corsoGdprNote", "Motivazione dell'esenzione dal corso GDPR o altra prova", "area"],
  ["allegatoA", "Allegato A (scheda prestazioni) pronto", "scelta"], ["statutoInviati", "Statuto e Regolamento inviati per email", "scelta"],
  ["docIdentita", "Copia del documento d'identità ricevuta", "scelta"]
];
/* rev 3: valori di partenza (quelli della lettera d'esempio di Christian); un incarico salvato prima della rev 3 li prende alla lettura */
var DEF_INC = { modalita: "sia frontale sia indiretta (supervisione, redazione di report e materiali, ecc.)", preavvisoGg: 15, penale: 100, sogliaInatt: 30,
  rimborso: "no", cadenza: "mensile", giornoLiq: 8, giornoFogli: 5, volumeOre: "da Allegato A (scheda prestazioni)", pausaDal: "", pausaAl: "", luogoFirma: "Milano",
  noteInt: "", accessoDati: "comuni", resp28: "no", corsoGdpr: "si", corsoGdprNote: "", allegatoA: "no", statutoInviati: "no", docIdentita: "no" };
function conDefault(x){ Object.keys(DEF_INC).forEach(function(k){ if (x[k] === undefined) x[k] = DEF_INC[k]; }); return x; }
/* dati fissi della cooperativa (mappa: «anagrafica_cooperativa») */
var COOP = { COOP_RAGIONE_SOCIALE: "SPAZIO IREOS SOC. COOP. SOCIALE", COOP_SEDE_LEGALE: "V. L. Temolo n. 4 – 20126 Milano", COOP_PIVA: "06314390961",
  COOP_LEGALE_RAPPRESENTANTE: "Christian Canonica", COOP_LR_CF: "CNNCRS74E22F205W", COOP_EMAIL: "spazioireos@gmail.com", COOP_TELEFONO: "02 87178170" };
var SCELTE = {
  tipoComp: [["ora", "orario (€/ora)"], ["corpo", "a corpo (importo fisso)"]],
  regime: [["forf", "forfettario"], ["ord", "ordinario"]],
  rivalsa: [["no", "nessuna"], ["inps", "rivalsa INPS 4%"], ["cassa", "cassa professionale"]],
  rimborso: [["no", "non previsto"], ["si", "previsto"]],
  cadenza: [["mensile", "mensile"], ["a prestazione", "a prestazione"], ["altro", "altro"]],
  accessoDati: [["comuni", "solo dati comuni e particolari necessari alla mansione"], ["tutti", "tutti i dati comuni, particolari e giudiziari"]],
  resp28: [["no", "no"], ["si", "sì"]], corsoGdpr: [["si", "sì"], ["no", "no"]],
  allegatoA: [["no", "no"], ["si", "sì"]], statutoInviati: [["no", "no"], ["si", "sì"]], docIdentita: [["no", "no"], ["si", "sì"]]
};
/* rev 8 (16/12/2026, Christian: «omogeneizza le app collaboratori-dipendenti-titolari»): le stesse tendine di Collaboratori e Dipendenti,
   con «ALTRO…» che apre una casella di testo; un valore che non è nell'elenco resta (compare in «ALTRO…») */
var LISTE = {
  qualifica: ["INSEGNANTE", "INSEGNANTE/ISTRUTTORE", "TECNICO ESPERTO E/O ISTRUTTORE PER LABORATORI", "ASSISTENTE IN AREA SOCIO-EDUCATIVA",
    "ASSISTENTE IN AREA SOCIO-EDUCATIVA / RICREATIVA", "ASSISTENTE EDUCATIVO/LUDICO-EDUCATIVO", "ASSISTENTE EDUCATIVO E/O ALLA COMUNICAZIONE",
    "ANIMATORE / ASSISTENTE EDUCATIVO", "EDUCATORE", "COORDINATORE EDUCATIVO / REFERENTE", "SUPERVISORE", "FORMATORE", "IMPIEGATO",
    "IMPIEGATO DI CONCETTO / REFERENTE DI UNITÀ PRODUTTIVA", "ADDETTO ALLE PULIZIE", "ADDETTO ALLA CUSTODIA", "ADDETTO ALLA CUSTODIA E/O ALLA VIGILANZA",
    "ADDETTO AD ATTIVITA' SEGRETARIALI E/O DI CUSTODIA E VIGILANZA"],
  ambito: ["ISTITUTO/I SCOLASTICO/I", "CENTRO/I DI AGGREGAZIONE", "SEDE SOCIETARIA", "UFFICIO/I", "DOMICILIO PROPRIO", "STRUTTURE VARIE SUL TERRITORIO",
    "ALTRO/I LUOGO/I DEL TERRITORIO"]
};
var ALTRO = "__altro";
function inLista(k, v){ return LISTE[k].indexOf(v) >= 0; }
function etichettaInc(k){ for (var i = 0; i < F_INC.length; i++) if (F_INC[i][0] === k) return F_INC[i][1]; return k; }
function tipoInc(k){ for (var i = 0; i < F_INC.length; i++) if (F_INC[i][0] === k) return F_INC[i][2]; return "testo"; }
function sceltaTesto(k, v){ var L = SCELTE[k] || []; for (var i = 0; i < L.length; i++) if (L[i][0] === v) return L[i][1]; return ""; }

/* ===== stato ===== */
var S = { utente: null, ana: {}, inc: {}, orig: {}, sporche: {}, eliminati: {}, sel: null, aperto: null, cerca: "", vediArch: false,
  caricato: false, errore: "", salvando: false, all: {}, allErr: "", allOcc: false, altro: {} };

/* ===== utilità ===== */
function esc(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function senzaAccenti(s){ var t = String(s == null ? "" : s); try { t = t.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e){} return t; }
function pad2(n){ return (n < 10 ? "0" : "") + n; }
function nomeIntero(a){ return a ? (String(a.cognome || "") + " " + String(a.nome || "")).trim() : ""; }
function R2(v, dec){ var d = dec == null ? 2 : dec; var n = Number(v); if (!isFinite(n)) return 0; n = Number(n.toPrecision(12)); var f = Math.pow(10, d); return Math.round(n * f + (n >= 0 ? 1e-9 : -1e-9)) / f; }
function grp(n){ var neg = n < 0; var s = R2(Math.abs(n)).toFixed(2).split("."); var i = s[0], o = ""; while (i.length > 3){ o = "." + i.slice(-3) + o; i = i.slice(0, -3); } return (neg ? "-" : "") + i + o + "," + s[1]; }
function eur(n){ return "€ " + grp(n); }
function numTxt(n){ if (n == null || n === "") return ""; var s = String(R2(n, 4)); return s.replace(".", ","); }
/* numeri scritti a mano: 1234,56 · 1234.56 · 1.234,56 (il meno non entra) */
function leggiNum(s){
  var t = String(s == null ? "" : s).replace(/[€\s]/g, "").replace(/-/g, "");
  if (!t) return null;
  if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
  else if ((t.match(/\./g) || []).length > 1) t = t.replace(/\./g, "");
  var n = parseFloat(t); return isFinite(n) ? n : NaN;
}
function oraRoma(){
  var d = new Date(), o = {};
  try { new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).forEach(function(p){ o[p.type] = p.value; }); }
  catch (e){ o = { day: pad2(d.getDate()), month: pad2(d.getMonth() + 1), year: String(d.getFullYear()).slice(2), hour: pad2(d.getHours()), minute: pad2(d.getMinutes()) }; }
  return o;
}
var MESI_FILE = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
function nomeFile(desc, ext){ var o = oraRoma(); return desc + " - " + o.day + MESI_FILE[parseInt(o.month, 10) - 1] + o.year + " - " + REV.replace(" ", "") + " - " + o.hour + "." + o.minute + "." + ext; }
function oggiTxt(){ var d = new Date(); return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear(); }
function quando(ms){ if (!ms) return ""; var d = new Date(ms); return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear() + " alle " + pad2(d.getHours()) + "." + pad2(d.getMinutes()); }
function dataParti(s){ var m = String(s == null ? "" : s).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? { g: +m[1], m: +m[2], a: +m[3] } : null; }
function dataValida(s){ var p = dataParti(s); if (!p || p.m < 1 || p.m > 12 || p.g < 1) return false; return p.g <= new Date(p.a, p.m, 0).getDate() && p.a >= 1900 && p.a <= 2100; }
function dataNum(s){ var p = dataParti(s); return p ? p.a * 10000 + p.m * 100 + p.g : 0; }
function dataVera(s){ var p = dataParti(s); return (p && dataValida(s)) ? new Date(p.a, p.m - 1, p.g, 12) : (s || ""); }
function pivaValida(s){
  s = String(s == null ? "" : s); if (!/^\d{11}$/.test(s)) return false;
  var t = 0; for (var i = 0; i < 10; i++){ var d = +s.charAt(i); if (i % 2){ d *= 2; if (d > 9) d -= 9; } t += d; }
  return (10 - t % 10) % 10 === +s.charAt(10);
}
function nuovoId(){ return "I" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(); }
function toast(msg, colore){
  var t = document.getElementById("toast"); t.textContent = msg; t.style.background = colore || "#134e4a";
  t.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function(){ t.classList.remove("on"); }, 4200);
}
function scarica(blob, nome){
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
  setTimeout(function(){ try { URL.revokeObjectURL(a.href); a.remove(); } catch (e){} }, 1500);
}
function attesaMax(p, ms){ return new Promise(function(ok, ko){ var t = setTimeout(function(){ ko({ scaduto: true }); }, ms); p.then(function(v){ clearTimeout(t); ok(v); }, function(e){ clearTimeout(t); ko(e); }); }); }

/* ===== calcoli (regole fiscali approvate da Christian il 14/12/2026) =====
   Compenso massimo: orario = tariffa × tetto di ore; a corpo = importo.
   Rivalsa: INPS 4% del compenso, oppure contributo della cassa professionale (% del compenso).
   Forfettario: niente IVA, niente ritenuta; bollo da 2 € su ogni fattura sopra 77,47 € (detto in nota, non sommato).
   Ordinario: IVA 22% su compenso + rivalsa (o contributo della cassa); ritenuta 20% su compenso + rivalsa INPS 4%,
   NON sul contributo della cassa professionale. Netto = totale fattura − ritenuta. */
function calcola(x){
  var n = function(v){ var k = Number(v); return isFinite(k) && k > 0 ? k : 0; };
  var orario = x.tipoComp !== "corpo";
  var compenso = orario ? R2(n(x.tariffa) * n(x.monteOre)) : R2(n(x.importoCorpo));
  var pct = x.rivalsa === "inps" ? 4 : (x.rivalsa === "cassa" ? n(x.cassaPct) : 0);
  var rivalsa = R2(compenso * pct / 100);
  var imponibile = R2(compenso + rivalsa);
  var ord = x.regime === "ord";
  var iva = ord ? R2(imponibile * 0.22) : 0;
  var totale = R2(imponibile + iva);
  var baseRit = ord ? R2(compenso + (x.rivalsa === "inps" ? rivalsa : 0)) : 0;
  var ritenuta = R2(baseRit * 0.20);
  return { orario: orario, compenso: compenso, pct: pct, rivalsa: rivalsa, imponibile: imponibile, iva: iva, totale: totale,
    baseRit: baseRit, ritenuta: ritenuta, netto: R2(totale - ritenuta), bollo: !ord && imponibile > 77.47 };
}
function rivalsaTesto(x){
  if (x.rivalsa === "inps") return "rivalsa INPS 4%";
  if (x.rivalsa === "cassa") return "contributo integrativo " + (x.cassaNome ? String(x.cassaNome) : "della cassa professionale") + " " + numTxt(Number(x.cassaPct) || 0) + "%";
  return "nessuna";
}
function clausolaFiscale(x){
  if (x.regime === "ord"){
    return "Il Professionista opera in regime ordinario: le fatture sono soggette a IVA al 22% e il Committente opera la ritenuta d'acconto del 20%" +
      (x.rivalsa === "inps" ? " sul compenso e sulla rivalsa INPS del 4%" : x.rivalsa === "cassa" ? " sul compenso (il contributo integrativo della cassa professionale non è soggetto a ritenuta)" : " sul compenso") + ".";
  }
  return "Il Professionista dichiara di operare in regime forfettario (art. 1, commi 54-89, L. 190/2014): le fatture non sono soggette a IVA né a ritenuta d'acconto; su quelle di importo superiore a 77,47 € si applica l'imposta di bollo di 2 €." +
    (x.rivalsa === "inps" ? " È applicata la rivalsa INPS del 4%." : x.rivalsa === "cassa" ? " È applicato il " + rivalsaTesto(x) + "." : "");
}

/* ===== controlli sull'incarico ===== */
function problemiInc(x){
  var p = [];
  ["dataContratto", "dataAvvio", "dataConclusione", "pausaDal", "pausaAl"].forEach(function(k){ if (x[k] && !dataValida(x[k])) p.push("«" + etichettaInc(k) + "» non è una data vera (gg/mm/aaaa)"); });
  if (dataValida(x.dataAvvio) && dataValida(x.dataConclusione) && dataNum(x.dataConclusione) < dataNum(x.dataAvvio)) p.push("la conclusione viene prima dell'avvio");
  ["tariffa", "monteOre", "importoCorpo", "cassaPct"].forEach(function(k){ if (x[k] != null && x[k] !== "" && !(isFinite(Number(x[k])) && Number(x[k]) >= 0)) p.push("«" + etichettaInc(k) + "» non è un numero"); });
  if (x.rivalsa === "cassa" && Number(x.cassaPct) > 100) p.push("il contributo della cassa supera il 100%");
  if (dataValida(x.pausaDal) && dataValida(x.pausaAl) && dataNum(x.pausaAl) < dataNum(x.pausaDal)) p.push("la fine della pausa viene prima del suo inizio");
  ["giornoLiq", "giornoFogli"].forEach(function(k){ var v = x[k]; if (v != null && v !== "" && isFinite(Number(v)) && (Number(v) < 1 || Number(v) > 31 || Number(v) % 1)) p.push("«" + etichettaInc(k) + "» deve essere un giorno fra 1 e 31"); });
  ["preavvisoGg", "sogliaInatt"].forEach(function(k){ var v = x[k]; if (v != null && v !== "" && isFinite(Number(v)) && Number(v) % 1) p.push("«" + etichettaInc(k) + "» deve essere un numero intero di giorni"); });
  return p;
}
function avvisiInc(x){
  var w = [];
  if (!String(x.oggetto || "").trim()) w.push("manca l'oggetto dell'incarico");
  if (!x.dataAvvio || !x.dataConclusione) w.push("mancano le date di avvio o di conclusione");
  if (x.tipoComp !== "corpo" && !(Number(x.tariffa) > 0)) w.push("manca la tariffa oraria");   /* rev 5: il massimale di ore può restare non determinato */
  if (x.tipoComp === "corpo" && !(Number(x.importoCorpo) > 0)) w.push("manca l'importo a corpo");
  if (x.rivalsa === "cassa" && !(Number(x.cassaPct) > 0)) w.push("manca la percentuale del contributo della cassa");
  /* rev 3: regole di coerenza della mappa dei campi */
  if (dataValida(x.dataContratto) && dataValida(x.dataAvvio) && dataNum(x.dataContratto) > dataNum(x.dataAvvio)) w.push("la data del contratto (firma) viene dopo la decorrenza");
  if (!x.dataContratto) w.push("manca la data del contratto (firma)");
  if (!!x.pausaDal !== !!x.pausaAl) w.push("della pausa delle attività c'è solo una delle due date");
  if (x.corsoGdpr === "no" && !String(x.corsoGdprNote || "").trim()) w.push("corso GDPR non svolto: scrivi la motivazione dell'esenzione o l'altra prova");
  var pr = []; if (x.allegatoA !== "si") pr.push("Allegato A pronto"); if (x.statutoInviati !== "si") pr.push("Statuto e Regolamento inviati"); if (x.docIdentita !== "si") pr.push("documento d'identità ricevuto");
  if (pr.length) w.push("prima dell'invio manca: " + pr.join(", "));
  return w;
}
function avvisiAna(a){
  var w = [];
  if (!a) return ["la scheda di Anagrafiche non si trova più: è stata cancellata o non si legge"];
  if (!a.partitaIva) w.push("in Anagrafiche manca la partita IVA");
  else if (!pivaValida(a.partitaIva)) w.push("la partita IVA scritta in Anagrafiche non torna (11 cifre e cifra di controllo)");
  if (!a.cf) w.push("in Anagrafiche manca il codice fiscale");
  if (!a.piva) w.push("in Anagrafiche la scheda non è più segnata «Titolare P.IVA»");
  if (a.archiviata) w.push("in Anagrafiche la scheda è archiviata");
  return w;
}

/* ===== Firebase ===== */
/*@@FIREBASE@@*/
var fbOk = typeof firebase !== "undefined" && firebaseConfig.projectId && firebaseConfig.apiKey;
var auth = null, db = null;
if (fbOk){ firebase.initializeApp(firebaseConfig); auth = firebase.auth(); db = firebase.firestore(); }
function erroreTesto(e){
  if (window.GSI && GSI.errori) { GSI.errori.registra("database", ((e && e.code) ? e.code + ": " : "") + ((e && e.message) || ""), ""); }
  var c = (e && e.code) || "", m = String((e && e.message) || "");
  if (/permission/i.test(c) || /permission/i.test(m)) return "il database ha negato il permesso (le regole nuove sono pubblicate in console?)";
  if (/unavailable|deadline|offline/i.test(c + " " + m)) return "non c'è collegamento: riprova quando torna la linea";
  return "errore del database (" + (c || m || "sconosciuto") + ")";
}

/* ===== lettura ===== */
function carica(){
  S.errore = ""; S.caricato = false; render();
  /* rev 2: i documenti allegati si leggono a parte: se non si leggono (regole non ancora pubblicate, linea) il resto funziona e lo si dice */
  var pAll = db.collection(COLL_ALL).get().then(function(q){ var o = {}; q.forEach(function(d){ var x = d.data() || {}; x.id = d.id; o[d.id] = x; }); return { ok: o }; }, function(e){ return { err: e }; });
  return Promise.all([db.collection(COLL_ANA).get(), db.collection(COLL).get(), pAll]).then(function(r){
    var ana = {}, inc = {};
    r[0].forEach(function(d){ var x = d.data() || {}; x.id = d.id; ana[d.id] = x; });
    r[1].forEach(function(d){ var x = d.data() || {}; x.id = d.id; inc[d.id] = conDefault(x); });
    S.all = r[2].ok || {}; S.allErr = r[2].err ? "Non riesco a leggere i documenti allegati: " + erroreTesto(r[2].err) + "." : "";
    S.ana = ana; S.inc = inc; S.orig = JSON.parse(JSON.stringify(inc)); S.sporche = {}; S.eliminati = {}; S.caricato = true; render();
  }).catch(function(e){ S.errore = "Non riesco a leggere i dati: " + erroreTesto(e) + "."; render(); });
}
function incDi(anaId){ return Object.keys(S.inc).map(function(k){ return S.inc[k]; }).filter(function(x){ return x.anaId === anaId; })
  .sort(function(a, b){ return dataNum(b.dataAvvio) - dataNum(a.dataAvvio) || (b.creato || 0) - (a.creato || 0); }); }
function persone(){
  var con = {}; Object.keys(S.inc).forEach(function(k){ con[S.inc[k].anaId] = 1; });
  var q = senzaAccenti(S.cerca).toUpperCase().trim();
  return Object.keys(S.ana).map(function(k){ return S.ana[k]; }).filter(function(a){
    if (!a.piva && !con[a.id]) return false;
    if (a.archiviata && !S.vediArch && !con[a.id]) return false;
    if (!q) return true;
    return senzaAccenti(nomeIntero(a) + " " + (a.partitaIva || "") + " " + (a.ragSoc || "") + " " + (a.cf || "")).toUpperCase().indexOf(q) >= 0;
  }).sort(function(a, b){ return nomeIntero(a).localeCompare(nomeIntero(b)); });
}

/* ===== modifiche ===== */
function segnaSporca(id){ S.sporche[id] = 1; aggiornaBarra(); }
function nuovoIncarico(){
  var a = S.ana[S.sel]; if (!a) return;
  var id = nuovoId();
  S.inc[id] = { id: id, anaId: a.id, nome: nomeIntero(a), oggetto: "", qualifica: "", ambito: "", struttura: "", luogo: "", dataContratto: "", dataAvvio: "", dataConclusione: "",
    tipoComp: "ora", tariffa: null, monteOre: null, importoCorpo: null, regime: "forf", rivalsa: "no", cassaNome: "", cassaPct: null, note: "", creato: 0, modificato: 0, ver: 0 };
  conDefault(S.inc[id]);
  S.aperto = id; segnaSporca(id); render();
  var el = document.querySelector('[data-inc="oggetto"]'); if (el) el.focus();
}
function cambiaInc(k, v){
  var x = S.inc[S.aperto]; if (!x) return;
  var t = tipoInc(k), nv;
  if (t === "num"){ nv = leggiNum(v); if (nv !== null && isNaN(nv)) nv = String(v); }
  else nv = String(v == null ? "" : v);
  if (x[k] === nv) return;
  x[k] = nv; x.nome = nomeIntero(S.ana[x.anaId]) || x.nome; segnaSporca(x.id);
}
function eliminaInc(id){
  var x = S.inc[id]; if (!x) return;
  var c = calcola(x);
  if (!window.confirm("ELIMINARE l'incarico «" + (x.oggetto || "senza oggetto") + "» di " + (nomeIntero(S.ana[x.anaId]) || x.nome || "?") +
      (x.dataAvvio ? " (dal " + x.dataAvvio + (x.dataConclusione ? " al " + x.dataConclusione : "") + ")" : "") + ", compenso massimo " + eur(c.compenso) + "?\n\n" +
      "Si cancella dall'archivio quando premi 💾 Salva. Fino ad allora si recupera ricaricando la pagina." +
      (allDiInc(id).length ? "\n\nI " + allDiInc(id).length + " documenti firmati allegati a questo incarico NON si cancellano: restano nella scheda della persona." : ""))) return;
  if (S.orig[id]) S.eliminati[id] = 1;
  delete S.inc[id]; delete S.sporche[id]; if (S.aperto === id) S.aperto = null;
  aggiornaBarra(); render();
}
function annullaInc(id){
  if (!S.sporche[id]) return;
  if (!window.confirm("Rimettere l'incarico com'era all'ultimo salvataggio?")) return;
  if (S.orig[id]) S.inc[id] = JSON.parse(JSON.stringify(S.orig[id])); else { delete S.inc[id]; S.aperto = null; }
  delete S.sporche[id]; render();
}
function pulisci(x){
  x = conDefault(JSON.parse(JSON.stringify(x)));
  var o = {}; o.id = x.id; o.anaId = String(x.anaId || ""); o.nome = String(x.nome || "");
  F_INC.forEach(function(f){ var k = f[0], v = x[k];
    if (f[2] === "num") o[k] = (v === null || v === undefined || v === "" || !isFinite(Number(v))) ? null : Number(v);
    else o[k] = String(v == null ? "" : v).replace(/^\s+|\s+$/g, ""); });
  o.creato = x.creato || 0; o.modificato = x.modificato || 0; o.ver = x.ver || 0;
  return JSON.parse(JSON.stringify(o));
}
/* rev 14 (25/12/2026, Fase 2, P1; Christian: «Si. Si. Browser. Per intero. Si»): REGISTRO DELLE MODIFICHE (libreria comune v2).
   Dopo ogni 💾 riuscito una riga per incarico nuovo, modificato o eliminato nella collection «registro» (solo aggiunta, ora del server):
   chi, quando, persona e incarico, i campi cambiati per intero (prima → dopo; per un incarico eliminato tutti i valori che aveva).
   Anche i documenti firmati: allegato, dati cambiati, eliminato (nome del file, tipo, dimensione, impronta; il file non va nel registro).
   Il registro si scrive DOPO e non blocca mai: se non si scrive, la riga resta in attesa in questo browser e parte al salvataggio dopo. */
var COLL_REG = "registro", DEST_REG = "esterni";
var REG_ETICH = (function(){ var o = {}; F_INC.forEach(function(f){ o[f[0]] = f[1]; }); return o; })();
function regOn(){ return !!(window.GSI && GSI.registro && db && S.utente); }
function regDati(x){   /* l'incarico come si salva, con le scelte scritte in parole */
  if (!x) return null;
  var o = pulisci(x); F_INC.forEach(function(f){ if (f[2] === "scelta" && o[f[0]]) o[f[0]] = sceltaTesto(f[0], o[f[0]]) || o[f[0]]; });
  return o;
}
var REG_IGN = ["id", "anaId", "nome", "creato", "modificato", "ver"];
function regDescr(x){ return (x.oggetto || "incarico senza oggetto") + (x.dataAvvio ? " (dal " + x.dataAvvio + (x.dataConclusione ? " al " + x.dataConclusione : "") + ")" : ""); }
function regOgg(x){ return { tipo: "incarico", id: x.id, nome: nomeIntero(S.ana[x.anaId]) || x.nome || "", incarico: regDescr(x) }; }
function regRiga(prima, dopo){
  var campi = GSI.registro.differenze(prima ? regDati(prima) : null, regDati(dopo), { etichette: REG_ETICH, ignora: REG_IGN });
  if (!prima) campi = campi.filter(function(c){ return c.d !== ""; });
  if (!campi.length) return null;
  return { app: "Titolari P.IVA", rev: REV, azione: prima ? "modifica incarico" : "nuovo incarico", oggetto: regOgg(dopo), campi: campi };
}
function regEliminato(prima){
  var campi = GSI.registro.differenze(regDati(prima), null, { etichette: REG_ETICH, ignora: REG_IGN }).filter(function(c){ return c.p !== ""; });
  return { app: "Titolari P.IVA", rev: REV, azione: "incarico eliminato", oggetto: regOgg(prima), campi: campi };
}
function regAllegato(azione, m, campi){
  return { app: "Titolari P.IVA", rev: REV, azione: azione, oggetto: { tipo: "documento", id: m.id, nome: nomeIntero(S.ana[m.anaId]) || m.nome || "", documento: m.nomeFile || "" }, campi: campi || [] };
}
function regScrivi(righe){
  if (!regOn()) return;
  var coll = db.collection(COLL_REG), ut = S.utente;
  GSI.registro.riprova(coll, DEST_REG, ut).then(function(){
    return Promise.all(righe.filter(Boolean).map(function(r){ return GSI.registro.scrivi(coll, DEST_REG, r, ut); }));
  }).then(function(){
    var n = GSI.registro.inAttesa(DEST_REG);
    if (n) toast("✓ Salvato. ⚠️ Registro delle modifiche non scritto: " + n + (n === 1 ? " riga resta" : " righe restano") + " in attesa in questo browser, le rimando al prossimo salvataggio.", "#b45309");
  }).catch(function(){});
}
function salva(){
  if (S.salvando) return;
  var ids = Object.keys(S.sporche), del = Object.keys(S.eliminati);
  if (!ids.length && !del.length){ toast("Niente da salvare."); return; }
  var bloc = [];
  ids.forEach(function(id){ var x = S.inc[id]; var p = problemiInc(x); if (p.length) bloc.push((nomeIntero(S.ana[x.anaId]) || x.nome) + " — " + (x.oggetto || "incarico senza oggetto") + ": " + p.join("; ")); });
  if (bloc.length){ window.alert("⚠️ Non salvo: prima sistema questi incarichi.\n\n• " + bloc.join("\n• ")); return; }
  S.salvando = true; aggiornaBarra();
  var b = db.batch(), ora = Date.now();
  ids.forEach(function(id){ var x = S.inc[id]; x.modificato = ora; if (!x.creato) x.creato = ora; x.ver = (x.ver || 0) + 1; b.set(db.collection(COLL).doc(id), pulisci(x)); });
  del.forEach(function(id){ b["delete"](db.collection(COLL).doc(id)); });
  attesaMax(b.commit(), 10000).then(function(){
    var righeReg = regOn() ? ids.map(function(id){ return regRiga(S.orig[id] || null, S.inc[id]); }).concat(del.map(function(id){ return S.orig[id] ? regEliminato(S.orig[id]) : null; })) : [];   /* rev 14 */
    ids.forEach(function(id){ S.orig[id] = JSON.parse(JSON.stringify(S.inc[id])); });
    del.forEach(function(id){ delete S.orig[id]; });
    S.sporche = {}; S.eliminati = {}; S.salvando = false; render();
    toast("✓ Salvato nell'archivio: " + ids.length + (ids.length === 1 ? " incarico" : " incarichi") + (del.length ? ", " + del.length + " eliminati" : "") + ".", "#15803d");
    regScrivi(righeReg);   /* rev 14: dopo il salvataggio, mai prima */
  }).catch(function(e){
    S.salvando = false;
    ids.forEach(function(id){ if (S.orig[id]){ S.inc[id].ver = S.orig[id].ver; S.inc[id].modificato = S.orig[id].modificato; } else { S.inc[id].creato = 0; S.inc[id].ver = 0; } });
    render();
    if (e && e.scaduto && window.GSI && GSI.errori) { GSI.errori.registra("salvataggio", "il database non ha risposto entro 10 secondi", ""); }
    window.alert("⚠️ NIENTE SALVATO: " + (e && e.scaduto ? "il database non ha risposto entro 10 secondi (linea caduta?)" : erroreTesto(e)) + ".\n\nLe modifiche sono ancora qui a video: non chiudere la pagina e riprova col 💾.");
  });
}

/* ===== modello Word (in questo browser e nel backup) ===== */
function modLeggi(){ try { var s = localStorage.getItem(LS_MOD); return s ? JSON.parse(s) : null; } catch (e){ return null; } }
function modScrivi(o){ try { localStorage.setItem(LS_MOD, JSON.stringify(o)); return true; } catch (e){ return false; } }
function ab2b64(buf){ var b = new Uint8Array(buf), s = "", k = 0x8000; for (var i = 0; i < b.length; i += k) s += String.fromCharCode.apply(null, b.subarray(i, i + k)); return btoa(s); }
function b642ab(b64){ var s = atob(b64), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; }
function caricaModello(poi){
  scegliFile(function(f){
    if (!/\.docx$/i.test(f.name)){ window.alert("⚠️ Serve un documento Word .docx."); return; }
    var r = new FileReader();
    r.onload = function(){
      var buf = r.result;
      if (typeof JSZip === "undefined"){ window.alert("La libreria per i documenti Word non si è caricata: riprova tra qualche secondo."); return; }
      JSZip.loadAsync(buf).then(function(z){
        if (!z.file("word/document.xml")) throw new Error("non è un documento Word valido");
        var vecchio = modLeggi();
        if (vecchio && !window.confirm("Sostituire il modello «" + vecchio.nome + "» con «" + f.name + "»?")) return;
        if (!modScrivi({ nome: f.name, b64: ab2b64(buf), quando: Date.now() })){ window.alert("⚠️ Il modello NON è stato memorizzato: il browser non ha più spazio (o è in navigazione privata)."); return; }
        toast("✓ Modello memorizzato: " + f.name, "#15803d"); render(); if (poi) poi();
      }).catch(function(e){ window.alert("⚠️ Il file non si legge come documento Word (" + (e && e.message ? e.message : "errore") + "). Non ho memorizzato niente."); });
    };
    r.readAsArrayBuffer(f);
  }, ".docx");
}
/* segnaposto: stessi nomi e stessa forma di Collaboratori e Dipendenti (canonSegn) */
var SEGN_COLLEG = { DI: 1, DEL: 1, DELLO: 1, DELLA: 1, DELL: 1, DEI: 1, DEGLI: 1, DELLE: 1, DA: 1, DAL: 1, DALLA: 1, IL: 1, LO: 1, LA: 1, L: 1, I: 1, GLI: 1, LE: 1, E: 1, ED: 1 };
var SEGN_SINON = { INDIRIZZO_RESIDENZA: "IND_RESIDENZA", INDIRIZZO_DOMICILIO: "IND_DOMICILIO", CF: "CODICE_FISCALE", C_F: "CODICE_FISCALE",
  CAP_RES: "CAP_RESIDENZA", CAP_DOM: "CAP_DOMICILIO", IND_RES: "IND_RESIDENZA", IND_DOM: "IND_DOMICILIO", LUOGO_RES: "LUOGO_RESIDENZA", LUOGO_DOM: "LUOGO_DOMICILIO",
  DATA_INIZIO: "DATA_AVVIO", DATA_FINE: "DATA_CONCLUSIONE", INDIRIZZO_EMAIL: "EMAIL", E_MAIL: "EMAIL", MAIL: "EMAIL",
  P_IVA: "PARTITA_IVA", PIVA: "PARTITA_IVA", P_I: "PARTITA_IVA", COMPENSO: "COMPENSO_MASSIMO", TOTALE: "TOTALE_FATTURA", ORE: "MONTE_ORE", TARIFFA: "TARIFFA_ORARIA" };
function canonSegn(s){
  var u = senzaAccenti(String(s || "")).toUpperCase(), t = "";
  for (var i = 0; i < u.length; i++){ var c = u.charAt(i); t += ((c >= "A" && c <= "Z") || (c >= "0" && c <= "9")) ? c : "_"; }
  var p = t.split("_"), q = []; for (var j = 0; j < p.length; j++) if (p[j] !== "" && !SEGN_COLLEG[p[j]]) q.push(p[j]);
  var n = q.join("_"); return SEGN_SINON[n] || n;
}
/* rev 9: Word a volte stacca una graffa in un altro pezzo di testo («{{NOME_COGNOME}» + «}»): si riattacca, mai a cavallo di paragrafi, righe, celle o tabelle */
var RE_GRAFFE_A = /\{((?:<(?!\/?w:p[ >\/])(?!\/?w:tbl)(?!\/?w:tc[ >\/])(?!\/?w:tr[ >\/])[^>]*>)+)\{/g;
var RE_GRAFFE_C = /\}((?:<(?!\/?w:p[ >\/])(?!\/?w:tbl)(?!\/?w:tc[ >\/])(?!\/?w:tr[ >\/])[^>]*>)+)\}/g;
function unisciGraffe(xml){ return xml.replace(RE_GRAFFE_A, "{{$1").replace(RE_GRAFFE_C, "}}$1"); }
function normalizzaSegnaposto(xml){
  return unisciGraffe(xml).replace(/\{\{((?:[^<>{}]|<[^>]*>)*?)\}\}/g, function(tutto, dentro){
    if (dentro.indexOf("</w:p>") >= 0 || dentro.indexOf("<w:p ") >= 0 || dentro.indexOf("<w:tbl") >= 0) return tutto;
    var piano = dentro.replace(/<[^>]*>/g, "").replace(/&apos;|&#39;/g, "'").replace(/^\s+|\s+$/g, "");
    if (piano.length > 0 && piano.length <= 60 && /^[A-Za-z0-9À-ÿ _'’.\-]+$/.test(piano)){ var cn = canonSegn(piano); if (cn) return "{{" + cn + "}}"; }
    return tutto;
  });
}
function segnRimasti(xml){ var txt = xml.replace(/<[^>]*>/g, ""), rr = txt.match(/\{\{[^{}]{1,80}\}\}/g) || [], out = []; rr.forEach(function(r){ if (out.indexOf(r) < 0) out.push(r); }); return out; }
function escXML(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;"); }
function mappaSegn(x){
  var a = S.ana[x.anaId] || {}, c = calcola(x), ord = x.regime === "ord";
  var cifra = function(v){ return v === null || v === undefined || v === "" ? "" : grp(Number(v)); };
  return {
    COGNOME: a.cognome || "", NOME: a.nome || "", NOMINATIVO: nomeIntero(a), SESSO: a.sesso || "", DATA_NASCITA: a.dataNascita || "", LUOGO_NASCITA: a.luogoNascita || "",
    CODICE_FISCALE: a.cf || "", EMAIL: a.email || "", IND_RESIDENZA: a.indRes || "", CAP_RESIDENZA: a.capRes || "", LUOGO_RESIDENZA: a.luogoRes || "",
    IND_DOMICILIO: a.indDom || "", CAP_DOMICILIO: a.capDom || "", LUOGO_DOMICILIO: a.luogoDom || "",
    PARTITA_IVA: a.partitaIva || "", RAGIONE_SOCIALE: a.ragSoc || "", PEC: a.pec || "",
    OGGETTO: x.oggetto || "", QUALIFICA: x.qualifica || "", AMBITO: x.ambito || "", STRUTTURA: x.struttura || "", LUOGO_LAVORO: x.luogo || "",
    DATA_CONTRATTO: x.dataContratto || "", DATA_AVVIO: x.dataAvvio || "", DATA_CONCLUSIONE: x.dataConclusione || "",
    TIPO_COMPENSO: c.orario ? "orario" : "a corpo", TARIFFA_ORARIA: c.orario ? cifra(x.tariffa) : "", MONTE_ORE: c.orario ? numTxt(x.monteOre) : "",
    IMPORTO_CORPO: c.orario ? "" : cifra(x.importoCorpo), COMPENSO_MASSIMO: grp(c.compenso),
    REGIME: ord ? "ordinario" : "forfettario", RIVALSA: rivalsaTesto(x), PERC_RIVALSA: numTxt(c.pct), IMPORTO_RIVALSA: grp(c.rivalsa), IMPONIBILE: grp(c.imponibile),
    IVA: ord ? "22%" : "non applicata (regime forfettario)", IMPORTO_IVA: grp(c.iva), RITENUTA: ord ? "20%" : "non applicata (regime forfettario)",
    IMPORTO_RITENUTA: grp(c.ritenuta), TOTALE_FATTURA: grp(c.totale), NETTO: grp(c.netto), CLAUSOLA_FISCALE: clausolaFiscale(x),
    NOTE: x.note || "", DATA_OGGI: oggiTxt(),
    /* rev 3: segnaposto della lettera d'incarico di Christian */
    NOME_COGNOME: nomeCognome(a), NOME_COGNOME_TITOLO: titoloParole(nomeCognome(a)),
    NATO_A: sessoF(a) ? "nata" : sessoM(a) ? "nato" : "nato/a", SIG: sessoF(a) ? "Sig.ra" : sessoM(a) ? "Sig." : "Sig./Sig.ra",   /* rev 4: senza sesso, al maschile per primo */
    RESIDENZA: [a.luogoRes, a.indRes].filter(Boolean).join(" – "), RESIDENZA_MAIUSCOLO: [a.luogoRes, a.indRes].filter(Boolean).join(" – ").toUpperCase(),
    DATA_NASCITA_ESTESA: dataEstesa(a.dataNascita), DATA_CONTRATTO_ESTESA: dataEstesa(x.dataContratto), DATA_AVVIO_ESTESA: dataEstesa(x.dataAvvio),
    DATA_CONCLUSIONE_ESTESA: dataEstesa(x.dataConclusione), DATA_CONCLUSIONE_CON_ARTICOLO: x.dataConclusione ? conArticolo(x.dataConclusione, "al") : "",
    /* rev 4: «il 5 marzo» / «l'8 agosto», «dal 12 ottobre» / «dall'11 …» */
    DATA_NASCITA_CON_ARTICOLO: a.dataNascita ? conArticolo(a.dataNascita, "il") : "", DATA_AVVIO_CON_ARTICOLO: x.dataAvvio ? conArticolo(x.dataAvvio, "dal") : "",
    DATA_CONTRATTO_CON_ARTICOLO: x.dataContratto ? conArticolo(x.dataContratto, "il") : "",
    FRASE_COMPENSO: fraseCompenso(x, c), FRASE_PAUSA: frasePausa(x), FRASE_VOLUME: fraseVolume(x), FRASE_RENDICONTAZIONE: fraseRendicontazione(c),
    MODALITA: x.modalita || "", PREAVVISO_GIORNI: numTxt(x.preavvisoGg), PENALE_PREAVVISO: cifra(x.penale), SOGLIA_INATTIVITA: numTxt(x.sogliaInatt),
    RIMBORSO_SPESE: x.rimborso === "si" ? "previsto" : "non previsto",
    FRASE_RIMBORSO: x.rimborso === "si" ? "È previsto il rimborso delle spese sostenute per l'incarico, preventivamente concordate e documentate, che saranno riaddebitate in fattura secondo la normativa vigente." :
      "Salvo diverso accordo scritto, non è previsto alcun rimborso spese; eventuali spese preventivamente concordate saranno riaddebitate in fattura secondo la normativa vigente.",
    CADENZA_FATTURAZIONE: x.cadenza || "", GIORNO_LIQUIDAZIONE: numTxt(x.giornoLiq), GIORNO_LIQUIDAZIONE_ESTESO: x.giornoLiq ? ((Number(x.giornoLiq) === 8 || Number(x.giornoLiq) === 11) ? "l'" : "il ") + numTxt(x.giornoLiq) + "°" : "",
    GIORNO_FOGLI_ORE: numTxt(x.giornoFogli), VOLUME_ORE: x.volumeOre || "", PAUSA_INIZIO: x.pausaDal || "", PAUSA_FINE: x.pausaAl || "", NOTE_INTEGRATIVE: x.noteInt || "",
    LUOGO_FIRMA: x.luogoFirma || "", ACCESSO_TUTTI: x.accessoDati === "tutti" ? "X" : " ", ACCESSO_COMUNI: x.accessoDati === "tutti" ? " " : "X",
    RESPONSABILE_ART28: x.resp28 === "si" ? "sì" : "no", CORSO_GDPR: x.corsoGdpr === "no" ? "no" : "sì",
    CORSO_GDPR_NOTE: String(x.corsoGdprNote || "").trim() || "______________________________",
    RITENUTA_APPLICABILE: ord ? "sì" : "no",
    COOP_RAGIONE_SOCIALE: COOP.COOP_RAGIONE_SOCIALE, COOP_SEDE_LEGALE: COOP.COOP_SEDE_LEGALE, COOP_PIVA: COOP.COOP_PIVA, COOP_LEGALE_RAPPRESENTANTE: COOP.COOP_LEGALE_RAPPRESENTANTE,
    COOP_LR_CF: COOP.COOP_LR_CF, COOP_EMAIL: COOP.COOP_EMAIL, COOP_TELEFONO: COOP.COOP_TELEFONO
  };
}
var SEGN_SPAZIO_OK = { ACCESSO_TUTTI: 1, ACCESSO_COMUNI: 1 };   /* «[ ]»: lo spazio è voluto, non è un dato vuoto */
var MESI_LUNGHI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
function dataEstesa(s){ var p = dataParti(s); return (p && dataValida(s)) ? p.g + (p.g === 1 ? "°" : "") + " " + MESI_LUNGHI[p.m - 1] + " " + p.a : (s || ""); }
function conArticolo(s, prep){ var p = dataParti(s); var e = dataEstesa(s); if (!p || !dataValida(s)) return prep + " " + e; return (p.g === 8 || p.g === 11) ? (prep === "il" ? "l'" : prep + "l'") + e : prep + " " + e; }
/* rev 4: frasi che cambiano da sole. Vuote se manca il dato, così prima di scaricare l'app avvisa. */
function fraseCompenso(x, c){
  if (c.orario) return (x.tariffa === null || x.tariffa === undefined || x.tariffa === "") ? "" : "parametrato a € " + grp(Number(x.tariffa)) + " per ora di prestazione resa";
  return (x.importoCorpo === null || x.importoCorpo === undefined || x.importoCorpo === "") ? "" : "complessivo a corpo di € " + grp(Number(x.importoCorpo));
}
/* rev 6: art. 8 — negli incarichi a corpo la rendicontazione non serve a quantificare il corrispettivo */
function fraseRendicontazione(c){
  return c.orario ? "La rendicontazione ha finalità esclusive di quantificazione del corrispettivo e di tracciabilità del servizio reso ai committenti ed enti finanziatori."
    : "La rendicontazione ha finalità esclusive di tracciabilità del servizio reso ai committenti ed enti finanziatori.";
}
/* rev 5: art. 7 — massimale di ore dell'incarico, o «non è determinato» se la casella è vuota */
function fraseVolume(x){
  var m = Number(x.monteOre);
  if (!(m > 0)) return "Il volume massimo delle prestazioni – dirette e/o indirette – non è determinato.";
  return "Il volume massimo delle prestazioni – dirette e/o indirette – è di " + numTxt(m) + (m === 1 ? " ora" : " ore") + ", oltre il quale il Professionista non è tenuto a operare, salvo diverso accordo scritto tra le Parti.";
}
function frasePausa(x){
  var d = String(x.pausaDal || "").trim(), f = String(x.pausaAl || "").trim();
  if (!d && !f) return "Non sono previste pause delle attività del servizio.";
  if (!d || !f) return "";
  return "È prevista una pausa delle attività del servizio tra il giorno " + d + " e il giorno " + f + ". Durante tale periodo il Professionista resta libero di organizzare la propria attività, anche a favore di terzi.";
}
function nomeCognome(a){ return (String(a.nome || "") + " " + String(a.cognome || "")).replace(/\s+/g, " ").trim().toUpperCase(); }
function titoloParole(s){ return String(s || "").toLowerCase().replace(/(^|[\s'’\-])([a-zà-ÿ])/g, function(t, p, c){ return p + c.toUpperCase(); }); }
function sessoF(a){ return String(a.sesso || "").trim().toUpperCase().charAt(0) === "F"; }
function sessoM(a){ return String(a.sesso || "").trim().toUpperCase().charAt(0) === "M"; }
function generaContratto(id){
  var x = S.inc[id]; if (!x) return;
  if (typeof JSZip === "undefined"){ window.alert("La libreria per i documenti Word non si è caricata: riprova tra qualche secondo."); return; }
  var m = modLeggi();
  if (!m){ if (window.confirm("Non c'è ancora il modello Word del contratto in questo browser.\n\nLo carico adesso? (un file .docx con i segnaposto {{COGNOME}}, {{PARTITA_IVA}}, {{COMPENSO_MASSIMO}}…)")) caricaModello(function(){ generaContratto(id); }); return; }
  var mp = mappaSegn(x);
  JSZip.loadAsync(b642ab(m.b64)).then(function(zip){
    var nomi = Object.keys(zip.files).filter(function(n){ return /^word\/(document|header\d*|footer\d*)\.xml$/.test(n); });
    return Promise.all(nomi.map(function(n){ return zip.file(n).async("string"); })).then(function(testi){
      var presenti = {}, trovati = 0;
      testi = testi.map(function(t){ t = normalizzaSegnaposto(t); Object.keys(mp).forEach(function(k){ if (t.indexOf("{{" + k + "}}") >= 0) presenti[k] = 1; }); return t; });
      var vuoti = Object.keys(presenti).filter(function(k){ return !SEGN_SPAZIO_OK[k] && String(mp[k]).replace(/^\s+|\s+$/g, "") === ""; });
      var dopo = testi.map(function(t){ Object.keys(presenti).forEach(function(k){ t = t.split("{{" + k + "}}").join(escXML(mp[k])); }); return t; });
      var resti = []; dopo.forEach(function(t){ segnRimasti(t).forEach(function(r){ if (resti.indexOf(r) < 0) resti.push(r); }); });
      trovati = Object.keys(presenti).length;
      if (!trovati){ window.alert("⚠️ Nel modello «" + m.nome + "» non ho trovato nessun segnaposto {{…}}: controlla di aver caricato il modello giusto."); return; }
      if (vuoti.length || resti.length){
        var msg = "Prima di scaricare il contratto:\n";
        if (vuoti.length) msg += "\n• resteranno VUOTI questi dati (non compilati): " + vuoti.join(", ");
        if (resti.length) msg += "\n• nel modello ci sono segnaposto che l'app non conosce e resteranno scritti così: " + resti.join(", ");
        msg += "\n\nOK = genera lo stesso · Annulla = non generare (completa i dati o correggi il modello)";
        if (!window.confirm(msg)){ toast("Contratto non generato (annullato da te)."); return; }
      }
      nomi.forEach(function(n, i){ zip.file(n, dopo[i]); });
      return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }).then(function(blob){
        var a = S.ana[x.anaId] || {};
        var anno = (dataParti(x.dataAvvio) || dataParti(x.dataContratto) || { a: new Date().getFullYear() }).a;
        scarica(blob, nomeFile("Contratto P.IVA " + (String(a.cognome || x.nome || "SENZA NOME").toUpperCase() + " " + String(a.nome || "").toUpperCase()).trim() + " " + anno, "docx"));
        toast("✓ Contratto scaricato (" + trovati + " dati compilati).", "#15803d");
      });
    });
  }).catch(function(e){ window.alert("⚠️ Contratto non generato: " + (e && e.message ? e.message : "errore") + "."); });
}

/* ===== documenti firmati allegati (rev 2) =====
   Christian, 14/12/2026: «prepara il posto per allegare contratto per titolari di partita iva da agganciare alla loro anagrafica secondo la
   modalità che ritieni più idonea». Scelta di Claude (dichiarata): il file sta nello STESSO archivio Firebase (Firestore), collection
   «allegatiPiva», agganciato alla persona (anaId = scheda di Anagrafiche) e, se si sceglie, a un incarico (incaricoId). Il file è diviso in
   pezzi da 700.000 caratteri (base64) nella sotto-collection «parti», perché un documento Firestore non supera 1 MB. Limite 10 MB a file.
   Caricare e cancellare un documento scrivono SUBITO nell'archivio (non passano dal 💾): un file non si tiene «in sospeso» nel browser.
   Prima i pezzi, poi la scheda: senza scheda il documento non si vede; se un pezzo non arriva si tolgono quelli già scritti.
   All'apertura si controllano numero dei pezzi, dimensione e impronta SHA-256: se non tornano, non si consegna un file rovinato. */
var COLL_ALL = "allegatiPiva";
var ALL_MAX = 10 * 1024 * 1024;
var ALL_PARTE = 700000;
var ALL_EST = /\.(pdf|p7m|doc|docx|odt|jpg|jpeg|png)$/i;
var ALL_ACC = ".pdf,.p7m,.doc,.docx,.odt,.jpg,.jpeg,.png";
var ALL_TIPI = [["contratto", "contratto firmato"], ["modifica", "proroga o modifica firmata"], ["altro", "altro documento"]];
var ALL_MIME = { pdf: "application/pdf", p7m: "application/pkcs7-mime", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  odt: "application/vnd.oasis.opendocument.text", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };
function allTipoTesto(v){ for (var i = 0; i < ALL_TIPI.length; i++) if (ALL_TIPI[i][0] === v) return ALL_TIPI[i][1]; return "documento"; }
function pad4(n){ return ("000" + n).slice(-4); }
function dimTxt(n){ n = Number(n) || 0; return n >= 1048576 ? numTxt(R2(n / 1048576, 1)) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
function estDi(nome){ var m = String(nome || "").match(/\.([a-z0-9]+)$/i); return m ? m[1].toLowerCase() : ""; }
function allDi(anaId){ return Object.keys(S.all).map(function(k){ return S.all[k]; }).filter(function(a){ return a.anaId === anaId; }).sort(function(a, b){ return (b.caricato || 0) - (a.caricato || 0); }); }
function allDiInc(incId){ return Object.keys(S.all).map(function(k){ return S.all[k]; }).filter(function(a){ return a.incaricoId === incId; }).sort(function(a, b){ return (b.caricato || 0) - (a.caricato || 0); }); }
function incDesc(id){ var x = S.orig[id]; return x ? (x.oggetto || "incarico senza oggetto") + (x.dataAvvio ? " (dal " + x.dataAvvio + (x.dataConclusione ? " al " + x.dataConclusione : "") + ")" : "") : ""; }
function sha256(buf){
  try { if (!(window.crypto && window.crypto.subtle)) return Promise.resolve("");
    return window.crypto.subtle.digest("SHA-256", buf).then(function(h){ var b = new Uint8Array(h), s = ""; for (var i = 0; i < b.length; i++) s += ("0" + b[i].toString(16)).slice(-2); return s; }, function(){ return ""; });
  } catch (e){ return Promise.resolve(""); }
}
function partiRef(id){ return db.collection(COLL_ALL).doc(id).collection("parti"); }
function nuovoIdAll(){ return "A" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(); }
function errAll(e){ return e && e.msg ? e.msg : (e && e.scaduto ? "il database non ha risposto (linea caduta?)" : erroreTesto(e)); }
/* scrive pezzi + scheda; se qualcosa non arriva, toglie i pezzi già scritti. Torna la scheda scritta. */
function scriviAllegato(m, b64, avanz){
  var n = Math.max(1, Math.ceil(b64.length / ALL_PARTE)), i = 0;
  m.parti = n;
  var una = function(){
    if (i >= n) return Promise.resolve();
    var k = i; i++; if (avanz) avanz(k + 1, n);
    return attesaMax(partiRef(m.id).doc(pad4(k)).set({ i: k, b64: b64.slice(k * ALL_PARTE, (k + 1) * ALL_PARTE) }), 30000).then(una);
  };
  return una().then(function(){ return attesaMax(db.collection(COLL_ALL).doc(m.id).set(m), 20000); }).then(function(){ return m; }, function(e){
    var b = db.batch(); for (var k = 0; k < n; k++) b["delete"](partiRef(m.id).doc(pad4(k)));
    return attesaMax(b.commit(), 15000).then(function(){ e = e || {}; e.pulito = true; throw e; }, function(){ e = e || {}; e.pulito = false; throw e; });
  });
}
function leggiAllegato(id){
  var m = S.all[id];
  if (!m) return Promise.reject({ msg: "il documento non c'è più nell'elenco" });
  return attesaMax(partiRef(id).get(), 30000).then(function(q){
    var P = []; q.forEach(function(d){ P.push(d.data() || {}); });
    P.sort(function(a, b){ return a.i - b.i; });
    if (P.length !== m.parti) throw { msg: "mancano dei pezzi del file (" + P.length + " su " + m.parti + ")" };
    for (var j = 0; j < P.length; j++) if (P[j].i !== j || typeof P[j].b64 !== "string") throw { msg: "il pezzo n. " + (j + 1) + " del file è rovinato" };
    var b64 = P.map(function(p){ return p.b64; }).join(""), buf;
    try { buf = b642ab(b64); } catch (e){ throw { msg: "il file nell'archivio non si legge" }; }
    if (buf.byteLength !== m.byte) throw { msg: "la dimensione non torna (" + buf.byteLength + " byte invece di " + m.byte + ")" };
    return sha256(buf).then(function(h){ if (m.sha256 && h && h !== m.sha256) throw { msg: "l'impronta di controllo non torna: il file non è quello caricato" }; return { buf: buf, b64: b64 }; });
  });
}
function allega(anaId, incId){
  if (S.allOcc) return;
  if (S.allErr){ window.alert("⚠️ " + S.allErr + "\n\nFinché i documenti non si leggono, non si può allegare niente."); return; }
  scegliFile(function(f){
    if (!ALL_EST.test(f.name)){ window.alert("⚠️ «" + f.name + "»: si allegano solo PDF (anche firmati digitalmente .p7m), Word (.doc, .docx, .odt) o foto (.jpg, .png)."); return; }
    if (!f.size){ window.alert("⚠️ Il file «" + f.name + "» è vuoto: non lo allego."); return; }
    if (f.size > ALL_MAX){ window.alert("⚠️ Il file «" + f.name + "» è di " + dimTxt(f.size) + ": il massimo è 10 MB. Riducilo (per esempio scansione in bianco e nero, 150-200 dpi) e riprova."); return; }
    var r = new FileReader();
    r.onload = function(){ moduloAllegato({ nuovo: true, anaId: anaId, incId: incId || "", nomeFile: f.name, byte: f.size, mime: f.type, buf: r.result }); };
    r.onerror = function(){ window.alert("⚠️ Il file «" + f.name + "» non si legge dal computer. Non ho allegato niente."); };
    r.readAsArrayBuffer(f);
  }, ALL_ACC);
}
function opzioniInc(anaId, sel){
  var L = Object.keys(S.orig).map(function(k){ return S.orig[k]; }).filter(function(x){ return x.anaId === anaId; }).sort(function(a, b){ return dataNum(b.dataAvvio) - dataNum(a.dataAvvio); });
  var h = '<option value="">— nessun incarico in particolare —</option>';
  L.forEach(function(x){ h += '<option value="' + esc(x.id) + '"' + (sel === x.id ? " selected" : "") + '>' + esc(incDesc(x.id)) + '</option>'; });
  if (sel && !S.orig[sel]) h += '<option value="' + esc(sel) + '" selected>(incarico eliminato)</option>';
  return h;
}
function moduloAllegato(o){
  var a = S.ana[o.anaId] || {}, m = o.meta || {};
  var nonSalvati = Object.keys(S.inc).some(function(k){ return S.inc[k].anaId === o.anaId && !S.orig[k]; });
  var tipo = m.tipo || "contratto", inc = o.nuovo ? o.incId : (m.incaricoId || "");
  apriModale('<div class="mod-tit-riga"><div class="mod-tit">' + (o.nuovo ? "📎 Allega un documento firmato" : "✎ Dati del documento allegato") + '</div>' +
    '<button class="btn btn-verde btn-salva-box" id="allOk">' + (o.nuovo ? "⬆ Carica nell'archivio" : "💾 Salva i dati") + '</button></div>' +   /* rev 10: Salva in alto a destra della finestra */
    '<p class="mod-txt">Persona: <b>' + esc(nomeIntero(a) || m.nome || "") + '</b> · file <b>' + esc(o.nuovo ? o.nomeFile : m.nomeFile) + '</b> (' + dimTxt(o.nuovo ? o.byte : m.byte) + ')</p>' +
    '<div class="grp-campi">' +
    '<label class="fld"><span>Che documento è</span><select id="allTipo">' + ALL_TIPI.map(function(t){ return '<option value="' + t[0] + '"' + (t[0] === tipo ? " selected" : "") + '>' + esc(t[1]) + '</option>'; }).join("") + '</select></label>' +
    '<label class="fld"><span>Incarico a cui si riferisce</span><select id="allInc">' + opzioniInc(o.anaId, inc) + '</select></label>' +
    '<label class="fld fld-largo"><span>Note (facoltative, max 200 caratteri)</span><input id="allNote" maxlength="200" autocomplete="off" value="' + esc(m.note || "") + '"></label></div>' +
    (nonSalvati ? '<p class="mod-txt">Gli incarichi non ancora salvati col 💾 non compaiono qui: salvali e poi aggancia il documento con «📝 Dati».</p>' : '') +
    (o.nuovo ? '<p class="mod-txt">Il documento va <b>subito</b> nell\'archivio (non serve il 💾).</p>' : '') +
    '<div id="allStato" class="mod-txt"></div><div class="mod-azioni"><button class="btn btn-annulla-main" id="allAnn">Annulla</button></div>');   /* rev 10: Annulla in fondo, morello */
  document.getElementById("allAnn").onclick = function(){ if (!S.allOcc) chiudiModale(); };
  document.getElementById("allOk").onclick = function(){
    if (S.allOcc) return;
    var bt = this, st = document.getElementById("allStato"), an = document.getElementById("allAnn");
    var dati = { tipo: document.getElementById("allTipo").value, incaricoId: document.getElementById("allInc").value, note: document.getElementById("allNote").value.replace(/^\s+|\s+$/g, "").slice(0, 200) };
    dati.incaricoDesc = dati.incaricoId ? (incDesc(dati.incaricoId) || m.incaricoDesc || "") : "";
    S.allOcc = true; bt.disabled = true; an.disabled = true;   /* rev 10: mentre carica Annulla non si usa: grigiolino */
    if (o.nuovo){
      st.textContent = "Preparo il file…";
      sha256(o.buf).then(function(h){
        var est = estDi(o.nomeFile);
        var meta = { id: nuovoIdAll(), anaId: o.anaId, nome: nomeIntero(a), incaricoId: dati.incaricoId, incaricoDesc: dati.incaricoDesc, tipo: dati.tipo, note: dati.note,
          nomeFile: o.nomeFile, mime: ALL_MIME[est] || o.mime || "application/octet-stream", byte: o.byte, sha256: h, caricato: Date.now(), da: (S.utente && S.utente.email) || "", parti: 0 };
        return scriviAllegato(meta, ab2b64(o.buf), function(k, n){ st.textContent = "Carico nell'archivio… pezzo " + k + " di " + n; });
      }).then(function(meta){
        S.all[meta.id] = meta; S.allOcc = false; chiudiModale(); render();
        toast("✓ Documento allegato nell'archivio: " + meta.nomeFile, "#15803d");
        regScrivi([regAllegato("documento firmato allegato", meta, [{ c: "Documento", p: "", d: meta.nomeFile }, { c: "Che documento è", p: "", d: allTipoTesto(meta.tipo) }, { c: "Incarico", p: "", d: meta.incaricoDesc || "" }, { c: "Dimensione", p: "", d: dimTxt(meta.byte) }, { c: "Impronta SHA-256", p: "", d: meta.sha256 || "" }, { c: "Note", p: "", d: meta.note || "" }].filter(function(c){ return c.d; }))]);   /* rev 14 */
      }).catch(function(e){
        S.allOcc = false; bt.disabled = false; an.disabled = false; st.textContent = "";
        window.alert("⚠️ Documento NON allegato: " + errAll(e) + ".\n\n" + (e && e.pulito === false ? "Potrebbero essere rimasti nell'archivio dei pezzi senza scheda: non si vedono e non danno fastidio." : "Nell'archivio non è rimasto niente a metà.") + " Riprova quando la linea è buona.");
      });
    } else {
      dati.modificato = Date.now();
      attesaMax(db.collection(COLL_ALL).doc(m.id).update(dati), 15000).then(function(){
        var cambi = [["tipo", "Che documento è"], ["incaricoDesc", "Incarico"], ["note", "Note"]].map(function(f){ var p = f[0] === "tipo" ? allTipoTesto(m.tipo) : (m[f[0]] || ""), d = f[0] === "tipo" ? allTipoTesto(dati.tipo) : (dati[f[0]] || ""); return p !== d ? { c: f[1], p: p, d: d } : null; }).filter(Boolean);   /* rev 14 */
        Object.keys(dati).forEach(function(k){ m[k] = dati[k]; }); S.allOcc = false; chiudiModale(); render(); toast("✓ Dati del documento salvati.", "#15803d");
        if (cambi.length) regScrivi([regAllegato("dati del documento cambiati", m, cambi)]);
      }).catch(function(e){ S.allOcc = false; bt.disabled = false; an.disabled = false; window.alert("⚠️ Dati del documento NON salvati: " + errAll(e) + "."); });
    }
  };
}
function apriAllegato(id, soloScarica){
  var m = S.all[id]; if (!m || S.allOcc) return;
  var vedi = !soloScarica && /^(application\/pdf|image\/)/.test(m.mime || ""), w = null;
  if (vedi){ try { w = window.open("", "_blank"); } catch (e){ w = null; } }
  S.allOcc = true; toast("Leggo «" + m.nomeFile + "» dall'archivio…");
  leggiAllegato(id).then(function(r){
    S.allOcc = false;
    var blob = new Blob([r.buf], { type: m.mime || "application/octet-stream" });
    if (w){ var u = URL.createObjectURL(blob); try { w.location.href = u; } catch (e){ scarica(blob, m.nomeFile); } setTimeout(function(){ try { URL.revokeObjectURL(u); } catch (e){} }, 60000); toast("✓ Aperto: " + m.nomeFile, "#15803d"); }
    else { scarica(blob, m.nomeFile); toast("✓ Scaricato: " + m.nomeFile, "#15803d"); }
  }).catch(function(e){ S.allOcc = false; if (w) try { w.close(); } catch (x){} window.alert("⚠️ Non riesco ad aprire «" + m.nomeFile + "»: " + errAll(e) + "."); });
}
function eliminaAllegato(id){
  var m = S.all[id]; if (!m || S.allOcc) return;
  if (!window.confirm("ELIMINARE il documento «" + m.nomeFile + "» (" + allTipoTesto(m.tipo) + ", " + dimTxt(m.byte) + ", allegato il " + quando(m.caricato) + ") di " + (nomeIntero(S.ana[m.anaId]) || m.nome || "?") + "?\n\n" +
    "Si cancella SUBITO dall'archivio (non serve il 💾) e non si recupera, se non da un 📥 Backup fatto prima con i documenti dentro.")) return;
  S.allOcc = true;
  var b = db.batch(); b["delete"](db.collection(COLL_ALL).doc(id)); for (var k = 0; k < (m.parti || 0); k++) b["delete"](partiRef(id).doc(pad4(k)));
  attesaMax(b.commit(), 15000).then(function(){ delete S.all[id]; S.allOcc = false; render(); toast("Documento eliminato: " + m.nomeFile, "#134e4a");
    regScrivi([regAllegato("documento firmato eliminato", m, [{ c: "Documento", p: m.nomeFile, d: "" }, { c: "Che documento è", p: allTipoTesto(m.tipo), d: "" }, { c: "Incarico", p: m.incaricoDesc || "", d: "" }, { c: "Dimensione", p: dimTxt(m.byte), d: "" }, { c: "Allegato il", p: quando(m.caricato), d: "" }, { c: "Impronta SHA-256", p: m.sha256 || "", d: "" }].filter(function(c){ return c.p; }))]); })   /* rev 14 */
    .catch(function(e){ S.allOcc = false; window.alert("⚠️ Documento NON eliminato: " + errAll(e) + ". È ancora nell'archivio."); });
}
function htmlAllegato(m, conInc){
  var inc = m.incaricoId ? (S.orig[m.incaricoId] ? incDesc(m.incaricoId) : (m.incaricoDesc ? m.incaricoDesc + " — incarico eliminato" : "incarico eliminato")) : "";
  var vedi = /^(application\/pdf|image\/)/.test(m.mime || "");
  return '<div class="all-riga"><span class="all-tipo">' + esc(allTipoTesto(m.tipo)) + '</span><span class="all-nome">📄 ' + esc(m.nomeFile) + '</span>' +
    '<span class="all-info">' + dimTxt(m.byte) + ' · allegato il ' + esc(quando(m.caricato)) + (conInc ? ' · ' + (inc ? 'incarico: ' + esc(inc) : 'nessun incarico in particolare') : '') + (m.note ? ' · ' + esc(m.note) : '') + '</span>' +
    '<span class="all-az">' + (vedi ? '<button class="btn btn-mini" data-allapri="' + esc(m.id) + '">👁️ Apri</button>' : '') + '<button class="btn btn-mini" data-allscarica="' + esc(m.id) + '">⬇️ Scarica</button>' +
    '<button class="btn btn-mini" data-alldati="' + esc(m.id) + '">📝 Dati</button><button class="btn btn-mini btn-rosso" data-allelimina="' + esc(m.id) + '">🗑</button></span></div>';
}
function htmlAllegatiPersona(a){
  var L = allDi(a.id);
  var h = '<div class="inc-testa"><h2>📎 Documenti firmati (' + L.length + ')</h2><button class="btn btn-teal" data-allega="' + esc(a.id) + '" data-allinc="">📎 Allega contratto firmato</button></div>';
  if (S.allErr) return h + '<div class="avv avv-rosso">' + esc(S.allErr) + '</div>';
  h += '<div class="nota-ana">PDF (anche firmato digitalmente .p7m), Word o foto, fino a 10 MB. Restano nell\'archivio agganciati a questa persona e, se lo scegli, a un suo incarico. Si allegano e si cancellano subito (non serve il 💾).</div>';
  if (!L.length) return h + '<div class="vuota">Nessun documento allegato.</div>';
  return h + '<div class="all-box">' + L.map(function(m){ return htmlAllegato(m, true); }).join("") + '</div>';
}
function htmlAllegatiInc(x){
  var L = allDiInc(x.id);
  var h = '<div class="inc-all"><div class="inc-all-tit">📎 Documenti firmati di questo incarico (' + L.length + ')</div>';
  if (S.allErr) return h + '<div class="avv avv-rosso">' + esc(S.allErr) + '</div></div>';
  if (!S.orig[x.id]) return h + '<div class="nota-ana">Salva prima l\'incarico col 💾, poi potrai allegare qui il contratto firmato.</div></div>';
  h += L.length ? '<div class="all-box">' + L.map(function(m){ return htmlAllegato(m, false); }).join("") + '</div>' : '';
  return h + '<div class="inc-azioni"><button class="btn btn-teal" data-allega="' + esc(x.anaId) + '" data-allinc="' + esc(x.id) + '">📎 Allega contratto firmato a questo incarico</button></div></div>';
}

/* ===== backup e ripristino ===== */
function backup(){
  if (S.allOcc) return;
  if (Object.keys(S.sporche).length || Object.keys(S.eliminati).length){ if (!window.confirm("Ci sono modifiche non salvate: il backup prende l'ARCHIVIO (com'era all'ultimo 💾), non quello che vedi a video. Continuo?")) return; }
  var dati = Object.keys(S.orig).sort().map(function(k){ return pulisci(S.orig[k]); });
  var m = modLeggi();
  var fai = function(allegati){
    var o = { __app: "Titolari P.IVA", __schema: SCHEMA, __rev: REV, __creato: new Date().toISOString(), incarichi: dati, modello: m ? { nome: m.nome, b64: m.b64 } : null };
    if (allegati) o.allegati = allegati;   /* rev 2: campo facoltativo, lo schema resta 1 */
    scarica(new Blob([JSON.stringify(o, null, 1)], { type: "application/json" }), nomeFile("Backup Titolari P.IVA", "json"));
    toast("✓ Backup scaricato: " + dati.length + " incarichi" + (allegati ? ", " + allegati.length + " documenti firmati" : "") + (m ? " e il modello Word." : "."), "#15803d");
  };
  /* rev 2: i documenti firmati entrano nel backup se lo si sceglie (il file diventa più grande) */
  if (S.allErr){ if (window.confirm("⚠️ " + S.allErr + "\n\nIl backup NON comprenderà i documenti firmati allegati. Continuo?")) fai(null); return; }
  var ids = Object.keys(S.all).sort();
  if (!ids.length){ fai(null); return; }
  var tot = 0; ids.forEach(function(k){ tot += Number(S.all[k].byte) || 0; });
  if (!window.confirm("Metto nel backup anche i " + ids.length + " documenti firmati allegati (" + dimTxt(tot) + ")? Il file sarà più grande.\n\nOK = sì · Annulla = solo incarichi e modello Word (i documenti restano comunque nell'archivio)")){ fai(null); return; }
  var out = [], i = 0; S.allOcc = true;
  var prossimo = function(){
    if (i >= ids.length){ S.allOcc = false; fai(out); return; }
    var id = ids[i++]; toast("Preparo il backup… documento " + i + " di " + ids.length);
    leggiAllegato(id).then(function(r){ var c = JSON.parse(JSON.stringify(S.all[id])); c.b64 = r.b64; out.push(c); prossimo(); })
      .catch(function(e){ S.allOcc = false; window.alert("⚠️ Backup NON scaricato: non riesco a leggere il documento «" + S.all[id].nomeFile + "» (" + errAll(e) + ").\n\nRiprova, oppure fai il backup senza i documenti (rispondi Annulla alla domanda)."); });
  };
  prossimo();
}
function controllaBackup(o){
  var mot = [];
  if (!o || typeof o !== "object" || Array.isArray(o)) return ["non è un backup di Titolari P.IVA"];
  if (o.__app !== "Titolari P.IVA") mot.push("non è un backup di Titolari P.IVA (è di «" + (o.__app || o.formato || "?") + "»)");
  if (typeof o.__schema !== "number") mot.push("manca il numero di versione dei dati");
  else if (o.__schema > SCHEMA) mot.push("è di una versione più nuova dell'app (" + o.__schema + "): non so leggerlo");
  if (!Array.isArray(o.incarichi)) mot.push("non contiene l'elenco degli incarichi");
  else o.incarichi.forEach(function(x, i){
    if (mot.length > 6) return;
    if (!x || typeof x !== "object"){ mot.push("l'incarico n. " + (i + 1) + " non è valido"); return; }
    if (typeof x.id !== "string" || !x.id || x.id.indexOf("/") >= 0) mot.push("l'incarico n. " + (i + 1) + " non ha un identificativo valido");
    if (typeof x.anaId !== "string" || !x.anaId) mot.push("l'incarico n. " + (i + 1) + " non dice di quale persona è");
  });
  if (o.modello != null && (typeof o.modello !== "object" || typeof o.modello.b64 !== "string")) mot.push("il modello Word dentro il file è rovinato");
  if (o.allegati != null){   /* rev 2 */
    if (!Array.isArray(o.allegati)) mot.push("l'elenco dei documenti firmati è rovinato");
    else o.allegati.forEach(function(y, i){
      if (mot.length > 6) return;
      var n = "il documento firmato n. " + (i + 1);
      if (!y || typeof y !== "object" || typeof y.id !== "string" || !/^A[0-9A-Z]+$/.test(y.id)){ mot.push(n + " non ha un identificativo valido"); return; }
      if (typeof y.anaId !== "string" || !y.anaId){ mot.push(n + " non dice di quale persona è"); return; }
      if (typeof y.nomeFile !== "string" || !y.nomeFile){ mot.push(n + " non ha il nome del file"); return; }
      if (typeof y.b64 !== "string" || !y.b64){ mot.push(n + " («" + y.nomeFile + "») è vuoto"); return; }
      try { if (atob(y.b64).length !== y.byte) mot.push(n + " («" + y.nomeFile + "») non torna con la sua dimensione"); } catch (e){ mot.push(n + " («" + y.nomeFile + "») non si legge"); }
    });
  }
  return mot;
}
function ripristina(file){
  if (S.allOcc) return;
  var r = new FileReader();
  r.onload = function(){
    var o; try { o = JSON.parse(r.result); } catch (e){ window.alert("⚠️ Il file non è un JSON leggibile. NON ho toccato niente."); return; }
    var mot = controllaBackup(o);
    if (mot.length){ window.alert("⚠️ Backup rifiutato:\n\n• " + mot.join("\n• ") + "\n\nNON ho toccato niente: l'archivio è rimasto com'era."); return; }
    var n = o.incarichi.length, AL = Array.isArray(o.allegati) ? o.allegati : [];
    var nuovi = AL.filter(function(y){ return !S.all[y.id]; });
    if (AL.length && S.allErr){ window.alert("⚠️ Nel backup ci sono " + AL.length + " documenti firmati, ma adesso " + S.allErr.charAt(0).toLowerCase() + S.allErr.slice(1) + " NON ho toccato niente: riprova quando i documenti si leggono."); return; }
    if (!window.confirm("Ripristino del backup del " + (o.__creato ? quando(Date.parse(o.__creato)) : "?") + ": " + n + " incarichi" + (o.modello ? " e il modello Word «" + o.modello.nome + "»" : "") +
      (AL.length ? " e " + AL.length + " documenti firmati (" + nuovi.length + " da rimettere; quelli già presenti nell'archivio restano come sono)" : "") + ".\n\nGli incarichi del file RISCRIVONO quelli con lo stesso identificativo; quelli che nel file non ci sono restano dove sono (il ripristino non cancella niente).\n\nContinuo?")) return;
    if (!window.confirm("Ultimo controllo: hai fatto un 📥 Backup di ADESSO? È l'unico modo per tornare indietro.\n\nRipristino?")) return;
    var b = db.batch(); o.incarichi.forEach(function(x){ b.set(db.collection(COLL).doc(x.id), pulisci(x)); });
    S.allOcc = true;
    attesaMax(b.commit(), 15000).then(function(){
      regScrivi([{ app: "Titolari P.IVA", rev: REV, azione: "ripristino da backup", oggetto: { tipo: "archivio", nome: "backup del " + (o.__creato ? quando(Date.parse(o.__creato)) : "?") }, nCampi: n, nota: n + (n === 1 ? " incarico riscritto" : " incarichi riscritti") + " dal file" + (nuovi.length ? ", " + nuovi.length + " documenti firmati da rimettere" : "") }]);   /* rev 14 */
      var msg = "✓ Ripristinati " + n + " incarichi.";
      if (o.modello){ if (modScrivi({ nome: o.modello.nome, b64: o.modello.b64, quando: Date.now() })) msg += " Rimesso anche il modello Word."; else msg += " ⚠️ Il modello Word NON si è potuto rimettere (spazio del browser)."; }
      var fatti = 0, i = 0;
      var prossimo = function(){
        if (i >= nuovi.length){ S.allOcc = false; if (nuovi.length) msg += " Rimessi " + fatti + " documenti firmati."; window.alert(msg + " Rileggo l'archivio."); carica(); return; }
        var y = nuovi[i++], meta = JSON.parse(JSON.stringify(y)), b64 = meta.b64; delete meta.b64;
        toast("Rimetto i documenti firmati… " + i + " di " + nuovi.length);
        scriviAllegato(meta, b64).then(function(){ fatti++; prossimo(); }).catch(function(e){
          S.allOcc = false;
          window.alert(msg + "\n\n⚠️ Documenti firmati: rimessi " + fatti + " su " + nuovi.length + "; «" + y.nomeFile + "» NON è entrato (" + errAll(e) + "). Ripristino FINITO A METÀ per i documenti: ripeti il ripristino quando la linea è buona (quelli già rimessi non si duplicano)."); carica();
        });
      };
      prossimo();
    }).catch(function(e){ S.allOcc = false; window.alert("⚠️ Ripristino NON riuscito: " + (e && e.scaduto ? "il database non ha risposto" : erroreTesto(e)) + ". L'archivio può essere rimasto com'era: rileggilo e controlla."); carica(); });
  };
  r.readAsText(file);
}
function scegliFile(f, acc){ var i = document.createElement("input"); i.type = "file"; i.accept = acc || ".json,application/json"; i.onchange = function(){ if (i.files && i.files[0]) f(i.files[0]); }; i.click(); }

/* ===== Report Excel A4 (standard di Christian del 12/12/2026, §10.9) — rev 9: stesso modulo di Fogli ore rev 38 / Dipendenti ver238, ES5, ExcelJS caricata solo al clic ===== */
var XA4_URL="https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";
var _xa4P=null;
function xa4Carica(){
  if(window.ExcelJS)return Promise.resolve(window.ExcelJS);
  if(_xa4P)return _xa4P;
  _xa4P=new Promise(function(ok,ko){var s=document.createElement("script");s.src=XA4_URL;s.onload=function(){window.ExcelJS?ok(window.ExcelJS):ko(new Error("ExcelJS non caricata"))};s.onerror=function(){_xa4P=null;ko(new Error("Non riesco a scaricare la libreria Excel: controlla la linea e riprova."))};document.head.appendChild(s)});
  return _xa4P;
}
var XA4_FMT={testo:"@",ore:"#,##0.00",euro:"€ #,##0.00",perc:"0.00%",intero:"#,##0",data:"dd/mm/yy",dec3:"#,##0.000"};
var XA4_COL={blu:"FF1F4E82",bluChiaro:"FFEAF1F9",alt:"FFF5F8FC",gruppo:"FFDCE7F5",subtot:"FFEEF3FA",tot:"FFFFF2C2",bordo:"FFB5C9E3",bordoTot:"FF1F4E82",tit:"FF0E3460",grigio:"FF475569"};
function xa4Report(opz){
  return xa4Carica().then(function(EJ){
    var wb=new EJ.Workbook();wb.creator="Christian";wb.lastModifiedBy="Christian";wb.company="Spazio Ireos Soc. Coop. Sociale";wb.title=opz.titolo||"";wb.subject=opz.soggetto||"";wb.created=new Date();wb.modified=new Date();
    (opz.fogli||[]).forEach(function(F){xa4Foglio(wb,opz,F)});
    return wb.xlsx.writeBuffer();
  }).then(function(buf){
    var blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=opz.file;document.body.appendChild(a);a.click();
    setTimeout(function(){try{URL.revokeObjectURL(a.href);a.remove()}catch(e){}},1500);
    return true;
  });
}
function xa4Nome(n){n=String(n||"Foglio").replace(/[\\\/\?\*\[\]:]/g," ").trim();return n.slice(0,31)||"Foglio"}
function xa4Foglio(wb,opz,F){
  var cols=F.colonne||[];var nc=Math.max(1,cols.length);
  var largTot=0;cols.forEach(function(c){largTot+=(c.larg||12)});
  var orient=F.orient&&F.orient!=="auto"?F.orient:(largTot>110?"landscape":"portrait");
  var ws=wb.addWorksheet(xa4Nome(F.nome),{properties:{defaultRowHeight:16},views:[{state:"frozen",ySplit:0,showGridLines:false}]});
  ws.pageSetup={paperSize:9,orientation:orient,fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:0.4,right:0.4,top:0.55,bottom:0.6,header:0.25,footer:0.3}};
  ws.headerFooter={oddFooter:"&L&8Spazio Ireos Soc. Coop. Sociale — "+String(opz.titolo||"").replace(/&/g,"&&")+"&R&8Pagina &P di &N",evenFooter:"&L&8Spazio Ireos Soc. Coop. Sociale&R&8Pagina &P di &N"};
  cols.forEach(function(c,i){ws.getColumn(i+1).width=c.larg||12});
  var r=1;
  var tit=ws.getRow(r);tit.getCell(1).value=F.titolo||opz.titolo||"";tit.getCell(1).font={name:"Calibri",size:15,bold:true,color:{argb:XA4_COL.tit}};tit.height=22;ws.mergeCells(r,1,r,nc);r++;
  if(F.sottotitolo||opz.sottotitolo){var st=ws.getRow(r);st.getCell(1).value=F.sottotitolo||opz.sottotitolo;st.getCell(1).font={name:"Calibri",size:11,bold:true,color:{argb:XA4_COL.blu}};st.getCell(1).alignment={wrapText:true,vertical:"top"};st.height=Math.max(16,15*Math.ceil(String(F.sottotitolo||opz.sottotitolo).length/Math.max(40,largTot*1.05)));ws.mergeCells(r,1,r,nc);r++}
  var info=ws.getRow(r);info.getCell(1).value=(opz.rif?opz.rif+" · ":"")+"Spazio Ireos Soc. Coop. Sociale · creato il "+xa4Oggi();info.getCell(1).font={name:"Calibri",size:9,italic:true,color:{argb:XA4_COL.grigio}};ws.mergeCells(r,1,r,nc);r++;
  r++;
  var hr=r;var hrow=ws.getRow(r);
  cols.forEach(function(c,i){var cell=hrow.getCell(i+1);cell.value=c.tit;cell.font={name:"Calibri",size:10,bold:true,color:{argb:"FFFFFFFF"}};cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:XA4_COL.blu}};cell.alignment={horizontal:"center",vertical:"middle",wrapText:true};cell.border=xa4Bordi(XA4_COL.blu)});
  hrow.height=Math.max(20,14*xa4Righe(cols));
  ws.views=[{state:"frozen",ySplit:hr,showGridLines:false}];
  ws.pageSetup.printTitlesRow=hr+":"+hr;
  r++;var alt=0;
  (F.righe||[]).forEach(function(R){
    var row=ws.getRow(r);var t=R.t||"dato";
    if(R.salto&&r>hr+1){try{ws.getRow(r-1).addPageBreak()}catch(e){}}
    var fill=null;if(t==="dato"){fill=R.fondo||((alt%2)?XA4_COL.alt:null);alt++}else if(t==="gruppo")fill=XA4_COL.gruppo;else if(t==="subtot")fill=XA4_COL.subtot;else if(t==="totale")fill=XA4_COL.tot;else alt=0;
    if(t==="gruppo"||t==="totale"||t==="subtot")alt=0;
    for(var i=0;i<nc;i++){var c=cols[i]||{};var v=R.c[i];var cell=row.getCell(i+1);
      if(v===undefined||v===null||v==="")cell.value=null;else cell.value=v;
      var tipo=c.tipo||"testo";
      if(v instanceof Date)cell.numFmt=XA4_FMT.data;else if(typeof v==="number")cell.numFmt=(tipo==="data"||tipo==="testo")?"General":XA4_FMT[tipo];   
      var sc=(R.stili&&R.stili[i])||null;
      cell.font={name:"Calibri",size:(F.compatta?9:10),bold:(t!=="dato"&&t!=="nota")||!!(sc&&sc.grassetto),italic:(t==="nota"),color:{argb:(sc&&sc.colore)||(t==="totale"?"FF3A2E00":(t==="nota"?XA4_COL.grigio:"FF111111"))}};
      cell.alignment=(t!=="dato"&&!R.unisciDa&&typeof v==="string")?{vertical:"middle",wrapText:false,horizontal:"left"}:{vertical:"top",wrapText:(tipo==="testo"),horizontal:c.al||((tipo==="testo")?"left":"right")};
      var fz=(sc&&sc.fondo)||fill;
      if(fz)cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:fz}};
      cell.border=(t==="totale")?{top:{style:"medium",color:{argb:XA4_COL.bordoTot}},bottom:{style:"medium",color:{argb:XA4_COL.bordoTot}},left:{style:"thin",color:{argb:XA4_COL.bordo}},right:{style:"thin",color:{argb:XA4_COL.bordo}}}:xa4Bordi(XA4_COL.bordo);
      if(R.note&&R.note[i])cell.note={texts:[{text:String(R.note[i])}],editAs:"oneCells"};
    }
    if((t==="gruppo"||t==="subtot")&&R.unisci){ws.mergeCells(r,1,r,nc)}
    if(F.compatta&&t==="dato")row.height=13;
    if(R.unisciDa&&R.unisciDa<nc){var lw=0;for(var u=R.unisciDa-1;u<nc;u++)lw+=(cols[u]&&cols[u].larg)||12;ws.mergeCells(r,R.unisciDa,r,nc);row.getCell(R.unisciDa).alignment={vertical:"top",wrapText:true,horizontal:"left"};row.height=Math.max(15,13.5*Math.ceil(String(R.c[R.unisciDa-1]||"").length/Math.max(20,lw*1.05)))}
    r++;
  });
  if(F.note&&F.note.length){r++;F.note.forEach(function(n){var nr=ws.getRow(r);nr.getCell(1).value=n;nr.getCell(1).font={name:"Calibri",size:9,italic:true,color:{argb:XA4_COL.grigio}};nr.getCell(1).alignment={wrapText:true,vertical:"top"};ws.mergeCells(r,1,r,nc);nr.height=Math.max(14,13*Math.ceil(String(n).length/Math.max(40,largTot*1.1)));r++})}
  ws.pageSetup.printArea="A1:"+xa4Lettera(nc)+(r-1);
  return ws;
}
function xa4Righe(cols){var m=1;cols.forEach(function(c){var w=Math.max(4,(c.larg||12)-1);var n=String(c.tit||"").split("\n").reduce(function(a,p){return a+Math.max(1,Math.ceil(p.length/w))},0);if(n>m)m=n});return Math.min(m,5)}
function xa4Bordi(col){var b={style:"thin",color:{argb:col}};return {top:b,left:b,bottom:b,right:b}}
function xa4Lettera(n){var s="";while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
function xa4Oggi(){var d=new Date();function p(n){return (n<10?"0":"")+n}return p(d.getDate())+"/"+p(d.getMonth()+1)+"/"+String(d.getFullYear()).slice(-2)}
/* ===== fine modulo Report Excel A4 ===== */

/* ver238: aiuti per gli Excel di Dipendenti. Numeri veri (ore a tre decimali come nell'app, euro con due), date gg/mm/aa. */
var XD_RIF = "C.F./P.IVA 06314390961";


/* ===== Excel A4: elenco degli incarichi (§10.9) ===== */
function excel(){
  var lista = Object.keys(S.orig).map(function(k){ return S.orig[k]; }).sort(function(a, b){
    var na = nomeIntero(S.ana[a.anaId]) || a.nome || "", nb = nomeIntero(S.ana[b.anaId]) || b.nome || "";
    return na.localeCompare(nb) || dataNum(a.dataAvvio) - dataNum(b.dataAvvio);
  });
  if (!lista.length){ window.alert("Nell'archivio non c'è ancora nessun incarico salvato."); return; }
  var colonne = [
    { tit: "Titolare", larg: 22 }, { tit: "Partita IVA", larg: 13 }, { tit: "Oggetto dell'incarico", larg: 28 },
    { tit: "Avvio", larg: 9, tipo: "data" }, { tit: "Conclusione", larg: 10, tipo: "data" }, { tit: "Compenso", larg: 9 },
    { tit: "€/ora", larg: 9, tipo: "euro" }, { tit: "Ore", larg: 7, tipo: "ore" }, { tit: "Compenso massimo", larg: 12, tipo: "euro" },
    { tit: "Regime", larg: 11 }, { tit: "Rivalsa / cassa", larg: 11, tipo: "euro" }, { tit: "IVA", larg: 11, tipo: "euro" },
    { tit: "Totale fattura", larg: 12, tipo: "euro" }, { tit: "Ritenuta", larg: 11, tipo: "euro" }, { tit: "Netto da pagare", larg: 12, tipo: "euro" }
  ];
  var T = { comp: 0, riv: 0, iva: 0, tot: 0, rit: 0, net: 0 };
  var righe = lista.map(function(x){
    var a = S.ana[x.anaId] || {}, c = calcola(x);
    T.comp += c.compenso; T.riv += c.rivalsa; T.iva += c.iva; T.tot += c.totale; T.rit += c.ritenuta; T.net += c.netto;
    return { c: [nomeIntero(a) || x.nome || "", a.partitaIva || "", x.oggetto || "", dataVera(x.dataAvvio), dataVera(x.dataConclusione), c.orario ? "orario" : "a corpo",
      c.orario && Number(x.tariffa) > 0 ? Number(x.tariffa) : "", c.orario && Number(x.monteOre) > 0 ? Number(x.monteOre) : "", c.compenso,
      x.regime === "ord" ? "ordinario" : "forfettario", c.rivalsa, c.iva, c.totale, c.ritenuta, c.netto] };
  });
  righe.push({ t: "totale", c: ["TOTALE (" + lista.length + (lista.length === 1 ? " incarico)" : " incarichi)"), "", "", "", "", "", "", "", R2(T.comp), "", R2(T.riv), R2(T.iva), R2(T.tot), R2(T.rit), R2(T.net)] });
  xa4Report({ file: nomeFile("Incarichi titolari P.IVA", "xlsx"), titolo: "Incarichi dei titolari di partita IVA — Spazio Ireos", soggetto: "Incarichi P.IVA", rif: "C.F./P.IVA 06314390961",
    fogli: [{ nome: "Incarichi", sottotitolo: "Dati al " + xa4Oggi() + " · in ordine di titolare e di avvio", orient: "landscape", colonne: colonne, righe: righe,
      note: ["Forfettario: niente IVA né ritenuta; su ogni fattura sopra 77,47 € si aggiunge il bollo da 2 € (non compreso qui). Ordinario: IVA 22% su compenso e rivalsa o contributo della cassa; ritenuta 20% su compenso e rivalsa INPS 4%, non sul contributo della cassa."] }] })
    .catch(function(e){ window.alert("⚠️ Excel non creato: " + (e && e.message ? e.message : "errore") + "."); });
}

/* ===== disegno ===== */
function aggiornaBarra(){
  var n = Object.keys(S.sporche).length + Object.keys(S.eliminati).length, b = document.getElementById("btnSalva");
  if (b){ b.disabled = !n || S.salvando; b.textContent = S.salvando ? "Salvo…" : (n ? "💾 Salva (" + n + ")" : "💾 Salva"); b.classList.toggle("acceso", !!n); }
}
function apriModale(h){ document.getElementById("modale-corpo").innerHTML = h; document.getElementById("modale").classList.add("on"); }
function chiudiModale(){ document.getElementById("modale").classList.remove("on"); }
function rigaPersona(a){
  var n = incDi(a.id).length, mod = incDi(a.id).some(function(x){ return S.sporche[x.id]; }) ? '<span class="pall" title="Modifiche non salvate">●</span>' : "";
  var att = avvisiAna(a).length ? '<span class="att-mini" title="Da controllare in Anagrafiche">⚠</span>' : "";
  return '<button class="voce' + (S.sel === a.id ? " sel" : "") + (a.archiviata ? " arch" : "") + '" data-id="' + esc(a.id) + '"><span class="v-nome">' + (esc(nomeIntero(a)) || "<i>(senza nome)</i>") + '</span>' +
    '<span class="v-sotto">' + esc(a.partitaIva ? "P.IVA " + a.partitaIva : "P.IVA mancante") + ' · ' + n + (n === 1 ? " incarico" : " incarichi") + att + mod + '</span></button>';
}
function sd(lbl, v){ return '<div class="sd">' + esc(lbl) + '<b>' + esc(v || "—") + '</b></div>'; }
function htmlScheda(a){
  if (!a) return '<div class="vuota">Scegli un titolare di partita IVA dall\'elenco.<br><br>L\'elenco mostra le persone che in <b>Anagrafiche</b> hanno la spunta «Titolare P.IVA». Per aggiungerne una, aprila in Anagrafiche, metti la spunta, scrivi la partita IVA e premi 💾 Salva lì.</div>';
  var h = '<div class="sch-testa"><span class="sch-nome">' + esc(nomeIntero(a)) + '</span>' + (a.archiviata ? '<span class="tag-arch">ARCHIVIATA</span>' : '') + '</div>';
  h += '<div class="nota-ana">Dati da <b>Anagrafiche</b> (grigi: si cambiano solo lì).</div>';
  h += '<div class="sch-dati">' + sd("Partita IVA", a.partitaIva) + sd("Ragione sociale", a.ragSoc) + sd("Codice fiscale", a.cf) + sd("PEC", a.pec) + sd("Email", a.email) +
    sd("Nascita", (a.dataNascita || "") + (a.luogoNascita ? " · " + a.luogoNascita : "")) + sd("Residenza", [a.indRes, a.capRes, a.luogoRes].filter(Boolean).join(" · ")) +
    sd("Domicilio", [a.indDom, a.capDom, a.luogoDom].filter(Boolean).join(" · ")) + '</div>';
  var w = avvisiAna(a); if (w.length) h += '<div class="avv avv-giallo"><b>Da controllare in Anagrafiche:</b> ' + w.map(esc).join(" · ") + '</div>';
  var lista = incDi(a.id);
  h += '<div class="inc-testa"><h2>Incarichi (' + lista.length + ')</h2><button class="btn btn-teal" id="btnNuovoInc">➕ Nuovo incarico</button></div>';
  if (!lista.length) h += '<div class="vuota">Nessun incarico. Premi <b>➕ Nuovo incarico</b>.</div>';
  lista.forEach(function(x){ h += htmlIncarico(x); });
  h += htmlAllegatiPersona(a);
  return h;
}
/* rev 12 (21/12/2026, Christian: «In collaboratori, quando inserisco un servizio, proponimi servizi già registrati per facilitarmi» → «fai lo stesso in
   dipendenti e partita iva» → «Oggetto e Struttura»): i valori già scritti negli ALTRI incarichi, senza doppioni (maiuscole e spazi ignorati), in ordine alfabetico. */
function suggInc(k, xid){
  var visti = {}, out = [];
  Object.keys(S.inc).forEach(function(id){ if (id === xid) return; var v = String((S.inc[id] || {})[k] || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    if (!v) return; var c = v.toUpperCase(); if (visti[c]) return; visti[c] = 1; out.push(v); });
  out.sort(function(a, b){ var A = a.toUpperCase(), B = b.toUpperCase(); return A < B ? -1 : (A > B ? 1 : 0); });
  return out;
}
function corto(t, n){ return t.length > n ? t.slice(0, n - 1) + "…" : t; }
function campoInc(x, f){
  var k = f[0], t = f[2], v = x[k];
  var lab = '<span>' + esc(f[1]) + '</span>';
  if (t === "area"){
    var rip = "";
    if (k === "oggetto"){ var so = suggInc("oggetto", x.id);   /* rev 12: tendina per riprendere un oggetto già scritto in un altro incarico */
      if (so.length) rip = '<select data-riprendi="oggetto" class="fld-riprendi" title="Copia qui l\'oggetto di un altro incarico"><option value="">📋 Riprendi un oggetto già scritto…</option>' +
        so.map(function(o){ return '<option value="' + esc(o) + '">' + esc(corto(o, 90)) + '</option>'; }).join("") + '</select>'; }
    return '<label class="fld fld-largo">' + lab + rip + '<textarea data-inc="' + k + '" rows="2">' + esc(v || "") + '</textarea></label>';
  }
  if (t === "scelta") return '<label class="fld">' + lab + '<select data-inc="' + k + '">' + SCELTE[k].map(function(o){ return '<option value="' + o[0] + '"' + (v === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select></label>';
  if (t === "lista"){
    var altro = !!(v && !inLista(k, v)) || !!S.altro[x.id + "|" + k], sel = altro ? ALTRO : (v || "");
    return '<label class="fld">' + lab + '<select data-lista="' + k + '"><option value=""' + (sel === "" ? " selected" : "") + '></option>' +
      LISTE[k].map(function(o){ return '<option value="' + esc(o) + '"' + (sel === o ? " selected" : "") + '>' + esc(o) + '</option>'; }).join("") +
      '<option value="' + ALTRO + '"' + (altro ? " selected" : "") + '>ALTRO…</option></select>' +
      (altro ? '<input data-inc="' + k + '" value="' + esc(v || "") + '" placeholder="scrivi qui" autocomplete="off" class="fld-altro">' : '') + '</label>';
  }
  if (t === "num") return '<label class="fld">' + lab + '<input data-inc="' + k + '" value="' + esc(typeof v === "number" ? numTxt(v) : (v || "")) + '" inputmode="decimal" autocomplete="off"></label>';
  if (t === "data") return '<label class="fld">' + lab + '<input data-inc="' + k + '" value="' + esc(v || "") + '" placeholder="gg/mm/aaaa" inputmode="numeric" autocomplete="off"></label>';
  if (k === "struttura"){ var ss = suggInc("struttura", x.id);   /* rev 12: suggerimenti con le strutture degli altri incarichi */
    return '<label class="fld">' + lab + '<input data-inc="' + k + '" value="' + esc(v || "") + '" autocomplete="off" list="tp-sugg-struttura" title="Scrivi o scegli una struttura già registrata">' +
      '<datalist id="tp-sugg-struttura">' + ss.map(function(o){ return '<option value="' + esc(o) + '"></option>'; }).join("") + '</datalist></label>'; }
  return '<label class="fld">' + lab + '<input data-inc="' + k + '" value="' + esc(v || "") + '" autocomplete="off"></label>';
}
function htmlCalcolo(x){
  var senzaMax = x.tipoComp !== "corpo" && !(Number(x.monteOre) > 0);   /* rev 5: massimale non determinato = importi per un'ora */
  var x1 = senzaMax ? JSON.parse(JSON.stringify(x)) : x; if (senzaMax) x1.monteOre = 1;
  var c = calcola(x1), ord = x.regime === "ord";
  var r = function(l, v, cl){ return '<tr' + (cl ? ' class="' + cl + '"' : '') + '><td>' + l + '</td><td class="n">' + eur(v) + '</td></tr>'; };
  var h = '<div class="calc" id="calc"><div class="calc-tit">Calcolato dall\'app (grigio)</div><table class="calc-tab">';
  h += r(senzaMax ? "Compenso per ogni ora resa (massimale di ore non determinato)" : c.orario ? "Compenso massimo (" + numTxt(Number(x.tariffa) || 0) + " €/ora × " + numTxt(Number(x.monteOre) || 0) + " ore)" : "Compenso massimo (a corpo)", c.compenso);
  if (x.rivalsa !== "no") h += r(esc(rivalsaTesto(x)), c.rivalsa);
  h += r("Imponibile", c.imponibile);
  h += r(ord ? "IVA 22%" : "IVA (non applicata: regime forfettario)", c.iva);
  h += r("Totale fattura", c.totale, "tot");
  h += r(ord ? "Ritenuta d'acconto 20% (su " + eur(c.baseRit) + ")" : "Ritenuta d'acconto (non applicata: regime forfettario)", c.ritenuta);
  h += r("Netto da pagare", c.netto, "tot");
  h += '</table><div class="calc-nota">' + (c.bollo ? "In più, su ogni fattura sopra 77,47 € il titolare aggiunge il bollo da 2 € (non compreso qui). " : "") +
    (ord && x.rivalsa === "cassa" ? "Il contributo della cassa professionale entra nell'IVA ma non nella ritenuta. " : "") +
    (senzaMax ? 'Il massimale di ore non è determinato: gli importi sono quelli di un\'ora resa.' : 'Gli importi sono quelli massimi dell\'incarico (tutte le ore del tetto).') + '</div></div>';
  return h;
}
function htmlIncarico(x){
  var c = calcola(x), aperto = S.aperto === x.id;
  var h = '<div class="inc' + (aperto ? " aperto" : "") + '" data-incid="' + esc(x.id) + '"><div class="inc-riga" data-apri="' + esc(x.id) + '">' +
    '<span class="inc-ogg">' + (aperto ? "▾ " : "▸ ") + (esc(x.oggetto) || "<i>(incarico senza oggetto)</i>") + (S.sporche[x.id] ? ' <span class="pall" title="Modifiche non salvate">●</span>' : '') + '</span>' +
    '<span class="inc-info">' + esc((x.dataAvvio || "?") + " → " + (x.dataConclusione || "?")) + ' · ' + (c.orario ? "orario" : "a corpo") + ' · ' + (x.regime === "ord" ? "ordinario" : "forfettario") + (allDiInc(x.id).length ? ' · 📎 ' + allDiInc(x.id).length : '') + '</span>' +
    '<span class="inc-imp">' + eur(c.compenso) + '</span></div>';
  if (!aperto) return h + '</div>';
  h += '<div class="inc-corpo">';
  var p = problemiInc(x), w = avvisiInc(x);
  h += '<div id="avvInc">' + (p.length ? '<div class="avv avv-rosso"><b>Non si può salvare finché:</b> ' + p.map(esc).join(" · ") + '</div>' : '') + (w.length ? '<div class="avv avv-giallo"><b>Da completare:</b> ' + w.map(esc).join(" · ") + '</div>' : '') + '</div>';
  var gruppi = [["L'incarico", ["oggetto", "qualifica", "ambito", "struttura", "luogo", "dataContratto", "dataAvvio", "dataConclusione"]],
    ["Il compenso", x.tipoComp === "corpo" ? ["tipoComp", "importoCorpo", "monteOre"] : ["tipoComp", "tariffa", "monteOre"]],
    ["Fisco", x.rivalsa === "cassa" ? ["regime", "rivalsa", "cassaNome", "cassaPct"] : ["regime", "rivalsa"]],
    ["Clausole del contratto", ["preavvisoGg", "penale", "sogliaInatt", "rimborso", "cadenza", "giornoLiq", "giornoFogli", "pausaDal", "pausaAl", "luogoFirma", "noteInt"]],
    ["Privacy (atto di nomina)", x.corsoGdpr === "no" ? ["accessoDati", "resp28", "corsoGdpr", "corsoGdprNote"] : ["accessoDati", "resp28", "corsoGdpr"]],
    ["Prima dell'invio", ["allegatoA", "statutoInviati", "docIdentita"]], ["Note", ["note"]]];
  gruppi.forEach(function(g){
    h += '<div class="grp"><div class="grp-tit">' + esc(g[0]) + '</div><div class="grp-campi">' + g[1].map(function(k){ for (var i = 0; i < F_INC.length; i++) if (F_INC[i][0] === k) return campoInc(x, F_INC[i]); return ""; }).join("") + '</div></div>';
  });
  h += htmlCalcolo(x);
  var m = modLeggi();
  h += '<div class="inc-azioni"><button class="btn btn-verde" data-genera="' + esc(x.id) + '">📄 Genera contratto</button>' +
    '<button class="btn btn-rosso" data-elimina="' + esc(x.id) + '">🗑 Elimina incarico</button>' +
    (S.sporche[x.id] ? '<button class="btn btn-annulla-main" data-annulla="' + esc(x.id) + '">↶ Annulla le modifiche</button>' : '') + '</div>';
  h += htmlAllegatiInc(x);
  h += '<div class="mod-box">' + (m ? 'Modello Word: «' + esc(m.nome) + '» (in questo browser).' : 'Nessun modello Word in questo browser: si carica col pulsante «📎 Modello Word».') + '</div>';
  return h + '</div></div>';
}
function render(){
  var app = document.getElementById("app");
  if (!fbOk){ app.innerHTML = '<div class="accesso"><div class="avv avv-rosso">Firebase non si è caricato: controlla la linea e ricarica la pagina.</div></div>'; return; }
  if (!S.utente){ app.innerHTML = htmlAccesso(); legaAccesso(); return; }
  if (S.utente.email !== ADMIN_MAIL){
    app.innerHTML = '<div class="accesso"><h1>Titolari di partita IVA</h1><div class="avv avv-rosso">Accesso non consentito: questa webapp è solo per l\'amministrazione.</div>' +
      '<p class="mod-txt">Questo browser è entrato con un altro account (' + esc(S.utente.email) + '), per esempio in Fogli ore in un\'altra scheda. Quella scheda resta aperta e funziona.</p>' +
      '<button class="btn" id="btnAltro">🔑 Entra come amministratore</button></div>';
    document.getElementById("btnAltro").onclick = function(){ S.utente = null; render(); };
    return;
  }
  var m = modLeggi(), pers = persone();
  var h = '<header class="testa"><div class="tit"><span class="logo">🧾</span><div><div class="t1">Titolari di partita IVA</div><div class="t2">Spazio Ireos · incarichi e contratti</div></div><span class="rev">' + esc(REV) + ' · ' + esc(REV_DATA) + '</span></div>' +
    '<div class="azioni">' +
    '<button class="btn" id="btnModello" title="' + esc(m ? "Modello in uso: " + m.nome + " (caricato il " + quando(m.quando) + "). Premi per sostituirlo." : "Carica il modello Word del contratto con i segnaposto {{…}}") + '">📎 Modello Word' + (m ? " ✓" : "") + '</button>' +
    '<button class="btn" id="btnSegn">❓ Segnaposto</button><button class="btn" id="btnExcel">📊 Excel</button><button class="btn" id="btnBackup">📥 Backup</button><button class="btn" id="btnRipr">📂 Ripristina backup</button>' +
    '<button class="btn" id="btnRileggi2">🔄 Rileggi</button><button class="btn" id="btnEsci">🚪 Esci</button>' +
    '<button class="btn btn-salva" id="btnSalva" disabled>💾 Salva</button></div></header>';   /* rev 8: in alto a destra, rosso vivo con scritta gialla */
  if (S.errore) h += '<div class="avv avv-rosso fascia">' + esc(S.errore) + ' <button class="btn btn-mini" id="btnRileggi">🔄 Rileggi</button></div>';
  if (!S.caricato && !S.errore) h += '<div class="fascia carica">Leggo l\'archivio…</div>';
  h += '<div class="corpo"><aside class="lista"><input class="cerca" id="cerca" placeholder="🔎 Cerca: cognome, nome, partita IVA" value="' + esc(S.cerca) + '">' +
    '<div class="filtri"><label class="chk" style="font-size:13px"><input type="checkbox" id="vediArch"' + (S.vediArch ? " checked" : "") + '> mostra anche gli archiviati</label></div>' +
    '<div class="voci" id="voci">' + pers.map(rigaPersona).join("") + (S.caricato && !pers.length ? '<div class="vuota">Nessun titolare di partita IVA. In Anagrafiche metti la spunta «Titolare P.IVA» sulla persona e salva.</div>' : '') + '</div></aside>' +
    '<main class="scheda" id="scheda">' + htmlScheda(S.ana[S.sel]) + '</main></div>';
  h += '<div class="legenda">Le caselle gialle con il bordo ambra si scrivono qui; le grigie le calcola l\'app o arrivano da Anagrafiche. Le modifiche arrivano nell\'archivio solo col 💾 Salva.</div>';
  app.innerHTML = h; legaApp(); aggiornaBarra();
}
function htmlAccesso(){
  return '<div class="accesso"><h1>🧾 Titolari di partita IVA</h1><p class="mod-txt">Incarichi e contratti dei titolari di partita IVA. Accesso riservato all\'amministrazione.</p>' +
    '<label class="fld"><span>Email</span><input id="lgMail" type="email" autocomplete="username"></label><label class="fld"><span>Password</span><input id="lgPwd" type="password" autocomplete="current-password"></label>' +
    '<button class="btn btn-salva acceso" id="lgOk">Entra</button><div id="lgErr" class="lg-err"></div><span class="rev">' + esc(REV) + ' · ' + esc(REV_DATA) + '</span></div>';
}
function legaAccesso(){
  var ok = function(){
    var m = document.getElementById("lgMail").value.trim(), p = document.getElementById("lgPwd").value;
    auth.signInWithEmailAndPassword(m, p).catch(function(e){
      var c = (e && e.code) || ""; var t = /invalid-email/.test(c) ? "L'indirizzo email non è scritto bene." : /user-not-found|wrong-password|invalid-credential|invalid-login/.test(c) ? "Email o password sbagliate." : /network/.test(c) ? "Non c'è collegamento: riprova quando torna la linea." : "Accesso non riuscito.";
      document.getElementById("lgErr").textContent = t;
    });
  };
  document.getElementById("lgOk").onclick = ok;
  document.getElementById("lgPwd").onkeydown = function(e){ if (e.key === "Enter") ok(); };
}
function elencoSegnaposto(){
  var esempio = mappaSegn({ anaId: "", tipoComp: "ora", regime: "forf", rivalsa: "no" });
  apriModale('<div class="mod-tit">Segnaposto del modello Word</div><p class="mod-txt">Scrivi nel tuo modello Word i nomi fra doppie graffe, per esempio <b>{{COGNOME}}</b> o <b>{{PARTITA_IVA}}</b>. Valgono anche scritti a parole ({{PARTITA IVA}}, {{Data di avvio}}). Gli importi escono come «1.234,56»: scrivi «€» nel modello.</p>' +
    '<div class="mod-scroll"><table class="tab-piano"><tr><th>Segnaposto</th></tr>' + Object.keys(esempio).map(function(k){ return '<tr><td>{{' + esc(k) + '}}</td></tr>'; }).join("") + '</table></div>' +
    '<div class="mod-azioni"><button class="btn" id="btnChiudiMod">↩️ Chiudi</button></div>');
  document.getElementById("btnChiudiMod").onclick = chiudiModale;
}
function legaApp(){
  var on = function(id, f){ var el = document.getElementById(id); if (el) el.onclick = f; };
  on("btnSalva", salva); on("btnExcel", excel); on("btnBackup", backup); on("btnRileggi", carica); on("btnSegn", elencoSegnaposto);
  on("btnRileggi2", function(){ if ((Object.keys(S.sporche).length || Object.keys(S.eliminati).length) && !window.confirm("⚠️ Ci sono modifiche NON salvate: rileggendo si perdono. Rileggo lo stesso?")) return; carica(); });
  on("btnModello", function(){ caricaModello(null); }); on("btnRipr", function(){ scegliFile(ripristina); }); on("btnNuovoInc", nuovoIncarico);
  on("btnEsci", function(){ if ((Object.keys(S.sporche).length || Object.keys(S.eliminati).length) && !window.confirm("⚠️ Ci sono modifiche NON salvate: uscendo si perdono. Esco lo stesso?")) return; S.sporche = {}; S.eliminati = {}; auth.signOut(); });
  var cerca = document.getElementById("cerca");
  if (cerca) cerca.oninput = function(){ S.cerca = cerca.value; document.getElementById("voci").innerHTML = persone().map(rigaPersona).join("") || '<div class="vuota">Nessuna persona.</div>'; };
  var va = document.getElementById("vediArch"); if (va) va.onchange = function(){ S.vediArch = va.checked; render(); };
  var voci = document.getElementById("voci");
  if (voci) voci.onclick = function(e){ var b = e.target.closest(".voce"); if (!b) return; S.sel = b.getAttribute("data-id"); S.aperto = null; render(); };
  var sch = document.getElementById("scheda");
  if (sch){
    sch.onclick = function(e){
      var t = e.target, ap = t.closest("[data-apri]");
      if (t.getAttribute("data-genera")){ generaContratto(t.getAttribute("data-genera")); return; }
      if (t.getAttribute("data-elimina")){ eliminaInc(t.getAttribute("data-elimina")); return; }
      if (t.getAttribute("data-annulla")){ annullaInc(t.getAttribute("data-annulla")); return; }
      if (t.getAttribute("data-allega") !== null){ allega(t.getAttribute("data-allega"), t.getAttribute("data-allinc")); return; }
      if (t.getAttribute("data-allapri")){ apriAllegato(t.getAttribute("data-allapri"), false); return; }
      if (t.getAttribute("data-allscarica")){ apriAllegato(t.getAttribute("data-allscarica"), true); return; }
      if (t.getAttribute("data-alldati")){ var md = S.all[t.getAttribute("data-alldati")]; if (md) moduloAllegato({ nuovo: false, anaId: md.anaId, meta: md }); return; }
      if (t.getAttribute("data-allelimina")){ eliminaAllegato(t.getAttribute("data-allelimina")); return; }
      if (ap){ var id = ap.getAttribute("data-apri"); S.aperto = S.aperto === id ? null : id; render(); }
    };
    sch.oninput = function(e){
      var k = e.target.getAttribute("data-inc"); if (!k) return;
      if (tipoInc(k) === "num"){ var v = e.target.value, pulito = v.replace(/-/g, ""); if (pulito !== v) e.target.value = pulito; }   /* il meno non entra */
      cambiaInc(k, e.target.value); aggiornaCalcolo();
    };
    sch.onchange = function(e){
      if (e.target.getAttribute("data-riprendi") === "oggetto" && S.aperto){ var xo = S.inc[S.aperto], nv = e.target.value;   /* rev 12 */
        if (!nv || !xo){ e.target.value = ""; return; }
        var gia = String(xo.oggetto || "").replace(/^\s+|\s+$/g, "");
        if (gia && gia !== nv && !confirm("Sostituire l'oggetto scritto adesso con quello scelto?\n\nAdesso: " + corto(gia, 200) + "\n\nScelto: " + corto(nv, 200))){ e.target.value = ""; return; }
        cambiaInc("oggetto", nv); render(); var ta = document.querySelector('[data-inc="oggetto"]'); if (ta) ta.focus(); return; }
      var kl = e.target.getAttribute("data-lista");
      if (kl && S.aperto){ var chiave = S.aperto + "|" + kl, val = e.target.value;
        if (val === ALTRO){ S.altro[chiave] = true; var xa = S.inc[S.aperto]; if (xa && inLista(kl, xa[kl] || "")) cambiaInc(kl, ""); }
        else { delete S.altro[chiave]; cambiaInc(kl, val); }
        render(); var ia = document.querySelector('[data-inc="' + kl + '"]'); if (ia) ia.focus(); return; }
      var k = e.target.getAttribute("data-inc"); if (!k) return;
      cambiaInc(k, e.target.value);
      if (tipoInc(k) === "scelta"){ render(); return; }
      var x = S.inc[S.aperto]; if (x && tipoInc(k) === "num" && typeof x[k] === "number") e.target.value = numTxt(x[k]);
      aggiornaCalcolo();
    };
  }
}
function aggiornaCalcolo(){
  var x = S.inc[S.aperto]; if (!x) return;
  var c = document.getElementById("calc"); if (c){ var t = document.createElement("div"); t.innerHTML = htmlCalcolo(x); c.replaceWith(t.firstChild); }
  var av = document.getElementById("avvInc"); if (av){ var p = problemiInc(x), w = avvisiInc(x);
    av.innerHTML = (p.length ? '<div class="avv avv-rosso"><b>Non si può salvare finché:</b> ' + p.map(esc).join(" · ") + '</div>' : '') + (w.length ? '<div class="avv avv-giallo"><b>Da completare:</b> ' + w.map(esc).join(" · ") + '</div>' : ''); }
  var imp = document.querySelector('.inc.aperto .inc-imp'); if (imp) imp.textContent = eur(calcola(x).compenso);
}
document.addEventListener("keydown", function(e){ if (e.key === "Escape") chiudiModale(); });
window.addEventListener("beforeunload", function(e){ if (Object.keys(S.sporche).length || Object.keys(S.eliminati).length){ e.preventDefault(); e.returnValue = ""; return ""; } });

if (fbOk){
  auth.onAuthStateChanged(function(u){
    S.utente = u ? { uid: u.uid, email: u.email } : null;
    S.ana = {}; S.inc = {}; S.orig = {}; S.sporche = {}; S.eliminati = {}; S.sel = null; S.aperto = null; S.caricato = false; S.all = {}; S.allErr = ""; S.allOcc = false;
    render();
    if (u && u.email === ADMIN_MAIL) carica();
  });
} else render();
/* rev 11 (Christian, 18-19/12/2026, come Collaboratori rev 39, USOINT ver188, Dipendenti ver244, Fogli ore rev 47): colori dei pulsanti uguali
   in tutte le app. Excel = verde RAL 6037, Word e contratti = blu RAL 5005, cancellare = rosso #960018, «Annulla» = morello con scritta gialla,
   tutti gli altri = tortora chiaro con scritta morello in grassetto (e un'icona accanto al nome). Restano come sono: Salva rosso (anche «Entra»),
   gli «Annulla» gia' morello, l'elenco delle persone. Il colore si mette con l'attributo data-col sui soli <button>; data-col-tieni lo lascia com'e'. */
(function(){
var st=document.createElement('style');st.textContent=
'button[data-col=xls]:not(:disabled){background:#008B29!important;color:#fff!important;box-shadow:inset 0 0 0 2px #00611d!important;border-color:#00611d!important;font-weight:700!important}'+
'button[data-col=doc]:not(:disabled){background:#154889!important;color:#fff!important;box-shadow:inset 0 0 0 2px #0e3460!important;border-color:#0e3460!important;font-weight:700!important}'+
'button[data-col=del]:not(:disabled){background:#960018!important;color:#fff!important;box-shadow:inset 0 0 0 2px #5e000f!important;border-color:#5e000f!important;font-weight:700!important}'+
'button[data-col=ann]:not(:disabled){background:#5b2a6b!important;color:#ffe600!important;box-shadow:inset 0 0 0 2px #3b1846!important;border-color:#3b1846!important;font-weight:800!important}'+
'button[data-col=alt]:not(:disabled){background:#d8cdb0!important;color:#5b2a6b!important;box-shadow:inset 0 0 0 2px #a08f65!important;border-color:#a08f65!important;font-weight:700!important}'+
'button[data-col=xls]:disabled,button[data-col=doc]:disabled,button[data-col=del]:disabled,button[data-col=alt]:disabled,button[data-col=ann]:disabled{background:#e5e7eb!important;color:#9ca3af!important;border-color:#cbd5e1!important;box-shadow:none!important}';
document.head.appendChild(st);
function colTipo(b){
 var t=(b.innerText||b.textContent||'').replace(/\s+/g,' ').replace(/^\s+|\s+$/g,''),ti=b.title||'',bg=getComputedStyle(b).backgroundColor.replace(/\s/g,'');
 if(b.hasAttribute('data-col-tieni'))return 'keep';
 if(/btn-salva|btn-annulla-main|\bvoce\b/.test(b.className))return 'keep';               /* Salva rosso (anche «Entra»), Annulla morello, elenco delle persone */
 if(bg==='rgb(225,6,0)'||bg==='rgb(91,42,107)')return 'keep';
 if(/Annulla/.test(t))return 'ann';                                                       /* «Annulla, se presente, sia sempre morello» */
 if(!t)return 'keep';
 if(/Excel|xlsx/i.test(t))return 'xls';
 if(/Word|docx|Genera contratto/i.test(t))return 'doc';
 if(/Elimina|\ud83d\uddd1|Svuota|^Togli|Cancella|Rimuovi/.test(t))return 'del';
 return 'alt';
}
var att=false;
function colGiro(){att=false;var bs=document.querySelectorAll('button');for(var i=0;i<bs.length;i++){var b=bs[i],t=b.textContent+'|'+b.title+'|'+b.className;if(b.getAttribute('data-colt')===t&&b.hasAttribute('data-col'))continue;b.setAttribute('data-colt',t);b.setAttribute('data-col',colTipo(b));}}
function avvia(){colGiro();new MutationObserver(function(){if(!att){att=true;requestAnimationFrame(colGiro)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});}
if(document.body)avvia();else document.addEventListener('DOMContentLoaded',avvia);
})();
