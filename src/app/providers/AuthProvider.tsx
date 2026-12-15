import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';
import { authService } from '@/services/authService';
import { profileService } from '@/services/profileService';
import { Profile } from '@/types/database';
import { UserRole } from '@/types/common';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: UserRole[];
  loading: boolean;
  isAuthenticated: boolean;
  isStaff: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUserContext = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setProfile(null);
      setRoles([]);
      return;
    }
    const [fetchedProfile, fetchedRoles] = await Promise.all([
      profileService.getProfile(currentUser.id),
      profileService.getUserRoles(currentUser.id),
    ]);
    setProfile(fetchedProfile);
    setRoles(fetchedRoles);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data } = await authService.getSession();
      if (!mounted) return;
      setSession(data ?? null);
      setUser(data?.user ?? null);
      await loadUserContext(data?.user ?? null);
      if (mounted) setLoading(false);
    }

    init();

    if (!supabase) return () => { mounted = false; };

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user ?? null);
      await loadUserContext(newSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserContext]);

  const refreshProfile = async () => {
    await loadUserContext(user);
  };

  const signOut = async () => {
    await authService.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setRoles([]);
  };

  const isStaff = roles.some((r) => r === 'editor' || r === 'admin' || r === 'super_admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        roles,
        loading,
        isAuthenticated: Boolean(user),
        isStaff,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
