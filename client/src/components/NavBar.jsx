// import React, { useState } from "react";
// import { 
//   AppBar, 
//   Toolbar, 
//   Typography, 
//   Button, 
//   Box, 
//   IconButton, 
//   Drawer,
//   List,
//   ListItem,
//   ListItemText,
//   Divider
// } from "@mui/material";
// import MenuIcon from "@mui/icons-material/Menu";
// import CloseIcon from "@mui/icons-material/Close";
// import { styled } from "@mui/system";
// import { NavLink, useNavigate } from "react-router-dom";
// import "@fontsource/montserrat";

// const StyledAppBar = styled(AppBar)({
//   fontFamily: "Montserrat, sans-serif",
//   background: "linear-gradient(135deg, #1a1a1a 0%, #000000 100%)",
//   color: "#fff",
//   width: "100vw",
//   position: "sticky",
//   padding: "0 40px",
//   boxShadow: "0 4px 30px rgba(0, 156, 173, 0.3)",
//   borderBottom: "1px solid rgba(0, 156, 173, 0.2)",
//   backdropFilter: "blur(8px)",
//   WebkitBackdropFilter: "blur(8px)",
//   "@media (max-width: 900px)": {
//     padding: "0 20px",
//   },
// });

// const StyledToolbar = styled(Toolbar)({
//   justifyContent: "space-between",
//   padding: "10px 0",
// });

// const LogoContainer = styled(Box)({
//   display: "flex",
//   alignItems: "center",
//   gap: "12px",
//   "&:hover": {
//     "& img": {
//       transform: "rotate(15deg)",
//     },
//     "& h6": {
//       textShadow: "0 0 10px rgba(0, 156, 173, 0.7)",
//     },
//   },
// });

// const LogoImage = styled("img")({
//   height: "45px",
//   width: "auto",
//   display: "block",
//   transition: "transform 0.4s ease",
//   filter: "drop-shadow(0 0 5px rgba(0, 156, 173, 0.5))",
//   "@media (max-width: 600px)": {
//     height: "35px",
//   },
// });

// const LogoText = styled(Typography)({
//   fontFamily: "Montserrat, sans-serif",
//   fontWeight: 700,
//   fontSize: "1.5rem",
//   background: "linear-gradient(90deg, #fff 0%, #009cad 100%)",
//   WebkitBackgroundClip: "text",
//   WebkitTextFillColor: "transparent",
//   transition: "text-shadow 0.4s ease",
//   "@media (max-width: 600px)": {
//     fontSize: "1.2rem",
//   },
// });

// const NavItemsContainer = styled(Box)(({ theme }) => ({
//   display: "flex",
//   gap: "30px",
//   alignItems: "center",
//   [theme.breakpoints.down("md")]: {
//     display: "none",
//   },
// }));

// const MobileMenuButton = styled(IconButton)(({ theme }) => ({
//   display: "none",
//   color: "#fff",
//   [theme.breakpoints.down("md")]: {
//     display: "block",
//   },
// }));

// const StyledNavLink = styled(NavLink)({
//   fontFamily: "Montserrat, sans-serif",
//   textDecoration: "none",
//   fontSize: "16px",
//   fontWeight: 500,
//   padding: "8px 15px",
//   position: "relative",
//   transition: "all 0.3s ease",
//   color: "rgba(255, 255, 255, 0.8)",
//   borderRadius: "4px",
  
//   "&::before": {
//     content: '""',
//     position: "absolute",
//     bottom: "0",
//     left: "50%",
//     transform: "translateX(-50%)",
//     width: "0",
//     height: "2px",
//     background: "#009cad",
//     transition: "width 0.3s ease",
//   },
  
//   "&:hover": {
//     color: "#fff",
//     background: "rgba(0, 156, 173, 0.1)",
//     "&::before": {
//       width: "70%",
//     },
//   },
  
//   "&.active": {
//     color: "#fff",
//     "&::before": {
//       width: "100%",
//       background: "#009cad",
//     },
//   },
// });

// const MobileNavLink = styled(NavLink)({
//   fontFamily: "Montserrat, sans-serif",
//   textDecoration: "none",
//   fontSize: "18px",
//   fontWeight: 500,
//   padding: "12px 20px",
//   width: "100%",
//   transition: "all 0.3s ease",
//   color: "rgba(255, 255, 255, 0.8)",
//   borderRadius: "4px",
//   display: "block",
  
//   "&:hover": {
//     color: "#fff",
//     background: "rgba(0, 156, 173, 0.1)",
//   },
  
//   "&.active": {
//     color: "#fff",
//     background: "rgba(0, 156, 173, 0.2)",
//   },
// });

