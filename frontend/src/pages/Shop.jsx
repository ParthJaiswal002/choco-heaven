import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import Rating from '../components/Rating.jsx';
import { ProductCardSkeleton } from '../components/LoadingSkeleton.jsx';
import { Search, SlidersHorizontal, Heart, ShoppingCart } from 'lucide-react';

const Shop = () => {
  const { addToCart, toggleWishlist, isProductInWishlist, wishlist } = useApp();
  const { API_URL } = useAuth();
  const location = useLocation();

  // Parse URL Search Params
  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || 'All';
  const initialSearch = queryParams.get('search') || '';
  const isWishlistView = queryParams.get('wishlist') === 'true';

  // Component States
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('popularity');

  // Categories list
  const categoriesList = ['All', 'Dark Chocolate', 'Milk Chocolate', 'Truffles', 'Gift Boxes', 'Seasonal Specials'];

  // Listen to location query updates
  useEffect(() => {
    const qParams = new URLSearchParams(location.search);
    setCategory(qParams.get('category') || 'All');
    setSearch(qParams.get('search') || '');
  }, [location]);

  // Fetch shop products based on filters
  useEffect(() => {
    if (isWishlistView) {
      setProducts(wishlist);
      setLoading(false);
      return;
    }

    const fetchProducts = async () => {
      setLoading(true);
      try {
        let url = `${API_URL}/api/products?sortBy=${sortBy}`;
        if (category && category !== 'All') {
          url += `&category=${encodeURIComponent(category)}`;
        }
        if (search) {
          url += `&keyword=${encodeURIComponent(search)}`;
        }

        const res = await fetch(url);
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [API_URL, category, search, sortBy, isWishlistView, wishlist]);

  return (
    <div className="container section-padding animate-fade-in" style={{ minHeight: '80vh' }}>
      
      {/* Title */}
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 className="section-title">
          {isWishlistView ? 'Your Wishlist' : 'ChocoHeaven Boutique'}
        </h1>
        <p className="section-subtitle">
          {isWishlistView 
            ? 'Your handpicked favorites ready to order' 
            : 'Savor each unique handcrafted chocolate compilation'}
        </p>
      </div>

      {/* Control bar */}
      {!isWishlistView && (
        <div className="premium-card" style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '20px',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '40px',
          padding: '20px'
        }}>
          {/* Search Field */}
          <div style={{ position: 'relative', flexGrow: 1, minWidth: '250px' }}>
            <input 
              type="text" 
              placeholder="Search chocolates..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '44px' }}
            />
            <Search size={18} style={{
              position: 'absolute',
              top: '50%',
              left: '16px',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
          </div>

          {/* Sort Controller */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Sort By:</span>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="form-input"
              style={{ padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', width: '180px' }}
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      )}

      {/* Category Chips (Filter) */}
      {!isWishlistView && (
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          overflowX: 'auto', 
          paddingBottom: '20px', 
          marginBottom: '30px',
          scrollBehavior: 'smooth'
        }}>
          {categoriesList.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setCategory(cat)}
              style={{
                padding: '10px 24px',
                borderRadius: '50px',
                fontWeight: 600,
                fontSize: '0.85rem',
                whiteSpace: 'nowrap',
                transition: 'var(--transition-fast)',
                background: category === cat ? 'var(--btn-primary-bg)' : 'var(--bg-secondary)',
                color: category === cat ? 'var(--btn-primary-text)' : 'var(--text-primary)',
                border: `1px solid ${category === cat ? 'var(--btn-primary-bg)' : 'var(--card-border)'}`
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px' }}>
          {[1, 2, 3, 4, 5, 6].map(n => <ProductCardSkeleton key={n} />)}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }} className="premium-card">
          <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>
            No chocolates found matching your criteria. Let's try another selection!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px' }}>
          {products.map((product) => (
            <div key={product._id} className="premium-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '14px', marginBottom: '16px' }}>
                <Link to={`/products/${product._id}`}>
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    style={{
                      width: '100%',
                      height: '240px',
                      objectFit: 'cover',
                      transition: 'transform 0.6s ease',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                </Link>
                {/* Wishlist Button */}
                <button 
                  onClick={() => toggleWishlist(product)} 
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: 'rgba(253, 250, 246, 0.9)',
                    border: 'none',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    color: isProductInWishlist(product._id) ? 'red' : 'var(--text-primary)',
                    cursor: 'pointer',
                    zIndex: 2
                  }}
                >
                  <Heart size={18} fill={isProductInWishlist(product._id) ? 'red' : 'none'} />
                </button>
              </div>
              <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Link to={`/products/${product._id}`}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', color: 'var(--text-primary)' }}>{product.name}</h3>
                </Link>
                <div style={{ marginBottom: '12px' }}>
                  <Rating value={product.rating} text={`(${product.numReviews})`} />
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {product.description}
                </p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-gold-bright)' }}>${product.price.toFixed(2)}</span>
                  <button 
                    onClick={() => addToCart(product, 1, product.weightOptions[0])}
                    className="btn btn-primary" 
                    style={{ padding: '8px 16px', fontSize: '0.8rem', gap: '6px' }}
                    disabled={product.stock === 0}
                  >
                    <ShoppingCart size={14} />
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;
