import "bootstrap/dist/css/bootstrap.min.css";
import { useState, useEffect } from 'react';
import { Routes, Route, Navigate,useNavigate } from "react-router-dom";
import { Container } from 'react-bootstrap';
import DefaultLayout from './components/DefaultLayout';
import { LoginForm } from "./components/AuthComponents";
import HomePage from './components/HomePage';
import NotFound from './components/NotFound';
import { SummaryView } from './components/SummaryView.jsx';
import { CreateSummaryLayout, EditSummaryLayout } from './components/SummaryLayout.jsx';
import API from './API/API';
import UserProfile from './components/UserProfile.jsx';
import NavHeader from "./components/NavHeader";
import FeedbackContext from "./contexts/FeedbackContext"; 

function App() {

  //login
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  //Riepiloghi
  const [summaries, setSummaries] = useState([]);
  const [shouldRefresh, setShouldRefresh] = useState(true);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const setFeedback = (msg) => {
    setMessage({ msg: msg, type: 'success' });
  };

  const setFeedbackFromError = (err) => {
    console.error(err);
    const errorMsg = err.error || err.message || "Errore sconosciuto";
    setMessage({ msg: errorMsg, type: 'danger' });
  };

  useEffect(() => {
    API.getUserInfo()
      .then(user => {
        setLoggedIn(true);
        setUser(user);
      }).catch(e => {
       
        setLoggedIn(false); 
        setUser(null);
      });
  }, []);

  const [summariesUser, setSummariesUser] = useState([]);


  useEffect(() => {
 
    const updateAllData = async () => {
      try {
        setLoading(true);

        // Scarica i riepiloghi PUBBLICI
        const publicData = await API.getPublicSummaries();
        setSummaries(publicData);

        if (loggedIn) {
          const myData = await API.getUserSummaries();
          setSummariesUser(myData);
        }

        setLoading(false);
        setShouldRefresh(false);

      } catch (err) {
        setFeedbackFromError(err);
        setLoading(false);
        setShouldRefresh(false);
      }
    };

    if (shouldRefresh || loggedIn) {
      updateAllData();
    }

  }, [shouldRefresh, loggedIn]);

  const handleLogin = async (credentials) => {
    try {
      const user = await API.logIn(credentials);
      setLoggedIn(true);
      setUser(user);
      setMessage({ msg: `Benvenuto!`, type: 'success' });
      setShouldRefresh(true);
    } catch (err) {
      throw err;
    }

  };

  const handleLogout = async () => {
    try {
      await API.logOut();
      setLoggedIn(false);
      setUser(null);
      setSummariesUser([]);
      navigate('/');
      setMessage({msg:'Logout effettuato con successo.',type: 'success'});
    } catch (err) {
      setFeedbackFromError(err);
      setLoggedIn(false);
      setUser(null);

    }
  };



  const template = summaries.filter(s => s.title.toLowerCase().startsWith("template"));
  //console.log("Templates:", template);
  //console.log("user",user);
  //console.log("riepilogo utente:",summariesUser);

  return (
   <FeedbackContext.Provider value={{ 
        setFeedback, 
        setFeedbackFromError, 
        setShouldRefresh 
    }}>

      <div className="App">

        <Container fluid className="vh-100 overflow-auto d-flex flex-column">
          <NavHeader loggedIn={loggedIn} handleLogout={handleLogout} />
          <Routes>
            <Route element={<DefaultLayout loggedIn={loggedIn} handleLogout={handleLogout} user={user} message={message} setMessage={setMessage} />} >
              <Route path="/" element={<HomePage summaries={summaries} user={user} loading={loading} />} />

              <Route path="/user/:userId" element={loggedIn ? <UserProfile summariesUser={summariesUser} setSummariesUser={setSummariesUser} user={user} ></UserProfile> : <LoginForm login={handleLogin} ></LoginForm>} > </Route>

              <Route path="/summaryCreation" element={loggedIn ? <CreateSummaryLayout template={template} user={user} /> : <LoginForm login={handleLogin} ></LoginForm>} />
              <Route path="edit/:summaryId" element={<EditSummaryLayout summary={summariesUser} user={user} />}></Route>

              <Route path='/login' element={loggedIn ? <Navigate replace to='/' /> : <LoginForm login={handleLogin} />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/view/:summaryId" element={<SummaryView user={user} />} />

          </Routes>
        </Container>
      </div>
   </FeedbackContext.Provider>

  )
}

export default App
