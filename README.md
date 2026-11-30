# Configuratore bici 3D

Sito: **https://micheleciciolla.github.io/darios-bike-lab/** · versione **v0.0.8** (ultima riga del footer: "Software v0.0.8")

Sito statico (un solo `index.html`) in cui il cliente sceglie tipo di bici (corsa, gravel, città), telaio, manubrio, pedali, ruote e sellino, con marca, modello e colore. La bici si vede in 3D su una pedana girevole dentro un negozio ricostruito, il prezzo si aggiorna in tempo reale, poi ci sono un pagamento simulato (metà ora, metà al ritiro in negozio) e l'email di conferma. Il sito è in sei lingue (italiano, inglese, francese, tedesco, spagnolo, russo) e c'è una pagina Contatti in cui Dario si presenta.

## Struttura

```
index.html                     il sito (Dario's, San Felice Circeo)
ARCHITETTURA.md                statistiche, proxy, diario degli errori, sicurezza, quote: come sono collegati e come gestirli
img/
  legno.jpg                    doghe di cedro della fascia "Scegli la tua bici" (Poly Haven, CC0)
  dario.jpg                    foto di Dario nella pagina Contatti
lang/
  it.json … ru.json            tutti i testi del sito, una chiave per testo (it = originale)
  barzellette.<lingua>.json    le 100 barzellette tradotte (l'italiano è in models/barzellette.json)
models/
  barzellette.json             le 100 barzellette dei link del footer
  catalogo.json                generato da tools/genera-catalogo.py: è ciò che il sito legge
  LEGGIMI.md                   regole per grafico e foto + elenco dei modelli
  <componente>/<modello>/
    info.yml                   marca, modello, prezzo, colori disponibili
    foto/                      foto senza sfondo (foto/originali/ = foto di partenza, foto/mini/ = miniature JPEG per le schede)
    3d/modello.glb             modello 3D (telai: corsa.glb, gravel.glb, citta.glb)
  gomme/<tipo>/3d/modello.glb
  ambiente/negozio/3d/modello.glb
tools/
  genera-catalogo.py           ricostruisce catalogo.json dai file info.yml e crea le miniature in foto/mini/
  rimuovi-sfondo.py            toglie lo sfondo dalle foto in foto/originali/ (le PNG già trasparenti restano come sono)
  email-template.html          template da incollare in EmailJS per l'email di conferma
  run.js, gen-*.js, gen.html   generatore dei modelli 3D procedurali attuali
  foto/                        foto del negozio usate come quadri nella stanza 3D
  proxy/                       Cloudflare Worker che inoltra le statistiche a PostHog (worker.js, wrangler.toml)
```

## Lingue

- Il selettore con le bandiere è in alto a destra; la scelta resta salvata nel browser. Un link con `?lang=en` (o `fr`, `de`, `es`, `ru`) apre il sito direttamente in quella lingua.
- Ogni testo dell'HTML ha un attributo `data-i18n="chiave"` (o `data-i18n-aria`, `-alt`, `-ph`); i testi generati dal codice usano `t('chiave', {variabili})`. Le traduzioni stanno in `lang/<lingua>.json` con le stesse chiavi di `lang/it.json`.
- Per aggiungere o cambiare un testo: modificalo in `lang/it.json` e nelle altre cinque lingue, mantenendo i segnaposto `{nome}` e i tag HTML.
- L'omaggio "se fai la brava / il bravo" si sceglie dal nome di battesimo (regola italiana: -a femminile, con eccezioni); nelle altre lingue la frase è neutra.

## Foto e prezzi

- Il catalogo ha solo prodotti di marca (50): i componenti "base" senza marca sono stati tolti. Ogni tipo di bici parte da una combinazione di marca adatta (`CFG.defaults` in `index.html`). Cambiando tipo restano le parti già scelte.
- Ogni componente ha una foto vera del prodotto in `foto/originali/` (da siti dei produttori e rivenditori), scontornata con `tools/rimuovi-sfondo.py`. Sellini dall'alto con il naso a destra, telai e ruote di lato. La lente su ogni scheda apre a schermo intero la foto originale (campo `zoom` del catalogo).
- I prezzi sono i listini italiani (IVA inclusa) di novembre 2026, dai siti ufficiali dei marchi o da rivenditori italiani: telai = kit telaio, ruote = coppia, pedali = coppia. Alcuni modelli sono fuori produzione (3T Superergo Team, Zipp SL-70 Aero, Garmin Rally RS200, Fizik Antares Versus Evo, Specialized Power Pro): il prezzo è l'ultimo noto o quello del successore.

