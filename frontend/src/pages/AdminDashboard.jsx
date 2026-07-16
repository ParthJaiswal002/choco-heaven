import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  FolderEdit, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  Loader2, 
  Upload, 
  ClipboardList 
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, token, API_URL } = useAuth();
  const { addToast } = useApp();
  const navigate = useNavigate();

  // Navigation Panel tab
  const [activeTab, setActiveTab] = useState('overview');

  // DB Data States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  
  // Loading flags
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Product CRUD modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null means 'Add mode'
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    category: 'Dark Chocolate',
    stock: '',
    ingredients: '',
    image: '',
    description: '',
    weightOptions: '100g bar'
  });
  
  // Upload flags
  const [uploadingImage, setUploadingImage] = useState(false);

  // Authenticate Admin access
  useEffect(() => {
    if (!user || !user.isAdmin) {
      addToast('Access Denied. Admins only.', 'error');
      navigate('/');
    }
  }, [user, navigate]);

  // Load Products
  const loadProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Load Orders
  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Load Users
  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Trigger loads on mounts
  useEffect(() => {
    if (user && user.isAdmin) {
      loadProducts();
      loadOrders();
      loadUsers();
    }
  }, [user, token]);

  // Handle Image Upload to backend
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingImage(true);
    try {
      const res = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Image upload failed');

      setProductForm(prev => ({ ...prev, image: data.url }));
      addToast('Image uploaded successfully!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle Product CRUD submit (Add or Edit)
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const { name, price, category, stock, ingredients, image, description, weightOptions } = productForm;

    if (!name || !price || !category || !stock || !ingredients || !image || !description) {
      addToast('Please fill out all fields.', 'error');
      return;
    }

    try {
      const payload = {
        name,
        price: Number(price),
        category,
        stock: Number(stock),
        ingredients,
        image,
        description,
        weightOptions: weightOptions.split(',').map(s => s.trim())
      };

      let response;
      if (editingProduct) {
        // Edit Product
        response = await fetch(`${API_URL}/api/products/${editingProduct._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Add Product
        response = await fetch(`${API_URL}/api/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Product save failed');
      }

      addToast(editingProduct ? 'Product updated!' : 'Product added!', 'success');
      setModalOpen(false);
      setEditingProduct(null);
      setProductForm({
        name: '', price: '', category: 'Dark Chocolate', stock: '',
        ingredients: '', image: '', description: '', weightOptions: '100g bar'
      });
      loadProducts();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this chocolate?')) return;

    try {
      const res = await fetch(`${API_URL}/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Delete failed');

      addToast('Product removed.', 'success');
      loadProducts();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Open Add modal
  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '', price: '', category: 'Dark Chocolate', stock: '',
      ingredients: '', image: '', description: '', weightOptions: '100g bar'
    });
    setModalOpen(true);
  };

  // Open Edit modal
  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      price: prod.price.toString(),
      category: prod.category,
      stock: prod.stock.toString(),
      ingredients: prod.ingredients,
      image: prod.image,
      description: prod.description,
      weightOptions: prod.weightOptions ? prod.weightOptions.join(', ') : '100g bar'
    });
    setModalOpen(true);
  };

  // Update order status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error('Status update failed');

      addToast(`Order updated to status: ${newStatus}`, 'success');
      loadOrders();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Calculations for Admin overview
  const totalRevenue = orders.reduce((acc, order) => acc + (order.isPaid ? order.totalPrice : 0), 0);
  const pendingRevenue = orders.reduce((acc, order) => acc + (!order.isPaid ? order.totalPrice : 0), 0);

  if (!user || !user.isAdmin) return null;

  return (
    <div className="container section-padding animate-fade-in" style={{ minHeight: '85vh' }}>
      
      {/* Title */}
      <div style={{ marginBottom: '40px' }}>
        <h1 className="section-title" style={{ textAlign: 'left', margin: 0 }}>ChocoHeaven Dashboard</h1>
        <p className="section-subtitle" style={{ textAlign: 'left', marginBottom: 0 }}>Manage homemade chocolate inventory, track customer orders, and inspect boutique metrics.</p>
      </div>

      {/* Grid wrapper */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '220px 1fr',
        gap: '40px',
        alignItems: 'start'
      }} className="admin-grid">
        
        {/* Navigation Sidebar Panel */}
        <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '16px' }}>
          <button 
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '12px 16px',
              borderRadius: '8px',
              textAlign: 'left',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: activeTab === 'overview' ? 'var(--btn-primary-bg)' : 'transparent',
              color: activeTab === 'overview' ? 'var(--btn-primary-text)' : 'var(--text-primary)',
              transition: 'var(--transition-fast)'
            }}
          >
            Metrics Overview
          </button>
          
          <button 
            onClick={() => setActiveTab('products')}
            style={{
              padding: '12px 16px',
              borderRadius: '8px',
              textAlign: 'left',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: activeTab === 'products' ? 'var(--btn-primary-bg)' : 'transparent',
              color: activeTab === 'products' ? 'var(--btn-primary-text)' : 'var(--text-primary)',
              transition: 'var(--transition-fast)'
            }}
          >
            Chocolates Catalog
          </button>

          <button 
            onClick={() => setActiveTab('orders')}
            style={{
              padding: '12px 16px',
              borderRadius: '8px',
              textAlign: 'left',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: activeTab === 'orders' ? 'var(--btn-primary-bg)' : 'transparent',
              color: activeTab === 'orders' ? 'var(--btn-primary-text)' : 'var(--text-primary)',
              transition: 'var(--transition-fast)'
            }}
          >
            Track Orders
          </button>

          <button 
            onClick={() => setActiveTab('users')}
            style={{
              padding: '12px 16px',
              borderRadius: '8px',
              textAlign: 'left',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: activeTab === 'users' ? 'var(--btn-primary-bg)' : 'transparent',
              color: activeTab === 'users' ? 'var(--btn-primary-text)' : 'var(--text-primary)',
              transition: 'var(--transition-fast)'
            }}
          >
            Customer Roster
          </button>
        </div>

        {/* Content displays */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* TAB 1: METRICS OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              
              {/* Overview Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                
                <div className="premium-card" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(78, 138, 93, 0.1)', color: 'var(--success)', padding: '12px', borderRadius: '12px' }}>
                    <DollarSign size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Paid Revenue</span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>${totalRevenue.toFixed(2)}</h3>
                  </div>
                </div>

                <div className="premium-card" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(197, 168, 128, 0.1)', color: 'var(--accent-gold-bright)', padding: '12px', borderRadius: '12px' }}>
                    <DollarSign size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Unpaid (COD)</span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>${pendingRevenue.toFixed(2)}</h3>
                  </div>
                </div>

                <div className="premium-card" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(92, 58, 33, 0.1)', color: 'var(--text-secondary)', padding: '12px', borderRadius: '12px' }}>
                    <ShoppingBag size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Orders Count</span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{orders.length}</h3>
                  </div>
                </div>

                <div className="premium-card" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(197, 168, 128, 0.1)', color: 'var(--accent-gold-bright)', padding: '12px', borderRadius: '12px' }}>
                    <Users size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Customers</span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{users.length}</h3>
                  </div>
                </div>

              </div>

              {/* Dynamic SVG sales Sparkline Chart */}
              <div className="premium-card">
                <h3 style={{ fontSize: '1.15rem', marginBottom: '20px' }}>Weekly Sales Volume</h3>
                
                {/* SVG Graph rendering */}
                <div style={{ width: '100%', height: '240px', background: 'var(--bg-secondary)', borderRadius: '12px', position: 'relative', overflow: 'hidden' }}>
                  <svg style={{ width: '100%', height: '100%', padding: '20px' }} viewBox="0 0 1000 200" preserveAspectRatio="none">
                    {/* Grid lines */}
                    <line x1="0" y1="50" x2="1000" y2="50" stroke="var(--card-border)" strokeWidth="0.5" strokeDasharray="5,5" />
                    <line x1="0" y1="100" x2="1000" y2="100" stroke="var(--card-border)" strokeWidth="0.5" strokeDasharray="5,5" />
                    <line x1="0" y1="150" x2="1000" y2="150" stroke="var(--card-border)" strokeWidth="0.5" strokeDasharray="5,5" />
                    
                    {/* Area path */}
                    <path d="M 0,200 Q 150,140 300,120 T 600,60 T 900,40 L 1000,30 L 1000,200 Z" fill="rgba(197, 168, 128, 0.15)" />
                    
                    {/* Line path */}
                    <path d="M 0,200 Q 150,140 300,120 T 600,60 T 900,40 L 1000,30" fill="none" stroke="var(--accent-gold-bright)" strokeWidth="3" />
                    
                    {/* Dots at nodes */}
                    <circle cx="300" cy="120" r="6" fill="var(--btn-primary-bg)" stroke="var(--accent-gold-bright)" strokeWidth="2" />
                    <circle cx="600" cy="60" r="6" fill="var(--btn-primary-bg)" stroke="var(--accent-gold-bright)" strokeWidth="2" />
                    <circle cx="900" cy="40" r="6" fill="var(--btn-primary-bg)" stroke="var(--accent-gold-bright)" strokeWidth="2" />
                  </svg>
                  
                  {/* Labels */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px 10px 20px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Mon (Start)</span>
                    <span>Wed (Baking)</span>
                    <span>Fri (Boutique Peak)</span>
                    <span>Sun (Weekly Close)</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: CHOCOLATES CATALOG CRUD */}
          {activeTab === 'products' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem' }}>Products Inventory</h3>
                <button onClick={openAddModal} className="btn btn-gold" style={{ padding: '8px 16px', fontSize: '0.8rem', gap: '6px' }}>
                  <Plus size={16} />
                  Add Chocolate
                </button>
              </div>

              {loadingProducts ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Loader2 className="animate-spin" /></div>
              ) : (
                <div style={{ overflowX: 'auto' }} className="premium-card">
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '12px' }}>Image</th>
                        <th style={{ padding: '12px' }}>Chocolate Name</th>
                        <th style={{ padding: '12px' }}>Category</th>
                        <th style={{ padding: '12px' }}>Price</th>
                        <th style={{ padding: '12px' }}>Stock</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(prod => (
                        <tr key={prod._id} style={{ borderBottom: '1px dashed var(--card-border)' }}>
                          <td style={{ padding: '12px' }}>
                            <img src={prod.image} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                          </td>
                          <td style={{ padding: '12px', fontWeight: 600 }}>{prod.name}</td>
                          <td style={{ padding: '12px' }}>{prod.category}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>${prod.price.toFixed(2)}</td>
                          <td style={{ padding: '12px', color: prod.stock === 0 ? 'var(--error)' : 'inherit' }}>
                            {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} units`}
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                              <button onClick={() => openEditModal(prod)} style={{ color: 'var(--accent-gold-bright)', padding: '6px' }}><Edit size={16} /></button>
                              <button onClick={() => handleDeleteProduct(prod._id)} style={{ color: 'var(--error)', padding: '6px' }}><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TRACK ORDERS */}
          {activeTab === 'orders' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Customer Orders</h3>

              {loadingOrders ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Loader2 className="animate-spin" /></div>
              ) : orders.length === 0 ? (
                <p>No orders logged yet.</p>
              ) : (
                <div style={{ overflowX: 'auto' }} className="premium-card">
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '12px' }}>Order ID</th>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>Total Price</th>
                        <th style={{ padding: '12px' }}>Payment Method</th>
                        <th style={{ padding: '12px' }}>Paid</th>
                        <th style={{ padding: '12px' }}>Tracking Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order._id} style={{ borderBottom: '1px dashed var(--card-border)' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>#{order._id}</td>
                          <td style={{ padding: '12px' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>${order.totalPrice.toFixed(2)}</td>
                          <td style={{ padding: '12px' }}>{order.paymentMethod}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              background: order.isPaid ? 'rgba(78, 138, 93, 0.1)' : 'rgba(168, 74, 74, 0.1)',
                              color: order.isPaid ? 'var(--success)' : 'var(--error)'
                            }}>
                              {order.isPaid ? 'PAID' : 'UNPAID'}
                            </span>
                          </td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              background: 'var(--bg-tertiary)',
                              color: 'var(--accent-gold-bright)'
                            }}>
                              {order.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <select 
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                              className="form-input"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', width: '130px', borderRadius: '4px' }}
                            >
                              <option value="Placed">Placed</option>
                              <option value="Preparing">Preparing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Out for Delivery">Out for Delivery</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CUSTOMER ROSTER */}
          {activeTab === 'users' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Registered Customers</h3>

              {loadingUsers ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><Loader2 className="animate-spin" /></div>
              ) : (
                <div style={{ overflowX: 'auto' }} className="premium-card">
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '12px' }}>Customer Name</th>
                        <th style={{ padding: '12px' }}>Email Address</th>
                        <th style={{ padding: '12px' }}>Registered Date</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u._id} style={{ borderBottom: '1px dashed var(--card-border)' }}>
                          <td style={{ padding: '12px', fontWeight: 600 }}>{u.name}</td>
                          <td style={{ padding: '12px' }}>{u.email}</td>
                          <td style={{ padding: '12px' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              background: u.isAdmin ? 'rgba(197, 168, 128, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                              color: u.isAdmin ? 'var(--accent-gold-bright)' : 'var(--text-secondary)'
                            }}>
                              {u.isAdmin ? 'Admin' : 'Customer'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* CRUD Product Modal */}
      {modalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '20px'
        }}>
          <div className="premium-card animate-fade-in" style={{
            width: '100%',
            maxWidth: '650px',
            maxHeight: '90vh',
            overflowY: 'auto',
            background: 'var(--bg-primary)'
          }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '24px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              {editingProduct ? 'Edit Homemade Chocolate details' : 'Add New Chocolate Creation'}
            </h3>

            <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="modal-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Chocolate Name</label>
                  <input 
                    type="text" 
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="form-input" 
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Category</label>
                  <select 
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="form-input"
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="Dark Chocolate">Dark Chocolate</option>
                    <option value="Milk Chocolate">Milk Chocolate</option>
                    <option value="Truffles">Truffles</option>
                    <option value="Gift Boxes">Gift Boxes</option>
                    <option value="Seasonal Specials">Seasonal Specials</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="modal-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="form-input" 
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Stock Units</label>
                  <input 
                    type="number" 
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="form-input" 
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Size / Weight Options (Comma separated)</label>
                <input 
                  type="text" 
                  value={productForm.weightOptions}
                  onChange={(e) => setProductForm({ ...productForm, weightOptions: e.target.value })}
                  className="form-input" 
                  placeholder="100g bar, 200g bar"
                  required
                />
              </div>

              {/* Image Input and Upload */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Product Image</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="form-input" 
                    placeholder="URL (e.g. /images/dark_truffles.png)"
                    style={{ flexGrow: 1 }}
                    required
                  />
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="file" 
                      id="upload-btn"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                      accept="image/*"
                    />
                    <label htmlFor="upload-btn" className="btn btn-primary" style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '0.8rem', gap: '6px' }}>
                      {uploadingImage ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />}
                      Upload File
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Ingredients</label>
                <input 
                  type="text" 
                  value={productForm.ingredients}
                  onChange={(e) => setProductForm({ ...productForm, ingredients: e.target.value })}
                  className="form-input" 
                  placeholder="Cocoa mass, sugar, cream..."
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Description</label>
                <textarea 
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="form-input" 
                  rows="3"
                  placeholder="Artisanal description of taste profile..."
                  required
                  style={{ resize: 'none' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary" style={{ padding: '10px 20px', fontSize: '0.8rem' }}>Cancel</button>
                <button type="submit" className="btn btn-gold" style={{ padding: '10px 24px', fontSize: '0.8rem' }}>Save Chocolate</button>
              </div>

            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 800px) {
          .admin-grid {
            grid-template-columns: 1fr !important;
          }
          .modal-row {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
