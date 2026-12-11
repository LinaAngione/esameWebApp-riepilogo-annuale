import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { SummaryCard } from "./SummaryLayout"


function HomePage(props) {
  
  const { loading, summaries, user } = props;

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Caricamento riepiloghi...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="mb-4 text-center">
        <h1>Scopri i migliori riepiloghi</h1>
        <p className="text-muted">Scopri i riepiloghi condivisi dalla community</p>
      </div>

      {!summaries || summaries.length === 0 ? (
        <Alert variant="info">Non ci sono ancora riepiloghi pubblici disponibili.</Alert>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4 mb-5">
          {summaries.map((summary) => (
            <Col key={summary.id}>
              <SummaryCard isHomePage={true} summary={summary} user={user} />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}



export default HomePage;
