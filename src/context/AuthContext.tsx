import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/authService";
import { jwtDecode } from "jwt-decode";
import { useCart } from "./CartContext";
import { updateUserProfile, fetchUserProfile } from "../services/profileService";

export type UserRole = "user" | "admin";

export type User = {
  email: string;
  name?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  lastLogin?: Date;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, isAdmin?: boolean) => Promise<void>;
  register: (data: { email: string; password: string; name?: string; phone?: string; address?: string }) => Promise<void>;
  logout: () => void;
  loading: boolean;
  updateUser: (userData: Partial<User>) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const SESSION_TIMEOUT = {
  admin: 30 * 60 * 1000,
  user: 2 * 60 * 60 * 1000
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const checkSession = useCallback((storedUser: string) => {
    const parsedUser = JSON.parse(storedUser) as User & { timestamp: number };
    const timeout = parsedUser.role === "admin" 
      ? SESSION_TIMEOUT.admin 
      : SESSION_TIMEOUT.user;
      
    if (Date.now() - parsedUser.timestamp > timeout) {
      localStorage.removeItem("user");
      return null;
    }
    return parsedUser;
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      const stored = localStorage.getItem("user");
      if (stored) {
        const validUser = checkSession(stored);
        if (!validUser) {
          navigate("/login");
          setLoading(false);
          return;
        }

        try {
          const fullProfile = await fetchUserProfile();
          setUser(fullProfile);
          localStorage.setItem("user", JSON.stringify({ ...fullProfile, timestamp: Date.now() }));
        } catch (error) {
          setUser(validUser);
        }
      }
      setLoading(false);
    };
    initializeAuth();
  }, [navigate, checkSession]);

  type JwtPayload = {
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/role": string;
    "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress": string;
  };

  const login = async (email: string, password: string, isAdmin?: boolean) => {
    setLoading(true);
    try {
      const result = await loginUser(email.toLowerCase(), password);
      const token = result.token;
      const decoded = jwtDecode<JwtPayload>(token);
      const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
      const decodedEmail = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"];

      if (isAdmin && role !== "admin") {
        throw new Error("Admin access only");
      }

      const userData: User = {
        email: decodedEmail,
        role: role as UserRole,
      };

      localStorage.setItem("token", result.token);
      localStorage.setItem(
        "user",
        JSON.stringify({ ...userData, timestamp: Date.now() })
      );

      setUser(userData);
      navigate(role === "admin" ? "/admin/dashboard" : "/");
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: { email: string; password: string; name?: string; phone?: string; address?: string }) => {
    setLoading(true);
    try {
      await registerUser({
        ...data,
        email: data.email.toLowerCase(),
      });
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    const wasAdmin = user?.role === "admin";
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    clearCart();
    navigate(wasAdmin ? "/admin/login" : "/");
  }, [navigate, user, clearCart]);

  const updateUser = async (userData: Partial<User>) => {
    if (!user) throw new Error("Not authenticated");
    setLoading(true);
    try {
      const updatedUser = await updateUserProfile(userData);
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify({
        ...updatedUser,
        timestamp: Date.now()
      }));
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleInactivity = () => {
      if (!user) return;
      const stored = localStorage.getItem("user");
      if (stored && !checkSession(stored)) {
        logout();
      }
    };

    const interval = setInterval(handleInactivity, 60000);
    return () => clearInterval(interval);
  }, [user, checkSession, logout]);

  const value = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    loading,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}