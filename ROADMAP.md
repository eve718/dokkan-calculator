# Roadmap — URL pulite, SEO, SSG e condivisione

**Stato:** bozza da approvare (2026-12-18)
**Obiettivo:** trasformare il sito da MPA con URL `.html?...` a sito con URL pulite e staticamente pre-renderizzate, mantenendo il comportamento attuale del calcolatore.

---

## 1. Regole e principi

- **Nessuna URL `.html` pubblica nel sito finale.** Navigazione, card, breadcrumb, canonical, sitemap, JSON-LD e link di condivisione devono usare solo URL pulite (`/events/1722/`, `/damage-calculator/`, ecc.).
- `index.html` alla root e gli `index.html` dentro le directory generate sono **solo file di hosting**: l’URL pubblico è `/`, `/events/`, `/events/<eventId>/<stageId>/`.
- **Trailing slash canonico:** `/events/1722/` è la forma canonica; `/events/1722` viene normalizzato/reindirizzato alla forma con slash.
- **URL root-relative** in tutto il sito (`/css/...`, `/js/...`, `/dist/...`, `/events/...`): indispensabile per le pagine generate in sottocartelle.
- **ID stabili nei path:** usare gli ID dati (`1722`, `17220015`, …) senza slug che cambiano nel tempo; i nomi restano in title/H1/contenuto.
- **Stato interattivo in query string** solo per `phase`, modalità/stato Damage Calculator e deep link; questi parametri non generano pagine indicizzabili aggiuntive (canonical alla pagina base).
- **Single-battle fuso nella pagina stage:** gli stage con una sola battle non hanno una doppia URL `.../<stageId>/<stageId>/`.
- **Battle separate solo per stage multi-battle.**
- **Nessuna pagina fase generata in prima battuta:** le 194 fasi restano stato interattivo via `?phase=<phaseId>`.

### Dati attuali di riferimento

| Entità | Conteggio |
|---|---:|
| Eventi | 17 |
| Stage | 60 |
| Stage single-battle | 54 |
| Stage multi-battle | 6 |
| Battle totali | 103 |
| Battle in stage multi-battle (URL dedicate) | 49 |
| Fasi | 194 |
| Nemici | 236 |

---

## 2. Architettura URL

### 2.1 Flusso principale

```text
/                                      Home
/events/                               Lista eventi
/events/<eventId>/                     Pagina evento: elenco stage
/events/<eventId>/<stageId>/           Pagina stage
/events/<eventId>/<stageId>/<battleId>/ Pagina battle (solo stage multi-battle)
```

### 2.2 Mappa completa

| Vista | URL pubblico | File generato | Contenuto |
|---|---|---|---|
| Home | `/` | `index.html` | Landing (Browse events / Damage Calculator) |
| Lista eventi | `/events/` | `events/index.html` | Ricerca + card eventi |
| Evento | `/events/<eventId>/` | `events/<eventId>/index.html` | Stage dell’evento cliccabili |
| Stage single-battle | `/events/<eventId>/<stageId>/` | `events/<eventId>/<stageId>/index.html` | Stage + vista battle/fasi/nemici |
| Stage multi-battle | `/events/<eventId>/<stageId>/` | `events/<eventId>/<stageId>/index.html` | Elenco battle dello stage |
| Battle multi-battle | `/events/<eventId>/<stageId>/<battleId>/` | `events/<eventId>/<stageId>/<battleId>/index.html` | Fasi e nemici della battle |
| Fase selezionata | `...?phase=<phaseId>` | stessa pagina | Stato UI, aggiornato con `replaceState`; canonical senza query |
| Damage Calculator (Custom ATK) | `/damage-calculator/` | `damage-calculator/index.html` | Tool manuale + contenuto SEO |
| Damage Calculator (Benchmarks) | `/damage-calculator/benchmarks/` | `damage-calculator/benchmarks/index.html` | Boss Benchmarks + contenuto SEO |
| Sotto-tab benchmark | `/damage-calculator/benchmarks/?section=recent\|top` | stessa pagina | Stato UI; canonical alla pagina benchmark |

### 2.3 Regole single-battle / multi-battle

- **Single-battle (54 stage):** la card dello stage nella pagina evento porta a `/events/<eventId>/<stageId>/`; la fase è `?phase=<phaseId>`. La vista mostra direttamente fase/nemici come oggi fa `enemies.html`.
- **Multi-battle (6 stage):** la card dello stage porta a `/events/<eventId>/<stageId>/` che elenca le 49 battle; ogni battle porta a `/events/<eventId>/<stageId>/<battleId>/`; la fase è `?phase=<phaseId>`.
- Un’eventuale richiesta a `/events/<eventId>/<stageId>/<battleId>/` dove la battle coincide con l’unica battle dello stage viene canonicalizzata/reindirizzata alla URL stage.

