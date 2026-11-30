# Architettura: statistiche, proxy, diario degli errori e sicurezza

Come sono collegati i pezzi intorno al sito, dove stanno le chiavi e le impostazioni e cosa controllare quando qualcosa non va.
Il README spiega *cosa* fa ogni funzione; questo file spiega *come* è costruita e come gestirla.

## Schema

```
                         ┌─────────────────────────── browser del visitatore ───────────────────────────┐
                         │ index.html (GitHub Pages)                                                     │
                         │  ├─ three.js, OrbitControls, GLTFLoader, EmailJS  ← cdnjs / jsDelivr (SRI)   │
                         │  ├─ diario tecnico (LOGBUF, localStorage "darios-log")                        │
                         │  ├─ banner consenso (localStorage "darios-consent": si | no | assente)        │
                         │  └─ posthog-js  ──────────────┐                                               │
                         └───────────────────────────────┼───────────────────────────────────────────────┘
                                                         │ script + eventi + registrazioni
                                                         ▼
                         Cloudflare Worker  https://dario-bici.mikele-04.workers.dev   (tools/proxy/worker.js)
                           /static/*  → eu-assets.i.posthog.com   (in cache)
                           tutto il resto → eu.i.posthog.com      (solo da micheleciciolla.github.io e localhost:8000)
                                                         │
                                                         ▼
                         PostHog Cloud UE (eu.posthog.com) · progetto 375568 · piano gratuito
```

Altri servizi esterni, chiamati direttamente dal browser: Google Fonts, EmailJS (`api.emailjs.com`, spento finché mancano le chiavi), DNS di Cloudflare (`cloudflare-dns.com`, controllo del dominio email).

## Account e accessi

| Servizio | Account / risorsa | Accesso da qui | Note |
|---|---|---|---|
| GitHub | repo `micheleciciolla/darios-bike-lab`, Pages dal ramo `main` | `gh` con l'utente `micheleciciolla` (non quello attivo di default: `GH_TOKEN=$(gh auth token --hostname github.com --user micheleciciolla)`) | push su `main` = pubblicazione (1–2 min; la CDN di Pages tiene la pagina fino a 10 min) |
| PostHog | progetto 375568, server UE, piano gratuito senza carta | MCP `posthog` (OAuth, scope **local**, solo questo progetto, in `~/.claude.json`) | chiave del progetto `phc_…` in `index.html`: è pubblica per scelta di PostHog |
| Cloudflare | Worker `dario-bici`, sottodominio `mikele-04.workers.dev`, piano Workers Free | `npx wrangler` (login OAuth già fatto) | aggiornare: `cd tools/proxy && npx wrangler deploy` |

Nessun token o segreto è nel repository. La chiave personale di PostHog non serve e non va mai messa nel sito.

## Statistiche (PostHog)

### Caricamento e consenso

- `startAnalytics()` aggiunge `POSTHOG.host + '/static/array.js'` dopo il `load` della pagina e poi chiama `posthog.init` (senza lo snippet ufficiale: `array.js` crea da solo `window.posthog`). Gli eventi chiesti prima che lo script arrivi aspettano in `phQueue`.
- Consenso (`darios-consent`):
  - assente: `persistence: 'memory'` (niente cookie, ogni visita è un visitatore nuovo), niente registrazioni;
  - `si`: `localStorage+cookie`, registrazione della visita;
  - `no`: PostHog non si carica; se era già caricato, `opt_out_capturing()` e cancellazione dei cookie `ph_*`.
