import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { SummaryDao, PageDao, UserDao } from './dao.mjs';
import passport from 'passport';
import LocalStrategy from 'passport-local';
import session from 'express-session';
import {check, validationResult} from 'express-validator';

const summaryDao=new SummaryDao();
const pageDao=new PageDao();
const userDao=new UserDao();

// init
const app = express();
const port = 3001;

// middleware
app.use(express.json());
app.use(morgan('dev'));

//express session
const corsOptions = {
  origin: 'http://localhost:5173',
  optionsSuccessState: 200,
  credentials: true
};

app.use(cors(corsOptions));

//login session
passport.use(new LocalStrategy(async function verify(username, password, cb) {
  const user = await userDao.getUserByCredentials(username, password);
  if(!user)
    return cb(null, false, 'Incorrect username or password.');
    
  return cb(null, user);
}));

//salvataggio sessione
passport.serializeUser(function (user, cb) {
  cb(null, user);
});

passport.deserializeUser(function (user, cb) {
  return cb(null, user);
});

const isLoggedIn = (req, res, next) => {
  if(req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({error: 'Not authorized'});
}

app.use(session({
  secret: "shhhhh... it's a secret!",
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.authenticate('session'));

//Validazione riepilogo
const summaryValidation = [
  check('title').isString().notEmpty().trim(),
  check('themeId').isInt({ min: 1 }),
  check('isPublic').isIn([0, 1, true, false]),
  check('creationDate').isISO8601().toDate(), 
  check('pages').isArray({ min: 3 }).withMessage('Il riepilogo deve avere almeno 3 pagine')
];

/* ROUTES */

// GET /api/summaries/public
// Restituisce tutti i riepiloghi con visibilità pubblica
app.get('/api/summaries/public', async (req, res) => {
 try {
    const summaries = await summaryDao.getPublicSummaries();
    if(summaries.error) {
      return res.status(404).json(summaries);
    }
    else{
      
    res.json(summaries);
  }
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero dei riepiloghi pubblici' }).end();
  }   

});

//GET /api/summaries/user/:userId
//Restituisce tutti i riepiloghi di un utente specifico
app.get('/api/summaries/user', isLoggedIn, async (req, res) => {
  try {
    // req.user viene creato da Passport dopo il login
    const summaries = await summaryDao.getSummariesByUserId(req.user.id); 
    res.json(summaries);
  } catch (err) {
    res.status(500).json({ error: 'Errore interno' });
  }
});

// GET /api/summaries/:id
// Restituisce un riepilogo specifico (con pagine) dato il suo id (per la visualizzazione)
app.get('/api/summaries/:id', async (req, res) => {  
  try {
    const summary = await summaryDao.getSummaryById(req.params.id);
    if(summary.error) {
      return res.status(404).json(summary);
    } 
 
    if(summary.isPublic === 0 ) {
      if(!req.isAuthenticated() || (req.user.id != summary.userId)) {
        return res.status(403).json({ error: 'Accesso negato: riepilogo privato.' });
      }
    }
      res.json(summary);
    
  }
  catch {
    res.status(500).end();
  }
});


// PUT /api/summaries/:id 
// Aggiorna il riepilogo E le pagine
app.put('/api/summaries/:id', isLoggedIn, summaryValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }
    const summaryId = req.params.id;
    const pages = req.body.pages; 

    const summaryUpdate = {
        title: req.body.title,
        themeId: req.body.themeId,
        isPublic: req.body.isPublic ? 1 : 0
    };

    try {
        const summary = await summaryDao.getSummaryById(summaryId);
        if (!summary) return res.status(404).json({error: 'Not found'});
        if (req.user.id != summary.userId) return res.status(403).json({error: 'Not authorized'});
        
        await summaryDao.updateSummary(summaryId, summaryUpdate);

        await pageDao.deletePagesBySummaryId(summaryId);
        //nuove pagine
        const promises = pages.map((page, index) => {
            const pageData = {
                summaryId: summaryId,
                imageId: page.imageId,
                text1: page.text1,
                text2: page.text2,
                text3: page.text3,
                orderIndex: index + 1
            };
            return pageDao.createPage(pageData);
        });

        await Promise.all(promises);
        res.status(200).end();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Errore nel salvataggio delle pagine' });
    }
});

// POST /api/summaries
//aggiungi riepilogo
app.post('/api/summaries', isLoggedIn, summaryValidation, async (req, res) => {
  // Controllo errori di validazione
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

const summary = {
    title: req.body.title,
    userId: req.user.id, 
    themeId: req.body.themeId,
    isPublic: req.body.isPublic ? 1 : 0, 
    creationDate: req.body.creationDate,
    originalSummaryId: req.body.originalSummaryId || null 
};
  try {
   
    const newSummaryId = await summaryDao.createSummary(summary);

    const pages = req.body.pages;
    
    const pagePromises = pages.map((page, index) => {
        const pageData = {
            summaryId: newSummaryId, 
            imageId: page.imageId,
            text1: page.text1,
            text2: page.text2,
            text3: page.text3,
            orderIndex: index + 1
        };
        return pageDao.createPage(pageData);
    });

    await Promise.all(pagePromises);

    res.status(201).json({ id: newSummaryId, message: "Riepilogo creato con successo" });

  } catch (err) {
    console.error(err);
    res.status(503).json({ error: `Errore database durante la creazione: ${err}` });
  }
});

//DELETE /api/summaries/:id
// Elimina un riepilogo esistente
app.delete('/api/summaries/:id', isLoggedIn, async (req, res) => {
    try {
      
        const success = await summaryDao.deleteSummary(req.params.id, req.user.id);
        
        if (success) {
            res.status(204).end();
        } else {
            res.status(404).json({ error: "Riepilogo non trovato o non autorizzato" });
        }
    } catch (err) {
        console.error(err);
        res.status(503).json({ error: "Errore database durante l'eliminazione" });
    }
});

//API per far funzionare il login
// POST /api/sessions
app.post('/api/sessions', passport.authenticate('local'), function(req, res) {
  return res.status(201).json(req.user);
});

// GET /api/sessions/current
app.get('/api/sessions/current', (req, res) => {
  if(req.isAuthenticated()) {
    res.json(req.user);}
  else
    res.status(401).json({error: 'Not authenticated'});
});

// DELETE /api/session/current
app.delete('/api/sessions/current', (req, res) => {
  req.logout(() => {
    res.end();
  });
});

// start the server
app.listen(port, () => {console.log('API server started...')});