### 2.4 Convenzioni canonical e indicizzazione

- Canonical self per `/`, `/events/`, `/events/<eventId>/`, `/events/<eventId>/<stageId>/`, `/events/<eventId>/<stageId>/<battleId>/`, `/damage-calculator/`, `/damage-calculator/benchmarks/`.
- Tutte le URL canoniche hanno trailing slash; `/events/1722` deve rispondere **301** a `/events/1722/` (verifica Netlify/pretty URLs in §4.1.A), mai 200 su entrambe le varianti.
- Canonical senza parametri per `?phase=`, `?mode=damage`, stato DC e `?section=`.
- Le vecchie URL `.html?...` non compaiono in sitemap, canonical, link interni o JSON-LD.
- Sitemap solo con URL canoniche pulite; `lastmod` da build/commit.

### 2.5 Conteggio URL canoniche previste

- `/` + `/events/` = 2
- 17 pagine evento
- 60 pagine stage
- 49 pagine battle multi-battle
- 2 pagine Damage Calculator
- **Totale: 130 URL canoniche** (le 49 battle possono essere escluse dall’indice in prima release se il contenuto non è abbastanza unico; in tal caso restano comunque generate per il routing).

---

## 3. URL e stato del Damage Calculator

### 3.1 Route

| Funzione | URL | Note |
|---|---|---|
| Custom ATK | `/damage-calculator/` | Pagina principale, canonical self |
| Boss Benchmarks | `/damage-calculator/benchmarks/` | Hub benchmark, default `Recent Events` |
| Sotto-sezione | `/damage-calculator/benchmarks/?section=recent` / `?section=top` | Aggiornata con `replaceState`; canonical senza query |
| Risultato manuale condiviso | `/damage-calculator/?v=1&enemy_atk=...&...` | Stessa pagina, stato in query; canonical `/damage-calculator/` |
| Boss benchmark specifico (opzionale) | `/damage-calculator/benchmarks/?section=top&boss=<phaseId>` | Deep link funzionale; da valutare in seguito come URL dedicata |
| My Damage su fase | `/events/<eventId>/<stageId>/<battleId>/?phase=<phaseId>&mode=damage` | Single-battle senza segmento battle: `/events/<eventId>/<stageId>/?phase=<phaseId>&mode=damage` |

### 3.2 Stato condivisibile Custom ATK

Parametri query leggibili, solo se diversi dal default, con versione:

```text
/damage-calculator/?v=1&enemy_atk=1500000&def_lower=30&def_ignore=0&crit=1&char_type=STR&char_class=Super&char_defense=45000&char_damage_reduction=20&char_type_boost=10&char_stacked_def=15&char_passive_guard=1
```

| Param | Significato |
|---|---|
| `v` | Versione formato stato (iniziale `1`) |
| `enemy_atk` | ATK nemico |
| `def_lower` | DEF Lowering (%) |
| `def_ignore` | DEF Ignored on Crit (%) |
| `crit=1` | Crit attivo |
| `char_type` | `STR` / `TEQ` / `INT` / `PHY` / `AGL` |
| `char_class` | `Super` / `Extreme` |
| `char_defense` | DEF personaggio |
| `char_damage_reduction` | Damage Reduction (%) |
| `char_type_boost` | Type DEF Boost Lv |
| `char_stacked_def` | Stacked DEF (%) |
| `char_passive_guard=1` | Passive Guard |

Regole:
- Decodifica con validazione e clamp (percentuali 0–100, tipi/classe ammessi, numeri finiti); parametri invalidi ignorati.
- Precedenza alla query string rispetto a `sessionStorage`; poi salvataggio in sessione.
- `replaceState` debounced durante la modifica, senza creare voci history.
- Canonical e OG URL sempre sulla pagina base, mai sullo stato.
- Share button usa `location.href` + `navigator.share` con fallback copia link.
- Gli URL con stato non entrano in sitemap.

### 3.3 Benchmark e sotto-sezioni

