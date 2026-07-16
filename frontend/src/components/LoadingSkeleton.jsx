import React from 'react';

export const ProductCardSkeleton = () => {
  return (
    <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <div className="skeleton" style={{ width: '100%', height: '220px', borderRadius: '15px' }}></div>
      <div className="skeleton" style={{ width: '60%', height: '20px' }}></div>
      <div className="skeleton" style={{ width: '40%', height: '16px' }}></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
        <div className="skeleton" style={{ width: '30%', height: '22px' }}></div>
        <div className="skeleton" style={{ width: '40%', height: '36px', borderRadius: '20px' }}></div>
      </div>
    </div>
  );
};

export const ProductDetailsSkeleton = () => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
      <div className="skeleton" style={{ width: '100%', height: '450px', borderRadius: '20px' }}></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton" style={{ width: '80%', height: '40px' }}></div>
        <div className="skeleton" style={{ width: '40%', height: '24px' }}></div>
        <div className="skeleton" style={{ width: '30%', height: '32px' }}></div>
        <div className="skeleton" style={{ width: '100%', height: '100px' }}></div>
        <div className="skeleton" style={{ width: '50%', height: '30px' }}></div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div className="skeleton" style={{ width: '100px', height: '40px', borderRadius: '20px' }}></div>
          <div className="skeleton" style={{ width: '150px', height: '40px', borderRadius: '20px' }}></div>
        </div>
      </div>
    </div>
  );
};
