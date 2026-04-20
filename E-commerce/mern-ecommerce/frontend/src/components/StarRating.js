import React from 'react';

function StarRating({ value = 0, outOf = 5, onChange, size = 16 }) {
  const stars = Array.from({ length: outOf }, (_, i) => i + 1);

  return (
    <div className="stars" role="img" aria-label={`Rating ${value} of ${outOf}`}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={`star-btn ${star <= value ? 'filled' : ''}`}
          onClick={() => onChange && onChange(star)}
          style={{ fontSize: size }}
          disabled={!onChange}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default StarRating;
