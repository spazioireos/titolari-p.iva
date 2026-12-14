# Collaudo di Titolari di partita IVA

Solo **dati inventati** (il repository è pubblico). Banco comune con finta Firebase:

```
bash ../rendicontazione-usoint/collaudo/comune/prepara-comune.sh 8340   # serve anche tpiva/
bash build.sh                                                          # rifà index.html e lo copia nel banco
NODE_PATH=/opt/node-tools/node_modules node collaudo/tp-rev1.cjs 8340 [cartella-png]
```

| Script | Che cosa prova | Esito |
|---|---|---|
| `tp-rev1.cjs` | elenco da Anagrafiche (solo titolari, archiviati a richiesta), avvisi su partita IVA e CF, calcoli fiscali (forfettario con rivalsa INPS, ordinario con INPS, ordinario con cassa, a corpo), il meno che non entra, niente scritto prima del 💾, data impossibile che blocca, contratto Word da un modello inventato con un segnaposto a parole spezzato da Word, domanda per i dati vuoti, Excel A4 (ExcelJS + LibreOffice → PDF), backup, eliminazione con conferma, backup sbagliato rifiutato, ripristino, 390px, errori di pagina | **32/0** il 14/12/2026 |

⚠️ Non provati da qui: Firebase vero (le regole `regole-14dic26.rules` vanno pubblicate), il modello Word vero di Christian, l'apertura del .docx in Word.
