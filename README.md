[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/VzyEqkSI)
# Exam #4: "Il mio anno in..."
## Student: s333621 ANGIONE LINA 

## React Client Application Routes

- Route `/`: **HomePage**. Pagina principale che mostra l'elenco dei riepiloghi pubblici.
- Route `/login`: **LoginForm**. Pagina di login. Se l'utente è già autenticato, effettua un redirect alla Home, altrimenti mostra il modulo di accesso.
- Route `/user/:userId`: **UserProfile**. Dashboard personale dell'utente (accesso solo con Login). Mostra la lista dei riepiloghi creati dall'utente (sia pubblici che privati) e permette di gestirli.
- Route `/summaryCreation`: **CreateSummaryLayout**. Pagina dedicata alla creazione di un nuovo riepilogo "Il mio anno in..." (accesso solo con Login).
- Route `/edit/:summaryId`: **EditSummaryLayout**. Pagina per la modifica di un riepilogo esistente (titolo, pagine, ordinamento...)(accesso solo con Login).
- Route `/view/:summaryId`: **SummaryView**. Visualizzazione a schermo intero (senza Sidebar) del riepilogo finale per l'utente. Se il riepilogo è dell'utente loggato permette di modificare o eliminare i riepiloghi tramite i rispettivi bottoni.
- Route `*`: **NotFound**. Pagina di fallback (404) visualizzata quando viene inserito un URL non esistente.

## API Server

- GET `/api/summaries/public`
  - Descrizione: Restituisce la lista di tutti i riepiloghi che hanno visibilità pubblica.
  - Request parameters: Nessuno.
  - Response body: Un array JSON di oggetti riepilogo (es. `[{id: 1, title: "Mio 2024", themeId: 1, userId: 2, isPublic: 1, ...}, ...]`).

