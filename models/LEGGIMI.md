# Modelli 3D, foto e schede dei componenti

## Struttura

Ogni modello ha una cartella sua:

```
models/<componente>/<modello>/
  info.yml            scheda: marca, modello, prezzo, colori disponibili
  foto/               foto con sfondo rimosso (PNG trasparenti), usate dal sito
  foto/originali/     foto originali (2 per modello), da cui si toglie lo sfondo
  3d/modello.glb      modello 3D  (i telai hanno corsa.glb, gravel.glb, citta.glb)
```

Componenti: `telai`, `manubri`, `pedali`, `ruote`, `sellini`. In più ci sono `gomme/<tipo>/3d/modello.glb` e `ambiente/negozio/3d/modello.glb`.

### info.yml

```yaml
marca: "Pinarello"        # "Base" per i componenti base del negozio
modello: "Dogma F"
prezzo: 6500              # euro, IVA inclusa
colori:                   # colori offerti per questo modello (nomi della tavolozza del sito)
  - Nero
  - Bianco
  - Grigio
  - Rosso
  - Blu
  - Verde bosco
  - Legno
  - Sabbia
# gomma: gravel           # facoltativo, solo per le ruote: monta la gomma tassellata
```

Dopo ogni modifica a un `info.yml` o alle foto: `python3 tools/genera-catalogo.py` (aggiorna `catalogo.json`, che è quello che il sito legge, e le miniature WebP in `foto/mini/`).

### Foto

1. Metti 2 foto del prodotto reale in `foto/originali/` (jpg, png o webp), chiamate `foto-1` e `foto-2`.
2. Esegui `python3 tools/rimuovi-sfondo.py`: toglie lo sfondo, ritaglia e salva `foto/foto-1.png` e `foto/foto-2.png`, poi rigenera il catalogo.
3. Il sito mostra la prima foto nella scheda di scelta del modello.

Requisiti: `pip install "rembg[cpu]" pillow pyyaml` (al primo avvio scarica il modello di IA, circa 180 MB).

## Regole per il grafico (file .glb)

- **Formato:** glTF 2.0 binario. Da Blender: File › Export › glTF 2.0, *glTF Binary*, con *+Y Up*.
- **Unità e assi:** metri. Y in alto, X in avanti (senso di marcia), Z verso il lato destro.
- **Colore scelto dal cliente:** il materiale ricolorabile si chiama esattamente `COLOR`.
- **Punti di incastro:** oggetti vuoti (Empty) con i nomi esatti qui sotto.
- **Peso:** meglio sotto 1 MB per file.

| Cartella | Origine (0,0,0) | Punti e nodi richiesti |
|---|---|---|
| `telai/<modello>/3d/` | A terra, sotto il centro della bici | `ATTACH_wheel_rear`, `ATTACH_wheel_front` (mozzi), `ATTACH_saddle` (cima reggisella), `ATTACH_stem` (cima cannotto). Gruppo **`CRANKSET`** con origine sul movimento centrale (corona e pedivelle) che contiene `ATTACH_pedal_R` e `ATTACH_pedal_L`: il sito lo fa girare sull'asse Z. |
| `manubri/<modello>/3d/` | Morsetto dell'attacco sul cannotto (attacco + piega + leve) | — |
| `pedali/<modello>/3d/` | Foro filettato della pedivella. Solo il pedale **destro** (verso +Z): il sinistro è specchiato e resta in piano mentre si pedala. | `ATTACH_cleat` (facoltativo) |
| `ruote/<modello>/3d/` | Centro del mozzo, asse Z. Senza gomma. | — |
| `gomme/<tipo>/3d/` | Centro ruota, raggio esterno circa 0,34 m | — |
| `sellini/<modello>/3d/` | Centro del morsetto dei binari, naso verso +X | — |
| `ambiente/negozio/3d/` | Centro della pedana a terra | `ATTACH_turntable`, `ATTACH_light_1…n` (luci: 1–3 lampade calde, le altre faretti), `ATTACH_display_1…5` (bici esposte, conta anche la rotazione), `CLOCK_hour`, `CLOCK_minute`, `CLOCK_second` (lancette dell'orologio, ruotano su Z all'ora reale) |

## Elenco dei modelli

### Telaio — `telai/`

| Marca e modello | Cartella | Prezzo indicativo |
|---|---|---|
| Alluminio (base) | `telai/base-alluminio/` | 0 € |
| Carbonio (base) | `telai/base-carbonio/` | 900 € |
| Bianchi Specialissima RC | `telai/bianchi-specialissima-rc/` | 5200 € |
| Cannondale SuperSix EVO LAB71 | `telai/cannondale-supersix-evo-lab71/` | 6000 € |
| Canyon Ultimate CFR | `telai/canyon-ultimate-cfr/` | 4000 € |
| Cervélo R5 | `telai/cervelo-r5/` | 5700 € |
| Colnago V4Rs | `telai/colnago-v4rs/` | 5350 € |
| Giant TCR Advanced SL | `telai/giant-tcr-advanced-sl/` | 3700 € |
| Pinarello Dogma F | `telai/pinarello-dogma-f/` | 6700 € |
| Scott Addict RC Ultimate | `telai/scott-addict-rc-ultimate/` | 5000 € |
| Specialized S-Works Tarmac SL8 | `telai/specialized-s-works-tarmac-sl8/` | 5500 € |
| Trek Madone SLR Gen 8 | `telai/trek-madone-slr-gen-8/` | 5130 € |

