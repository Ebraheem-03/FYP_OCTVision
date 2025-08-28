import React, { useState } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Alert,
  InputAdornment,
  IconButton
} from '@mui/material';
import { CloudUpload, Image, Person, Phone, Description, Close } from '@mui/icons-material';
import NavBar from "../NavBar";
import Footer from "../Footer";

const AddMarketplace = () => {
  const [formData, setFormData] = useState({
    Name: '',
    Description: '',
    Provider: '',
    Contact: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [contactError, setContactError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear contact error when user starts typing
    if (name === 'Contact' && contactError) {
      setContactError('');
    }
  };

  const validateContact = (contact) => {
    if (!contact.startsWith('+92')) {
      return 'Number must start with +92';
    }
    if (contact.length !== 13) {
      return 'Number must be 12 digits including +92 (e.g. +923001234567)';
    }
    if (!/^\+92\d{10}$/.test(contact)) {
      return 'Only numbers allowed after +92';
    }
    return '';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Validate contact number
    const contactValidationError = validateContact(formData.Contact);
    if (contactValidationError) {
      setContactError(contactValidationError);
      setIsLoading(false);
      return;
    }

    if (!imageFile) {
      setError("Please upload an image.");
      setIsLoading(false);
      return;
    }

    const data = new FormData();
    data.append('Image', imageFile);
    data.append('Name', formData.Name);
    data.append('Description', formData.Description);
    data.append('Provider', formData.Provider);
    data.append('Contact', formData.Contact);

    try {
      await axios.post('http://localhost:8080/api/marketplace', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Product added successfully!');
      setError('');
      setContactError('');
      setFormData({ Name: '', Description: '', Provider: '', Contact: '' });
      setImageFile(null);
      setPreviewImage('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add product. Please try again.');
      setSuccess('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ 
            color: '#009cad',
            fontWeight: 'bold',
            mb: 4
          }}>
            Add Marketplace Product
          </Typography>
          
          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            {/* Image Upload */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="subtitle1" gutterBottom sx={{ color: 'text.secondary' }}>
                Product Image *
              </Typography>
              <label htmlFor="image-upload">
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
                    '&:focus': {
                      borderColor: '#009cad',
                      boxShadow: '0 0 0 2px rgba(0, 156, 173, 0.2)'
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
                id="image-upload"
                name="Image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                required
              />
            </Box>

            {/* Product Name */}
            <TextField
              margin="normal"
              required
              fullWidth
              label="Product Name"
              name="Name"
              value={formData.Name}
              onChange={handleInputChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Image color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ 
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '&.Mui-focused fieldset': {
                    borderColor: '#009cad',
                  },
                },
                '& .MuiInputLabel-root.Mui-focused': {
                  color: '#009cad',
                }
              }}
            />

            {/* Description */}
            <TextField
              margin="normal"
              required
              fullWidth
              multiline
              rows={4}
              label="Description"
              name="Description"
              value={formData.Description}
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
                '& .MuiOutlinedInput-root': {
                  '&.Mui-focused fieldset': {
                    borderColor: '#009cad',
                  },
                },
                '& .MuiInputLabel-root.Mui-focused': {
                  color: '#009cad',
                }
              }}
            />

            {/* Provider and Contact */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Provider"
                name="Provider"
                value={formData.Provider}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                      borderColor: '#009cad',
                    },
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
                label="Contact (e.g. +923001234567)"
                name="Contact"
                value={formData.Contact}
                onChange={handleInputChange}
                error={Boolean(contactError)}
                helperText={contactError}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone color={contactError ? 'error' : 'action'} />
                    </InputAdornment>
                  ),
                }}
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                      borderColor: '#009cad',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#009cad',
                  }
                }}
              />
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                backgroundColor: '#009cad',
                '&:hover': {
                  backgroundColor: '#007a8a',
                },
                '&:focus': {
                  outline: '2px solid #009cad',
                  outlineOffset: '2px'
                }
              }}
            >
              {isLoading ? 'Submitting...' : 'Submit Product'}
            </Button>
          </Box>
        </Paper>
      </Container>
      <Footer />
    </>
  );
};

export default AddMarketplace;