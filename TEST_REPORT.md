# Rapporto test — app v0.1.0

## Eseguiti con esito positivo

- npm test: 3 test automatici passati (lunedì–domenica, passaggio anno, settimana precedente). Rieseguiti prima del caricamento con Node 22.16.0.
- Compilazione TypeScript strict dei moduli indipendenti db.ts, calendar.ts, model.ts con tsc disponibile localmente.
- Transpilazione sintattica TS/TSX dei file sorgenti con TypeScript locale (non equivale a type-check completo).

## Non verificati / bloccati

- Accesso al registro npm nell'ambiente locale: EAI_AGAIN. Dipendenze non installate; npm run build, type-check integrale, test UI non eseguiti localmente. Il workflow GitHub Actions esegue test e build prima della pubblicazione.
- Test IndexedDB in Chromium: navigazione bloccata dalla policy dell'ambiente (ERR_BLOCKED_BY_ADMINISTRATOR), sia in locale sia con URL di prova intercettato. Nessuna conferma di persistenza reale.
- Safari iPhone, offline, manifest, backup, integrità transazioni: non verificati, in parte fuori dal rilascio v0.1.

## Test di accettazione da svolgere dopo npm install

1. npm run build deve completarsi senza errori.
2. Aprire npm run dev: il titolo iniziale è Piano alimentare; nessun pasto o scorta di esempio.
3. Selezionare ciascuna delle cinque sezioni; verificare titolo e tab attivo; verificare assenza di overflow orizzontale a 320/390/430 px.
4. Cambiare settimana, selezionare un giorno, tornare a oggi; verificare giorni, mese e anno.
5. Aprire e chiudere impostazioni; verificare versione e tema.
6. In DevTools > Application > IndexedDB, verificare gli 11 store e il record preferences. Verificare che ricette, pasti, lotti e misure siano inizialmente vuoti; ricaricare e verificare la permanenza delle preferenze.
7. Verificare che le azioni non implementate siano disabilitate; nessuna modifica involontaria dei dati.
8. Solo in un profilo di test separato, inserire un record fittizio tramite DevTools o console in un object store, ricaricare e verificarne la persistenza; rimuovere i dati di test.

T01–T08 del Master restano criteri dell'MVP e non sono dichiarati superati da questo rilascio.

## Accettazione v1.0 — 2026-12-01

L'utente ha confermato tutti i 18 test finali v0.9.2: aggiornamento, installazione ricettario, 20 foto, procedure, dosi e macro, ricalcolo, preservazione personalizzazioni/scorte/calendario/misure, spesa/intervalli/reparti, foto offline, export/import con foto, reset T0 e ripristino successivo. Workflow v0.9.2 46739206374 completato con successo. La promozione 1.0 modifica solo versione e documentazione; esito del nuovo workflow da verificare separatamente. Non equivale a test browser automatizzati o a certificazione nutrizionale.

## Accettazione v1.1 — 02/12/2026

Utente conferma tutti i 28 test funzionali della v1.1 Rotation & Design Update: 10 grafica/aggiornamento, 8 rotazione freezer, 6 pianificazione, 4 sicurezza. Workflow 46747067980 completato con successo, commit 70d6f939fcf1bffd8e1b2b4d1c2ec5dd95ccf569. Versione 1.1 accettata come stabile. Nessun reset richiesto.

## Accettazione v1.1.1

Utente conferma tutti i 5 test: versione, icona Home, testo anzianità, impaginazione, conservazione dati. Patch accettata come stabile. Nessun reset richiesto.

## Accettazione Recipe Lab v1.2.1 — 02/12/2026

Utente conferma 37/41 test iniziali v1.2, poi tutti i 9 test della patch v1.2.1, inclusi i quattro punti Excel rimasti aperti: reimportazione, anteprima, backup obbligatorio, rifiuto file non valido. Accettazione funzionale completa. Nessun reset richiesto. Baseline applicativa 771cc745e6c34857877a0f1da778adcbf91d626c, workflow 46859834530.

## Verifica v1.2.3 — 16/12/2026
Baseline 72/72 test; dopo modifiche 78/78 test automatici passati localmente su Node 24 (6 nuovi: visibilità e immutabilità sessioni, ordine Recipe Lab, intestazione ed errori, etichette Scorte, Misure/filtro, versione backup). Type-check, build Vite e generazione cache offline conclusi con successo. Warning non bloccante dimensione chunk. Deploy remoto completato e collaudo iPhone confermato dall'utente; vedi accettazione seguente. Checklist in RELEASE_1.2.3.md.

## Accettazione v1.2.3 — 16/12/2026
Accettazione confermata dall'utente il 16/12/2026: 18/18 verifiche funzionali su iPhone superate (9 aggiornamento e grafica, 6 regressione, 3 sicurezza). 78/78 test automatici superati; build e deploy GitHub Pages confermati dal workflow 49730645399. Baseline applicativa dcf4b0bbf9aff548d5b959b149df6b093cbf8ae3. Versione 1.2.3 approvata come stabile; nessun reset, migrazione o modifica al codice per l'accettazione.
