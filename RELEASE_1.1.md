# v1.1.0 — Rotation & Design Update

Approvazione utente: rotazione per data minima, riepilogo freezer, suggerimenti al netto degli impegni, palette bianco/fucsia/viola. Baseline 1.0 commit 471655e535b512557170c13055a83d14c99a143d. 
Calcolo puro: saldo di ogni lotto dai movimenti, esclusione saldi non positivi, ordinamento data e ID; impegni freezer planned (anche scaduti) allocati virtualmente dal lotto più vecchio. Freezer mostra priorità fisica e primo lotto libero; calendario esclude il pasto in modifica e mostra solo ricette non archiviate con porzioni libere, ordinate per data minima libera. In parità ID ricetta. L'allocazione non è prenotazione fisica né vincolo per il consumo: conferma FIFO esistente resta invariata. Ricette senza disponibilità rimangono nel menu; nessun pasto generato automaticamente. Aggiornamento su caricamento schermate e dopo operazioni locali; altre schede contemporanee richiedono riapertura. Anzianità in giorni calendario, non scadenza.
 
Design: fondo #F8F5FC, superfici #FFFFFF, viola #7928FF, fucsia #E900AD, azioni #C00090 per contrasto con bianco, testo #241536. Tutte le cinque sezioni, form, grafici, impostazioni, navigazione, manifest e icone. Rosso/ambra conservati per errori/avvisi. iOS può mantenere vecchia icona Home; non rimuovere l'app. Nessuna migrazione: il campo storico theme:'dark' resta nel backup schema 1 come metadato legacy, CSS chiaro fisso. Backup, T0 e catalogo invariati salvo versione. Collaudo iPhone necessario; nessuna affermazione di conformità WCAG completa.

## Accettazione — 02/12/2026
Tutti i 28 test utente confermati. Workflow 46747067980 riuscito. Versione stabile accettata.
