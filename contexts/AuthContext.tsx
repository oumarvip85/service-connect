import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
const USERS_KEY = '@alloservice_users';
const PROVIDER_PROFILE_KEY = '@alloservice_provider_';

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
            const pp = await AsyncStorage.getItem(PROVIDER_PROFILE_KEY + u.id);
            if (pp) setProviderProfile(JSON.parse(pp));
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
    try {
      const usersRaw = await AsyncStorage.getItem(USERS_KEY);
      const users: Array<AuthUser & { password: string }> = usersRaw ? JSON.parse(usersRaw) : [];
      const found = users.find((u) => u.username === username && u.password === password);
      if (found) {
        if (found.accountStatus === 'suspendu') return { success: false, error: 'Votre compte est suspendu. Contactez le support.' };
        if (found.accountStatus === 'banni') return { success: false, error: 'Votre compte a été banni définitivement.' };
        const { password: _pw, ...userWithoutPw } = found;
        await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(userWithoutPw));
        let loadedProfile: ProviderProfile | null = null;
        if (userWithoutPw.role === 'provider') {
          const pp = await AsyncStorage.getItem(PROVIDER_PROFILE_KEY + userWithoutPw.id);
          if (pp) loadedProfile = JSON.parse(pp);
        }
        setUser(userWithoutPw);
        if (loadedProfile) setProviderProfile(loadedProfile);
        return { success: true };
      }
    } catch {}
    return { success: false, error: 'Identifiants incorrects. Veuillez réessayer.' };
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    try {
      const usersRaw = await AsyncStorage.getItem(USERS_KEY);
      const users: Array<AuthUser & { password: string }> = usersRaw ? JSON.parse(usersRaw) : [];
      const exists = users.find((u) => u.username === data.username || u.phone === data.phone || u.email === data.email);
      if (exists) return { success: false, error: 'Un compte avec cet identifiant, email ou téléphone existe déjà.' };
      const newUser: AuthUser & { password: string } = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
        username: data.username,
        role: data.role,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        email: data.email,
        password: data.password,
        profilePhoto: data.profilePhoto,
        city: data.city,
        address: data.address,
        createdAt: new Date().toISOString().split('T')[0],
      };
      users.push(newUser);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      const { password: _pw, ...userWithoutPw } = newUser;
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(userWithoutPw));
      setUser(userWithoutPw);
      if (data.role === 'provider') {
        const defaultProfile: ProviderProfile = {
          userId: newUser.id,
          serviceType: '', serviceLocation: '', serviceCategory: '',
          yearsExperience: '', description: '', status: 'offline',
          rating: 0, totalMissions: 0, totalRevenue: 0, skills: [],
          isProfileComplete: false,
        };
        await AsyncStorage.setItem(PROVIDER_PROFILE_KEY + newUser.id, JSON.stringify(defaultProfile));
        setProviderProfile(defaultProfile);
      }
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Erreur lors de la création du compte.' };
    }
  };

  const updateProviderProfile = async (profile: Partial<ProviderProfile>) => {
    if (!user) return;
    const updated = { ...(providerProfile || {}), ...profile } as ProviderProfile;
    await AsyncStorage.setItem(PROVIDER_PROFILE_KEY + user.id, JSON.stringify(updated));
    setProviderProfile(updated);
  };

  const updateUserProfile = async (data: Partial<AuthUser>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    setUser(updated);
    try {
      const usersRaw = await AsyncStorage.getItem(USERS_KEY);
      const users: Array<AuthUser & { password: string }> = usersRaw ? JSON.parse(usersRaw) : [];
      const idx = users.findIndex((u) => u.id === user.id);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...data };
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      }
    } catch {}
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
