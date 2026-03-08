import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, Modal, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState, useRef, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import { saveOrder, ServiceOrder } from "@/lib/orders";
import { getApiUrl } from "@/lib/query-client";
import { useAuth } from "@/contexts/AuthContext";
import { AuthWall } from "./index";
import Colors from "@/constants/colors";
import { DEFAULT_WORKING_HOURS, DayKey } from "@/contexts/AuthContext";
import { SERVICE_CATEGORIES, getCategoryById } from "@/constants/services-data";
import { zoneDistancePx } from "@/constants/zones";

interface ProviderCard {
  id: string;
  name: string;
  zone: string;
  zoneDistance: number;
  proximityLabel: string;
  proximityColor: string;
  services: string[];
  rating: number;
  totalMissions: number;
}

const DAY_INDEX_TO_KEY: DayKey[] = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const DAY_LABELS: Record<DayKey, string> = {
  lundi: "Lun", mardi: "Mar", mercredi: "Mer", jeudi: "Jeu",
  vendredi: "Ven", samedi: "Sam", dimanche: "Dim",
};

const CI_CITIES = [
  "Abengourou", "Abidjan", "Aboisso", "Adzopé", "Agboville", "Anyama",
  "Bingerville", "Bocanda", "Bondoukou", "Bongouanou", "Bouaflé", "Bouaké",
  "Daloa", "Danané", "Daoukro", "Dimbokro", "Divo", "Duékoué",
  "Ferkessédougou", "Gagnoa", "Grand-Bassam", "Guiglo", "Issia",
  "Korhogo", "Lakota", "Logoualé", "Man", "Méagui", "Odienné",
  "San-Pédro", "Sassandra", "Séguéla", "Sinfra", "Soubré",
  "Tabou", "Tanda", "Tiassalé", "Touba", "Vavoua",
  "Yamoussoukro", "Zuénoula",
];

const MONTHS_FR = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const DAYS_FR = ["L", "M", "M", "J", "V", "S", "D"];

const PAYMENT_MODES = [
  { id: "wave", label: "Wave CI", icon: "phone-portrait" },
  { id: "orange", label: "Orange Money", icon: "phone-portrait" },
  { id: "mtn", label: "MTN MoMo", icon: "phone-portrait" },
  { id: "cash", label: "Espèces", icon: "cash" },
];

function buildCalendarDays(month: number, year: number) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const adjustedFirst = (firstDay + 6) % 7;
  const cells: (number | null)[] = [];
  for (let i = 0; i < adjustedFirst; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

function pad(n: number) { return n < 10 ? `0${n}` : `${n}`; }

type PlaceSuggestion = { main: string; secondary: string };

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Abidjan: { lat: 5.3500, lng: -4.0000 }, Yamoussoukro: { lat: 6.8200, lng: -5.2800 },
  Bouaké: { lat: 7.6900, lng: -5.0300 }, Korhogo: { lat: 9.4600, lng: -5.6300 },
  "San-Pédro": { lat: 4.7500, lng: -6.6400 }, Man: { lat: 7.4000, lng: -7.5500 },
  Daloa: { lat: 6.8900, lng: -6.4500 }, Gagnoa: { lat: 6.1300, lng: -5.9500 },
  Divo: { lat: 5.8400, lng: -5.3600 }, Abengourou: { lat: 6.7300, lng: -3.5000 },
  Bondoukou: { lat: 8.0400, lng: -2.8000 }, Soubré: { lat: 5.7800, lng: -6.5900 },
  Ferkessédougou: { lat: 9.5900, lng: -5.1900 }, "Grand-Bassam": { lat: 5.2000, lng: -3.7400 },
  Anyama: { lat: 5.5000, lng: -4.0500 }, Bingerville: { lat: 5.3600, lng: -3.8800 },
  Agboville: { lat: 5.9300, lng: -4.2200 }, Adzopé: { lat: 6.1000, lng: -3.8600 },
  Aboisso: { lat: 5.4700, lng: -3.2000 }, Sassandra: { lat: 4.9500, lng: -6.0900 },
  Odienné: { lat: 9.5000, lng: -7.5700 }, Séguéla: { lat: 7.9600, lng: -6.6700 },
  Touba: { lat: 8.2800, lng: -7.6900 }, Duékoué: { lat: 6.7400, lng: -7.3500 },
  Guiglo: { lat: 6.5400, lng: -7.5000 }, Danané: { lat: 7.2700, lng: -8.1500 },
  Tabou: { lat: 4.4200, lng: -7.3700 }, Sinfra: { lat: 6.6100, lng: -6.0300 },
  Bouaflé: { lat: 6.9900, lng: -5.7500 }, Issia: { lat: 6.4800, lng: -6.5800 },
  Tiassalé: { lat: 5.8900, lng: -4.8300 }, Dimbokro: { lat: 6.6500, lng: -4.7000 },
  Daoukro: { lat: 7.0700, lng: -3.9700 }, Bocanda: { lat: 7.0500, lng: -4.5100 },
  Bongouanou: { lat: 6.6400, lng: -4.2100 }, Tanda: { lat: 7.8000, lng: -3.1700 },
  Vavoua: { lat: 7.3800, lng: -6.4700 }, Zuénoula: { lat: 7.4000, lng: -6.0500 },
  Lakota: { lat: 5.8500, lng: -5.6800 }, Méagui: { lat: 5.3100, lng: -6.9700 },
  Logoualé: { lat: 7.1300, lng: -7.8900 },
};

const CI_BBOX = "-8.6026,4.3616,-2.4975,10.7411";

const STREET_KEYWORDS = /^(avenue|boulevard|rue|allée|allée|impasse|voie|passage|chemin|route|av\.|bd\.?|blvd\.?)\s/i;

type PhotonFeature = {
  properties: {
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    state?: string;
    county?: string;
    osm_key?: string;
    osm_value?: string;
  };
};

function parsePhotonFeature(f: PhotonFeature): { suggestion: PlaceSuggestion; dedupKey: string } | null {
  const p = f.properties;
  const isRoad = p.osm_key === "highway";
  const main = p.name || (p.housenumber ? `${p.housenumber} ${p.street}` : p.street) || "";
  if (!main) return null;
  const parts: string[] = [];
  if (!isRoad && p.street && p.name && p.name !== p.street) parts.push(p.street);
  if (p.district) parts.push(p.district);
  const locality = p.city || p.state;
  if (locality && locality !== p.district && locality !== "Côte d'Ivoire") parts.push(locality);
  const secondary = parts.join(", ");
  const dedupKey = isRoad ? `${main}||${p.district ?? ""}` : `${main}||${secondary}`;
  return { suggestion: { main, secondary }, dedupKey };
}

