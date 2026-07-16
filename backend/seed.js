import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Product } from './models/Product.js';
import { Review } from './models/Review.js';
import { Order } from './models/Order.js';

const seedData = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    // For local database fallback, we can empty the JSON collections
    // Our User, Product, Review wrapper methods support writing directly.
    // If Mongoose is active, we empty the collections via Mongoose methods,
    // but to be collection-agnostic, we can write a custom clear helper.
    // However, since localDb exports LocalCollection instances which have write(), we can use them if local,
    // otherwise we use Mongoose. Let's make sure our seed clears them properly.
    // To do this simply, we will just delete the JSON files or re-write empty arrays to the localDb files.
    // Since our models are simple, we can delete entries.
    // Let's implement a clear data approach:
    // If it's local db, we can import localDb directly and write []
    // Let's check if it's local.
    // For Mongoose, we deleteMany.
    // Let's write code that does both.
    
    // We can check if isLocal by importing localDb.
    const { getIsLocal } = await import('./config/db.js');
    const isLocal = getIsLocal();

    if (isLocal) {
      const { localDb } = await import('./config/localDb.js');
      localDb.users.write([]);
      localDb.products.write([]);
      localDb.orders.write([]);
      localDb.reviews.write([]);
      console.log('Cleared local DB files.');
    } else {
      const mongoose = (await import('mongoose')).default;
      await mongoose.connection.db.dropDatabase();
      console.log('Dropped MongoDB database.');
    }

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    // Create users
    console.log('Creating seed users...');
    const adminUser = await User.create({
      name: 'Choco Admin',
      email: 'admin@chocoheaven.com',
      password: adminPassword,
      isAdmin: true,
    });

    const regularUser = await User.create({
      name: 'Chocolate Lover',
      email: 'user@chocoheaven.com',
      password: userPassword,
      isAdmin: false,
    });

    console.log('Seed users created successfully.');

    // Define 12 premium homemade chocolates
    const sampleProducts = [
      {
        name: 'Dark Truffle Sensations',
        price: 18.99,
        description: 'Rich 70% dark Belgian chocolate truffles dusted with premium organic cocoa powder. Melt-in-your-mouth perfection handcrafted for true connoisseurs.',
        ingredients: 'Cocoa mass, organic sugar, heavy cream, butter, cocoa powder, natural vanilla flavor.',
        category: 'Truffles',
        image: '/images/dark_truffles.png',
        rating: 4.8,
        numReviews: 24,
        stock: 15,
        weightOptions: ['150g (12 pcs)', '300g (24 pcs)'],
        popularity: 95
      },
      {
        name: 'Gold Flaked Salted Caramel',
        price: 22.50,
        description: 'Smooth, creamy milk chocolate domes filled with luscious flowing sea-salted caramel and topped with genuine 24k edible gold leaf flakes.',
        ingredients: 'Milk chocolate, cream, butter, sugar, sea salt, glucose syrup, edible gold leaf.',
        category: 'Milk Chocolate',
        image: '/images/salted_caramel.png',
        rating: 4.9,
        numReviews: 32,
        stock: 12,
        weightOptions: ['150g (8 pcs)', '300g (16 pcs)'],
        popularity: 120
      },
      {
        name: 'Pistachio Matcha Delight',
        price: 24.00,
        description: 'Luxurious white chocolate bar swirled with authentic Japanese Uji matcha green tea and loaded with roasted whole pistachios.',
        ingredients: 'White chocolate (cocoa butter, milk powder, sugar), Japanese matcha powder, roasted pistachios, sea salt.',
        category: 'Seasonal Specials',
        image: '/images/matcha_pistachio.png',
        rating: 4.7,
        numReviews: 18,
        stock: 8,
        weightOptions: ['100g bar', '200g (2 bars)'],
        popularity: 80
      },
      {
        name: 'Raspberry Rose Infusion Box',
        price: 28.00,
        description: 'An elegant selection of artisanal white chocolates filled with organic raspberry puree and a delicate whisper of organic Bulgarian rosewater.',
        ingredients: 'White chocolate, organic raspberry puree, pectin, organic rosewater, organic sugar, lemon juice.',
        category: 'Gift Boxes',
        image: '/images/chocolate_box.png',
        rating: 4.6,
        numReviews: 15,
        stock: 10,
        weightOptions: ['250g (16 pcs)'],
        popularity: 75
      },
      {
        name: 'Espresso Intense Bar',
        price: 12.99,
        description: 'Bold 80% dark chocolate bar infused with ground single-origin Arabica espresso beans. A deep, robust combination for dark chocolate purists.',
        ingredients: 'Cocoa mass, sugar, Arabica coffee beans, cocoa butter, soy lecithin (emulsifier).',
        category: 'Dark Chocolate',
        image: '/images/dark_truffles.png',
        rating: 4.9,
        numReviews: 29,
        stock: 25,
        weightOptions: ['100g bar'],
        popularity: 110
      },
      {
        name: 'Almond Butter Cups',
        price: 15.50,
        description: 'Handcrafted silky dark chocolate cups filled with smooth, stone-ground toasted almond butter and finished with a pinch of fleur de sel.',
        ingredients: 'Dark chocolate, roasted almonds, powdered sugar, coconut oil, sea salt.',
        category: 'Dark Chocolate',
        image: '/images/salted_caramel.png',
        rating: 4.8,
        numReviews: 21,
        stock: 20,
        weightOptions: ['200g (8 cups)'],
        popularity: 85
      },
      {
        name: 'Chili Lime Spark Bar',
        price: 13.50,
        description: 'Intriguing 72% dark chocolate bar featuring a kick of cayenne pepper and a tangy spark of cold-pressed lime zest. An adventure in every bite.',
        ingredients: 'Cocoa mass, cane sugar, cocoa butter, lime zest oil, cayenne pepper powder, salt.',
        category: 'Dark Chocolate',
        image: '/images/matcha_pistachio.png',
        rating: 4.5,
        numReviews: 11,
        stock: 14,
        weightOptions: ['100g bar'],
        popularity: 65
      },
      {
        name: 'Classic Swiss Milk Silk',
        price: 11.50,
        description: 'Our signature melt-in-your-mouth milk chocolate bar made with genuine Swiss milk powder and a hint of caramelized honey.',
        ingredients: 'Cane sugar, cocoa butter, whole milk powder, cocoa mass, caramelized honey, natural vanilla.',
        category: 'Milk Chocolate',
        image: '/images/chocolate_box.png',
        rating: 4.7,
        numReviews: 40,
        stock: 30,
        weightOptions: ['100g bar'],
        popularity: 130
      },
      {
        name: 'Coconut Dream Truffles',
        price: 19.50,
        description: 'Tender coconut flakes folded into a rich white chocolate ganache, hand-rolled in toasted shredded coconut flakes.',
        ingredients: 'White chocolate, shredded coconut, heavy cream, coconut milk extract, sugar, white rum (flavoring).',
        category: 'Truffles',
        image: '/images/dark_truffles.png',
        rating: 4.8,
        numReviews: 19,
        stock: 16,
        weightOptions: ['150g (12 pcs)', '300g (24 pcs)'],
        popularity: 70
      },
      {
        name: 'Orange Blossom & Almond Bar',
        price: 14.00,
        description: 'Velvety dark chocolate bar studded with candied Mediterranean orange peels and slivers of slow-roasted California almonds.',
        ingredients: 'Cocoa mass, sugar, candied orange peel, roasted almonds, orange blossom oil, cocoa butter.',
        category: 'Dark Chocolate',
        image: '/images/chocolate_box.png',
        rating: 4.6,
        numReviews: 14,
        stock: 22,
        weightOptions: ['100g bar'],
        popularity: 60
      },
      {
        name: 'Ruby Berry Medley Bar',
        price: 16.90,
        description: 'A naturally pink Ruby chocolate bar with a fruity berry flavor profile, topped with freeze-dried organic strawberries and blueberries.',
        ingredients: 'Ruby chocolate (sugar, cocoa butter, skimmed milk powder, whole milk powder, cocoa mass, citric acid), freeze-dried strawberries, freeze-dried blueberries.',
        category: 'Seasonal Specials',
        image: '/images/matcha_pistachio.png',
        rating: 4.9,
        numReviews: 27,
        stock: 9,
        weightOptions: ['100g bar'],
        popularity: 90
      },
      {
        name: 'Hazelnut Praline Hearts',
        price: 25.00,
        description: 'Exquisite milk chocolate hearts filled with a rich, roasted hazelnut praline paste and caramelized wafer crunch particles.',
        ingredients: 'Milk chocolate, roasted hazelnuts, sugar, butter, wheat flour (in wafer), soy lecithin, vanilla.',
        category: 'Milk Chocolate',
        image: '/images/salted_caramel.png',
        rating: 4.9,
        numReviews: 38,
        stock: 18,
        weightOptions: ['200g (12 hearts)', '400g (24 hearts)'],
        popularity: 115
      }
    ];

    console.log('Seeding products...');
    for (const prod of sampleProducts) {
      const createdProduct = await Product.create(prod);

      // Create a few sample reviews for each product to make it look lively!
      await Review.create({
        productId: createdProduct._id,
        name: 'Sarah Jenkins',
        rating: Math.floor(prod.rating),
        comment: `This is absolutely the best ${prod.name} I have ever tasted. The ingredients feel so fresh and high-quality!`,
        user: regularUser._id
      });
      await Review.create({
        productId: createdProduct._id,
        name: 'Marcus Brody',
        rating: 5,
        comment: 'Super fast shipping and exquisite packaging. The chocolate tastes premium and is perfect for gifting.',
        user: regularUser._id
      });
    }

    console.log('Database Seeding Completed Successfully! 🎉');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding database:', error);
    process.exit(1);
  }
};

seedData();
