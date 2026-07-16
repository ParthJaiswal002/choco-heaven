import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import Rating from '../components/Rating.jsx';
import { ProductDetailsSkeleton } from '../components/LoadingSkeleton.jsx';
import { Heart, Plus, Minus, ArrowLeft, Star } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const { API_URL, token } = useAuth();
  const { addToCart, toggleWishlist, isProductInWishlist, addToast } = useApp();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedWeight, setSelectedWeight] = useState('');
  
  // Review submission state
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch product, reviews, and similar products
  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`);
        if (!res.ok) throw new Error('Product not found');
        const data = await res.json();
        
        // Split data reviews if present in API
        setProduct(data);
        setReviews(data.reviews || []);
        setSelectedWeight(data.weightOptions ? data.weightOptions[0] : '');

        // Fetch similar products in same category
        const similarRes = await fetch(`${API_URL}/api/products?category=${encodeURIComponent(data.category)}`);
        const similarData = await similarRes.json();
        setSimilarProducts(similarData.filter(p => p._id !== id).slice(0, 4));
      } catch (err) {
        console.error('Error loading product details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [API_URL, id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) {
      addToast('Please fill out all review fields.', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      // Review endpoint. Since anyone can submit reviews in this mock version, we handle authorization
      // if token is present, but if not we can submit as guest. Let's look at backend implementation:
      // it uses "protect" middleware. If user isn't logged in, they can't submit reviews. Let's make sure of this.
      if (!token) {
        addToast('Please login to submit a review.', 'error');
        setSubmittingReview(false);
        return;
      }

      const response = await fetch(`${API_URL}/api/products/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: Number(reviewRating),
          comment: reviewComment
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit review');
      }

      addToast('Review submitted successfully!', 'success');
      // Reload reviews
      setReviews((prev) => [...prev, data.review || { name: reviewName, rating: reviewRating, comment: reviewComment, createdAt: new Date() }]);
      
      // Reset form
      setReviewComment('');
      
      // Update rating numbers on UI locally
      const updatedNumReviews = reviews.length + 1;
      const updatedRating = Math.round(((product.rating * reviews.length + Number(reviewRating)) / updatedNumReviews) * 10) / 10;
      setProduct(prev => ({ ...prev, numReviews: updatedNumReviews, rating: updatedRating }));

    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container section-padding">
        <ProductDetailsSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section-padding" style={{ textAlign: 'center' }}>
        <h2>Product not found.</h2>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: '20px' }}>Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="container section-padding animate-fade-in">
      
      {/* Back Button */}
      <Link to="/shop" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontWeight: 600,
        fontSize: '0.9rem',
        marginBottom: '30px',
        color: 'var(--text-secondary)'
      }}>
        <ArrowLeft size={16} />
        Back to boutique
      </Link>

      {/* Main product display */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '50px',
        marginBottom: '60px'
      }}>
        {/* Left Column: Product Image */}
        <div style={{ position: 'relative' }}>
          <div className="premium-card" style={{ padding: '0', overflow: 'hidden', borderRadius: '20px' }}>
            <img 
              src={product.image} 
              alt={product.name} 
              style={{ width: '100%', maxHeight: '500px', objectFit: 'cover' }}
            />
          </div>
          <button 
            onClick={() => toggleWishlist(product)} 
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'var(--bg-primary)',
              border: '1px solid var(--card-border)',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--card-shadow)',
              color: isProductInWishlist(product._id) ? 'red' : 'var(--text-primary)',
              cursor: 'pointer'
            }}
          >
            <Heart size={22} fill={isProductInWishlist(product._id) ? 'red' : 'none'} />
          </button>
        </div>

        {/* Right Column: Parameters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <span className="badge" style={{ alignSelf: 'flex-start' }}>{product.category}</span>
          
          <h1 style={{ fontSize: '2.4rem' }}>{product.name}</h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Rating value={product.rating} text={`(${product.numReviews} customer reviews)`} />
          </div>

          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent-gold-bright)' }}>
            ${product.price.toFixed(2)}
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            {product.description}
          </p>

          <div style={{ borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)', padding: '20px 0' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '8px' }}>INGREDIENTS:</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{product.ingredients}</p>
          </div>

          {/* Weight Selection */}
          {product.weightOptions && product.weightOptions.length > 0 && (
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Select Size / Weight:</h4>
              <div style={{ display: 'flex', gap: '10px' }}>
                {product.weightOptions.map((weight, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedWeight(weight)}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: `1px solid ${selectedWeight === weight ? 'var(--btn-primary-bg)' : 'var(--card-border)'}`,
                      background: selectedWeight === weight ? 'var(--btn-primary-bg)' : 'var(--bg-primary)',
                      color: selectedWeight === weight ? 'var(--btn-primary-text)' : 'var(--text-primary)',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    {weight}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', marginTop: '10px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid var(--card-border)',
              borderRadius: '50px',
              padding: '6px'
            }}>
              <button 
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Minus size={14} />
              </button>
              <span style={{ width: '40px', textAlign: 'center', fontWeight: 'bold' }}>{quantity}</span>
              <button 
                onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Plus size={14} />
              </button>
            </div>

            <button 
              onClick={() => addToCart(product, quantity, selectedWeight)}
              className="btn btn-gold" 
              style={{ flexGrow: 1, textTransform: 'uppercase' }}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Basket'}
            </button>
          </div>
          
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Status: <span style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--error)', fontWeight: 600 }}>
              {product.stock > 0 ? `${product.stock} items in stock` : 'Sold Out'}
            </span>
          </div>

        </div>
      </div>

      {/* Review Section */}
      <div className="premium-card" style={{ padding: '40px', marginBottom: '60px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '30px' }}>Customer Reviews</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
          
          {/* Reviews List */}
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Recent Reviews</h3>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reviews yet. Be the first to review this artisanal chocolate!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {reviews.map((rev, idx) => (
                  <div key={idx} style={{
                    paddingBottom: '20px',
                    borderBottom: idx < reviews.length - 1 ? '1px solid var(--card-border)' : 'none'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{rev.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <Rating value={rev.rating} />
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Review Form */}
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Submit a Review</h3>
            {token ? (
              <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Your Name</label>
                  <input 
                    type="text" 
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="form-input" 
                    placeholder="Enter your name"
                    required
                  />
                </div>
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Rating</label>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <button
                        type="button"
                        key={starValue}
                        onClick={() => setReviewRating(starValue)}
                        style={{ cursor: 'pointer' }}
                      >
                        <Star 
                          size={24} 
                          fill={starValue <= reviewRating ? 'var(--accent-gold-bright)' : 'none'} 
                          color={starValue <= reviewRating ? 'var(--accent-gold-bright)' : 'var(--text-muted)'} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Review Comment</label>
                  <textarea 
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="form-input" 
                    rows="4"
                    placeholder="Describe your tasting experience..."
                    required
                    style={{ resize: 'none' }}
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary animate-fade-in"
                  disabled={submittingReview}
                  style={{ alignSelf: 'flex-start', padding: '10px 24px' }}
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--card-border)', textAlign: 'center' }}>
                <p style={{ fontSize: '0.9rem', marginBottom: '14px' }}>You must be signed in to submit a review.</p>
                <Link to="/admin/login" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.8rem' }}>Sign In</Link>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', textAlign: 'center', marginBottom: '40px' }}>
            Similar Chocolate Creations
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '30px' }}>
            {similarProducts.map((simProd) => (
              <div key={simProd._id} className="premium-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Link to={`/products/${simProd._id}`} onClick={() => window.scrollTo(0, 0)}>
                  <div style={{ overflow: 'hidden', borderRadius: '12px', marginBottom: '12px' }}>
                    <img src={simProd.image} alt={simProd.name} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '6px', color: 'var(--text-primary)' }}>{simProd.name}</h3>
                </Link>
                <div style={{ marginBottom: '8px' }}>
                  <Rating value={simProd.rating} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontWeight: 'bold', color: 'var(--accent-gold-bright)' }}>${simProd.price.toFixed(2)}</span>
                  <Link to={`/products/${simProd._id}`} onClick={() => window.scrollTo(0, 0)} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>View</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetails;
