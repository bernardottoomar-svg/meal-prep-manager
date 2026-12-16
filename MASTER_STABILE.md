# Meal Prep Manager — consolidamento Master 1.0

**Versione 1.3.0 approvata per il rilascio (16/12/2026); promozione dopo CI e deploy Pages riusciti.**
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


## Addendum approvato v1.3.0 — Colazioni e spuntini (16/12/2026)

**Stato: collaudo REV. 6 approvato; rilascio autorizzato.**

| Requisito | Decisione approvata |
|---|---|
| CS01 / R01–R03 | Due famiglie nel Ricettario: 25 pasti principali e 15 nuove ricette CS-01–CS-15, dolci/salate, 6 porzioni base, unità di porzione esplicita, macro stimati, istruzioni originali. Dati personali e storico preservati. Nuove ricette personali assegnabili a una famiglia. |
| CS02 / C01–C05 | Cinque slot per giorno, nell'ordine Colazione, Spuntino mattutino, Pranzo, Spuntino pomeridiano, Cena; 35 settimanali. Inserimento manuale e facoltativo, filtro famiglia predefinito disattivabile, fresco/libero/scorte, spostamento/consumo/annullamento invariati. |
| CS03 / F01–F05 | Unico database e inventario, indicatori e ricette separati visivamente per famiglia. Una busta/porzione è l'unità gestionale, non il singolo pezzo. FIFO, impegni virtuali, saldo e storico invariati. |
| CS04 / P01–P05 | Sessioni miste, selettore per famiglia; default 5 o 6 secondo scheda, liste aggregate per equivalenza e unità compatibili, carico delle sole porzioni realmente congelate. |
| CS05 / RL01–RL14 | Calibrazione massiva pasta/riso/cous esclusivamente per pasti principali, anche nel calcolo sottostante. Colazioni/spuntini: revisione individuale, porzioni proporzionali, stime per differenza, profili nutrizionali condivisi, versionamento e Master Excel distinti per famiglia con import coerente al perimetro scelto. |
| CS06 / T01–T08 | Schema IndexedDB 1, undici archivi, nomi/chiavi/identità PWA invariati; aggiornamento atomico e append-only dei soli ID mancanti. Nessun reset o dato operativo sintetico. Backup precedenti validi; nuovi backup con 5 slot validi in v1.3; T0 volontario e protetto ripristina 40 schede senza scorte. |
| CS07 / M01–M03 | Sezione Misure non modificata; nessun piano generato automaticamente, nessun servizio a pagamento. |

Fonte nuove ricette: Colazioni.zip (15 PDF CS-01–CS-15, forniti dall'utente). Le 15 immagini illustrative CS sono autorizzate esplicitamente dall’utente per la pubblicazione, con dichiarazione di diritto di utilizzo; foto delle 25 originali mantenute. Le denominazioni delle uova sgusciate con quantità in grammi sono uniformate, con conteggi indicativi originali nelle note. Macro originali stimati, non ricalcolati. Per modifiche individuali con profilazione mancante, il Lab richiede di completare il profilo condiviso come in v1.2.

Collaudo candidato: 88/88 test automatici (78 regressioni + 10 nuove verifiche, incluse transazioni IndexedDB simulate e round-trip Excel reale), type-check/build/cache riusciti localmente. Vedere RELEASE_1.3.0.md. CI GitHub Actions 49838033651 sul commit applicativo 180bf6d0714e1abda8ba93e07dab03832b31f107: 88/88 test, type-check/build e artefatto 17019496742 confermati, nessun deploy. Collaudo Safari/iPhone da completare prima della promozione.

### Revisione candidata 1.3.0 RC2 — Piano (16/12/2026)
Correzione regressioni C01–C05: editor contestuale nella scheda scelta, conferma di annullamento consumo interna anziché popup nativo (potenzialmente soppresso da alcuni contenitori browser), esiti/errori nella scheda. Nessuna modifica ai requisiti, alla logica FIFO, alle transazioni, alle chiavi o al formato del backup. Versione stabile resta 1.2.3. 89 test automatici e build riusciti; browser locale: cena e spuntino senza salto iniziale, annullamento pasto libero e ripristino scorta colazione 6→5→6. Safari/iPhone da ricollaudare; vedere RELEASE_1.3.0.md.

### Accettazione e promozione v1.3.0 — REV. 6 (16/12/2026)
L'utente ha confermato che tutte le funzioni del collaudo isolato funzionano e autorizzato il rilascio definitivo, incluse le 15 foto CS (diritto di utilizzo dichiarato). Oltre ai requisiti CS01–CS07, sono approvate le seguenti rifiniture:
- CS01: foto CS aggiunte senza sostituire le foto personalizzate; note nascoste nell'interfaccia, dati/versioni e backup preservati.
- CS02/CS03: quantità multiple intere per colazioni/spuntini, anche al consumo; pasti principali a una porzione. Consumo su più lotti FIFO, storno dei medesimi movimenti, gestione atomica e backup compatibile con dati legacy. Icone distinte per slot e famiglia. Editor contestuale nella scheda scelta; consumo, storno e rimozione diretti. Ripristino dell'ultimo pasto rimosso nella stessa schermata, se lo slot è libero.
- CS04: lista con spunte individuali, complete e per reparto, esclusioni preservate. Vista Cucina separata, avvio facoltativo, completamento diretto con porzioni prodotte/congelate e data effettiva; caricamento una sola volta e chiusura automatica. Conferme per annullamenti delle preparazioni aperte mantenute.
- CS06: conservati nome DB meal-prep-manager, schema 1, undici archivi, manifest, icona, prefisso cache, origine GitHub Pages e formato backup. Nessuna cancellazione o T0 automatico. I file, le fixture e la guida di collaudo privati sono esclusi dalla build pubblica.
- Verifiche: 99/99 test automatici nel collaudo REV. 6 e nella build produzione, inclusi migrazione v1.2.3 con tutti gli archivi, assenza di doppio scarico, recupero pasto e protezione degli slot, quantità effettive e spunte massive. Browser locale verificato con dati sintetici; conferma funzionale finale su iPhone dichiarata dall'utente. Il sorgente promuove le funzionalità della REV. 6, senza identità/fixture di collaudo. Deploy tramite workflow Pages solo dopo validazione del commit.
