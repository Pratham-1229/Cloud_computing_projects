import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext();

const initialState = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || '',
  loading: true,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        loading: false,
      };
    case 'UPDATE_USER':
      return { ...state, user: action.payload, loading: false };
    case 'LOGOUT':
      return { user: null, token: '', loading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const validateToken = async () => {
      if (!state.token) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      try {
        const res = await apiRequest('/auth/me', { token: state.token });
        dispatch({ type: 'UPDATE_USER', payload: res.data.user });
        localStorage.setItem('user', JSON.stringify(res.data.user));
      } catch (_error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        dispatch({ type: 'LOGOUT' });
      }
    };

    validateToken();
  }, [state.token]);

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    dispatch({ type: 'LOGIN_SUCCESS', payload: res.data });
  };

  const register = async (payload) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
    });

    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    dispatch({ type: 'LOGIN_SUCCESS', payload: res.data });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
  };

  const updateProfile = async (payload) => {
    const res = await apiRequest('/auth/me', {
      method: 'PUT',
      token: state.token,
      body: payload,
    });

    localStorage.setItem('user', JSON.stringify(res.data.user));
    dispatch({ type: 'UPDATE_USER', payload: res.data.user });
    return res;
  };

  const value = useMemo(
    () => ({
      ...state,
      login,
      register,
      logout,
      updateProfile,
      isAuthenticated: Boolean(state.token && state.user),
      isAdmin: state.user?.role === 'admin',
    }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
