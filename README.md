# Meal Prep Manager — v0.1.0

App personale per la gestione del meal prep. Primo rilascio sorgente, conforme alla fase v0.1 del Master v1.0 (01/12/2026). Non è ancora l'MVP né una PWA installabile.

## Avvio in Windows / macOS / Linux

1. Estrarre lo ZIP in una cartella. Installare Node.js 22 (almeno 22.16) con npm, se non presente.
2. Aprire il terminale nella cartella che contiene package.json.
3. Eseguire npm install (richiede accesso a npm).
4. Eseguire npm run dev. Aprire l'indirizzo localhost indicato da Vite nel browser.
5. Eseguire npm test per i test automatici, npm run build per type-check e build e npm run preview per provare la build.

Non aprire index.html con doppio clic: i file TSX devono essere compilati. Il pacchetto contiene i sorgenti, non le dipendenze o una build pronta. Il primo npm install genera il lockfile: conservarlo nel repository e usare poi npm ci.

## Pubblicazione GitHub Pages

In Settings > Pages, scegliere GitHub Actions. Il workflow .github/workflows/pages.yml esegue installazione, test, type-check e build prima di pubblicare dist. Si avvia a ogni push su main o manualmente dalla scheda Actions. Non è previsto un server applicativo. Non pubblicare backup, misurazioni o dati personali.

## Funzioni presenti

- Calendario iniziale con settimana reale del dispositivo, selezione del giorno, settimane precedenti/successive e ritorno a oggi.
- Navigazione fra cinque sezioni, tema scuro, stati vuoti, interfaccia responsive e pannello impostazioni.
- Schema IndexedDB versione 1 con 11 object store; inizializzazione delle preferenze, lettura di ricette e pasti. Nessun dato di esempio viene inserito nel database.
- Tipi TypeScript per le entità future. Moduli separati per schermata, calendario e persistenza.
- I controlli delle funzioni non ancora sviluppate sono disabilitati e riportano la versione prevista.

## Limiti espliciti

Importazione delle 20 ricette (v0.2), modifica delle ricette, inventario con lotti (v0.3), pianificazione e conferma dei consumi (v0.4), preparazioni/spesa (v0.5), misure (v0.6), backup (v0.7), manifest e service worker (v0.8) non ancora implementati. Le schermate di freezer, misure e cucina sono stati vuoti progettuali. Il database è predisposto, non garantisce ancora le regole gestionali: saranno implementate nelle transazioni dei rispettivi moduli. Non inserire dati personali fino alla verifica di backup e ripristino.

## Verifiche

Vedi TEST_REPORT.md e la scheda Actions. La compilazione completa deve essere verificata dal workflow. Nessun test su iPhone ancora eseguito.

## Prossimo rilascio

v0.2: strutturare le 20 schede PDF originali (con fotografie), verificare ingredienti, unità e macro, aggiungere importazione iniziale idempotente e operazioni ricettario. Conservare il Master v1.0 e questo pacchetto come baseline.

## Versione stabile 1.0.0

[Applicazione](https://bernardottoomar-svg.github.io/meal-prep-manager/) · [Master consolidato](MASTER_STABILE.md) · [Manuale](MANUALE.md) · [Note rilascio](RELEASE_1.0.md) · [Roadmap v1.1](ROADMAP_1.1.md).

[Novità v1.1](RELEASE_1.1.md): rotazione FIFO e design chiaro.

[Recipe Lab v1.2](RELEASE_1.2.md): personalizzazione, versioni, Master Excel.

[Pulizia interfaccia v1.2.3](RELEASE_1.2.3.md): Scorte, Recipe Lab in fondo, sessioni annullate nascoste.


[Rilascio v1.3.0](RELEASE_1.3.0.md): colazioni e spuntini, 40 ricette con foto, cinque slot giornalieri, quantità multiple e flusso smart. Collaudo REV. 6 approvato dall’utente; aggiornamento tramite GitHub Pages, senza reset.
