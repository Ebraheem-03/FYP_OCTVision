import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb } from 'react-bootstrap';
import NavBar from './NavBar';

const BreadcrumbNavigation = () => {
    const location = useLocation();

    const breadcrumbMap = {
        "/result": ["Home", "/"],
        "/marketplace/product": ["MarketPlace", "/marketplace"],
        "/viewpatients/:id": ["Patients", "/viewpatients"],
    };

    const currentBreadcrumb = breadcrumbMap[location.pathname];

    if (!currentBreadcrumb) return null;

    return (
        <>
        <NavBar />
        <Breadcrumb>
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: currentBreadcrumb[1] }}>
                {currentBreadcrumb[0]}
            </Breadcrumb.Item>
            <Breadcrumb.Item active>
                {location.pathname.split("/").pop().replace("-", " ").toUpperCase()}
            </Breadcrumb.Item>
        </Breadcrumb>
        </>
        
    );
};

export default BreadcrumbNavigation;
