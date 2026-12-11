import sqlite3 from 'sqlite3';
import { Summary, Page } from './Summary.mjs';
import crypto from 'crypto';
import dayjs from 'dayjs';

// Apertura DB
const db = new sqlite3.Database('summary.sqlite', (err) => {
    if (err) throw err;
});

export function SummaryDao() {

    // Ottieni tutti i riepiloghi pubblici
    this.getPublicSummaries = () => {
        return new Promise((resolve, reject) => {
            const sql = `
          SELECT 
                s1.*, 
                u1.username as author_name, 
                s2.title as original_title, 
                u2.username as original_author_name,
                s2.id as original_summary_id
            FROM summaries s1 
            JOIN users u1 ON s1.user_id = u1.id 
            LEFT JOIN summaries s2 ON s1.original_summary_id = s2.id
            LEFT JOIN users u2 ON s2.user_id = u2.id
            WHERE s1.is_public = 1`;

            db.all(sql, [], (err, rows) => {
                if (err) reject(err);
                else {
                    const summaries = rows.map(row =>
                        new Summary(
                            row.id,
                            row.title,
                            row.user_id,
                            row.theme_id,
                            row.is_public,
                            row.author_name,
                            row.creation_date,
                            row.original_author_name,
                            row.original_title,
                            row.original_summary_id
                        )
                    );
                    resolve(summaries);
                }
            });
        });
    };

    // Ottieni un riepilogo specifico per ID
    this.getSummaryById = (id) => {
        return new Promise((resolve, reject) => {
            const sqlSummary = `
            SELECT 
                s1.*, 
                u1.username as author_name, 
                s2.title as original_title, 
                u2.username as original_author_name,
                s2.id as original_summary_id
            FROM summaries s1 
            JOIN users u1 ON s1.user_id = u1.id 
            LEFT JOIN summaries s2 ON s1.id = s2.id
            LEFT JOIN users u2 ON s2.user_id = u2.id
            WHERE s1.id = ?`;

            db.get(sqlSummary, [id], (err, row) => {
                if (err) {
                    reject(err);
                } else if (!row) {
                    resolve({ error: 'Riepilogo non trovato' });
                } else {
                    const summary = new Summary(
                        row.id,
                        row.title,
                        row.user_id,
                        row.theme_id,
                        row.is_public,
                        row.author_name,
                        row.creation_date,
                        row.original_author_name,
                        row.original_title,
                        row.original_summary_id
                    );

                    const sqlPages = `
                    SELECT p.*, i.file_path as image_path, i.max_text_fields 
                    FROM pages p 
                    JOIN images i ON p.image_id = i.id 
                    WHERE p.summary_id = ? 
                    ORDER BY p.order_index ASC`;

                    db.all(sqlPages, [id], (err, pageRows) => {
                        if (err) {
                            reject(err);
                        } else {
                            summary.pages = pageRows.map(p => new Page(
                                p.id,
                                p.summary_id,
                                p.image_id,
                                p.text1,
                                p.text2,
                                p.text3,
                                p.order_index,
                                p.image_path
                            ));


                            resolve(summary);
                        }
                    });
                    //console.log("dao",summary);
                }
            });
        });
    };

    //Ottieni i riepiloghi di un User in base al suo UserId
    this.getSummariesByUserId = (userId) => {
        return new Promise((resolve, reject) => {
            const sql = `
            SELECT 
                s1.*, 
                u1.username as author_name, 
                s2.title as original_title, 
                u2.username as original_author_name,
                s2.id as original_summary_id
            FROM summaries s1 
            JOIN users u1 ON s1.user_id = u1.id 
            LEFT JOIN summaries s2 ON s1.original_summary_id = s2.id
            LEFT JOIN users u2 ON s2.user_id = u2.id
            WHERE s1.user_id = ? AND s1.is_template = 0`;

            db.all(sql, [userId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const summaries = rows.map(row =>
                        new Summary(
                            row.id,
                            row.title,
                            row.user_id,
                            row.theme_id,
                            row.is_public,
                            row.author_name,
                            row.creation_date,
                            row.original_author_name,
                            row.original_title,
                            row.original_summary_id
                        )
                    );
                    resolve(summaries);
                }
            });
        });
    };

    //Ottieni i Templates dell'applicazione
    this.getTemplates = () => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM summaries WHERE is_template = 1`;
            db.all(sql, [], (err, rows) => {
                if (err) reject(err);
                else {
                    const templates = rows.map(row =>
                        new Summary(row.id, row.title, row.user_id, row.theme_id, 1, 'System', row.creation_date, null, null, null)
                    );
                    resolve(templates);
                }
            });
        });
    };


    // Crea nuovo riepilogo summary
    this.createSummary = (summary) => {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO summaries(title, user_id, theme_id, is_public, creation_date, original_summary_id) 
                     VALUES(?, ?, ?, ?, ?, ?)`;

            const dateStr = dayjs(summary.creationDate || dayjs()).format('YYYY-MM-DD');

            const originalId = summary.originalSummaryId || null;

            db.run(sql, [
                summary.title,
                summary.userId,
                summary.themeId,
                summary.isPublic ? 1 : 0,
                dateStr,
                originalId
            ], function (err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    };

    //Aggiorna un riepilogo esistente
    this.updateSummary = (id, summary) => {
        return new Promise((resolve, reject) => {
            const sql = 'UPDATE summaries SET title = ?, theme_id = ?, is_public = ? WHERE id = ?';
            db.run(sql, [summary.title, summary.themeId, summary.isPublic, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    };

    // Aggiorna titolo e visibilità
    this.updateSummaryHeader = (id, title, isPublic) => {
        return new Promise((resolve, reject) => {
            const sql = 'UPDATE summaries SET title = ?, is_public = ? WHERE id = ?';
            db.run(sql, [title, isPublic, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    };

    // Elimina un riepilogo dato il suo id
    this.deleteSummary = (id, userId) => {
        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM summaries WHERE id= ? AND user_id=?';
            db.run(sql, [id,userId], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        })
    }
}

// PageDao
export function PageDao() {

    // Ottieni pagine di un riepilogo dato il suo id
    this.getPagesBySummaryId = (summaryId) => {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM pages WHERE summary_id = ? ORDER BY order_index ASC';
            db.all(sql, [summaryId], (err, rows) => {
                if (err) reject(err);
                else {
                    const pages = rows.map(row =>
                        new Page(row.id, row.summary_id, row.image_id, row.text1, row.text2, row.text3, row.order_index)
                    );
                    resolve(pages);
                }
            });
        });
    };

    // Crea una nuova pagina page
    this.createPage = (page) => {
        return new Promise((resolve, reject) => {
            const sql = 'INSERT INTO pages(summary_id, image_id, text1, text2, text3, order_index) VALUES(?, ?, ?, ?, ?, ?)';
            const t1 = page.text1 || null;
            const t2 = page.text2 || null;
            const t3 = page.text3 || null;
            db.run(sql, [page.summaryId, page.imageId, t1, t2, t3, page.orderIndex], function (err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    };

    //Elimina una pagina dato il suo id
    this.deletePagesBySummaryId = (summaryId) => {
        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM pages WHERE summary_id = ?';
            db.run(sql, [summaryId], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    };


    // Aggiorna una pagina
    this.updatePage = (id, page) => {
        return new Promise((resolve, reject) => {
            const sql = 'UPDATE pages SET image_id = ?, text1 = ?, text2 = ?, text3 = ?, order_index = ? WHERE id = ?';
            const t1 = page.text1 || null;
            const t2 = page.text2 || null;
            const t3 = page.text3 || null;
            db.run(sql, [page.imageId, t1, t2, t3, page.orderIndex, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    };

    // Elimina una pagina per id
    this.deletePageById = (id) => {
        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM pages WHERE summary_id = ?';
            db.run(sql, [summaryId], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    };
}


// UserDao
export function UserDao() {
    //Recupera i dati di un utente già loggato dal suo id
    this.getUserById = (id) => {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM users WHERE id = ?';
            db.get(sql, [id], (err, row) => {
                if (err) reject(err);
                else if (row === undefined) resolve({ error: 'User not found.' });
                else {
                    const user = { id: row.id, username: row.username, name: row.name };
                    resolve(user);
                }
            });
        });
    };

    //Verifica password e username utente
    this.getUserByCredentials = (username, password) => {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM users WHERE username = ?';
            db.get(sql, [username], (err, row) => {
                if (err) {
                    reject(err);
                }
                else if (row === undefined) {
                    resolve(false);
                }
                else {
                    const user = { id: row.id, username: row.username, name: row.name };
                    crypto.scrypt(password, row.salt, 16, function (err, hashedPassword) {
                        if (err) reject(err);
                        if (!crypto.timingSafeEqual(Buffer.from(row.hash, 'hex'), hashedPassword))
                            resolve(false);
                        else
                            resolve(user);
                    });
                }
            });
        });
    };
}