- GET `/api/summaries/user`
  - Descrizione: Restituisce tutti i riepiloghi creati dall'utente attualmente autenticato.
  - Request parameters: Nessuno (l'ID utente viene recuperato dalla sessione attiva).
  - Response body: Un array JSON di oggetti riepilogo appartenenti all'utente.

- GET `/api/summaries/:id`
  - Descrizione: Restituisce i dettagli di un singolo riepilogo, incluse le pagine associate. Se privato, verifica che l'utente sia il proprietario.
  - Request parameters: `id` (ID univoco del riepilogo).
  - Response body: Un oggetto JSON contenente i dati del riepilogo e un array `pages` con i dettagli delle pagine.

- POST `/api/summaries`
  - Descrizione: Crea un nuovo riepilogo annuale con le relative pagine.
  - Request parameters: Nessuno.
  - Request body: Oggetto JSON contenente: `title` (string), `themeId` (int), `isPublic` (boolean/int), `creationDate` (date string), `originalSummaryId` (opzionale), e un array `pages` (contenente oggetti con `imageId`, `text1`, `text2`, `text3`).
  - Response body: Oggetto JSON `{ id: <newSummaryId>, message: "Riepilogo creato con successo" }`.

- PUT `/api/summaries/:id`
  - Descrizione: Aggiorna un riepilogo esistente e sostituisce le sue pagine.
  - Request parameters: `id` (ID del riepilogo da modificare).
  - Request body: Oggetto JSON contenente i campi da aggiornare: `title`, `themeId`, `isPublic`, e il nuovo array di `pages`.
  - Response body: Vuoto (Status 200 OK) in caso di successo.

- DELETE `/api/summaries/:id`
  - Descrizione: Elimina un riepilogo e tutte le sue pagine associate.
  - Request parameters: `id` (ID del riepilogo da eliminare).
  - Response body: Vuoto (Status 204 No Content).

- POST `/api/sessions`
  - Descrizione: Effettua il login dell'utente.
  - Request body: Oggetto JSON `{ username: "...", password: "..." }`.
  - Response body: Oggetto JSON con i dati dell'utente autenticato (id, username, name).

- GET `/api/sessions/current`
  - Descrizione: Verifica se esiste una sessione attiva.
  - Request parameters: Nessuno.
  - Response body: Oggetto JSON con i dati dell'utente se autenticato, altrimenti errore 401.

- DELETE `/api/sessions/current`
  - Descrizione: Effettua il logout distruggendo la sessione corrente.
  - Request parameters: Nessuno.
  - Response body: Vuoto.

## Database Tables

- Table `users` - contiene le credenziali degli utenti registrati (`id`, `username`, `hash`, `salt`) per la gestione dell'autenticazione.
- Table `themes` - contiene l'elenco delle categorie tematiche disponibili per i riepiloghi (`id`, `name`), ad esempio "Viaggi" o "Musica".
- Table `images` - contiene le informazioni sulle immagini (`id`, `file_path`), collegandole al relativo tema (`theme_id`) e specificando il numero di campi di testo supportati dall'immagine (`max_text_fields`).
- Table `summaries` - contiene le informazioni principali dei riepiloghi (`id`, `title`, `creation_date`), inclusi i riferimenti all'autore (`user_id`) e al tema (`theme_id`). Gestisce inoltre la visibilità (`is_public`), se il riepilogo è un template (`is_template`) e l'eventuale link al riepilogo originale (`original_summary_id`).
- Table `pages` - contiene il contenuto delle singole pagine che compongono un riepilogo, collegando il riepilogo (`summary_id`) all'immagine di sfondo scelta (`image_id`). Memorizza i testi inseriti dall'utente (`text1`, `text2`, `text3`) e la posizione della pagina nella sequenza (`order_index`).

## Main React Components

- **`HomePage`** (in `HomePage.jsx`):
  Recupera e visualizza una griglia di riepiloghi pubblici condivisi dalla community. Utilizza il componente `SummaryCard` per mostrare ogni singolo riepilogo.

- **`SummaryForm`** (in `SummaryForm.jsx`):
  È il componente centrale per la creazione e la modifica dei riepiloghi, strutturato in vari step:
  * **Step 1:** Raccoglie le informazioni generali (Titolo, Visibilità Pubblica/Privata, Tema).
  * **Step 2:** Permette all'utente di selezionare, solo in fase di creazione, un template predefinito basato sul tema scelto(opzionale).
  * **Step 3:** Consente agli utenti di aggiungere/rimuovere pagine, selezionare le immagini disponibili e inserire i campi di testo. Usa `NavigationSummary` per fornire un'anteprima in tempo reale delle slide prima di salvare.

- **`NavigationSummary`** (in `SummaryView.jsx`):
  Implementa la logica dello slideshow per la visualizzazione di un riepilogo. Renderizza l'immagine di sfondo e le sovrapposizioni di testo basandosi sulle coordinate definite in `IMAGE_SETTINGS`. Gestisce la navigazione (Avanti/Indietro), il conteggio delle pagine e mostra i pulsanti "Modifica" ed "Elimina" se il visualizzatore è il proprietario.

- **`SummaryCard`** (in `SummaryLayout.jsx`):
  Componente usato per visualizzare ogni singolo riepilogo della lista di riepiloghi in Homepage o nel Profilo. Visualizza titolo, autore e tema e permette di selezionare il riepilogo da visualizzare. In Homepage implementa la logica di **"Duplica"**, permettendo agli utenti loggati di clonare un riepilogo pubblico come nuova bozza usando `SummaryForm`.

- **`UserProfile`** (in `UserProfile.jsx`):
  Rappresenta il profilo personale dell'utente autenticato mostrando la lista dei riepiloghi di sua proprietà(usando `SummaryCard`). Include i filtri "Pubblici" e "Privati", e fornisce un pulsante di Crea per creare un nuovo riepilogo.

- **`SummaryView`** (in `SummaryView.jsx`):
  Componente per la rotta di visualizzazione del riepilogo (`/view/:id`). È responsabile del recupero dei dati del riepilogo tramite API e del passaggio dei dati al componente `NavigationSummary` per mostrare le slide del riepilogo.

- **`CreateSummaryLayout` & `EditSummaryLayout`** (in `SummaryLayout.jsx`):
  Componenti che configurano il contesto per `SummaryForm`. 
  `CreateSummaryLayout` gestisce la chiamata API per l'aggiunta di un nuovo riepilogo (`API.addSummary`).
  `EditSummaryLayout` recupera i dati esistenti e gestisce l'aggiornamento di un riepilogo(`API.updateSummary`).

(only _main_ components, minor ones may be skipped)

## Screenshot

![Visualizzazione Slideshow](./img/ScreenshotSlideshow.jpeg)

![Pagina di Creazione](./img/ScreenshotCreazione.jpeg)

## Users Credentials

- `alice@test.com`, `password`
- `bob@test.com`, `password`
- `carol@test.com`, `password`
- `admin@test.com`, `admin`