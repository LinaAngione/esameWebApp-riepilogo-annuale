import { Container, Navbar, Form } from 'react-bootstrap';
import { Link } from "react-router";
import { LogoutButton } from './AuthComponents';

function NavHeader(props) {

  return (
    <Navbar bg='primary' data-bs-theme='dark'>
      <Container fluid>
        <div >
          
          <Link to="/" className="navbar-brand">HomePage</Link>
        </div>

        <div className="d-flex align-items-center justify-content-end ms-auto">

          {props.loggedIn ?
            <LogoutButton logout={props.handleLogout} /> :
            <Link to='/login' className='btn btn-outline-light'>Login</Link>
          }
        </div>
      </Container>
    </Navbar>
  );
}

export default NavHeader;