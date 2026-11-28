# Bassotto

`3d/modello.glb`: "Dachshund Sculpt" di Angelina (@angelinart) — https://sketchfab.com/3d-models/dachshund-sculpt-d3a7b645e89244939ba15c3141cf94d0
Licenza: Creative Commons Attribution 4.0 (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
Modifiche: semplificato da ~664.000 a ~28.000 triangoli, ombreggiatura "unlit" rimossa, scalato a 65 cm, muso verso +X, appoggiato a terra
(tools/proc.mjs e tools/orient.mjs). Il credito è riportato anche nel footer del sito.

Nel sito il bassotto è statico e compare a caso in uno di due punti (DOG_SPOTS in index.html).

Alternativa: `sorgente/bassotto.stl` + `node tools/run.js models bassotto` genera una versione low-poly con scheletro animabile (sovrascrive 3d/modello.glb).
