import { useContext } from "react";
import { Container, Row, Col, Card, Button, Spinner, Alert, Image } from 'react-bootstrap';
import { useNavigate, useParams, Link,useLocation } from 'react-router-dom';

import SummaryForm from './SummaryForm.jsx';
import API from '../API/API';
import {themeSummary } from '../models/SummaryModels.mjs';
import FeedbackContext from "../contexts/FeedbackContext.js";


function CreateSummaryLayout(props) {
  const location=useLocation();
  const summary = location.state?.templateData || null;
  
  const template = props.template;
  const user = props.user;
  const { setFeedbackFromError, setShouldRefresh } = useContext(FeedbackContext);

  const addSummary = async (summaryData) => {
    try {
      await API.addSummary(summaryData);
      setShouldRefresh(true);
    } catch (error) {
      setFeedbackFromError(error);
      throw error;
    }
  };


  return (
   <Container className="py-3" >
      
        <Row className="my-2 align-items-center border-bottom pb-4 ">
          <Col >
            <Row >
              <h3> Crea un nuovo riepilogo</h3>
            </Row>
          </Col>
        </Row>
      
        <Row className="g-4 mb-5" >

          <Col >
            <SummaryForm summary={summary} onSubmit={addSummary} template={template} user={user} />
          </Col>

        </Row>

    </Container>
  );
}

function EditSummaryLayout(props) {
  const { setFeedbackFromError, setShouldRefresh } = useContext(FeedbackContext);
  const { summaryId } = useParams();
  // console.log("Editing summary with ID:", summaryId);
  // console.log("Available summaries:", props.summary);
  if (!props.summary) {
      return <Spinner animation="border" />; 
  }
  const editableSummary = props.summary && props.summary.find(s => s.id === parseInt(summaryId));

  const updateSummary = async (summaryData) => {
    try {
      await API.updateSummary(summaryData);
     setShouldRefresh(true);
    } catch (error) {
      setFeedbackFromError(error);
      throw error;
    }
  };
  return (!editableSummary ?
    <Row>
      <Col>
        <p className="lead mt-3">Errore: Riepilogo non trovato!</p>
        <Link className="btn btn-primary mx-auto" to="../../" relative="path">Torna all'Homepage!</Link>
      </Col>
    </Row>
    : <Row className="g-4 mb-5"><Col><SummaryForm summary={editableSummary} onSubmit={updateSummary} user={props.user} /></Col></Row>
  );

}

function SummaryCard({ summary, user,isHomePage }) {

  const navigate = useNavigate();
  const { setFeedbackFromError } = useContext(FeedbackContext);

  const handleClick = () => {
    navigate(`/view/${summary.id}`,{state: {isHomePage:isHomePage}});
  };

  const handleDuplicate = async (e) => {

    e.stopPropagation();

    try {
      const fullSummary = await API.getSummaryById(summary.id);
     
      const startingData = {
        title: `Copia di ${fullSummary.title}`,
        themeId: fullSummary.themeId,
        originalAuthor: fullSummary.authorName,
        originalTitle: fullSummary.title,
        originalSummaryId: fullSummary.id,
        authorName: user.username,
        userId: user.id,
        pages: fullSummary.pages,
        id: undefined, 
      };
      //console.log("startingData",startingData);
       navigate('/summaryCreation', { state: { templateData: startingData } });

    }
    catch (err) {
      console.error("Errore durante il recupero del riepilogo da duplicare", err);
      setFeedbackFromError(err);
    }
   
  }

  return (
    <Card
      className="h-100 shadow-sm"
      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
      onClick={handleClick} // Rende tutta la card cliccabile
      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
    >
      <Card.Header style={{ backgroundColor: '#71aeebff', fontWeight: 'bold' }}>
        Tema: {Object.keys(themeSummary).find(key => themeSummary[key] === summary.themeId)|| "Tema Sconosciuto" }
      </Card.Header>
     
      <Card.Body>
        <Card.Title>{summary.title}</Card.Title>
       
        <Card.Subtitle className="mb-2 text-muted">
          di {summary.authorName}
        </Card.Subtitle>
        <Card.Text>
          Clicca per guardare questo riepilogo a schermo intero
         
         </Card.Text>
       
       {( summary.originalAuthor ) ? (<Card.Text>
          Riepilogo derivato da:  {summary.originalTitle} di {summary.originalAuthor}
        </Card.Text>) : <></>}
        
      </Card.Body>

      {(summary.isPublic && isHomePage && user ) ? (
        <Card.Footer className="text-muted bg-white border-top-0 text-end">
          <Button onClick={handleDuplicate}> Duplica </Button>
        </Card.Footer>): <></>}
    </Card>
  );
}



export { CreateSummaryLayout, SummaryCard, EditSummaryLayout };