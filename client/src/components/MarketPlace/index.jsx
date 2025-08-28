import React, { useEffect, useState } from "react";
import NavBar from "../NavBar";
import Footer from "../Footer";
import Breadcrumbs from '../Breadcrumbs';
import { useNavigate } from "react-router-dom";
import { 
  Box, 
  Typography, 
  Card, 
  CardMedia, 
  CardContent, 
  Grid, 
  Button, 
  Pagination,
  LinearProgress,
  CircularProgress,
  useTheme,
  styled
} from "@mui/material";
import axios from "axios";
import { Search } from "@mui/icons-material";

const StyledCard = styled(Card)(({ theme }) => ({
  transition: 'transform 0.3s, box-shadow 0.3s',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between', 
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[6],
  },
}));

const CardContentWrapper = styled(CardContent)({
  display: 'flex',
  flexDirection: 'column',
  flexGrow: 1,
  paddingBottom: '16px',
});

const MarketPlace = () => {
  const [marketplaces, setMarketplaces] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 9;
  const navigate = useNavigate();
  const theme = useTheme();

  useEffect(() => {
    const fetchMarketplaces = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:8080/api/marketplace");
        setMarketplaces(response.data);
        setFilteredItems(response.data);
      } catch (error) {
        console.error("Error fetching marketplace data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMarketplaces();
  }, []);

  useEffect(() => {
    const filtered = marketplaces.filter(item =>
      item.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.Provider.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredItems(filtered);
    setPage(1);
  }, [searchTerm, marketplaces]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleViewMore = (id) => {
    navigate(`/marketplace/product`, { state: { id } });
  };

  const startIndex = (page - 1) * itemsPerPage;
  const displayedMarketplaces = filteredItems.slice(startIndex, startIndex + itemsPerPage);

  return (
    <>
      <NavBar />
        {/* <Breadcrumbs /> */}
      
      <Box sx={{ 
        padding: { xs: "1rem", md: "2rem" },
        maxWidth: "1600px",
        margin: "0 auto"
      }}>
        {loading && <LinearProgress sx={{ width: '100%', position: 'fixed', top: 0, left: 0 }} />}
        
        <Box sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
          gap: 2
        }}>
          <Typography variant="h4" sx={{ 
            fontWeight: 700,
            color: '#009cad',
            textAlign: { xs: 'center', md: 'left' }
          }}>
            Marketplace
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress size={60} sx={{ color: '#009cad' }} />
          </Box>
        ) : (
          <>
            <Grid container spacing={3}>
              {displayedMarketplaces.length > 0 ? (
                displayedMarketplaces.map((item) => (
                  <Grid item xs={12} sm={6} md={4} key={item._id}>
                    <StyledCard>
                      <CardMedia
                        component="img"
                        height="220"
                        image={item.Image}
                        alt={item.Name}
                        sx={{ objectFit: 'cover' }}
                      />
                      <CardContentWrapper>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                            {item.Name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Provider: {item.Provider}
                          </Typography>
                        </Box>
                        <Button
                          variant="contained"
                          fullWidth
                          onClick={() => handleViewMore(item._id)}
                          sx={{ 
                            mt: 2,
                            backgroundColor: '#009cad',
                            color: 'white',
                            '&:hover': {
                              backgroundColor: '#007a8a',
                            }
                          }}
                        >
                          View Details
                        </Button>
                      </CardContentWrapper>
                    </StyledCard>
                  </Grid>
                ))
              ) : (
                <Grid item xs={12} sx={{ textAlign: 'center', py: 8 }}>
                  <Search sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    No products found
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {searchTerm ? 'Try a different search term' : 'No products available at the moment'}
                  </Typography>
                </Grid>
              )}
            </Grid>

            {filteredItems.length > 0 && (
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                mt: 4,
                p: 3,
                backgroundColor: theme.palette.grey[100],
                borderRadius: 2
              }}>
                <Typography variant="body2" color="text.secondary">
                  Showing {(page - 1) * itemsPerPage + 1} to{' '}
                  {Math.min(page * itemsPerPage, filteredItems.length)} of{' '}
                  {filteredItems.length} products
                </Typography>
                <Pagination
                  count={Math.ceil(filteredItems.length / itemsPerPage)}
                  page={page}
                  onChange={handlePageChange}
                  sx={{
                    '& .MuiPaginationItem-root': {
                      color: '#009cad',
                      '&.Mui-selected': {
                        backgroundColor: '#009cad',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: '#007a8a',
                        }
                      },
                      '&:hover': {
                        backgroundColor: '#e0f7fa',
                      }
                    },
                    '& .MuiPaginationItem-ellipsis': {
                      color: '#009cad'
                    },
                    '& .MuiSvgIcon-root': {
                      color: '#009cad'
                    }
                  }}
                  shape="rounded"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </>
        )}
      </Box>
      <Footer />
    </>
  );
};

export default MarketPlace;