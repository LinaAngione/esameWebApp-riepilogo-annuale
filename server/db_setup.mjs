import sqlite3 from 'sqlite3';
import crypto from 'crypto';

// Connessione al database
const db = new sqlite3.Database('summary.sqlite', (err) => {
    if (err) throw err;
    console.log('Connected to the SQLite database.');
});

function generateCredentials(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 16).toString('hex');
    return { salt, hash };
}

db.serialize(() => {
    // 1. PULIZIA
    db.run('DROP TABLE IF EXISTS pages');
    db.run('DROP TABLE IF EXISTS summaries');
    db.run('DROP TABLE IF EXISTS images');
    db.run('DROP TABLE IF EXISTS themes');
    db.run('DROP TABLE IF EXISTS users');

    // 2. CREAZIONE TABELLE

    // Utenti
    db.run(`CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        hash TEXT NOT NULL,
        salt TEXT NOT NULL
    )`);

    // Temi
    db.run(`CREATE TABLE themes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
    )`);

    // Immagini
    // theme_id può essere NULL per permettere l'immagine vuota (ID 1) di non appartenere a nessun tema
    db.run(`CREATE TABLE images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        theme_id INTEGER, 
        file_path TEXT NOT NULL,
        max_text_fields INTEGER NOT NULL CHECK(max_text_fields IN (0, 1, 2, 3)),
        FOREIGN KEY(theme_id) REFERENCES themes(id)
    )`);

    // Riepiloghi
    db.run(`CREATE TABLE summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        theme_id INTEGER NOT NULL,
        is_public INTEGER NOT NULL DEFAULT 0,
        is_template INTEGER NOT NULL DEFAULT 0, 
        original_summary_id INTEGER, 
        creation_date TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(theme_id) REFERENCES themes(id)
    )`);

    // Pagine
    db.run(`CREATE TABLE pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        summary_id INTEGER NOT NULL,
        image_id INTEGER NOT NULL,
        text1 TEXT,
        text2 TEXT,
        text3 TEXT,
        order_index INTEGER NOT NULL,
        FOREIGN KEY(summary_id) REFERENCES summaries(id),
        FOREIGN KEY(image_id) REFERENCES images(id)
    )`);

    // 3. POPOLAMENTO DATI

    // --- A. UTENTI ---
    const u1 = generateCredentials('password');
    const u2 = generateCredentials('password');
    const u3 = generateCredentials('password');
    const admin = generateCredentials('admin');

    const insertUser = db.prepare('INSERT INTO users (username, hash, salt) VALUES (?, ?, ?)');
    insertUser.run('alice@test.com', u1.hash, u1.salt);
    insertUser.run('bob@test.com', u2.hash, u2.salt);
    insertUser.run('carol@test.com', u3.hash, u3.salt);
    insertUser.run('admin@test.com', admin.hash, admin.salt);
    insertUser.finalize();

    // --- B. TEMI ---
    db.run("INSERT INTO themes (name) VALUES ('Viaggi')"); 
    db.run("INSERT INTO themes (name) VALUES ('Musica')");

    // --- C. IMMAGINI ---
    const insertImg = db.prepare('INSERT INTO images (theme_id, file_path, max_text_fields) VALUES (?, ?, ?)');
    
    // 1. IMMAGINE VUOTA / DEFAULT -> ID 1
    // (theme_id: null, path: empty.jpg, campi: 0)
    insertImg.run(null, 'empty.jpg', 0); 
    
    // 2. TEMA 1: VIAGGI 
    insertImg.run(1, 'travel_1a.jpg', 1); 
    insertImg.run(1, 'travel_1b.jpg', 1);
    insertImg.run(1, 'travel_1c.jpg', 1);
    insertImg.run(1, 'travel_1d.jpg', 1); 
    
    insertImg.run(1, 'travel_2a.jpg', 2); 
    insertImg.run(1, 'travel_2b.jpg', 2);
    insertImg.run(1, 'travel_2c.jpg', 2);
    insertImg.run(1, 'travel_2d.jpg', 2); 
    
    insertImg.run(1, 'travel_3a.jpg', 3); 
    insertImg.run(1, 'travel_3b.jpg', 3);
    insertImg.run(1, 'travel_3c.jpg', 3);
    insertImg.run(1, 'travel_3d.jpg', 3); 

    // 3. TEMA 2: MUSICA 
    insertImg.run(2, 'music_1a.jpg', 1);
    insertImg.run(2, 'music_1b.jpg', 1);
    insertImg.run(2, 'music_1c.jpg', 1);
    insertImg.run(2, 'music_1d.jpg', 1); 

    insertImg.run(2, 'music_2a.jpg', 2); 
    insertImg.run(2, 'music_2b.jpg', 2);
    insertImg.run(2, 'music_2c.jpg', 2);
    insertImg.run(2, 'music_2d.jpg', 2); 

    insertImg.run(2, 'music_3a.jpg', 3); 
    insertImg.run(2, 'music_3b.jpg', 3);
    insertImg.run(2, 'music_3c.jpg', 3);
    insertImg.run(2, 'music_3d.jpg', 3); 

    insertImg.finalize();
    console.log("Images inserted. Empty=1, Viaggi=2-13, Musica=14-25.");

    // --- D. TEMPLATE ---
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, is_template, creation_date) 
            VALUES ('Template: Viaggio Classico', 4, 1, 1, 1, '2024-01-01')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, is_template, creation_date) 
            VALUES ('Template: Avventura Wild', 4, 1, 1, 1, '2024-01-01')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, is_template, creation_date) 
            VALUES ('Template: Rock Band', 4, 2, 1, 1, '2024-01-01')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, is_template, creation_date) 
            VALUES ('Template: Pop Hits', 4, 2, 1, 1, '2024-01-01')`);

    // --- E. RIEPILOGHI UTENTI ---
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, creation_date) 
            VALUES ('Alice 2024', 1, 1, 1, '2025-01-01')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, creation_date) 
            VALUES ('Alice Playlist', 1, 2, 0, '2025-01-02')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, creation_date) 
            VALUES ('Bob Rocks', 2, 2, 1, '2025-01-03')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, creation_date) 
            VALUES ('Bob Mountains', 2, 1, 0, '2025-01-04')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, creation_date) 
            VALUES ('Carol Summer', 3, 1, 1, '2025-01-05')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, creation_date) 
            VALUES ('Carol Jazz', 3, 2, 0, '2025-01-06')`);

    // Derivati
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, original_summary_id, creation_date) 
            VALUES ('Alice Remixes Bob', 1, 2, 1, 7, '2025-01-07')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, original_summary_id, creation_date) 
            VALUES ('Bob Remixes Carol', 2, 1, 1, 9, '2025-01-08')`);
    db.run(`INSERT INTO summaries (title, user_id, theme_id, is_public, original_summary_id, creation_date) 
            VALUES ('Carol Remixes Alice', 3, 1, 1, 5, '2025-01-09')`);

    // --- F. PAGINE ---
    
    const insertPage = db.prepare('INSERT INTO pages (summary_id, image_id, text1, text2, text3, order_index) VALUES (?, ?, ?, ?, ?, ?)');

    // Template 1 (Viaggi Classico) 
    insertPage.run(1, 2, 'Il mio anno in viaggi', null, null, 1);
    insertPage.run(1, 6, 'Il posto del cuore', 'Location', null, 2);
    insertPage.run(1, 10, 'Cosa porto con me', 'Ricordi', 'Amici', 3);
    
    // Template 2 (Viaggi Avventura) 
    insertPage.run(2, 3, 'Avventure 2024', null, null, 1);
    insertPage.run(2, 7, 'Adrenalina', 'Sport', null, 2);
    insertPage.run(2, 11, 'Traguardi', 'Vette', 'Sforzi', 3);
    insertPage.run(2, 5, 'Ritorno a casa', 'Relax', null, 4);

    // Template 3 (Musica Rock) 
    insertPage.run(3, 14, 'My Rock Year', null, null, 1);
    insertPage.run(3, 18, 'Best Concert', 'Band Name', null, 2);
    insertPage.run(3, 22, 'Anthem', 'Song', 'Album', 3);

    // Template 4 (Musica Pop) 
    insertPage.run(4, 15, 'Pop Vibes', null, null, 1);
    insertPage.run(4, 19, 'On Repeat', 'Artist', null, 2);
    insertPage.run(4, 23, 'Top 3', 'Hit 1', 'Hit 2', 3);

    // Alice (ID 5 - Viaggi) 
    insertPage.run(5, 2, 'Si parte!', null, null, 1);
    insertPage.run(5, 6, 'Spiaggia', 'Relax', null, 2);
    insertPage.run(5, 10, 'Fine', 'Ciao', 'Baci', 3);

    // Alice (ID 6 - Musica) 
    insertPage.run(6, 14, 'Intro', null, null, 1);
    insertPage.run(6, 18, 'Solo', 'Guitar', null, 2);
    insertPage.run(6, 22, 'Outro', 'Bye', 'Music', 3);
    
    // Bob (ID 7 - Musica)
    insertPage.run(7, 17, 'Rock on', null, null, 1);
    insertPage.run(7, 18, 'Loud', 'Noise', null, 2);
    insertPage.run(7, 19, 'Yeah', null, null, 3);
    insertPage.run(7, 24, 'Encore', 'Bis!', 'More', 4);       
    insertPage.run(7, 25, 'Goodnight', 'Thanks', 'Fans', 5);

    // Bob (ID 8 - Viaggi)
    insertPage.run(8, 3, 'Alpi', null, null, 1);
    insertPage.run(8, 7, 'Neve', 'Sci', null, 2);
    insertPage.run(8, 11, 'Baita', 'Polenta', 'Vino', 3);

    // Carol (ID 9 - Viaggi) 
    insertPage.run(9, 4, 'Sicilia', null, null, 1);
    insertPage.run(9, 8, 'Mare', 'Blu', null, 2);
    insertPage.run(9, 12, 'Cannolo', 'Granita', 'Sole', 3);

    // Carol (ID 10 - Musica) 
    insertPage.run(10, 20, 'Jazz Club', null, null, 1);
    insertPage.run(10, 21, 'Sax', 'Piano', null, 2);
    insertPage.run(10, 22, 'Night', 'Good', 'Vibes', 3);

    // Derivati 
    insertPage.run(11, 17, 'Rock on (Alice Edit)', null, null, 1); 
    insertPage.run(11, 18, 'Loud', 'Noise', null, 2);
    insertPage.run(11, 19, 'Yeah', null, null, 3);

    insertPage.run(12, 4, 'Sicilia (Bob Edit)', null, null, 1);
    insertPage.run(12, 8, 'Mare', 'Caldo', null, 2); 
    insertPage.run(12, 12, 'Cannolo', 'Granita', 'Sole', 3);

    insertPage.run(13, 2, 'Si parte (Carol Edit)!', null, null, 1);
    insertPage.run(13, 6, 'Spiaggia', 'Folla', null, 2); 
    insertPage.run(13, 10, 'Fine', 'Ciao', 'Baci', 3);

    insertPage.finalize();
    console.log("Pages inserted. All ImageIDs adjusted (+1).");

    console.log('Database successfully initialized.');
});

db.close();