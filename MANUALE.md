# Manuale utente — Meal Prep Manager 1.0
 
## Installazione e aggiornamenti
Apri https://bernardottoomar-svg.github.io/meal-prep-manager/ in Safari. Esporta un backup prima di installare. Condividi → Aggiungi alla schermata Home (apri come app web se proposto). Apri online e verifica Offline pronto. Se l'archivio della Home è distinto, importa il backup. Per aggiornare apri la PWA online e seleziona Aggiorna app quando disponibile; salva prima le modifiche. Non cancellare cache o dati.
 
## Le cinque sezioni
- Ricette: ricerca e filtri, apri scheda, modifica porzioni per vedere dosi scalate. Creazione, modifica, duplicazione, archiviazione e valutazione facoltativa. Le versioni storiche restano disponibili. Se appare l'avviso ricettario verificato, nelle impostazioni prepara aggiornamento e backup, verifica il file, conferma. Le ricette personalizzate non sono sovrascritte.
- Scorte: aggiungi lotti con data e porzioni, rettifica tramite movimenti. Pronti = fisici; programmati = impegni anche non coperti; liberi e carenze calcolati per ricetta. Consumo FIFO.
- Piano: scegli settimana, giorno e slot. Inserisci manualmente un pasto dalle scorte, fresco o libero. Programmare non scarica porzioni. Conferma solo quando consumato; annullamento ripristina il lotto. Sposta pasti non consumati in slot liberi.
- Cucina: nuova sessione, seleziona ricette dal menu, indica porzioni e salva. Lista aggregata, reparti indicativi, spunte, esclusioni, aggiunte e copia. Avvia la cucina; completa singole ricette inserendo quantità prodotte e congelate effettive e data. Solo congelate caricano le scorte.
- Misure: nuova rilevazione, data e almeno un parametro, note facoltative. Storico editabile; grafici e confronti per parametro. Campi vuoti non valgono zero.
 
## Backup e reset
Impostazioni → Esporta backup JSON. Verifica la presenza nell'app File, conserva privatamente (non cifrato). Per importare seleziona file, leggi anteprima, esporta copia attuale, verifica e conferma sostituzione. Non unisce archivi. Chiudi altre schede durante ripristino.
 
Per partire da T0: esporta e conserva backup, apri Ripristina dati iniziali (T0), scarica copia richiesta, verifica riepilogo, spunta verifica, scrivi RESET, conferma. Dopo ricarica: 25 ricette iniziali con foto; freezer, calendario, cucina, misure e preferenze personali azzerati. Il reset è volontario e non richiesto per aggiornamenti futuri. Se necessario ripristina il backup precedente.
 
## Limiti
Primo accesso e aggiornamenti online; offline dopo cache pronta. Backup periodici necessari perché iOS può eliminare dati. Nessuna sincronizzazione automatica. Macro stimati dalle schede, non dieta prescritta. Non usare l'anzianità come garanzia di sicurezza alimentare.

## Novità v1.1
In Scorte, Priorità di consumo ordina tutte le ricette con saldo fisico positivo per il lotto più vecchio, anche quando interamente impegnato. Apri una riga per vedere i lotti. In Piano, scegli Dalle scorte: i suggerimenti ordinano il primo lotto con porzioni libere dopo gli impegni virtuali FIFO, escludendo il pasto che stai modificando. Puoi scegliere qualsiasi ricetta disponibile nel menu; nessun suggerimento crea pasti o movimenti. Giorni trascorsi non sono scadenze. Nuovo tema chiaro; l'icona Home può restare quella precedente per cache iOS: non disinstallare per cambiarla.

## Patch 1.1.1
Icone Home con nuovi percorsi. iOS può conservare l'icona originaria di una PWA già installata: non rimuovere l'app senza aver esportato e verificato un backup. L'anzianità del lotto usa le diciture compatte Da oggi, Da 1 giorno, Da N giorni, riferite alla data di preparazione.

## Recipe Lab (v1.2)
Apri una ricetta → Personalizza ricetta. Cursori in grammi e quantità numeriche per porzione; cambia le porzioni da preparare per il totale, salva come nuova versione. I valori sono una stima per differenza dai macro della versione attiva. Se manca un profilo per un ingrediente modificato, completa il database e ripeti. Per quantità q.b. usa l'editor normale. Le versioni storiche si consultano da Versioni, ripristino come nuova versione. Regola grammature: scegli pasta/riso/cous cous, anteprima, escludi ricette, backup verificato e applica. Database nutrizionale: valori per unità e quantità di riferimento, fonte obbligatoria. Master Excel: esporta, modifica quantità nel foglio Composizione e valori nel foglio Ingredienti, conserva identità/versioni e tutte le righe; reimporta, anteprima, backup e conferma. Nessuna modifica automatica ai PDF o ai lotti esistenti. Il backup JSON resta la copia completa, il Master Excel non contiene dati operativi o foto.

## Patch 1.2.1
Importa il Master: se identico appare Nessuna modifica rilevata e non è richiesto backup. Se modificato, verifica differenze, esporta backup e conferma che sia presente in File; applica solo le ricette selezionate e tutti i profili mostrati. File errato invalida l'anteprima precedente. Se dati cambiati dopo backup, esportalo nuovamente. Nessun reset necessario.

## Patch 1.2.3
Recipe Lab si trova in fondo al Ricettario. La versione è visibile in Impostazioni. Le sessioni annullate non compaiono in Cucina ma restano nei backup; nessun reset necessario.


## Novità v1.3.0
 Ricettario con schede Pasti principali e Colazioni e spuntini, filtri dolce/salato e sei porzioni di base per le nuove CS. Piano con cinque slot facoltativi per giorno; suggerimenti per famiglia, pulsante per mostrare altre ricette. Scorte e lista per ricetta raggruppate; una porzione è una busta, anche se contiene più pezzi. Cucina: selezione mista, default della scheda. Recipe Lab: Regola grammature disponibile solo nei pasti principali, personalizzazione individuale anche nelle CS; esegui esportazione/reimportazione Excel dalla famiglia corretta. Profili nutrizionali condivisi. Nessun reset per aggiornare. T0 volontario ripristina 40 ricette. Conserva un backup precedente e non importare nuovi slot in una versione meno recente.


Aggiornamento: esporta un backup JSON dall'app di produzione prima di premere Aggiorna app. Non disinstallare, non usare T0. Dopo l'aggiornamento controlla Impostazioni (1.3.0), il nuovo ricettario (40 originali oltre alle personali) e le scorte già presenti.

Piano: scegli il pasto e salva nella sua scheda; per colazioni e spuntini seleziona il numero di porzioni, modificabile al consumo. Registra consumo e Annulla consumo sono diretti, con scarichi/storni FIFO atomici; Rimuovi libera l'impegno senza modificare le scorte fisiche, Ripristina pasto recupera l'ultima rimozione durante la permanenza del Piano, se lo slot è libero. Prima di rimuovere un pasto consumato, annulla il consumo.

Preparazioni: crea una sessione mista. Lista spesa permette Spunta tutto, Togli tutte le spunte, Spunta reparto e modifica individuale; Gestisci lista mostra le opzioni avanzate. In Cucina inserisci porzioni prodotte, congelate e data, quindi Completa e carica N porzioni; con zero congelate Completa preparazione non genera carichi. Segna in cucina è facoltativo. La sessione termina automaticamente al completamento delle ricette. Annullamenti delle preparazioni aperte richiedono conferma.

Ricettario: 15 nuove foto CS autorizzate e disponibili offline; non sono mostrate le note ricetta, conservate nello storico/backup. Note dei pasti e misure rimangono.