- Prima release: `?section=recent|top`, canonical `/damage-calculator/benchmarks/`.
- Evoluzione opzionale: promuovere a pagine statiche `/damage-calculator/benchmarks/recent-events/` e `/damage-calculator/benchmarks/highest-damage-bosses/` solo se hanno contenuto statico realmente distinto e canonical self.
- Deep link per singolo boss: `?section=top&boss=<phaseId>`; pagine per-boss (`/damage-calculator/benchmarks/<eventId>/<stageId>/<battleId>/<phaseId>/`) rimandate a dopo valutazione SEO.
- Possibile OG image dinamica futura via Netlify Function (`/og/damage?...png`), non in prima release.

---

## 4. Vincolo vincolante: pagine `.html` fuori dal sito finale

**Interpretazione operativa del requisito:** il sito finale non deve contenere né esporre pagine `.html` come URL pubbliche; le vecchie pagine `.html` possono essere raggiunte **solo** digitando manualmente l’URL legacy (transizione/backward compatibility) e devono comunque portare alla URL pulita.

Regole:
- [ ] Nessun link interno (card, breadcrumb, bottoni, footer, home) punta a un file `.html`.
- [ ] Nessuna canonical, sitemap, JSON-LD o URL di condivisione contiene `.html`.
- [ ] I file legacy `events.html`, `stages.html`, `battles.html`, `enemies.html`, `damage-calculator.html` non fanno più parte del sito finale: rimossi dal deploy e sostituiti da redirect 301 (dove il match query è gestito) oppure da bridge temporanei direct-access.
- [ ] Un eventuale bridge legacy (fase transitoria) è raggiungibile solo per inserimento manuale dell’URL, mai linkato, con:
  - `noindex,nofollow` nel meta robots;
  - canonical verso la URL pulita;
  - esclusione da sitemap;
  - redirect/`replaceState` automatico alla URL pulita.
- [ ] Gli `index.html` dentro le directory (`events/index.html`, `events/1722/index.html`, ecc.) sono consentiti: sono file di hosting per URL pulite con trailing slash, non URL pubbliche `.html`.
- [ ] `index.html` root è consentito come directory index di `/`; nessun link deve puntare a `/index.html`.
- [ ] **Eccezione infrastrutturale:** `google66b5beffba7aae73.html` (verifica Google Search Console) resta nella root, non linkato e non in sitemap. Eventuali file piattaforma (`robots.txt`, `sitemap.xml`, `site.webmanifest`, favicon, eventuale `404.html`) sono fuori dal divieto perché non sono pagine di contenuto.
- [ ] Test automatico che fallisce se compaiono link/canonical/sitemap con `.html` (con whitelist per verifica Google e file infrastrutturali).
- [ ] Redirect legacy verificati con URL digitati manualmente, inclusi i casi con query (`stages.html?event=...`, `battles.html?event=...&stage=...`, `enemies.html?...`, `damage-calculator.html?mode=benchmarks`).

---

## 4.1 Dettagli operativi vincolanti (Netlify, server locale, stato DC)

Questi tre punti sono vincoli di implementazione dello Step 1/3 e vanno verificati prima di scrivere codice di routing.

### A. Trailing slash e Netlify pretty URLs

- Stato attuale di `netlify.toml`: `publish = "."`, redirect 301 solo per `/index.html` → `/`; non ci sono regole esplicite per il trailing slash né `pretty_urls` dichiarato.
- Netlify gestisce nativamente cartelle con `index.html` e pretty URLs: verificare in deploy preview che `/events/1722` risponda **301** a `/events/1722/` e non 200.
- Se Netlify non normalizza automaticamente (o per renderlo esplicito), aggiungere regole 301 in `netlify.toml` / `_redirects` per tutte le famiglie di route:
  - `/events` → `/events/`
  - `/events/:eventId` → `/events/:eventId/`
  - `/events/:eventId/:stageId` → `/events/:eventId/:stageId/`
  - `/events/:eventId/:stageId/:battleId` → `/events/:eventId/:stageId/:battleId/`
  - `/damage-calculator` → `/damage-calculator/`
  - `/damage-calculator/benchmarks` → `/damage-calculator/benchmarks/`
- Aggiungere/verificare `pretty_urls = true` (se supportato dalla configurazione Netlify) e testare che non si creino loop o catene di redirect.
- **Test obbligatorio deploy preview:** `curl -I` su ogni variante senza slash e con slash; la senza slash deve essere 301 verso la con slash, la con slash 200; canonical HTML sempre con slash.
- Le regole esplicite vanno aggiunte solo dopo aver verificato il comportamento reale di Netlify, per non duplicare/contrastare la normalizzazione nativa.

### B. Collisione file legacy `.html` e nuove directory

