import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../services/authService';
import { subscribeToPush, requestPushPermission } from '../services/pushService';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('trackit_token');
    const savedUser = localStorage.getItem('trackit_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('trackit_user');
      }
    }
    setLoading(false);
  }, []);

  const saveSession = (token, userData) => {
    localStorage.setItem('trackit_token', token);
    localStorage.setItem('trackit_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (email, password) => {
    const data = await apiLogin(email, password);
    saveSession(data.token, data.user);
    initPush();
    toast.success(`Welcome back, ${data.user.name}!`);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await apiRegister(name, email, password);
    saveSession(data.token, data.user);
    initPush();
    toast.success(`Account created! Welcome, ${data.user.name}!`);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('trackit_token');
    localStorage.removeItem('trackit_user');
    setUser(null);
    toast.info('Logged out');
  };

  const initPush = async () => {
    try {
      const granted = await requestPushPermission();
      if (granted) await subscribeToPush();
    } catch (err) {
      console.warn('[AuthContext] Push init failed:', err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
