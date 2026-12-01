import React, { useState } from "react";
import { Icon, Empty } from "../components/ui";
export function Freezer() { return <><div className="stats">{['Pronti', 'Programmati', 'Liberi', 'Da preparare'].map((s, i) => <div className="card" key={s}><small>{s}</small><strong className={i === 1 ? 'amber' : i === 3 ? 'red' : 'green'}>—</strong></div>)}</div><Empty icon="snow" title="Inventario non ancora attivo">Nessuna scorta dimostrativa caricata. La gestione dei lotti sarà disponibile nella v0.3.</Empty><button disabled className="outline">＋ Aggiungi lotto · v0.3</button></>; }
