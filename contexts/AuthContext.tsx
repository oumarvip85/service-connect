import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '@/lib/query-client';

export type UserRole = 'admin' | 'client' | 'provider';
export type ProviderStatus = 'available' | 'on_mission' | 'offline';
export type AccountStatus = 'actif' | 'suspendu' | 'banni';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  profilePhoto?: string;
  city: string;
  address: string;
  createdAt: string;
  accountStatus?: AccountStatus;
}

export type DayKey = "lundi" | "mardi" | "mercredi" | "jeudi" | "vendredi" | "samedi" | "dimanche";
export interface DaySchedule { enabled: boolean; start: string; end: string; }
export type WorkingHours = Record<DayKey, DaySchedule>;

export const DEFAULT_WORKING_HOURS: WorkingHours = {
  lundi:    { enabled: true,  start: "08:00", end: "18:00" },
  mardi:    { enabled: true,  start: "08:00", end: "18:00" },
  mercredi: { enabled: true,  start: "08:00", end: "18:00" },
  jeudi:    { enabled: true,  start: "08:00", end: "18:00" },
  vendredi: { enabled: true,  start: "08:00", end: "18:00" },
  samedi:   { enabled: true,  start: "08:00", end: "14:00" },
  dimanche: { enabled: false, start: "09:00", end: "13:00" },
};

export interface ProviderService {
  id: string;
  categoryId: string;
  categoryLabel: string;
  serviceName: string;
  basePrice: string;
  isCustom?: boolean;
  customPending?: boolean;
}

export interface ProviderProfile {
  userId: string;
  idCardPhoto?: string;
  selfieWithId?: string;
  professionalCertificate?: string;
  serviceType: string;
  serviceLocation: string;
  serviceZones?: string[];
  serviceZoneCoords?: { latitude: number; longitude: number };
  serviceCategory: string;
  yearsExperience: string;
  description: string;
  status: ProviderStatus;
  rating: number;
  totalMissions: number;
  totalRevenue: number;
  skills: string[];
  isProfileComplete: boolean;
  workingHours?: WorkingHours;
  services?: ProviderService[];
  validationStatus?: 'en_attente' | 'valide' | 'refuse' | 'suspendu';
}

export interface RegisterData {
  username: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  profilePhoto?: string;
  city: string;
  address: string;
  role: 'client' | 'provider';
}

interface AuthContextValue {
  user: AuthUser | null;
  providerProfile: ProviderProfile | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProviderProfile: (profile: Partial<ProviderProfile>) => Promise<void>;
  updateUserProfile: (data: Partial<AuthUser>) => Promise<void>;
  setProviderStatus: (status: ProviderStatus) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ADMIN_CREDENTIALS = { username: 'oumarvip', password: '03260560tfJ@.' };
const AUTH_KEY = '@alloservice_auth';
const PROVIDER_PROFILE_KEY = '@alloservice_provider_';

async function apiCall(method: string, path: string, body?: unknown): Promise<{ ok: boolean; data: unknown }> {
  try {
    const base = getApiUrl();
    const url = new URL(path, base).toString();
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    return { ok: res.ok, data };
  } catch (e) {
    return { ok: false, data: { error: 'Erreur réseau. Vérifiez votre connexion.' } };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_KEY);
        if (stored) {
          const u: AuthUser = JSON.parse(stored);
          setUser(u);
          if (u.role === 'provider') {
            const { ok, data } = await apiCall('GET', `/api/provider-profile/${u.id}`);
            if (ok && (data as { profile: ProviderProfile }).profile) {
              setProviderProfile((data as { profile: ProviderProfile }).profile);
            } else {
              const pp = await AsyncStorage.getItem(PROVIDER_PROFILE_KEY + u.id);
              if (pp) setProviderProfile(JSON.parse(pp));
            }
          }
        }
      } catch {}
      setIsLoading(false);
    };
    load();
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      const adminUser: AuthUser = {
        id: 'admin-001', username: 'oumarvip', role: 'admin',
        firstName: 'Admin', lastName: 'AlloService',
        phone: '+225 00 00 00 00', email: 'admin@alloservice.ci',
        city: 'Abidjan', address: 'Plateau, Abidjan', createdAt: '2025-01-01',
      };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(adminUser));
      setUser(adminUser);
      return { success: true };
    }
    const { ok, data } = await apiCall('POST', '/api/auth/login', { username, password });
    if (!ok) {
      const d = data as { error?: string };
      return { success: false, error: d.error || 'Identifiants incorrects.' };
    }
    const d = data as { user: AuthUser };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(d.user));
    setUser(d.user);
    if (d.user.role === 'provider') {
      const { ok: pok, data: pd } = await apiCall('GET', `/api/provider-profile/${d.user.id}`);
      if (pok && (pd as { profile: ProviderProfile }).profile) {
        setProviderProfile((pd as { profile: ProviderProfile }).profile);
      }
    }
    return { success: true };
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    const { ok, data: respData } = await apiCall('POST', '/api/auth/register', data);
    if (!ok) {
      const d = respData as { error?: string };
      return { success: false, error: d.error || 'Erreur lors de la création du compte.' };
    }
    const d = respData as { user: AuthUser };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(d.user));
    setUser(d.user);
    if (data.role === 'provider') {
      const { ok: pok, data: pd } = await apiCall('GET', `/api/provider-profile/${d.user.id}`);
      if (pok && (pd as { profile: ProviderProfile }).profile) {
        setProviderProfile((pd as { profile: ProviderProfile }).profile);
      }
    }
    return { success: true };
  };

  const updateProviderProfile = async (profile: Partial<ProviderProfile>) => {
    if (!user) return;
    const merged = { ...(providerProfile || {}), ...profile } as ProviderProfile;
    const { ok, data } = await apiCall('POST', `/api/provider-profile/${user.id}`, merged);
    if (ok && (data as { profile: ProviderProfile }).profile) {
      setProviderProfile((data as { profile: ProviderProfile }).profile);
    } else {
      setProviderProfile(merged);
    }
    await AsyncStorage.setItem(PROVIDER_PROFILE_KEY + user.id, JSON.stringify(merged));
  };

  const updateUserProfile = async (updates: Partial<AuthUser>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    await apiCall('PATCH', `/api/auth/user/${user.id}`, updates);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    setUser(updated);
  };

  const setProviderStatus = async (status: ProviderStatus) => {
    await updateProviderProfile({ status });
  };

  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
    setProviderProfile(null);
  };

  const value = useMemo(() => ({
    user, providerProfile, isLoading, login, register,
    logout, updateProviderProfile, updateUserProfile, setProviderStatus,
  }), [user, providerProfile, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