async function photonSearch(q: string, city: string, limit = 15): Promise<Array<{ suggestion: PlaceSuggestion; dedupKey: string }>> {
  const center = CITY_COORDS[city] ?? CITY_COORDS["Abidjan"];
  const p = new URLSearchParams({ q, lang: "fr", limit: String(limit), lat: String(center.lat), lon: String(center.lng), bbox: CI_BBOX });
  const res = await fetch(`https://photon.komoot.io/api/?${p}`, { headers: { "User-Agent": "AlloService/1.0" } });
  const data = await res.json() as { features?: PhotonFeature[] };
  const out: Array<{ suggestion: PlaceSuggestion; dedupKey: string }> = [];
  for (const f of data.features ?? []) {
    const r = parsePhotonFeature(f);
    if (r) out.push(r);
  }
  return out;
}

async function nominatimStreetSearch(street: string, city: string): Promise<PlaceSuggestion[]> {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?street=${encodeURIComponent(street)}&city=${encodeURIComponent(city)}&countrycodes=ci&format=json&limit=8&accept-language=fr`,
    { headers: { "User-Agent": "AlloService/1.0" } }
  );
  const data = await res.json() as Array<{ display_name: string }>;
  return (data ?? []).map((item) => {
    const parts = item.display_name.split(", ").filter((s) => s && !/^(Côte d'Ivoire|CI)$/i.test(s));
    return { main: parts[0] ?? "", secondary: parts.slice(1, 4).join(", ") };
  }).filter((s) => s.main);
}

async function fetchAddressSuggestionsPhoton(text: string, city: string): Promise<PlaceSuggestion[]> {
  const isStreetQuery = STREET_KEYWORDS.test(text.trim());

  const tasks: Array<Promise<Array<{ suggestion: PlaceSuggestion; dedupKey: string } | PlaceSuggestion>>> = [
    photonSearch(text, city, 20),
  ];

  if (isStreetQuery) {
    tasks.push(
      nominatimStreetSearch(text, city).then((arr) =>
        arr.map((s) => ({ suggestion: s, dedupKey: `${s.main}||${s.secondary}` }))
      )
    );
    tasks.push(
      photonSearch(`${text} ${city}`, city, 10)
    );
  }

  const results = await Promise.all(tasks);
  const seen = new Set<string>();
  const suggestions: PlaceSuggestion[] = [];

  for (const batch of results) {
    for (const item of batch) {
      const entry = "suggestion" in item ? item : { suggestion: item as PlaceSuggestion, dedupKey: `${(item as PlaceSuggestion).main}||${(item as PlaceSuggestion).secondary}` };
      if (!seen.has(entry.dedupKey)) {
        seen.add(entry.dedupKey);
        suggestions.push(entry.suggestion);
      }
    }
  }

  return suggestions.slice(0, 12);
}

async function googleNewPlacesAutocomplete(text: string, city: string, key: string): Promise<PlaceSuggestion[]> {
  const center = CITY_COORDS[city] ?? CITY_COORDS["Abidjan"];
  const body = {
    input: text,
    languageCode: "fr",
    regionCode: "CI",
    includedRegionCodes: ["ci"],
    locationBias: {
      circle: {
        center: { latitude: center.lat, longitude: center.lng },
        radius: 40000,
      },
    },
  };
  const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
    body: JSON.stringify(body),
  });
  const data = await res.json() as {
    error?: { status: string; message: string };
    suggestions?: Array<{
      placePrediction?: {
        structuredFormat?: {
          mainText?: { text: string };
          secondaryText?: { text: string };
        };
        text?: { text: string };
      };
      queryPrediction?: { text?: { text: string } };
    }>;
  };
  if (data.error || !data.suggestions) return [];
  const seen = new Set<string>();
  const results: PlaceSuggestion[] = [];
  for (const s of data.suggestions) {
    const pred = s.placePrediction;
    const query = s.queryPrediction;
    let main = "";
    let secondary = "";
    if (pred?.structuredFormat?.mainText?.text) {
      main = pred.structuredFormat.mainText.text;
      secondary = (pred.structuredFormat.secondaryText?.text ?? "")
        .replace(/,?\s*Côte d'Ivoire\s*/gi, "").trim();
    } else if (pred?.text?.text) {
      const parts = pred.text.text.split(",").map((p) => p.trim()).filter((p) => !/^(Côte d'Ivoire|CI)$/i.test(p));
      main = parts[0] ?? "";
      secondary = parts.slice(1).join(", ");
    } else if (query?.text?.text) {
      const parts = query.text.text.split(",").map((p) => p.trim()).filter((p) => !/^(Côte d'Ivoire|CI)$/i.test(p));
      main = parts[0] ?? "";
      secondary = parts.slice(1).join(", ");
    }
    if (main && !seen.has(main + secondary)) {
      seen.add(main + secondary);
      results.push({ main, secondary });
    }
  }
  return results;
}

function findNearestCity(lat: number, lng: number): string {
  let nearest = "Abidjan";
  let minDist = Infinity;
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    const d = (lat - coords.lat) ** 2 + (lng - coords.lng) ** 2;
    if (d < minDist) { minDist = d; nearest = city; }
  }
  return nearest;
}

async function reverseGeocodePhoton(lat: number, lng: number): Promise<{ address: string; detectedCity?: string }> {
  const res = await fetch(
    `https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}&lang=fr`,
    { headers: { "User-Agent": "AlloService/1.0" } }
  );
  const data = await res.json() as { features?: PhotonFeature[] };
  const feat = data.features?.[0];
  if (!feat) return { address: "" };
  const p = feat.properties;
  const parts: string[] = [];
  const isQuartierNum = (s?: string) => !!s?.match(/^Q\s*\d+$/i);

  if (p.housenumber && p.street && !isQuartierNum(p.street)) {
    parts.push(`${p.housenumber} ${p.street}`);
  } else if (p.street && !isQuartierNum(p.street)) {
    parts.push(p.street);
  } else if (p.name && !isQuartierNum(p.name)) {
    // Named landmark — use it as primary
    parts.push(p.name);
    if (p.street && isQuartierNum(p.street)) parts.push(p.street);
  } else if (p.street) {
    // Only quartier number available — try to include landmark for context
    const landmark = p.name && !isQuartierNum(p.name) ? ` · ${p.name}` : "";
    parts.push(`${p.street}${landmark}`);
  }
  if (p.district && !parts.join(" ").includes(p.district)) parts.push(p.district);

  const ciCityNorm = CI_CITIES.map((c) => c.toLowerCase());
  const candidates = [p.city, p.county, p.state].filter(Boolean) as string[];
  const detectedCity = candidates
    .map((c) => CI_CITIES[ciCityNorm.indexOf(c.toLowerCase())])
    .find(Boolean);

  return { address: parts.join(", "), detectedCity };
}

async function fetchAddressSuggestionsNominatim(text: string, city: string): Promise<PlaceSuggestion[]> {
  const queries = [`${text}, ${city}, Côte d'Ivoire`, `${text}, Côte d'Ivoire`];
  const seen = new Set<string>();
  const results: PlaceSuggestion[] = [];
  for (const q of queries) {
    if (results.length >= 8) break;
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=10&countrycodes=ci&accept-language=fr`,
      { headers: { "User-Agent": "AlloService/1.0" } }
    );
    const data = await res.json() as Array<{ display_name: string }>;
    for (const item of data ?? []) {
      const parts = item.display_name.split(", ").filter((s) => s && !/^(Côte d'Ivoire|CI)$/i.test(s));
      const main = parts[0] ?? "";
      const secondary = parts.slice(1, 4).join(", ");
      if (main && !seen.has(item.display_name)) {
        seen.add(item.display_name);
        results.push({ main, secondary });
      }
    }
  }
  return results;
}

