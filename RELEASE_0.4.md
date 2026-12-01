# v0.4.0 — Piano alimentare

- Collaudo v0.3: tutti i dieci test confermati dall'utente.
- Piano manuale settimanale, uno slot pranzo e uno cena al giorno, una porzione per slot. Nessuna generazione automatica.
- Pasti da freezer, freschi con ricetta o descrizione, liberi con descrizione. Modifica/rimozione solo di pasti programmati.
- Impegni per ricetta anche oltre disponibilità; nessuno scarico fino alla conferma. I pasti passati non confermati restano programmati.
- Conferma consentita dalla data del pasto; FIFO per data lotto, versione reale conservata. Nessun movimento per fresco/libero.
- Annullamento restituisce la porzione al lotto originale, riporta il pasto a programmato. Transazioni atomiche e revisione per evitare doppie operazioni e modifiche concorrenti.
- Schema IndexedDB invariato; nuovi campi opzionali del pasto. Test automatici di logica, test transazionali su Safari ancora da svolgere.
- Decisioni implementative: blocco conferma dei pasti futuri; un pasto fresco può essere descritto anche senza ricetta. Confermare con utente durante collaudo.
- Backup e offline non ancora implementati. Foto originali ancora da integrare.
