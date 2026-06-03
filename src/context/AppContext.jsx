// AppContext — bridges auth + expense data for legacy page components
import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const auth = useAuth();
  return (
    <AppContext.Provider value={{ user: auth.user }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
