import { useState } from "react";
import { Container, Row, Col, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { SummaryCard } from "./SummaryLayout";
import { PersonCircle } from 'react-bootstrap-icons';


function UserProfile(props) {

    const [filterType, setFilterType] = useState('all');

    const viewSummaries = props.summariesUser.filter((s) => {
        if (filterType === 'private') return s.isPublic === 0;
        if (filterType === 'public') return s.isPublic === 1;
        return true;
    });
    const handleFilterPrivate = () => {
        setFilterType(prev => prev === 'private' ? 'all' : 'private');
    }

    const handleFilterPublic = () => {
        setFilterType(prev => prev === 'public' ? 'all' : 'public');
    }


    return (
        <Container>
            <div style={{
                width: '100%',
            }}>
                <Row className="my-4 align-items-center border-bottom pb-4 ">
                    <Col >
                        <Row className="mb-3">
                            <h1> I tuoi riepiloghi</h1>
                        </Row>
                        <Row>
                            <h5> Qui puoi trovare tutti i tuoi riepiloghi salvati. </h5>

                        </Row>


                    </Col>

                    <Col className="text-end">
                        <div>
                            <Row className="align-items-center justify-content-center">
                                <Col xs="auto" className="pe-0">
                                    <PersonCircle
                                        size={85}
                                        className="text-secondary"
                                        style={{ cursor: 'pointer' }}
                                    />
                                </Col>
                                <Col xs="auto" >
                                    <h3 className="mb-0">{props.user.username}</h3>
                                </Col>
                            </Row>


                        </div>
                    </Col>

                </Row>

                <Row className="mb-3">
                    <Col>
                        <Button
                            variant={filterType === 'public' ? 'primary' : 'outline-primary'}
                            className="me-2"
                            onClick={handleFilterPublic}
                        >
                            Pubblici
                        </Button>

                        <Button
                            variant={filterType === 'private' ? 'primary' : 'outline-primary'}
                            onClick={handleFilterPrivate}
                            className="me-2"
                        >
                            Privati
                        </Button>
                    </Col>

                    <Col className="text-end mb-3 pe-5">
                        <Link className="btn btn-primary mx-1" to={`/summaryCreation`}> Crea </Link>
                    </Col>

                </Row>

                {props.summariesUser.length === 0 ? (
                    <Alert variant="info">Non ci sono ancora riepiloghi  disponibili.</Alert>
                ) : (
                    <Row xs={1} md={2} lg={3} className="g-4 mb-5">
                        {viewSummaries.map((summary) => (
                            <Col key={summary.id}>
                                <SummaryCard summary={summary} isHomePage={false} />
                            </Col>
                        ))}
                    </Row>
                )}

            </div>
        </Container>
    );
}
export default UserProfile;