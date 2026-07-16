import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact = () => {
  const { addToast } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { name, email, subject, message } = formData;

    if (!name || !email || !subject || !message) {
      addToast('Please fill out all fields.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }

    setSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      addToast('Your message has been sent successfully! We will get back to you shortly.', 'success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setSubmitting(false);
    }, 1200);
  };

  return (
    <div className="container section-padding animate-fade-in" style={{ minHeight: '80vh' }}>
      
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h1 className="section-title">Get in Touch</h1>
        <p className="section-subtitle">We would love to hear your thoughts, feedback, or custom requests</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '40px'
      }}>
        {/* Left Column: Info & Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div className="premium-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Our Chocolate Boutique</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <MapPin size={20} color="var(--accent-gold)" style={{ marginTop: '3px' }} />
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Location</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>123 Chocolatier Lane, Sweet City, SC 40212</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <Phone size={20} color="var(--accent-gold)" style={{ marginTop: '3px' }} />
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Call Us</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>+1 (555) 123-4567</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mon - Sat: 9:00 AM - 8:00 PM</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <Mail size={20} color="var(--accent-gold)" style={{ marginTop: '3px' }} />
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Email</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>hello@chocoheaven.com</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>customercare@chocoheaven.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Map Placeholder */}
          <div className="premium-card" style={{
            height: '220px',
            background: 'var(--bg-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Elegant SVG Graphic representing Map */}
            <svg style={{ position: 'absolute', opacity: 0.1, width: '100%', height: '100%' }} viewBox="0 0 100 100">
              <path d="M0 20 H100 M0 50 H100 M0 80 H100 M20 0 V100 M50 0 V100 M80 0 V100" stroke="currentColor" strokeWidth="1" />
              <circle cx="50" cy="50" r="10" fill="currentColor" />
            </svg>
            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <MapPin size={32} color="var(--accent-gold)" style={{ marginBottom: '8px' }} />
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Boutique Map Location</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Map directions loading...</p>
            </div>
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="premium-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Send us a Message</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input" 
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input" 
                placeholder="johndoe@example.com"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Subject</label>
              <input 
                type="text" 
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="form-input" 
                placeholder="Custom Order / Question"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Message</label>
              <textarea 
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="form-input" 
                rows="5"
                placeholder="Write your message here..."
                required
                style={{ resize: 'none' }}
              ></textarea>
            </div>

            <button 
              type="submit" 
              className="btn btn-gold" 
              style={{ display: 'flex', gap: '8px', width: '100%' }}
              disabled={submitting}
            >
              <Send size={16} />
              {submitting ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>

    </div>
  );
};

export default Contact;
