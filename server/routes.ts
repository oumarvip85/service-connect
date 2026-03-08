import type { Express } from "express";
import { createServer, type Server } from "node:http";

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
  app.get("/api/places/autocomplete", async (req, res) => {
    const { input, zone } = req.query as { input?: string; zone?: string };
    if (!input || input.trim().length < 2) {
      return res.json({ predictions: [] });
    }

    const key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
    if (!key) {
      return res.json({ predictions: [], error: "no_key" });
    }

    try {
      const center = (zone && ZONE_CENTER[zone]) || { lat: 5.3500, lng: -4.0000 };
      const params = new URLSearchParams({
        input: input.trim(),
        location: `${center.lat},${center.lng}`,
        radius: "8000",
        key,
        language: "fr",
        components: "country:ci",
        types: "geocode",
      });
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params}`;
      const response = await fetch(url);
      const data = await response.json() as any;
      return res.json(data);
    } catch (err) {
      return res.json({ predictions: [], error: "fetch_failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
