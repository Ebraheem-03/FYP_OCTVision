const mongoose = require('mongoose');

const marketplaceSchema = new mongoose.Schema({
  Image: {
    type: String,
    required: true, 
    trim: true 
  },
  Name: {
    type: String,
    required: true, 
    trim: true 
  },
  Description: {
    type: String,
    required: true, 
    trim: true
  },
  Provider: {
    type: String,
    required: true,
    trim: true
  },
  Contact: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true 
});

module.exports = mongoose.model('Marketplace', marketplaceSchema);
