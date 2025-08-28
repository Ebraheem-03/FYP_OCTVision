import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Box, 
  Typography, 
  Card, 
  CardMedia, 
  CardContent, 
  Grid, 
  Button, 
  Chip,
  Divider,
  CircularProgress,
  LinearProgress,
  IconButton,
  useTheme,
  styled
} from "@mui/material";
import axios from "axios";
import Footer from "../Footer";
import { ArrowBack, Favorite, Share, ShoppingCart } from "@mui/icons-material";

const ProductContainer = styled(Box)({
  padding: '32px',
  maxWidth: '1400px',
  margin: '0 auto',
});

const Product = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();

  const ProductImage = styled(CardMedia)(({ theme }) => ({
    height: '500px',
    borderRadius: '12px',
    objectFit: 'cover',
    [theme.breakpoints.down('md')]: {
      height: '400px',
    },
  }));

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:8080/api/marketplace/${state.id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Error fetching product data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [state.id]);

  if (loading) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LinearProgress sx={{ width: '100%', position: 'fixed', top: 0 }} />
        <CircularProgress size={60} sx={{ color: '#009cad' }} />
      </Box>
    );
  }

  if (!product) {
    return (
      <Box textAlign="center" marginTop={5}>
        <Typography variant="h5" color="error">Failed to load product details</Typography>
        <Button 
          variant="contained" 
          sx={{ mt: 2, backgroundColor: '#009cad' }}
          onClick={() => navigate(-1)}
        >
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <>
      <ProductContainer sx={{ 
        padding: theme.spacing(4),
        [theme.breakpoints.down('sm')]: {
          padding: theme.spacing(2),
        }
      }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: '12px', boxShadow: theme.shadows[3] }}>
              <ProductImage
                component="img"
                image={product.Image}
                alt={product.Name}
              />
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <CardContent sx={{ p: 0 }}>
              <Typography 
                variant="h3" 
                sx={{ 
                  mt: 2,
                  fontWeight: 700,
                  color: theme.palette.text.primary
                }}
              >
                {product.Name}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, mb: 3 }}>
                <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                  Provider: {product.Provider}
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Description</Typography>
              <Typography>
                {product.Description || 'No description available.'}
              </Typography>

              <Box sx={{ mt: 3, p: 3, backgroundColor: theme.palette.grey[50], borderRadius: '8px' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Contact Information</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Phone #:</strong> {product.ContactEmail || product.Contact || 'N/A'}
                </Typography>
              </Box>
            </CardContent>
          </Grid>
        </Grid>
      </ProductContainer>
      <Footer />
    </>
  );
};

export default Product;