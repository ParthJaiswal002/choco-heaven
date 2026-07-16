import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';

// Pages
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import AboutUs from './pages/AboutUs.jsx';
import Contact from './pages/Contact.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

// Scroll to Top and Dynamic SEO Manager
const ScrollToTopAndSEO = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Dynamic Page Titles for SEO
    let title = 'ChocoHeaven | Premium Handcrafted Homemade Chocolates';
    let metaDescription = 'Buy luxurious homemade chocolates crafted with organic cocoa and exotic natural flavors.';

    if (pathname === '/') {
      title = 'ChocoHeaven | Premium Handcrafted Homemade Chocolates';
      metaDescription = 'Taste the divine sweetness of organic, stone-ground, artisanal homemade chocolates.';
    } else if (pathname === '/shop') {
      title = 'Boutique Collection Shop | ChocoHeaven';
      metaDescription = 'Explore our collection of dark chocolates, milk chocolates, truffles, and gift boxes.';
    } else if (pathname.startsWith('/products/')) {
      title = 'Chocolate Selection Details | ChocoHeaven';
      metaDescription = 'Taste profile, ingredients list, and customer reviews of our handcrafted chocolates.';
    } else if (pathname === '/about') {
      title = 'Our Artisanal Story & Chocolatiers | ChocoHeaven';
      metaDescription = 'Discover how Clara Bennett and our team craft small-batch homemade chocolates.';
    } else if (pathname === '/contact') {
      title = 'Get In Touch | ChocoHeaven';
      metaDescription = 'Contact the ChocoHeaven team for general questions or custom gift hamper orders.';
    } else if (pathname === '/cart') {
      title = 'Your Chocolate Basket | ChocoHeaven';
      metaDescription = 'Review the sweet items in your shopping basket before checking out.';
    } else if (pathname === '/checkout') {
      title = 'Secure Billing Checkout | ChocoHeaven';
      metaDescription = 'Securely place your order using Credit Cards, UPI, or Cash on Delivery.';
    } else if (pathname.startsWith('/order-success/')) {
      title = 'Sweetness Confirmed! Order Success | ChocoHeaven';
      metaDescription = 'Your order is completed. Track the real-time status of your chocolate shipment.';
    } else if (pathname === '/admin/login') {
      title = 'Boutique Portal Authentication | ChocoHeaven';
      metaDescription = 'Staff login portal for inventory and order tracking operations.';
    } else if (pathname === '/admin') {
      title = 'Boutique Management Dashboard | ChocoHeaven';
      metaDescription = 'Monitor revenue metrics, product inventory lists, and customer orders.';
    }

    document.title = title;

    // Update Meta Description
    let metaDescEl = document.querySelector('meta[name="description"]');
    if (metaDescEl) {
      metaDescEl.setAttribute('content', metaDescription);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = metaDescription;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, [pathname]);

  return null;
};

const App = () => {
  return (
    <Router>
      <AppProvider>
        <AuthProvider>
          <ScrollToTopAndSEO />
          
          {/* Header Navigation */}
          <Navbar />
          
          {/* Toast Notification Container Overlay */}
          <Toast />
          
          {/* Routes Layout Router */}
          <main style={{ minHeight: '80vh' }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-success/:id" element={<OrderSuccess />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </main>

          {/* Site Footer */}
          <Footer />
        </AuthProvider>
      </AppProvider>
    </Router>
  );
};

export default App;
