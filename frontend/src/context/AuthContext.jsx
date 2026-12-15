import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nsbm_lms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('nsbm_lms_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('nsbm_lms_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('nsbm_lms_token');
        localStorage.removeItem('nsbm_lms_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password });
    localStorage.setItem('nsbm_lms_token', data.token);
    localStorage.setItem('nsbm_lms_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('nsbm_lms_token');
      localStorage.removeItem('nsbm_lms_user');
      setUser(null);
    }
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem('nsbm_lms_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('nsbm_lms_user');
    }
  };

  const isStaff = user?.role === 'lecturer' || user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, isStaff, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}