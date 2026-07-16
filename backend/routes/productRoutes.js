import express from 'express';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get all products with query parameters (search, category, sort)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { keyword, category, sortBy } = req.query;
    let filter = {};

    // Apply category filter if exists
    if (category && category !== 'All') {
      filter.category = category;
    }

    let products = await Product.find(filter);

    // Apply keyword search locally (case insensitive)
    if (keyword) {
      const searchStr = keyword.toLowerCase();
      products = products.filter(
        p => p.name.toLowerCase().includes(searchStr) || 
             p.description.toLowerCase().includes(searchStr)
      );
    }

    // Apply sorting
    if (sortBy === 'price-low') {
      products.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      products.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      products.sort((a, b) => b.rating - a.rating);
    } else {
      // Default: popularity
      products.sort((a, b) => b.popularity - a.popularity);
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      // Fetch reviews for this product
      const reviews = await Review.find({ productId: req.params.id });
      res.json({ ...product, reviews });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create new product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  try {
    const { name, price, description, ingredients, category, image, stock, weightOptions } = req.body;
    
    const product = await Product.create({
      name,
      price: Number(price),
      description,
      ingredients,
      category,
      image,
      stock: Number(stock) || 10,
      weightOptions: weightOptions || ["100g", "250g", "500g"],
      popularity: 0,
      rating: 0,
      numReviews: 0
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { name, price, description, ingredients, category, image, stock, weightOptions } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      const updatedData = {
        name: name || product.name,
        price: price !== undefined ? Number(price) : product.price,
        description: description || product.description,
        ingredients: ingredients || product.ingredients,
        category: category || product.category,
        image: image || product.image,
        stock: stock !== undefined ? Number(stock) : product.stock,
        weightOptions: weightOptions || product.weightOptions,
      };

      const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updatedData);
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.findByIdAndDelete(req.params.id);
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = (await Review.find({ productId: req.params.id })).find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        return res.status(400).json({ message: 'Product already reviewed' });
      }

      const review = await Review.create({
        productId: req.params.id,
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      });

      // Update product rating & reviews count
      const reviews = await Review.find({ productId: req.params.id });
      const numReviews = reviews.length;
      const averageRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

      await Product.findByIdAndUpdate(req.params.id, {
        numReviews,
        rating: Math.round(averageRating * 10) / 10,
        popularity: product.popularity + 5 // Increase popularity score slightly for review engagement
      });

      res.status(201).json({ message: 'Review added', review });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
