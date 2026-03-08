import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "server", "data");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJson<T>(filename: string, defaultVal: T): T {
  ensureDir();
  const filePath = path.join(DATA_DIR, filename);
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    }
  } catch {}
  return defaultVal;
}

function writeJson<T>(filename: string, data: T): void {
  ensureDir();
  const filePath = path.join(DATA_DIR, filename);
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
}

export type StoredUser = {
  id: string;
  username: string;
  password: string;
  role: "client" | "provider";
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  profilePhoto?: string;
  city: string;
  address: string;
  createdAt: string;
  accountStatus?: "actif" | "suspendu" | "banni";
};

export type StoredProviderProfile = {
  userId: string;
  [key: string]: unknown;
};

export function getUsers(): StoredUser[] {
  return readJson<StoredUser[]>("users.json", []);
}

export function saveUsers(users: StoredUser[]): void {
  writeJson("users.json", users);
}

export function getProviderProfile(userId: string): StoredProviderProfile | null {
  const profiles = readJson<Record<string, StoredProviderProfile>>("provider-profiles.json", {});
  return profiles[userId] ?? null;
}

export function saveProviderProfile(userId: string, profile: StoredProviderProfile): void {
  const profiles = readJson<Record<string, StoredProviderProfile>>("provider-profiles.json", {});
  profiles[userId] = profile;
  writeJson("provider-profiles.json", profiles);
}

export type StoredOrder = {
  id: string;
  [key: string]: unknown;
};

export function getOrders(): StoredOrder[] {
  return readJson<StoredOrder[]>("orders.json", []);
}

export function saveOrders(orders: StoredOrder[]): void {
  writeJson("orders.json", orders);
}
