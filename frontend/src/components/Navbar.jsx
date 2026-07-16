import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  ShoppingBag, 
  Heart, 
  User as UserIcon, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Search, 
  LogOut, 
  LayoutDashboard 
} from 'lucide-react';

const Navbar = () => {
  const { cartItems, wishlist, darkMode, setDarkMode } = useApp();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${searchQuery.trim()}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      background: scrolled ? 'var(--card-bg)' : 'transparent',
      backdropFilter: scrolled ? 'blur(15px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--card-border)' : '1px solid transparent',
      padding: scrolled ? '12px 0' : '20px 0',
      transition: 'var(--transition-smooth)'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative'
      }}>
        
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.8rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, var(--text-primary) 30%, var(--accent-gold) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.5px'
          }}>
            ChocoHeaven
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }} className="desktop-menu">
          <Link to="/" style={{ fontWeight: 500, fontSize: '0.95rem' }}>Home</Link>
          <Link to="/shop" style={{ fontWeight: 500, fontSize: '0.95rem' }}>Shop</Link>
          <Link to="/about" style={{ fontWeight: 500, fontSize: '0.95rem' }}>About Us</Link>
          <Link to="/contact" style={{ fontWeight: 500, fontSize: '0.95rem' }}>Contact</Link>
        </div>

        {/* Action Icons */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          
          {/* Search Trigger */}
          <button onClick={() => setSearchOpen(!searchOpen)} className="btn-icon">
            <Search size={18} />
          </button>

          {/* Theme Toggler */}
          <button onClick={() => setDarkMode(!darkMode)} className="btn-icon">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Wishlist Link */}
          <Link to="/shop?wishlist=true" className="btn-icon" style={{ position: 'relative' }}>
            <Heart size={18} />
            {wishlist.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--accent-gold-bright)',
                color: '#150903',
                fontSize: '0.65rem',
                fontWeight: 'bold',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart Link */}
          <Link to="/cart" className="btn-icon" style={{ position: 'relative' }}>
            <ShoppingBag size={18} />
            {totalCartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--text-primary)',
                color: 'var(--bg-primary)',
                fontSize: '0.65rem',
                fontWeight: 'bold',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {totalCartCount}
              </span>
            )}
          </Link>

          {/* User Account / Profile Dropdown */}
          <div style={{ position: 'relative' }}>
            {user ? (
              <>
                <button onClick={() => setDropdownOpen(!dropdownOpen)} className="btn-icon" style={{ gap: '4px' }}>
                  <UserIcon size={18} />
                </button>
                {dropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '50px',
                    right: 0,
                    width: '200px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    boxShadow: 'var(--card-shadow-hover)',
                    overflow: 'hidden',
                    zIndex: 1100
                  }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--card-border)' }}>
                      <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{user.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</p>
                    </div>
                    {user.isAdmin && (
                      <Link to="/admin" onClick={() => setDropdownOpen(false)} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        fontSize: '0.85rem',
                        borderBottom: '1px solid var(--card-border)'
                      }}>
                        <LayoutDashboard size={16} />
                        Admin Panel
                      </Link>
                    )}
                    <button onClick={() => { logout(); setDropdownOpen(false); }} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 16px',
                      width: '100%',
                      textAlign: 'left',
                      fontSize: '0.85rem',
                      color: 'var(--error)'
                    }}>
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link to="/admin/login" className="btn-icon">
                <UserIcon size={18} />
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="btn-icon mobile-toggle"
            style={{ display: 'none' }}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

        </div>
      </div>

      {/* Search Overlay */}
      {searchOpen && (
        <form onSubmit={handleSearchSubmit} style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--card-border)',
          padding: '15px 24px',
          display: 'flex',
          gap: '12px',
          boxShadow: 'var(--card-shadow)'
        }}>
          <input 
            type="text" 
            placeholder="Search our delicious chocolates..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ flexGrow: 1 }}
            autoFocus
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px' }}>Search</button>
          <button type="button" onClick={() => setSearchOpen(false)} className="btn-icon"><X size={18} /></button>
        </form>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: '70px',
          left: 0,
          right: 0,
          bottom: 0,
          background: 'var(--bg-primary)',
          zIndex: 999,
          display: 'flex',
          flexDirection: 'column',
          padding: '40px 24px',
          gap: '24px',
          borderTop: '1px solid var(--card-border)'
        }}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '1.2rem', fontWeight: 600 }}>Home</Link>
          <Link to="/shop" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '1.2rem', fontWeight: 600 }}>Shop</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '1.2rem', fontWeight: 600 }}>About Us</Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '1.2rem', fontWeight: 600 }}>Contact</Link>
        </div>
      )}

      {/* Injection of Responsive Mobile classes */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-menu {
            display: none !important;
          }
          .mobile-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
