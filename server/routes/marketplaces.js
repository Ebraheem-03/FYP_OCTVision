const express = require("express");
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Marketplace = require("../models/marketplaceSchema");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } 
});

router.post("/", upload.single("Image"), async (req, res) => {
  try {
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    const newItem = new Marketplace({
      Name: req.body.Name,
      Provider: req.body.Provider,
      Contact: req.body.Contact,
      Description: req.body.Description,
      Image: imageUrl
    });
    await newItem.save();
    res.status(201).json({ message: "Marketplace item created", item: newItem });
  } catch (error) {
    console.error("Error saving item:", error);
    res.status(500).send("Server Error");
  }
});

// In your marketplace routes file, update the GET / endpoint
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    
    if (search) {
      query.Name = { $regex: search, $options: 'i' };
    }
    
    const marketplaces = await Marketplace.find(query).limit(100);
    res.json(marketplaces);
  } catch (error) {
    console.error("Error fetching data:", error);
    res.status(500).send("Server Error");
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Marketplace.findById(req.params.id);
    if (!product) {
      return res.status(404).send("Product not found");
    }
    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).send("Server Error");
  }
});

router.put("/:id", upload.single("Image"), async (req, res) => {
  try {
    const product = await Marketplace.findById(req.params.id);
    if (!product) {
      return res.status(404).send("Product not found");
    }

    let imageUrl = product.Image;
    if (req.file) {
      const oldImagePath = path.join(__dirname, '../uploads', path.basename(product.Image));
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
      imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    const updatedProduct = await Marketplace.findByIdAndUpdate(
      req.params.id,
      {
        Name: req.body.Name || product.Name,
        Provider: req.body.Provider || product.Provider,
        Contact: req.body.Contact || product.Contact,
        Description: req.body.Description || product.Description,
        Image: imageUrl
      },
      { new: true }
    );

    res.json({ message: "Product updated", product: updatedProduct });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).send("Server Error");
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const product = await Marketplace.findById(req.params.id);
    if (!product) {
      return res.status(404).send("Product not found");
    }

    const imagePath = path.join(__dirname, '../uploads', path.basename(product.Image));
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await Marketplace.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).send("Server Error");
  }
});

module.exports = router;