## Modelli 3D e stanza

- I modelli dei 50 componenti di marca sono in `tools/custom/<cartella>/<modello>.js` (regole in [`tools/custom/LEGGIMI.md`](tools/custom/LEGGIMI.md)). Sono stati rifatti con un ciclo giudice/modellatore: un agente confronta il render con la foto e dà un voto su 10, un altro ridisegna (massimo 3 volte). Voti finali, novembre 2026: ruote 8,4 di media (9 su 10 sopra 8), sellini 7,5, pedali 7,4, manubri 7,1, telai 6,0.
- I telai Cannondale, Cervélo, Giant e Trek si vendono senza guarnitura: nel modello ne hanno una standard (`stdDrivetrain` in `tools/gen-parts.js`), perché la bici mostra sempre i pedali.
- Le pieghe senza attacco integrato usano lo stesso attacco a morsetto (`buildStem` in `tools/gen-parts.js`): morsetto da 40 mm inclinato come lo sterzo, tappo della serie sterzo, spessore da 10 mm, corpo rastremato e frontalino a 4 viti. Lo attaccano tutti i telai nel punto `ATTACH_stem`, 30 mm sopra il tubo sterzo.
- `node tools/render.js <uscita> [cartella/modello …]` affianca foto e render; `node tools/run.js models <cartella>/<modello>` rigenera un solo prodotto.
- La stanza (`tools/gen-shop.js`) è ricostruita sulle foto del negozio Circeo Be Wild di San Felice Circeo; `node tools/render-shop.js <uscita> <cartella_foto>` la confronta con le foto da quattro punti di vista (somiglianza stimata 63%).

## Prestazioni

