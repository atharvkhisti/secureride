import { createContext, useContext, useState, useEffect } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/react';
import { api } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { getToken } = useClerkAuth();
  const [user, setUser] = useState(null); // MongoDB User
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const syncUser = async () => {
      if (isLoaded) {
        if (isSignedIn && clerkUser) {
          try {
            // Wait for token to be available
            await getToken();
            // Sync with backend
            const { data } = await api.post('/auth/sync', {
              email: clerkUser.primaryEmailAddress?.emailAddress,
              name: clerkUser.fullName,
            });
            if (isMounted) setUser(data.data);
          } catch (error) {
            console.error("Clerk sync error:", error);
            if (isMounted) setUser(null);
          }
        } else {
          if (isMounted) setUser(null);
        }
        if (isMounted) setLoading(false);
      }
    };
    
    syncUser();
    
    return () => {
      isMounted = false;
    };
  }, [isLoaded, isSignedIn, clerkUser?.id]); // Removed getToken and clerkUser object to prevent infinite loops

  const setRole = async (role) => {
    const { data } = await api.post('/auth/sync', { role });
    setUser(data.data);
  };

  const logout = async () => {
    // Handled by Clerk UI
  };

  // We don't need register/login logic since Clerk handles it
  return (
    <AuthContext.Provider value={{ user, setRole, loading: !isLoaded || loading }}>
      {(!isLoaded || loading) ? <div>Loading...</div> : children}
    </AuthContext.Provider>
  );
};
