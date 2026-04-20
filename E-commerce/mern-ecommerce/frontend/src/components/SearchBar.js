import React from 'react';

function SearchBar({ value, onChange, placeholder = 'Search products...' }) {
  return (
    <input
      className="search-input"
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export default SearchBar;
