import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import SearchBar from '../components/SearchBar';
import { useCart } from '../context/CartContext';

function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({
    categories: [],
    brands: [],
    minPrice: '',
    maxPrice: '',
    rating: '',
    sort: 'newest',
    search: searchParams.get('search') || '',
  });
  const [allCategories, setAllCategories] = useState([]);
  const [allBrands, setAllBrands] = useState([]);
  const { addToCart } = useCart();

  const page = Number(searchParams.get('page') || 1);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (filters.search) p.set('search', filters.search);
    if (filters.categories.length) p.set('category', filters.categories[0]);
    if (filters.brands.length) p.set('brand', filters.brands[0]);
    if (filters.minPrice) p.set('minPrice', filters.minPrice);
    if (filters.maxPrice) p.set('maxPrice', filters.maxPrice);
    if (filters.rating) p.set('rating', filters.rating);
    if (filters.sort) p.set('sort', filters.sort);
    p.set('page', page);
    p.set('limit', 12);
    return p.toString();
  }, [filters, page]);

  useEffect(() => {
    const load = async () => {
      const [productsRes, categoriesRes] = await Promise.all([
        apiRequest(`/products?${queryString}`),
        apiRequest('/products/categories/list'),
      ]);

      const loaded = productsRes.data.products || [];
      setProducts(loaded);
      setPagination(productsRes.pagination || { page: 1, pages: 1, total: loaded.length });
      setAllCategories((categoriesRes.data.categories || []).map((c) => c.category));
      setAllBrands([...new Set(loaded.map((p) => p.brand).filter(Boolean))]);
    };

    load();
  }, [queryString]);

  const clearFilters = () =>
    setFilters({
      categories: [],
      brands: [],
      minPrice: '',
      maxPrice: '',
      rating: '',
      sort: 'newest',
      search: '',
    });

  return (
    <div className="shop-layout">
      <FilterSidebar
        categories={allCategories}
        brands={allBrands}
        filters={filters}
        setFilters={setFilters}
        clearFilters={clearFilters}
      />
      <section>
        <div className="shop-toolbar">
          <SearchBar value={filters.search} onChange={(value) => setFilters({ ...filters, search: value })} />
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price Low-High</option>
            <option value="price_desc">Price High-Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
        <p className="muted">{pagination.total} products found</p>
        <ProductGrid products={products} onAddToCart={addToCart} />

        <div className="pagination">
          <button
            onClick={() => setSearchParams({ page: String(Math.max(1, page - 1)) })}
            disabled={page <= 1}
          >
            Prev
          </button>
          {Array.from({ length: pagination.pages || 1 }, (_, i) => i + 1).map((n) => (
            <button key={n} className={n === page ? 'active' : ''} onClick={() => setSearchParams({ page: String(n) })}>
              {n}
            </button>
          ))}
          <button
            onClick={() => setSearchParams({ page: String(Math.min(pagination.pages || 1, page + 1)) })}
            disabled={page >= (pagination.pages || 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}

export default ShopPage;