// const LogoutButton = styled(Button)(({ theme }) => ({
//   fontFamily: "Montserrat, sans-serif",
//   color: "#fff",
//   textTransform: "none",
//   fontSize: "16px",
//   fontWeight: 600,
//   padding: "8px 24px",
//   borderRadius: "25px",
//   background: "linear-gradient(90deg, #009cad 0%, #00e5ff 100%)",
//   boxShadow: "0 4px 15px rgba(0, 156, 173, 0.4)",
//   transition: "all 0.4s ease",
//   position: "relative",
//   overflow: "hidden",
  
//   "&::after": {
//     content: '""',
//     position: "absolute",
//     top: "0",
//     left: "-100%",
//     width: "100%",
//     height: "100%",
//     background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)",
//     transition: "all 0.6s ease",
//   },
  
//   "&:hover": {
//     transform: "translateY(-2px)",
//     boxShadow: "0 6px 20px rgba(0, 156, 173, 0.6)",
//     "&::after": {
//       left: "100%",
//     },
//   },
  
//   "&:active": {
//     transform: "translateY(0)",
//   },
  
//   [theme.breakpoints.down("md")]: {
//     width: "100%",
//     margin: "10px 0",
//   },
// }));

// const DrawerHeader = styled(Box)({
//   display: "flex",
//   justifyContent: "space-between",
//   alignItems: "center",
//   padding: "16px 24px",
// });

// const NavBar = () => {
//   const navigate = useNavigate();
//   const [mobileOpen, setMobileOpen] = useState(false);

//   const handleDrawerToggle = () => {
//     setMobileOpen(!mobileOpen);
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     navigate("/login");
//   };

//   const drawer = (
//     <Box sx={{ 
//       width: 250,
//       background: "linear-gradient(135deg, #1a1a1a 0%, #000000 100%)",
//       height: "100%",
//       padding: "20px 0",
//     }}>
//       <DrawerHeader>
//         <LogoContainer>
//           <LogoImage 
//             src={`${process.env.PUBLIC_URL}/OCTVision.png`} 
//             alt="OCTVision" 
//           />
//           <LogoText variant="h6" component="div">
//             OCTVision
//           </LogoText>
//         </LogoContainer>
//         <IconButton onClick={handleDrawerToggle} sx={{ color: "#fff" }}>
//           <CloseIcon />
//         </IconButton>
//       </DrawerHeader>
//       <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)", margin: "10px 0" }} />
//       <List>
//         <ListItem disablePadding>
//           <MobileNavLink to="/" onClick={handleDrawerToggle}>
//             <ListItemText primary="Home" />
//           </MobileNavLink>
//         </ListItem>
//         <ListItem disablePadding>
//           <MobileNavLink to="/patients" onClick={handleDrawerToggle}>
//             <ListItemText primary="Patients" />
//           </MobileNavLink>
//         </ListItem>
//         <ListItem disablePadding>
//           <MobileNavLink to="/marketplace" onClick={handleDrawerToggle}>
//             <ListItemText primary="Marketplace" />
//           </MobileNavLink>
//         </ListItem>
//       </List>
//       <Box sx={{ padding: "20px" }}>
//         <LogoutButton onClick={handleLogout} fullWidth>
//           Logout
//         </LogoutButton>
//       </Box>
//     </Box>
//   );

//   return (
//     <StyledAppBar>
//       <StyledToolbar>
//         <LogoContainer>
//           <LogoImage 
//             src={`${process.env.PUBLIC_URL}/OCTVision.png`} 
//             alt="OCTVision" 
//           />
//           <LogoText variant="h6" component="div">
//             OCTVision
//           </LogoText>
//         </LogoContainer>

//         <NavItemsContainer>
//           <StyledNavLink to="/">Home</StyledNavLink>
//           <StyledNavLink to="/patients">Patients</StyledNavLink>
//           <StyledNavLink to="/marketplace">Marketplace</StyledNavLink>

//           <LogoutButton onClick={handleLogout}>
//             Logout
//           </LogoutButton>
//         </NavItemsContainer>

//         <MobileMenuButton
//           color="inherit"
//           aria-label="open drawer"
//           edge="end"
//           onClick={handleDrawerToggle}
//         >
//           <MenuIcon />
//         </MobileMenuButton>
//       </StyledToolbar>

//       <Drawer
//         anchor="right"
//         open={mobileOpen}
//         onClose={handleDrawerToggle}
//         ModalProps={{
//           keepMounted: true, // Better open performance on mobile.
//         }}
//         sx={{
//           "& .MuiDrawer-paper": {
//             backgroundColor: "transparent",
//           },
//         }}
//       >
//         {drawer}
//       </Drawer>
//     </StyledAppBar>
//   );
// };

