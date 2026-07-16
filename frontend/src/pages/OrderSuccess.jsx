import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Check, Calendar, MapPin, Printer, ShoppingBag, Loader2 } from 'lucide-react';

const OrderSuccess = () => {
  const { id } = useParams();
  const { API_URL } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Poll order status every 10 seconds to show dynamic status updates!
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`${API_URL}/api/orders/${id}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        }
      } catch (err) {
        console.error('Error fetching order:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [API_URL, id]);

  const handlePrintInvoice = () => {
    if (!order) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>ChocoHeaven Invoice - #${order._id}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #2c1609; }
            .header { border-bottom: 2px solid #c5a880; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
            .logo { font-size: 24px; font-weight: bold; color: #3d2314; }
            .details { margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .section-title { font-weight: bold; color: #8d7060; text-transform: uppercase; font-size: 12px; margin-bottom: 8px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { text-align: left; border-bottom: 1px solid #ebdcb9; padding: 10px 0; color: #8d7060; }
            td { padding: 12px 0; border-bottom: 1px dashed #ebdcb9; }
            .totals { float: right; width: 300px; margin-top: 20px; }
            .total-row { display: flex; justify-content: space-between; padding: 6px 0; }
            .total-row.final { font-weight: bold; font-size: 18px; border-top: 1px solid #c5a880; padding-top: 10px; margin-top: 6px; }
            .footer { margin-top: 100px; text-align: center; font-size: 12px; color: #8d7060; border-top: 1px solid #ebdcb9; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">ChocoHeaven</div>
            <div>INVOICE #${order._id}</div>
          </div>
          <div class="details">
            <div>
              <div class="section-title">Billed To</div>
              <strong>Shipping Address:</strong><br/>
              ${order.shippingAddress.address}<br/>
              ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}<br/>
              Phone: ${order.shippingAddress.phone}
            </div>
            <div style="text-align: right;">
              <div class="section-title">Order Info</div>
              Date: ${new Date(order.createdAt).toLocaleDateString()}<br/>
              Payment Method: ${order.paymentMethod}<br/>
              Payment Status: ${order.isPaid ? 'PAID' : 'UNPAID'}
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Weight / Size</th>
                <th>Qty</th>
                <th style="text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${order.orderItems.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.weight}</td>
                  <td>${item.qty}</td>
                  <td style="text-align: right;">$${(item.price * item.qty).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>$${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Delivery:</span>
              <span>$${order.shippingPrice.toFixed(2)}</span>
            </div>
            <div class="total-row final">
              <span>Total:</span>
              <span>$${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>
          <div style="clear: both;"></div>
          <div class="footer">
            Thank you for purchasing our handcrafted homemade chocolates. Have a chocolatey day!
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="container section-padding animate-fade-in" style={{
        minHeight: '70vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <Loader2 className="animate-spin" size={32} color="var(--accent-gold)" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container section-padding" style={{ textAlign: 'center' }}>
        <h2>Order not found.</h2>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: '20px' }}>Back to Shop</Link>
      </div>
    );
  }

  // Tracking Progress states mapping
  // Placed -> Preparing -> Shipped -> Out for Delivery -> Delivered
  const statuses = ['Placed', 'Preparing', 'Shipped', 'Out for Delivery', 'Delivered'];
  const statusIndex = statuses.indexOf(order.status);

  return (
    <div className="container section-padding animate-fade-in" style={{ minHeight: '85vh', maxWidth: '800px' }}>
      
      {/* Banner */}
      <div className="premium-card" style={{
        textAlign: 'center',
        padding: '40px 20px',
        background: 'linear-gradient(135deg, rgba(78, 138, 93, 0.1) 0%, rgba(197, 168, 128, 0.05) 100%)',
        border: '1px solid rgba(78, 138, 93, 0.3)',
        borderRadius: '20px',
        marginBottom: '40px'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          background: 'var(--success)',
          color: '#ffffff',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px auto'
        }}>
          <Check size={32} />
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', marginBottom: '10px' }}>Chocolate Heaven Awaits!</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Thank you for your order, Chef Clara and the team are already busy handcrafting your chocolates.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} />
            {new Date(order.createdAt).toLocaleDateString()}
          </span>
          <span>•</span>
          <span>Order ID: <strong>#{order._id}</strong></span>
        </div>
      </div>

      {/* Interactive Order Tracker */}
      <div className="premium-card" style={{ padding: '30px', marginBottom: '40px' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '30px', borderBottom: '1px solid var(--card-border)', paddingBottom: '12px' }}>
          Live Order Status
        </h3>

        {/* Tracker Progress bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          position: 'relative',
          paddingBottom: '20px'
        }} className="tracker-steps">
          
          {/* Connector Line background */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '30px',
            right: '30px',
            height: '4px',
            background: 'var(--bg-tertiary)',
            zIndex: 1
          }}>
            {/* Active Progress Connector line */}
            <div style={{
              width: `${(statusIndex / (statuses.length - 1)) * 100}%`,
              height: '100%',
              background: 'var(--accent-gold-bright)',
              transition: 'width 0.8s ease'
            }}></div>
          </div>

          {/* Steps */}
          {statuses.map((step, idx) => (
            <div key={idx} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              zIndex: 2,
              flexBasis: '70px',
              textAlign: 'center'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: idx <= statusIndex ? 'var(--accent-gold-bright)' : 'var(--bg-secondary)',
                color: idx <= statusIndex ? '#150903' : 'var(--text-muted)',
                border: `2px solid ${idx <= statusIndex ? 'var(--accent-gold-bright)' : 'var(--card-border)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                transition: 'all 0.5s ease'
              }}>
                {idx < statusIndex ? <Check size={16} /> : idx + 1}
              </div>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: idx <= statusIndex ? 'bold' : 'normal',
                marginTop: '10px',
                color: idx <= statusIndex ? 'var(--text-primary)' : 'var(--text-muted)'
              }}>{step}</span>
            </div>
          ))}

        </div>

        {/* Dynamic State Status box */}
        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px dashed var(--card-border)',
          borderRadius: '12px',
          padding: '20px',
          marginTop: '20px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: 'var(--accent-gold-bright)', marginBottom: '6px', fontWeight: 600 }}>
            {order.status === 'Placed' && '📥 Order Received'}
            {order.status === 'Preparing' && '🥣 Tempering & Custom Baking'}
            {order.status === 'Shipped' && '📦 Packaged in Cooling Pack & Handed to Carrier'}
            {order.status === 'Out for Delivery' && '🛵 Local Chocolatier Executive en route'}
            {order.status === 'Delivered' && '🎉 Sweetness Delivered!'}
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {order.status === 'Placed' && 'We have logged your order. Clara Bennett is reviewing your selections.'}
            {order.status === 'Preparing' && 'Chocolates are being cooked, hand-poured, and carefully decorated.'}
            {order.status === 'Shipped' && 'Order has been padded with gel-based dry ice packs to prevent melting.'}
            {order.status === 'Out for Delivery' && 'Our delivery courier is carrying your box in an insulated carrier.'}
            {order.status === 'Delivered' && 'Chocolates delivered. Open and enjoy the premium handmade taste.'}
          </p>
        </div>
      </div>

      {/* Recipient Details & Invoice */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '30px',
        alignItems: 'start'
      }} className="success-subgrid">
        
        {/* Recipient Address card */}
        <div className="premium-card" style={{ height: '100%' }}>
          <h4 style={{ fontWeight: 700, borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '14px' }}>Delivery Address</h4>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <MapPin size={16} color="var(--accent-gold)" style={{ marginTop: '2px' }} />
            <div>
              <p><strong>{order.shippingAddress.phone}</strong></p>
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
            </div>
          </div>
        </div>

        {/* Invoice / Action Card */}
        <div className="premium-card" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: '16px',
          textAlign: 'center'
        }}>
          <Printer size={32} color="var(--accent-gold)" />
          <div>
            <h4 style={{ fontWeight: 700, marginBottom: '6px' }}>Invoice Receipt</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Need a copy for your records?</p>
          </div>
          <button onClick={handlePrintInvoice} className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.8rem', gap: '6px' }}>
            <Printer size={14} />
            Print Receipt
          </button>
        </div>

      </div>

      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <Link to="/shop" className="btn btn-gold" style={{ gap: '8px' }}>
          <ShoppingBag size={16} />
          Back to boutique shop
        </Link>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .success-subgrid {
            grid-template-columns: 1fr !important;
          }
          .tracker-steps {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 20px !important;
            padding-left: 30px !important;
          }
          .tracker-steps::after {
            display: none !important;
          }
          .tracker-steps > div {
            flex-direction: row !important;
            text-align: left !important;
            gap: 15px !important;
          }
          .tracker-steps > div > span {
            margin-top: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderSuccess;
