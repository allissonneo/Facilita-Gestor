import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type ProfileRole = "admin" | "socio" | "vendedor";

type Profile = {
  id: string;
  nome: string;
  role: ProfileRole;
  telefone?: string | null;
  ativo: boolean;
  email?: string | null;
};

type AuthContextData = {
  usuario: User | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, senha: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextData | null>(null);

async function fetchProfile(userId: string): Promise<Profile | null> {
  console.log("fetchProfile iniciado:", userId);

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  console.log("fetchProfile resposta:", { data, error });

  if (error) {
    console.error("Erro ao carregar profile:", error.message);
    return null;
  }

  return (data as Profile | null) ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrate = async (session: Session | null) => {
    console.log("HYDRATE SESSION:", session);

    if (!session?.user) {
      setUsuario(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    setUsuario(session.user);

    // libera a app imediatamente
    setLoading(false);

    // carrega profile em background
    fetchProfile(session.user.id)
      .then((loadedProfile) => {
        console.log("PROFILE CARREGADO:", loadedProfile);
        setProfile(loadedProfile);
      })
      .catch((error) => {
        console.error("Erro ao carregar profile em background:", error);
        setProfile(null);
      });
  };

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!active) return;

        if (error) {
          console.error("Erro ao restaurar sessão:", error.message);
          setUsuario(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        await hydrate(data.session ?? null);
      } catch (error) {
        console.error("Erro no bootstrap do auth:", error);
        if (active) {
          setUsuario(null);
          setProfile(null);
          setLoading(false);
        }
      }
    };

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        if (!session?.user) {
          setUsuario(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        setUsuario(session.user);
        setLoading(false);

        fetchProfile(session.user.id)
          .then((loadedProfile) => {
            console.log("PROFILE onAuthStateChange:", loadedProfile);
            setProfile(loadedProfile);
          })
          .catch((error) => {
            console.error("Erro no profile do onAuthStateChange:", error);
            setProfile(null);
          });
      } catch (error) {
        console.error("Erro no onAuthStateChange:", error);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, senha: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: senha.trim(),
    });

    if (error) {
      return { success: false, message: error.message };
    }

    return { success: true };
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Erro ao sair:", error.message);
    }

    setUsuario(null);
    setProfile(null);
    setLoading(false);
  };

  const refreshProfile = async () => {
    if (!usuario) return;

    const loadedProfile = await fetchProfile(usuario.id);
    setProfile(loadedProfile);
  };

  const value = useMemo(
    () => ({
      usuario,
      profile,
      isAuthenticated: !!usuario,
      loading,
      login,
      logout,
      refreshProfile,
    }),
    [usuario, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth precisa ser usado dentro de AuthProvider");
  }

  return context;
}