# Modelli 3D del configuratore

Ogni componente è un file **glTF binario (.glb)** nella sua cartella. Per aggiornare un modello basta sostituire il file **con lo stesso nome**: il sito lo carica da solo. Nomi, prezzi e percorsi dei file sono in `catalogo.json`.

## Regole per il grafico

- **Formato:** .glb (glTF 2.0 binario), con le texture incluse nel file. Da Blender: File › Export › glTF 2.0, formato *glTF Binary*, con *+Y Up* attivo.
- **Unità e assi:** metri. Y verso l'alto, X in avanti (senso di marcia), Z verso il lato destro della bici.
- **Colore scelto dal cliente:** il materiale che deve cambiare colore si chiama esattamente `COLOR`. Gli altri materiali (gomma, metallo, loghi) restano come sono.
- **Punti di incastro:** oggetti vuoti (Empty) con il nome esatto indicato sotto. Conta la loro posizione (e la rotazione per `ATTACH_display_*`).
- **Peso:** meglio sotto 1 MB per file, massimo 5 MB.

## Origine e punti di incastro

| Cartella | Origine del modello (0,0,0) | Punti e nodi richiesti |
|---|---|---|
| `telai/<tipo>/` | A terra, sotto il centro della bici, come nei file attuali. Il telaio comprende forcella, reggisella, catena e pignoni. | `ATTACH_wheel_rear`, `ATTACH_wheel_front` (centro dei mozzi), `ATTACH_saddle` (morsetto in cima al reggisella), `ATTACH_stem` (cima del cannotto). Un gruppo **`CRANKSET`** con l'origine sul movimento centrale, che contiene corona e pedivelle e, al suo interno, `ATTACH_pedal_R` e `ATTACH_pedal_L` (foro filettato delle pedivelle). Il sito fa girare `CRANKSET` attorno all'asse Z. |
| `manubri/` | Morsetto dell'attacco sul cannotto. Comprende attacco, piega e leve. | — |
| `pedali/` | Foro filettato della pedivella. Si modella solo il pedale **destro** (verso +Z): il sinistro è specchiato in automatico. Il sito lo tiene in piano mentre la pedivella gira. | `ATTACH_cleat` (facoltativo) |
| `ruote/` | Centro del mozzo, asse di rotazione Z. Cerchio, raggi, mozzo e disco, **senza gomma**. | — |
| `gomme/` | Centro della ruota. Raggio esterno circa 0,34 m (700c). | — |
| `sellini/` | Centro del morsetto dei binari, naso verso +X. | — |
| `ambiente/` | Centro della pedana a terra. Stanza di circa 9 × 7 m, alta 3,2 m. | `ATTACH_turntable` (piano della pedana), `ATTACH_light_1…n` (lampade: il sito ci mette una luce calda), `ATTACH_display_1…5` (bici esposte: posizione e rotazione) |

Tipi di telaio: `corsa`, `gravel`, `citta`. Ogni telaio ha un file per ciascun tipo.

## Aggiungere un modello nuovo

1. Metti il file .glb nella cartella giusta.
2. Aggiungi una voce nella lista `options` del componente in `catalogo.json`, con `id`, `brand`, `model`, `name`, `price` e `file`.

## Elenco dei file

### Telaio — `telai/`

| Marca e modello | File | Prezzo indicativo |
|---|---|---|
| Alluminio (base) | `telai/{corsa,gravel,citta}/base-alluminio.glb` | 0 € |
| Carbonio (base) | `telai/{corsa,gravel,citta}/base-carbonio.glb` | 900 € |
| Pinarello Dogma F | `telai/{corsa,gravel,citta}/pinarello-dogma-f.glb` | 6500 € |
| Colnago V4Rs | `telai/{corsa,gravel,citta}/colnago-v4rs.glb` | 5900 € |
| Specialized S-Works Tarmac SL8 | `telai/{corsa,gravel,citta}/specialized-s-works-tarmac-sl8.glb` | 5500 € |
| Trek Madone SLR Gen 8 | `telai/{corsa,gravel,citta}/trek-madone-slr-gen-8.glb` | 5200 € |
| Cervélo R5 | `telai/{corsa,gravel,citta}/cervelo-r5.glb` | 5500 € |
| Canyon Ultimate CFR | `telai/{corsa,gravel,citta}/canyon-ultimate-cfr.glb` | 3800 € |
| Bianchi Specialissima RC | `telai/{corsa,gravel,citta}/bianchi-specialissima-rc.glb` | 5200 € |
| Cannondale SuperSix EVO LAB71 | `telai/{corsa,gravel,citta}/cannondale-supersix-evo-lab71.glb` | 5000 € |
| Giant TCR Advanced SL | `telai/{corsa,gravel,citta}/giant-tcr-advanced-sl.glb` | 3300 € |
| Scott Addict RC Ultimate | `telai/{corsa,gravel,citta}/scott-addict-rc-ultimate.glb` | 4800 € |

### Manubrio — `manubri/`

