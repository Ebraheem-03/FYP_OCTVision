import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Avatar,
  TextField,
  InputAdornment,
  Pagination,
  Chip,
  LinearProgress,
  CircularProgress
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Close,
  CloudUpload,
  Image as ImageIcon,
  Person,
  Phone,
  Description,
  Search
} from '@mui/icons-material';
import NavBar from "../NavBar";
import Footer from "../Footer";

const MarketplaceList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  
  const itemsPerPage = 10;

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const filtered = products.filter(product => 
      product.Name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.Description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.Provider?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.Contact?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(filtered);
    setCurrentPage(1);
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/marketplace');
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (error) {
      showSnackbar('Failed to fetch products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, value) => {
    setCurrentPage(value);
  };

  const displayProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenAddDialog = () => {
    setCurrentProduct({
      Name: '',
      Description: '',
      Provider: '',
      Contact: '',
      Image: ''
    });
    setOpenDialog(true);
  };

  const handleOpenEditDialog = (product) => {
    setCurrentProduct(product);
    setPreviewImage(product.Image);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentProduct(null);
    setImageFile(null);
    setPreviewImage('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setPreviewImage('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      if (imageFile) {
        formData.append('Image', imageFile);
      }
      formData.append('Name', currentProduct.Name);
      formData.append('Description', currentProduct.Description);
      formData.append('Provider', currentProduct.Provider);
      formData.append('Contact', currentProduct.Contact);

      if (currentProduct._id) {
        await axios.put(`http://localhost:8080/api/marketplace/${currentProduct._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showSnackbar('Product updated successfully', 'success');
      } else {
        await axios.post('http://localhost:8080/api/marketplace', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showSnackbar('Product added successfully', 'success');
      }

      fetchProducts();
      handleCloseDialog();
    } catch (error) {
      showSnackbar(error.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setOpenDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`http://localhost:8080/api/marketplace/${productToDelete._id}`);
      showSnackbar('Product deleted successfully', 'success');
      fetchProducts();
    } catch (error) {
      showSnackbar('Failed to delete product', 'error');
    }
    setOpenDeleteConfirm(false);
    setProductToDelete(null);
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <>
      {/* <NavBar /> */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ color: '#009cad', fontWeight: 'bold' }}>
            Marketplace Products
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenAddDialog}
            sx={{
              backgroundColor: '#009cad',
              '&:hover': { backgroundColor: '#007a8a' }
            }}
          >
            Add Product
          </Button>
        </Box>

        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ width: 300 }}
          />
          <Chip 
            label={`Total: ${filteredProducts.length}`} 
            sx={{ 
              backgroundColor: "#009cad",
              color: "white",
              fontWeight: 600
            }} 
          />
        </Box>

        <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ backgroundColor: "#009cad" }}>
                <TableRow>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Image</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Description</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Provider</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Contact</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={60} sx={{ color: "#009cad" }} />
                    </TableCell>
                  </TableRow>
                ) : displayProducts.length > 0 ? (
                  displayProducts.map((product) => (
                    <TableRow key={product._id} hover>
                      <TableCell>
                        <Avatar
                          src={product.Image}
                          variant="rounded"
                          sx={{ width: 60, height: 60 }}
                        >
                          <ImageIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell>{product.Name}</TableCell>
                      <TableCell>{product.Description}</TableCell>
                      <TableCell>{product.Provider}</TableCell>
                      <TableCell>{product.Contact}</TableCell>
                      <TableCell>
                        <IconButton
                          onClick={() => handleOpenEditDialog(product)}
                          sx={{ color: '#009cad' }}
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          onClick={() => handleDeleteClick(product)}
                          sx={{ color: '#f44336' }}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        <Search sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary">
                          No products found
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {searchTerm ? 'Try a different search term' : 'Add a new product to get started'}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {filteredProducts.length > 0 && (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              mt: 3,
              p: 2
            }}>
              <Typography variant="body2" color="text.secondary">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of{' '}
                {filteredProducts.length} products
              </Typography>
              <Pagination
                count={Math.ceil(filteredProducts.length / itemsPerPage)}
                page={currentPage}
                onChange={handleChangePage}
                shape="rounded"
                showFirstButton
                showLastButton
                sx={{
                  '& .MuiPaginationItem-root': {
                    color: '#009cad',
                    '&.Mui-selected': {
                      backgroundColor: '#009cad',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#007a8a',
                      }
                    }
                  }
                }}
              />
            </Box>
          )}
        </Paper>

        {/* Add/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle sx={{ color: '#009cad', fontWeight: 'bold' }}>
            {currentProduct?._id ? 'Edit Product' : 'Add New Product'}
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={{ display: 'flex', gap: 4, pt: 2 }}>
              <Box sx={{ width: '50%' }}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Product Image
                  </Typography>
                  <label htmlFor="product-image-upload">
                    <Button
                      component="span"
                      variant="outlined"
                      fullWidth
                      startIcon={<CloudUpload />}
                      sx={{
                        height: 200,
                        borderStyle: previewImage ? 'solid' : 'dashed',
                        borderColor: previewImage ? 'divider' : '#009cad',
                        backgroundColor: previewImage ? 'transparent' : 'action.hover',
                        '&:hover': {
                          backgroundColor: previewImage ? 'transparent' : 'action.selected',
                          borderColor: '#009cad'
                        },
                        overflow: 'hidden',
                        position: 'relative'
                      }}
                    >
                      {previewImage ? (
                        <>
                          <Box
                            component="img"
                            src={previewImage}
                            alt="Preview"
                            sx={{
                              maxHeight: '100%',
                              maxWidth: '100%',
                              objectFit: 'contain'
                            }}
                          />
                          <IconButton
                            onClick={handleRemoveImage}
                            sx={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              backgroundColor: 'rgba(0,0,0,0.5)',
                              color: 'white',
                              '&:hover': {
                                backgroundColor: 'rgba(0,0,0,0.7)',
                              }
                            }}
                          >
                            <Close />
                          </IconButton>
                        </>
                      ) : (
                        'Click to upload image'
                      )}
                    </Button>
                  </label>
                  <input
                    id="product-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </Box>
              </Box>
              <Box sx={{ width: '50%' }}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Product Name"
                  name="Name"
                  value={currentProduct?.Name || ''}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ImageIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#009cad',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: '#009cad',
                    }
                  }}
                />
                <TextField
                  margin="normal"
                  fullWidth
                  multiline
                  rows={4}
                  label="Description"
                  name="Description"
                  value={currentProduct?.Description}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Description color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#009cad',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: '#009cad',
                    }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Provider"
                  name="Provider"
                  value={currentProduct?.Provider || ''}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#009cad',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: '#009cad',
                    }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Contact"
                  name="Contact"
                  value={currentProduct?.Contact || ''}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Phone color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#009cad',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: '#009cad',
                    }
                  }}
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog} sx={{ color: '#666' }}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              sx={{
                backgroundColor: '#009cad',
                '&:hover': { backgroundColor: '#007a8a' }
              }}
            >
              {currentProduct?._id ? 'Update' : 'Add'} Product
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={openDeleteConfirm}
          onClose={() => setOpenDeleteConfirm(false)}
        >
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete "{productToDelete?.Name}"?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDeleteConfirm(false)}>Cancel</Button>
            <Button
              onClick={handleDeleteConfirm}
              color="error"
              variant="contained"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Footer />
    </>
  );
};

export default MarketplaceList;