# Istruzioni per Claude — app "Titolari di partita IVA"

Incarichi e contratti dei **titolari di partita IVA** di Spazio Ireos (richiesta di Christian del 14/12/2026: «ho bisogno che si crei anche la
sezione Titolari di partita iva con webapp che consenta di fare un contratto»; scelte: «Webapp nuova», «Da Anagrafiche», «Tuo modello Word»,
«Compenso orario o a corpo, Regime fiscale, Rivalsa/cassa»; poi «Nu\* per costruire … con queste regole fiscali»).

- **Unico file pubblicato**: `index.html`, **JavaScript vanilla (ES5)**. Si rifà con `bash build.sh` da `testa.html` (stile e struttura) +
  `corpo.js` (logica). **Non modificare `index.html` a mano.** `build.sh` mette la configurazione Firebase, controlla la sintassi
  (`node --check`) e copia la pagina nel banco comune (`/tpiva/`).
- **Numero di revisione**: costanti `REV` e `REV_DATA` in `corpo.js`. **Attuale: rev 15 · 27dic26 — portata su `main` il 27/12/2026 («Tutto nu\*»)** (libreria comune v3; prima su `main` la rev 14). Prima: **rev 14 · 25dic26 — portata su `main` il 25/12/2026 insieme ad Anagrafiche rev 17, alla pagina integrata rev 22 e alla libreria comune v2 («Nu\*»)** (registro delle modifiche, Fase 2; prima su `main` la rev 13). Prima: **rev 13 · 23dic26 — portata su `main` il 23/12/2026 insieme a Collaboratori rev 42 e alla pagina integrata rev 20 («Main»)** (prima su `main` la rev 12).
  🛡️ **rev 15 (27/12/2026; Christian: «Nu\*» e poi «Tutto nu\*» al passaggio delle app alla libreria comune v3, ultima dopo Dipendenti, Fogli ore, USOINT, Collaboratori e Anagrafiche; su `main` dal 27/12/2026)**: unica modifica, in `testa.html` si carica la **libreria comune v3** (`…/comune/v3/gestionale.js`) al posto della v2: la riprova delle righe del registro rimaste in attesa nel browser non le manda più due volte (collaudo del 27/12, B14-C7: con la v2 due riprova insieme scrivevano 4 righe invece di 2). Le righe in attesa lasciate dalla rev 14 (v2, senza segno «k») si mandano una volta sola. `regScrivi`, `regRiga`, pagina, dati, calcoli invariati; targhetta «rev 15 · 27dic26»; nessuna dicitura nuova. **Provato**: `collaudo/tp-rev15.cjs` **13/0** (banco comune 8340, confronto con la rev 14 in `comune/.banco/tpiva14`: là 4 righe; tre cicli con 2 righe; salvataggio con una riga e rev 15; registro rifiutato → in attesa → una riga sola anche con una riprova in più; riga della v2; senza libreria; pagina, pulsanti, colori e larghezza identici a 1280 e 390px; 0 errori). Batteria a zero falliti: `tp-rev1` 32 · `rev2` 38 · `rev3` 23 · `rev4` 14 · `rev5` 12 · `rev6` 7 · `rev7` 5 · `rev8` 17 · `rev9` 9 · `rev10` 24 · `rev11` 19 · `rev12` 18 · `rev13` 14 · `rev14` 20 · `vfa-calcola` 6 (0 differenze); Anagrafiche `fa-rev15` 17/0, pagina integrata `int-rev23` 13/0. ⚠️ Attese aggiornate, non aggirate: `tp-rev14` G01 (libreria v2 o più nuova, data letta dal file) e G02 (targhetta tolta anche per la rev 15). ⚠️ Non verificato con Firebase vero.
  📜 **rev 14 (25/12/2026, Fase 2, P1; Christian: «Si. Si. Browser. Per intero. Si» alla proposta)**: **registro delle modifiche** con la **libreria comune v2**
  (`GSI.registro`; prima v1). Dopo ogni 💾 riuscito, nella collection `registro` (solo aggiunta, ora del server; `regScrivi`, `regRiga`, `regEliminato`, `regDati`,
  `REG_ETICH`): una riga per incarico «nuovo incarico» (solo i campi scritti), «modifica incarico» (i campi cambiati, prima → dopo, per intero; le scelte in parole:
  «forfettario → ordinario»), «incarico eliminato» (tutti i valori che aveva, per poterlo ricostruire); oggetto: persona e incarico (oggetto e date). Documenti firmati
  (`regAllegato`): «documento firmato allegato» (nome del file, tipo, incarico, dimensione, impronta SHA-256, note; il file non va nel registro), «dati del documento
  cambiati», «documento firmato eliminato». Ripristino da backup: riga «ripristino da backup». Il registro si scrive DOPO e non blocca: se non si scrive, la riga resta in
  attesa nel browser (`spazioireos_registro_attesa`), avviso arancione, parte al salvataggio dopo. Senza libreria salva come prima. Pagina, pulsanti e dati invariati.
  Regole `regole-25dic26.rules` ✅ pubblicate da Christian in console il 26/12/2026 («pubblicate»; testo non riletto da Claude). ⚠️ Diciture nuove, scritte da Claude: l'avviso e i nomi delle azioni. **Provato**:
  `collaudo/tp-rev14.cjs` **20/0** (confronto con la rev 13 in `/tpiva13/`). Batteria a zero falliti: `tp-rev7` 5 · `rev8` 17 · `rev9` 9 · `rev10` 24 · `rev11` 19 · `rev12` 18 ·
  `rev13` 14 (attese aggiornate, non aggirate: data della targhetta letta dal file, libreria v1 o più nuova). ⚠️ Non verificato con Firebase vero. Prima: **rev 12 · 21dic26 — portata su `main` il 21/12/2026 («in linea, cioè su main … Titolari P.IVA rev 12»)** (prima su `main` la rev 11). Prima: **rev 11 · 19dic26 — approvata da Christian e portata su `main` il 19/12/2026 («Nu\*» dopo l'anteprima)** (prima su `main` la rev 10). Prima: **rev 10 · 17dic26 — approvata da Christian e portata su `main` il 17/12/2026 («metti su main cio' che hai fatto»)** (su `main` la rev 9). Prima: **rev 9 · 16dic26 — approvata da Christian e portata su `main` il 16/12/2026 («Tutto su main»)** (su `main` la rev 7; comprende la rev 8). Prima: rev 8 · 16dic26 (sul ramo). Prima: **rev 7 · 16dic26 — approvata da Christian e portata su `main` il 16/12/2026 («porta rev7 su main»; comprende la rev 6)** (prima su `main` la rev 5). Prima: **rev 6 · 16dic26** (sul ramo). Prima: **rev 5 · 14dic26 — su `main` dal 14/12/2026** («Porta Titolari P.IVA rev 5 su main»; comprende la rev 4; prima su `main` la rev 3). Prima: **rev 4 · 14dic26** (sul ramo). Prima: **rev 3 · 14dic26 — su `main` dal 14/12/2026** («Porta Titolari P.IVA rev 3 su main»; comprende la rev 2; prima su `main` la rev 1). Le regole `regole-14dic26b.rules` (documenti firmati) sono ✅ **PUBBLICATE da Christian in console il 14/12/2026** (sua conferma in chat: «Fatto»; testo in console non riletto da Claude). Prima: **rev 1 · 14dic26 — su `main` dal 14/12/2026** («Passa su main»; il
- 🧩 **rev 13 (23/12/2026, Fase 1 del progetto di evoluzione; Christian: «Porta e poi vai avanti»)**: usa la **libreria comune v1** come Anagrafiche rev 14
  (`<script>` di `https://spazioireos.github.io/rendicontazione-usoint/comune/v1/gestionale.js` in `testa.html` dopo JSZip; vedi `comune/LEGGIMI.md` nel repo USOINT).
  In `corpo.js`: `GSI.errori.avvia("Titolari P.IVA", REV)` subito dopo `REV_DATA`; in `erroreTesto` una riga «database» (codice e messaggio del database) e, nel 💾
  scaduto, una riga «salvataggio». Il registro sta nel browser (`spazioireos_errori`, ultimi 50, senza dati delle persone) e si legge con «🩺» della pagina integrata
  (rev 19). Sempre con `if (window.GSI …)`: **se la libreria non si carica l'app funziona come prima**. Pagina, pulsanti, colori, funzioni e contratto invariati; nessuna
  dicitura nuova. **Provato**: `collaudo/tp-rev13.cjs` **14/0** (confronto con la rev 12 in `/tpiva12/`: testo della pagina e pulsanti identici; registro vuoto in uso
  normale; errore provocato e salvataggio caduto registrati, poi il 💾 salva; niente nomi, mail o partite IVA nel registro; senza libreria si apre e salva; 390px).
  Batteria a zero falliti: `tp-rev1` 32 · `rev2` 38 · `rev3` 23 · `rev4` 14 · `rev5` 12 · `rev6` 7 · `rev7` 5 · `rev8` 17 · `rev9` 9 · `rev10` 24 · `rev11` 19 · `rev12` 18
  (R01 accetta la rev 12 o successive: attesa aggiornata, non aggirata). ⚠️ Non verificato con Firebase vero.
- 💡 **rev 12 (21/12/2026, Christian: «In collaboratori, quando inserisco un servizio, proponimi servizi già registrati per facilitarmi. Inoltre il pulsante SALVA
  va ovunque in alto a destra» → «fai lo stesso in dipendenti e partita iva» → alla domanda su dove: «Oggetto e Struttura»)**: nell'incarico aperto (1) la casella
  **«Struttura (nome istituto / centro)»** propone mentre si scrive le strutture degli **altri** incarichi (`<datalist id="tp-sugg-struttura">`, funzione
  `suggInc(k, xid)`: senza doppioni, maiuscole e spazi ignorati, in ordine alfabetico); (2) sopra **«Oggetto dell'incarico»** (casella lunga, dove i suggerimenti
  normali non funzionano) la tendina **«📋 Riprendi un oggetto già scritto…»** (`data-riprendi="oggetto"`, classe `fld-riprendi`, bianca col bordo grigio perché non
  è un dato; voci accorciate a 90 caratteri con `corto`, valore intero) che copia l'oggetto scelto: con l'oggetto vuoto subito, altrimenti chiede «Sostituire
  l'oggetto scritto adesso con quello scelto?» (Annulla = resta com'era). La tendina compare solo se c'è almeno un altro incarico con l'oggetto scritto. Si salva
  col 💾 come prima; gli altri incarichi non si toccano. **Salva**: già in alto a destra (rev 8/10; misurato: 12px dal bordo destro, 7px dall'alto). ⚠️ Diciture
  nuove, scritte da Claude: «📋 Riprendi un oggetto già scritto…», «Copia qui l'oggetto di un altro incarico», «Scrivi o scegli una struttura già registrata», la
  domanda della sostituzione. **Provato**: `collaudo/tp-rev12.cjs` **18/0** (confronto con la rev 11 in `/tpiva11/`: là né suggerimenti né tendina; stessi pulsanti,
  stessa larghezza, database toccato solo col 💾, 390px, 0 errori).
- ✅ **Decisione di Christian del 17/12/2026 («va bene, tieni tutte e tre le scelte»)**: anche «↶ Annulla le modifiche» dell'incarico resta morello con scritta gialla (rev 10).
  repository **`spazioireos/titolari-p.iva`**, col punto, l'ha creato Christian il 14/12/2026). Indirizzo: https://spazioireos.github.io/titolari-p.iva/ Pages
  attivo da `main` (verificato il 14/12/2026: la pagina risponde). Il pulsante della pagina integrata (rev 13) punta qui.
- **Dati**: Firebase progetto `spazio-ireos-foglio-ore` (lo stesso di Fogli ore, Dipendenti e Anagrafiche).
  - **Persone**: lette in **sola lettura** dalla collection `anagrafiche` (schede con la spunta «Titolare P.IVA», `piva:true`, dalla rev 10 di
    Anagrafiche; campi `partitaIva`, `ragSoc`, `pec` più i 13 campi). A video sono **grigie**: si cambiano solo in Anagrafiche.
  - **Incarichi**: collection **`incarichiPiva`**, un documento per incarico (doc-id interno `I…`): `anaId`, `nome`, `oggetto`, `qualifica`,
    `ambito`, `struttura`, `luogo`, `dataContratto`, `dataAvvio`, `dataConclusione` (gg/mm/aaaa), `tipoComp` (`ora` | `corpo`), `tariffa`,
    `monteOre`, `importoCorpo`, `regime` (`forf` | `ord`), `rivalsa` (`no` | `inps` | `cassa`), `cassaNome`, `cassaPct`, `note`, `creato`, `modificato`.
  - **Regole**: `regole-firestore/regole-14dic26.rules` nel repository di **Fogli ore** = quelle pubblicate il 03/12 + `incarichiPiva` solo per
    l'amministratore `spazioireos@gmail.com`. ✅ **PUBBLICATE da Christian in console il 14/12/2026** (sua conferma in chat: «Pubblicate»; testo in console non riletto da Claude).
  - **Modello Word**: nel browser (`localStorage` «spazioireos_piva_modello»), dentro il backup JSON. Nel repository **nessun modello e nessun dato vero**.
- 📎 **rev 2 (14/12/2026, Christian: «prepara il posto per allegare contratto per titolari di partita iva da agganciare alla loro anagrafica secondo la
  modalità che ritieni più idonea»)**: **documenti firmati allegati**. Scelta di Claude, dichiarata: nello **stesso archivio Firestore**, collection
  **`allegatiPiva`** (scheda: `id` `A…`, `anaId` = scheda di Anagrafiche, `nome`, `incaricoId` facoltativo, `incaricoDesc`, `tipo` `contratto` | `modifica` |
  `altro`, `note` ≤ 200, `nomeFile`, `mime`, `byte`, `sha256`, `caricato`, `da`, `parti`, `modificato`) e il file in pezzi da 700.000 caratteri base64 nella
  sotto-collection **`allegatiPiva/{id}/parti/{0000…}`** (`i`, `b64`), perché un documento Firestore non supera 1 MB. PDF (anche .p7m), .doc/.docx/.odt,
  .jpg/.png, **fino a 10 MB**. Nella scheda della persona il riquadro «📎 Documenti firmati (N)» con «📎 Allega contratto firmato»; in ogni incarico aperto
  «📎 Documenti firmati di questo incarico» con «📎 Allega contratto firmato a questo incarico» (solo se l'incarico è già salvato) e «📎 N» nella sua riga.
  Righe grigie (dati dell'archivio) con «👁 Apri» (PDF e foto), «⬇ Scarica», «✎ Dati» (tipo, incarico, note), «🗑» con conferma. ⚠️ **Caricare, cambiare
  i dati e cancellare scrivono SUBITO** (non passano dal 💾: un file non si tiene in sospeso nel browser; lo dicono il riquadro e il modulo). Prima i
  pezzi, poi la scheda: se qualcosa non arriva si tolgono i pezzi già scritti. All'apertura si controllano pezzi, dimensione e SHA-256. Eliminando un
  incarico i suoi documenti **restano** nella scheda della persona («incarico eliminato»). Se i documenti non si leggono (regole non pubblicate, linea)
  il resto funziona e c'è un avviso rosso. **Backup**: chiede se mettere dentro anche i documenti (campo facoltativo `allegati`, schema ancora 1);
  **ripristino**: li controlla (dimensione) e rimette solo quelli che mancano. ⚠️ **Regole**: `regole-firestore/regole-14dic26b.rules` nel repository di
  Fogli ore = le 14dic26 + `allegatiPiva` e `allegatiPiva/{id}/parti` solo per l'amministrazione: ✅ **PUBBLICATE da Christian in console il 14/12/2026** (sua conferma in chat: «Fatto»; testo in console non riletto da Claude). Prove emulatore: `test-anagrafiche.mjs` **30/0** (10 nuove D01…D10), `test-regole.mjs` **60/60**. ⚠️ Diciture nuove, scritte da
  Claude: riquadri, pulsanti, modulo, avvisi e domande. ⚠️ Limiti: spazio Firestore (1 GB gratuito); un documento caricato a linea caduta può lasciare
  pezzi senza scheda se cade anche la pulizia (non si vedono). **Provato**: `collaudo/tp-rev2.cjs` **37/0**, `tp-rev1.cjs` **32/0**.
- 📝 **rev 3 (14/12/2026, Christian: mappa dei campi «contratto_piva_mappa_campi.json» + suo Word «Contratto titolari p. iva dal 2026 … campi evidenziati»,
  poi «nu\*» alla proposta: modello solo nel browser e nel backup, volume di ore a testo)**: campi della lettera d'incarico in ogni incarico (`F_INC`),
  con i valori di partenza della lettera d'esempio (`DEF_INC`, `conDefault`: un incarico salvato prima li prende alla lettura senza accendere il 💾, e
  `pulisci` li scrive al primo 💾): `modalita` (nel gruppo «L'incarico»); gruppo «Clausole del contratto»: `preavvisoGg` 15, `penale` 100, `sogliaInatt` 30,
  `rimborso` `no`|`si`, `cadenza` `mensile`|`a prestazione`|`altro`, `giornoLiq` 8, `giornoFogli` 5, `volumeOre` (testo) «da Allegato A (scheda
  prestazioni)», `pausaDal`, `pausaAl`, `luogoFirma` «Milano», `noteInt`; gruppo «Privacy (atto di nomina)»: `accessoDati` `comuni`|`tutti`, `resp28`,
  `corsoGdpr` (`si` di serie; con `no` compare `corsoGdprNote`); gruppo «Prima dell'invio»: `allegatoA`, `statutoInviati`, `docIdentita` (`no` di serie).
  La «Data del contratto» è la data di firma. Controlli: bloccano giorni fuori da 1-31, giorni non interi, pausa al rovescio o con date impossibili; avvisi
  gialli: firma dopo la decorrenza, data del contratto mancante, una sola data della pausa, corso GDPR «no» senza motivazione, «prima dell'invio manca: …».
  Segnaposto nuovi in `mappaSegn`: `NOME_COGNOME` (NOME COGNOME maiuscolo), `NOME_COGNOME_TITOLO` («Anna Maria D'Amico»), `NATO_A` (nata/nato dal sesso
  di Anagrafiche), `SIG` (Sig.ra/Sig.), `RESIDENZA` e `RESIDENZA_MAIUSCOLO` («comune – indirizzo»), date per esteso `DATA_NASCITA_ESTESA`,
  `DATA_CONTRATTO_ESTESA`, `DATA_AVVIO_ESTESA`, `DATA_CONCLUSIONE_ESTESA` («12 ottobre 2026», «1° febbraio»), `DATA_CONCLUSIONE_CON_ARTICOLO» («al …» /
  «all'8 …», «all'11 …»), `MODALITA`, `PREAVVISO_GIORNI`, `PENALE_PREAVVISO`, `SOGLIA_INATTIVITA`, `RIMBORSO_SPESE`, `FRASE_RIMBORSO` (di serie la frase
  del Word; con «previsto» una frase scritta da Claude), `CADENZA_FATTURAZIONE`, `GIORNO_LIQUIDAZIONE`, `GIORNO_LIQUIDAZIONE_ESTESO` («l'8°», «il 5°»),
  `GIORNO_FOGLI_ORE`, `VOLUME_ORE`, `PAUSA_INIZIO`, `PAUSA_FINE` (⚠️ non «PAUSA_DAL»: «DAL» è una parola di collegamento e `canonSegn` la toglie),
  `NOTE_INTEGRATIVE`, `LUOGO_FIRMA`, `ACCESSO_TUTTI` / `ACCESSO_COMUNI` («X» o spazio dentro «[ ]», esclusi dall'avviso dei dati vuoti, `SEGN_SPAZIO_OK`),
  `RESPONSABILE_ART28`, `CORSO_GDPR`, `CORSO_GDPR_NOTE` (la motivazione o la riga «______»), `RITENUTA_APPLICABILE`, costanti `COOP_*` (dati della
  cooperativa). **Il modello Word**: Claude ha preso il Word di Christian e ha messo i segnaposto al posto dei testi evidenziati (e di «nata»,
  «Sig.ra», «Milano» delle firme, «15», «mensile», la modalità e la frase del rimborso), lasciando giallo e impaginazione; dentro non restano dati della
  persona d'esempio. Il file sta **solo** nella cartella privata del Drive e nel browser di Christian (non nel repository: è il suo contratto). Si carica
  con «📎 Modello Word». ⚠️ Il contratto generato tiene l'evidenziazione gialla del modello. ⚠️ Diciture nuove, scritte da Claude: etichette dei campi,
  gruppi, avvisi, la frase del rimborso «previsto». **Provato**: `collaudo/tp-rev3.cjs` **23/0** con un modello inventato e **25/0** col modello vero
  (passato da riga di comando, dallo scratchpad: contratto generato senza segnaposto rimasti e aperto con LibreOffice, 5 pagine); `tp-rev2` 37/0, `tp-rev1` 32/0.
- ✍️ **rev 4 (14/12/2026, Christian, dopo la prova del contratto: «Risolviamo con nato/a in casi di questo tipo. Inoltre usiamo sempre il Professionista al maschile, e decliniamo quindi al maschile»; e i tre difetti segnalati, fatti col valore proposto)**: (1) senza il sesso in Anagrafiche `NATO_A` = «nato/a» e `SIG` = «Sig./Sig.ra» (maschile per primo; con il sesso resta «nata»/«nato», «Sig.ra»/«Sig.»). Il testo del modello parla già sempre del Professionista al maschile («il Professionista … tenuto», verificato riga per riga): niente da cambiare. (2) `FRASE_COMPENSO`: a ore «parametrato a € 23,50 per ora di prestazione resa», a corpo «complessivo a corpo di € 1.500,00» (`fraseCompenso`); vuota se manca l'importo, così l'app chiede prima di scaricare. (3) `FRASE_PAUSA`: con le due date la frase del Word, senza date «Non sono previste pause delle attività del servizio.», con una data sola vuota (domanda) (`frasePausa`). (4) date con l'articolo: `DATA_NASCITA_CON_ARTICOLO` e `DATA_CONTRATTO_CON_ARTICOLO` («il 5 marzo», «l'8 agosto»), `DATA_AVVIO_CON_ARTICOLO` («dal 12 ottobre», «dall'11 febbraio»); `conArticolo` con «il» dà «l'». **Modello ver6** (solo nel Drive privato): nel ver5 sostituiti «il {{DATA_NASCITA_ESTESA}}», «dal {{DATA_AVVIO_ESTESA}}», «sottoscritto il {{DATA_CONTRATTO_ESTESA}}», «parametrato a € {{TARIFFA_ORARIA}} per ora di prestazione resa» e la frase della pausa coi segnaposto nuovi; resto identico. I segnaposto vecchi continuano a funzionare (un modello ver5 dà gli stessi testi di prima). ⚠️ Diciture nuove, scritte da Claude: «nato/a», «Sig./Sig.ra», «complessivo a corpo di €», «Non sono previste pause delle attività del servizio.». ⚠️ Negli incarichi a corpo l'art. 8 dice ancora che le ore rese servono a quantificare il corrispettivo (testo del Word, non toccato). **Provato**: `collaudo/tp-rev4.cjs` **17/0** (modello inventato; col modello vero ver6 come secondo argomento), `tp-rev3` 23/0 e 25/0 col modello vero ver5 e ver6 (V21 ora accetta il modello con `FRASE_PAUSA`: attesa aggiornata, non aggirata), `tp-rev2` 37/0, `tp-rev1` 32/0; i tre contratti del modello ver6 convertiti in PDF con LibreOffice: 5 pagine ciascuno.
- 📏 **rev 5 (14/12/2026, Christian: «Togli secondo quanto dettagliato nella scheda delle prestazioni allegata (Allegato A), che costituisce parte integrante del presente contratto, Resta ferma la facoltà di recesso del Professionista per giusta causa … , nel periodo contrattuale è definito nella scheda delle prestazioni richieste (Allegato A), e non costituisce forma di controllo sull'orario di lavoro del Professionista, e che non è soggetto ad alcun potere direttivo, disciplinare o di controllo sull'orario da parte della Cooperativa. Detto ciò, va previsto un campo col massimale orario, che può anche essere non determinato»)**: **modello ver7** (solo nel Drive privato) = ver6 senza quelle frasi (art. 1, il capoverso del recesso per giusta causa all'art. 5, art. 8; all'art. 11 «; e che resta libero di svolgere analoga attività a favore di terzi.») e con l'art. 7 = `{{FRASE_VOLUME}}` (`fraseVolume`): con il massimale «Il volume massimo delle prestazioni – dirette e/o indirette – è di 100 ore, oltre il quale il Professionista non è tenuto a operare, salvo diverso accordo scritto tra le Parti.», senza «… non è determinato.». Nell'app il massimale è la casella di sempre `monteOre`, ora «Massimale di ore (vuoto = non determinato)» e presente anche negli incarichi a corpo (lì non entra nel compenso); la casella `volumeOre` (testo) è tolta dal modulo (il dato resta, `VOLUME_ORE` funziona ancora). Senza massimale l'avviso dice solo «manca la tariffa oraria» e il riquadro grigio mostra gli importi di **un'ora resa** («Compenso per ogni ora resa (massimale di ore non determinato)» e la nota); l'Excel degli incarichi per quella riga ha compenso 0 e ore vuote (come prima). Scelta «orario (€/ora)» (era «… con tetto di ore»). ⚠️ Diciture nuove, scritte da Claude: l'etichetta del massimale, la frase «non è determinato», la riga e la nota dell'ora resa, «orario (€/ora)». **Provato**: `collaudo/tp-rev5.cjs` **15/0** (col modello vero ver7: le cinque frasi non ci sono più), `tp-rev4` 17/0, `tp-rev3` 23/0 e 25/0 col ver7 (V03: la casella tolta non si legge più; attesa aggiornata, non aggirata), `tp-rev2` 37/0, `tp-rev1` 32/0; contratti del ver7 in PDF: 5 pagine.
- 📄 **Modello ver8 (16/12/2026, Christian: «Togli "economica ai sensi degli artt. 12 e seguenti della L. 633/1941, senza ulteriore corrispettivo oltre a quello
  pattuito"»)**: solo il Word (nessun cambio all'app): art. 9 «… la piena titolarità dei diritti di utilizzazione. Il Professionista garantisce …» (tolto anche lo
  spazio prima). Solo nel Drive privato.
- 🎨 **rev 11 (19/12/2026, Christian: colori dei pulsanti uguali in tutte le app, come Collaboratori rev 39, USOINT ver188, Dipendenti ver244 e Fogli ore rev 47;
  poi «Per i pulsanti tortora usa delle iconcine carine di fianco al nome, se possibile» e «Nu\*»)**: solo colori e icone, funzioni invariate. In fondo a `corpo.js`
  lo stesso script delle altre app (ES5, `colTipo`, `colGiro`, MutationObserver; attributo `data-col` sui soli `<button>`): **`xls`** «📊 Excel» verde RAL 6037
  `#008B29`, scritta bianca; **`doc`** «📎 Modello Word» e «📄 Genera contratto» (prima verde) blu RAL 5005 `#154889`; **`del`** «🗑 Elimina incarico» (prima bianco
  con scritta rossa) e il 🗑 dei documenti rosso `#960018`; **`ann`** ogni altro «Annulla» morello con scritta gialla; **`alt`** tutti gli altri tortora `#d8cdb0` con
  scritta morello `#5b2a6b` grassetto (anche «📎 Allega contratto firmato», che carica anche PDF e foto: scelta di Claude). **`keep`**: 💾 Salva e la finestra del
  documento (rosso), «Entra» (verde, schermata d'accesso), gli «Annulla» già morello (rev 10), l'elenco delle persone (`.voce`); `data-col-tieni` lascia un pulsante
  com'è. **Icone** accanto ai nomi dei tortora che non l'avevano o l'avevano in bianco e nero: «🚪 Esci», «↩️ Chiudi», «🔑 Entra come amministratore», «🔄 Rileggi»
  (era ↻), «📝 Dati» (era ✎, anche nella frase della finestra), «👁️ Apri», «⬇️ Scarica». ⚠️ Icone scelte da Claude. **Provato**: `collaudo/tp-rev11.cjs` **19/0**
  (confronto con la rev 10 in `/tpiva10/`: stessi pulsanti salvo le icone, colori misurati, 💾 ancora in alto a destra, Elimina chiede ancora conferma, Excel scarica,
  Chiudi chiude, Esci esce, 390px senza scorrimento laterale, 0 errori). Batteria a zero falliti: `tp-rev1` 32 · `rev2` 38 · `rev3` 23 · `rev4` 14 · `rev5` 12 ·
  `rev6` 7 · `rev7` 5 · `rev8` 17 · `rev9` 9 · `rev10` 24. ⚠️ Non verificato con Firebase vero né su un telefono vero.
- 🔴 **rev 10 (17/12/2026, Christian: «fai subito i Salva spostati in alto a destra del loro riquadro (usa il rosso acceso come colore pulsante) e «Annulla»
  lascialo in fondo con pulsante morello e scritta gialla. Se non utilizzabili siano grigiolini»; prima: «in tutte le app il pulsante SALVA stesse in alto a destra
  della pagina o del box o della tabella interessata, purché in posizione non nascosta e non nascondente»)**: solo aspetto e posizione.
  (1) **Finestra del documento firmato** («📎 Allega un documento firmato» / «✎ Dati del documento allegato»): «⬆ Carica nell'archivio» / «💾 Salva i dati» (`#allOk`,
  `btn-salva-box`) è nella **riga del titolo, a destra** (classe nuova `mod-tit-riga`; prima in fondo accanto ad «Annulla»); rosso acceso `#e10600`, scritta `#ffe600`,
  bordo 2px `#7f0000`, 900, 15px, alto 40px, angoli 8px; spento grigiolino `#e5e7eb` / `#9ca3af` / `#cbd5e1`. «Annulla» (`#allAnn`) resta **in fondo**, classe nuova
  **`btn-annulla-main`**: morello `#5b2a6b`, scritta gialla `#ffe600`, bordo 2px `#3b1846`, 800, 14,5px, alto almeno 36px, angoli 8px; mentre il documento si carica è
  **spento e grigiolino** (prima restava attivo ma non faceva niente). (2) **«↶ Annulla le modifiche»** dell'incarico aperto: stessa classe morello, stesso posto e testo.
  (3) **💾 Salva della pagina**: già in alto a destra (rev 8), ma quando la testata va a capo (sotto i 1180px: telefono e tablet) finiva in basso a sinistra delle
  righe dei pulsanti; ora resta **in alto a destra, nella riga del titolo** (`position:absolute` nella testata, titolo con 118px di spazio a destra così non lo copre).
  **Non toccati**: «Entra» della schermata d'accesso (non salva), «Chiudi» della finestra dei segnaposto, le domande del browser (confirm), «🗑 Elimina incarico»,
  i pulsanti delle righe dei documenti. Testi, id, funzioni, dati e lettere Word invariati; nessuna dicitura nuova. **Provato**: `collaudo/tp-rev10.cjs` **24/0**
  (confronto con la rev 9 in `/tpiva9/`: colori calcolati, posizione nella finestra e nella testata a 1280, 1024, 768 e 390px, pulsanti non coperti, Annulla che
  non salva, Salva che carica e salva ancora, grigiolini durante il caricamento, «↶ Annulla le modifiche», 💾 della pagina che salva, niente scorrimento laterale,
  0 errori). Batteria a zero falliti: `tp-rev1` 32 · `tp-rev2` 38 (R01: la targhetta ora si confronta come numero, «rev 10» non passava; attesa aggiornata, non
  aggirata) · `tp-rev3` 23 · `tp-rev4` 14 · `tp-rev5` 12 · `tp-rev6` 7 · `tp-rev7` 5 · `tp-rev8` 17 · `tp-rev9` 9. ⚠️ Non verificato con Firebase vero né su un telefono vero.
- 🧩 **rev 9 (16/12/2026, verifica del modello «Modello contratto titolari P.IVA con segnaposto - 16dic26 - ver10.docx» ritoccato da Christian alle 11.03;
  Christian: «Procedi con a)»)**: Word aveva staccato l'ultima «}» di **6 «{{NOME_COGNOME}}»** (righe «Il Professionista ( … ) Firmare qui») in un altro
  pezzo di testo, e l'app li lasciava scritti così. Funzione nuova `unisciGraffe` (`RE_GRAFFE_A`/`RE_GRAFFE_C`), in testa a `normalizzaSegnaposto`: una
  graffa staccata (l'ultima graffa di chiusura o la prima di apertura staccata dal resto) si riattacca, mai a cavallo di paragrafi, righe, celle o tabelle. Stessa correzione in Dipendenti ver241 e
  Collaboratori rev 36. **Provato**: `collaudo/tp-rev9.cjs` **9/0** (confronto con la rev 8 in `/tpiva8/`, modello INVENTATO); col modello vero (solo
  nello scratchpad, `tp-rev9.cjs 8340 <modello>`): rev 8 lascia 6 segnaposto, rev 9 nessuno, nessuna domanda, PDF di 7 pagine con LibreOffice.
  Batteria `tp-rev1`…`tp-rev8` a zero falliti.
- 🔴 **rev 8 (16/12/2026, Christian: «d'ora in poi in tutte le app il pulsante salva sia in rosso vivo e scritta gialla in alto a dx, ben visibile e si schiarisca
  o diventi grigiolino se non utilizzabile», «Per gli incarichi da dare o altre cose omogeneizza le app collaboratori-dipendenti-titolari», «anche le etichette devono
  essere il più possibile uguali, salvo specificità», anteprima e «parti»)**: (1) **💾 Salva** spostato in fondo a destra nella testata; con modifiche da salvare
  rosso vivo `#e10600` con scritta gialla `#ffe600` (bordo `#7f0000`, 15px, alto 40px), senza niente da salvare grigiolino `#e5e7eb` con scritta `#9ca3af` e spento
  (stesso aspetto nelle sei app). (2) **«Qualifica / ruolo» e «Ambito di lavoro» sono tendine** (tipo di campo `lista`, `LISTE`, `inLista`, `ALTRO`, stato `S.altro`)
  con le stesse voci di Collaboratori e Dipendenti (18 qualifiche, 7 ambiti) più **«ALTRO…»**, che apre una casella di testo; un valore che non è nell'elenco non si
  perde (la tendina mostra «ALTRO…» e la casella col valore). (3) Etichette uguali alle altre app: «Ambito di lavoro» (era «Ambito (scuola, servizio…)»), «Struttura
  (nome istituto / centro)» (era «Struttura»), «Data contratto», «Data avvio», «Data conclusione» (erano «Data del/di …»), «Compenso: orario o a corpo» (era
  «Compenso»). Dati, segnaposto e contratto invariati. (4) Poi (Christian: «adegua anche i vari box o pagine delle app» → «Tutti i Salva», «Stesse etichette ovunque») anche il pulsante «⬆ Carica nell'archivio» / «💾 Salva i dati» della finestra del documento firmato è rosso vivo con scritta gialla (classe `btn-salva-box`). ⚠️ Diciture scritte da Claude e approvate con l'anteprima. **Provato**: `collaudo/tp-rev8.cjs` **17/0**;
  `tp-rev1` 32/0, `tp-rev2` 38/0 (R08b nuovo: colore del pulsante della finestra), `tp-rev3` 23/0 (la qualifica si sceglie dalla tendina: attesa aggiornata, non aggirata), `tp-rev4` 14/0, `tp-rev5` 12/0 (15/0 col
  ver10), `tp-rev6` 7/0, `tp-rev7` 5/0 (11/0 col ver10).
- 🧾 **rev 7 (16/12/2026, Christian: «Togli modalità di esecuzione. Sposta a dx intestazione e l'oggetto lo metti centrato in grassetto. Separa i tre documenti
  (contratto vero e proprio, trattamento dati e incarico terzi)» → «Stesso file, pagine nuove»)**: tolta dal modulo la casella «Modalità di esecuzione» (gruppo
  «L'incarico»). Il dato `modalita` resta (campo di `F_INC`, valore di serie in `DEF_INC`, salvato come prima) e `{{MODALITA}}` funziona ancora con un modello di
  prima, come `volumeOre` dalla rev 5. **Modello ver10** (Drive privato, dal ver9): art. 1 «… l'attività di {{QUALIFICA}}.» (via «, {{MODALITA}}»); «Gent.», nome e
  residenza in alto **a destra**; «OGGETTO: LETTERA D'INCARICO …» **centrato in grassetto** (l'«OGGETTO: Contratto» della lettera di accompagnamento non è toccato);
  i tre documenti cominciano ognuno su una pagina nuova nello stesso file: contratto (pag. 1-2), trattamento dati = «CONSENSO AL TRATTAMENTO DEI DATI PERSONALI» con
  l'informativa sotto (pag. 3; tolto il salto pagina prima dell'informativa), atto di nomina (pag. 4), poi la lettera di accompagnamento (pag. 5). Testi identici.
  **Provato**: `collaudo/tp-rev7.cjs` **11/0** col ver10; `tp-rev3` 23/0 (V03: la casella della modalità non c'è più, attesa aggiornata non aggirata), `tp-rev5`
  15/0 col ver10 (X13 accetta l'art. 1 senza modalità), `tp-rev4` 17/0 col ver10, `tp-rev1` 32/0, `tp-rev2` 37/0; ver10 → PDF 5 pagine. ⚠️ `tp-rev6` Y07 col modello
  vero vale solo per il ver9 (cerca «EDUCATORE, frontale.»).
- 🧾 **rev 6 (16/12/2026, Christian: «Correggi anche l'art. 8 per gli incarichi a corpo, po togli " da svolgersi in modalità"»)**: segnaposto nuovo
  **`FRASE_RENDICONTAZIONE`** (`fraseRendicontazione`): a ore la frase di prima del Word «La rendicontazione ha finalità esclusive di quantificazione del
  corrispettivo e di tracciabilità del servizio reso ai committenti ed enti finanziatori.», a corpo «La rendicontazione ha finalità esclusive di tracciabilità del
  servizio reso ai committenti ed enti finanziatori.» **Modello ver9** (solo nel Drive privato) = ver8 con l'ultima frase dell'art. 8 sostituita da
  `{{FRASE_RENDICONTAZIONE}}` e senza « da svolgersi in modalità» all'art. 1 (ora «… l'attività di {{QUALIFICA}}, {{MODALITA}}.»: con il valore di serie «…
  l'attività di EDUCATORE, sia frontale sia indiretta (supervisione, redazione di report e materiali, ecc.).»). Il resto del Word identico (stessi file nel .docx,
  cambia solo `word/document.xml`). Un modello di prima senza il segnaposto nuovo dà il contratto di prima. ⚠️ Dicitura nuova, scritta da Claude: la frase «a
  corpo» (quella «a ore» è del Word). **Provato**: `collaudo/tp-rev6.cjs` **12/0** (col modello vero ver9: art. 1, art. 8 a ore e a corpo, art. 9, nessun
  segnaposto rimasto, nessuna domanda), `tp-rev5` 15/0 col ver9 (X13 accetta l'art. 1 senza «in modalità»: attesa aggiornata, non aggirata), `tp-rev4` 17/0
  col ver9, `tp-rev3` 23/0 (col ver9 24/1: V19b non verificabile qui, servono le parole della lettera d'esempio date da riga di comando; il ver9 differisce dal
  ver7 solo per i testi tolti), `tp-rev2` 37/0, `tp-rev1` 32/0; contratti a ore e a corpo del ver9 in PDF con LibreOffice: 5 pagine.
- **Regole fiscali (approvate da Christian il 14/12/2026)**, funzione `calcola`:
  - compenso = tariffa × tetto di ore (orario) oppure importo a corpo; rivalsa = compenso × 4% (INPS) o × % della cassa; imponibile = compenso + rivalsa;
  - **forfettario**: niente IVA e niente ritenuta; bollo da 2 € sopra 77,47 € **detto in nota, non sommato**;
  - **ordinario**: IVA 22% sull'imponibile; ritenuta 20% su compenso + rivalsa INPS (**non** sul contributo della cassa); netto = totale − ritenuta.
- **Funzioni**: elenco dei titolari (cerca, archiviati a richiesta), scheda grigia da Anagrafiche con avvisi (partita IVA mancante o sbagliata,
  codice fiscale mancante), incarichi apribili (giallo con bordo ambra = si scrive qui; grigio = calcolato), 💾 Salva (niente salvataggio
  automatico, avviso alla chiusura; date impossibili, conclusione prima dell'avvio e cassa oltre il 100% bloccano), eliminazione con conferma
  (si cancella al 💾), «📎 Modello Word», «❓ Segnaposto» (elenco dei {{…}}), «📄 Genera contratto» (.docx con JSZip; segnaposto anche a parole e
  spezzati da Word come in Collaboratori/Dipendenti; domanda prima di scaricare se ci sono dati vuoti o segnaposto sconosciuti), «📊 Excel» (standard
  A4 del §10.9, ExcelJS caricata al clic), «📥 Backup» (`__app`, `__schema` = 1, incarichi e modello) e «📂 Ripristina backup» (prima controlla, due
  conferme, non cancella niente).
- ⚠️ **Diciture tutte nuove, scritte da Claude** (rev 1): titoli, etichette, avvisi, la clausola fiscale del contratto (`clausolaFiscale`) e le note.
- **Collaudo**: `collaudo/tp-rev6.cjs` (frase dell'art. 8 a ore e a corpo, 12/0), `collaudo/tp-rev5.cjs` (massimale di ore e art. 7, 15/0), `collaudo/tp-rev4.cjs` (frasi del compenso e della pausa, «nato/a», date con l'articolo, 17/0), `collaudo/tp-rev3.cjs` (campi della lettera d'incarico, 23/0; con il modello vero come terzo argomento 25/0), `collaudo/tp-rev2.cjs` (documenti allegati, 37/0) e `collaudo/tp-rev1.cjs` (dati inventati, banco comune con finta Firebase sulla porta 8340: prima
  `bash ../rendicontazione-usoint/collaudo/comune/prepara-comune.sh 8340`, che legge questa cartella `titolari-p.iva`, poi `bash build.sh`). **32/0** il 14/12/2026.
  ⚠️ Non provati: Firebase vero, il modello Word vero di Christian, l'apertura del .docx in Word.

## Regole di lavoro (come nelle altre app)

1. Le modifiche le fa Claude su questo repository, sul ramo `claude/integrated-app-feasibility-8d1wg0`; su `main` solo quando Christian lo chiede.
2. Ogni modifica: revisione incrementata, questo file e `master.md` (repo `rendicontazione-usoint`) aggiornati nello stesso commit; prove rifatte.
3. Vale per intero il §10 del `CLAUDE.md` delle altre app (sicurezza dei dati, diciture che non si toccano, celle modificabili giallo con bordo
   ambra, niente sotto i 12,5px, report Excel nello standard A4) e il §11 (salvare spesso, dati veri solo nella cartella privata del Drive).
4. Rispondere in italiano, senza narrare i passaggi.
5. **Verifica d'impatto e tracciabilità dei flussi**: vale il §10.10 delle altre app (Christian, 27/12/2026: «Sì, anche nei CLAUDE.md»): prima di ogni
   modifica scheda d'impatto su tutti i repository (chi usa l'elemento, dipendenze indirette, processi, verifiche da ripetere, compatibilità);
   impatto trasversale solo con nulla osta; ogni flusso fra app ricostruibile dall'origine alla destinazione.
