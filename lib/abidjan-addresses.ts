export type AddressEntryType = "avenue" | "boulevard" | "rue" | "quartier" | "landmark" | "route";

export interface AddressEntry {
  label: string;
  commune: string;
  type: AddressEntryType;
}

export const ABIDJAN_COMMUNES = [
  "Abobo", "Adjamé", "Anyama", "Attecoubé", "Bingerville",
  "Cocody", "Koumassi", "Marcory", "Plateau", "Port-Bouet",
  "Treichville", "Yopougon", "Grand-Bassam",
];

export const COMMUNE_COORDS: Record<string, { lat: number; lng: number }> = {
  Plateau:      { lat: 5.3167, lng: -4.0333 },
  Cocody:       { lat: 5.3500, lng: -3.9833 },
  Yopougon:     { lat: 5.3667, lng: -4.1000 },
  Adjamé:       { lat: 5.3667, lng: -4.0333 },
  Abobo:        { lat: 5.4333, lng: -4.0167 },
  Marcory:      { lat: 5.2833, lng: -4.0167 },
  Treichville:  { lat: 5.2833, lng: -4.0000 },
  Koumassi:     { lat: 5.2833, lng: -3.9667 },
  "Port-Bouet": { lat: 5.2500, lng: -3.9167 },
  Bingerville:  { lat: 5.3667, lng: -3.8833 },
  Attecoubé:    { lat: 5.3500, lng: -4.0667 },
  Anyama:       { lat: 5.5000, lng: -4.0500 },
  "Grand-Bassam": { lat: 5.2000, lng: -3.7333 },
};

