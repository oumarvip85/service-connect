import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { randomUUID } from "crypto";
import {
  getUsers, saveUsers, getProviderProfile, saveProviderProfile,
  getOrders, saveOrders,
  type StoredUser, type StoredProviderProfile,
} from "./data-store";

const ZONE_CENTER: Record<string, { lat: number; lng: number }> = {
  Cocody: { lat: 5.3500, lng: -3.9833 },
  Plateau: { lat: 5.3167, lng: -4.0333 },
  Yopougon: { lat: 5.3667, lng: -4.1000 },
  Adjamé: { lat: 5.3667, lng: -4.0333 },
  Abobo: { lat: 5.4333, lng: -4.0167 },
  Marcory: { lat: 5.2833, lng: -4.0167 },
  Treichville: { lat: 5.2833, lng: -4.0000 },
  Koumassi: { lat: 5.2833, lng: -3.9667 },
  "Port-Bouet": { lat: 5.2500, lng: -3.9167 },
  Bingerville: { lat: 5.3667, lng: -3.8833 },
  Attécoubé: { lat: 5.3500, lng: -4.0667 },
  "Grand-Bassam": { lat: 5.2000, lng: -3.7333 },
};

export async function registerRoutes(app: Express): Promise<Server> {

  app.get("/api/places/search", async (req: Request, res: Response) => {
    const { input, zone } = req.query as { input?: string; zone?: string };
    if (!input || input.trim().length < 2) {
      return res.json({ results: [] });
    }

    const key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
    if (!key) {
      return res.json({ results: [], error: "no_key" });
    }

    try {
      const center = (zone && ZONE_CENTER[zone]) || { lat: 5.3500, lng: -4.0000 };
      const query = zone
        ? `${input.trim()} ${zone} Abidjan Côte d'Ivoire`
        : `${input.trim()} Abidjan Côte d'Ivoire`;

      const params = new URLSearchParams({
        query,
        location: `${center.lat},${center.lng}`,
        radius: "20000",
        key,
        language: "fr",
        region: "ci",
      });
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?${params}`;
      const response = await fetch(url);
      const data = await response.json() as unknown;
      return res.json(data);
    } catch {
      return res.json({ results: [], error: "fetch_failed" });
    }
  });

  app.post("/api/auth/register", (req: Request, res: Response) => {
    const { username, password, role, firstName, lastName, phone, email, city, address, profilePhoto } = req.body;
    if (!username || !password || !role || !firstName || !lastName || !phone || !email || !city) {
      return res.status(400).json({ success: false, error: "Champs obligatoires manquants." });
    }
    const users = getUsers();
    const exists = users.find((u) =>
      u.username === username || u.phone === phone || u.email === email
    );
    if (exists) {
      return res.status(409).json({ success: false, error: "Un compte avec cet identifiant, email ou téléphone existe déjà." });
    }
    const newUser: StoredUser = {
      id: randomUUID(),
      username, password, role, firstName, lastName, phone, email,
      city, address: address || "",
      profilePhoto,
      createdAt: new Date().toISOString().split("T")[0],
      accountStatus: "actif",
    };
    users.push(newUser);
    saveUsers(users);
    const { password: _pw, ...userWithoutPw } = newUser;
    if (role === "provider") {
      saveProviderProfile(newUser.id, {
        userId: newUser.id,
        serviceType: "", serviceLocation: "", serviceCategory: "",
        yearsExperience: "", description: "", status: "offline",
        rating: 0, totalMissions: 0, totalRevenue: 0, skills: [],
        isProfileComplete: false,
      });
    }
    return res.json({ success: true, user: userWithoutPw });
  });

  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: "Identifiants manquants." });
    }
    const users = getUsers();
    const found = users.find((u) => u.username === username && u.password === password);
    if (!found) {
      return res.status(401).json({ success: false, error: "Identifiants incorrects. Veuillez réessayer." });
    }
    if (found.accountStatus === "suspendu") {
      return res.status(403).json({ success: false, error: "Votre compte est suspendu. Contactez le support." });
    }
    if (found.accountStatus === "banni") {
      return res.status(403).json({ success: false, error: "Votre compte a été banni définitivement." });
    }
    const { password: _pw, ...userWithoutPw } = found;
    return res.json({ success: true, user: userWithoutPw });
  });

  app.get("/api/auth/user/:id", (req: Request, res: Response) => {
    const users = getUsers();
    const found = users.find((u) => u.id === req.params.id);
    if (!found) return res.status(404).json({ error: "Utilisateur introuvable." });
    const { password: _pw, ...userWithoutPw } = found;
    return res.json({ user: userWithoutPw });
  });

  app.patch("/api/auth/user/:id", (req: Request, res: Response) => {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Utilisateur introuvable." });
    users[idx] = { ...users[idx], ...req.body, id: users[idx].id, password: users[idx].password };
    saveUsers(users);
    const { password: _pw, ...userWithoutPw } = users[idx];
    return res.json({ success: true, user: userWithoutPw });
  });

  app.get("/api/provider-profile/:userId", (req: Request, res: Response) => {
    const profile = getProviderProfile(req.params.userId);
    if (!profile) return res.status(404).json({ error: "Profil introuvable." });
    return res.json({ profile });
  });

  app.post("/api/provider-profile/:userId", (req: Request, res: Response) => {
    const existing = getProviderProfile(req.params.userId) ?? { userId: req.params.userId };
    const updated: StoredProviderProfile = { ...existing, ...req.body, userId: req.params.userId };
    saveProviderProfile(req.params.userId, updated);
    return res.json({ success: true, profile: updated });
  });

  app.get("/api/admin/users", (_req: Request, res: Response) => {
    const users = getUsers();
    const safe = users.map(({ password: _pw, ...u }) => u);
    return res.json({ users: safe });
  });

  app.patch("/api/admin/users/:id", (req: Request, res: Response) => {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Utilisateur introuvable." });
    users[idx] = { ...users[idx], ...req.body, id: users[idx].id, password: users[idx].password };
    saveUsers(users);
    const { password: _pw, ...userWithoutPw } = users[idx];
    return res.json({ success: true, user: userWithoutPw });
  });

  app.get("/api/providers", (_req: Request, res: Response) => {
    const users = getUsers();
    const providerUsers = users.filter((u) => u.role === "provider");
    const result = providerUsers.map((u) => {
      const profile = getProviderProfile(u.id) ?? {};
      const { password: _pw, ...userWithoutPw } = u;
      return { ...userWithoutPw, profile };
    });
    return res.json({ providers: result });
  });

  app.get("/api/orders", (_req: Request, res: Response) => {
    return res.json({ orders: getOrders() });
  });

  app.post("/api/orders", (req: Request, res: Response) => {
    const order = req.body;
    if (!order || !order.id) {
      return res.status(400).json({ error: "Commande invalide." });
    }
    const orders = getOrders();
    const idx = orders.findIndex((o) => o.id === order.id);
    if (idx >= 0) {
      orders[idx] = order;
    } else {
      orders.push(order);
    }
    saveOrders(orders);
    return res.json({ success: true, order });
  });

  app.patch("/api/orders/:id", (req: Request, res: Response) => {
    const orders = getOrders();
    const idx = orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Commande introuvable." });
    orders[idx] = { ...orders[idx], ...req.body, id: req.params.id };
    saveOrders(orders);
    return res.json({ success: true, order: orders[idx] });
  });

  const httpServer = createServer(app);
  return httpServer;
}
