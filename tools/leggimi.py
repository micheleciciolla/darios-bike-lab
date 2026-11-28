import json,sys
c=json.load(open('models/catalogo.json'))
L=["# Modelli 3D del configuratore\n",
"Ogni componente è un file **glTF binario (.glb)** nella sua cartella. Per aggiornare un modello basta sostituire il file **con lo stesso nome**: il sito lo carica da solo. Nomi, prezzi e percorsi dei file sono in `catalogo.json`.\n",
"## Regole per il grafico\n",
"- **Formato:** .glb (glTF 2.0 binario), con le texture incluse nel file. Da Blender: File › Export › glTF 2.0, formato *glTF Binary*, con *+Y Up* attivo.",
"- **Unità e assi:** metri. Y verso l'alto, X in avanti (senso di marcia), Z verso il lato destro della bici.",
"- **Colore scelto dal cliente:** il materiale che deve cambiare colore si chiama esattamente `COLOR`. Gli altri materiali (gomma, metallo, loghi) restano come sono.",
"- **Punti di incastro:** oggetti vuoti (Empty) con il nome esatto indicato sotto. Conta la loro posizione (e la rotazione per `ATTACH_display_*`).",
"- **Peso:** meglio sotto 1 MB per file, massimo 5 MB.\n",
"## Origine e punti di incastro\n",
"| Cartella | Origine del modello (0,0,0) | Punti e nodi richiesti |\n|---|---|---|",
"| `telai/<tipo>/` | A terra, sotto il centro della bici, come nei file attuali. Il telaio comprende forcella, reggisella, catena e pignoni. | `ATTACH_wheel_rear`, `ATTACH_wheel_front` (centro dei mozzi), `ATTACH_saddle` (morsetto in cima al reggisella), `ATTACH_stem` (cima del cannotto). Un gruppo **`CRANKSET`** con l'origine sul movimento centrale, che contiene corona e pedivelle e, al suo interno, `ATTACH_pedal_R` e `ATTACH_pedal_L` (foro filettato delle pedivelle). Il sito fa girare `CRANKSET` attorno all'asse Z. |",
"| `manubri/` | Morsetto dell'attacco sul cannotto. Comprende attacco, piega e leve. | — |",
"| `pedali/` | Foro filettato della pedivella. Si modella solo il pedale **destro** (verso +Z): il sinistro è specchiato in automatico. Il sito lo tiene in piano mentre la pedivella gira. | `ATTACH_cleat` (facoltativo) |",
"| `ruote/` | Centro del mozzo, asse di rotazione Z. Cerchio, raggi, mozzo e disco, **senza gomma**. | — |",
"| `gomme/` | Centro della ruota. Raggio esterno circa 0,34 m (700c). | — |",
"| `sellini/` | Centro del morsetto dei binari, naso verso +X. | — |",
"| `ambiente/` | Centro della pedana a terra. Stanza di circa 9 × 7 m, alta 3,2 m. | `ATTACH_turntable` (piano della pedana), `ATTACH_light_1…n` (lampade: il sito ci mette una luce calda), `ATTACH_display_1…5` (bici esposte: posizione e rotazione) |",
"\nTipi di telaio: `corsa`, `gravel`, `citta`. Ogni telaio ha un file per ciascun tipo.\n",
"## Aggiungere un modello nuovo\n",
"1. Metti il file .glb nella cartella giusta.\n2. Aggiungi una voce nella lista `options` del componente in `catalogo.json`, con `id`, `brand`, `model`, `name`, `price` e `file`.\n",
"## Elenco dei file\n"]
for p in c['parts']:
    L.append(f"### {p['label']} — `{p['folder']}/`\n\n| Marca e modello | File | Prezzo indicativo |\n|---|---|---|")
    for o in p['options']:
        L.append(f"| {o['name']} | `{o['file'].replace('{type}','{corsa,gravel,citta}')}` | {o['price']} € |")
    L.append("")
L.append("### Gomme — `gomme/`\n\n| Tipo | File |\n|---|---|")
for k,v in c['tires'].items(): L.append(f"| {k} | `{v}` |")
L.append("\n### Ambiente — `ambiente/`\n\n| Cosa | File |\n|---|---|\n| Negozio con bancone, pareti in legno e pedana | `"+c['shop']+"` |")
open('models/LEGGIMI.md','w').write("\n".join(L)+"\n")
