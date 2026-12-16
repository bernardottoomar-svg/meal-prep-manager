# Changelog

## 1.3.0 — Rilascio approvato (16/12/2026)
- Accettazione utente del collaudo privato REV. 6 e autorizzazione esplicita a pubblicare anche le 15 foto CS. Quaranta ricette originali illustrate.
- Piano: cinque icone, quantità multiple per colazioni/spuntini, consumo FIFO multi-lotto e storno atomico, editor inline, rimozione diretta con ripristino dell'ultimo pasto nella schermata.
- Ricettario: note non visualizzate, dati storici preservati. Cucina: spunte massive per lista e reparto, avvio facoltativo, produzione e congelamento effettivi in un solo passaggio; annullamenti delicati con conferma inline.
- 99/99 test automatici, build/cache e collaudo funzionale utente superati. Identità produzione v1.2.3 e schema 1 invariati, nessun reset, nessun backup di prova pubblicato. Promozione su main subordinata alla CI verde.

## 1.3.0 RC2 — Correzioni Piano (16/12/2026) — CANDIDATA
- Editor di inserimento, modifica e spostamento nella scheda dello slot, senza trasferire l'utente in cima alla giornata; feedback contestuale.
- Annullamento consumo con conferma interna, senza popup nativo; transazione, revisione, lotto originale e protezione dai duplicati invariati.
- 89 test automatici, build/cache e prova browser locale con dati fittizi superati; collaudo Safari/iPhone ancora richiesto. Nessun deploy di produzione.

## 1.3.0 — Colazioni e spuntini (16/12/2026) — CANDIDATA
- 15 ricette CS, due famiglie, 5 slot giornalieri, scorte distinte visivamente, cucina mista e liste aggregate.
- Regolazione massiva solo pasti principali; modifica individuale e Master Excel per famiglia; profili condivisi.
- Import append-only atomico, schema/identità e dati operativi invariati. T0 volontario con 40 originali.
- 88/88 verifiche locali; build e service worker riusciti. CI dedicata senza deploy; collaudo iPhone e rilascio da autorizzare.

## 1.2.3 — Pulizia interfaccia (16/12/2026) — STABILE
- Accettazione utente: 18/18 test iPhone, 78/78 test automatici; workflow di pubblicazione 49730645399 riuscito. Versione approvata e mantenuta invariata.
- Recipe Lab spostato dopo il ricettario; intestazione senza versione, sottotitolo e stato positivo del database. Versione consultabile in Impostazioni; errori e aggiornamenti PWA restano visibili.
- Scorte sostituisce Freezer nell'interfaccia; Piano: Dalle scorte. Rimosse didascalie ridondanti in Scorte e Misure.
- Cucina: sessioni annullate nascoste anche dopo annullamento, mantenute nello storico e nel backup. Sessioni parzialmente completate ancora visibili.
- Schema IndexedDB, identità PWA, identificativi interni, calcoli e dati operativi invariati. Nessun reset o migrazione necessari.

## 1.2.2 — Ricette 21–25

- Aggiunte le schede R21–R25 con ingredienti, macro per porzione, istruzioni e foto offline. Le installazioni esistenti importano solo gli ID mancanti. Il ripristino T0 include 25 schede.
- Le versioni storiche e i riferimenti di pasti, lotti e preparazioni restano validi. I rigatoni della R22 sono inclusi nella taratura della pasta.

## 1.2.1 — Excel import polish

- Esito esplicito, nome file, nessuna modifica rilevata senza backup, differenze macro/profili, errori comprensibili.
- Rifiuto file vuoti, non XLSX, danneggiati, fogli mancanti; invalidazione anteprima precedente su nuova selezione.
- Backup richiesto realmente prima della conferma; verifica snapshot atomica prima del commit. Nessun cambio schema.

## 1.2.0 — Recipe Lab

- Personalizzazione individuale e massiva, stima macro per differenza, database nutrizionale modificabile con fonte e unità, confronto e ripristino versioni.
- Master Excel a quattro fogli, importazione validata con anteprima, esclusioni, backup e commit atomico delle nuove versioni.
- Scorte, pasti e preparazioni già registrati preservati; nuove sessioni usano versioni attive. Profili locali in settings, schema invariato; backup include profili, T0 li azzera. Dati non disponibili non inventati. Dashboard e gamification rinviate.

## 1.1.1 — UI polish

- Nuovi nomi file icone PWA/Apple e riferimenti versionati; mantenuti asset precedenti e identità installazione.
- Anzianità compatta: Da oggi, Da 1 giorno, Da N giorni; nessuna nuova riga obbligatoria. Nessuna modifica schema o logica FIFO.
- Due test di regressione; aggiornamento effettivo icona Home e layout iPhone da verificare.

## 1.1.0 — Rotation & Design

- Priorità FIFO fisica nel freezer, anzianità in giorni e allocazione virtuale degli impegni; suggerimenti manuali nel calendario ordinati per primo lotto libero, senza doppio conteggio del pasto in modifica.
- Restyling chiaro bianco/lilla/fucsia/viola, grafici, controlli, navigazione e icone PWA. Fucsia scurito per pulsanti con testo bianco.
- Database e formato backup invariati; campo tema storico mantenuto per compatibilità, non governa il nuovo CSS. Nessun reset.

## 1.0.0 — 2026-12-01

- Promozione della v0.9.2 collaudata a versione stabile; 18 test finali confermati dall'utente.
- Aggiornati identificativi versione e documentazione; nessuna modifica funzionale, schema, seed o reset automatico.
- Rotazione freezer v1.1 separata dal rilascio stabile.

