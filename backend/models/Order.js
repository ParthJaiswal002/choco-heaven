import mongoose from 'mongoose';
import { getIsLocal } from '../config/db.js';
import { localDb } from '../config/localDb.js';

const orderSchema = new mongoose.Schema({
  user: { type: String, default: null },
  orderItems: [{
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    weight: { type: String, required: true },
    product: { type: String, required: true }
  }],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    phone: { type: String, required: true }
  },
  paymentMethod: { type: String, required: true },
  paymentResult: {
    status: { type: String },
    email: { type: String },
    transactionId: { type: String }
  },
  itemsPrice: { type: Number, required: true, default: 0.0 },
  taxPrice: { type: Number, required: true, default: 0.0 },
  shippingPrice: { type: Number, required: true, default: 0.0 },
  totalPrice: { type: Number, required: true, default: 0.0 },
  isPaid: { type: Boolean, required: true, default: false },
  paidAt: { type: Date },
  isDelivered: { type: Boolean, required: true, default: false },
  deliveredAt: { type: Date },
  status: { type: String, required: true, default: 'Placed' } // Placed, Preparing, Shipped, Out for Delivery, Delivered
}, { timestamps: true });

const MongooseOrder = mongoose.models.Order || mongoose.model('Order', orderSchema);

export const Order = {
  find: async (filter = {}) => {
    return getIsLocal() ? localDb.orders.find(filter) : MongooseOrder.find(filter);
  },
  findOne: async (filter = {}) => {
    return getIsLocal() ? localDb.orders.findOne(filter) : MongooseOrder.findOne(filter);
  },
  findById: async (id) => {
    return getIsLocal() ? localDb.orders.findById(id) : MongooseOrder.findById(id);
  },
  create: async (data) => {
    return getIsLocal() ? localDb.orders.create(data) : MongooseOrder.create(data);
  },
  findByIdAndUpdate: async (id, update) => {
    return getIsLocal() ? localDb.orders.findByIdAndUpdate(id, update) : MongooseOrder.findByIdAndUpdate(id, update, { new: true });
  },
  findByIdAndDelete: async (id) => {
    return getIsLocal() ? localDb.orders.findByIdAndDelete(id) : MongooseOrder.findByIdAndDelete(id);
  }
};
