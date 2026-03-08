import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Modal, View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Platform, Keyboard,
  KeyboardAvoidingView, Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { getApiUrl } from "@/lib/query-client";
import {
  searchLocalAddresses, ABIDJAN_COMMUNES, COMMUNE_COORDS, AddressEntry,
} from "@/lib/abidjan-addresses";
import { AddressDetails } from "@/lib/orders";
import AddressPickerNativeMap from "@/components/AddressPickerNativeMap";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AddressResult {
  formatted: string;
  commune: string;
  coords?: { lat: number; lng: number };
  details?: AddressDetails;
}

interface PlaceSuggestion {
  main: string;
  secondary: string;
  source: "local" | "osm" | "google";
  coords?: { lat: number; lng: number };
}

interface AddressPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (result: AddressResult) => void;
  initialCity?: string;
  initialAddress?: string;
  initialCommune?: string;
}

type PickerView = "search" | "map" | "details";

// ─── Constants ───────────────────────────────────────────────────────────────

const ABIDJAN_CENTER = { lat: 5.3500, lng: -4.0000 };
const CI_BBOX = "-8.6026,4.3616,-2.4975,10.7411";

const DETAIL_FIELDS: { key: keyof AddressDetails; label: string; icon: string; placeholder: string }[] = [
  { key: "landmark",  label: "Repère",           icon: "flag-outline",       placeholder: "Ex: Face à la pharmacie, derrière l'école..." },
  { key: "building",  label: "Immeuble / Villa",  icon: "business-outline",   placeholder: "Ex: Immeuble Les Jardins, Villa Chez Kouassi..." },
  { key: "apartment", label: "Appartement",       icon: "home-outline",       placeholder: "Ex: Appt 3B, Porte 12..." },
  { key: "floor",     label: "Étage",             icon: "layers-outline",     placeholder: "Ex: 2ème étage, RDC..." },
  { key: "gate",      label: "Portail / Porte",   icon: "lock-open-outline",  placeholder: "Ex: Portail bleu, Sonner 2 fois..." },
  { key: "note",      label: "Note pour le prestataire", icon: "chatbox-outline", placeholder: "Ex: Parking gratuit devant..." },
];

const TYPE_ICON: Record<string, string> = {
  avenue: "git-merge-outline",
  boulevard: "git-merge-outline",
  rue: "git-merge-outline",
  route: "git-merge-outline",
  quartier: "map-outline",
  landmark: "location-outline",
};

// ─── Search helpers ───────────────────────────────────────────────────────────

async function searchPhoton(text: string, commune: string): Promise<PlaceSuggestion[]> {
  try {
    const center = COMMUNE_COORDS[commune] ?? ABIDJAN_CENTER;
    const q = commune && commune !== "Toutes" ? `${text} ${commune} Abidjan` : `${text} Abidjan`;
    const params = new URLSearchParams({
      q, lang: "fr", limit: "20",
      lat: String(center.lat), lon: String(center.lng),
      bbox: CI_BBOX,
    });
    const res = await fetch(`https://photon.komoot.io/api/?${params}`, {
      headers: { "User-Agent": "AlloService/1.0" },
    });
    const data = await res.json() as { features?: any[] };
    const results: PlaceSuggestion[] = [];
    const seen = new Set<string>();
    for (const f of data.features ?? []) {
      const p = f.properties;
      const geo = f.geometry?.coordinates;
      const isQ = (s?: string) => !!s?.match(/^Q\s*\d+$/i);
      let main = "";
      if (p.housenumber && p.street && !isQ(p.street)) main = `${p.housenumber} ${p.street}`;
      else if (p.street && !isQ(p.street)) main = p.street;
      else if (p.name && !isQ(p.name)) main = p.name;
      if (!main) continue;
      const secParts: string[] = [];
      if (p.district && !main.includes(p.district)) secParts.push(p.district);
      const locality = p.city || p.state;
      if (locality && locality !== p.district && !(/^Côte d'Ivoire$/i.test(locality))) secParts.push(locality);
      const k = main + "||" + secParts.join(",");
      if (seen.has(k)) continue;
      seen.add(k);
      results.push({
        main, secondary: secParts.join(", "), source: "osm",
        coords: geo ? { lat: geo[1], lng: geo[0] } : undefined,
      });
    }
    return results;
  } catch { return []; }
}

async function searchGoogleViaProxy(text: string, commune: string): Promise<PlaceSuggestion[]> {
  try {
    const base = getApiUrl();
    const res = await fetch(new URL("/api/geocode/places", base).toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: text, commune }),
    });
    if (!res.ok) return [];
    const data = await res.json() as { suggestions?: Array<{ main: string; secondary: string; coords?: { lat: number; lng: number } }> };
    return (data.suggestions ?? []).map((s) => ({ ...s, source: "google" as const }));
  } catch { return []; }
}

