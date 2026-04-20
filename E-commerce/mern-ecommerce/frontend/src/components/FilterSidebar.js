import React from 'react';

function FilterSidebar({ categories = [], brands = [], filters, setFilters, clearFilters }) {
  const toggleArrayFilter = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setFilters({ ...filters, [key]: next });
  };

  return (
    <aside className="filter-sidebar">
      <h3>Filters</h3>
      <div className="filter-group">
        <h4>Categories</h4>
        {categories.map((c) => (
          <label key={c}>
            <input
              type="checkbox"
              checked={(filters.categories || []).includes(c)}
              onChange={() => toggleArrayFilter('categories', c)}
            />
            {c}
          </label>
        ))}
      </div>
      <div className="filter-group">
        <h4>Brands</h4>
        {brands.map((b) => (
          <label key={b}>
            <input
              type="checkbox"
              checked={(filters.brands || []).includes(b)}
              onChange={() => toggleArrayFilter('brands', b)}
            />
            {b}
          </label>
        ))}
      </div>
      <div className="filter-group">
        <h4>Price</h4>
        <input
          type="number"
          placeholder="Min"
          value={filters.minPrice || ''}
          onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
        />
        <input
          type="number"
          placeholder="Max"
          value={filters.maxPrice || ''}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
        />
      </div>
      <div className="filter-group">
        <h4>Minimum Rating</h4>
        <select
          value={filters.rating || ''}
          onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
        >
          <option value="">Any</option>
          <option value="4">4+ Stars</option>
          <option value="3">3+ Stars</option>
          <option value="2">2+ Stars</option>
        </select>
      </div>
      <button className="btn secondary full" onClick={clearFilters}>
        Clear All Filters
      </button>
    </aside>
  );
}

export default FilterSidebar;
