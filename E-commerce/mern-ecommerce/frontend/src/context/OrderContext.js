import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { apiRequest } from '../api';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ORDERS':
      return { ...state, orders: action.payload, loading: false };
    case 'SET_CURRENT_ORDER':
      return { ...state, currentOrder: action.payload, loading: false };
    default:
      return state;
  }
}

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { token } = useAuth();

  const fetchOrders = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await apiRequest('/orders', { token });
    dispatch({ type: 'SET_ORDERS', payload: res.data.orders || [] });
    return res;
  };

  const fetchOrderById = async (id) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await apiRequest(`/orders/${id}`, { token });
    dispatch({ type: 'SET_CURRENT_ORDER', payload: res.data.order });
    return res;
  };

  const placeOrder = async (payload) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await apiRequest('/orders', {
      method: 'POST',
      token,
      body: payload,
    });
    dispatch({ type: 'SET_CURRENT_ORDER', payload: res.data.order });
    return res;
  };

  const cancelOrder = async (id) => {
    const res = await apiRequest(`/orders/${id}/cancel`, { method: 'PUT', token });
    await fetchOrderById(id);
    return res;
  };

  const value = useMemo(
    () => ({ ...state, fetchOrders, fetchOrderById, placeOrder, cancelOrder }),
    [state, token]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  return useContext(OrderContext);
}
