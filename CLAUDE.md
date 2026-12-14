# Istruzioni per Claude — app "Titolari di partita IVA"

Incarichi e contratti dei **titolari di partita IVA** di Spazio Ireos (richiesta di Christian del 14/12/2026: «ho bisogno che si crei anche la
sezione Titolari di partita iva con webapp che consenta di fare un contratto»; scelte: «Webapp nuova», «Da Anagrafiche», «Tuo modello Word»,
«Compenso orario o a corpo, Regime fiscale, Rivalsa/cassa»; poi «Nu\* per costruire … con queste regole fiscali»).

- **Unico file pubblicato**: `index.html`, **JavaScript vanilla (ES5)**. Si rifà con `bash build.sh` da `testa.html` (stile e struttura) +
  `corpo.js` (logica). **Non modificare `index.html` a mano.** `build.sh` mette la configurazione Firebase, controlla la sintassi
  (`node --check`) e copia la pagina nel banco comune (`/tpiva/`).
- **Numero di revisione**: costanti `REV` e `REV_DATA` in `corpo.js`. **Attuale: rev 2 · 14dic26 — sul ramo di lavoro, da approvare** (su `main` la rev 1). Prima: **rev 1 · 14dic26 — su `main` dal 14/12/2026** («Passa su main»; il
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
  Fogli ore = le 14dic26 + `allegatiPiva` e `allegatiPiva/{id}/parti` solo per l'amministrazione: **DA PUBBLICARE in console** (senza, i documenti non si
  leggono né si scrivono). Prove emulatore: `test-anagrafiche.mjs` **30/0** (10 nuove D01…D10), `test-regole.mjs` **60/60**. ⚠️ Diciture nuove, scritte da
  Claude: riquadri, pulsanti, modulo, avvisi e domande. ⚠️ Limiti: spazio Firestore (1 GB gratuito); un documento caricato a linea caduta può lasciare
  pezzi senza scheda se cade anche la pulizia (non si vedono). **Provato**: `collaudo/tp-rev2.cjs` **37/0**, `tp-rev1.cjs` **32/0**.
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
- **Collaudo**: `collaudo/tp-rev2.cjs` (documenti allegati, 37/0) e `collaudo/tp-rev1.cjs` (dati inventati, banco comune con finta Firebase sulla porta 8340: prima
  `bash ../rendicontazione-usoint/collaudo/comune/prepara-comune.sh 8340`, che legge questa cartella `titolari-p.iva`, poi `bash build.sh`). **32/0** il 14/12/2026.
  ⚠️ Non provati: Firebase vero, il modello Word vero di Christian, l'apertura del .docx in Word.

## Regole di lavoro (come nelle altre app)

1. Le modifiche le fa Claude su questo repository, sul ramo `claude/integrated-app-feasibility-8d1wg0`; su `main` solo quando Christian lo chiede.
2. Ogni modifica: revisione incrementata, questo file e `master.md` (repo `rendicontazione-usoint`) aggiornati nello stesso commit; prove rifatte.
3. Vale per intero il §10 del `CLAUDE.md` delle altre app (sicurezza dei dati, diciture che non si toccano, celle modificabili giallo con bordo
   ambra, niente sotto i 12,5px, report Excel nello standard A4) e il §11 (salvare spesso, dati veri solo nella cartella privata del Drive).
4. Rispondere in italiano, senza narrare i passaggi.