// export default NavBar;



import React, { useState } from "react";
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
  useMediaQuery,
  useTheme
} from "@mui/material";
import { styled } from "@mui/system";
import { NavLink, useNavigate } from "react-router-dom";
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import "@fontsource/montserrat";

const StyledAppBar = styled(AppBar)({
  fontFamily: "Montserrat, sans-serif",
  backgroundColor: "#1a1a1a",
  color: "#fff",
  width: "100%",
  position: "sticky",
  padding: "0 20px",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  '@media (min-width: 900px)': {
    padding: "0 40px",
  },
});

const StyledToolbar = styled(Toolbar)({
  justifyContent: "space-between",
  padding: "0 !important",
});

const StyledNavLink = styled(NavLink)(({ theme }) => ({
  fontFamily: "Montserrat, sans-serif",
  textDecoration: "none",
  fontSize: "15px",
  padding: "3px 7px",
  position: "relative",
  transition: "color all 0.6s ease",
  color: "#fff",
  "&.active": {
    color: "#00e5ff",
  },
  "&.active::after": {
    content: '""',
    position: "absolute",
    left: "0",
    bottom: "-2px",
    width: "100%",
    height: "2px",
    backgroundColor: "#00e5ff",
  },
  "&:hover": {
    color: "#00e5ff",
  },
}));

const MobileNavLink = styled(NavLink)({
  textDecoration: "none",
  color: "#fff",
  width: "100%",
  padding: "12px 16px",
  "&.active": {
    color: "#00e5ff",
    backgroundColor: "rgba(0, 229, 255, 0.1)",
  },
});

const NavBar = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const drawer = (
    <Box 
      sx={{ 
        width: 250,
        backgroundColor: "#1a1a1a",
        height: "100%",
        color: "#fff"
      }} 
      role="presentation"
    >
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '16px',
        backgroundColor: "#1a1a1a",
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <img
            src={`${process.env.PUBLIC_URL}/OCTVision.png`}
            alt="OCTVision"
            style={{ height: "40px", width: "auto", display: "block" }}
          />
          <Typography variant="h6" sx={{ fontFamily: "Montserrat, sans-serif", fontWeight: 600 }}>
            OCTVision
          </Typography>
        </Box>
        <IconButton onClick={handleDrawerToggle} sx={{ color: "#fff" }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider sx={{ backgroundColor: "#333" }} />
      <List>
        {[
          { text: 'Home', to: '/' },
          { text: 'Patients', to: '/patients' },
          { text: 'Marketplace', to: '/marketplace' },
        ].map((item) => (
          <ListItem key={item.text} disablePadding>
            <MobileNavLink to={item.to} onClick={handleDrawerToggle}>
              <ListItemText primary={item.text} />
            </MobileNavLink>
          </ListItem>
        ))}
      </List>
      <Box sx={{ padding: '16px' }}>
        <Button
          fullWidth
          variant="contained"
          sx={{
            color: "black",
            textTransform: "none",
            fontSize: "16px",
            padding: "8px 10px",
            borderRadius: "25px",
            backgroundColor: "#00e5ff",
            fontWeight: 500,
            transition: "all 0.6s ease",
            "&:hover": {
              color: "white",
              backgroundColor: "#009cad",
            },
          }}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      <StyledAppBar>
        <StyledToolbar>
          <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={`${process.env.PUBLIC_URL}/OCTVision.png`}
              alt="OCTVision"
              style={{ height: "50px", width: "auto", display: "block" }}
            />
            <Typography variant="h6" component="div" sx={{ 
              fontFamily: "Montserrat, sans-serif", 
              fontWeight: 600,
            }}>
              OCTVision
            </Typography>
          </Box>

          {isMobile ? (
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
              >
                <MenuIcon />
              </IconButton>
            </Box>
          ) : (
            <Box sx={{ display: "flex", gap: "20px", alignItems: "center" }}>
              <StyledNavLink to="/">Home</StyledNavLink>
              <StyledNavLink to="/patients">Patients</StyledNavLink>
              <StyledNavLink to="/marketplace">Marketplace</StyledNavLink>

              <Button
                sx={{
                  color: "black",
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "3px 10px",
                  borderRadius: "25px",
                  backgroundColor: "#00e5ff",
                  fontWeight: 500,
                  transition: "all 0.6s ease",
                  "&:hover": {
                    color: "white",
                    backgroundColor: "#009cad",
                    transform: "scale(1.1)",
                  },
                }}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Box>
          )}
        </StyledToolbar>
      </StyledAppBar>
      
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 250,
            backgroundColor: "#1a1a1a",
            color: "#fff"
          },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default NavBar;