- Durante la transizione in root coesistono i file legacy (`events.html`, `damage-calculator.html`, ecc.) e le nuove cartelle (`events/index.html`, `damage-calculator/index.html`, ecc.).
- Su Netlify le nuove directory con `index.html` hanno priorità gestita dalla piattaforma, ma in locale alcuni server statici possono dare priorità al file `.html` o rispondere diversamente a `/events/` vs `/events`.
- Prima dello Step 1/2 verificare il comportamento con i server usati in sviluppo:
  - `python -m http.server`
  - `npx http-server`
  - `netlify dev` (riferimento consigliato per replicare Netlify)
- Usare sempre URL con trailing slash nei test locali e non basare il routing sull’auto-fallback dei server statici.
- Non risolvere la collisione con redirect/hack locali permanenti: la soluzione definitiva resta la rimozione dei file legacy `.html` dal deploy finale (§4).
- Aggiungere uno smoke test/checklist locale che apra `/events/`, `/events/<id>/`, `/events/<id>/<stageId>/` e `/damage-calculator/` con i server sopra.

### C. Precedenza query vs `sessionStorage` nel Damage Calculator

Politica da implementare nello Step 3 (Fase 3):

1. **URL con parametri di stato riconosciuti** (es. `?v=1&enemy_atk=...`):
   - precedenza assoluta alla query;
   - partire dai valori **default** e applicare solo i parametri presenti (i parametri omessi valgono default, non devono ereditare valori vecchi da `sessionStorage`);
   - validare/clampare i valori;
   - salvare lo stato applicato in `sessionStorage`;
   - normalizzare l’URL con `replaceState` (rimuovere parametri invalidi/sconosciuti/default; mantenere i parametri validi non-default per rendere l’URL condivisibile, preservando `history.state` per lo scroll memory).
2. **URL senza parametri di stato** (`/damage-calculator/`):
   - ripristinare l’ultimo stato da `sessionStorage` (esperienza fluida al ritorno dall’altra pagina);
   - non cancellare `sessionStorage` quando si naviga via.
3. **Modifica input da parte dell’utente**:
   - aggiornare `sessionStorage` e, con debounce, l’URL con `replaceState` (senza nuove voci history);
   - inviare solo valori non-default;
   - se tutti i valori tornano default, rimuovere i parametri di stato dall’URL.
4. **Share result**:
   - usare l’URL corrente normalizzato se contiene stato; in alternativa ricostruire l’URL dallo stato con lo stesso encoder;
   - canonical e sitemap restano sempre sulla pagina base senza query.
5. **Test obbligatori**:
   - query → applica e salva in `sessionStorage`;
   - query parziale → i campi mancanti sono default, non valori vecchi di sessione;
   - nessuna query dopo navigazione → ripristina ultimo stato da `sessionStorage`;
   - parametri invalidi → ignorati/clampati;
   - reset ai default → query rimossa;
   - `replaceState` non crea history entry né perde `history.state`.

---

## 5. Piano di implementazione

### Fase 0 — Baseline e prerequisiti

- [ ] Committare/pushare le modifiche pendenti già testate (fix Passive Guard, allineamento mobile pannello personaggio, visibilità freccia ↑, layout tray nemici sconfitti).
- [ ] Eseguire `npm test` e `git hook run pre-commit` sulla baseline.
- [ ] Creare branch dedicato (es. `feat/clean-urls-ssg`).

### Fase 1 — Routing pulito nel client

**File principali:** `js/navigation.js`, `js/app.js`, `js/benchmarks.js`, `js/enemies-page.js`, `js/damage-calculator-page.js`, HTML template.

**Stato:** implementazione client completata su `feat/seo-ssg-routing` e coperta da test (`npm test`); restano da verificare in deploy preview Netlify e con le directory generate le condizioni §4.1.A/§4.1.B.

- [x] Definire in `js/navigation.js` le route canoniche e aggiornare `buildPageUrl()`:
  - `home` → `/`
  - `events` → `/events/`
  - `stages` (pagina evento) → `/events/<eventId>/`
  - `battles` (pagina stage) → `/events/<eventId>/<stageId>/`
  - `enemies`:
    - single-battle → `/events/<eventId>/<stageId>/`
    - multi-battle → `/events/<eventId>/<stageId>/<battleId>/`
  - `damage-calculator`: manual → `/damage-calculator/`; benchmarks → `/damage-calculator/benchmarks/`
  - Tutte le URL devono essere root-relative (niente `events.html`, niente path relativi).
