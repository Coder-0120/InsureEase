import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  const saveSession = (authData) => {
    localStorage.setItem('accessToken', authData.accessToken);
    localStorage.setItem('refreshToken', authData.refreshToken);
    const userInfo = {
      userId: authData.userId,
      email: authData.email,
      username: authData.username,
      roles: authData.roles || []
    };
    localStorage.setItem('user', JSON.stringify(userInfo));
    setUser(userInfo);
    return userInfo;
  };

  const fetchProfile = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await userApi.getCurrentUser();
      if (res?.data) {
        const profile = {
          userId: res.data.id,
          email: res.data.email,
          username: res.data.username,
          firstName: res.data.firstName,
          lastName: res.data.lastName,
          phone: res.data.phone,
          address: res.data.address,
          dateOfBirth: res.data.dateOfBirth,
          corporateClientId: res.data.corporateClientId,
          corporateClientName: res.data.corporateClientName,
          employeeNumber: res.data.employeeNumber,
          status: res.data.status,
          roles: Array.from(res.data.roles || [])
        };
        localStorage.setItem('user', JSON.stringify(profile));
        setUser(profile);
      }
    } catch {
      localStorage.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    const userInfo = saveSession(res.data);
    await fetchProfile();
    return userInfo;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    const userInfo = saveSession(res.data);
    await fetchProfile();
    return userInfo;
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  const hasRole = (role) => user?.roles?.includes(role) ?? false;
  const isAdmin = hasRole('ROLE_ADMIN') || hasRole('ROLE_SUPER_ADMIN');

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin,
        hasRole,
        login,
        register,
        logout,
        refreshProfile: fetchProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
