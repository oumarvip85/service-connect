export const ZONES = [
  "Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo",
  "Marcory", "Treichville", "Port-Bouët", "Attécoubé",
  "Koumassi", "Bingerville", "Grand-Bassam", "Toute la ville",
];

export const ZONE_COORDS: Record<string, { latitude: number; longitude: number }> = {
  "Cocody":         { latitude: 5.3490, longitude: -3.9890 },
  "Plateau":        { latitude: 5.3200, longitude: -4.0160 },
  "Yopougon":       { latitude: 5.3400, longitude: -4.0720 },
  "Adjamé":         { latitude: 5.3550, longitude: -4.0100 },
  "Abobo":          { latitude: 5.4040, longitude: -4.0130 },
  "Marcory":        { latitude: 5.2940, longitude: -3.9910 },
  "Treichville":    { latitude: 5.2960, longitude: -3.9880 },
  "Port-Bouët":     { latitude: 5.2540, longitude: -3.9270 },
  "Attécoubé":      { latitude: 5.3350, longitude: -4.0280 },
  "Koumassi":       { latitude: 5.2850, longitude: -3.9890 },
  "Bingerville":    { latitude: 5.3580, longitude: -3.8860 },
  "Grand-Bassam":   { latitude: 5.2020, longitude: -3.7390 },
  "Toute la ville": { latitude: 5.3200, longitude: -4.0160 },
};

export function getNearestZone(lat: number, lng: number): string {
  let nearest = "Plateau";
  let minDist = Infinity;
  for (const [zone, coords] of Object.entries(ZONE_COORDS)) {
    if (zone === "Toute la ville") continue;
    const dist = Math.sqrt(
      Math.pow(coords.latitude - lat, 2) + Math.pow(coords.longitude - lng, 2)
    );
    if (dist < minDist) { minDist = dist; nearest = zone; }
  }
  return nearest;
}

export function zoneDistancePx(zone1: string, zone2: string): number {
  const c1 = ZONE_COORDS[zone1];
  const c2 = ZONE_COORDS[zone2];
  if (!c1 || !c2) return 999;
  if (zone1 === "Toute la ville" || zone2 === "Toute la ville") return 0;
  return Math.sqrt(Math.pow(c1.latitude - c2.latitude, 2) + Math.pow(c1.longitude - c2.longitude, 2));
}
