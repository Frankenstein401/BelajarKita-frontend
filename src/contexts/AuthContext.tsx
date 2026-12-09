import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { registerUnauthorizedHandler, tokenStorage } from '@/lib/api';
import { authService } from '@/services/user.service';
import type {
  AuthMeResponse,
  LoginDto,
  RegisterDto,
} from '@/types/api';

interface AuthContextValue {
  user: AuthMeResponse | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterDto) => Promise<void>;
  refreshMe: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const token = tokenStorage.get();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await authService.me();
      setUser(me);
    } catch {
      tokenStorage.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
    });
    void refreshMe();
  }, [refreshMe]);

  const login = useCallback(
    async (dto: LoginDto) => {
      const data = await authService.login(dto);
      tokenStorage.set(data.accessToken);
      await refreshMe();
    },
    [refreshMe],
  );

  const register = useCallback(
    async (dto: RegisterDto) => {
      const data = await authService.register(dto);
      tokenStorage.set(data.accessToken);
      await refreshMe();
    },
    [refreshMe],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        refreshMe,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
