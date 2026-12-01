# v0.3.0 — Freezer

- Inventario iniziale vuoto, senza scorte presunte.
- Carico lotto con data obbligatoria non futura, ricetta/versione e porzioni intere.
- Carico, scarico e rettifica manuali per lotto, con motivo; storico dei movimenti, lotti esauriti consultabili.
- Saldi derivati dai movimenti, transazioni atomiche, identificativo operazione univoco, nessun saldo negativo.
- Indicatori pronti, programmati, liberi, da preparare calcolati per ricetta. Pianificazione effettiva non ancora disponibile.
- Schema IndexedDB invariato; ricette esistenti preservate. Nessuna migrazione distruttiva.
- FIFO predisposto nella logica, applicazione automatica alla conferma consumo nella v0.4.
- Test: 5 nuove verifiche pure; test effettivi IndexedDB e iPhone da eseguire. Backup non ancora disponibile: evitare dati insostituibili e cancellazione dati Safari.
- v0.2: utente conferma presenza delle 20 ricette; modifica, archiviazione e persistenza non ancora confermate. Foto originali ancora da integrare.
