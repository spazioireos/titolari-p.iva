# Collaudo di Titolari di partita IVA

Solo **dati inventati** (il repository è pubblico). Banco comune con finta Firebase:

```
bash ../rendicontazione-usoint/collaudo/comune/prepara-comune.sh 8340   # serve anche tpiva/
bash build.sh                                                          # rifà index.html e lo copia nel banco
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev1.cjs 8340 [cartella-png]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev2.cjs 8340 [cartella-png]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev3.cjs 8340 [modello-vero.docx] [cartella-png]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev4.cjs 8340 [modello-vero-ver6.docx]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev5.cjs 8340 [modello-vero-ver7.docx]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev6.cjs 8340 [modello-vero-ver9.docx]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev7.cjs 8340 [modello-vero-ver10.docx]
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev8.cjs 8340
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev9.cjs 8340 [modello-vero.docx]   # serve /tpiva8/ (localizza.py su git show 37958cd:index.html)
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev10.cjs 8340 [cartella-png]   # serve /tpiva9/ (localizza.py su git show 065bb87:index.html)
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev11.cjs 8340   # serve /tpiva10/ (localizza.py su git show 2b7a46b:index.html)
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev12.cjs 8340   # serve /tpiva11/ (localizza.py su git show 797538e:index.html); PNG=<cartella> per l'anteprima
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev13.cjs 8340   # serve /tpiva12/ (localizza.py su git show 8de14c0:index.html) e lib/gestionale-v1.js (prepara-comune.sh)
```

