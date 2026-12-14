# Istruzioni per Claude — app "Titolari di partita IVA"

Incarichi e contratti dei **titolari di partita IVA** di Spazio Ireos (richiesta di Christian del 14/12/2026: «ho bisogno che si crei anche la
sezione Titolari di partita iva con webapp che consenta di fare un contratto»; scelte: «Webapp nuova», «Da Anagrafiche», «Tuo modello Word»,
«Compenso orario o a corpo, Regime fiscale, Rivalsa/cassa»; poi «Nu\* per costruire … con queste regole fiscali»).

- **Unico file pubblicato**: `index.html`, **JavaScript vanilla (ES5)**. Si rifà con `bash build.sh` da `testa.html` (stile e struttura) +
  `corpo.js` (logica). **Non modificare `index.html` a mano.** `build.sh` mette la configurazione Firebase, controlla la sintassi
  (`node --check`) e copia la pagina nel banco comune (`/tpiva/`).
- **Numero di revisione**: costanti `REV` e `REV_DATA` in `corpo.js`. **Attuale: rev 1 · 14dic26 — su `main` dal 14/12/2026** («Passa su main»; il
  repository **`spazioireos/titolari-p.iva`**, col punto, l'ha creato Christian il 14/12/2026). Indirizzo: https://spazioireos.github.io/titolari-p.iva/ ⚠️ **Pages
  da attivare da Christian** (Settings → Pages → `main`, `/ (root)`): da questa sessione non si può. Il pulsante della pagina integrata (rev 13) punta qui.
- **Dati**: Firebase progetto `spazio-ireos-foglio-ore` (lo stesso di Fogli ore, Dipendenti e Anagrafiche).
  - **Persone**: lette in **sola lettura** dalla collection `anagrafiche` (schede con la spunta «Titolare P.IVA», `piva:true`, dalla rev 10 di
    Anagrafiche; campi `partitaIva`, `ragSoc`, `pec` più i 13 campi). A video sono **grigie**: si cambiano solo in Anagrafiche.
  - **Incarichi**: collection **`incarichiPiva`**, un documento per incarico (doc-id interno `I…`): `anaId`, `nome`, `oggetto`, `qualifica`,
    `ambito`, `struttura`, `luogo`, `dataContratto`, `dataAvvio`, `dataConclusione` (gg/mm/aaaa), `tipoComp` (`ora` | `corpo`), `tariffa`,
    `monteOre`, `importoCorpo`, `regime` (`forf` | `ord`), `rivalsa` (`no` | `inps` | `cassa`), `cassaNome`, `cassaPct`, `note`, `creato`, `modificato`.
  - **Regole**: `regole-firestore/regole-14dic26.rules` nel repository di **Fogli ore** = quelle pubblicate il 03/12 + `incarichiPiva` solo per
    l'amministratore `spazioireos@gmail.com`. ⚠️ **Da pubblicare da Christian in console**: finché non lo fa, l'app non può leggere né scrivere gli incarichi.
  - **Modello Word**: nel browser (`localStorage` «spazioireos_piva_modello»), dentro il backup JSON. Nel repository **nessun modello e nessun dato vero**.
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
- **Collaudo**: `collaudo/tp-rev1.cjs` (dati inventati, banco comune con finta Firebase sulla porta 8340: prima
  `bash ../rendicontazione-usoint/collaudo/comune/prepara-comune.sh 8340`, che legge questa cartella `titolari-p.iva`, poi `bash build.sh`). **32/0** il 14/12/2026.
  ⚠️ Non provati: Firebase vero, il modello Word vero di Christian, l'apertura del .docx in Word.

## Regole di lavoro (come nelle altre app)

1. Le modifiche le fa Claude su questo repository, sul ramo `claude/integrated-app-feasibility-8d1wg0`; su `main` solo quando Christian lo chiede.
2. Ogni modifica: revisione incrementata, questo file e `master.md` (repo `rendicontazione-usoint`) aggiornati nello stesso commit; prove rifatte.
3. Vale per intero il §10 del `CLAUDE.md` delle altre app (sicurezza dei dati, diciture che non si toccano, celle modificabili giallo con bordo
   ambra, niente sotto i 12,5px, report Excel nello standard A4) e il §11 (salvare spesso, dati veri solo nella cartella privata del Drive).
4. Rispondere in italiano, senza narrare i passaggi.
