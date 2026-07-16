import mongoose from 'mongoose';
import { getIsLocal } from '../config/db.js';
import { localDb } from '../config/localDb.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
}, { timestamps: true });

const MongooseUser = mongoose.models.User || mongoose.model('User', userSchema);

export const User = {
  find: async (filter = {}) => {
    return getIsLocal() ? localDb.users.find(filter) : MongooseUser.find(filter);
  },
  findOne: async (filter = {}) => {
    return getIsLocal() ? localDb.users.findOne(filter) : MongooseUser.findOne(filter);
  },
  findById: async (id) => {
    return getIsLocal() ? localDb.users.findById(id) : MongooseUser.findById(id);
  },
  create: async (data) => {
    return getIsLocal() ? localDb.users.create(data) : MongooseUser.create(data);
  },
  findByIdAndUpdate: async (id, update) => {
    return getIsLocal() ? localDb.users.findByIdAndUpdate(id, update) : MongooseUser.findByIdAndUpdate(id, update, { new: true });
  },
  findByIdAndDelete: async (id) => {
    return getIsLocal() ? localDb.users.findByIdAndDelete(id) : MongooseUser.findByIdAndDelete(id);
  }
};
