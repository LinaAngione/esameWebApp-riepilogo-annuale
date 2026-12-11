import PropTypes from 'prop-types';
import { ListGroup, NavItem } from "react-bootstrap";
import { NavLink, useLocation } from "react-router-dom";

function Sidebar(props) {
    const location = useLocation();
    const userId = props.user?.id;

    const items={
        home: { label: <i className="bi bi-house-fill fs-4"></i>, url: '/' },
        add: { label: <i className="bi bi-file-plus-fill fs-4"></i>, url: '/summaryCreation' },
        profile: { label: <i className="bi bi-person-circle fs-4"></i>, url: `/user/${userId}` },
    };
   
    const filterArray = Object.entries(items);
    return (
        <ListGroup as="ul" variant="flush" className="nav nav-pills flex-column gap-2 mb-auto">
            {
                filterArray.map(([filterName, {label, url}]) => {
                        const isProfileActive = filterName === 'profile' && location.pathname.startsWith('/user/');

                    return (
                        <NavItem key={filterName}>
                            <NavLink
                              className={({ isActive }) => `nav-link text-center py-3 ${(isActive || isProfileActive) ? 'active' : 'link-dark'}`}
                                to={url}
                                title={filterName}
                            >
                                {label}
                            </NavLink>
                        </NavItem>);
                })
            }
        </ListGroup>
    );
}

Sidebar.propTypes = {
  user: PropTypes.shape({
        id: PropTypes.number
    })
};

export default Sidebar;