- Il banner (`#consent`) compare solo con una chiave impostata e nessuna scelta; "Preferenze statistiche" nel footer lo riapre.
- Mascherati sempre nelle registrazioni: tutti i campi dei moduli (`maskAllInputs`) e gli elementi con classe `ph-mask` (titolo del riepilogo con il nome, testo di conferma, destinatario e saluto dell'email). Nome, email e indirizzo non sono mai proprietà di un evento.

### Pagine ed eventi

- Il sito è una pagina sola con viste (`go(v)`): ogni vista manda un `$pageview` con `$pathname` = `/darios-bike-lab/<vista>` (home, config, checkout, done, contatti, faq…), così Web analytics, Paths e funnel funzionano come con pagine vere. Il `$pageview` automatico di PostHog è spento (`capture_pageview:false`).
- Eventi propri: elenco completo nel README (sezione Statistiche). Su ogni evento: `lang`, `lite`, `app_version` (letta da `#ver`, l'ultima riga del footer).
- Automatici di PostHog: clic (`$autocapture`), `$pageleave`, mappe di calore, `$dead_click`, `$rageclick`, `$web_vitals`, `$exception`.

### Il 3D

- `watchStage()` ascolta `start`/`end` di OrbitControls e confronta la posizione della telecamera prima e dopo ogni gesto: rotazione in gradi, zoom avanti/indietro. I gesti si accumulano e partono come un solo `stage_interaction` dopo 2 s di pausa (la rotella dello zoom genera un gesto per scatto).
- Clic = pressione sotto 600 ms e 6 px: un raggio (`THREE.Raycaster`) trova l'oggetto sotto il cursore. Ogni pezzo della bici ha `userData.part` (assegnato in `instance()`); per il negozio si usa il **nome del materiale**, perché `tools/unisci.js` unisce le mesh per materiale e i nomi dei nodi diventano `mesh_N`.
- `stage_summary` parte uscendo da configuratore/pagamento e alla chiusura della pagina; il tempo "sullo schermo" conta solo i fotogrammi disegnati (il disegno si ferma quando la scena non si vede).
- Nelle registrazioni il riquadro 3D appare vuoto: il registratore copia la pagina, non il disegno WebGL. Per sapere cosa è successo nel 3D si guardano gli eventi `stage_*` accanto alla registrazione.

### Impostazioni del progetto PostHog (fatte via MCP, 30/11/2026)

Session replay attivo (minimo 3 s), mappe di calore, eccezioni, web vitals, clic a vuoto, console e rete nelle registrazioni; URL autorizzato `https://micheleciciolla.github.io` (serve alla toolbar delle mappe di calore). IP anonimizzati. Fuso orario del progetto: UTC.

Filtri "test account", attivi di default in ogni grafico:
- `$raw_user_agent` non contiene `HeadlessChrome`: le prove automatiche (Playwright) non contano;
- `$host` non contiene `localhost`: le prove in locale non contano.

Per vedere anche le prove, togliere "Filter out internal and test users" nel grafico.

## Proxy contro i blocchi pubblicità

- Perché: AdBlock, uBlock e simili bloccano `*.posthog.com`. In Firefox il blocco appare come "CORS request did not succeed, Status code: (null)" su `array.js`, seguito da `[darios] PostHog non caricato (blocco pubblicità?)`.
- `tools/proxy/worker.js`: `/static/*` va a `eu-assets.i.posthog.com` (risposta messa in cache), tutto il resto a `eu.i.posthog.com`. Rifiuta con 403 gli eventi da altri siti (`ALLOWED_ORIGINS`), toglie i cookie e passa a PostHog l'IP del visitatore (`X-Forwarded-For` da `CF-Connecting-IP`) per paese e città.
- Il nome del Worker e del sottodominio evita parole come "analytics", "stats" o "posthog", che le liste dei blocchi riconoscono.
- Prima pubblicazione su un sottodominio `workers.dev` nuovo: il certificato arriva dopo qualche minuto. Fino ad allora `curl` dà un errore TLS ("unexpected eof"), anche se il DNS risponde già.
- Prova rapida:
  ```
  W=https://dario-bici.mikele-04.workers.dev
  curl -s -o /dev/null -w "%{http_code}\n" $W/static/array.js                                     # 200
  curl -s -o /dev/null -w "%{http_code}\n" -X POST -H 'Origin: https://evil.example' -d '{}' $W/e/   # 403
  ```

## Diario degli errori

- `log(level, …)` scrive in `LOGBUF` (ultimi 200 messaggi: avvisi, errori, eventi, vista corrente) e lo copia in `localStorage["darios-log"]`, così sopravvive a un ricaricamento o a un crash del WebGL su iOS.
- `console.warn` e `console.error` sono reindirizzati nel diario, quindi anche i messaggi già presenti nel codice ci finiscono.
- `report(kind, err)` manda a PostHog un'eccezione con gli ultimi 60 messaggi (`recent_logs`) e la bici configurata. Lo usano: catalogo, modello 3D, WebGL perso, lingua, invio email. Gli errori JavaScript non gestiti arrivano da `capture_exceptions`, e `before_send` aggiunge lo stesso diario.
- `?debug=1` stampa in console anche i messaggi di debug e i log di PostHog; `darioLog()` nella console scarica `darios-log.json`.

## Sicurezza

- **Content Security Policy** in un `<meta>` in testa a `index.html` (GitHub Pages non permette intestazioni HTTP). Ogni nuovo servizio esterno va aggiunto lì, altrimenti il browser lo blocca. `blob:` e `data:` in `connect-src` servono a GLTFLoader per le texture dei `.glb`.
- **Subresource Integrity** (`sha384`) sui quattro script dai CDN. Cambiando versione: `curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A`. `array.js` di PostHog cambia versione da solo e non può avere SRI.
- Non possibili su GitHub Pages: `X-Frame-Options`, `frame-ancestors`, HSTS personalizzato (servirebbe Cloudflare davanti al sito con un dominio proprio).
- Repository GitHub: HTTPS obbligatorio, avvisi e aggiornamenti di sicurezza Dependabot, scansione dei segreti con blocco del push, segnalazione privata delle vulnerabilità, `main` protetto da force push e cancellazione (anche per gli amministratori), wiki e Projects spenti. La scansione "non-provider patterns" e i "validity checks" richiedono GitHub Advanced Security (a pagamento).
- 2FA: va attivata a mano su GitHub (github.com/settings/security) e su PostHog (Settings → User → Two-factor authentication, poi "Enforce 2FA" in Organization → Security).

## Quote gratuite e protezioni

Tutti e tre i servizi sono su piano gratuito senza carta: a quota finita i dati si fermano fino al periodo successivo, non si paga nulla.

| Quota | Limite | Una visita completa |
|---|---|---|
| PostHog eventi | 1.000.000 / mese | ≈ 45 eventi (≈ 20.000 visite al mese) |
| PostHog registrazioni | 5.000 / mese | 1 (solo visite ≥ 3 s) |
| PostHog eccezioni | 100.000 / mese | di solito 0 |
| Cloudflare Workers | 100.000 richieste / giorno | ≈ 15–40 (script, eventi, pezzi della registrazione) |

Protezioni nel codice: `rate_limiting` a 10 eventi al secondo (raffica massima 100), al massimo 10 `report()` per visita, gesti del 3D raggruppati.
Consumi: PostHog → Settings → Billing; Cloudflare → Workers & Pages → dario-bici → Metrics.

## Prove

- Le prove automatiche usano Chrome senza finestra (Playwright). PostHog scarta da sé i browser automatici: nelle prove, e solo lì, la pagina servita viene modificata al volo con `opt_out_useragent_filter: true`. Lo user agent resta "HeadlessChrome", quindi i filtri del progetto le escludono dalle statistiche.
- Per non mandare nulla a PostHog, intercettare `eu.i.posthog.com` o il proxy con `page.route(...)` e rispondere `{}`.
- Simulare un blocco pubblicità: `page.route(/posthog\.com/, r => r.abort('blockedbyclient'))`. Con il proxy gli eventi devono passare lo stesso.
- Server locale per le prove con il proxy: porta **8000** (`npm run avvia`), l'unica accettata dal Worker oltre al sito.

## Problemi già visti

| Sintomo | Causa | Rimedio |
|---|---|---|
| Nessun evento dal proprio browser | blocco pubblicità o "No grazie" salvato | ora c'è il proxy; per il consenso: "Preferenze statistiche" nel footer |
| Eventi in ritardo di 1–3 minuti | elaborazione di PostHog | normale; ricontrollare dopo qualche minuto |
| Due `$pageview` "home" quasi insieme | due caricamenti della pagina (`$window_id` diverso), es. Ctrl+Shift+R | nessuno: non è un errore |
| Texture del negozio mancanti, errori CSP su `blob:` | `connect-src` senza `blob:` | già corretto |
| La pagina vecchia resta online dopo il push | CDN di GitHub Pages (fino a 10 min) | aspettare, o aprire con `?v=<numero>` |
