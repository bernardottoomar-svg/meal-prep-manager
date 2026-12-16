# Meal Prep Manager 1.3.0 — Colazioni e spuntini
16/12/2026 · collaudo REV. 6 approvato, rilascio definitivo autorizzato.

## Modifiche
- Ricettario: 40 originali totali (25 R + 15 CS), filtro famiglia, dolce/salato, 6 porzioni base e unità di porzione secondo PDF. 15 foto CS autorizzate dall’utente per il rilascio pubblico; tutte le 40 originali illustrate.
- Piano: Colazione, Spuntino mattutino, Pranzo, Spuntino pomeridiano, Cena in ogni giorno (35 slot/settimana). Suggerimenti per famiglia con opzione mostra altre ricette; conferma, rimozione, spostamento e storno manuali.
- Scorte: due gruppi di indicatori e ricette, inventario unico, FIFO e lotti invariati. Quantità intere di porzioni/buste. Nessuna scorta creata dall'import.
- Cucina: sessioni miste, menu per famiglia, porzioni predefinite da scheda, lista aggregata invariata, carico reale.
- Recipe Lab: calibrazione massiva esclusa per ogni ricetta CS e personale della famiglia colazioni; modifica individuale e database nutrizionale condivisi; Master Excel esportato/importato per famiglia. Identità e quantità delle altre ricette rimangono inalterate.
- Compatibilità: IndexedDB schema 1, stesso nome e stessi 11 store, stessa chiave data/slot; vecchi slot intatti. Import append-only dei soli identificativi mancanti con marker v130, in transazione; nessun reset automatico. Il backup v1.2.3 rimane importabile, ma un backup con slot nuovi non va importato nella vecchia app. T0 richiede backup e conferma e ripristina 40 ricette.

## Verifiche locali
- Baseline 1.2.3: 78/78 test, ricostruita dai file del commit 4931584c95afef6fb3f10e5254ea6b4417482360.
- v1.3.0: 88/88 test (78 esistenti, con aggiornamento delle sole asserzioni di versione; 9 nuovi di dominio e 1 integrazione IndexedDB).
- Integrazione IndexedDB simulata (fake-indexeddb, solo dev): inizializzazione da snapshot precedente con ricette versionate, lotti, movimenti, piano, preparazioni, lista, misure e impostazioni; confronto record per record, ripetizione idempotente, cucina mista, produzione effettiva, cinque pasti, FIFO e storno, spostamento, backup/import e round-trip workbook separato.
- Type-check, bundle Vite e service worker completati. Warning di dimensione bundle già presente nella baseline, non bloccante. Nessun test automatico indebolito.
- CI GitHub Actions 49838033651 conclusa con successo sul commit applicativo 180bf6d0714e1abda8ba93e07dab03832b31f107: 88 test, 88 passati, 0 falliti; build e service worker completati, artefatto di validazione 17019496742 (non pubblicato), digest SHA-256 0c10b575f6e1003665aed754e05c322ba36993057686f81d8bd83a3ab10ea907.
- Chrome reale non disponibile nell'ambiente locale; i test IndexedDB non sostituiscono il collaudo UI/Safari su dispositivo. La CI del ramo esegue npm ci, test e build, senza autorizzazioni Pages o deploy.