- [x] Aggiungere helper dedicati per distinguere stage single/multi-battle e costruire URL con `?phase=<phaseId>` / `?mode=damage`.
- [x] Aggiornare breadcrumb e back button alle nuove URL (Home > Events > Event > Stage > Battle; Home > Damage Calculator > Boss Benchmarks).
- [x] Aggiornare card eventi/stage/battle, benchmark card e link home alle nuove URL.
- [x] In `js/app.js` implementare il parser del pathname:
  - `/` → home
  - `/events/` → events
  - `/events/<eventId>/` → stages
  - `/events/<eventId>/<stageId>/` → battles oppure enemies se single-battle
  - `/events/<eventId>/<stageId>/<battleId>/` → enemies
  - `/damage-calculator/` → damage-calculator, mode `manual`
  - `/damage-calculator/benchmarks/` → damage-calculator, mode `benchmarks`
- [x] Normalizzare trailing slash e `/index.html`; gestire URL non valide con pagina errore coerente.
- [ ] Generare sempre URL con trailing slash finale e verificare che `/events/1722` → 301 `/events/1722/` lato Netlify (vedi §4.1.A, `curl -I` in deploy preview).
- [ ] Prima dello Step 2, verificare la collisione tra file legacy `.html` e nuove directory con `python -m http.server`, `npx http-server` e `netlify dev` (vedi §4.1.B); usare sempre URL con slash nei test locali.
- [x] Mantenere fallback legacy per URL `.html?...` durante la transizione (solo per accesso manuale; vedi §4).
- [x] Supportare `mode=damage` sulla pagina enemies/battle: non forzare `AppConfig.setMode('atk')` quando il parametro richiede My Damage.
- [x] Aggiornare `NavigationState` / `resolvePageContext` per derivare event/stage/battle/phase da path + query.
- [x] Aggiornare test:
  - `scripts/_test-pages.js`
  - `scripts/_test-damage-page.js`
  - `scripts/_test-scroll.js` (scroll key su pathname puliti)
  - eventuali test che si aspettano URL `*.html`.

**Acceptance criteria Fase 1**
- Tutte le navigazioni interne usano URL pulite root-relative con trailing slash.
- Nessun link `href="*.html"` generato dall’app.
- Back/forward, reload, breadcrumb e scroll memory funzionano sulle nuove route.
- Stage single-battle e multi-battle si aprono correttamente; `?phase=` mantiene la fase selezionata.
- Le varianti senza slash rispondono 301 alla forma con slash (nessun 200 duplicato) e la navigazione locale funziona con almeno un server statico di riferimento (`netlify dev` consigliato).

### Fase 2 — Generatore statico (SSG) e pagine SEO

**Nuovi file:** `scripts/build-seo-pages.js`, `scripts/_test-seo-pages.js`.

**Stato:** generatore implementato e testato; output attuale = **129 pagine** (1 lista eventi + 17 eventi + 60 stage + 49 battle multi-stage + 2 Damage Calculator; la somma delle categorie elencate è 129) + `sitemap.xml` con 130 URL (include la home `/`). La home root `index.html` esistente non viene riscritta.

- [x] Creare lo script Node che carica `js/data.js` e `js/formulas.js` in sandbox `vm` (`window: {}`, `console`) e legge eventi/stage/battle/fasi/nemici e valori ATK/DEF effect.
- [x] Generare le pagine statiche:
  - `index.html` (home, già esistente; non rigenerata)
  - `events/index.html`
  - `events/<eventId>/index.html` (17)
  - `events/<eventId>/<stageId>/index.html` (60; single-battle include vista/contenuto battle)
  - `events/<eventId>/<stageId>/<battleId>/index.html` (49 per multi-battle)
  - `damage-calculator/index.html`
  - `damage-calculator/benchmarks/index.html`
- [x] Usare asset root-relative (`/css/...`, `/js/...`, `/dist/...`) in tutte le pagine generate, mantenendo lo stesso ordine script.
- [x] Generare contenuto statico dentro `#content`:
  - **Evento:** H1, descrizione unica, elenco stage linkati, riepilogo boss/ATK;
  - **Stage:** H1, descrizione unica, elenco battle (multi) o fasi/nemici (single), tabella ATK/DEF effect;
  - **Battle:** H1, fasi/nemici, valori ATK e link a stage/calcolatore;
  - **Damage Calculator:** H1, spiegazione, contenuto statico di supporto, link a benchmark;
  - **Benchmarks:** H1, tabella/elenco boss pre-renderizzato, link a evento/stage.
