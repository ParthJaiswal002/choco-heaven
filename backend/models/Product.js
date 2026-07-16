import mongoose from 'mongoose';
import { getIsLocal } from '../config/db.js';
import { localDb } from '../config/localDb.js';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  ingredients: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  stock: { type: Number, default: 10 },
  weightOptions: { type: [String], default: ["100g", "250g", "500g"] },
  popularity: { type: Number, default: 0 }
}, { timestamps: true });

const MongooseProduct = mongoose.models.Product || mongoose.model('Product', productSchema);

export const Product = {
  find: async (filter = {}) => {
    if (getIsLocal()) {
      return localDb.products.find(filter);
    } else {
      return MongooseProduct.find(filter);
    }
  },
  findOne: async (filter = {}) => {
    return getIsLocal() ? localDb.products.findOne(filter) : MongooseProduct.findOne(filter);
  },
  findById: async (id) => {
    return getIsLocal() ? localDb.products.findById(id) : MongooseProduct.findById(id);
  },
  create: async (data) => {
    return getIsLocal() ? localDb.products.create(data) : MongooseProduct.create(data);
  },
  findByIdAndUpdate: async (id, update) => {
    return getIsLocal() ? localDb.products.findByIdAndUpdate(id, update) : MongooseProduct.findByIdAndUpdate(id, update, { new: true });
  },
  findByIdAndDelete: async (id) => {
    return getIsLocal() ? localDb.products.findByIdAndDelete(id) : MongooseProduct.findByIdAndDelete(id);
  }
};
