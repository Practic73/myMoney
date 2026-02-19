import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setTokenState] = useState(() => localStorage.getItem('myMoneyToken'));

  const setToken = useCallback((value) => {
    if (value) {
      localStorage.setItem('myMoneyToken', value);
    } else {
      localStorage.removeItem('myMoneyToken');
    }
    setTokenState(value);
  }, []);

  return <AuthContext.Provider value={{ token, setToken }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