- I modelli 3D (bici, stanza, bassotto, bici esposte) si scaricano solo quando si apre il configuratore, o appena si punta un bottone che ci porta. La home pesa circa 0,25 MB, più circa 130 KB di PostHog (se attivo), che si scarica dopo il resto della pagina.
- Ordine di caricamento nel configuratore: prima bici e stanza in parallelo (con "In caricamento… N%"), poi le miniature dei prodotti, poi bassotto e bici esposte. Le dimensioni dei .glb per la percentuale sono in `catalogo.json` (`sizes`).
- Telefoni, tablet e connessioni lente (modalità `LITE`): risoluzione massima 1,5×, ombre più leggere e niente bici esposte (circa 7 MB di modelli invece di 20).
- Memoria: oltre ai modelli in scena ne restano in memoria al massimo 8 (telefono) o 16 (computer); gli altri vengono liberati. Se iOS toglie il contesto WebGL compare un bottone per ricaricare.
- La scena 3D viene disegnata solo quando è sullo schermo.
- Le schede usano miniature JPEG da 320 px su fondo grigio chiaro (circa 12 KB l'una; JPEG perché alcuni iPhone non mostravano le WebP); la lente apre la foto originale.
- GitHub Pages comprime i .glb con gzip (la stanza passa da 3,8 a 1,4 MB).
- Pezzi uniti: in ogni modello le mesh con lo stesso materiale diventano una sola (`tools/unisci.js`). Restano separati
  i nodi che il sito usa o fa muovere (`ATTACH_*`, `CRANKSET`, `CLOCK_*`). Da 4.247 a 487 mesh in tutto, chiamate di disegno
  da 454 a 122 nella vista iniziale, .glb da 52 a 46 MB. Il generatore lo fa da solo; per i file già fatti: `node tools/unisci-glb.js`.
- Luci: delle 20 luci a punto e a faretto ne restano 8 (più l'emisferica), tabella `SHOP_LIGHTS` in `index.html`.
  Le intensità sono calcolate rendendo il contributo di ogni luce da 12 viste e scegliendo il gruppo più piccolo che dà
  la stessa immagine (SSIM 0,99 sulle viste usate, 0,98 su 8 viste nuove). Un fotogramma costa circa il 43% in meno.

## Crediti

- Bassotto 3D: [“Dachshund Sculpt”](https://sketchfab.com/3d-models/dachshund-sculpt-d3a7b645e89244939ba15c3141cf94d0) di Angelina (@angelinart), CC BY 4.0.
- Doghe di legno: [Japanese Cedar Planks](https://polyhaven.com/a/japanese_cedar_planks), Poly Haven, CC0.
- Le altre foto dei prodotti sono dei rispettivi produttori, usate per mostrare i componenti in vendita.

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
- Telefono ed email del negozio sono ancora segnaposto (`[TELEFONO]`, `[EMAIL]`).

## Statistiche, mappe di calore e diario degli errori

Come è costruito e come gestirlo (account, impostazioni, prove, problemi già visti): [`ARCHITETTURA.md`](ARCHITETTURA.md).

Il sito usa [PostHog](https://posthog.com) (server UE, gratuito fino a 1 milione di eventi e 5.000 registrazioni al mese). Finché `POSTHOG.key` in `index.html` è vuota non si carica nulla e il banner non compare.

Per attivarlo:
1. Crea un account su **eu.posthog.com** (scegli il server europeo) e un progetto per il sito.
2. In **Settings → Project** copia la **Project API key** (`phc_…`) e mettila in `POSTHOG.key` (è pubblica per scelta di PostHog, si può committare).
3. Sempre nelle impostazioni del progetto: attiva **Session replay** (registrazioni), **Heatmaps** e **Exception autocapture**; in **Authorized URLs** metti `https://micheleciciolla.github.io`; in **Toolbar** abilita lo stesso dominio per vedere le mappe di calore sopra il sito.

Consenso (banner in basso, sei lingue; si riapre da "Preferenze statistiche" nel footer):
- **Nessuna scelta**: eventi anonimi senza cookie (ogni visita è un visitatore nuovo), niente registrazioni.
- **Accetto**: cookie di PostHog, visitatore riconosciuto tra una visita e l'altra, registrazione della visita. I campi dei moduli e i testi con nome ed email (classe `ph-mask`) sono sempre mascherati.
- **No grazie**: PostHog non si carica più e i suoi cookie vengono cancellati.

Cosa si vede in PostHog:
- **Web analytics**: paesi e città, dispositivi, lingue, da dove arrivano, pagine viste. Ogni schermata del sito conta come pagina: `/home`, `/config`, `/checkout`, `/done`, `/contatti`, `/faq`…
- **Percorsi e funnel**: costruisci un funnel `home → config → checkout → done` o usa **Paths** per vedere dove abbandonano.
- **Mappe di calore** di clic e scorrimento, clic a vuoto ("dead clicks") e clic ripetuti per rabbia.
- **Registrazioni** delle visite, solo con consenso, con la console del browser.
- **Web vitals** (velocità percepita) ed **errori JavaScript** con lo stack.
- Eventi propri: `bike_type_selected` (`type`, `from`), `part_selected` (`part`, `option`, `brand`, `model`, `price`), `color_selected`, `photo_zoomed`, `camera_view`, `spin_toggled`, `language_changed`, `joke_shown`, `model_3d_ready` (`ms` di caricamento del 3D), `demo_data_filled`, `checkout_invalid` (`fields` sbagliati), `email_rejected`, `order_completed` (tipo, totale, acconto, ogni parte con colore), `summary_email` (`result`), `configure_another`, `consent_set`.
- Nel 3D: `stage_first_interaction` (primo gesto: `rotate`, `zoom` o `click`, e dopo quanti secondi), `stage_interaction` (gesti raccolti dopo 2 s di pausa: gradi di rotazione, zoom avanti/indietro, durata, distanza finale), `stage_click` (cosa c'era sotto il clic: `bike` con la `part`, `display_bike`, `dog`, `turntable`, `shop` con il nome dell'oggetto, `empty`), `stage_summary` (uscendo dal configuratore o dal sito: secondi con il 3D sullo schermo, totali di gesti, zoom e clic, distanza minima raggiunta). Su ogni evento: `lang`, `lite` (modalità telefono), `app_version`. Nome, email e indirizzo non vengono mai inviati.

Diario tecnico (per capire cosa è successo quando qualcosa va storto):
- Il sito tiene gli ultimi 200 messaggi (avvisi, errori, eventi, cambi di pagina) in memoria e nel browser (`localStorage`, chiave `darios-log`), quindi sopravvivono a un ricaricamento.
- A ogni errore (JavaScript, catalogo, modello 3D, WebGL perso, lingua, invio email) PostHog riceve un'eccezione con gli ultimi 60 messaggi (`recent_logs`) e la bici configurata in quel momento: in PostHog → **Error tracking**.
- `?debug=1` nell'indirizzo stampa in console anche i messaggi di debug e i log di PostHog; `darioLog()` nella console del browser scarica il diario in `darios-log.json`.
- **Proxy contro i blocchi pubblicità**: il sito non parla con `*.posthog.com` (che i blocchi pubblicità fermano) ma con `https://dario-bici.mikele-04.workers.dev`, un Cloudflare Worker gratuito (`tools/proxy/worker.js`) che inoltra script ed eventi al server UE di PostHog. Accetta eventi solo da `micheleciciolla.github.io` (e `localhost:8000` per le prove) e passa a PostHog l'IP del visitatore, così paese e città restano giusti. Per aggiornarlo: `cd tools/proxy && npx wrangler deploy` (serve `npx wrangler login` con l'account Cloudflare).
- **Quote gratuite** (piano gratuito senza carta: non si paga nulla, a quota finita i dati si fermano fino al mese dopo): PostHog 1 milione di eventi e 5.000 registrazioni al mese (una visita completa ≈ 45 eventi); Cloudflare Workers 100.000 richieste al giorno. Protezioni: al massimo 10 eventi al secondo e 10 errori per visita, registrazioni solo per visite di almeno 3 secondi. Consumi: PostHog → Settings → Billing; Cloudflare → Workers & Pages → dario-bici → Metrics.
- **Le prove automatiche non contano**: in PostHog i filtri "test account" (attivi di default in ogni grafico) escludono `HeadlessChrome` e `localhost`.

## Sicurezza

- **Content Security Policy** (`<meta http-equiv="Content-Security-Policy">` in testa a `index.html`, perché GitHub Pages non permette intestazioni HTTP): script, stili, font e connessioni solo dal sito e dai servizi usati (cdnjs, jsDelivr, Google Fonts, PostHog UE, EmailJS, DNS di Cloudflare). Niente iframe, plugin o invio di moduli altrove. **Un nuovo servizio esterno va aggiunto lì**, altrimenti il browser lo blocca (in console: "violates the following Content Security Policy directive").
- **Subresource Integrity**: three.js, OrbitControls, GLTFLoader ed EmailJS hanno l'impronta `sha384` (`integrity`): se il CDN servisse un file diverso, il browser non lo esegue. Cambiando versione di una libreria va ricalcolata: `curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A`. Lo script di PostHog non ha versione fissa e non può averla.
- **Referrer**: agli altri siti arriva solo il dominio, mai la pagina completa.
- **Repository GitHub**: HTTPS obbligatorio sul sito, avvisi e aggiornamenti di sicurezza Dependabot, scansione dei segreti con blocco del push, segnalazione privata delle vulnerabilità, ramo `main` protetto da force push e cancellazione (anche per gli amministratori). Wiki e Projects disattivati.
- Non si può fare su GitHub Pages: intestazioni HTTP vere (`X-Frame-Options`, `frame-ancestors`, HSTS personalizzato). Per averle servirebbe un proxy come Cloudflare davanti al sito.

## Email di conferma

- Con `prova@prova.it` non parte nessuna email: il sito mostra solo l'anteprima.
- Con un'altra email il sito controlla prima che il dominio esista e riceva posta (record MX tramite il DNS pubblico di Cloudflare). Non può garantire che la singola casella esista.
- L'invio vero usa [EmailJS](https://www.emailjs.com) (gratuito fino a 200 email al mese). Per attivarlo:
  1. Crea un account su EmailJS e in **Email Services** collega la casella del negozio (es. Gmail): ottieni il **Service ID**.
  2. In **Email Templates** crea un template, incolla in modalità Code il contenuto di [`tools/email-template.html`](tools/email-template.html), metti `{{subject}}` come oggetto e `{{to_email}}` come destinatario: ottieni il **Template ID**.
  3. In **Account → General** copia la **Public Key**; in **Account → Security** limita l'invio al dominio `micheleciciolla.github.io`.
  4. Inserisci le tre chiavi in `EMAILJS` dentro `index.html` (la Public Key è pubblica per scelta di EmailJS, si può committare).
- Variabili inviate al template: `to_email`, `to_name`, `subject`, `order_number`, `bike_type`, `lang`, `summary` (testo), `summary_html` (righe della tabella, da usare con tre graffe `{{{summary_html}}}`), `total`, `paid_now`, `due_at_pickup`, `shop_address` e i testi già tradotti nella lingua del cliente `hello_text`, `intro_text`, `paid_text`, `outro_text`, `footer_text`.
