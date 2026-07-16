import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR = path.join(__dirname, '..', 'data', 'local_db');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

class LocalCollection {
  constructor(name) {
    this.filePath = path.join(DB_DIR, `${name}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  read() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      return [];
    }
  }

  write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  async find(filter = {}) {
    let items = this.read();
    return items.filter(item => {
      for (let key in filter) {
        // Handle nested filters if necessary, or basic matching
        if (filter[key] !== undefined && item[key] !== filter[key]) return false;
      }
      return true;
    });
  }

  async findOne(filter = {}) {
    let items = this.read();
    return items.find(item => {
      for (let key in filter) {
        if (filter[key] !== undefined && item[key] !== filter[key]) return false;
      }
      return true;
    }) || null;
  }

  async findById(id) {
    let items = this.read();
    return items.find(item => item._id === id) || null;
  }

  async create(data) {
    let items = this.read();
    const newItem = {
      _id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    items.push(newItem);
    this.write(items);
    return newItem;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    let items = this.read();
    let index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    // Support mongoose style $push or atomic modifications if needed, or simple merge
    let updated = { ...items[index], ...update, updatedAt: new Date().toISOString() };
    
    // Support update operators like $push, etc.
    if (update.$push) {
      for (let key in update.$push) {
        if (!updated[key]) updated[key] = [];
        updated[key].push(update.$push[key]);
      }
      delete updated.$push;
    }
    
    items[index] = updated;
    this.write(items);
    return updated;
  }

  async findByIdAndDelete(id) {
    let items = this.read();
    let index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    let deleted = items[index];
    items.splice(index, 1);
    this.write(items);
    return deleted;
  }
}

export const localDb = {
  users: new LocalCollection('users'),
  products: new LocalCollection('products'),
  orders: new LocalCollection('orders'),
  reviews: new LocalCollection('reviews'),
};