## Collaudo iPhone prima del rilascio (su ambiente isolato o dopo approvazione del deploy)
Esporta backup JSON verificato prima di qualsiasi aggiornamento; non disinstallare, non cancellare cache/dati, non usare T0 per aggiornare. Preferire archivio di prova separato e copia del backup, mai scrivere dati operativi sul repository.
1. Verifica app 1.3.0 e navigazione, 5 slot per giorno e 35 per settimana, pranzi/cene storici invariati.
2. Ricettario: 25 + 15 originali (più personali), ricerca e dolce/salato, apri CS-01, 6 porzioni e 2 pancake/porzione; raddoppia temporaneamente la quantità.
3. Scorte: indicatori per famiglia; lotti e saldi preesistenti invariati; aggiungi lotto prova CS con 6 porzioni.
4. Piano: programma colazione e entrambi gli spuntini (anche fresco/libero); controlla filtro, modifica e spostamento; pianificare non scarica. Conferma e annulla una porzione CS: -1/+1 sul lotto, niente doppio scarico.
5. Cucina: sessione mista R e CS, default della scheda, picklist aggregata; conferma produzione parziale, verifica solo congelate aggiunte.
6. Recipe Lab: anteprima massiva dai pasti principali senza CS; apri una CS, regola singolarmente e controlla stima e profili mancanti senza applicazioni indesiderate.
7. Esporta i due Master Excel e reimportali nella categoria corrispondente; file incrociato rifiutato, nessuna modifica su file identico.
8. Misure, storico, preferenze, ricette personali e sessioni esistenti ancora disponibili. Export nuovo JSON; ripristino di vecchio e nuovo backup solo su archivio separato.
9. Riapri in modalità aereo dopo cache pronta: ricette CS, piano, scorte e cucina disponibili. Verifica leggibilità su iPhone.
10. T0 solo su archivio di prova: 40 schede, nessun dato operativo.

## Promozione
CI verde, revisione del ramo e collaudo funzionale utente; solo dopo esplicita autorizzazione, merge su main e pubblicazione Pages. Nessun deploy dalla CI di validazione.

## RC2 — Fix Piano (16/12/2026)
- `Calendar`: editor in-place in ogni slot per aggiunta/modifica/spostamento; conferma esplicita di storno inline; messaggi locali. Blocchi concorrenza esistenti preservati. La conferma nativa poteva sopprimere l'azione; da ricollaudare nel contenitore iOS reale.
- Test: 89/89 locali, incluso guard UI e integrazione IndexedDB con storno ripetuto rifiutato, retry idempotente, stesso lotto e nessun movimento extra. Type-check, bundle e service worker completati.
- Browser locale: con dati sintetici, aggiunta Cena e Spuntino pomeridiano nell'apposita scheda, posizione non riportata in cima; pasto libero confermato, mantenuto e stornato; CS-01 da 6 a 5 porzioni al consumo, di nuovo 6 dopo storno e un impegno programmato. Verifica fisica Safari non eseguita.
- Build identificata come RC2 in Impostazioni; appVersion resta 1.3.0 per compatibilità e schema IndexedDB invariato. Nessuna pubblicazione GitHub Pages.


## Accettazione definitiva — REV. 6
Il 16/12/2026 l'utente conferma tutte le funzionalità su iPhone e approva il rilascio, autorizzando specificamente le 15 foto CS. La versione di produzione integra integralmente le funzioni del commit di collaudo 756b0ca98c1d2d23ae89608266022b22a36f4458, con identità PWA originale; esclude banner, guida, icone di prova, fixture pubblica e nome DB di collaudo. Vedi addendum MASTER_STABILE.md.
- 40 ricette illustrate; foto mancanti aggiunte, personalizzazioni preservate. Note non mostrate, non cancellate.
- Cinque slot/icone e quantità multiple per colazione/spuntini, consumo FIFO multi-lotto, storno esatto e compatibilità backup. Editor inline senza salto a inizio pagina.
- Azioni dirette: consumo, storno, rimozione; ripristino dell'ultima rimozione in Piano quando slot libero. Nessun doppio movimento.
- Cucina e lista spesa separate; spunte massiva/per reparto, avanzate a richiesta; avvio facoltativo, quantità prodotte/congelate effettive e data salvate una sola volta per ricetta. Chiusura automatica. Conferme per annullamenti aperti.
- 99/99 test automatici e build produzione riusciti; test locale su dati sintetici, conferma iPhone utente. Test della migrazione legacy e dell'identità di produzione, inclusa generazione in memoria di un backup sintetico durante i test (nessun JSON di prova distribuito). Bundle Vite con warning dimensione non bloccante. CI di validazione sul ramo, promozione fast-forward su main dopo esito positivo, workflow Pages ufficiale. Nessuna migrazione strutturale, T0 o cancellazione.
