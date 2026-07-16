import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Trash2, ShoppingBag, Plus, Minus, ArrowLeft, Ticket, X } from 'lucide-react';

const Cart = () => {
  const {
    cartItems,
    updateCartQty,
    removeFromCart,
    couponCode,
    discountPercent,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscountAmount,
    getDeliveryCharge,
    getTotal,
  } = useApp();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyCoupon(couponInput.trim());
      setCouponInput('');
    }
  };

  const handleCheckoutClick = () => {
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="container section-padding animate-fade-in" style={{
        textAlign: 'center',
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '20px'
      }}>
        <div style={{ color: 'var(--text-muted)' }}><ShoppingBag size={64} /></div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem' }}>Your Chocolate Basket is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
          Explore our boutique shop and fill your basket with our premium handmade homemade chocolates!
        </p>
        <Link to="/shop" className="btn btn-gold" style={{ marginTop: '10px' }}>Go Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container section-padding animate-fade-in" style={{ minHeight: '80vh' }}>
      
      {/* Title */}
      <h1 className="section-title" style={{ textAlign: 'left', marginBottom: '40px' }}>Your Shopping Basket</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '3fr 2fr',
        gap: '40px',
        alignItems: 'start'
      }} className="cart-grid">
        
        {/* Left Column: Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {cartItems.map((item, idx) => (
            <div 
              key={idx} 
              className="premium-card" 
              style={{
                display: 'flex',
                gap: '20px',
                alignItems: 'center',
                padding: '20px'
              }}
            >
              {/* Product Thumbnail */}
              <img 
                src={item.image} 
                alt={item.name} 
                style={{
                  width: '90px',
                  height: '90px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
              />

              {/* Product info */}
              <div style={{ flexGrow: 1 }}>
                <Link to={`/products/${item.product}`}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '4px', color: 'var(--text-primary)' }}>{item.name}</h3>
                </Link>
                <span className="badge" style={{ fontSize: '0.65rem', padding: '3px 8px' }}>{item.weight}</span>
                <div style={{ fontWeight: 'bold', color: 'var(--accent-gold-bright)', marginTop: '8px' }}>
                  ${item.price.toFixed(2)}
                </div>
              </div>

              {/* Quantity Changer */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid var(--card-border)',
                borderRadius: '50px',
                padding: '4px'
              }}>
                <button 
                  onClick={() => updateCartQty(item.product, item.qty - 1, item.weight)}
                  style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Minus size={12} />
                </button>
                <span style={{ width: '30px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 'bold' }}>{item.qty}</span>
                <button 
                  onClick={() => updateCartQty(item.product, item.qty + 1, item.weight)}
                  style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Plus size={12} />
                </button>
              </div>

              {/* Price subtotal */}
              <div style={{ fontWeight: 700, minWidth: '80px', textAlign: 'right' }}>
                ${(item.price * item.qty).toFixed(2)}
              </div>

              {/* Remove button */}
              <button 
                onClick={() => removeFromCart(item.product, item.weight)}
                style={{ color: 'var(--error)', padding: '8px', cursor: 'pointer' }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}

          {/* Back Link */}
          <Link to="/shop" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600,
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            marginTop: '10px'
          }}>
            <ArrowLeft size={16} />
            Continue shopping
          </Link>
        </div>

        {/* Right Column: Order Summary */}
        <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '14px' }}>
            Basket Summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span style={{ fontWeight: 600 }}>${getSubtotal().toFixed(2)}</span>
            </div>

            {discountPercent > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                <span>Discount ({discountPercent}%)</span>
                <span>-${getDiscountAmount().toFixed(2)}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Delivery Charge</span>
              <span>
                {getDeliveryCharge() === 0 ? (
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
                ) : (
                  `$${getDeliveryCharge().toFixed(2)}`
                )}
              </span>
            </div>
            
            {getDeliveryCharge() > 0 && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-8px' }}>
                Add ${(50 - getSubtotal()).toFixed(2)} more for FREE delivery.
              </div>
            )}

            <div style={{
              borderTop: '1px solid var(--card-border)',
              paddingTop: '14px',
              marginTop: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.25rem',
              fontWeight: 700
            }}>
              <span>Total Price</span>
              <span style={{ color: 'var(--accent-gold-bright)' }}>${getTotal().toFixed(2)}</span>
            </div>
          </div>

          {/* Coupon Entry Form */}
          <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '20px', marginTop: '10px' }}>
            {couponCode ? (
              <div style={{
                background: 'rgba(78, 138, 93, 0.1)',
                border: '1px solid var(--success)',
                borderRadius: '8px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>
                  <Ticket size={16} />
                  <span>Coupon: {couponCode}</span>
                </div>
                <button onClick={removeCoupon} style={{ color: 'var(--success)', cursor: 'pointer' }}><X size={16} /></button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="Coupon code (e.g. CHOCO10)" 
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="form-input"
                  style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>Apply</button>
              </form>
            )}
          </div>

          {/* Checkout Button */}
          <button 
            onClick={handleCheckoutClick}
            className="btn btn-gold" 
            style={{ width: '100%', textTransform: 'uppercase', marginTop: '10px' }}
          >
            Proceed to Checkout
          </button>
        </div>

      </div>

      <style>{`
        @media (max-width: 900px) {
          .cart-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;
