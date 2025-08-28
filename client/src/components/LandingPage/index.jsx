import React, { useState, useEffect } from "react";
import {
  Typography,
  Button,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Container,
  Box,
  useTheme,
  useMediaQuery
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import NavBarLand from "../NavBarLand";

const LandingPage = () => {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const carouselItems = [
    {
      image: "/d1.webp",
      title: "Welcome to OCTVision",
      description: "Your vision is our mission. Provide world-class eye care services.",
    },
    {
      image: "/d2.jpg",
      title: "Diagnosis of Retinal Diseases",
      description: "State-of-the-art technology for identifying retinal diseases.",
    },
    {
      image: "/i2.jpg",
      title: "Visualization of Disease Region",
      description: "A clear visualization of the disease region with advanced imaging",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prevIndex) => (prevIndex + 1) % carouselItems.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [carouselItems.length]);

  return (
    <Box>
      <NavBarLand />
      {/* Hero Carousel */}
      <Box
        sx={{
          height: { xs: "80vh", sm: "100vh" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: `url(${carouselItems[carouselIndex].image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "black",
          textAlign: "center",
          px: 2,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.27)'
          }
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: '800px' }}>
          <Typography 
            variant={isMobile ? "h4" : "h3"} 
            gutterBottom
            sx={{ 
              fontWeight: 600,
              textShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            {carouselItems[carouselIndex].title}
          </Typography>
          <Typography 
            variant={isMobile ? "h6" : "h5"} 
            gutterBottom
            sx={{ 
              mb: 4,
              textShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}
          >
            {carouselItems[carouselIndex].description}
          </Typography>
          <Box sx={{ 
            display: "flex", 
            justifyContent: "center", 
            gap: 2,
            flexDirection: isMobile ? 'column' : 'row'
          }}>
            <Button
              variant="contained"
              onClick={() => navigate("/login")}
              sx={{ 
                backgroundColor: "black", 
                color: "white",
                px: 4,
                py: 1.5,
                fontSize: isMobile ? '0.875rem' : '1rem'
              }}
              size={isMobile ? "medium" : "large"}
            >
              Login
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate("/signup")}
              sx={{ 
                px: 4,
                py: 1.5,
                fontSize: isMobile ? '0.875rem' : '1rem'
              }}
              size={isMobile ? "medium" : "large"}
            >
              Sign Up
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Services Section */}
      <Box 
        id="services" 
        sx={{ 
          py: { xs: 4, md: 8 },
          px: { xs: 2, sm: 4 },
          backgroundColor: "#f5f5f5" 
        }}
      >
        <Container>
          <Typography 
            variant={isMobile ? "h4" : "h3"} 
            align="center" 
            gutterBottom
            sx={{ fontWeight: 700 }}
          >
            Our Services
          </Typography>
          <Box sx={{ mb: { xs: 3, md: 6 } }} />
          
          <Grid container spacing={3}>
            {/* 1. Disease Diagnosis */}
            <Grid item xs={12} sm={6} md={4} lg={2.4}>
              <Card sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: theme.shadows[6]
                }
              }}>
                <CardMedia
                  component="img"
                  height={isMobile ? "160" : "200"}
                  image="/demo.jpg"
                  alt="Disease Diagnosis"
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom>
                    Disease Diagnosis
                  </Typography>
                  <Typography variant="body2">
                    AI-powered analysis of OCT images to classify retinal diseases with high accuracy.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* 2. Disease Visualization */}
            <Grid item xs={12} sm={6} md={4} lg={2.4}>
              <Card sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: theme.shadows[6]
                }
              }}>
                <CardMedia
                  component="img"
                  height={isMobile ? "160" : "200"}
                  image="/demo3.png"
                  alt="Disease Visualization"
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom>
                    Disease Visualization
                  </Typography>
                  <Typography variant="body2">
                    Visual heatmaps (Grad-CAM) to highlight affected areas in OCT scans for better understanding.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* 3. Automated Reports */}
            <Grid item xs={12} sm={6} md={4} lg={2.4}>
              <Card sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: theme.shadows[6]
                }
              }}>
                <CardMedia
                  component="img"
                  height={isMobile ? "160" : "200"}
                  image="/demo2.jpg"
                  alt="Medical Reports"
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom>
                    Automated Medical Reports
                  </Typography>
                  <Typography variant="body2">
                    Instant downloadable reports with AI insights, confidence levels, and visual indicators.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* 4. Patient History */}
            <Grid item xs={12} sm={6} md={4} lg={2.4}>
              <Card sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: theme.shadows[6]
                }
              }}>
                <CardMedia
                  component="img"
                  height={isMobile ? "160" : "200"}
                  image="/demo4.webp"
                  alt="Patient History"
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom>
                    Patient History Management
                  </Typography>
                  <Typography variant="body2">
                    Securely store and track patient records, scan history, and previous reports over time.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* 5. Medical Marketplace */}
            <Grid item xs={12} sm={6} md={4} lg={2.4}>
              <Card sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: theme.shadows[6]
                }
              }}>
                <CardMedia
                  component="img"
                  height={isMobile ? "160" : "200"}
                  image="/demo5.jpg"
                  alt="Medical Marketplace"
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom>
                    Medical Marketplace
                  </Typography>
                  <Typography variant="body2">
                    Discover retina specialists, book consultations, and access compatible medical tools.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* About Section */}
      <Box 
        id="about" 
        sx={{ 
          py: { xs: 4, md: 8 },
          px: { xs: 2, sm: 4 }
        }}
      >
        <Container>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6} order={{ xs: 2, md: 1 }}>
              <Typography 
                variant={isMobile ? "h4" : "h3"} 
                gutterBottom
                sx={{ fontWeight: 700 }}
              >
                About Us
              </Typography>
              <Typography variant="body1" sx={{ textAlign: "justify", mb: 2 }}>
                Our project, <strong>OCTVision</strong>, is a state-of-the-art AI-powered medical diagnostic
                platform developed by a dedicated team of final year Computer Science students. The aim of our system
                is to revolutionize the early diagnosis and treatment of retinal diseases using Optical Coherence
                Tomography (OCT) imaging technology.
              </Typography>
              <Typography variant="body1" sx={{ textAlign: "justify" }}>
                By leveraging deep learning models and explainable AI techniques
                such as Grad-CAM, we enable accurate disease detection and provide intuitive visual explanations that
                support medical professionals in clinical decision-making.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6} order={{ xs: 1, md: 2 }}>
              <img
                src="/t1.jpg"
                alt="about"
                style={{ 
                  width: "100%", 
                  borderRadius: "8px",
                  boxShadow: theme.shadows[4]
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Marketplace Section */}
      <Box
        id="marketplace"
        sx={{ 
          py: { xs: 4, md: 8 },
          px: { xs: 2, sm: 4 },
          backgroundColor: "#f5f5f5" 
        }}
      >
        <Container>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <img
                src="/demo5.jpg"
                alt="marketplace"
                style={{ 
                  width: "100%", 
                  borderRadius: "8px",
                  boxShadow: theme.shadows[4]
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography 
                variant={isMobile ? "h4" : "h3"} 
                gutterBottom
                sx={{ fontWeight: 700 }}
              >
                Marketplace
              </Typography>
              <Typography variant="body1" sx={{ textAlign: "justify", mb: 2 }}>
                The Medical Marketplace is a dedicated section of our platform that connects users with a network of trusted
                medical suppliers and pharmaceutical dealers. Patients, doctors, and healthcare providers can explore a
                categorized list of essential medicines related to retinal diseases and general eye care.
              </Typography>
              <Typography variant="body1" sx={{ textAlign: "justify" }}>
                Each medicine listing includes detailed descriptions, dosage information, availability status, and pricing details.
                In addition, verified dealers and pharmacies are featured along with their contact details, including phone
                numbers, email addresses, and location maps.
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ 
        backgroundColor: "#333", 
        color: "white", 
        py: 3,
        textAlign: "center" 
      }}>
        <Typography variant="body2">
          © 2024 OCTVision. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default LandingPage;