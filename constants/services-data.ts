export interface ServiceCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  categoryId: string;
  basePrice: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: "nettoyage", label: "Nettoyage", icon: "sparkles", color: "#10B981", description: "Ménage, désinfection" },
  { id: "plomberie", label: "Plomberie", icon: "water", color: "#3B82F6", description: "Fuites, canalisations" },
  { id: "electricite", label: "Électricité", icon: "flash", color: "#F59E0B", description: "Pannes, installations" },
  { id: "bricolage", label: "Bricolage", icon: "construct", color: "#8B5CF6", description: "Réparations, montage" },
  { id: "climatisation", label: "Climatisation", icon: "thermometer", color: "#06B6D4", description: "Clim, froid" },
  { id: "informatique", label: "Informatique", icon: "laptop", color: "#14B8A6", description: "Dépannage, réseau" },
  { id: "beaute", label: "Beauté", icon: "cut", color: "#EC4899", description: "Coiffure, bien-être" },
  { id: "sante", label: "Santé", icon: "medkit", color: "#EF4444", description: "Soins à domicile" },
  { id: "garde", label: "Garde d'enfants", icon: "happy", color: "#E879F9", description: "Baby-sitting, nounou" },
  { id: "cuisine", label: "Cuisine", icon: "restaurant", color: "#F97316", description: "Chef, traiteur" },
  { id: "jardinage", label: "Jardinage", icon: "leaf", color: "#84CC16", description: "Tonte, entretien" },
  { id: "demenagement", label: "Déménagement", icon: "cube", color: "#A855F7", description: "Transport, manutention" },
  { id: "securite", label: "Sécurité", icon: "shield-checkmark", color: "#64748B", description: "Serrures, alarmes" },
  { id: "construction", label: "Construction", icon: "hammer", color: "#D97706", description: "Maçonnerie, rénovation" },
  { id: "automobile", label: "Automobile", icon: "car", color: "#B91C1C", description: "Mécanicien, lavage" },
  { id: "evenements", label: "Événements", icon: "camera", color: "#6366F1", description: "Photo, décoration" },
  { id: "professionnels", label: "Services Pro", icon: "briefcase", color: "#0EA5E9", description: "Compta, juridique" },
  { id: "divers", label: "Divers", icon: "apps", color: "#78716C", description: "Cours, coaching" },
];

