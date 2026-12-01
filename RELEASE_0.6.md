# v0.6.0 — Misurazioni corporee

- Collaudo v0.5.1: tutti i 31 test confermati dall'utente.
- Peso in kg, petto, vita, addome, fianchi, bicipiti, cosce e polpacci bilateralmente in cm, massa grassa in percentuale. Tutti i singoli campi facoltativi, almeno uno richiesto. Note facoltative.
- Inserimento, modifica ed eliminazione con conferma; una rilevazione per data, date future bloccate, valori decimali con virgola o punto. Nessun dato dimostrativo o personale importato.
- Storico, ultima misura per parametro con relativa data, grafici SVG con asse temporale, periodi 30/90/365 giorni o tutto, differenze dalla prima e precedente misura valida sullo storico intero. Massa grassa: variazioni in punti percentuali.
- Scelte implementative: una rilevazione al giorno modificabile, grafico a scala verticale adattiva dichiarata, variazioni senza giudizi automatici positivi/negativi. Eliminazione definitiva con conferma.
- IndexedDB invariato; nessun invio di dati corporei a GitHub o server. Test di logica aggiunti; collaudo UI e persistenza Safari da svolgere.
- Backup, offline, foto originali e classificazione avanzata ingredienti ancora aperti.