## 0.9.2

- Confronto delle 20 schede PDF: 156 righe ingredienti, 80 macro per porzione, 100 passaggi; 16 denominazioni riportate al testo originale. Intervallo limone R05 rappresentato con minimo/massimo.
- 20 fotografie JPEG estratte dai PDF, ottimizzate e incluse nella build offline; verifica hash Git di ciascun file.
- Aggiornamento ricettario su conferma e backup: aggiunge versioni solo alle originali inalterate; conserva versioni e dati precedenti. Reset T0 e nuove installazioni usano il catalogo verificato.
- Equivalenze conservative, intervalli ricalcolati e spunte ricontrollate anche al cambio del limite superiore. Nessuna modifica allo schema IndexedDB.
- Collaudo preliminare v0.9.1: 8 verifiche confermate; rilascio candidato in attesa di test iPhone finali.

## 0.9.1

- Corretto errore TypeScript TS2352 nell'inizializzazione degli archivi T0; nessuna modifica funzionale.

- Reset T0 volontario con backup preventivo, riepilogo, conferma RESET e sostituzione atomica.
- Correzione collisione ID dopo spostamento pasto. Tre test aggiunti.
- Collaudo v0.9: 31 test confermati dall'utente. Foto e audit completo delle ricette non ancora pubblicati.

## 0.9.0

- Revisione Master v1.0; valutazione ricette, spostamento pasti, confronto misure a 30 giorni, reparti spesa e avviso quantità modificate.
- Quattro test di regressione aggiunti. Collaudo v0.8: 27 verifiche confermate dall'utente.
- Foto PDF e verifica puntuale ricette ancora da chiudere; release candidata, non stabile.

## 0.8.0

- Manifest PWA, icone PNG Home e metadati iOS; service worker con precache integrale versionata per hash della build.
- Stato rete/offline, aggiornamento su conferma e conservazione cache precedenti per schede aperte.
- Nessuna modifica allo schema o ai dati. Collaudo v0.7: 24 test confermati dall'utente.
- Quattro test statici PWA e verifica build; installazione e offline reali iPhone da collaudare.

## 0.7.0

- Backup JSON integrale di tutti gli 11 archivi e verifica preventiva di formato, dati e riferimenti.
- Ripristino sostitutivo atomico con copia di sicurezza richiesta e controllo modifiche concorrenti.
- Sei nuovi test di validazione; collaudo v0.6: 28 test confermati dall'utente.

## 0.6.0

- Misurazioni corporee: 12 parametri facoltativi, data, note, modifica/eliminazione, storico e grafici per parametro.
- Variazioni dalla prima e precedente misura valida; filtri temporali grafico; dati mancanti non trattati come zero.
- Persistenza locale, una rilevazione per data, controllo concorrenza, schema invariato.
- Sei nuovi test di logica. Collaudo v0.5.1: tutti i 31 test confermati dall'utente.

## 0.5.1

- Selezione ricette in Cucina mediante menu a tendina nativo, con aggiunta immediata e possibilità di selezionare ulteriori ricette.
- Ricette già selezionate escluse dal menu; rimozione e quantità modificabili come prima. Nessuna modifica al database, alla lista spesa o alle scorte.
- Collaudo visuale iPhone e selezione multipla da confermare.

## 0.5.0

- Sessioni cucina, selezione ricette/versioni, porzioni previste, modifica prima dell'avvio e annullamento.
- Lista spesa aggregata con conversioni kg/g e l/ml, esclusioni, spunte, voci manuali e copia.
- Completamento individuale con quantità effettive e carico atomico freezer; nessun pasto creato automaticamente.
- Sei nuovi test di logica. Collaudo v0.4: 15 test confermati dall'utente.

## 0.4.0

- Calendario manuale pranzo/cena, pasti freezer/freschi/liberi, modifica e rimozione.
- Conferma esplicita, scarico FIFO atomico, annullamento sullo stesso lotto, revisione anti-concorrenza.
- Indicatori freezer collegati ai pasti programmati; panoramica settimanale.
- Sei nuovi test di logica; schema IndexedDB invariato. Collaudo v0.3: 10 test confermati dall'utente.

## 0.3.0

- Freezer: lotti datati, carichi, scarichi, rettifiche, storico e indicatori derivati per ricetta.
- Operazioni atomiche IndexedDB con identificativo univoco e blocco saldo negativo.
- Cinque nuovi test di logica inventario; schema database invariato.
- Calendario operativo e consumo FIFO automatico rinviati alla v0.4.
- Utente conferma visualizzazione delle 20 ricette v0.2; altri test manuali ricettario ancora da svolgere.

## 0.2.0

- Importazione 20 ricette, ricerca, filtri, dettaglio, modifica e versioni, duplicazione e archiviazione.
- Foto locali opzionali; immagini originali ancora da integrare.
- Test dataset e ricalcolo. Vedi RELEASE_0.2.md.

## 0.1.0 — 2026-12-01

- Baseline Master v1.0, D01–D06 approvate.
- Shell React/TypeScript/Vite, tema scuro, cinque schermate, calendario iniziale e navigazione.
- Modello dati e inizializzazione IndexedDB v1, senza scorte o ricette fittizie.
- Test unitari del calendario. Funzionalità gestionali rinviate alle versioni già approvate.
- Configurazione di pubblicazione GitHub Pages mediante GitHub Actions; nessuna modifica funzionale.