async function reverseGeocodePhoton(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(`https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}&lang=fr`, {
      headers: { "User-Agent": "AlloService/1.0" },
    });
    const data = await res.json() as { features?: any[] };
    const p = data.features?.[0]?.properties;
    if (!p) return "";
    const isQ = (s?: string) => !!s?.match(/^Q\s*\d+$/i);
    const parts: string[] = [];
    if (p.housenumber && p.street && !isQ(p.street)) parts.push(`${p.housenumber} ${p.street}`);
    else if (p.street && !isQ(p.street)) parts.push(p.street);
    else if (p.name && !isQ(p.name)) {
      parts.push(p.name);
      if (p.street && isQ(p.street)) parts.push(p.street);
    } else if (p.street) {
      const lm = p.name && !isQ(p.name) ? ` · ${p.name}` : "";
      parts.push(`${p.street}${lm}`);
    }
    if (p.district && !parts.join(" ").includes(p.district)) parts.push(p.district);
    return parts.join(", ");
  } catch { return ""; }
}

async function reverseGeocodeViaProxy(lat: number, lng: number): Promise<string> {
  try {
    const base = getApiUrl();
    const res = await fetch(new URL("/api/geocode/reverse", base).toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lng }),
    });
    if (!res.ok) return "";
    const d = await res.json() as { address?: string };
    return d.address ?? "";
  } catch { return ""; }
}

function localToSuggestion(e: AddressEntry): PlaceSuggestion {
  return { main: e.label, secondary: e.commune, source: "local" };
}

function mergeResults(local: PlaceSuggestion[], external: PlaceSuggestion[]): PlaceSuggestion[] {
  const seen = new Set<string>();
  const merged: PlaceSuggestion[] = [];
  for (const s of [...local, ...external]) {
    const k = s.main.toLowerCase() + "||" + s.secondary.toLowerCase();
    if (!seen.has(k)) { seen.add(k); merged.push(s); }
  }
  return merged;
}

// ─── AddressPicker ────────────────────────────────────────────────────────────