- [x] Metadata uniche per ogni pagina: `<title>`, meta description, canonical pulita, OG/Twitter, H1 coerente.
- [x] JSON-LD iniziale nelle pagine generate (poi arricchito in Fase 4).
- [x] Contenuto statico in `#content` sostituito da `js/app.js` al caricamento con la vista interattiva (comportamento richiesto per crawler/SSG).
- [x] Integrare il generatore in `package.json` (`build-seo-pages`) e in `npm run netlify-build`; `netlify.toml` usa già `npm run netlify-build`.
- [x] Decisione Git: ignorare in `.gitignore` le directory generate `/events/` e `/damage-calculator/` (rigenerate da `netlify-build`); mantenere tracciato `sitemap.xml` aggiornato dal generatore.
- [ ] Verificare in locale la coesistenza di `events.html`/`damage-calculator.html` legacy con le nuove directory (`events/`, `damage-calculator/`) secondo §4.1.B; usare `netlify dev` come riferimento e non introdurre workaround locali permanenti.
- [ ] Configurare/verificare Netlify trailing slash 301 e pretty URLs secondo §4.1.A; aggiungere regole esplicite solo se il test reale mostra 200 su entrambe le varianti.
- [x] Generare automaticamente `sitemap.xml` con le URL canoniche (130 URL attuali: home + 129 pagine generate), `lastmod` da ultimo commit di `js/data.js`, nessuna URL legacy/query/stato.
- [ ] Implementare la policy `.html` del §4: pagine legacy solo direct-access durante transizione, `noindex`, canonical pulita, fuori sitemap; poi rimozione/redirect definitivi.
- [x] Aggiungere test `_test-seo-pages.js`:
  - numero file generati atteso;
  - title/description/canonical unici e non vuoti;
  - nessun `.html` in canonical, sitemap, link interni;
  - URL sitemap ↔ file generati;
  - JSON-LD parsabile;
  - contenuto chiave presente (nomi eventi/stage/boss, ATK e DEF effect).

**Acceptance criteria Fase 2**
- `view-source`/`curl` delle pagine pulite mostra contenuto, H1, metadata, canonical e JSON-LD senza eseguire JS.
- `npm test` e `npm run netlify-build` generano e validano tutto.
- Sitemap contiene solo URL canoniche pulite.

### Fase 3 — URL e stato Damage Calculator + Share result

**File principali:** `js/damage-calculator-page.js`, `js/app.js`, `js/navigation.js`, `js/character-panel.js`, `js/calculator.js`, `js/enemies-page.js`, `js/utilities.js`.

**Stato:** Fase 3 completata: codec `encodeState`/`decodeState`, priorità query vs `sessionStorage`, aggiornamento live con debounce, Reset, `?section=recent|top&boss=<phaseId>`, deep link My Damage e pulsante **Share result** (Web Share API + fallback clipboard) implementati e testati. Card immagine/OG dinamica restano opzionali e rimandate.

- [x] Portare le modalità DC su route separate:
  - `/damage-calculator/` (manual)
  - `/damage-calculator/benchmarks/` (benchmarks)
  - aggiornare `activateMode` a `replaceState` sul nuovo path.
- [x] Gestire `?section=recent|top` (e opzionale `&boss=<phaseId>`) per le sotto-sezioni benchmark, canonical senza query.
- [x] Implementare codec stato manuale DC seguendo la policy completa §4.1.C:
  - encode/decode parametri della tabella §3.2;
  - versione `v=1`;
  - soli valori non-default;
  - validazione/clamp e fallback sicuro;
  - URL con stato → precedenza query, base default per i campi omessi (non ereditare vecchi valori di sessione), salvataggio in `sessionStorage`;
  - URL senza stato → ripristino da `sessionStorage`, senza cancellarlo navigando via;
  - normalizzazione con `replaceState` (mantenere query valida non-default, preservare `history.state`), debounce durante l’input, reset ai default rimuove i parametri.
- [x] Deep link My Damage: `?phase=<phaseId>&mode=damage` su stage/battle; all’apertura attivare la modalità My Damage senza resettare a Enemy ATK.
- [x] Aggiungere pulsante **Share result** (Damage Calculator manuale/benchmark + pagina nemici/My Damage):
  - `navigator.share({ title, text, url })` se disponibile;
  - fallback copia link/risultato con feedback (`Copied!` temporaneo);
  - URL assoluto già completo di stato, sincronizzato subito senza attendere il debounce;
  - pagina nemici: URL pulito con `?phase=<phaseId>&mode=damage` (parametri personaggio non inclusi in questa fase);
  - nessun URL con stato in canonical/sitemap.
