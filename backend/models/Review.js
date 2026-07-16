import mongoose from 'mongoose';
import { getIsLocal } from '../config/db.js';
import { localDb } from '../config/localDb.js';

const reviewSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  user: { type: String, required: true },
}, { timestamps: true });

const MongooseReview = mongoose.models.Review || mongoose.model('Review', reviewSchema);

export const Review = {
  find: async (filter = {}) => {
    return getIsLocal() ? localDb.reviews.find(filter) : MongooseReview.find(filter);
  },
  create: async (data) => {
    return getIsLocal() ? localDb.reviews.create(data) : MongooseReview.create(data);
  }
};
