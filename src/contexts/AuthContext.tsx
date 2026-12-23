import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService, SIGNED_OUT_EVENT, User, AuthSession } from '@/services/authService';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: AuthSession | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  logout: () => void;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    const onSignedOut = () => { setUser(null); setSession(null); };
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, []);

  const checkAuth = async () => {
    setLoading(true);
    const existingSession = authService.getSession();
    
    if (existingSession) {
      const { data, error } = await authService.verifyToken();
      if (data) {
        setUser(data);
        setSession(authService.getSession());
      } else {
        console.warn('Session not verified:', error);
        // authService ends the session itself when it is really over. If it is still there, the server
        // couldn't be reached: stay signed in. The server checks the token again on every request.
        const kept = authService.getSession();
        if (kept) {
          setUser(kept.user);
          setSession(kept);
        }
      }
    }
    
    setLoading(false);
  };

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await authService.login(email, password);
      
      if (error) {
        return { error };
      }

      if (data) {
        setUser(data.user);
        setSession(data);
      }

      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setSession(null);
    toast.success('Logged out successfully');
  };

  const refreshSession = async () => {
    const { data, error } = await authService.verifyToken();
    if (data) {
      setUser(data);
      setSession(authService.getSession());
    } else if (error && !authService.getSession()) {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