export default function AddressPicker({ visible, onClose, onSelect, initialCity, initialAddress, initialCommune }: AddressPickerProps) {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [view, setView] = useState<PickerView>("search");
  const [searchText, setSearchText] = useState("");
  const [commune, setCommune] = useState("Toutes");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loadingExternal, setLoadingExternal] = useState(false);

  const [pending, setPending] = useState<{ formatted: string; commune: string; coords?: { lat: number; lng: number } } | null>(null);
  const [details, setDetails] = useState<AddressDetails>({});

  const [mapCenter, setMapCenter] = useState({ lat: ABIDJAN_CENTER.lat, lng: ABIDJAN_CENTER.lng });
  const [mapAddress, setMapAddress] = useState("");
  const [mapAddressLoading, setMapAddressLoading] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchIdRef = useRef(0);
  const mapDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapRegionRef = useRef({ latitude: ABIDJAN_CENTER.lat, longitude: ABIDJAN_CENTER.lng, latitudeDelta: 0.02, longitudeDelta: 0.02 });

  const isAbidjan = !initialCity || initialCity === "Abidjan";

  useEffect(() => {
    if (visible) {
      setView("search");
      setSearchText(initialAddress || "");
      setCommune(initialCommune || "Toutes");
      setSuggestions([]);
      setDetails({});
      setPending(null);
      const center = (initialCommune && COMMUNE_COORDS[initialCommune]) ? COMMUNE_COORDS[initialCommune] : ABIDJAN_CENTER;
      setMapCenter(center);
      setMapAddress("");
    }
  }, [visible]);

  useEffect(() => {
    if (view === "map") {
      const city = commune !== "Toutes" ? commune : "Abidjan";
      const c = COMMUNE_COORDS[city] ?? ABIDJAN_CENTER;
      setMapCenter(c);
      mapRegionRef.current = { latitude: c.lat, longitude: c.lng, latitudeDelta: 0.015, longitudeDelta: 0.015 };
      setMapAddress("");
    }
  }, [view]);

  const runSearch = useCallback((text: string, comm: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = text.trim();
    if (!q || q.length < 2) { setSuggestions([]); setLoadingExternal(false); return; }

    const id = ++searchIdRef.current;

    // 1. Local results — instant
    const local = searchLocalAddresses(q, comm !== "Toutes" ? comm : undefined).map(localToSuggestion);
    setSuggestions(local);

    // 2. External — debounced
    debounceRef.current = setTimeout(async () => {
      setLoadingExternal(true);
      const [photon, google] = await Promise.all([
        searchPhoton(q, comm).catch(() => [] as PlaceSuggestion[]),
        searchGoogleViaProxy(q, comm).catch(() => [] as PlaceSuggestion[]),
      ]);
      if (id !== searchIdRef.current) return;
      setSuggestions(mergeResults(local, [...google, ...photon]));
      setLoadingExternal(false);
    }, 400);
  }, []);

  const handleSearchChange = (text: string) => {
    setSearchText(text);
    runSearch(text, commune);
  };

  const handleCommuneChange = (c: string) => {
    setCommune(c);
    if (searchText.length >= 2) runSearch(searchText, c);
  };

  const handleSelectSuggestion = (s: PlaceSuggestion) => {
    Keyboard.dismiss();
    const formatted = s.secondary ? `${s.main}, ${s.secondary}` : s.main;
    const comm = isAbidjan
      ? (ABIDJAN_COMMUNES.includes(s.secondary) ? s.secondary : (commune !== "Toutes" ? commune : ""))
      : (initialCity ?? "");
    setPending({ formatted, commune: comm, coords: s.coords });
    setView("details");
  };

  const handleMapRegionChange = (region: any) => {
    const c = { lat: region.latitude, lng: region.longitude };
    setMapCenter(c);
    if (mapDebounceRef.current) clearTimeout(mapDebounceRef.current);
    mapDebounceRef.current = setTimeout(async () => {
      setMapAddressLoading(true);
      const addr = await reverseGeocodeViaProxy(c.lat, c.lng)
        .then((a) => a || reverseGeocodePhoton(c.lat, c.lng));
      setMapAddress(addr);
      setMapAddressLoading(false);
    }, 700);
  };

  const handleConfirmMap = () => {
    const formatted = mapAddress || `${mapCenter.lat.toFixed(5)}, ${mapCenter.lng.toFixed(5)}`;
    const comm = commune !== "Toutes" ? commune : (initialCity ?? "");
    setPending({ formatted, commune: comm, coords: mapCenter });
    setView("details");
  };

  const handleConfirmDetails = () => {
    if (!pending) return;
    const hasDetails = Object.values(details).some((v) => v && v.trim());
    onSelect({ ...pending, details: hasDetails ? details : undefined });
  };

  const handleSkipDetails = () => {
    if (!pending) return;
    onSelect({ ...pending });
  };

  const handleBack = () => {
    if (view === "details") {
      setPending(null);
      setView("search");
    } else if (view === "map") {
      setView("search");
    } else {
      onClose();
    }
  };

  const setDetail = (key: keyof AddressDetails, val: string) => {
    setDetails((d) => ({ ...d, [key]: val }));
  };

  const communeList = isAbidjan ? ["Toutes", ...ABIDJAN_COMMUNES] : [];

  return (
    <Modal visible={visible} animationType={Platform.OS === "web" ? "none" : "slide"} presentationStyle="fullScreen" onRequestClose={handleBack}>
      <View style={[styles.container, { paddingTop: topPad }]}>

        {/* ── Header ─────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Ionicons name={view === "search" ? "close" : "arrow-back"} size={22} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {view === "search" ? "Choisir une adresse" : view === "map" ? "Pointer sur la carte" : "Préciser l'adresse"}
          </Text>
          {view === "search" && (
            <TouchableOpacity style={styles.mapBtn} onPress={() => { Keyboard.dismiss(); setView("map"); }}>
              <Ionicons name="map-outline" size={18} color={Colors.primary} />
              <Text style={styles.mapBtnText}>Carte</Text>
            </TouchableOpacity>
          )}
          {view !== "search" && <View style={{ width: 60 }} />}
        </View>

        {/* ── SEARCH VIEW ────────────────────────────────────────────── */}
        {view === "search" && (
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            {/* Search field */}
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={18} color="#9CA3AF" />
              <TextInput
                style={styles.searchInput}
                placeholder={`Rue, avenue, quartier, repère...`}
                placeholderTextColor="#9CA3AF"
                value={searchText}
                onChangeText={handleSearchChange}
                autoFocus
                returnKeyType="search"
              />
              {loadingExternal && <ActivityIndicator size="small" color={Colors.primary} />}
              {!!searchText && !loadingExternal && (
                <TouchableOpacity onPress={() => { setSearchText(""); setSuggestions([]); }}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>

            {/* Commune filter */}
            {isAbidjan && (
              <ScrollView
                horizontal showsHorizontalScrollIndicator={false}
                style={styles.communeScroll}
                contentContainerStyle={styles.communeRow}
                keyboardShouldPersistTaps="handled"
              >
                {communeList.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.communeChip, commune === c && styles.communeChipActive]}
                    onPress={() => handleCommuneChange(c)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.communeChipText, commune === c && styles.communeChipTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* Results */}
            <ScrollView
              style={styles.resultList}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {suggestions.length === 0 && !searchText && (
                <View style={styles.emptyHint}>
                  <Ionicons name="search" size={32} color="#E5E7EB" />
                  <Text style={styles.emptyHintText}>Tapez une rue, avenue, quartier ou repère</Text>
                  {isAbidjan && <Text style={styles.emptyHintSub}>Filtrez par commune pour des résultats plus précis</Text>}
                </View>
              )}
              {suggestions.length === 0 && searchText.length >= 2 && !loadingExternal && (
                <View style={styles.emptyHint}>
                  <Ionicons name="alert-circle-outline" size={32} color="#E5E7EB" />
                  <Text style={styles.emptyHintText}>Aucun résultat pour "{searchText}"</Text>
                  <TouchableOpacity
                    style={styles.useAsIsBtn}
                    onPress={() => handleSelectSuggestion({ main: searchText.trim(), secondary: commune !== "Toutes" ? commune : (initialCity ?? ""), source: "local" })}
                  >
                    <Ionicons name="checkmark-circle-outline" size={16} color={Colors.primary} />
                    <Text style={styles.useAsIsBtnText}>Utiliser "{searchText.trim()}"</Text>
                  </TouchableOpacity>
                </View>
              )}

              {suggestions.map((s, i) => {
                const icon = s.source === "local"
                  ? (TYPE_ICON[searchLocalAddresses(s.main, undefined)[0]?.type ?? ""] ?? "location-outline")
                  : "location-outline";
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.resultItem, i === suggestions.length - 1 && { borderBottomWidth: 0 }]}
                    onPress={() => handleSelectSuggestion(s)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.resultIcon, s.source === "local" && styles.resultIconLocal]}>
                      <Ionicons name={icon as any} size={15} color={s.source === "local" ? Colors.primary : "#6B7280"} />
                    </View>
                    <View style={styles.resultTexts}>
                      <Text style={styles.resultMain} numberOfLines={1}>{s.main}</Text>
                      {!!s.secondary && <Text style={styles.resultSub} numberOfLines={1}>{s.secondary}</Text>}
                    </View>
                    {s.source === "google" && (
                      <Text style={styles.sourceBadge}>G</Text>
                    )}
                    <Ionicons name="return-up-back-outline" size={13} color="#D1D5DB" />
                  </TouchableOpacity>
                );
              })}

              {searchText.length >= 2 && suggestions.length > 0 && (
                <TouchableOpacity
                  style={styles.useAsIsItem}
                  onPress={() => handleSelectSuggestion({ main: searchText.trim(), secondary: commune !== "Toutes" ? commune : (initialCity ?? ""), source: "local" })}
                  activeOpacity={0.7}
                >
                  <View style={[styles.resultIcon, { backgroundColor: "#F3F4F6" }]}>
                    <Ionicons name="pencil-outline" size={15} color="#6B7280" />
                  </View>
                  <View style={styles.resultTexts}>
                    <Text style={[styles.resultMain, { color: "#374151" }]} numberOfLines={1}>
                      Utiliser "{searchText.trim()}"
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              <View style={{ height: bottomPad + 16 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        )}

        {/* ── MAP VIEW ───────────────────────────────────────────────── */}
        {view === "map" && (
          <View style={{ flex: 1 }}>
            <View style={{ flex: 1 }}>
                <AddressPickerNativeMap
                  latitude={mapCenter.lat}
                  longitude={mapCenter.lng}
                  onRegionChangeComplete={handleMapRegionChange}
                />
                {/* Fixed center pin */}
                <View style={StyleSheet.absoluteFill} pointerEvents="none">
                  <View style={styles.mapPinContainer}>
                    <View style={styles.mapPin}>
                      <Ionicons name="location" size={36} color={Colors.primary} />
                    </View>
                  </View>
                </View>
                {/* Bottom card */}
                <View style={[styles.mapBottomCard, { paddingBottom: bottomPad + 8 }]}>
                  <View style={styles.mapAddressRow}>
                    <Ionicons name="location-outline" size={18} color={Colors.primary} />
                    {mapAddressLoading ? (
                      <ActivityIndicator size="small" color={Colors.primary} style={{ marginLeft: 8 }} />
                    ) : (
                      <Text style={styles.mapAddressText} numberOfLines={2}>
                        {mapAddress || "Déplacez la carte pour pointer une adresse"}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={[styles.confirmMapBtn, !mapAddress && { opacity: 0.5 }]}
                    onPress={handleConfirmMap}
                    disabled={!mapAddress && !mapAddressLoading}
                  >
                    <Ionicons name="checkmark-circle" size={18} color="#FFF" />
                    <Text style={styles.confirmMapBtnText}>Confirmer cette position</Text>
                  </TouchableOpacity>
                </View>
              </View>
          </View>
        )}

        {/* ── DETAILS VIEW ───────────────────────────────────────────── */}
        {view === "details" && (
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView
              style={{ flex: 1 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Selected address display */}
              <View style={styles.selectedAddressCard}>
                <Ionicons name="location" size={20} color={Colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.selectedAddressLabel}>Adresse sélectionnée</Text>
                  <Text style={styles.selectedAddressText}>{pending?.formatted}</Text>
                  {!!pending?.commune && (
                    <Text style={styles.selectedAddressCommune}>{pending.commune}</Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => { setPending(null); setView("search"); }}>
                  <Ionicons name="create-outline" size={18} color={Colors.primary} />
                </TouchableOpacity>
              </View>

              <Text style={styles.detailsTitle}>Précisions supplémentaires</Text>
              <Text style={styles.detailsSub}>Aidez le prestataire à vous trouver facilement (facultatif)</Text>

              {DETAIL_FIELDS.map((f) => (
                <View key={f.key} style={styles.detailFieldWrap}>
                  <View style={styles.detailFieldIcon}>
                    <Ionicons name={f.icon as any} size={16} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailFieldLabel}>{f.label}</Text>
                    <TextInput
                      style={styles.detailInput}
                      placeholder={f.placeholder}
                      placeholderTextColor="#9CA3AF"
                      value={(details as any)[f.key] ?? ""}
                      onChangeText={(v) => setDetail(f.key, v)}
                      returnKeyType="next"
                    />
                  </View>
                </View>
              ))}

              <View style={[styles.detailsBtnRow, { paddingBottom: bottomPad + 16 }]}>
                <TouchableOpacity style={styles.skipBtn} onPress={handleSkipDetails}>
                  <Text style={styles.skipBtnText}>Ignorer</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmDetailsBtn} onPress={handleConfirmDetails}>
                  <Ionicons name="checkmark-circle" size={18} color="#FFF" />
                  <Text style={styles.confirmDetailsBtnText}>Confirmer</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </View>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16, fontWeight: "600", color: "#1F2937", flex: 1, textAlign: "center" },
  mapBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: Colors.primary + "12", borderRadius: 16, borderWidth: 1, borderColor: Colors.primary + "30" },
  mapBtnText: { fontSize: 13, fontWeight: "600", color: Colors.primary },

  searchWrap: {
    flexDirection: "row", alignItems: "center", gap: 10,
    marginHorizontal: 16, marginTop: 12, marginBottom: 4,
    backgroundColor: "#F9FAFB", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 1.5, borderColor: "#E5E7EB",
  },
  searchInput: { flex: 1, fontSize: 15, color: "#1F2937", padding: 0 },

  communeScroll: { maxHeight: 44 },
  communeRow: { paddingHorizontal: 16, gap: 8, paddingVertical: 6 },
  communeChip: {
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: 16,
    backgroundColor: "#F3F4F6", borderWidth: 1, borderColor: "#E5E7EB",
  },
  communeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  communeChipText: { fontSize: 13, fontWeight: "500", color: "#6B7280" },
  communeChipTextActive: { color: "#FFF" },

  resultList: { flex: 1, marginTop: 4 },
  resultItem: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: 16, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: "#F9FAFB",
  },
  resultIcon: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center",
  },
  resultIconLocal: { backgroundColor: Colors.primary + "15" },
  resultTexts: { flex: 1 },
  resultMain: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  resultSub: { fontSize: 12, color: "#6B7280", marginTop: 1 },
  sourceBadge: {
    fontSize: 10, fontWeight: "700", color: "#FFF",
    backgroundColor: "#4285F4", borderRadius: 8, width: 18, height: 18,
    textAlign: "center", lineHeight: 18,
  },
  useAsIsItem: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: 16, paddingVertical: 13,
    backgroundColor: "#F9FAFB",
  },
  emptyHint: { alignItems: "center", paddingTop: 60, paddingHorizontal: 32, gap: 8 },
  emptyHintText: { fontSize: 14, color: "#9CA3AF", textAlign: "center", fontWeight: "500" },
  emptyHintSub: { fontSize: 12, color: "#D1D5DB", textAlign: "center" },
  useAsIsBtn: {
    flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8,
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: Colors.primary + "12", borderRadius: 20,
    borderWidth: 1, borderColor: Colors.primary + "30",
  },
  useAsIsBtnText: { fontSize: 13, fontWeight: "600", color: Colors.primary },

  mapPinContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  mapPin: { marginBottom: 36 },
  mapBottomCard: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingHorizontal: 20, paddingTop: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 10,
  },
  mapAddressRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 14 },
  mapAddressText: { flex: 1, fontSize: 14, color: "#1F2937", fontWeight: "500" },
  confirmMapBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 14,
  },
  confirmMapBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
  mapWebFallback: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 32 },
  mapWebText: { fontSize: 15, color: "#9CA3AF", textAlign: "center" },

  selectedAddressCard: {
    flexDirection: "row", alignItems: "flex-start", gap: 12,
    margin: 16, padding: 14,
    backgroundColor: Colors.primary + "08",
    borderRadius: 14, borderWidth: 1, borderColor: Colors.primary + "25",
  },
  selectedAddressLabel: { fontSize: 11, color: Colors.primary, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 },
  selectedAddressText: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  selectedAddressCommune: { fontSize: 12, color: "#6B7280", marginTop: 2 },

  detailsTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginHorizontal: 16, marginTop: 4, marginBottom: 4 },
  detailsSub: { fontSize: 13, color: "#9CA3AF", marginHorizontal: 16, marginBottom: 16 },

  detailFieldWrap: {
    flexDirection: "row", alignItems: "flex-start", gap: 12,
    marginHorizontal: 16, marginBottom: 16,
  },
  detailFieldIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary + "12",
    alignItems: "center", justifyContent: "center", marginTop: 18,
  },
  detailFieldLabel: { fontSize: 12, fontWeight: "600", color: "#374151", marginBottom: 4 },
  detailInput: {
    borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 9,
    fontSize: 14, color: "#1F2937", backgroundColor: "#FAFAFA",
  },

  detailsBtnRow: {
    flexDirection: "row", gap: 12, marginHorizontal: 16, marginTop: 8,
  },
  skipBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    borderWidth: 1.5, borderColor: "#E5E7EB", alignItems: "center",
  },
  skipBtnText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
  confirmDetailsBtn: {
    flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    paddingVertical: 14, borderRadius: 14, backgroundColor: Colors.primary,
  },
  confirmDetailsBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
});