| Script | Che cosa prova | Esito |
|---|---|---|
| `tp-rev1.cjs` | elenco da Anagrafiche (solo titolari, archiviati a richiesta), avvisi su partita IVA e CF, calcoli fiscali (forfettario con rivalsa INPS, ordinario con INPS, ordinario con cassa, a corpo), il meno che non entra, niente scritto prima del 💾, data impossibile che blocca, contratto Word da un modello inventato con un segnaposto a parole spezzato da Word, domanda per i dati vuoti, Excel A4 (ExcelJS + LibreOffice → PDF), backup, eliminazione con conferma, backup sbagliato rifiutato, ripristino, 390px, errori di pagina | **32/0** il 14/12/2026 |
| `tp-rev3.cjs` | campi della lettera d'incarico: valori di partenza su un incarico vecchio (senza accendere il 💾), gruppi nuovi gialli, avvisi «prima dell'invio», corso GDPR, giorni e pausa che bloccano, firma dopo la decorrenza, 💾 dei campi nuovi, contratto con i segnaposto nuovi (donna e uomo, date per esteso, «all'11», «l'11°», [X]/[ ], rimborso, riga GDPR), domanda solo per la pausa vuota, «❓ Segnaposto». Terzo argomento facoltativo: il modello vero (dallo scratchpad, mai nel repository) | **23/0** (25/0 col modello vero) il 14/12/2026 |
| `tp-rev4.cjs` | rev 4: «nato/a» e «Sig./Sig.ra» senza sesso, frase del compenso a ore e a corpo, frase della pausa (con, senza, una data sola), date con l'articolo («l'8», «dall'11», «il 1°»), modello di prima ancora valido. Secondo argomento facoltativo: il modello vero ver6 (dallo scratchpad) | **17/0** il 14/12/2026 |
| `tp-rev5.cjs` | rev 5: casella «Massimale di ore (vuoto = non determinato)» anche a corpo, casella del volume tolta, calcolo di un'ora senza massimale, art. 7 con e senza massimale, massimale svuotato e salvato vuoto; col modello vero ver7 (secondo argomento) le cinque frasi tolte | **15/0** il 14/12/2026 |
| `tp-rev6.cjs` | rev 6: {{FRASE_RENDICONTAZIONE}} a ore (frase di prima) e a corpo (senza «quantificazione del corrispettivo»), «❓ Segnaposto», modello di prima ancora valido; col modello vero ver9 (secondo argomento) art. 1 senza «da svolgersi in modalità», art. 8, art. 9 senza la L. 633/1941, nessun segnaposto rimasto | **12/0** il 16/12/2026 |
| `tp-rev7.cjs` | rev 7: casella «Modalità di esecuzione» tolta dal modulo, `{{MODALITA}}` ancora valido con un modello di prima; col modello vero ver10 art. 1 senza la modalità, intestazione a destra, oggetto centrato in grassetto, consenso e atto di nomina su pagina nuova, nessun segnaposto rimasto | **11/0** il 16/12/2026 |
| `tp-rev8.cjs` | rev 8: 💾 rosso vivo / grigiolino in alto a destra, etichette uguali alle altre app, tendine «Qualifica / ruolo» (18 voci) e «Ambito di lavoro» (7 voci) con «ALTRO…», valore fuori elenco non perso, salvataggio, 390px | **17/0** il 16/12/2026 |
| `tp-rev9.cjs` | rev 9: graffe staccate da Word (graffa di chiusura o di apertura staccata dal resto del segnaposto) riattaccate; rev 8 a confronto in `/tpiva8/`; graffe sole lasciate; `<w:t>` bilanciati. Col modello vero (16dic26 ver10): rev 8 lascia 6 segnaposto, rev 9 nessuno, PDF di 7 pagine | **9/0** (modello vero 6/0) |
| `tp-rev10.cjs` | rev 10: Salva della finestra del documento firmato in alto a destra (riga del titolo), rosso acceso; «Annulla» in fondo, morello con scritta gialla; grigiolini mentre carica; «↶ Annulla le modifiche» morello; 💾 della pagina in alto a destra anche quando la testata va a capo (1024, 768, 390px), non coperto e non sopra al titolo; Annulla non salva, Salva salva; rev 9 a confronto in `/tpiva9/` | **24/0** il 17/12/2026 |
| `tp-rev11.cjs` | rev 11: colori dei pulsanti (Excel verde, Word blu, cancellare rosso, Annulla morello, gli altri tortora con scritta morello e icona), stessi pulsanti della rev 10 salvo le icone, 💾 in alto a destra, Elimina con conferma, Excel, Chiudi, Esci, 390px, rev 10 a confronto in `/tpiva10/` | **19/0** il 19/12/2026 |
| `tp-rev12.cjs` | rev 12: «Struttura» con i suggerimenti delle strutture degli altri incarichi (senza doppioni), tendina «📋 Riprendi un oggetto già scritto…» sopra l'oggetto (copia, domanda prima di sostituire, Annulla), stessi pulsanti e larghezza della rev 11, 💾 in alto a destra, database solo col 💾, 390px | **18/0** |
| `tp-rev13.cjs` | rev 13: libreria comune v1 (registro degli errori): stessa pagina e stessi pulsanti della rev 12, registro vuoto in uso normale, errore di pagina e salvataggio caduto registrati con app e revisione, niente dati delle persone, senza libreria si apre e salva, 390px | **14/0** il 23/12/2026 |
| `vfa-calcola.cjs [N]` | V Formule App: `calcola` (compenso, rivalsa, imponibile, IVA, ritenuta, netto, bollo) estratta dal file vero contro un ricalcolo in centesimi interi dalle regole fiscali del 14/12/2026; 20.000 incarichi casuali più 5 casi a mano; prova di mutazione (ritenuta sul solo compenso) trovata | **6/0** il 19/12/2026 |
| `tp-rev2.cjs` | documenti firmati allegati: tipi e dimensioni rifiutati, caricamento subito nell'archivio (scheda + pezzi, SHA-256), file da 1,1 MB in 3 pezzi, Scarica e Apri con gli stessi byte, ✎ Dati, pezzo alterato che non si consegna, eliminazione con conferma, documenti che restano eliminando l'incarico, backup con/senza documenti, backup rovinato rifiutato, ripristino senza doppioni, scheda che non arriva (pezzi tolti), lettura negata (il resto funziona), .p7m, incarico non salvato, 390px | **37/0** il 14/12/2026; **38/0** il 17/12/2026 (R01: targhetta confrontata come numero) |

⚠️ Non provati da qui: Firebase vero (le regole `regole-14dic26.rules` vanno pubblicate), il modello Word vero di Christian, l'apertura del .docx in Word.

## Collaudo integrato del 23/12/2026 (dopo Fase 0 e prime versioni della Fase 1)
`tp-rev11` R17: aspetta l'attributo `data-col` di «Entra» (lo script dei colori gira al fotogramma dopo): falliva 1 volta su 4. Attesa aggiornata, non aggirata. 4/4 giri 19/0.

## rev 14 (25/12/2026, sul ramo): registro delle modifiche (Fase 2)
`tp-rev14.cjs` **20/0** (serve la copia della rev 13 in `comune/.banco/tpiva13` e la libreria v2). `tp-rev13.cjs` aggiornato: data letta dal file, libreria v1 o più nuova.

## rev 15 (27/12/2026, su `main`): libreria comune v3
`tp-rev15.cjs` **13/0** (serve la copia della rev 14 in `comune/.banco/tpiva14`, rifatta con `localizza.py` dall'`index.html` della rev 14, e la libreria v3). `tp-rev14.cjs` aggiornato: libreria v2 o più nuova, data letta dal file, targhetta tolta anche per la rev 15.
