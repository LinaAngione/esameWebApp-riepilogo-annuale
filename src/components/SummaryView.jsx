
import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Container, Button, Spinner, Alert, Row, CloseButton } from 'react-bootstrap';
import FeedbackContext from "../contexts/FeedbackContext.js";
import { IMAGE_SETTINGS } from '../utils/ImageSettings.mjs';
import API from '../API/API';


function SummaryView(props) {
  const params = useParams();

  const id = params.summaryId;
  const [pages, setPages] = useState([]);
  const [summaryView, setSummaryView] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const location = useLocation();
  const isHomePage = location.state?.isHomePage;


  //console.log("summariView",summaryView)
  
  
    useEffect(() => {
    const getSummaryById = async () => {
      try {
        setLoading(true); 
        const result = await API.getSummaryById(id);
        setSummaryView(result);
        if (result && result.pages) {
          setPages(result.pages);
        } 
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    if(id) getSummaryById();
  }, [id]);

  //console.log("summary:", summaryView);
  return (
    <Container fluid className="d-flex flex-column flex-grow-1 p-0 position-relative">

      <NavigationSummary pages={pages} summaryView={summaryView} isHomePage={isHomePage} user={props.user} loading={loading} error={error} ></NavigationSummary>

    </Container>
  );

}

function NavigationSummary(props) {

  const [currentIndex, setCurrentIndex] = useState(props.forceIndex || 0);
  const { setShouldRefresh, setFeedbackFromError, setFeedback } = useContext(FeedbackContext);
  const pages = props.pages;
  const summaryView = props.summaryView;
  const loading = props.loading || false;
  const error = props.error;
  const navigate = useNavigate();
  
  
  useEffect(() => {
    if (props.forceIndex !== undefined && props.forceIndex !== null) {
      if (props.forceIndex >= pages.length && pages.length > 0) {
        setCurrentIndex(pages.length - 1);
      } else {
        setCurrentIndex(props.forceIndex);
      }
    }
  }, [props.forceIndex, pages.length]);

  const handleNext = () => {
    if (currentIndex < pages.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      if (props.onIndexChange) props.onIndexChange(newIndex);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      if (props.onIndexChange) props.onIndexChange(newIndex);
    }
  };

  //Bottone Close
  const handleClose = () => {
    if(props.isHomePage){
      navigate("/");
    }
  else{
    navigate(props.user ? `/user/${props.user.userId}` : '/');
  }
   };
  //Bottone Edit
  const handleEdit = () => { navigate(`/edit/${summaryView.id}`); };
  //Bottone Delete
  const handleDelete = async () => {
    const confirm = window.confirm("Sei sicuro di voler eliminare questo riepilogo? L'operazione non è reversibile.");
    if (confirm) {
      try {
        await API.deleteSummary(summaryView.id);
        setShouldRefresh(true);
        if(setFeedback) 
          setFeedback("Riepilogo eliminato correttamente.");
        navigate(`/user/${props.user.userId}`);
      } catch (err) {
        setFeedbackFromError(err);
      }
    }
  };

  if (loading) return <Container className="mt-5 text-center"><Spinner animation="border" /></Container>;
  if (error) return <Container className="mt-5"><Alert variant="danger">{error}</Alert></Container>;
  if (!summaryView || pages.length === 0) return <Container className="mt-5"><Alert variant="warning">Riepilogo vuoto o non trovato.</Alert></Container>;

  let safeIndex = currentIndex;
  if (safeIndex >= pages.length) {
    safeIndex = pages.length - 1;
  }
  const currentPage = pages[safeIndex];

  if (!currentPage) return null;

  const currentImgPath = currentPage.imgPath || 'empty.jpg';
  const config = IMAGE_SETTINGS[currentImgPath] || { url: 'empty.jpg', positions: [] };

  const defaultStyle = {
    height: '100%',
    width: '100%',
    backgroundColor: '#040303ff',
    position: 'relative',
    color: 'white',
    overflow: 'hidden'
  };
  const containerStyle = props.customStyle ? { ...defaultStyle, ...props.customStyle } : defaultStyle;

  return (

    <div className="slideshow-container d-flex flex-column border border-1 border-dark rounded-5 overflow-hidden my-3" style={containerStyle}>


      <div className="p-4 bg-light text-dark d-flex align-items-center w-100" style={{ zIndex: 3 }}>

        {!props.embedded && (
          <div className="d-flex align-items-baseline">
            <h2 className="m-0 me-3">{summaryView.title}</h2>
            <p className="m-0 text-muted">di {summaryView.authorName}</p>
          </div>
        )}

{!props.customStyle && (
            
        <Button className="ms-auto" 
          variant="danger"
          onClick={handleClose}
        >
          <i className="bi bi-x-square-fill"></i>
        </Button>
)}

      </div>

      <div className="flex-grow-1 position-relative w-100" style={{ overflow: 'hidden' }}>
        <div className="w-100 h-100"
          style={{
            backgroundImage: `url(/images/${currentImgPath})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundClip: 'border-box',
            backgroundAttachment:'scroll' ,
            width: '100%',
            height: '100%',
            position: 'absolute',
            top: 0, left: 0, zIndex: 1
          }} />

        {currentPage.text1 && (
          <div className={`position-absolute p-3 bg-dark text-white rounded ${config.positions?.[0] || 'top-0 start-0'}`}
            style={{ zIndex: 2, backgroundColor: 'rgba(0,0,0,0.6)' }}>
            <h1 className="display-4 fw-bold m-0">{currentPage.text1}</h1>
          </div>
        )}
        {currentPage.text2 && config.positions[1] && (
          <div className={`position-absolute p-3 bg-dark text-white rounded ${config.positions[1]}`}
            style={{ zIndex: 2 }}>
            <h1 className="display-4 fw-bold m-0"> {currentPage.text2}</h1>
          </div>
        )}
        {currentPage.text3 && config.positions[2] && (
          <div className={`position-absolute p-3 bg-dark text-white rounded ${config.positions[2]}`}
            style={{ zIndex: 2 }}>
            <h1 className="display-4 fw-bold m-0"> {currentPage.text3}</h1>
          </div>
        )}
      </div>

      {/* Footer Navigazione */}
      <div className="p-3 bg-light border-top border-secondary text-center text-black" style={{ zIndex: 3 }}>
        <Button variant="dark" className="me-2" onClick={handlePrev} disabled={currentIndex === 0}>
          <i className="bi bi-caret-left-fill"></i>
        </Button>
        <span className="mx-3" >
          {safeIndex + 1} / {pages.length}
        </span>
        <Button variant="dark" className="me-4" onClick={handleNext} disabled={currentIndex === pages.length - 1}>
          <i className="bi bi-caret-right-fill"></i>
        </Button>

        {!props.embedded && (
          <>
            {props.user && props.user.id === summaryView.userId && (
              <>
                <Button variant="warning" onClick={handleEdit} className="me-2"><i className="bi bi-pencil-square"></i> </Button>
                <Button variant="danger" onClick={handleDelete}><i className="bi bi-trash" /></Button>
              </>
            )}
          </>
        )}

      </div>


    </div>

  );
}


export { SummaryView, NavigationSummary };