- [ ] Opzionale (dopo base stabile): card immagine risultato con `<canvas>` (download/Web Share files) o OG image dinamica Netlify Function.
- [x] Aggiornare/aggiungere test:
  - round-trip encode/decode stato DC;
  - valori invalidi ignorati;
  - query completa/parziale → default per campi omessi, salvataggio in sessione;
  - nessuna query dopo navigazione → ripristino ultimo stato da `sessionStorage`;
  - reset ai default → query rimossa;
  - route `/damage-calculator/` vs `/damage-calculator/benchmarks/`;
  - deep link `mode=damage`;
  - `?section=recent|top&boss=<phaseId>` e replaceState al cambio tab.
- [x] Test share URL: non altera canonical (verificato anche da `_test-seo-pages` sulle pagine generate).

**Acceptance criteria Fase 3**
- Un link `/damage-calculator/?v=1&...` ricarica esattamente gli stessi input e risultati.
- Dopo aver aperto un link condiviso, navigando via e tornando su `/damage-calculator/` senza query viene ripristinato l’ultimo stato usato da `sessionStorage`.
- Il cambio modalità/benchmark aggiorna l’URL senza ricaricare la pagina.
- Canonical delle pagine DC resta la pagina base.
- Share result funziona su mobile (Web Share) e desktop (fallback copia link).

### Fase 4 — Dati strutturati Schema.org

**Stato:** JSON-LD avanzato implementato su homepage e tutte le 129 pagine generate; regressione automatica in `_test-seo-pages.js`. Resta la validazione manuale con Rich Results Test / schema.org validator.

- [x] Homepage: arricchire `WebApplication` con `@id`, `url`, `featureList`, `inLanguage`, `isAccessibleForFree`, `publisher`; aggiunto nodo `WebSite` con `@id`/`url` canonici (nessun `SearchAction` perché non esiste una URL di ricerca funzionante).
- [x] Pagine evento/stage/battle: `BreadcrumbList` coerente con breadcrumb visibile e URL assoluti canonical con trailing slash.
- [x] Pagine lista (`/events/`, pagine evento, pagine stage multi-battle): `CollectionPage` + `ItemList` con `ListItem` ordinati (`position`, `name`, `url` assoluto).
- [x] Pagine Damage Calculator (`/damage-calculator/` e `/damage-calculator/benchmarks/`): `WebApplication` mirato con descrizione e `featureList` specifiche.
- [ ] Eventuali `FAQPage`/`HowTo` solo con contenuti reali e visibili; niente rating/prezzi inventati (`aggregateRating` e `offers.price` assenti).
- [x] Test automatici: JSON-LD valido e parsabile su home + tutte le pagine generate, tipi attesi e breadcrumb coerenti con canonical.
- [ ] Validazione manuale con Rich Results Test e schema.org validator.

### Fase 5 — Chiusura policy `.html`, redirect e pulizia finale

