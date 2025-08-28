import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumbs as MuiBreadcrumbs, Typography, Box, styled } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const StyledBreadcrumbs = styled(MuiBreadcrumbs)(({ theme }) => ({
  '& .MuiBreadcrumbs-ol': {
    alignItems: 'center',
  },
  '& .MuiBreadcrumbs-separator': {
    margin: theme.spacing(0, 0.5),
    color: theme.palette.grey[500],
  },
}));

const BreadcrumbLink = styled(Link)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  color: theme.palette.grey[700],
  textDecoration: 'none',
  transition: 'all 0.3s ease',
  '&:hover': {
    color: '#009cad',
    transform: 'translateX(2px)',
  },
}));

const BreadcrumbText = styled(Typography)(({ theme }) => ({
  fontSize: '0.9rem',
  fontWeight: 500,
}));

const CurrentBreadcrumb = styled(Typography)(({ theme }) => ({
  fontSize: '0.9rem',
  fontWeight: 600,
  color: '#009cad',
  display: 'flex',
  alignItems: 'center',
}));

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Special mapping for certain paths
  const getDisplayName = (path) => {
    switch (path) {
      case 'result':
        return 'Scan Results';
      case 'patients':
        return 'Patients';
      case 'patient':
        return 'Patient Details';
      case 'marketplace':
        return 'Marketplace';
      case 'product':
        return 'Product Details';
      default:
        return path.charAt(0).toUpperCase() + path.slice(1);
    }
  };

  return (
    <Box sx={{ mb: 3 }}>
      <StyledBreadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
      >
        <BreadcrumbLink to="/">
          <HomeIcon sx={{ mr: 0.5, fontSize: '1rem' }} />
          <BreadcrumbText>Home</BreadcrumbText>
        </BreadcrumbLink>
        
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;

          return last ? (
            <CurrentBreadcrumb key={to}>
              {getDisplayName(value)}
            </CurrentBreadcrumb>
          ) : (
            <BreadcrumbLink key={to} to={to}>
              <BreadcrumbText>{getDisplayName(value)}</BreadcrumbText>
            </BreadcrumbLink>
          );
        })}
      </StyledBreadcrumbs>
    </Box>
  );
};

export default Breadcrumbs;