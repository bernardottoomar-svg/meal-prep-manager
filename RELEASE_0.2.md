# v0.2.0 — Ricettario

- Collaudo v0.1: sette verifiche iPhone confermate dall'utente.
- Importazione iniziale idempotente di 20 ricette, ID R01–R20, database schema invariato.
- Ingredienti e macro dalle schede originali, procedimenti e conservazione in forma sintetica, non trascrizione integrale. Macro riportati come stime delle schede, non ricalcolati da valori nutrizionali esterni.
- Ricerca, filtri, dettaglio, ricalcolo dosi, aggiunta, modifica, duplicazione, archiviazione e ripristino. Le modifiche creano nuove versioni.
- Foto: caricamento locale facoltativo; le foto originali dei PDF non incluse in questa pubblicazione. Nessuna foto sostitutiva inventata.
- Quantità q.b. e intervalli non numerici conservati come testo; non riscalati. Nomi normalizzati conservativamente; reparti e equivalenze avanzate da completare con la picklist v0.5.
- Test automatici: calendario, struttura del dataset, scalatura, versioni, normalizzazione. Test di persistenza e operazioni ricettario da collaudare su iPhone. Backup e offline ancora da implementare.
- Non sono stati aggiunti dati personali o scorte.