export default function NewOrder() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string; categoryLabel?: string; serviceId?: string; serviceLabel?: string }>();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(params.category || "");
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState(params.categoryLabel || "");
  const [selectedServiceLabel, setSelectedServiceLabel] = useState(params.serviceLabel || "");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [addressSuggestions, setAddressSuggestions] = useState<Array<{ main: string; secondary: string }>>([]);
  const [selectedZone, setSelectedZone] = useState("");
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stepError, setStepError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [matchingProviders, setMatchingProviders] = useState<ProviderCard[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState<string>("");
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const [showCalendar, setShowCalendar] = useState(false);
  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getZoneDistance = (zone1: string, zone2: string): number => {
    return zoneDistancePx(zone1, zone2);
  };

  const getProviderMinDistance = (pp: any): number => {
    const zones: string[] = pp.serviceZones && pp.serviceZones.length > 0
      ? pp.serviceZones
      : [pp.serviceLocation ?? ""];
    return Math.min(...zones.map((z: string) => getZoneDistance(selectedZone, z)));
  };

  const getProviderPrimaryZone = (pp: any): string => {
    const zones: string[] = pp.serviceZones && pp.serviceZones.length > 0
      ? pp.serviceZones
      : [pp.serviceLocation ?? ""];
    let best = zones[0];
    let bestDist = getZoneDistance(selectedZone, zones[0]);
    for (const z of zones.slice(1)) {
      const d = getZoneDistance(selectedZone, z);
      if (d < bestDist) { bestDist = d; best = z; }
    }
    return best;
  };

  const getProximityInfo = (dist: number): { label: string; color: string } => {
    if (dist === 0) return { label: "Même zone", color: Colors.success };
    if (dist < 0.05) return { label: "Zone proche", color: Colors.primary };
    if (dist < 0.12) return { label: "Zone voisine", color: Colors.accent };
    return { label: "Zone éloignée", color: Colors.light.textTertiary };
  };

  const loadProviders = async () => {
    if (!selectedCategory || !selectedZone) return;
    setLoadingProviders(true);
    try {
      const base = getApiUrl();
      const res = await fetch(new URL("/api/providers", base).toString());
      const data = await res.json() as { providers?: any[] };
      const allProviders: any[] = data.providers ?? [];

      const cards: ProviderCard[] = [];
      for (const u of allProviders) {
        try {
          const pp = u.profile ?? {};
          const hasService =
            pp.services?.some((s: any) => s.categoryId === selectedCategory) ||
            pp.serviceCategory === selectedCategory;
          if (!hasService) continue;
          if (pp.isProfileComplete === false) continue;

          const matchingServices: string[] =
            pp.services
              ?.filter((s: any) => s.categoryId === selectedCategory)
              .map((s: any) => s.serviceName) ??
            (pp.serviceType ? [pp.serviceType] : ["Service général"]);

          const primaryZone = getProviderPrimaryZone(pp);
          const dist = getProviderMinDistance(pp);
          const { label, color } = getProximityInfo(dist);
          const allZones: string[] = pp.serviceZones && pp.serviceZones.length > 0 ? pp.serviceZones : [pp.serviceLocation ?? ""];

          cards.push({
            id: u.id,
            name: `${u.firstName} ${u.lastName}`,
            zone: allZones.length > 1 ? allZones.join(", ") : primaryZone,
            zoneDistance: dist,
            proximityLabel: label,
            proximityColor: color,
            services: matchingServices,
            rating: pp.rating ?? 0,
            totalMissions: pp.totalMissions ?? 0,
          });
        } catch {}
      }

      cards.sort((a, b) => a.zoneDistance - b.zoneDistance);
      setMatchingProviders(cards);
    } catch {}
    setLoadingProviders(false);
  };

  useEffect(() => {
    if (step === 3) {
      loadProviders();
    }
  }, [step]);

  const fetchAddressSuggestions = (text: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.length < 2) { setAddressSuggestions([]); setLoadingSuggestions(false); return; }
    setLoadingSuggestions(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const city = selectedZone || "Abidjan";
        const key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? "";

        const [googleResults, photonResults] = await Promise.all([
          key ? googleNewPlacesAutocomplete(text, city, key).catch(() => [] as PlaceSuggestion[]) : Promise.resolve([] as PlaceSuggestion[]),
          fetchAddressSuggestionsPhoton(text, city).catch(() => [] as PlaceSuggestion[]),
        ]);

        const seen = new Set<string>();
        const merged: PlaceSuggestion[] = [];
        for (const s of [...googleResults, ...photonResults]) {
          const k = s.main + "||" + s.secondary;
          if (!seen.has(k)) { seen.add(k); merged.push(s); }
        }

        if (merged.length > 0) {
          setAddressSuggestions(merged.slice(0, 12));
          setLoadingSuggestions(false);
          return;
        }

        const nominatim = await fetchAddressSuggestionsNominatim(text, city);
        setAddressSuggestions(nominatim);
      } catch {
        setAddressSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 350);
  };

  const handleAddressChange = (text: string) => {
    setAddress(text);
    fetchAddressSuggestions(text);
  };

  const selectAddress = (suggestion: { main: string; secondary: string }) => {
    const full = suggestion.secondary ? `${suggestion.main}, ${suggestion.secondary}` : suggestion.main;
    setAddress(full);
    setAddressSuggestions([]);
    setLoadingSuggestions(false);
  };

  const handleUseCurrentLocation = async () => {
    setGpsLoading(true);
    const doReverse = async (lat: number, lng: number) => {
      const { address: addr, detectedCity } = await reverseGeocodePhoton(lat, lng);
      const city = detectedCity ?? findNearestCity(lat, lng);
      if (city) setSelectedZone(city);
      if (addr) { setAddress(addr); setAddressSuggestions([]); }
      setGpsLoading(false);
    };
    try {
      if (Platform.OS === "web") {
        navigator.geolocation.getCurrentPosition(
          (pos) => doReverse(pos.coords.latitude, pos.coords.longitude).catch(() => setGpsLoading(false)),
          () => setGpsLoading(false),
          { timeout: 10000 }
        );
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") { setGpsLoading(false); return; }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        await doReverse(loc.coords.latitude, loc.coords.longitude);
      }
    } catch { setGpsLoading(false); }
  };

  const selectDay = (day: number) => {
    setScheduledDate(`${pad(day)}/${pad(calMonth + 1)}/${calYear}`);
    setShowCalendar(false);
  };

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
  };

  const isPastDay = (day: number) => {
    const d = new Date(calYear, calMonth, day);
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return d < t;
  };

  const calDays = buildCalendarDays(calMonth, calYear);

  if (!user) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>Nouvelle demande</Text>
        </LinearGradient>
        <AuthWall message="Connectez-vous pour passer une commande de service." />
      </View>
    );
  }

  const handleContinue = () => {
    setStepError("");
    if (step === 1) {
      if (!selectedCategory) { setStepError("Veuillez sélectionner une catégorie de service."); return; }
    }
    if (step === 2) {
      if (!description.trim()) { setStepError("Veuillez décrire votre besoin."); return; }
      if (!address.trim()) { setStepError("Veuillez indiquer votre adresse."); return; }
      if (!selectedZone) { setStepError("Veuillez sélectionner une ville."); return; }
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    setStepError("");
    if (!paymentMode) { setStepError("Veuillez choisir un mode de paiement."); return; }
    setIsLoading(true);
    try {
      const now = new Date();
      const id = now.getTime().toString() + Math.random().toString(36).substr(2, 9);
      const selectedProvider = matchingProviders.find((p) => p.id === selectedProviderId);
      const order: ServiceOrder = {
        id,
        clientId: user!.id,
        clientName: `${user!.firstName} ${user!.lastName}`,
        clientPhone: (user as any).phone,
        serviceCategory: selectedCategory,
        categoryLabel: selectedCategoryLabel,
        serviceName: selectedServiceLabel || undefined,
        description,
        address,
        zone: selectedZone,
        scheduledDate: scheduledDate || undefined,
        scheduledTime: scheduledTime || undefined,
        paymentMode,
        status: "pending",
        createdAt: now.toISOString(),
        selectedProviderId: selectedProviderId || undefined,
        selectedProviderName: selectedProvider?.name || undefined,
      };
      await saveOrder(order);
    } catch {
      setStepError("Erreur lors de l'envoi. Veuillez réessayer.");
      setIsLoading(false);
      return;
    }
    setIsLoading(false);
    setSubmitted(true);
  };

  const STEPS = ["Service", "Détails", "Prestataires", "Paiement"];

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={72} color={Colors.primary} />
        </View>
        <Text style={styles.successTitle}>Demande envoyée !</Text>
        <Text style={styles.successText}>
          {`Votre demande de ${selectedCategoryLabel} à ${selectedZone} a bien été soumise.\n\nUn prestataire va vous contacter très prochainement.`}
        </Text>
        <TouchableOpacity style={styles.successBtn} onPress={() => router.replace("/(client)/orders")}>
          <Ionicons name="list" size={18} color="#FFF" />
          <Text style={styles.successBtnText}>Voir mes commandes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.successBtnOutline} onPress={() => router.replace("/(client)")}>
          <Text style={styles.successBtnOutlineText}>Retour à l'accueil</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nouvelle demande</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.stepsRow}>
          {STEPS.map((s, i) => (
            <View key={i} style={styles.stepItem}>
              <View style={[styles.stepDot, i + 1 <= step && styles.stepDotActive]}>
                {i + 1 < step ? (
                  <Ionicons name="checkmark" size={12} color="#FFF" />
                ) : (
                  <Text style={styles.stepDotText}>{i + 1}</Text>
                )}
              </View>
              <Text style={[styles.stepLabel, i + 1 <= step && styles.stepLabelActive]}>{s}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>
              {selectedServiceLabel ? "Service sélectionné" : "Choisissez une catégorie"}
            </Text>
            {selectedServiceLabel ? (
              <View style={styles.serviceConfirmCard}>
                <View style={[styles.serviceConfirmIcon, { backgroundColor: (getCategoryById(selectedCategory)?.color ?? Colors.primary) + "20" }]}>
                  <Ionicons name={(getCategoryById(selectedCategory)?.icon ?? "apps") as any} size={32} color={getCategoryById(selectedCategory)?.color ?? Colors.primary} />
                </View>
                <Text style={styles.serviceConfirmCategory}>{selectedCategoryLabel}</Text>
                <Text style={styles.serviceConfirmName}>{selectedServiceLabel}</Text>
                <TouchableOpacity
                  style={styles.serviceChangeBtn}
                  onPress={() => router.back()}
                >
                  <Ionicons name="arrow-back" size={16} color={Colors.primary} />
                  <Text style={styles.serviceChangeBtnText}>Changer de prestation</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.categoriesGrid}>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.catCard, selectedCategory === cat.id && { backgroundColor: cat.color }]}
                      onPress={() => { setSelectedCategory(cat.id); setSelectedCategoryLabel(cat.label); setSelectedServiceLabel(""); }}
                    >
                      <Ionicons name={cat.icon as any} size={22} color={selectedCategory === cat.id ? "#FFF" : cat.color} />
                      <Text style={[styles.catLabel, selectedCategory === cat.id && styles.catLabelActive]}>{cat.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Détails de votre demande</Text>

            <Text style={styles.fieldLabel}>Description du problème *</Text>
            <TextInput
              style={styles.textarea}
              placeholder="Décrivez en détail votre besoin..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
              maxLength={500}
            />
            <Text style={styles.fieldHint}>{description.length}/500 caractères</Text>

            <Text style={styles.fieldLabel}>Ville *</Text>
            <TouchableOpacity
              style={[styles.inputWrap, { justifyContent: "space-between" }]}
              onPress={() => { setCitySearch(""); setShowCityPicker(true); }}
              activeOpacity={0.7}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
                <Ionicons name="business-outline" size={18} color={selectedZone ? Colors.primary : "#9CA3AF"} />
                <Text style={[styles.input, { paddingVertical: 0, color: selectedZone ? "#1F2937" : "#9CA3AF" }]} numberOfLines={1}>
                  {selectedZone || "Sélectionner une ville"}
                </Text>
              </View>
              <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
            </TouchableOpacity>

            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16, marginBottom: 6 }}>
              <Text style={[styles.fieldLabel, { marginTop: 0, marginBottom: 0 }]}>Adresse exacte *</Text>
              <TouchableOpacity
                style={styles.gpsPillBtn}
                onPress={handleUseCurrentLocation}
                disabled={gpsLoading}
                activeOpacity={0.7}
              >
                {gpsLoading
                  ? <ActivityIndicator size="small" color={Colors.primary} style={{ marginRight: 4 }} />
                  : <Ionicons name="navigate" size={13} color={Colors.primary} style={{ marginRight: 4 }} />}
                <Text style={styles.gpsPillText}>{gpsLoading ? "Localisation..." : "Ma position"}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="location-outline" size={18} color="#9CA3AF" />
              <TextInput
                style={styles.input}
                placeholder={selectedZone ? `Adresse à ${selectedZone}` : "Sélectionnez d'abord une ville"}
                placeholderTextColor="#9CA3AF"
                value={address}
                onChangeText={handleAddressChange}
                editable={!!selectedZone || gpsLoading}
              />
              {address.length > 0 && (
                <TouchableOpacity onPress={() => { setAddress(""); setAddressSuggestions([]); }}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
            {/Q\s*\d+/i.test(address) && (
              <View style={styles.gpsImpreciseHint}>
                <Ionicons name="information-circle-outline" size={13} color={Colors.warning} />
                <Text style={styles.gpsImpreciseText}>
                  Adresse GPS approximative — précisez une rue ou un repère si possible
                </Text>
              </View>
            )}
            {address.length >= 3 && !!selectedZone && (
              <View style={styles.suggestionBox}>
                {loadingSuggestions ? (
                  <View style={styles.suggestionLoading}>
                    <ActivityIndicator size="small" color={Colors.primary} />
                    <Text style={styles.suggestionLoadingText}>
                      Recherche à {selectedZone}...
                    </Text>
                  </View>
                ) : (
                  <>
                    {addressSuggestions.length > 0 && (
                      <View style={styles.suggestionHeaderRow}>
                        <Ionicons name="search" size={12} color="#9CA3AF" />
                        <Text style={styles.suggestionHeader}>
                          {addressSuggestions.length} résultat{addressSuggestions.length > 1 ? "s" : ""} — {selectedZone}
                        </Text>
                      </View>
                    )}
                    <ScrollView
                      style={{ maxHeight: 340 }}
                      keyboardShouldPersistTaps="handled"
                      nestedScrollEnabled
                      showsVerticalScrollIndicator={false}
                    >
                      {addressSuggestions.map((s, i) => (
                        <TouchableOpacity
                          key={i}
                          style={styles.suggestionItem}
                          onPress={() => selectAddress(s)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.suggestionIconWrap}>
                            <Ionicons name="location" size={16} color={Colors.primary} />
                          </View>
                          <View style={styles.suggestionTexts}>
                            <Text style={styles.suggestionMain} numberOfLines={1}>{s.main}</Text>
                            {!!s.secondary && (
                              <Text style={styles.suggestionSub} numberOfLines={1}>{s.secondary}</Text>
                            )}
                          </View>
                          <Ionicons name="return-up-back-outline" size={14} color="#D1D5DB" />
                        </TouchableOpacity>
                      ))}
                      <TouchableOpacity
                        style={[styles.suggestionItem, { borderBottomWidth: 0, backgroundColor: "#F9FAFB" }]}
                        onPress={() => selectAddress({ main: address.trim(), secondary: selectedZone })}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.suggestionIconWrap, { backgroundColor: "#E5E7EB" }]}>
                          <Ionicons name="pencil" size={14} color="#6B7280" />
                        </View>
                        <View style={styles.suggestionTexts}>
                          <Text style={[styles.suggestionMain, { color: "#374151" }]} numberOfLines={1}>
                            Utiliser "{address.trim()}"
                          </Text>
                          <Text style={styles.suggestionSub}>Adresse saisie manuellement</Text>
                        </View>
                      </TouchableOpacity>
                    </ScrollView>
                  </>
                )}
              </View>
            )}

            <Text style={styles.fieldLabel}>Date souhaitée (optionnel)</Text>
            <TouchableOpacity style={styles.inputWrap} onPress={() => setShowCalendar(true)} activeOpacity={0.7}>
              <Ionicons name="calendar-outline" size={18} color={scheduledDate ? Colors.primary : "#9CA3AF"} />
              <Text style={[styles.input, { color: scheduledDate ? "#1F2937" : "#9CA3AF", paddingVertical: 0 }]}>
                {scheduledDate || "Choisir une date"}
              </Text>
              {scheduledDate ? (
                <TouchableOpacity onPress={() => setScheduledDate("")}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              ) : (
                <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
              )}
            </TouchableOpacity>

            <Text style={styles.fieldLabel}>Heure souhaitée (optionnel)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="time-outline" size={18} color="#9CA3AF" />
              <TextInput
                style={styles.input}
                placeholder="Ex: 14:00"
                placeholderTextColor="#9CA3AF"
                value={scheduledTime}
                onChangeText={setScheduledTime}
                keyboardType="numbers-and-punctuation"
              />
            </View>

            {/* Availability card */}
            {(() => {
              const keys: DayKey[] = ["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];
              const wh = DEFAULT_WORKING_HOURS;

              let alertType: "ok" | "warn" | "off" | null = null;
              let alertMsg = "";
              if (scheduledDate) {
                const parts = scheduledDate.split("/");
                if (parts.length === 3) {
                  const d = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
                  const dayKey = DAY_INDEX_TO_KEY[d.getDay()];
                  const daySched = wh[dayKey];
                  if (!daySched.enabled) {
                    alertType = "off";
                    alertMsg = `Les prestataires ne travaillent généralement pas le ${dayKey}. Votre demande sera traitée le prochain jour ouvrable.`;
                  } else if (scheduledTime) {
                    const [rh, rm] = scheduledTime.split(":").map(Number);
                    const [sh, sm] = daySched.start.split(":").map(Number);
                    const [eh, em] = daySched.end.split(":").map(Number);
                    const t = rh * 60 + (rm || 0);
                    const s = sh * 60 + sm;
                    const e = eh * 60 + em;
                    if (t < s || t > e) {
                      alertType = "warn";
                      alertMsg = `En dehors des heures d'activité (${daySched.start} – ${daySched.end}). Un prestataire vous contactera dès l'ouverture.`;
                    } else {
                      alertType = "ok";
                      alertMsg = `Créneau disponible — prestataires actifs de ${daySched.start} à ${daySched.end} ce jour.`;
                    }
                  } else {
                    alertType = "ok";
                    alertMsg = `Prestataires disponibles ce ${dayKey} de ${daySched.start} à ${daySched.end}.`;
                  }
                }
              }

              return (
                <View style={styles.availCard}>
                  <Text style={styles.availTitle}>Disponibilités des prestataires</Text>
                  <View style={styles.availGrid}>
                    {keys.map((k) => {
                      const active = wh[k].enabled;
                      return (
                        <View key={k} style={styles.availDayCol}>
                          <View style={[styles.availDayBadge, active ? styles.availDayBadgeOn : styles.availDayBadgeOff]}>
                            <Text style={[styles.availDayLabel, active ? styles.availDayLabelOn : styles.availDayLabelOff]}>
                              {DAY_LABELS[k]}
                            </Text>
                          </View>
                          {active && (
                            <Text style={styles.availHours}>{wh[k].start.slice(0,5).replace(":","h")}{"\n"}{wh[k].end.slice(0,5).replace(":","h")}</Text>
                          )}
                        </View>
                      );
                    })}
                  </View>
                  {alertType && (
                    <View style={[styles.availAlert, alertType === "ok" ? styles.availAlertOk : alertType === "warn" ? styles.availAlertWarn : styles.availAlertOff]}>
                      <Ionicons
                        name={alertType === "ok" ? "checkmark-circle" : alertType === "warn" ? "warning" : "close-circle"}
                        size={15}
                        color={alertType === "ok" ? "#065F46" : alertType === "warn" ? "#92400E" : "#991B1B"}
                      />
                      <Text style={[styles.availAlertText, alertType === "ok" ? styles.availAlertTextOk : alertType === "warn" ? styles.availAlertTextWarn : styles.availAlertTextOff]}>
                        {alertMsg}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })()}
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Choisir un prestataire</Text>
            <View style={styles.zoneInfoBanner}>
              <Ionicons name="location" size={14} color={Colors.primary} />
              <Text style={styles.zoneInfoText}>
                Prestataires disponibles pour <Text style={{ fontWeight: "700" }}>{selectedCategoryLabel}</Text> à <Text style={{ fontWeight: "700" }}>{selectedZone}</Text>, triés du plus proche au plus éloigné
              </Text>
            </View>

            {loadingProviders ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator color={Colors.primary} />
                <Text style={styles.loadingText}>Recherche de prestataires...</Text>
              </View>
            ) : matchingProviders.length === 0 ? (
              <View style={styles.emptyProviders}>
                <Ionicons name="search-outline" size={48} color="#D1D5DB" />
                <Text style={styles.emptyProvidersTitle}>Aucun prestataire trouvé</Text>
                <Text style={styles.emptyProvidersText}>
                  Aucun prestataire enregistré n'offre ce service pour le moment. Votre demande sera diffusée à tous les prestataires disponibles.
                </Text>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={[styles.noPreferenceBtn, !selectedProviderId && styles.noPreferenceBtnActive]}
                  onPress={() => setSelectedProviderId("")}
                  testID="no-preference-btn"
                >
                  <View style={[styles.noPreferenceRadio, !selectedProviderId && styles.noPreferenceRadioActive]}>
                    {!selectedProviderId && <View style={styles.noPreferenceRadioDot} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.noPreferenceLabel, !selectedProviderId && { color: Colors.primary }]}>
                      Aucune préférence
                    </Text>
                    <Text style={styles.noPreferenceSub}>Envoyer à tous les prestataires disponibles</Text>
                  </View>
                  {!selectedProviderId && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                </TouchableOpacity>

                {matchingProviders.map((p) => {
                  const isSelected = selectedProviderId === p.id;
                  const initials = p.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
                  const stars = Math.round(p.rating);
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.providerCard, isSelected && styles.providerCardActive]}
                      onPress={() => setSelectedProviderId(isSelected ? "" : p.id)}
                      testID={`provider-${p.id}`}
                    >
                      <View style={styles.providerCardTop}>
                        <View style={[styles.providerAvatar, isSelected && { backgroundColor: Colors.primary + "25" }]}>
                          <Text style={[styles.providerAvatarText, isSelected && { color: Colors.primary }]}>{initials}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.providerNameRow}>
                            <Text style={styles.providerName}>{p.name}</Text>
                            <View style={[styles.proximityBadge, { backgroundColor: p.proximityColor + "18" }]}>
                              <Text style={[styles.proximityText, { color: p.proximityColor }]}>{p.proximityLabel}</Text>
                            </View>
                          </View>
                          <View style={styles.providerZoneRow}>
                            <Ionicons name="location-outline" size={12} color="#9CA3AF" />
                            <Text style={styles.providerZone}>{p.zone}, Abidjan</Text>
                          </View>
                          {p.rating > 0 && (
                            <View style={styles.providerRatingRow}>
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Ionicons
                                  key={i}
                                  name={i < stars ? "star" : "star-outline"}
                                  size={12}
                                  color={i < stars ? Colors.accent : "#D1D5DB"}
                                />
                              ))}
                              <Text style={styles.providerRatingText}>{p.rating.toFixed(1)}</Text>
                              <Text style={styles.providerMissions}>· {p.totalMissions} missions</Text>
                            </View>
                          )}
                        </View>
                        {isSelected && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
                      </View>
                      <View style={styles.providerServicesRow}>
                        {p.services.slice(0, 3).map((s, i) => (
                          <View key={i} style={styles.serviceChip}>
                            <Text style={styles.serviceChipText} numberOfLines={1}>{s}</Text>
                          </View>
                        ))}
                        {p.services.length > 3 && (
                          <Text style={styles.moreServices}>+{p.services.length - 3}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </>
            )}
          </View>
        )}

        {step === 4 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Mode de paiement</Text>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Récapitulatif</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Service</Text>
                <Text style={styles.summaryVal}>{selectedCategoryLabel}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Ville</Text>
                <Text style={styles.summaryVal}>{selectedZone}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Prestataire</Text>
                <Text style={styles.summaryVal}>
                  {selectedProviderId
                    ? (matchingProviders.find((p) => p.id === selectedProviderId)?.name ?? "Sélectionné")
                    : "Aucune préférence"}
                </Text>
              </View>
              {(scheduledDate || scheduledTime) && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>Horaire</Text>
                  <Text style={styles.summaryVal}>{scheduledDate} {scheduledTime}</Text>
                </View>
              )}
            </View>

            <Text style={styles.fieldLabel}>Choisissez un mode de paiement *</Text>
            {PAYMENT_MODES.map((pm) => (
              <TouchableOpacity
                key={pm.id}
                style={[styles.paymentCard, paymentMode === pm.id && styles.paymentCardActive]}
                onPress={() => setPaymentMode(pm.id)}
              >
                <Ionicons name={pm.icon as any} size={22} color={paymentMode === pm.id ? Colors.primary : "#6B7280"} />
                <Text style={[styles.paymentLabel, paymentMode === pm.id && styles.paymentLabelActive]}>{pm.label}</Text>
                {paymentMode === pm.id && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} style={{ marginLeft: "auto" }} />}
              </TouchableOpacity>
            ))}

            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={16} color={Colors.primary} />
              <Text style={styles.infoText}>
                Le prix final sera communiqué par le prestataire avant le début de la prestation.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 + 8 : insets.bottom + 8 }]}>
        {stepError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color="#EF4444" />
            <Text style={styles.errorText}>{stepError}</Text>
          </View>
        ) : null}
        {step < 4 ? (
          <TouchableOpacity
            style={[styles.nextBtn, (!selectedCategory && step === 1) && styles.nextBtnDisabled]}
            onPress={handleContinue}
            disabled={step === 1 && !selectedCategory}
          >
            <Text style={styles.nextBtnText}>
              {step === 3 ? (selectedProviderId ? "Continuer avec ce prestataire" : "Continuer sans préférence") : "Continuer"}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, isLoading && styles.nextBtnDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? <ActivityIndicator size="small" color="#FFF" /> : <Ionicons name="send" size={18} color="#FFF" />}
            <Text style={styles.nextBtnText}>{isLoading ? "Envoi en cours..." : "Envoyer la demande"}</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={showCityPicker} transparent animationType="slide" onRequestClose={() => setShowCityPicker(false)}>
        <TouchableOpacity style={styles.calOverlay} activeOpacity={1} onPress={() => setShowCityPicker(false)}>
          <TouchableOpacity activeOpacity={1} style={[styles.calSheet, { maxHeight: "80%" }]}>
            <View style={styles.calHeader}>
              <Text style={styles.calMonthTitle}>Choisir une ville</Text>
              <TouchableOpacity onPress={() => setShowCityPicker(false)} style={styles.calNavBtn}>
                <Ionicons name="close" size={22} color={Colors.navy} />
              </TouchableOpacity>
            </View>
            <View style={[styles.inputWrap, { margin: 12, marginTop: 4, marginBottom: 8 }]}>
              <Ionicons name="search" size={16} color="#9CA3AF" />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Rechercher une ville..."
                placeholderTextColor="#9CA3AF"
                value={citySearch}
                onChangeText={setCitySearch}
                autoFocus
              />
              {citySearch.length > 0 && (
                <TouchableOpacity onPress={() => setCitySearch("")}>
                  <Ionicons name="close-circle" size={16} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {CI_CITIES
                .filter((c) => citySearch.length === 0 || c.toLowerCase().includes(citySearch.toLowerCase()))
                .map((city) => (
                  <TouchableOpacity
                    key={city}
                    style={[
                      styles.suggestionItem,
                      selectedZone === city && { backgroundColor: Colors.primary + "15" },
                    ]}
                    onPress={() => {
                      setSelectedZone(city);
                      setAddress("");
                      setAddressSuggestions([]);
                      setShowCityPicker(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={selectedZone === city ? "checkmark-circle" : "location-outline"}
                      size={18}
                      color={selectedZone === city ? Colors.primary : "#9CA3AF"}
                    />
                    <Text style={[styles.suggestionMain, { marginLeft: 10, color: selectedZone === city ? Colors.primary : "#1F2937" }]}>
                      {city}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showCalendar} transparent animationType="slide" onRequestClose={() => setShowCalendar(false)}>
        <TouchableOpacity style={styles.calOverlay} activeOpacity={1} onPress={() => setShowCalendar(false)}>
          <TouchableOpacity activeOpacity={1} style={styles.calSheet}>
            <View style={styles.calHeader}>
              <TouchableOpacity onPress={prevMonth} style={styles.calNavBtn}>
                <Ionicons name="chevron-back" size={22} color={Colors.navy} />
              </TouchableOpacity>
              <Text style={styles.calMonthTitle}>{MONTHS_FR[calMonth]} {calYear}</Text>
              <TouchableOpacity onPress={nextMonth} style={styles.calNavBtn}>
                <Ionicons name="chevron-forward" size={22} color={Colors.navy} />
              </TouchableOpacity>
            </View>

            <View style={styles.calDaysRow}>
              {DAYS_FR.map((d, i) => (
                <Text key={i} style={styles.calDayHeader}>{d}</Text>
              ))}
            </View>

            <View style={styles.calGrid}>
              {calDays.map((day, i) => {
                if (!day) return <View key={i} style={styles.calCell} />;
                const past = isPastDay(day);
                const isToday = day === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear();
                const selected = scheduledDate === `${pad(day)}/${pad(calMonth + 1)}/${calYear}`;
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.calCell, selected && styles.calCellSelected, isToday && !selected && styles.calCellToday]}
                    onPress={() => !past && selectDay(day)}
                    disabled={past}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.calDayText, past && styles.calDayPast, selected && styles.calDaySelected, isToday && !selected && styles.calDayToday]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.calDismiss} onPress={() => setShowCalendar(false)}>
              <Text style={styles.calDismissText}>Fermer</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  stepsRow: { flexDirection: "row", justifyContent: "center", gap: 24 },
  stepItem: { alignItems: "center", gap: 4 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  stepDotActive: { backgroundColor: Colors.primary },
  stepDotText: { fontSize: 12, fontWeight: "700", color: "rgba(255,255,255,0.7)" },
  stepLabel: { fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: "500" },
  stepLabelActive: { color: "#FFF" },
  body: { flex: 1 },
  stepContent: { padding: 20 },
  stepTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937", marginBottom: 20 },
  categoriesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: { width: "30%", backgroundColor: "#FFF", borderRadius: 14, padding: 14, alignItems: "center", gap: 8, borderWidth: 2, borderColor: "transparent", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 1 },
  catCardActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catLabel: { fontSize: 12, fontWeight: "600", color: "#374151", textAlign: "center" },
  catLabelActive: { color: "#FFF" },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 8, marginTop: 16 },
  fieldHint: { fontSize: 11, color: "#9CA3AF", marginTop: 4 },
  textarea: { backgroundColor: "#FFF", borderRadius: 12, borderWidth: 1.5, borderColor: "#E5E7EB", padding: 14, fontSize: 14, color: "#1F2937", minHeight: 110 },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF", borderRadius: 12, borderWidth: 1.5, borderColor: "#E5E7EB", paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  input: { flex: 1, fontSize: 14, color: "#1F2937" },
  suggestionBox: { backgroundColor: "#FFF", borderRadius: 14, borderWidth: 1.5, borderColor: Colors.primary + "35", marginTop: 4, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 6 },
  suggestionHeaderRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6, backgroundColor: "#F9FAFB", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  suggestionHeader: { fontSize: 11, color: "#9CA3AF", fontWeight: "600" },
  suggestionItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  suggestionIconWrap: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.primary + "12", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  suggestionTexts: { flex: 1, gap: 2 },
  suggestionMain: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  suggestionSub: { fontSize: 12, color: "#9CA3AF" },
  suggestionText: { flex: 1, fontSize: 13, color: "#374151", lineHeight: 18 },
  suggestionLoading: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  suggestionLoadingText: { fontSize: 13, color: "#9CA3AF" },
  zonesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  zoneChip: { backgroundColor: "#FFF", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  zoneChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  zoneText: { fontSize: 13, fontWeight: "500", color: "#6B7280" },
  zoneTextActive: { color: "#FFF" },
  mapContainer: { marginTop: 16, borderRadius: 16, overflow: "hidden", borderWidth: 1.5, borderColor: "#E5E7EB" },
  map: { width: "100%", height: 160 },
  mapLabel: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FFF", paddingHorizontal: 12, paddingVertical: 8 },
  mapLabelText: { fontSize: 12, fontWeight: "600", color: Colors.primary },
  summaryCard: { backgroundColor: "#FFF", borderRadius: 16, padding: 16, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  summaryTitle: { fontSize: 15, fontWeight: "700", color: "#1F2937", marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  summaryKey: { fontSize: 13, color: "#6B7280" },
  summaryVal: { fontSize: 13, fontWeight: "600", color: "#1F2937" },
  paymentCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFF", borderRadius: 12, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: "#E5E7EB" },
  paymentCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "08" },
  paymentLabel: { fontSize: 14, fontWeight: "600", color: "#374151" },
  paymentLabelActive: { color: Colors.primary },
  infoBox: { flexDirection: "row", gap: 8, backgroundColor: Colors.primary + "10", borderRadius: 10, padding: 12, marginTop: 16 },
  infoText: { flex: 1, fontSize: 12, color: Colors.primary, lineHeight: 18 },
  footer: { backgroundColor: "#FFF", padding: 16, borderTopWidth: 1, borderTopColor: "#F3F4F6", gap: 10 },
  nextBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  nextBtnDisabled: { backgroundColor: "#D1D5DB" },
  nextBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  errorBanner: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FEE2E2", borderRadius: 10, padding: 12 },
  errorText: { flex: 1, fontSize: 13, color: "#EF4444", fontWeight: "600" },
  successContainer: { flex: 1, backgroundColor: "#F9FAFB", alignItems: "center", justifyContent: "center", padding: 32 },
  successIcon: { marginBottom: 20 },
  successTitle: { fontSize: 24, fontWeight: "700", color: "#1F2937", marginBottom: 16, textAlign: "center" },
  successText: { fontSize: 15, color: "#6B7280", textAlign: "center", lineHeight: 24, marginBottom: 32 },
  successBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", marginBottom: 12 },
  successBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  successBtnOutline: { borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, width: "100%", alignItems: "center" },
  successBtnOutlineText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
  gpsPillBtn: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary + "12", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderColor: Colors.primary + "30" },
  gpsPillText: { fontSize: 12, fontWeight: "600", color: Colors.primary },
  gpsImpreciseHint: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4, paddingHorizontal: 4 },
  gpsImpreciseText: { fontSize: 11, color: Colors.warning, flex: 1 },
  calOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  calSheet: { backgroundColor: "#FFF", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 },
  calHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  calNavBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center" },
  calMonthTitle: { fontSize: 17, fontWeight: "700", color: Colors.navy },
  calDaysRow: { flexDirection: "row", marginBottom: 8 },
  calDayHeader: { flex: 1, textAlign: "center", fontSize: 12, fontWeight: "700", color: "#9CA3AF" },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: { width: "14.28%", aspectRatio: 1, alignItems: "center", justifyContent: "center", borderRadius: 20 },
  calCellSelected: { backgroundColor: Colors.primary },
  calCellToday: { backgroundColor: Colors.primary + "15" },
  calDayText: { fontSize: 14, fontWeight: "500", color: "#1F2937" },
  calDayPast: { color: "#D1D5DB" },
  calDaySelected: { color: "#FFF", fontWeight: "700" },
  calDayToday: { color: Colors.primary, fontWeight: "700" },
  calDismiss: { marginTop: 16, alignItems: "center", paddingVertical: 12, borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 14 },
  calDismissText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
  availCard: { marginTop: 20, backgroundColor: "#FFF", borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: "#E5E7EB" },
  availTitle: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 12 },
  availGrid: { flexDirection: "row", justifyContent: "space-between" },
  availDayCol: { alignItems: "center", gap: 4 },
  availDayBadge: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  availDayBadgeOn: { backgroundColor: Colors.primary + "18" },
  availDayBadgeOff: { backgroundColor: "#F3F4F6" },
  availDayLabel: { fontSize: 11, fontWeight: "700" },
  availDayLabelOn: { color: Colors.primary },
  availDayLabelOff: { color: "#D1D5DB" },
  availHours: { fontSize: 9, color: "#6B7280", textAlign: "center", lineHeight: 13 },
  availAlert: { flexDirection: "row", alignItems: "flex-start", gap: 8, borderRadius: 10, padding: 10, marginTop: 12 },
  availAlertOk: { backgroundColor: "#D1FAE5" },
  availAlertWarn: { backgroundColor: "#FEF3C7" },
  availAlertOff: { backgroundColor: "#FEE2E2" },
  availAlertText: { flex: 1, fontSize: 12, lineHeight: 17 },
  availAlertTextOk: { color: "#065F46" },
  availAlertTextWarn: { color: "#92400E" },
  availAlertTextOff: { color: "#991B1B" },
  zoneInfoBanner: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: Colors.primary + "10", borderRadius: 10, padding: 12, marginBottom: 16 },
  zoneInfoText: { flex: 1, fontSize: 12, color: Colors.primary, lineHeight: 18 },
  loadingBox: { alignItems: "center", gap: 12, paddingVertical: 40 },
  loadingText: { fontSize: 14, color: "#6B7280" },
  emptyProviders: { alignItems: "center", gap: 12, paddingVertical: 32 },
  emptyProvidersTitle: { fontSize: 16, fontWeight: "700", color: "#374151" },
  emptyProvidersText: { fontSize: 13, color: "#6B7280", textAlign: "center", lineHeight: 20 },
  noPreferenceBtn: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFF", borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: "#E5E7EB" },
  noPreferenceBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "06" },
  noPreferenceRadio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: "#D1D5DB", alignItems: "center", justifyContent: "center" },
  noPreferenceRadioActive: { borderColor: Colors.primary },
  noPreferenceRadioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  noPreferenceLabel: { fontSize: 14, fontWeight: "700", color: "#374151" },
  noPreferenceSub: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  providerCard: { backgroundColor: "#FFF", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: "#E5E7EB", gap: 10 },
  providerCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "04" },
  providerCardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  providerAvatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  providerAvatarText: { fontSize: 17, fontWeight: "700", color: Colors.primary },
  providerNameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  providerName: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
  proximityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  proximityText: { fontSize: 11, fontWeight: "700" },
  providerZoneRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  providerZone: { fontSize: 12, color: "#6B7280" },
  providerRatingRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 4 },
  providerRatingText: { fontSize: 12, fontWeight: "700", color: "#1F2937", marginLeft: 4 },
  providerMissions: { fontSize: 12, color: "#9CA3AF" },
  providerServicesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  serviceChip: { backgroundColor: "#F3F4F6", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  serviceChipText: { fontSize: 11, color: "#4B5563", fontWeight: "500" },
  moreServices: { fontSize: 12, color: "#9CA3AF", alignSelf: "center" },
  serviceConfirmCard: { backgroundColor: "#FFF", borderRadius: 20, padding: 24, alignItems: "center", marginHorizontal: 4, gap: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  serviceConfirmIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  serviceConfirmCategory: { fontSize: 13, fontWeight: "600", color: "#6B7280", textTransform: "uppercase", letterSpacing: 0.8 },
  serviceConfirmName: { fontSize: 20, fontWeight: "700", color: "#1F2937", textAlign: "center" },
  serviceChangeBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8, borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 16 },
  serviceChangeBtnText: { fontSize: 14, fontWeight: "600", color: Colors.primary },
});
