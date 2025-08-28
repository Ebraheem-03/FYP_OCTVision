import React, { useState, useEffect } from "react";
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  IconButton,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme
} from "@mui/material";
import { styled } from "@mui/system";
import { Link, useNavigate } from "react-router-dom";
import MenuIcon from '@mui/icons-material/Menu';
import "@fontsource/montserrat";

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: "#000",
  color: "#fff",
  width: "100vw",
  padding: theme.spacing(0, 2),
  transition: "transform 0.3s ease",
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(0, 5),
  },
}));

const StyledToolbar = styled(Toolbar)({
  justifyContent: "space-between",
});

const NavBarLand = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [visible, setVisible] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  let lastScrollY = window.scrollY;

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNavigation = (section) => {
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById(section);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
    handleMenuClose();
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > lastScrollY) {
        setVisible(false); 
      } else {
        setVisible(true); 
      }
      lastScrollY = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <StyledAppBar sx={{ transform: visible ? "translateY(0)" : "translateY(-100%)" }}>
      <StyledToolbar>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <img
            src={`${process.env.PUBLIC_URL}/OCTVision.png`}
            alt="OCTVision"
            style={{ 
              height: "40px", 
              width: "auto", 
              display: "block",
              [theme.breakpoints.up('sm')]: {
                height: "50px"
              }
            }}
          />
          <Typography 
            variant="h6" 
            component="div"
            sx={{
              fontSize: '1rem',
              [theme.breakpoints.up('sm')]: {
                fontSize: '1.25rem'
              }
            }}
          >
            OCTVision
          </Typography>
        </Box>

        {isMobile ? (
          <>
            <IconButton
              edge="end"
              color="inherit"
              aria-label="menu"
              onClick={handleMenuOpen}
              sx={{ ml: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: {
                  backgroundColor: '#000',
                  color: '#fff',
                  minWidth: '200px'
                }
              }}
            >
              <MenuItem onClick={() => handleNavigation('services')}>
                <Typography textAlign="center">Services</Typography>
              </MenuItem>
              <MenuItem onClick={() => handleNavigation('about')}>
                <Typography textAlign="center">About</Typography>
              </MenuItem>
              <MenuItem onClick={() => handleNavigation('marketplace')}>
                <Typography textAlign="center">Marketplace</Typography>
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: "flex", gap: "5px" }}>
            <Button 
              onClick={() => handleNavigation('services')}
              sx={{ 
                color: "white", 
                fontSize: "16px", 
                textTransform: "none",
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Services
            </Button>
            <Button 
              onClick={() => handleNavigation('about')}
              sx={{ 
                color: "white", 
                fontSize: "16px", 
                textTransform: "none",
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              About
            </Button>
            <Button 
              onClick={() => handleNavigation('marketplace')}
              sx={{ 
                color: "white", 
                fontSize: "16px", 
                textTransform: "none",
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Marketplace
            </Button>
          </Box>
        )}
      </StyledToolbar>
    </StyledAppBar>
  );
};

export default NavBarLand;