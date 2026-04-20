import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(query)}`);
    setSearchOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo">
          MernCart
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
        </nav>

        <div className="nav-actions">
          <button className="icon-btn" onClick={() => setSearchOpen(!searchOpen)}>
            🔍
          </button>
          <Link className="icon-btn badge-wrap" to="/profile">
            ❤
            <span className="badge">{user?.wishlist?.length || 0}</span>
          </Link>
          <Link className="icon-btn badge-wrap" to="/cart">
            🛒
            <span className="badge">{cartCount}</span>
          </Link>
          {isAuthenticated ? (
            <div className="user-menu">
              <span>👤 {user?.name?.split(' ')[0]}</span>
              <div className="user-dropdown">
                <Link to="/profile">Profile</Link>
                <Link to="/orders">Orders</Link>
                {isAdmin && <Link to="/admin">Admin</Link>}
                <button onClick={logout}>Logout</button>
              </div>
            </div>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="search-overlay">
          <form className="search-panel" onSubmit={onSearch}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" />
            <button className="btn" type="submit">
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
}

export default Navbar;
