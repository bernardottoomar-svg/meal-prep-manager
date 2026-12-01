export const departments=['Ortofrutta','Carne e pesce','Latticini e uova','Dispensa','Surgelati','Altro'] as const;
export function department(name:string){
 const n=name.toLocaleLowerCase('it-IT');
 if(/surgelat/.test(n))return 'Surgelati';
 if(/olio|salsa|spezi|paprika|cumino|amido|pangrattato|riso|pasta|cous cous|semolino|fusilli|maniche|tortilla|latte di cocco|mandorl|sesamo|senape|passata|pomodori secchi|ceci|fagioli neri|cannellini|lenticchi|tonno al naturale/.test(n))return 'Dispensa';
 if(/pollo|manzo|bovin|maiale|lonza|tacchino|salmone|vitello|bresaola|prosciutto/.test(n))return 'Carne e pesce';
 if(/latte|uova|albumi|parmigiano|cheddar|burro|formaggio/.test(n))return 'Latticini e uova';
 if(/broccol|peperon|cavol|zucchin|pisell|cipoll|carot|fungh|zucca|porr|spinac|limon|melanzan|carciof|fagiolin|aglio|prezzemolo/.test(n))return 'Ortofrutta';
 return 'Altro';
}
export function equivalentIngredient(id:string){const n=id.trim().replace(/\s+/g,' ').toLocaleLowerCase('it-IT');const aliases:Record<string,string>={'olio evo':'olio extravergine','olio extravergine di oliva':'olio extravergine','olio extravergine d’ oliva':'olio extravergine'};return aliases[n]||n;}
