# v0.5.0 — Preparazioni e spesa

- Sessioni datate con più ricette, quantità previste modificabili prima dell'avvio; versioni ricette conservate.
- Lista automatica per ingrediente normalizzato e unità compatibile; kg/g e l/ml convertiti, quantità non determinate separate, facoltativi indicati. Nomi diversi non unificati senza equivalenza verificata. Lista basata sulle quantità previste, non sulle quantità effettive.
- Spunte, esclusioni per sessione e preferenze per liste future, voci manuali, copia testuale. La preferenza futura non cambia retroattivamente le liste esistenti.
- Completamento per ricetta con data effettiva, prodotte e congelate, anche zero. Solo congelate generano un lotto e un movimento atomico, con ID deterministico anti-duplicazione. Annullamento delle sole preparazioni aperte; lotti già prodotti restano invariati.
- Nessuna modifica automatica del calendario. Schema IndexedDB invariato.
- Scelte implementative: modifica sessione prima dell'avvio, liste chiuse in sola lettura, nessuna cancellazione dello storico. Nessuna classificazione per reparto ancora: nomi normalizzati e unità conservate.
- Sei test di logica aggiunti; transazioni e UI su iPhone da collaudare. Backup, offline e foto originali ancora aperti. v0.4: tutti i 15 test confermati dall'utente.
