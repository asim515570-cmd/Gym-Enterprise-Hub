import { createContext, useContext, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

type User = {
  id: number;
  name: string;
  email: string;
  role: string | null;
  membershipPlanId: number | null;
  membershipStatus: string | null;
  age: number | null;
  weight: string | null;
  height: string | null;
  bmi: string | null;
  bmiCategory: string | null;
  fitnessGoal: string | null;
  emergencyContact: string | null;
  healthHistory: string | null;
  profilePhotoUrl: string | null;
  admissionStatus: string | null;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
};

type RegisterData = {
  name: string;
  email: string;
  password: string;
  age?: number;
  weight?: number;
  height?: number;
  fitnessGoal?: string;
  emergencyContact?: string;
  healthHistory?: string;
};

const AuthContext = createContext<AuthContextType | null>(null);

async function apiRequest(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(data.message || "Request failed");
  }
  return res.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading } = useQuery({
    queryKey: ["auth"],
    queryFn: () => apiRequest("/api/auth/me").catch(() => null),
    retry: false,
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.requiresVerification) {
          throw Object.assign(new Error(data.message), { requiresVerification: true, email: data.email });
        }
        throw new Error(data.message || "Login failed");
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      setLocation("/dashboard");
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) =>
      apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (data) => {
      if (data.requiresVerification) {
        setLocation(`/verify-email?email=${encodeURIComponent(data.email)}`);
      } else {
        queryClient.setQueryData(["auth"], data);
        setLocation("/admission");
      }
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("/api/auth/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(["auth"], null);
      setLocation("/");
    },
  });

  const login = async (email: string, password: string) => {
    try {
      await loginMutation.mutateAsync({ email, password });
    } catch (err: any) {
      if (err.requiresVerification && err.email) {
        toast({ title: "Email Not Verified", description: "Please verify your email to continue." });
        setLocation(`/verify-email?email=${encodeURIComponent(err.email)}`);
        return;
      }
      toast({ title: "Login Failed", description: err.message, variant: "destructive" });
      throw err;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      await registerMutation.mutateAsync(data);
    } catch (err: any) {
      toast({ title: "Registration Failed", description: err.message, variant: "destructive" });
      throw err;
    }
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
