import React, { useEffect } from 'react';

function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onClose && onClose(), 4000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return <div className={`toast ${type}`}>{message}</div>;
}

export default Toast;
