// src/components/AdminPanel/MarketplaceManagement.jsx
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
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  Avatar,
  TextField,
  InputAdornment,
  Pagination,
  Chip,
  CircularProgress,
  LinearProgress,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { TablePagination } from '@mui/material';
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
  Search,
  CheckCircle
} from '@mui/icons-material';

const MarketplaceManagement = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  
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
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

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
    setPage(0); // Reset to first page when search changes
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/marketplace');
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (error) {
      showSnackbar('Failed to fetch products', 'error');
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const displayProducts = filteredProducts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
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
    setUploadProgress(0);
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
    if (!currentProduct.Name || !currentProduct.Provider || !currentProduct.Contact) {
      showSnackbar('Please fill all required fields', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      
      if (imageFile) {
        formData.append('Image', imageFile);
      }
      formData.append('Name', currentProduct.Name);
      formData.append('Description', currentProduct.Description || '');
      formData.append('Provider', currentProduct.Provider);
      formData.append('Contact', currentProduct.Contact);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      };

      if (currentProduct._id) {
        await axios.put(
          `http://localhost:8080/api/marketplace/${currentProduct._id}`,
          formData,
          config
        );
        showSnackbar('Product updated successfully', 'success');
      } else {
        await axios.post(
          'http://localhost:8080/api/marketplace',
          formData,
          config
        );
        showSnackbar('Product added successfully', 'success');
      }

      fetchProducts();
      handleCloseDialog();
    } catch (error) {
      console.error('Error submitting product:', error);
      showSnackbar(error.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setOpenDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await axios.delete(`http://localhost:8080/api/marketplace/${productToDelete._id}`);
      showSnackbar('Product deleted successfully', 'success');
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      showSnackbar('Failed to delete product', 'error');
    } finally {
      setDeleting(false);
      setOpenDeleteConfirm(false);
      setProductToDelete(null);
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <Container maxWidth="xl" sx={{ py: isMobile ? 2 : 4, px: isMobile ? 1 : 3 }}>
      <Typography 
        variant={isMobile ? 'h5' : 'h4'} 
        component="h1" 
        sx={{ 
          fontWeight: 600, 
          color: '#00343a', 
          mb: isMobile ? 2 : 4,
          fontSize: isMobile ? '1.5rem' : '2.125rem'
        }}
      >
        Marketplace Management
      </Typography>

      <Box sx={{ 
        mb: 3, 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between', 
        alignItems: isMobile ? 'flex-start' : 'center',
        gap: isMobile ? 2 : 0
      }}>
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
          sx={{
            width: isMobile ? '100%' : 350,
            '& .MuiOutlinedInput-root': {
              '&.Mui-focused fieldset': {
                borderColor: '#009cad',
              }
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: '#009cad',
            }
          }}
        />

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAddDialog}
          fullWidth={isMobile}
          sx={{
            backgroundColor: '#009cad',
            '&:hover': { backgroundColor: '#007a8a' },
            boxShadow: '0 4px 12px rgba(0, 156, 173, 0.3)',
            width: isMobile ? '100%' : 'auto',
            mt: isMobile ? 1 : 0
          }}
        >
          Add Product
        </Button>
      </Box>

      <Paper elevation={3} sx={{ 
        p: isMobile ? 1 : 2, 
        borderRadius: 2,
        boxShadow: '0 8px 24px rgba(0, 156, 173, 0.1)',
        overflowX: 'auto'
      }}>
        <TableContainer>
          <Table size={isMobile ? 'small' : 'medium'}>
            <TableHead sx={{ 
              backgroundColor: "#009cad",
              '& th': {
                fontSize: isMobile ? '0.875rem' : '1rem',
                fontWeight: 600,
                letterSpacing: 0.5,
                color: 'white',
                whiteSpace: 'nowrap'
              }
            }}>
              <TableRow>
                {!isMobile && <TableCell>Image</TableCell>}
                <TableCell>Name</TableCell>
                {!isMobile && <TableCell>Description</TableCell>}
                <TableCell>Provider</TableCell>
                {!isTablet && <TableCell>Contact</TableCell>}
                <TableCell sx={{ textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={isMobile ? 3 : isTablet ? 4 : 6} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={60} sx={{ color: "#009cad" }} />
                    <Typography variant="body1" sx={{ mt: 2 }}>
                      Loading products...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : displayProducts.length > 0 ? (
                displayProducts.map((product) => (
                  <TableRow key={product._id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                    {!isMobile && (
                      <TableCell>
                        <Avatar
                          src={product.Image}
                          variant="rounded"
                          sx={{ 
                            width: isMobile ? 60 : 80, 
                            height: isMobile ? 60 : 80,
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                          }}
                        >
                          {!product.Image && <ImageIcon sx={{ fontSize: 40 }} />}
                        </Avatar>
                      </TableCell>
                    )}
                    <TableCell sx={{ fontWeight: 500 }}>{product.Name}</TableCell>
                    {!isMobile && (
                      <TableCell sx={{ 
                        maxWidth: 300,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {product.Description || 'N/A'}
                      </TableCell>
                    )}
                    <TableCell>{product.Provider}</TableCell>
                    {!isTablet && <TableCell>{product.Contact}</TableCell>}
                    <TableCell sx={{ textAlign: 'center' }}>
                      <IconButton
                        onClick={() => handleOpenEditDialog(product)}
                        sx={{ 
                          color: '#009cad',
                          '&:hover': { 
                            backgroundColor: 'rgba(0, 156, 173, 0.1)' 
                          }
                        }}
                      >
                        <Edit fontSize={isMobile ? 'small' : 'medium'} />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDeleteClick(product)}
                        sx={{ 
                          color: '#f44336',
                          '&:hover': { 
                            backgroundColor: 'rgba(244, 67, 54, 0.1)' 
                          }
                        }}
                      >
                        <Delete fontSize={isMobile ? 'small' : 'medium'} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isMobile ? 3 : isTablet ? 4 : 6} align="center" sx={{ py: 8 }}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      gap: 1,
                      color: 'text.secondary'
                    }}>
                      <Search sx={{ fontSize: 80, mb: 2 }} />
                      <Typography variant={isMobile ? 'body1' : 'h6'}>
                        No products found
                      </Typography>
                      <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {searchTerm ? 'Try a different search term' : 'Add a new product to get started'}
                      </Typography>
                      {!searchTerm && (
                        <Button
                          variant="outlined"
                          startIcon={<Add />}
                          onClick={handleOpenAddDialog}
                          size={isMobile ? 'small' : 'medium'}
                          sx={{
                            mt: 2,
                            color: '#009cad',
                            borderColor: '#009cad',
                            '&:hover': {
                              backgroundColor: 'rgba(0, 156, 173, 0.08)',
                              borderColor: '#007a8a'
                            }
                          }}
                        >
                          Add First Product
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredProducts.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            '& .MuiTablePagination-toolbar': {
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              gap: isMobile ? 2 : 0
            },
            '& .MuiInputBase-root': {
              color: '#009cad',
            },
            '& .MuiTablePagination-selectIcon': {
              color: '#009cad',
            },
          }}
        />
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 3,
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{ 
          backgroundColor: '#009cad',
          color: 'white',
          fontWeight: 'bold',
          py: 2,
          fontSize: isMobile ? '1.25rem' : '1.5rem'
        }}>
          {currentProduct?._id ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          {isSubmitting && (
            <LinearProgress 
              variant={uploadProgress > 0 ? 'determinate' : 'indeterminate'} 
              value={uploadProgress}
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 4
              }}
            />
          )}
          
          <Box sx={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row', 
            gap: 4, 
            pt: isSubmitting ? 3 : 0 
          }}>
            <Box sx={{ width: isMobile ? '100%' : '50%' }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
                  Product Image
                </Typography>
                <label htmlFor="product-image-upload">
                  <Button
                    component="span"
                    variant="outlined"
                    fullWidth
                    startIcon={<CloudUpload />}
                    sx={{
                      height: isMobile ? 180 : 250,
                      borderStyle: previewImage ? 'solid' : 'dashed',
                      borderColor: previewImage ? 'divider' : '#009cad',
                      backgroundColor: previewImage ? 'transparent' : 'rgba(0, 156, 173, 0.05)',
                      '&:hover': {
                        backgroundColor: previewImage ? 'transparent' : 'rgba(0, 156, 173, 0.1)',
                        borderColor: '#007a8a'
                      },
                      overflow: 'hidden',
                      position: 'relative',
                      transition: 'all 0.3s ease'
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
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage();
                          }}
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
                      <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        gap: 1
                      }}>
                        <CloudUpload sx={{ fontSize: isMobile ? 36 : 48, color: '#009cad' }} />
                        <Typography variant="body1" sx={{ color: '#009cad' }}>
                          Click to upload image
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          (JPEG, PNG, max 5MB)
                        </Typography>
                      </Box>
                    )}
                  </Button>
                </label>
                <input
                  id="product-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  disabled={isSubmitting}
                />
              </Box>
            </Box>
            <Box sx={{ width: isMobile ? '100%' : '50%' }}>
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
                disabled={isSubmitting}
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
                rows={isMobile ? 3 : 4}
                label="Description"
                name="Description"
                value={currentProduct?.Description || ''}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Description color="action" />
                    </InputAdornment>
                  ),
                }}
                disabled={isSubmitting}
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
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
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={handleCloseDialog} 
            sx={{ 
              color: '#666',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.05)'
              }
            }}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? null : <CheckCircle />}
            sx={{
              backgroundColor: '#009cad',
              '&:hover': { backgroundColor: '#007a8a' },
              '&.Mui-disabled': {
                backgroundColor: 'rgba(0, 156, 173, 0.5)',
                color: 'white'
              }
            }}
          >
            {isSubmitting ? (
              <CircularProgress size={24} sx={{ color: 'white' }} />
            ) : currentProduct?._id ? 'Update Product' : 'Add Product'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteConfirm}
        onClose={() => setOpenDeleteConfirm(false)}
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 3
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', fontSize: isMobile ? '1.25rem' : '1.5rem' }}>
          Confirm Delete
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the product "{productToDelete?.Name}"?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={() => setOpenDeleteConfirm(false)}
            sx={{ 
              color: '#666',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.05)'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            startIcon={deleting ? null : <Delete />}
            disabled={deleting}
            sx={{
              '&:hover': {
                backgroundColor: '#d32f2f'
              }
            }}
          >
            {deleting ? (
              <CircularProgress size={24} sx={{ color: 'white' }} />
            ) : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ 
            width: '100%',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            '& .MuiAlert-icon': {
              alignItems: 'center'
            }
          }}
          iconMapping={{
            success: <CheckCircle fontSize="inherit" />,
            error: <Close fontSize="inherit" />,
            warning: <Close fontSize="inherit" />,
            info: <Close fontSize="inherit" />
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default MarketplaceManagement;