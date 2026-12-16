# Meal Prep Manager — consolidamento Master 1.0

**Versione applicativa stabile attuale: 1.2.3 (16/12/2026).**
Data: 01/12/2026. App 1.0.0. Addendum al documento Master v1.0 approvato (conservato nel progetto); non sostituisce né modifica i requisiti D01–D06.
 
| Requisiti | Esito funzionale |
|---|---|
| R01–R03 | Ricerca, categorie, creazione, modifica/versioni, duplicazione, archiviazione, valutazione, ricalcolo anche intervalli; 20 schede originali, 156 righe, 80 macro stimati, 100 passaggi, 20 immagini. |
| F01–F05 | Lotti datati, movimenti, rettifiche, FIFO, indicatori fisici/impegni/liberi/carenze per ricetta; storico preservato. |
| C01–C05 | Calendario manuale lun–dom, pranzo/cena, una porzione, fresco/libero senza scarico, spostamento in slot libero, conferma e annullamento atomici. |
| M01–M03 | 12 parametri facoltativi, una rilevazione per data, storico, grafici, variazioni prima/precedente e confronto 30 giorni. |
| P01–P05 | Sessioni, lista aggregata con unità compatibili, reparti suggeriti, esclusioni, spunte, voci manuali, copia, avviso cambi quantità, carico effettivo. |
| T01–T08 | Test funzionali confermati dall'utente nelle iterazioni; 18 verifiche finali v0.9.2 confermate. |
 
Architettura invariata: React/TypeScript/Vite, IndexedDB schema 1 (11 archivi), PWA HTTPS GitHub Pages, cache offline, italiano, tema scuro/verde, calendario iniziale. Backup manuale JSON non cifrato, import sostitutivo validato e atomico. Reset T0 approvato: backup preventivo, riepilogo, parola RESET, conferma; ripristina 20 originali e azzera dati operativi e preferenze. Mai automatico. Catalogo aggiornato su conferma append-only, preserva versioni e personalizzazioni.
 
Limiti: stime macro da PDF non ricalcolate; reparti euristici; riepilogo nutrizionale settimanale facoltativo non implementato; nessun cloud sync; iOS può eliminare storage; hosting gratuito subordinato alle condizioni del servizio. Test automatici principalmente di logica e build, non browser end-to-end. Nessuna scadenza alimentare dedotta automaticamente.
 
Evoluzione approvata v1.1: rotazione per anzianità dei lotti, suggerimenti manuali, impegni virtuali; non inclusa in 1.0. Vedere ROADMAP_1.1.md. V1.2 riepilogo macro resta proposta.

## Addendum approvato v1.1
La nuova interfaccia chiara bianco/lilla/fucsia/viola sostituisce il tema scuro. Riepilogo FIFO fisico e suggerimenti al netto degli impegni virtuali; scelta e conferma del consumo sempre manuali. Nessun dato operativo aggiunto o modificato dal calcolo priorità. Vedi RELEASE_1.1.md.

## Addendum approvato v1.2 — Recipe Lab
RL01–RL14 approvati dall'utente. Vedere RELEASE_1.2.md per implementazione, limiti e collaudi. La fonte delle ricette originali resta il catalogo verificato; il Master Excel esportato consente revisioni quantitative senza riscrivere i PDF. Profili nutrizionali centrali e modificabili; stime per differenza rispetto ai macro storici. Nuove versioni append-only; nessun cambio dei riferimenti operativi esistenti. Dashboard nutrizionale rinviata; Mastery System e Wrapped da progettare.

## Addendum approvato v1.2.3 — Pulizia UX (16/12/2026)
UX01–UX06 approvati: Recipe Lab in fondo al ricettario, rimozione riga versione/sottotitolo e stato database positivo dall'intestazione (versione in Impostazioni, errori e aggiornamento ancora visibili); Scorte come nome della sezione F01–F05 e Dalle scorte nel Piano; rimozione didascalie richieste in Scorte e Misure; sessioni cucina annullate non visibili, ma conservate in IndexedDB e backup. Le sessioni parzialmente completate rimangono consultabili. Nessuna modifica alle operazioni F/C/M/P, alla pianificazione manuale, alle versioni ricetta, agli identificativi freezer o allo schema 1. Consultare RELEASE_1.2.3.md per il collaudo.

### Accettazione v1.2.3
Accettazione confermata dall'utente il 16/12/2026: 18/18 verifiche funzionali su iPhone superate (9 aggiornamento e grafica, 6 regressione, 3 sicurezza). 78/78 test automatici superati; build e deploy GitHub Pages confermati dal workflow 49730645399. Baseline applicativa dcf4b0bbf9aff548d5b959b149df6b093cbf8ae3. Versione 1.2.3 approvata come stabile; nessun reset, migrazione o modifica al codice per l'accettazione.
