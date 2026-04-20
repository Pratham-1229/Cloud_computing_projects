import React from 'react';

function Spinner({ show = true }) {
  if (!show) return null;
  return (
    <div className="spinner-overlay">
      <div className="spinner" />
    </div>
  );
}

export default Spinner;