export const SERVICE_ITEMS: ServiceItem[] = [
  { id: "n1", name: "Ménage à domicile", categoryId: "nettoyage", basePrice: "5 000" },
  { id: "n2", name: "Nettoyage après déménagement", categoryId: "nettoyage", basePrice: "20 000" },
  { id: "n3", name: "Nettoyage après chantier", categoryId: "nettoyage", basePrice: "30 000" },
  { id: "n4", name: "Nettoyage de bureaux", categoryId: "nettoyage", basePrice: "15 000" },
  { id: "n5", name: "Lavage de vitres", categoryId: "nettoyage", basePrice: "8 000" },
  { id: "n6", name: "Nettoyage de tapis et moquettes", categoryId: "nettoyage", basePrice: "10 000" },
  { id: "n7", name: "Nettoyage de canapés", categoryId: "nettoyage", basePrice: "12 000" },
  { id: "n8", name: "Désinfection de maison", categoryId: "nettoyage", basePrice: "15 000" },
  { id: "n9", name: "Nettoyage de matelas", categoryId: "nettoyage", basePrice: "8 000" },

  { id: "p1", name: "Débouchage canalisation", categoryId: "plomberie", basePrice: "10 000" },
  { id: "p2", name: "Réparation fuite d'eau", categoryId: "plomberie", basePrice: "12 000" },
  { id: "p3", name: "Installation robinetterie", categoryId: "plomberie", basePrice: "8 000" },
  { id: "p4", name: "Installation chauffe-eau", categoryId: "plomberie", basePrice: "25 000" },
  { id: "p5", name: "Réparation toilettes", categoryId: "plomberie", basePrice: "10 000" },
  { id: "p6", name: "Installation évier / lavabo", categoryId: "plomberie", basePrice: "15 000" },
  { id: "p7", name: "Réparation pompe à eau", categoryId: "plomberie", basePrice: "20 000" },

  { id: "e1", name: "Installation luminaires", categoryId: "electricite", basePrice: "8 000" },
  { id: "e2", name: "Réparation pannes électriques", categoryId: "electricite", basePrice: "12 000" },
  { id: "e3", name: "Installation prises électriques", categoryId: "electricite", basePrice: "5 000" },
  { id: "e4", name: "Installation tableau électrique", categoryId: "electricite", basePrice: "40 000" },
  { id: "e5", name: "Installation groupe électrogène", categoryId: "electricite", basePrice: "80 000" },
  { id: "e6", name: "Installation panneaux solaires", categoryId: "electricite", basePrice: "150 000" },
  { id: "e7", name: "Installation onduleur", categoryId: "electricite", basePrice: "20 000" },

  { id: "b1", name: "Montage meubles", categoryId: "bricolage", basePrice: "5 000" },
  { id: "b2", name: "Fixation TV murale", categoryId: "bricolage", basePrice: "8 000" },
  { id: "b3", name: "Installation rideaux", categoryId: "bricolage", basePrice: "5 000" },
  { id: "b4", name: "Réparation portes", categoryId: "bricolage", basePrice: "8 000" },
  { id: "b5", name: "Réparation serrures", categoryId: "bricolage", basePrice: "6 000" },
  { id: "b6", name: "Pose étagères", categoryId: "bricolage", basePrice: "5 000" },
  { id: "b7", name: "Travaux de peinture", categoryId: "bricolage", basePrice: "15 000" },

  { id: "c1", name: "Installation climatiseur", categoryId: "climatisation", basePrice: "25 000" },
  { id: "c2", name: "Réparation climatiseur", categoryId: "climatisation", basePrice: "20 000" },
  { id: "c3", name: "Recharge gaz clim", categoryId: "climatisation", basePrice: "15 000" },
  { id: "c4", name: "Entretien climatiseur", categoryId: "climatisation", basePrice: "10 000" },
  { id: "c5", name: "Réparation congélateur", categoryId: "climatisation", basePrice: "18 000" },
  { id: "c6", name: "Réparation réfrigérateur", categoryId: "climatisation", basePrice: "18 000" },

  { id: "i1", name: "Réparation ordinateur", categoryId: "informatique", basePrice: "10 000" },
  { id: "i2", name: "Installation logiciels", categoryId: "informatique", basePrice: "5 000" },
  { id: "i3", name: "Installation réseau WiFi", categoryId: "informatique", basePrice: "15 000" },
  { id: "i4", name: "Dépannage internet", categoryId: "informatique", basePrice: "8 000" },
  { id: "i5", name: "Configuration imprimante", categoryId: "informatique", basePrice: "5 000" },
  { id: "i6", name: "Réparation téléphone", categoryId: "informatique", basePrice: "8 000" },

  { id: "bw1", name: "Coiffure à domicile", categoryId: "beaute", basePrice: "5 000" },
  { id: "bw2", name: "Maquillage", categoryId: "beaute", basePrice: "8 000" },
  { id: "bw3", name: "Pose perruques", categoryId: "beaute", basePrice: "10 000" },
  { id: "bw4", name: "Pose faux cils", categoryId: "beaute", basePrice: "5 000" },
  { id: "bw5", name: "Manucure / pédicure", categoryId: "beaute", basePrice: "4 000" },
  { id: "bw6", name: "Massage à domicile", categoryId: "beaute", basePrice: "15 000" },
  { id: "bw7", name: "Soins du visage", categoryId: "beaute", basePrice: "10 000" },

  { id: "s1", name: "Infirmier à domicile", categoryId: "sante", basePrice: "5 000" },
  { id: "s2", name: "Prise de tension", categoryId: "sante", basePrice: "2 000" },
  { id: "s3", name: "Injection", categoryId: "sante", basePrice: "3 000" },
  { id: "s4", name: "Pansement", categoryId: "sante", basePrice: "3 000" },
  { id: "s5", name: "Garde malade", categoryId: "sante", basePrice: "8 000" },
  { id: "s6", name: "Kinésithérapie", categoryId: "sante", basePrice: "10 000" },

  { id: "g1", name: "Baby-sitting", categoryId: "garde", basePrice: "4 000" },
  { id: "g2", name: "Garde enfants soirée", categoryId: "garde", basePrice: "5 000" },
  { id: "g3", name: "Aide aux devoirs", categoryId: "garde", basePrice: "5 000" },
  { id: "g4", name: "Nounou", categoryId: "garde", basePrice: "50 000" },
  { id: "g5", name: "Accompagnement école", categoryId: "garde", basePrice: "3 000" },

  { id: "cu1", name: "Cuisinier à domicile", categoryId: "cuisine", basePrice: "15 000" },
  { id: "cu2", name: "Chef privé", categoryId: "cuisine", basePrice: "30 000" },
  { id: "cu3", name: "Préparation repas", categoryId: "cuisine", basePrice: "10 000" },
  { id: "cu4", name: "Traiteur événement", categoryId: "cuisine", basePrice: "50 000" },
  { id: "cu5", name: "Livraison repas maison", categoryId: "cuisine", basePrice: "3 000" },

  { id: "j1", name: "Tonte pelouse", categoryId: "jardinage", basePrice: "5 000" },
  { id: "j2", name: "Taille haies", categoryId: "jardinage", basePrice: "6 000" },
  { id: "j3", name: "Nettoyage jardin", categoryId: "jardinage", basePrice: "8 000" },
  { id: "j4", name: "Plantation arbres", categoryId: "jardinage", basePrice: "10 000" },
  { id: "j5", name: "Entretien jardin", categoryId: "jardinage", basePrice: "8 000" },
  { id: "j6", name: "Désherbage", categoryId: "jardinage", basePrice: "5 000" },

  { id: "d1", name: "Déménagement maison", categoryId: "demenagement", basePrice: "50 000" },
  { id: "d2", name: "Transport colis", categoryId: "demenagement", basePrice: "5 000" },
  { id: "d3", name: "Transport meubles", categoryId: "demenagement", basePrice: "20 000" },
  { id: "d4", name: "Location camion avec chauffeur", categoryId: "demenagement", basePrice: "30 000" },
  { id: "d5", name: "Manutention", categoryId: "demenagement", basePrice: "10 000" },

  { id: "sec1", name: "Ouverture porte", categoryId: "securite", basePrice: "10 000" },
  { id: "sec2", name: "Installation serrure", categoryId: "securite", basePrice: "15 000" },
  { id: "sec3", name: "Changement serrure", categoryId: "securite", basePrice: "12 000" },
  { id: "sec4", name: "Installation caméra", categoryId: "securite", basePrice: "40 000" },
  { id: "sec5", name: "Installation alarme", categoryId: "securite", basePrice: "50 000" },

  { id: "co1", name: "Maçonnerie", categoryId: "construction", basePrice: "30 000" },
  { id: "co2", name: "Carrelage", categoryId: "construction", basePrice: "25 000" },
  { id: "co3", name: "Plâtrage", categoryId: "construction", basePrice: "20 000" },
  { id: "co4", name: "Peinture bâtiment", categoryId: "construction", basePrice: "20 000" },
  { id: "co5", name: "Plafond décoratif", categoryId: "construction", basePrice: "30 000" },
  { id: "co6", name: "Pose pavés", categoryId: "construction", basePrice: "25 000" },

  { id: "a1", name: "Mécanicien à domicile", categoryId: "automobile", basePrice: "10 000" },
  { id: "a2", name: "Diagnostic voiture", categoryId: "automobile", basePrice: "8 000" },
  { id: "a3", name: "Vidange moteur", categoryId: "automobile", basePrice: "15 000" },
  { id: "a4", name: "Recharge batterie", categoryId: "automobile", basePrice: "5 000" },
  { id: "a5", name: "Lavage automobile", categoryId: "automobile", basePrice: "3 000" },

  { id: "ev1", name: "Photographe", categoryId: "evenements", basePrice: "30 000" },
  { id: "ev2", name: "Vidéaste", categoryId: "evenements", basePrice: "50 000" },
  { id: "ev3", name: "Décoration événement", categoryId: "evenements", basePrice: "40 000" },
  { id: "ev4", name: "Location matériel fête", categoryId: "evenements", basePrice: "25 000" },
  { id: "ev5", name: "DJ", categoryId: "evenements", basePrice: "80 000" },

  { id: "pr1", name: "Comptabilité", categoryId: "professionnels", basePrice: "20 000" },
  { id: "pr2", name: "Conseil juridique", categoryId: "professionnels", basePrice: "15 000" },
  { id: "pr3", name: "Assistance administrative", categoryId: "professionnels", basePrice: "10 000" },
  { id: "pr4", name: "Rédaction CV", categoryId: "professionnels", basePrice: "5 000" },
  { id: "pr5", name: "Traduction", categoryId: "professionnels", basePrice: "8 000" },

  { id: "dv1", name: "Cours particuliers", categoryId: "divers", basePrice: "5 000" },
  { id: "dv2", name: "Coach sportif", categoryId: "divers", basePrice: "10 000" },
  { id: "dv3", name: "Coach nutrition", categoryId: "divers", basePrice: "8 000" },
  { id: "dv4", name: "Dressage chien", categoryId: "divers", basePrice: "15 000" },
  { id: "dv5", name: "Achat et livraison courses", categoryId: "divers", basePrice: "3 000" },
];

export function getCategoryById(id: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((c) => c.id === id);
}

export function getServicesByCategory(categoryId: string): ServiceItem[] {
  return SERVICE_ITEMS.filter((s) => s.categoryId === categoryId);
}

export function getServiceById(id: string): ServiceItem | undefined {
  return SERVICE_ITEMS.find((s) => s.id === id);
}