**Stato:** Fase 5 completata e mergiata su `main` (PR #1, deploy di produzione attivo). `netlify.toml` esegue `npm run netlify-build` e applica redirect 301 per le pagine legacy (`.html` semplici, `stages.html`/`battles.html`/`enemies.html` con query). Il generatore produce anche `_redirects` (54 alias forzati 301) per portare gli URL legacy single-battle a 3 segmenti al canonical `/events/<event>/<stage>/` evitando i 404. I 5 file legacy di contenuto sono stati rimossi dal repo. Trailing slash delegato a Netlify Pretty URLs (default); nessuna regola slash forzata. QA curl su preview e produzione: `/events` e `/damage-calculator` → 301 con slash, tutte le pagine pulite 200, redirect legacy single-battle `301 → 301 → 200` e multi-battle `301 → 200`, `robots.txt` punta a `sitemap.xml` (130 URL pulite). Resta manuale l’invio sitemap/verifica indicizzazione in Google Search Console.

- [x] Verificare con grep/test che non esistano link, canonical, sitemap, JSON-LD o share URL contenenti `.html` (esclusi file infrastrutturali/verifica Google).
- [x] Convertire i bridge legacy in redirect 301 in `netlify.toml`/`_redirects` dove possibile (inclusi i casi con query) o mantenerli solo come fallback manuale direct-access durante la transizione.
- [x] Rimuovere dal deploy i file legacy di contenuto (`events.html`, `stages.html`, `battles.html`, `enemies.html`, `damage-calculator.html`) quando le nuove URL sono attive e indicizzate.
- [x] Verificare manualmente (inserimento URL) che ogni vecchia URL `.html` porti alla nuova URL pulita senza loop e senza servire una pagina `.html` linkabile.
- [x] Mantenere `google66b5beffba7aae73.html` e gli eventuali file infrastrutturali.
- [ ] Aggiornare `robots.txt`/`sitemap.xml`; inviare sitemap in Google Search Console e verificare indicizzazione delle pagine chiave. (`sitemap.xml` è aggiornata a 130 URL pulite; invio/verifica Search Console manuale in attesa di accesso autenticato.)

### Fase 6 — QA, deploy e validazione finale

- [x] `npm test`, `git hook run pre-commit`, `npm run netlify-build` verdi.
- [ ] Deploy preview Netlify e test mobile/desktop:
  - navigazione completa eventi → stage → battle → fase;
  - single-battle e multi-battle;
  - reload diretto su URL profonde;
  - back/forward, breadcrumb, scroll memory;
  - DC manual/benchmarks, share link, My Damage deep link.
  (Verificati su preview: redirect/trailing slash, pagine pulite single/multi-battle e DC; test interattivi completi ancora da fare su dispositivo.)
- [ ] Controlli SEO:
  - `curl`/view-source senza JS;
  - canonical e metadata uniche;
  - Rich Results Test;
  - Lighthouse mobile/desktop;
  - sitemap e robots;
  - nessuna URL `.html` interna.
  (Verificati in produzione: curl/no-JS, canonical/metadata, JSON-LD via test locali su 129 pagine, sitemap/robots, Lighthouse mobile `perf 86 / a11y 100 / bp 100 / seo 100` e desktop `perf 96 / a11y 100 / bp 100 / seo 100`; `heading-order` corretto nel follow-up `5cc0a12`. Rich Results Test manuale e invio Google Search Console da completare.)
- [x] Commit e push (con approvazione).

---

## 6. Test matrix

| Script | Cosa copre / da aggiornare |
|---|---|
| `scripts/_test-pages.js` | Pagine MPA, canonical pulite, sitemap, nessuna URL `.html` interna |
| `scripts/_test-damage-page.js` | URL route pulite, modalità DC, benchmark, bootstrap render |
| `scripts/_test-scroll.js` | Scroll memory su pathname puliti e query `phase/mode` |
| `scripts/_test-persist.js` | Persistenza input/fasi invariata |
| `scripts/_test-dist.js` | Bundle obfuscato invariato dopo aggiornamenti |
| `scripts/_test-seo-pages.js` | Nuovo: file generati, metadata, canonical, JSON-LD, sitemap, contenuto statico |
| `scripts/_test-url-state.js` | Nuovo/esteso: codec stato DC, round-trip, validazione, route parser |

---

## 7. Decisioni consigliate e punti aperti

**Default consigliati**
- Trailing slash canonico: sì (`/events/1722/`).
- Stage single-battle fuso nella pagina stage; battle separate solo per i 6 stage multi-battle.
- Fase via `?phase=<phaseId>`, nessuna pagina fase dedicata in prima release.
- DC: `/damage-calculator/` manuale e `/damage-calculator/benchmarks/` benchmark; sotto-tab via `?section=`.
- 49 pagine battle generate subito per routing/SEO; valutare se includerle in sitemap dopo review contenuti.
- Legacy `.html` solo accesso manuale durante transizione, poi redirect/rimozione.

**Punti da confermare prima della Fase 2**
- [ ] Le 49 pagine battle multi-battle devono essere indicizzabili subito in sitemap o restare `noindex` in prima release?
- [ ] I bridge legacy `.html` devono restare accessibili manualmente a tempo indeterminato (con redirect client) o essere rimossi definitivamente dopo un periodo di transizione?
- [ ] Le sotto-sezioni benchmark devono diventare pagine statiche separate (`/recent-events/`, `/highest-damage-bosses/`) in prima release o restare `?section=`?

---

## 8. Fuori scope / rimandato

- Migrazione a framework SSR/SSG (Astro/Next/Eleventy): non necessaria; il generatore Node custom resta compatibile con l’architettura vanilla attuale.
- Pagine dedicate per ogni fase (194) o per ogni nemico (236): da valutare solo con dati di ricerca e contenuto unico.
- OG image dinamica via Netlify Function e pagine benchmark per singolo boss: dopo la prima release stabile.
- Internazionalizzazione/multilingua: non prevista in questa roadmap.

