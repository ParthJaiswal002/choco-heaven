import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { Lock, Mail, Loader2, ArrowLeft } from 'lucide-react';

const AdminLogin = () => {
  const { login, user } = useAuth();
  const { addToast } = useApp();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect
  useEffect(() => {
    if (user) {
      if (user.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [user, navigate]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (isRegister && !name)) {
      addToast('Please fill out all fields.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        const success = await register(name, email, password);
        if (success) {
          navigate('/');
        }
      } else {
        const success = await login(email, password);
        if (success) {
          // Check if admin to route
          // The useEffect handles routing, but we check here too
          const checkUser = JSON.parse(localStorage.getItem('user'));
          if (checkUser && checkUser.isAdmin) {
            navigate('/admin');
          } else {
            navigate('/');
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section-padding animate-fade-in" style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column'
    }}>
      
      {/* Return Home Link */}
      <Link to="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontWeight: 600,
        fontSize: '0.9rem',
        marginBottom: '20px',
        color: 'var(--text-secondary)'
      }}>
        <ArrowLeft size={16} />
        Back to Home
      </Link>

      <div className="premium-card" style={{ width: '100%', maxWidth: '420px' }}>
        
        <h2 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.8rem',
          textAlign: 'center',
          marginBottom: '8px'
        }}>
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p style={{
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
          textAlign: 'center',
          marginBottom: '30px'
        }}>
          {isRegister ? 'Sign up to write reviews and track orders' : 'Log in to your ChocoHeaven account'}
        </p>

        <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {isRegister && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input" 
                placeholder="Chocolate Lover"
                required
              />
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input" 
                placeholder="user@chocoheaven.com"
                style={{ paddingLeft: '44px' }}
                required
              />
              <Mail size={18} style={{
                position: 'absolute',
                top: '50%',
                left: '16px',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input" 
                placeholder="••••••••"
                style={{ paddingLeft: '44px' }}
                required
              />
              <Lock size={18} style={{
                position: 'absolute',
                top: '50%',
                left: '16px',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-gold" 
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 className="animate-spin" size={16} />
                Authenticating...
              </span>
            ) : (
              isRegister ? 'Sign Up' : 'Log In'
            )}
          </button>
        </form>

        {/* Switch Auth mode helper */}
        <div style={{
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          marginTop: '20px'
        }}>
          {isRegister ? (
            <>
              Already have an account?{' '}
              <button 
                onClick={() => setIsRegister(false)}
                style={{ color: 'var(--accent-gold-bright)', fontWeight: 600 }}
              >
                Log In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <button 
                onClick={() => setIsRegister(true)}
                style={{ color: 'var(--accent-gold-bright)', fontWeight: 600 }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Demo Credentials hint */}
        {!isRegister && (
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px dashed var(--card-border)',
            borderRadius: '8px',
            padding: '12px',
            marginTop: '20px',
            fontSize: '0.75rem',
            lineHeight: 1.5,
            color: 'var(--text-secondary)'
          }}>
            <p>🔑 <strong>Demo Accounts:</strong></p>
            <p>• <strong>Admin:</strong> admin@chocoheaven.com / admin123</p>
            <p>• <strong>Customer:</strong> user@chocoheaven.com / user123</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminLogin;