### Manubrio — `manubri/`

| Marca e modello | Cartella | Prezzo indicativo |
|---|---|---|
| Curvo (base) | `manubri/base-curvo/` | 120 € |
| Piatto (base) | `manubri/base-piatto/` | 60 € |
| Rialzato (base) | `manubri/base-rialzato/` | 70 € |
| 3T Superergo Team | `manubri/3t-superergo-team/` | 280 € |
| Deda Alanera DCR | `manubri/deda-alanera-dcr/` | 970 € |
| Easton EC70 AX | `manubri/easton-ec70-ax/` | 170 € |
| ENVE SES AR Road Bar | `manubri/enve-ses-ar-road-bar/` | 500 € |
| FSA K-Force Compact | `manubri/fsa-k-force-compact/` | 345 € |
| PRO Vibe Carbon | `manubri/pro-vibe-carbon/` | 345 € |
| Renthal FatBar Carbon 35 | `manubri/renthal-fatbar-carbon-35/` | 195 € |
| Ritchey WCS VentureMax | `manubri/ritchey-wcs-venturemax/` | 110 € |
| Vision Metron 5D ACR | `manubri/vision-metron-5d-acr/` | 700 € |
| Zipp Service Course SL-70 Aero | `manubri/zipp-service-course-sl-70-aero/` | 330 € |

### Pedali — `pedali/`

| Marca e modello | Cartella | Prezzo indicativo |
|---|---|---|
| Ad aggancio (base) | `pedali/base-ad-aggancio/` | 90 € |
| Flat (base) | `pedali/base-flat/` | 40 € |
| Crankbrothers Candy 7 | `pedali/crankbrothers-candy-7/` | 180 € |
| DMR Vault | `pedali/dmr-vault/` | 160 € |
| Favero Assioma Duo (misuratore di potenza) | `pedali/favero-assioma-duo/` | 475 € |
| Garmin Rally RS200 (misuratore di potenza) | `pedali/garmin-rally-rs200/` | 800 € |
| HT Components X2 | `pedali/ht-components-x2/` | 145 € |
| Look Kéo Blade Carbon | `pedali/look-keo-blade-carbon/` | 150 € |
| Race Face Chester | `pedali/race-face-chester/` | 60 € |
| Shimano Dura-Ace PD-R9100 | `pedali/shimano-dura-ace-pd-r9100/` | 240 € |
| Time Xpro 12 | `pedali/time-xpro-12/` | 335 € |
| Wahoo Speedplay Zero | `pedali/wahoo-speedplay-zero/` | 200 € |

### Ruote — `ruote/`

| Marca e modello | Cartella | Prezzo indicativo |
|---|---|---|
| Alto profilo (base) | `ruote/base-alto-profilo/` | 750 € |
| Cerchio basso (base) | `ruote/base-cerchio-basso/` | 350 € |
| Tassellate (base) | `ruote/base-tassellate/` | 420 € |
| Bontrager Aeolus RSL 51 | `ruote/bontrager-aeolus-rsl-51/` | 2600 € |
| Campagnolo Bora Ultra WTO 45 | `ruote/campagnolo-bora-ultra-wto-45/` | 3690 € |
| DT Swiss ARC 1100 Dicut 50 | `ruote/dt-swiss-arc-1100-dicut-50/` | 2500 € |
| ENVE SES 4.5 | `ruote/enve-ses-4-5/` | 3700 € |
| Fulcrum Racing Zero | `ruote/fulcrum-racing-zero/` | 1110 € |
| Hunt 44 Aerodynamicist | `ruote/hunt-44-aerodynamicist/` | 1440 € |
| Mavic Cosmic SLR 45 | `ruote/mavic-cosmic-slr-45/` | 2250 € |
| Roval Rapide CLX II | `ruote/roval-rapide-clx-ii/` | 2700 € |
| Shimano Dura-Ace C50 | `ruote/shimano-dura-ace-c50/` | 2620 € |
| Zipp 404 Firecrest | `ruote/zipp-404-firecrest/` | 1900 € |

### Sellino — `sellini/`

| Marca e modello | Cartella | Prezzo indicativo |
|---|---|---|
| Comfort (base) | `sellini/base-comfort/` | 50 € |
| Racing (base) | `sellini/base-racing/` | 140 € |
| Sport (base) | `sellini/base-sport/` | 60 € |
| Brooks B17 (cuoio) | `sellini/brooks-b17/` | 150 € |
| Ergon SR Pro | `sellini/ergon-sr-pro/` | 135 € |
| Fabric Scoop | `sellini/fabric-scoop/` | 80 € |
| Fizik Antares Versus Evo | `sellini/fizik-antares-versus-evo/` | 110 € |
| Prologo Dimension | `sellini/prologo-dimension/` | 110 € |
| Selle Italia SLR Boost Superflow | `sellini/selle-italia-slr-boost-superflow/` | 230 € |
| Selle San Marco Shortfit 2.0 | `sellini/selle-san-marco-shortfit-2-0/` | 165 € |
| Selle SMP Dynamic | `sellini/selle-smp-dynamic/` | 225 € |
| Specialized Power Pro | `sellini/specialized-power-pro/` | 170 € |
| WTB Volt | `sellini/wtb-volt/` | 50 € |
