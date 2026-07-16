import React from 'react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  return (
    <div className="animate-fade-in">
      {/* Banner */}
      <section style={{
        height: '40vh',
        background: 'linear-gradient(rgba(37, 18, 7, 0.7), rgba(21, 9, 3, 0.9)), url("/images/chocolate_box.png") no-repeat center center/cover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#faf6f0',
        textAlign: 'center'
      }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', color: '#faf6f0', marginBottom: '10px' }}>Our Chocolate Journey</h1>
          <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', color: 'var(--accent-gold)' }}>Crafting sweet moments since 2018</p>
        </div>
      </section>

      {/* Story Details */}
      <section className="container section-padding" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '50px', alignItems: 'center' }}>
        <div>
          <h2 className="section-title" style={{ textAlign: 'left' }}>The ChocoHeaven Story</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: 1.8 }}>
            ChocoHeaven started in a small, warm home kitchen in 2018. Armed with nothing but high-quality Belgian cocoa beans, a roasting pan, and a deep, unyielding love for premium chocolates, we set out to create chocolates that celebrate cocoa.
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: 1.8 }}>
            We wanted to escape the mass-produced, sugary confections that dominate store shelves. Our focus has always been on slow-temper handcrafting, selecting organic beans from sustainable family farms, and inventing unique flavor medleys.
          </p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            Today, ChocoHeaven is a family of dedicated chocolatiers who believe that eating chocolate should be an immersive, multisensory experience. From the snap of a dark bar to the melting ganache of a salted caramel truffle, we bring you heaven in every bite.
          </p>
        </div>
        <div>
          <img 
            src="/images/dark_truffles.png" 
            alt="Artisanal chocolate crafting" 
            style={{ borderRadius: '20px', boxShadow: 'var(--card-shadow-hover)', border: '1px solid var(--card-border)' }}
          />
        </div>
      </section>

      {/* Values Grid */}
      <section style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)' }} className="section-padding">
        <div className="container">
          <h2 className="section-title">Our Sacred Core Beliefs</h2>
          <p className="section-subtitle">The standards that guide our chocolate tempering</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', marginTop: '20px' }}>
            <div className="premium-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', color: 'var(--text-primary)' }}>100% Ethical Sourcing</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                We source our cocoa pods through direct trade agreements with farmers in Madagascar and Ecuador, ensuring they receive fair wages and practice eco-friendly farming.
              </p>
            </div>
            
            <div className="premium-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', color: 'var(--text-primary)' }}>No Artificial Fillers</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Our recipes contain zero palm oil, zero synthetic emulsifiers, and zero preservatives. We rely solely on the natural richness of cocoa butter and premium ingredients.
              </p>
            </div>

            <div className="premium-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', color: 'var(--text-primary)' }}>Tempered to Perfection</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Tempering is an exact science of temperatures. Our chocolatiers hand-temper every batch on cold marble slabs, ensuring a glossy finish and a satisfying snap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chef Profile / CTA */}
      <section className="container section-padding" style={{ textAlign: 'center', maxWidth: '700px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '20px' }}>Master Chocolatier</h2>
        <p style={{ fontStyle: 'italic', color: 'var(--accent-gold-bright)', marginBottom: '16px' }}>"Chocolate is not food, it is a canvas of emotions."</p>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '0.95rem' }}>
          Our chef, Clara Bennett, studied at the prestigious French Chocolate Academy in Lyon. With over 15 years of experience, Clara personally creates each unique recipe in the ChocoHeaven boutique catalog.
        </p>
        <Link to="/shop" className="btn btn-gold">Browse Boutique</Link>
      </section>

    </div>
  );
};

export default AboutUs;
