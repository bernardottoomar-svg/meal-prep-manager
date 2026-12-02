# v1.2.0 — Recipe Lab

RL01–RL14 approvati, nessuna esclusione. Baseline stabile v1.1.1. 
- RL01–RL03: quantità per porzione, slider grammi e numeri, intervalli con media esplicita, totali per numero di porzioni. Ricalcolo per differenza: macro della versione attiva + variazione quantità × profilo di riferimento / porzioni base. Stima, non analisi completa; preserva contributi originali non modificati. Se manca profilo o macro, il risultato è sconosciuto e il salvataggio Lab è bloccato. q.b. resta nell'editor normale.
- RL04–RL05: profili per nome/unità esatti e quantità di riferimento, fonte obbligatoria. Seed iniziale CREA per pasta di semola, integrale, riso brillato generico come approssimazione delle varietà, couscous crudo, EVO. Altri ingredienti inizialmente da completare con etichette/fonti; nessun dato fittizio. Modifica profili non riscrive macro storici. Confronto con catalogo originale e versione attiva.
- RL06–RL07: modifica massiva dei soli ingredienti secchi identificati, anteprima, selezione/esclusione, backup e conferma; piatti misti da valutare. 
- RL08–RL11: transazione unica di append di nuove versioni e ingredienti, controllo versione corrente e profili; consultazione storico e ripristino come nuova versione. Conservazione dei lotti/pasti/sessioni precedenti; nuove preparazioni e lista spesa usano nuova versione. Sessioni già create non riscritte.
- RL12–RL13: Master XLSX generato localmente via ExcelJS, quattro fogli. Importazione limitata a quantità e profili, identità e versioni controllate, valori senza formule. Anteprima e backup verificato, conferma atomica. Il foglio Ricette/Versioni è informativo, non importa macro manuali o metadati. Non rigenera PDF e non sostituisce il backup JSON. 
- RL14: profili in archivio settings esistente, inclusi e validati nel backup; T0 rimuove personalizzazioni e usa default. Nessuna migrazione o reset automatico. Libreria XLSX inclusa nel build offline, verifica su Safari necessaria.
 
Fonti CREA: https://www.alimentinutrizione.it/tabelle-nutrizionali/000800 ; /000850 ; /000100 ; /000045 ; /009210. Calcoli non certificati. 
Dashboard e Mastery/Wrapped fuori perimetro.

## Collaudo conclusivo
37 test iniziali confermati; quattro verifiche Excel chiuse con tutti i 9 test della patch v1.2.1 confermati il 02/12/2026. Baseline stabile: v1.2.1.