const STREETS: AddressEntry[] = [
  // ── PLATEAU ──────────────────────────────────────────────────────────
  { label: "Avenue Chardy", commune: "Plateau", type: "avenue" },
  { label: "Avenue Noguès", commune: "Plateau", type: "avenue" },
  { label: "Avenue Lamblin", commune: "Plateau", type: "avenue" },
  { label: "Avenue Barbe", commune: "Plateau", type: "avenue" },
  { label: "Avenue Botreau-Roussel", commune: "Plateau", type: "avenue" },
  { label: "Avenue Terrasson de Fougères", commune: "Plateau", type: "avenue" },
  { label: "Avenue Franchet d'Espèrey", commune: "Plateau", type: "avenue" },
  { label: "Boulevard de la République", commune: "Plateau", type: "boulevard" },
  { label: "Boulevard Clozel", commune: "Plateau", type: "boulevard" },
  { label: "Boulevard Roume", commune: "Plateau", type: "boulevard" },
  { label: "Boulevard Angoulvant", commune: "Plateau", type: "boulevard" },
  { label: "Rue du Commerce", commune: "Plateau", type: "rue" },
  { label: "Rue Lecoeur", commune: "Plateau", type: "rue" },
  { label: "Rue du Docteur Crozet", commune: "Plateau", type: "rue" },
  { label: "Rue des Banques", commune: "Plateau", type: "rue" },
  { label: "Rue de la Cannelle", commune: "Plateau", type: "rue" },
  { label: "Rue de l'Hôtel de Ville", commune: "Plateau", type: "rue" },
  { label: "Rue Gourgas", commune: "Plateau", type: "rue" },

  // ── COCODY ───────────────────────────────────────────────────────────
  { label: "Boulevard de France", commune: "Cocody", type: "boulevard" },
  { label: "Boulevard Latrille", commune: "Cocody", type: "boulevard" },
  { label: "Boulevard de la Corniche", commune: "Cocody", type: "boulevard" },
  { label: "Boulevard de la Paix", commune: "Cocody", type: "boulevard" },
  { label: "Boulevard du Général de Gaulle", commune: "Cocody", type: "boulevard" },
  { label: "Boulevard Hassan II", commune: "Cocody", type: "boulevard" },
  { label: "Avenue Charles de Gaulle", commune: "Cocody", type: "avenue" },
  { label: "Avenue Jean-Paul II", commune: "Cocody", type: "avenue" },
  { label: "Avenue Docteur Jamot", commune: "Cocody", type: "avenue" },
  { label: "Avenue Christiani", commune: "Cocody", type: "avenue" },
  { label: "Avenue des Ambassadeurs", commune: "Cocody", type: "avenue" },
  { label: "Avenue Joseph Anoma", commune: "Cocody", type: "avenue" },
  { label: "Avenue Houphouët-Boigny Cocody", commune: "Cocody", type: "avenue" },
  { label: "Rue des Jardins", commune: "Cocody", type: "rue" },
  { label: "Rue des Combattants", commune: "Cocody", type: "rue" },
  { label: "Rue Merle", commune: "Cocody", type: "rue" },
  { label: "Rue Saintard", commune: "Cocody", type: "rue" },
  { label: "Rue Lepic", commune: "Cocody", type: "rue" },
  { label: "Rue du Docteur Schweitzer", commune: "Cocody", type: "rue" },
  { label: "Rue des Bougainvillées", commune: "Cocody", type: "rue" },
  { label: "Rue des Bâtisseurs", commune: "Cocody", type: "rue" },
  { label: "Rue des Lauriers", commune: "Cocody", type: "rue" },
  { label: "Rue des Manguiers", commune: "Cocody", type: "rue" },
  { label: "Rue de la Paix Riviera", commune: "Cocody", type: "rue" },
  { label: "Rue des Palmiers", commune: "Cocody", type: "rue" },
  { label: "Rue A48 Angré", commune: "Cocody", type: "rue" },
  { label: "Rue L26 Deux Plateaux", commune: "Cocody", type: "rue" },

  // ── YOPOUGON ─────────────────────────────────────────────────────────
  { label: "Boulevard du 7 Décembre", commune: "Yopougon", type: "boulevard" },
  { label: "Boulevard de Yopougon", commune: "Yopougon", type: "boulevard" },
  { label: "Boulevard des Martyrs", commune: "Yopougon", type: "boulevard" },
  { label: "Avenue Kigbafori Soro", commune: "Yopougon", type: "avenue" },
  { label: "Avenue Pierre et Marie Curie", commune: "Yopougon", type: "avenue" },
  { label: "Avenue Sikensi", commune: "Yopougon", type: "avenue" },
  { label: "Avenue Niangon", commune: "Yopougon", type: "avenue" },
  { label: "Avenue des Toits Rouges", commune: "Yopougon", type: "avenue" },
  { label: "Rue des Bois", commune: "Yopougon", type: "rue" },
  { label: "Rue des Cocotiers", commune: "Yopougon", type: "rue" },
  { label: "Rue des Fleurs", commune: "Yopougon", type: "rue" },
  { label: "Rue des Pins", commune: "Yopougon", type: "rue" },
  { label: "Rue des Marguerites", commune: "Yopougon", type: "rue" },
  { label: "Rue des Roses", commune: "Yopougon", type: "rue" },
  { label: "Rue Washington", commune: "Yopougon", type: "rue" },
  { label: "Rue Selmer", commune: "Yopougon", type: "rue" },
  { label: "Rue Banco", commune: "Yopougon", type: "rue" },

  // ── ABOBO ────────────────────────────────────────────────────────────
  { label: "Avenue Hamed Bakayoko", commune: "Abobo", type: "avenue" },
  { label: "Avenue Jean-Baptiste", commune: "Abobo", type: "avenue" },
  { label: "Avenue de la Liberté Abobo", commune: "Abobo", type: "avenue" },
  { label: "Avenue Abobo Baoulé", commune: "Abobo", type: "avenue" },
  { label: "Avenue des Pionniers", commune: "Abobo", type: "avenue" },
  { label: "Boulevard d'Abobo", commune: "Abobo", type: "boulevard" },
  { label: "Rue Ken Adamo", commune: "Abobo", type: "rue" },
  { label: "Rue des Écoles Abobo", commune: "Abobo", type: "rue" },
  { label: "Rue Sagbé", commune: "Abobo", type: "rue" },
  { label: "Rue Koweit", commune: "Abobo", type: "rue" },
  { label: "Rue Dokui", commune: "Abobo", type: "rue" },
  { label: "Rue des Bananiers Abobo", commune: "Abobo", type: "rue" },
  { label: "Rue d'Abobo Té", commune: "Abobo", type: "rue" },
  { label: "Route d'Anyama", commune: "Abobo", type: "route" },

  // ── ADJAMÉ ───────────────────────────────────────────────────────────
  { label: "Boulevard de la Paix Adjamé", commune: "Adjamé", type: "boulevard" },
  { label: "Boulevard de l'Indénié", commune: "Adjamé", type: "boulevard" },
  { label: "Avenue Nangui Abrogoua", commune: "Adjamé", type: "avenue" },
  { label: "Avenue des Martyrs", commune: "Adjamé", type: "avenue" },
  { label: "Rue du Marché Adjamé", commune: "Adjamé", type: "rue" },
  { label: "Rue de l'Indénié", commune: "Adjamé", type: "rue" },
  { label: "Rue du Commerce Adjamé", commune: "Adjamé", type: "rue" },
  { label: "Rue des Avocatiers", commune: "Adjamé", type: "rue" },
  { label: "Rue 220 Logements", commune: "Adjamé", type: "rue" },

  // ── MARCORY ──────────────────────────────────────────────────────────
  { label: "Boulevard de Marseille", commune: "Marcory", type: "boulevard" },
  { label: "Boulevard Valéry Giscard d'Estaing", commune: "Marcory", type: "boulevard" },
  { label: "Avenue Moossou", commune: "Marcory", type: "avenue" },
  { label: "Avenue de la Zone 4", commune: "Marcory", type: "avenue" },
  { label: "Rue des Planteurs", commune: "Marcory", type: "rue" },
  { label: "Rue des 12 Mètres", commune: "Marcory", type: "rue" },
  { label: "Rue Beauséjour", commune: "Marcory", type: "rue" },
  { label: "Rue des Bananiers Marcory", commune: "Marcory", type: "rue" },

  // ── TREICHVILLE ──────────────────────────────────────────────────────
  { label: "Boulevard Delafosse", commune: "Treichville", type: "boulevard" },
  { label: "Boulevard des Forces Armées", commune: "Treichville", type: "boulevard" },
  { label: "Avenue 13", commune: "Treichville", type: "avenue" },
  { label: "Avenue 17", commune: "Treichville", type: "avenue" },
  { label: "Avenue 21", commune: "Treichville", type: "avenue" },
  { label: "Avenue 29", commune: "Treichville", type: "avenue" },
  { label: "Rue 12 Treichville", commune: "Treichville", type: "rue" },
  { label: "Rue du Marché de Treichville", commune: "Treichville", type: "rue" },

  // ── KOUMASSI ─────────────────────────────────────────────────────────
  { label: "Boulevard Koumassi", commune: "Koumassi", type: "boulevard" },
  { label: "Avenue de la Liberté Koumassi", commune: "Koumassi", type: "avenue" },
  { label: "Rue des Artisans", commune: "Koumassi", type: "rue" },
  { label: "Rue des Jardins Koumassi", commune: "Koumassi", type: "rue" },
  { label: "Rue des Pêcheurs Koumassi", commune: "Koumassi", type: "rue" },

  // ── PORT-BOUET ───────────────────────────────────────────────────────
  { label: "Boulevard du Port", commune: "Port-Bouet", type: "boulevard" },
  { label: "Boulevard de la Côtière", commune: "Port-Bouet", type: "boulevard" },
  { label: "Avenue de la Marine", commune: "Port-Bouet", type: "avenue" },
  { label: "Rue des Pêcheurs Port-Bouet", commune: "Port-Bouet", type: "rue" },
  { label: "Rue de Vridi", commune: "Port-Bouet", type: "rue" },

  // ── ATTECOUBÉ ────────────────────────────────────────────────────────
  { label: "Rue de la Cathédrale", commune: "Attecoubé", type: "rue" },
  { label: "Avenue de l'Épargne", commune: "Attecoubé", type: "avenue" },
  { label: "Rue des Missions", commune: "Attecoubé", type: "rue" },
  { label: "Boulevard des Partisans", commune: "Attecoubé", type: "boulevard" },

  // ── ANYAMA ───────────────────────────────────────────────────────────
  { label: "Avenue des Gendarmes Anyama", commune: "Anyama", type: "avenue" },
  { label: "Rue du Marché Anyama", commune: "Anyama", type: "rue" },

  // ── BINGERVILLE ──────────────────────────────────────────────────────
  { label: "Route de Bingerville", commune: "Bingerville", type: "route" },
  { label: "Avenue du Jardin Botanique", commune: "Bingerville", type: "avenue" },
  { label: "Rue des Fonctionnaires Bingerville", commune: "Bingerville", type: "rue" },

  // ── GRAND-BASSAM ─────────────────────────────────────────────────────
  { label: "Boulevard du Bord de Mer", commune: "Grand-Bassam", type: "boulevard" },
  { label: "Avenue de France Grand-Bassam", commune: "Grand-Bassam", type: "avenue" },
  { label: "Rue des Pêcheurs Grand-Bassam", commune: "Grand-Bassam", type: "rue" },
  { label: "Avenue du Commerce Grand-Bassam", commune: "Grand-Bassam", type: "avenue" },
];

