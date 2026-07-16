import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import Rating from '../components/Rating.jsx';
import { ProductCardSkeleton } from '../components/LoadingSkeleton.jsx';
import { Award, Leaf, Zap, Heart, Sparkles, Quote, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';

const Home = () => {
  const { addToCart, toggleWishlist, isProductInWishlist } = useApp();
  const { API_URL } = useAuth();
  const navigate = useNavigate();

  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Testimonials database
  const testimonials = [
    {
      quote: "The Gold Flaked Salted Caramel domes are pure heaven. The caramel is incredibly smooth and the chocolate is world-class.",
      author: "Eleanor Vance",
      role: "Chocolate Enthusiast",
      stars: 5
    },
    {
      quote: "I bought the Raspberry Rose gift box for my wife, and she was speechless. You can taste the handcraftsmanship in every single piece.",
      author: "Julian Thorne",
      role: "Gourmet Connoisseur",
      stars: 5
    },
    {
      quote: "Matcha and white chocolate is a combination that is easy to mess up, but ChocoHeaven nailed it. Absolutely delicious and balanced.",
      author: "Kaito Sato",
      role: "Pastry Chef",
      stars: 5
    }
  ];

  // Fetch featured products
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        const data = await res.json();
        // Take top 4 sorted by popularity or rating
        const sorted = data.sort((a, b) => b.popularity - a.popularity).slice(0, 4);
        setFeatured(sorted);
      } catch (err) {
        console.error('Error fetching featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, [API_URL]);

  const categories = [
    { name: 'Dark Chocolate', desc: 'Rich, intense, and antioxidant-packed bars', image: '/images/dark_truffles.png' },
    { name: 'Milk Chocolate', desc: 'Smooth, creamy, and velvety classics', image: '/images/salted_caramel.png' },
    { name: 'Truffles', desc: 'Heavenly ganache-filled melt-in-mouth domes', image: '/images/dark_truffles.png' },
    { name: 'Gift Boxes', desc: 'Exquisite assortments for your loved ones', image: '/images/chocolate_box.png' },
    { name: 'Seasonal Specials', desc: 'Artisanal unique limited-time flavors', image: '/images/matcha_pistachio.png' }
  ];

  return (
    <div className="animate-fade-in">
      
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        height: '85vh',
        background: 'linear-gradient(rgba(37, 18, 7, 0.65), rgba(21, 9, 3, 0.85)), url("/images/chocolate_box.png") no-repeat center center/cover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 24px'
      }}>
        <div style={{ maxWidth: '800px', zIndex: 10 }}>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.4rem',
            fontStyle: 'italic',
            color: 'var(--accent-gold)',
            display: 'block',
            marginBottom: '16px',
            letterSpacing: '1px'
          }}>
            Handcrafted with Passion & Artistry
          </span>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '3.8rem',
            color: '#faf6f0',
            lineHeight: 1.2,
            marginBottom: '24px'
          }}>
            Experience Chocolate <br/>
            <span style={{ color: 'var(--accent-gold)' }}>In Its Purest, Divine Form</span>
          </h1>
          <p style={{
            color: '#e5dac9',
            fontSize: '1.1rem',
            marginBottom: '40px',
            lineHeight: 1.7
          }}>
            Discover our collection of premium, small-batch homemade chocolates crafted with organic cocoa and exotic flavor infusions.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/shop" className="btn btn-gold">Explore Shop</Link>
            <Link to="/about" className="btn" style={{ border: '2px solid #faf6f0', color: '#faf6f0' }}>Our Story</Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-padding container">
        <h2 className="section-title">The Masterpieces</h2>
        <p className="section-subtitle">Our most popular and cherished creations</p>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px' }}>
            {[1, 2, 3, 4].map(n => <ProductCardSkeleton key={n} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px' }}>
            {featured.map(product => (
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
                      cursor: 'pointer'
                    }}
                  >
                    <Heart size={18} fill={isProductInWishlist(product._id) ? 'red' : 'none'} />
                  </button>
                </div>
                <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Link to={`/products/${product._id}`}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--text-primary)' }}>{product.name}</h3>
                  </Link>
                  <div style={{ marginBottom: '12px' }}>
                    <Rating value={product.rating} text={`(${product.numReviews})`} />
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {product.description}
                  </p>
                  <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-gold-bright)' }}>${product.price.toFixed(2)}</span>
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
      </section>

      {/* Categories */}
      <section style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)' }} className="section-padding">
        <div className="container">
          <h2 className="section-title">Chocolate Collections</h2>
          <p className="section-subtitle">Explore our luxurious handcrafted assortments</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            {categories.map((cat, idx) => (
              <div 
                key={idx} 
                onClick={() => navigate(`/shop?category=${cat.name}`)}
                className="premium-card" 
                style={{
                  textAlign: 'center',
                  cursor: 'pointer',
                  padding: '30px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <div style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  marginBottom: '20px',
                  border: '2px solid var(--accent-gold)'
                }}>
                  <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>{cat.name}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding container">
        <h2 className="section-title">The Art of ChocoHeaven</h2>
        <p className="section-subtitle">Why our chocolates feel like a dream</p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '30px',
          marginTop: '20px'
        }}>
          <div className="premium-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ color: 'var(--accent-gold)', marginBottom: '16px' }}><Leaf size={36} /></div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Fresh Ingredients</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>We source only pure organic cocoa beans, fresh grass-fed dairy cream, and natural real fruit infusions.</p>
          </div>
          
          <div className="premium-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ color: 'var(--accent-gold)', marginBottom: '16px' }}><Award size={36} /></div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Handmade Craft</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Every truffle and bar is temperately hand-poured, molded, and decorated by our master chocolatiers.</p>
          </div>

          <div className="premium-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ color: 'var(--accent-gold)', marginBottom: '16px' }}><Sparkles size={36} /></div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Premium Quality</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No artificial preservatives, palm oils, or hydrogenated fats. Pure luxury chocolate that honors cocoa.</p>
          </div>

          <div className="premium-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ color: 'var(--accent-gold)', marginBottom: '16px' }}><Zap size={36} /></div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Fast Delivery</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Shipped in thermal cooling packs with climate control to guarantee they arrive at your door in solid perfection.</p>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section style={{
        background: 'linear-gradient(rgba(37, 18, 7, 0.85), rgba(21, 9, 3, 0.95)), url("/images/dark_truffles.png") no-repeat center center/cover',
        color: '#faf6f0',
        padding: '100px 0',
        borderTop: '1px solid var(--card-border)'
      }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '800px', position: 'relative' }}>
          <Quote size={48} color="var(--accent-gold)" style={{ opacity: 0.3, marginBottom: '24px' }} />
          
          <div style={{ minHeight: '180px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <p style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.6rem',
              lineHeight: 1.6,
              fontStyle: 'italic',
              marginBottom: '24px',
              color: '#e5dac9'
            }}>
              "{testimonials[activeTestimonial].quote}"
            </p>
            <h4 style={{ color: '#faf6f0', fontSize: '1.2rem', marginBottom: '4px' }}>{testimonials[activeTestimonial].author}</h4>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-gold)' }}>{testimonials[activeTestimonial].role}</span>
          </div>

          {/* Testimonial Selectors */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '30px' }}>
            {testimonials.map((_, idx) => (
              <button 
                key={idx}
                onClick={() => setActiveTestimonial(idx)}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: activeTestimonial === idx ? 'var(--accent-gold)' : 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)'
                }}
              />
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