| Marca e modello | File | Prezzo indicativo |
|---|---|---|
| Curvo (base) | `manubri/base-curvo.glb` | 120 € |
| Piatto (base) | `manubri/base-piatto.glb` | 60 € |
| Rialzato (base) | `manubri/base-rialzato.glb` | 70 € |
| ENVE SES AR Road Bar | `manubri/enve-ses-ar-road-bar.glb` | 380 € |
| Zipp Service Course SL-70 Aero | `manubri/zipp-service-course-sl-70-aero.glb` | 330 € |
| Deda Alanera DCR | `manubri/deda-alanera-dcr.glb` | 650 € |
| Vision Metron 5D ACR | `manubri/vision-metron-5d-acr.glb` | 600 € |
| PRO Vibe Carbon | `manubri/pro-vibe-carbon.glb` | 290 € |
| 3T Superergo Team | `manubri/3t-superergo-team.glb` | 280 € |
| FSA K-Force Compact | `manubri/fsa-k-force-compact.glb` | 300 € |
| Ritchey WCS VentureMax | `manubri/ritchey-wcs-venturemax.glb` | 120 € |
| Easton EC70 AX | `manubri/easton-ec70-ax.glb` | 170 € |
| Renthal FatBar Carbon 35 | `manubri/renthal-fatbar-carbon-35.glb` | 170 € |

### Pedali — `pedali/`

| Marca e modello | File | Prezzo indicativo |
|---|---|---|
| Flat (base) | `pedali/base-flat.glb` | 40 € |
| Ad aggancio (base) | `pedali/base-ad-aggancio.glb` | 90 € |
| Shimano Dura-Ace PD-R9100 | `pedali/shimano-dura-ace-pd-r9100.glb` | 230 € |
| Look Kéo Blade Carbon | `pedali/look-keo-blade-carbon.glb` | 150 € |
| Time Xpro 12 | `pedali/time-xpro-12.glb` | 250 € |
| Wahoo Speedplay Zero | `pedali/wahoo-speedplay-zero.glb` | 200 € |
| Favero Assioma Duo (misuratore di potenza) | `pedali/favero-assioma-duo.glb` | 700 € |
| Garmin Rally RS200 (misuratore di potenza) | `pedali/garmin-rally-rs200.glb` | 1050 € |
| Crankbrothers Candy 7 | `pedali/crankbrothers-candy-7.glb` | 170 € |
| HT Components X2 | `pedali/ht-components-x2.glb` | 130 € |
| DMR Vault | `pedali/dmr-vault.glb` | 150 € |
| Race Face Chester | `pedali/race-face-chester.glb` | 60 € |

### Ruote — `ruote/`

| Marca e modello | File | Prezzo indicativo |
|---|---|---|
| Cerchio basso (base) | `ruote/base-cerchio-basso.glb` | 350 € |
| Alto profilo (base) | `ruote/base-alto-profilo.glb` | 750 € |
| Tassellate (base) | `ruote/base-tassellate.glb` | 420 € |
| Zipp 404 Firecrest | `ruote/zipp-404-firecrest.glb` | 2000 € |
| ENVE SES 4.5 | `ruote/enve-ses-4-5.glb` | 2900 € |
| Campagnolo Bora Ultra WTO 45 | `ruote/campagnolo-bora-ultra-wto-45.glb` | 2900 € |
| DT Swiss ARC 1100 Dicut 50 | `ruote/dt-swiss-arc-1100-dicut-50.glb` | 2600 € |
| Roval Rapide CLX II | `ruote/roval-rapide-clx-ii.glb` | 2700 € |
| Mavic Cosmic SLR 45 | `ruote/mavic-cosmic-slr-45.glb` | 1800 € |
| Fulcrum Racing Zero | `ruote/fulcrum-racing-zero.glb` | 1100 € |
| Shimano Dura-Ace C50 | `ruote/shimano-dura-ace-c50.glb` | 2400 € |
| Hunt 44 Aerodynamicist | `ruote/hunt-44-aerodynamicist.glb` | 1100 € |
| Bontrager Aeolus RSL 51 | `ruote/bontrager-aeolus-rsl-51.glb` | 2400 € |

### Sellino — `sellini/`

| Marca e modello | File | Prezzo indicativo |
|---|---|---|
| Sport (base) | `sellini/base-sport.glb` | 60 € |
| Comfort (base) | `sellini/base-comfort.glb` | 50 € |
| Racing (base) | `sellini/base-racing.glb` | 140 € |
| Prologo Dimension | `sellini/prologo-dimension.glb` | 179 € |
| Fizik Antares Versus Evo | `sellini/fizik-antares-versus-evo.glb` | 220 € |
| Selle Italia SLR Boost Superflow | `sellini/selle-italia-slr-boost-superflow.glb` | 200 € |
| Specialized Power Pro | `sellini/specialized-power-pro.glb` | 170 € |
| Selle San Marco Shortfit 2.0 | `sellini/selle-san-marco-shortfit-2-0.glb` | 150 € |
| Ergon SR Pro | `sellini/ergon-sr-pro.glb` | 150 € |
| Selle SMP Dynamic | `sellini/selle-smp-dynamic.glb` | 200 € |
| WTB Volt | `sellini/wtb-volt.glb` | 80 € |
| Fabric Scoop | `sellini/fabric-scoop.glb` | 80 € |
| Brooks B17 (cuoio) | `sellini/brooks-b17.glb` | 140 € |

### Gomme — `gomme/`

| Tipo | File |
|---|---|
| strada | `gomme/strada.glb` |
| gravel | `gomme/gravel.glb` |
| citta | `gomme/citta.glb` |

### Ambiente — `ambiente/`

| Cosa | File |
|---|---|
| Negozio con bancone, pareti in legno e pedana | `ambiente/negozio.glb` |
