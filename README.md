# NYTHERIS
**Every soul has a price.**  
Prototipo v0.1.2 — gioco dark fantasy 2D single player per browser.

## Giocare subito dopo la pubblicazione

La directory `docs/` contiene il gioco compilato, pronto per un server statico. Per GitHub Pages:

1. Crea un repository pubblico chiamato `nytheris`.
2. Estrai questo archivio e carica il **contenuto interno** della cartella Nytheris nel repository, mantenendo le directory.
3. In Settings → Pages, scegli **Deploy from a branch**, ramo `main`, cartella `/docs`, quindi Save.
4. Attendi che GitHub Pages mostri il link. Per l'account Mholonz l'indirizzo atteso è `https://mholonz.github.io/nytheris/` (diventa effettivo solo dopo la pubblicazione).

Alternativa consigliata per sviluppo continuo: in Settings → Pages scegli **GitHub Actions**. È già incluso un workflow `.github/workflows/pages.yml` che esegue test, build e deploy. Avvialo dal tab Actions. I due metodi sono alternativi: se scegli GitHub Actions non serve ricompilare manualmente docs.

## Avviare il progetto sul PC

Richiede Node.js 22 o successivo. Apri un terminale nella cartella estratta:

```bash
npm ci
npm run dev
```

Apri l'indirizzo locale stampato dal terminale. Per ricompilare: `npm run build`.
Per rigenerare la versione statica da pubblicare tramite ramo, sostituisci tutto il contenuto di `docs/` con `dist/` appena compilato (mantieni anche il file vuoto `.nojekyll`).
Per eseguire i test: `npm test`. Per giocare dalla cartella compilata, usa un server HTTP (non aprire index.html direttamente dal filesystem, perché i moduli JavaScript possono essere bloccati). Per esempio: `npm run preview`.

## Regole prototipo

- Dal rifugio, esplora con WASD, frecce o clic. Raggiungi il varco e premi E, oppure usa il pulsante nel pannello missione.
- Nel villaggio le palizzate, le case e l’altare delimitano le zone percorribili. I clic sul terreno aggirano gli ostacoli; il costo di evocazione è visibile direttamente sulle carte, anche sul campo.
- Seleziona 20 carte dal deposito. A ogni combattimento hai anche 10 carte sacrificali, 5 carte iniziali in mano e una pesca per turno. I mazzi sono finiti.
- Cinque corsie, 20 HP giocatore, attacchi automatici a fine turno.
- Sangue: seleziona esattamente il numero di alleati da sacrificare. Ossa: morte alleati. Anime: morte nemici. Ossa/anime durano per il singolo combattimento.
- Le evocazioni richiedono le risorse prima del rituale. I sacrifici liberano le proprie corsie e producono ossa.
- Runa del vigore: 2 anime per +1 attacco e +1 salute temporanei, una volta per turno.
- Altare runico al rifugio: 3 frammenti per +1/+1 permanente, fino al livello 5.
- Spedizione: 2 incontri normali in ordine casuale e 1 boss; puoi rientrare dopo ogni vittoria. In caso di morte, perdi le carte portate in spedizione e il bottino; il deposito resta al sicuro. Puoi recuperare un mazzo iniziale gratuito se non possiedi 20 carte.
- I danni delle creature non persistono tra battaglie. Per ora il personaggio recupera tutti gli HP all'inizio di ogni incontro.
- Il prototipo comprende dodici definizioni originali di creature e illustrazioni, comprese le offerte e il boss ottenibile come ricompensa. Non comprende ancora magie/equipaggiamenti, NPC dialoganti, storia completa o dungeon complessi.
- La mappa usa Phaser 3, con grafica pixel art procedurale, villaggio recintato con collisioni, percorsi automatici e movimenti in tempo reale. I combattimenti e le interfacce usano TypeScript e DOM/CSS per rendere leggibile ogni carta.

## Salvataggi ibridi

La modalità ospite funziona subito. Il salvataggio automatico locale usa localStorage: è persistente nello stesso browser/origine, ma non tra browser o PC. Dal menu Salvataggi, esporta un JSON o importa un backup.

Per abilitare la sincronizzazione cloud:

1. Crea un progetto Supabase e abilita l'autenticazione Email.
2. Esegui `supabase/schema.sql` nell'SQL Editor del progetto. Le policy RLS consentono a ogni account di leggere e modificare solamente il suo salvataggio. Lo script è destinato a un database nuovo; non rieseguirlo se le policy esistono senza prima controllarle.
3. Per lo sviluppo locale, copia `.env.example` in `.env.local` e aggiungi URL del progetto e chiave **publishable/anon**. Non usare mai la service_role né una chiave segreta nel client.
4. Per il deploy tramite GitHub Actions, imposta le variabili Repository variables (Settings → Secrets and variables → Actions → Variables): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Sono dati pubblici del client, protetti da RLS lato server. Avvia il deploy. Se pubblichi con docs, ricompila in locale con quelle due variabili e aggiorna la directory docs.
5. In Supabase Auth URL Configuration imposta Site URL sull'indirizzo effettivo del gioco, ed eventuali redirect autorizzati per lo sviluppo. Se la conferma email è abilitata, la registrazione richiede la conferma.
6. Dal gioco accedi o registrati. Seleziona Carica dal cloud o Invia al cloud; conferma la copia da conservare. Da quel momento la sincronizzazione è automatica durante la sessione. All'accesso da un nuovo PC, carica la copia cloud prima di giocare.
7. Le revisioni UUID evitano la sovrascrittura silenziosa se un altro dispositivo ha aggiornato il salvataggio. In caso di conflitto, esegui un backup JSON e scegli di nuovo la copia. La protezione non è anti-cheat: il gioco è single player.

Il cloud è implementato ma **non configurato né verificato contro un progetto Supabase reale**. Non sono incluse credenziali.

## Struttura

- `src/cards.ts`: definizioni, costi e statistiche.
- `src/combat.ts`: motore di combattimento indipendente dall'interfaccia.
- `src/save.ts`: profilo, spedizioni, progressione persistente.
- `src/world.ts`: mondo pixel art e input in Phaser.
- `src/world-art.ts`: pixel art originale, terreno, scenari, portali e sprite animati.
- `src/main.ts` e `src/style.css`: interfaccia.
- `public/assets/cards/`: illustrazioni WebP AI-generate originali.
- `tests/`: test automatici.
- `supabase/schema.sql`: schema database e policy di sicurezza.
- `docs/`: build statica v0.1.2.

## Origine grafica

Le 12 illustrazioni sono state create con il generatore di immagini integrato, come tavola 4×3 di ritratti dark fantasy originali (corvo, ratto, spirito, lupo, cavaliere scheletrico, spettro incappucciato, guardiano della foresta, demone, scheletro, folletto, cervo spettrale e sovrano) in stile pittorico realistico, ossidiana, viola, argento e cremisi. Le immagini sono state ritagliate ed esportate in WebP. La mappa è generata via codice.
