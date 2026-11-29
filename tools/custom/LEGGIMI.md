# Modelli 3D su misura

Un file `tools/custom/<cartella>/<modello>.js` sostituisce il modello generico di quel prodotto
(per esempio `tools/custom/sellini/fabric-scoop.js`). Il file registra un costruttore:

```js
CUSTOM['sellini/fabric-scoop'] = {
  build(type, s){            // type: 'corsa' | 'gravel' | 'citta' (solo telai); s: parametri del catalogo
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    // ... geometria ...
    return g;
  }
};
```

## Comandi

```
node tools/run.js models sellini/fabric-scoop          # rigenera il .glb di un solo prodotto
node tools/render.js /tmp/render sellini/fabric-scoop  # foto | render vista foto | render 3/4
```

## Regole

- three.js r128, script classico (niente `import`). Funzioni già disponibili da `tools/gen-parts.js`:
  `V(x,y,z)`, `tube(a,b,r,mat,ax)`, `curve(pts,r,mat,closed)`, `lerp`, `attach(g,name,pos)`, `mats()`
  (`tire`, `metal`, `dark`, `rotor`, `copper`, `grey`), `colorMat(opts)`, `geom(type)`, `saddleShape`, `bend`, `rails`,
  e i costruttori generici `buildFrame`, `buildBar`, `buildStem`, `buildPedal`, `buildWheel`, `buildSaddle` (si possono riusare e modificare).
- Unità in metri. Y in alto, X in avanti (senso di marcia), Z verso il lato destro della bici.
- La parte che il cliente ricolora usa un materiale chiamato esattamente `COLOR` (`colorMat()`); le parti tecniche usano `mats()`.
- Origini e punti di incastro (obbligatori, stessi nomi):
  - **telai**: a terra sotto il centro bici. Le posizioni di `geom(type)` (mozzi, movimento centrale, cannotto, reggisella) non cambiano,
    perché ruote, manubrio e sellino si incastrano lì. Servono `ATTACH_wheel_rear`, `ATTACH_wheel_front`, `ATTACH_saddle`, `ATTACH_stem`
    e un gruppo `CRANKSET` sul movimento centrale con dentro `ATTACH_pedal_R` e `ATTACH_pedal_L`. Va costruito per tutti e tre i tipi.
  - **manubri**: origine sul morsetto dell'attacco sul cannotto (attacco + piega + leve).
    Per le pieghe senza attacco integrato basta `buildStem(g, c, raggioMorsetto)` (c = centro della piega).
    `ATTACH_stem` dei telai sta 30 mm sopra la cima del tubo sterzo, in verticale.
  - **pedali**: origine sul foro filettato della pedivella; solo il pedale destro, verso +Z.
  - **ruote**: centro del mozzo, asse Z, senza gomma; punto `ATTACH_tire` al centro. Raggio esterno del cerchio 0,318 m.
  - **sellini**: centro del morsetto dei binari, naso verso +X.
- Dimensioni reali del prodotto, niente loghi né testi. File .glb sotto 1 MB.
