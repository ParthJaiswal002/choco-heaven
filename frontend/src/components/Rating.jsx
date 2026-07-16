import React from 'react';

const Rating = ({ value, text, color = 'var(--accent-gold-bright)' }) => {
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    if (value >= i) {
      // Full Star
      stars.push(
        <svg key={i} style={{ color }} width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      );
    } else if (value >= i - 0.5) {
      // Half Star
      stars.push(
        <svg key={i} style={{ color }} width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <defs>
            <linearGradient id={`halfStar-${i}`}>
              <stop offset="50%" stopColor={color} />
              <stop offset="50%" stopColor="transparent" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path fill={`url(#halfStar-${i})`} d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" stroke={color} strokeWidth="1" />
        </svg>
      );
    } else {
      // Empty Star
      stars.push(
        <svg key={i} style={{ color: 'var(--text-muted)' }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      );
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ display: 'flex', gap: '2px' }}>{stars}</div>
      {text && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '4px' }}>{text}</span>}
    </div>
  );
};

export default Rating;
