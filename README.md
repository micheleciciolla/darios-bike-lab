# Configuratore bici 3D

Sito statico (un solo `index.html`) in cui il cliente sceglie tipo di bici (corsa, gravel, città), telaio, manubrio, pedali, ruote e sellino, con marca, modello e colore. La bici si vede in 3D su una pedana girevole dentro un negozio ricostruito, il prezzo si aggiorna in tempo reale, poi ci sono un pagamento simulato e l'anteprima dell'email di conferma.

## Struttura

```
index.html            il sito
models/
  catalogo.json       componenti, prezzi indicativi e percorso del file 3D di ognuno
  LEGGIMI.md          istruzioni per il grafico + elenco completo dei file
  telai/{corsa,gravel,citta}/*.glb
  manubri/*.glb
  pedali/*.glb
  ruote/*.glb
  gomme/*.glb
  sellini/*.glb
  ambiente/negozio.glb
tools/                generatore dei modelli attuali (procedurali, three.js)
```

## Avvio in locale

```
npm run avvia        # poi apri http://localhost:8000
```

Il sito va aperto da un server (non con doppio clic sul file), perché carica `models/` con `fetch`.

## Sostituire un modello

Il grafico consegna un `.glb` con lo stesso nome e gli stessi punti di incastro (`ATTACH_*`): basta sostituire il file in `models/`. Regole complete in [`models/LEGGIMI.md`](models/LEGGIMI.md).

## Rigenerare i modelli procedurali

```
npm install
npm run genera-modelli
```

Attenzione: sovrascrive i file in `models/`, compresi quelli consegnati dal grafico.

## Note

- I prezzi sono indicativi e vanno verificati con i listini dei fornitori.
- I modelli 3D riproducono la forma tipica di ogni componente, senza loghi.
- Nome del negozio, indirizzo e telefono sono segnaposto (`[NOME NEGOZIO]`).
