import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { CreditCard, Truck, Landmark, ArrowLeft, Loader2 } from 'lucide-react';

const Checkout = () => {
  const { cartItems, getSubtotal, getDiscountAmount, getDeliveryCharge, getTotal, clearCart, addToast } = useApp();
  const { user, token, API_URL } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState(user ? user.name : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Card');

  // Sub-payment states
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [upiId, setUpiId] = useState('');

  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Check presence
    if (!name || !email || !phone || !address || !city || !postalCode) {
      addToast('Please fill out all address fields.', 'error');
      return;
    }

    // Check email pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }

    // Check phone pattern (basic)
    if (phone.length < 10) {
      addToast('Please enter a valid 10-digit phone number.', 'error');
      return;
    }

    // Check payment sub-fields
    if (paymentMethod === 'Card') {
      if (!cardNumber || !cardExpiry || !cardCvc) {
        addToast('Please fill out your Credit Card details.', 'error');
        return;
      }
      if (cardNumber.length < 16) {
        addToast('Please enter a valid 16-digit card number.', 'error');
        return;
      }
    } else if (paymentMethod === 'UPI') {
      if (!upiId || !upiId.includes('@')) {
        addToast('Please enter a valid UPI ID (e.g. name@upi).', 'error');
        return;
      }
    }

    setLoading(true);

    try {
      const orderPayload = {
        user: user ? user._id : null,
        orderItems: cartItems,
        shippingAddress: {
          address,
          city,
          postalCode,
          phone,
        },
        paymentMethod,
        itemsPrice: getSubtotal(),
        shippingPrice: getDeliveryCharge(),
        totalPrice: getTotal(),
      };

      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to place order.');
      }

      addToast('Order placed successfully! 🍫', 'success');
      clearCart();
      navigate(`/order-success/${data._id}`);
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container section-padding" style={{ textAlign: 'center' }}>
        <h2>No items in checkout.</h2>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: '20px' }}>Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="container section-padding animate-fade-in" style={{ minHeight: '85vh' }}>
      
      {/* Back Link */}
      <Link to="/cart" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontWeight: 600,
        fontSize: '0.9rem',
        marginBottom: '30px',
        color: 'var(--text-secondary)'
      }}>
        <ArrowLeft size={16} />
        Back to basket
      </Link>

      <h1 className="section-title" style={{ textAlign: 'left', marginBottom: '40px' }}>Complete Checkout</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '3fr 2fr',
        gap: '40px',
        alignItems: 'start'
      }} className="checkout-grid">
        
        {/* Left Column: Form & Payment */}
        <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Shipping Address */}
          <div className="premium-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              Shipping Details
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="johndoe@example.com"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }} className="form-row">
              <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }} className="address-span">
                <label className="form-label">Delivery Address</label>
                <input 
                  type="text" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="form-input"
                  placeholder="Apartment, Street Address"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginTop: '20px' }} className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">City</label>
                <input 
                  type="text" 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="form-input"
                  placeholder="New York"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Postal Code</label>
                <input 
                  type="text" 
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="form-input"
                  placeholder="10001"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone Number</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-input"
                  placeholder="5551234567"
                  required
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="premium-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              Payment Information
            </h3>

            {/* Chips */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '15px', marginBottom: '24px' }}>
              <button
                type="button"
                onClick={() => setPaymentMethod('Card')}
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: `1px solid ${paymentMethod === 'Card' ? 'var(--btn-primary-bg)' : 'var(--card-border)'}`,
                  background: paymentMethod === 'Card' ? 'var(--bg-tertiary)' : 'var(--bg-primary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'var(--transition-fast)'
                }}
              >
                <CreditCard size={20} color="var(--accent-gold)" />
                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Credit/Debit Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: `1px solid ${paymentMethod === 'UPI' ? 'var(--btn-primary-bg)' : 'var(--card-border)'}`,
                  background: paymentMethod === 'UPI' ? 'var(--bg-tertiary)' : 'var(--bg-primary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'var(--transition-fast)'
                }}
              >
                <Landmark size={20} color="var(--accent-gold)" />
                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>UPI / Netbanking</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Cash on Delivery')}
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: `1px solid ${paymentMethod === 'Cash on Delivery' ? 'var(--btn-primary-bg)' : 'var(--card-border)'}`,
                  background: paymentMethod === 'Cash on Delivery' ? 'var(--bg-tertiary)' : 'var(--bg-primary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'var(--transition-fast)'
                }}
              >
                <Truck size={20} color="var(--accent-gold)" />
                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Cash On Delivery</span>
              </button>
            </div>

            {/* Payment Fields Conditional rendering */}
            {paymentMethod === 'Card' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} className="animate-fade-in">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Card Number</label>
                  <input 
                    type="text" 
                    placeholder="4111 2222 3333 4444" 
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                    className="form-input"
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Expiry Date</label>
                    <input 
                      type="text" 
                      placeholder="MM/YY" 
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value.slice(0, 5))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Security Code (CVC)</label>
                    <input 
                      type="password" 
                      placeholder="123" 
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      className="form-input"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'UPI' && (
              <div className="form-group animate-fade-in" style={{ marginBottom: 0 }}>
                <label className="form-label">UPI ID</label>
                <input 
                  type="text" 
                  placeholder="yourname@upi" 
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            )}

            {paymentMethod === 'Cash on Delivery' && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }} className="animate-fade-in">
                No advanced payment needed. You will pay cash to our delivery executive when the chocolates arrive at your doorstep in thermal-sealed condition.
              </p>
            )}

          </div>

          <button 
            type="submit" 
            className="btn btn-gold" 
            style={{ width: '100%', textTransform: 'uppercase', padding: '16px' }}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 className="animate-spin" size={18} />
                Processing Order...
              </span>
            ) : (
              'Place Chocolate Order'
            )}
          </button>

        </form>

        {/* Right Column: Summaries */}
        <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '12px' }}>
            Order Summary
          </h2>

          {/* Cart Listing */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '250px', overflowY: 'auto' }}>
            {cartItems.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <img src={item.image} alt={item.name} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px' }} />
                <div style={{ flexGrow: 1 }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{item.name}</h4>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.weight} x {item.qty}</span>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                  ${(item.price * item.qty).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Price details */}
          <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between' }}>
              <span>Items Subtotal</span>
              <span>${getSubtotal().toFixed(2)}</span>
            </div>

            {getDiscountAmount() > 0 && (
              <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', color: 'var(--success)' }}>
                <span>Coupon Discount</span>
                <span>-${getDiscountAmount().toFixed(2)}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between' }}>
              <span>Delivery Charge</span>
              <span>{getDeliveryCharge() === 0 ? 'FREE' : `$${getDeliveryCharge().toFixed(2)}`}</span>
            </div>

            <div style={{
              borderTop: '1px solid var(--card-border)',
              paddingTop: '14px',
              marginTop: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.2rem',
              fontWeight: 700
            }}>
              <span>Total Bill</span>
              <span style={{ color: 'var(--accent-gold-bright)' }}>${getTotal().toFixed(2)}</span>
            </div>
          </div>

        </div>

      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @media (max-width: 900px) {
          .checkout-grid {
            grid-template-columns: 1fr !important;
          }
          .address-span {
            grid-column: span 1 !important;
          }
          .form-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Checkout;