const LANDMARKS: AddressEntry[] = [
  // Marchés
  { label: "Marché d'Adjamé", commune: "Adjamé", type: "landmark" },
  { label: "Marché de Treichville", commune: "Treichville", type: "landmark" },
  { label: "Marché de Cocody", commune: "Cocody", type: "landmark" },
  { label: "Marché d'Abobo", commune: "Abobo", type: "landmark" },
  { label: "Marché de Yopougon", commune: "Yopougon", type: "landmark" },
  { label: "Marché de Koumassi", commune: "Koumassi", type: "landmark" },
  { label: "Marché de Marcory", commune: "Marcory", type: "landmark" },
  { label: "Grand Marché de Bouaké", commune: "Plateau", type: "landmark" },
  // Hôpitaux
  { label: "CHU de Cocody", commune: "Cocody", type: "landmark" },
  { label: "CHU de Treichville", commune: "Treichville", type: "landmark" },
  { label: "Hôpital général d'Abobo", commune: "Abobo", type: "landmark" },
  { label: "Hôpital de Yopougon", commune: "Yopougon", type: "landmark" },
  { label: "Polyclinique Sainte Anne-Marie", commune: "Cocody", type: "landmark" },
  { label: "Clinique du Plateau", commune: "Plateau", type: "landmark" },
  // Transport
  { label: "Aéroport Félix Houphouët-Boigny", commune: "Port-Bouet", type: "landmark" },
  { label: "Gare d'Adjamé", commune: "Adjamé", type: "landmark" },
  { label: "Gare de Treichville", commune: "Treichville", type: "landmark" },
  { label: "Terminal de Marcory", commune: "Marcory", type: "landmark" },
  // Centres commerciaux
  { label: "Playce Marcory", commune: "Marcory", type: "landmark" },
  { label: "Cap Sud", commune: "Marcory", type: "landmark" },
  { label: "Cosmos Yopougon", commune: "Yopougon", type: "landmark" },
  { label: "Sococé", commune: "Cocody", type: "landmark" },
  { label: "PlaYce Palmeraie", commune: "Cocody", type: "landmark" },
  { label: "Carrefour Akwaba", commune: "Yopougon", type: "landmark" },
  // Établissements
  { label: "Université FHB Cocody", commune: "Cocody", type: "landmark" },
  { label: "Palais de la Culture", commune: "Plateau", type: "landmark" },
  { label: "Stade Félix Houphouët-Boigny", commune: "Plateau", type: "landmark" },
  { label: "Institut National Polytechnique", commune: "Yopougon", type: "landmark" },
  // Quartiers notables
  { label: "Zone 4", commune: "Marcory", type: "quartier" },
  { label: "Zone C", commune: "Marcory", type: "quartier" },
  { label: "Riviera Golf", commune: "Cocody", type: "quartier" },
  { label: "Riviera 2", commune: "Cocody", type: "quartier" },
  { label: "Riviera 3", commune: "Cocody", type: "quartier" },
  { label: "Riviera 4", commune: "Cocody", type: "quartier" },
  { label: "Riviera Palmeraie", commune: "Cocody", type: "quartier" },
  { label: "Deux Plateaux Vallon", commune: "Cocody", type: "quartier" },
  { label: "Deux Plateaux 7ème Tranche", commune: "Cocody", type: "quartier" },
  { label: "Angré 8ème Tranche", commune: "Cocody", type: "quartier" },
  { label: "Blockhaus", commune: "Cocody", type: "quartier" },
  { label: "Bonoumin", commune: "Cocody", type: "quartier" },
  { label: "Cité des Arts", commune: "Cocody", type: "quartier" },
  { label: "Bietry Village", commune: "Marcory", type: "quartier" },
  { label: "Vridi Cité", commune: "Port-Bouet", type: "quartier" },
  { label: "Niangon Nord", commune: "Yopougon", type: "quartier" },
  { label: "Niangon Sud", commune: "Yopougon", type: "quartier" },
  { label: "Selmer", commune: "Yopougon", type: "quartier" },
  { label: "Washington", commune: "Yopougon", type: "quartier" },
  { label: "Banco", commune: "Yopougon", type: "quartier" },
  { label: "Sagbé", commune: "Abobo", type: "quartier" },
  { label: "Koweit", commune: "Abobo", type: "quartier" },
  { label: "Dokui", commune: "Abobo", type: "quartier" },
  { label: "Abobo Gare", commune: "Abobo", type: "quartier" },
  { label: "Abobo Baoulé", commune: "Abobo", type: "quartier" },
  { label: "Abobo Té", commune: "Abobo", type: "quartier" },
  { label: "220 Logements", commune: "Adjamé", type: "quartier" },
  { label: "Williamsville", commune: "Adjamé", type: "quartier" },
  { label: "Attecoubé Résidentiel", commune: "Attecoubé", type: "quartier" },
];

export const ALL_ABIDJAN_ADDRESSES: AddressEntry[] = [...STREETS, ...LANDMARKS];

export function searchLocalAddresses(text: string, commune?: string): AddressEntry[] {
  const q = text.trim().toLowerCase();
  if (!q || q.length < 2) return [];

  const words = q.split(/\s+/).filter(Boolean);

  return ALL_ABIDJAN_ADDRESSES.filter((e) => {
    const label = e.label.toLowerCase();
    const matchesText = words.every((w) => label.includes(w));
    const matchesCommune = !commune || commune === "Toutes" || e.commune === commune;
    return matchesText && matchesCommune;
  });
}
