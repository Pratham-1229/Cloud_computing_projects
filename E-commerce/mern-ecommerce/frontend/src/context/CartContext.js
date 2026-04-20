import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { apiRequest } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');

const initialState = {
  items: guestCart,
  totalPrice: guestCart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  totalItems: guestCart.reduce((sum, item) => sum + item.quantity, 0),
  loading: false,
};

function calc(items) {
  return {
    items,
    totalPrice: Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)),
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CART':
      return { ...state, ...calc(action.payload), loading: false };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { token, isAuthenticated } = useAuth();

  const setGuest = (items) => {
    localStorage.setItem('guestCart', JSON.stringify(items));
    dispatch({ type: 'SET_CART', payload: items });
  };

  const loadServerCart = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await apiRequest('/cart', { token });
    const items = res.data.cart?.items || [];
    dispatch({ type: 'SET_CART', payload: items });
  };

  useEffect(() => {
    const sync = async () => {
      if (!isAuthenticated) {
        const items = JSON.parse(localStorage.getItem('guestCart') || '[]');
        dispatch({ type: 'SET_CART', payload: items });
        return;
      }

      const items = JSON.parse(localStorage.getItem('guestCart') || '[]');
      if (items.length) {
        await apiRequest('/cart/sync', {
          method: 'POST',
          token,
          body: { items },
        });
        localStorage.removeItem('guestCart');
      }

      await loadServerCart();
    };

    sync();
  }, [isAuthenticated, token]);

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated) {
      await apiRequest('/cart/add', {
        method: 'POST',
        token,
        body: { productId: product._id, quantity },
      });
      return loadServerCart();
    }

    const items = [...state.items];
    const existing = items.find((i) => i.product === product._id || i.product?._id === product._id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        product: product._id,
        name: product.name,
        price: product.price,
        image: product.thumbnail,
        quantity,
        stock: product.stock,
      });
    }

    setGuest(items);
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      await apiRequest(`/cart/remove/${productId}`, { method: 'DELETE', token });
      return loadServerCart();
    }
    setGuest(state.items.filter((i) => (i.product._id || i.product) !== productId));
  };

  const updateQty = async (productId, quantity) => {
    if (isAuthenticated) {
      await apiRequest('/cart/update', {
        method: 'PUT',
        token,
        body: { productId, quantity },
      });
      return loadServerCart();
    }

    const items = state.items.map((i) => {
      const id = i.product._id || i.product;
      return id === productId ? { ...i, quantity } : i;
    });
    setGuest(items);
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      await apiRequest('/cart/clear', { method: 'DELETE', token });
      return loadServerCart();
    }
    setGuest([]);
  };

  const value = useMemo(
    () => ({
      ...state,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
      syncCart: loadServerCart,
      cartCount: state.totalItems,
    }),
    [state, isAuthenticated, token]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
