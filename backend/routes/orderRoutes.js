import express from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
router.post('/', async (req, res) => {
  const {
    user,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  try {
    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const order = await Order.create({
      user: user || null,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
      isPaid: paymentMethod !== 'Cash on Delivery', // COD is unpaid, Card/UPI is paid on mockup
      paidAt: paymentMethod !== 'Cash on Delivery' ? new Date() : null,
      status: 'Placed',
    });

    // Decrease stocks & increase popularity
    for (let item of orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        const newStock = Math.max(0, product.stock - item.qty);
        const newPopularity = (product.popularity || 0) + item.qty * 10;
        await Product.findByIdAndUpdate(item.product, {
          stock: newStock,
          popularity: newPopularity
        });
      }
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Public (to support guest tracking as well)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    const orders = await Order.find({});
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const { status } = req.body; // Placed, Preparing, Shipped, Out for Delivery, Delivered
    const order = await Order.findById(req.params.id);

    if (order) {
      const update = { status };
      if (status === 'Delivered') {
        update.isDelivered = true;
        update.deliveredAt = new Date();
      }
      
      // Auto pay if delivered via COD
      if (status === 'Delivered' && order.paymentMethod === 'Cash on Delivery') {
        update.isPaid = true;
        update.paidAt = new Date();
      }

      const updatedOrder = await Order.findByIdAndUpdate(req.params.id, update);
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
