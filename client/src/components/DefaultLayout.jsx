import { Alert, Container, Row, Col } from "react-bootstrap";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";

function DefaultLayout(props) {
  const { message, setMessage, user, loggedIn, logout } = props;

  return (
    <>
      <Container fluid className=" vh-100 d-flex flex-column ">
        <Row className="flex-grow-1 h-100">

          {/*Sidebar */}
        <Col xs="auto" className="py-4 bg-light border-end d-flex flex-column" style={{ width: '80px' }}>
            <Sidebar user={user} loggedIn={loggedIn} logout={logout} />
          </Col>

          {/* Colonna Destra: Contenuti */}
          <Col className="pt-3 h-100 d-flex flex-column" style={{ overflowY: 'auto' }}>
             {props.message && (
              <Alert 
                variant={props.message.type || 'info'} 
                onClose={() => props.setMessage(null)} 
                dismissible
              >
                {props.message.msg || props.message}
              </Alert>
            )}

            <Outlet />
          </Col>

        </Row>
      </Container>
    </>
  );
}

export default DefaultLayout;