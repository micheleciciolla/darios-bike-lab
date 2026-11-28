# Configuratore bici 3D

Sito: **https://micheleciciolla.github.io/darios-bike-lab/**

Sito statico (un solo `index.html`) in cui il cliente sceglie tipo di bici (corsa, gravel, città), telaio, manubrio, pedali, ruote e sellino, con marca, modello e colore. La bici si vede in 3D su una pedana girevole dentro un negozio ricostruito, il prezzo si aggiorna in tempo reale, poi ci sono un pagamento simulato e l'anteprima dell'email di conferma.

## Struttura

```
index.html                     il sito (Dario's, San Felice Circeo)
models/
  catalogo.json                generato da tools/genera-catalogo.py: è ciò che il sito legge
  LEGGIMI.md                   regole per grafico e foto + elenco dei modelli
  <componente>/<modello>/
    info.yml                   marca, modello, prezzo, colori disponibili
    foto/                      foto senza sfondo (foto/originali/ = foto di partenza)
    3d/modello.glb             modello 3D (telai: corsa.glb, gravel.glb, citta.glb)
  gomme/<tipo>/3d/modello.glb
  ambiente/negozio/3d/modello.glb
tools/
  genera-catalogo.py           ricostruisce catalogo.json dai file info.yml
  rimuovi-sfondo.py            toglie lo sfondo dalle foto in foto/originali/
  run.js, gen-*.js, gen.html   generatore dei modelli 3D procedurali attuali
  foto/                        foto del negozio usate come quadri nella stanza 3D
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
npm run genera-modelli          # tutti i modelli + negozio
node tools/run.js models negozio   # solo il negozio
```

Attenzione: sovrascrive i `.glb` in `models/`, compresi quelli consegnati dal grafico. I file `info.yml` esistenti non vengono toccati.

## Note

- I prezzi sono indicativi e vanno verificati con i listini dei fornitori.
- I modelli 3D riproducono la forma tipica di ogni componente, senza loghi.
- Nome del negozio, indirizzo e telefono sono segnaposto (`[NOME NEGOZIO]`).

## Email di conferma

- Con `prova@prova.it` non parte nessuna email: il sito mostra solo l'anteprima.
- Con un'altra email il sito controlla prima che il dominio esista e riceva posta (record MX tramite il DNS pubblico di Cloudflare). Non può garantire che la singola casella esista.
- L'invio vero usa [EmailJS](https://www.emailjs.com) (gratuito fino a 200 email al mese). Per attivarlo:
  1. Crea un account su EmailJS e in **Email Services** collega la casella del negozio (es. Gmail): ottieni il **Service ID**.
  2. In **Email Templates** crea un template, incolla in modalità Code il contenuto di [`tools/email-template.html`](tools/email-template.html), metti `{{subject}}` come oggetto e `{{to_email}}` come destinatario: ottieni il **Template ID**.
  3. In **Account → General** copia la **Public Key**; in **Account → Security** limita l'invio al dominio `micheleciciolla.github.io`.
  4. Inserisci le tre chiavi in `EMAILJS` dentro `index.html` (la Public Key è pubblica per scelta di EmailJS, si può committare).
- Variabili inviate al template: `to_email`, `to_name`, `subject`, `order_number`, `bike_type`, `summary` (testo), `summary_html` (righe della tabella, da usare con tre graffe `{{{summary_html}}}`), `total`, `paid_now`, `due_at_pickup`, `shop_address`.
