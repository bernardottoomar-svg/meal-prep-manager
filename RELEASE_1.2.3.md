# Meal Prep Manager 1.2.3 — Pulizia interfaccia
16/12/2026 · modifiche UX approvate dall'utente.

## Novità
- Nel Ricettario, il pannello Recipe Lab (Regola grammature, Database nutrizionale, Master Excel) è dopo elenco e filtri.
- Eliminata la riga tecnica (versione, Recipe Lab e stato database positivo). Versione nelle Impostazioni; gli errori effettivi e il pulsante Aggiorna app restano visibili.
- Scorte sostituisce Freezer nell'interfaccia e Dalle scorte nel Piano. Rimosse le didascalie richieste.
- Cucina non mostra sessioni interamente annullate, nemmeno subito dopo l'annullamento. I record restano nei dati/backups; le sessioni con ricette completate restano visibili.

## Compatibilità
Nessun cambio schema IndexedDB, store, chiavi, identità PWA, catalogo, calcoli o transazioni operative. La cache è versionata per hash della build come prima. Nessun reset richiesto.

## Verifiche automatiche
78/78 test passati localmente (72 preesistenti e 6 nuovi); type-check, build Vite e generazione service worker completati. Test statici UX e filtro sessioni senza mutazione; non sostituiscono il collaudo su iPhone. Warning Vite di dimensione bundle, non bloccante.

## Collaudo iPhone
Prima dell'aggiornamento: esporta backup JSON e verifica il file; non disinstallare, non cancellare cache/dati. Apri online e usa Aggiorna app quando disponibile.
1. In Impostazioni compare 1.2.3; scompare la riga tecnica dall'intestazione.
2. Ricettario: ricerca, filtri, 25 schede originali (più eventuali personalizzate); Recipe Lab dopo l'ultima ricetta.
3. Regola grammature: apri, genera anteprima senza applicarla; database nutrizionale e Master Excel ancora accessibili.
4. Scorte: nome, indicatori senza didascalia, lotti e saldi preesistenti.
5. Piano: Dalle scorte, scelta manuale; programma senza scarico, rimuovi il pasto di prova.
6. In un pasto di prova già consumabile, conferma e annulla; verifica saldo del lotto invariato alla fine.
7. Misure: storico e grafici presenti, didascalia rimossa.
8. Cucina: sessioni esistenti non annullate visibili; annulla una sessione di prova e verifica scomparsa immediata.
9. Lista spesa e sessioni completate ancora accessibili.
10. Chiudi e riapri, verifica i dati precedenti; prova modalità aereo dopo cache pronta.
11. Esporta nuovo backup e verifica che sia salvato in File; ripristino solo se necessario, non sullo storico reale per prova.

## Stato finale — STABILE
Accettazione confermata dall'utente il 16/12/2026: 18/18 verifiche funzionali su iPhone superate (9 aggiornamento e grafica, 6 regressione, 3 sicurezza). 78/78 test automatici superati; build e deploy GitHub Pages confermati dal workflow 49730645399. Baseline applicativa dcf4b0bbf9aff548d5b959b149df6b093cbf8ae3. Versione 1.2.3 approvata come stabile; nessun reset, migrazione o modifica al codice per l'accettazione.
