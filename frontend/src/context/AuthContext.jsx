import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * AuthContext – provides auth state to the entire React app.
 *
 * Stores in localStorage:
 *  - token: the JWT string
 *  - user:  { userId, username, fullName, email, role }
 *
 * Any component can call useAuth() to:
 *  - Read: user, token, isAuthenticated
 *  - Act:  login(data), logout()
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate auth state from localStorage on page refresh
  useEffect(() => {
    const storedToken = localStorage.getItem('devflow_token');
    const storedUser  = localStorage.getItem('devflow_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  /**
   * Called after successful login API response.
   * Persists token + user to localStorage so refresh works.
   */
  function login(loginResponse) {
    const userData = {
      userId:   loginResponse.userId,
      username: loginResponse.username,
      fullName: loginResponse.fullName,
      email:    loginResponse.email,
      role:     loginResponse.role,
    };
    setToken(loginResponse.token);
    setUser(userData);
    localStorage.setItem('devflow_token', loginResponse.token);
    localStorage.setItem('devflow_user',  JSON.stringify(userData));
  }

  /** Clear auth state and redirect to login */
  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('devflow_token');
    localStorage.removeItem('devflow_user');
  }

  const isAuthenticated = !!token;
  const isAdmin         = user?.role === 'ADMIN';
  const isDeveloper     = user?.role === 'DEVELOPER';

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isAuthenticated, isAdmin, isDeveloper,
      login, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Custom hook – use anywhere to access auth state */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
