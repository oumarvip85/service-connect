import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  Platform,
  Alert,
  Switch,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { SERVICE_ITEMS, SERVICE_CATEGORIES, getCategoryById } from "@/constants/services-data";
import {
  getServiceRequests,
  getApprovedCustomServices,
  approveServiceRequest,
  updateRequestStatus,
  CustomServiceRequest,
} from "@/lib/custom-services";

interface Service {
  id: string;
  name: string;
  category: string;
  icon: string;
  color: string;
  basePrice: string;
  active: boolean;
  isCustom?: boolean;
}

const buildInitialServices = (): Service[] =>
  SERVICE_ITEMS.map((item) => {
    const cat = getCategoryById(item.categoryId);
    return {
      id: item.id,
      name: item.name,
      category: cat?.label ?? item.categoryId,
      icon: cat?.icon ?? "apps",
      color: cat?.color ?? Colors.primary,
      basePrice: item.basePrice,
      active: true,
    };
  });

export default function ServicesScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [services, setServices] = useState<Service[]>(buildInitialServices);
  const [pendingRequests, setPendingRequests] = useState<CustomServiceRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [activeTab, setActiveTab] = useState<"catalog" | "requests">("catalog");

  const [selected, setSelected] = useState<Service | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [newCategoryId, setNewCategoryId] = useState("");
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [newSelectedServiceIds, setNewSelectedServiceIds] = useState<Set<string>>(new Set());
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const [approvingId, setApprovingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoadingRequests(true);
    const [all, customApproved] = await Promise.all([
      getServiceRequests(),
      getApprovedCustomServices(),
    ]);
    setPendingRequests(all.filter((r) => r.status === "pending"));

    if (customApproved.length > 0) {
      setServices((prev) => {
        const existingIds = new Set(prev.map((s) => s.id));
        const toAdd: Service[] = customApproved
          .filter((cs) => !existingIds.has(cs.id))
          .map((cs) => {
            const cat = getCategoryById(cs.categoryId);
            return {
              id: cs.id,
              name: cs.name,
              category: cat?.label ?? cs.categoryId,
              icon: cat?.icon ?? "apps",
              color: cat?.color ?? Colors.primary,
              basePrice: cs.basePrice,
              active: true,
              isCustom: true,
            };
          });
        return toAdd.length > 0 ? [...prev, ...toAdd] : prev;
      });
    }

    setLoadingRequests(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const toggleActive = (id: string) => {
    setServices((prev) => prev.map((s) => s.id === id ? { ...s, active: !s.active } : s));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const deleteService = (id: string) => {
    Alert.alert("Supprimer le service", "Êtes-vous sûr ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer", style: "destructive", onPress: () => {
          setServices((prev) => prev.filter((s) => s.id !== id));
          setModalVisible(false);
        },
      },
    ]);
  };

  const resetAddModal = () => {
    setNewCategoryId("");
    setShowCatPicker(false);
    setNewSelectedServiceIds(new Set());
    setShowCustomForm(false);
    setNewName("");
    setNewPrice("");
  };

  const toggleServiceId = (id: string) => {
    setNewSelectedServiceIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (showCustomForm) setShowCustomForm(false);
  };

  const addService = () => {
    const cat = getCategoryById(newCategoryId);

    if (showCustomForm) {
      if (!newName.trim()) return;
      const newService: Service = {
        id: Date.now().toString(),
        name: newName.trim(),
        category: cat?.label ?? "Général",
        icon: cat?.icon ?? "ellipse",
        color: cat?.color ?? Colors.primary,
        basePrice: newPrice.trim() || "5 000",
        active: true,
      };
      setServices((prev) => [...prev, newService]);
    } else {
      if (newSelectedServiceIds.size === 0) return;
      const toAdd: Service[] = [];
      newSelectedServiceIds.forEach((id) => {
        const found = SERVICE_ITEMS.find((s) => s.id === id);
        if (!found || services.some((s) => s.id === id)) return;
        toAdd.push({
          id,
          name: found.name,
          category: cat?.label ?? "Général",
          icon: cat?.icon ?? "ellipse",
          color: cat?.color ?? Colors.primary,
          basePrice: found.basePrice,
          active: true,
        });
      });
      if (toAdd.length === 0) return;
      setServices((prev) => [...prev, ...toAdd]);
    }

    resetAddModal();
    setAddModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleApprove = async (req: CustomServiceRequest) => {
    setApprovingId(req.id);
    await approveServiceRequest(req);
    const cat = getCategoryById(req.categoryId);
    setServices((prev) => [
      ...prev,
      {
        id: "custom_" + req.id,
        name: req.serviceName,
        category: cat?.label ?? req.categoryLabel,
        icon: cat?.icon ?? "apps",
        color: cat?.color ?? Colors.primary,
        basePrice: req.basePrice,
        active: true,
        isCustom: true,
      },
    ]);
    setPendingRequests((prev) => prev.filter((r) => r.id !== req.id));
    setApprovingId(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleReject = (req: CustomServiceRequest) => {
    Alert.alert(
      "Rejeter la demande",
      `Rejeter le service "${req.serviceName}" proposé par ${req.requestedByName} ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Rejeter", style: "destructive", onPress: async () => {
            await updateRequestStatus(req.id, "rejected");
            setPendingRequests((prev) => prev.filter((r) => r.id !== req.id));
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          },
        },
      ]
    );
  };

  const renderService = ({ item }: { item: Service }) => (
    <Pressable
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
      onPress={() => {
        setSelected(item);
        setModalVisible(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
    >
      <View style={[styles.serviceIcon, { backgroundColor: item.color + "18" }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <View style={styles.serviceInfo}>
        <View style={styles.serviceNameRow}>
          <Text style={styles.serviceName}>{item.name}</Text>
          <View style={[styles.badge, { backgroundColor: item.active ? Colors.success + "18" : Colors.light.border }]}>
            <Text style={[styles.badgeText, { color: item.active ? Colors.success : Colors.light.textSecondary }]}>
              {item.active ? "Actif" : "Inactif"}
            </Text>
          </View>
          {item.isCustom && (
            <View style={[styles.badge, { backgroundColor: Colors.primary + "18" }]}>
              <Text style={[styles.badgeText, { color: Colors.primary }]}>Nouveau</Text>
            </View>
          )}
        </View>
        <Text style={styles.serviceCategory}>{item.category}</Text>
        <Text style={[styles.metaText, { color: Colors.primary }]}>Dès {item.basePrice} FCFA</Text>
      </View>
      <Switch
        value={item.active}
        onValueChange={() => toggleActive(item.id)}
        trackColor={{ false: Colors.light.border, true: Colors.primary + "60" }}
        thumbColor={item.active ? Colors.primary : "#fff"}
      />
    </Pressable>
  );

  const renderRequest = (req: CustomServiceRequest) => {
    const cat = getCategoryById(req.categoryId);
    const isProcessing = approvingId === req.id;
    const date = new Date(req.createdAt).toLocaleDateString("fr-FR");
    return (
      <View key={req.id} style={styles.requestCard}>
        <View style={[styles.requestIconWrap, { backgroundColor: (cat?.color ?? Colors.primary) + "18" }]}>
          <Ionicons name={(cat?.icon ?? "apps") as any} size={22} color={cat?.color ?? Colors.primary} />
        </View>
        <View style={styles.requestInfo}>
          <Text style={styles.requestName}>{req.serviceName}</Text>
          <Text style={styles.requestCategory}>{req.categoryLabel}</Text>
          <View style={styles.requestMeta}>
            <Ionicons name="person-outline" size={12} color={Colors.light.textTertiary} />
            <Text style={styles.requestMetaText}>{req.requestedByName}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.requestMetaText}>{req.basePrice} FCFA</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.requestMetaText}>{date}</Text>
          </View>
          <View style={styles.requestActions}>
            <Pressable
              style={[styles.requestBtn, styles.approveBtn, { opacity: isProcessing ? 0.6 : 1 }]}
              onPress={() => handleApprove(req)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
                  <Text style={styles.approveBtnText}>Approuver</Text>
                </>
              )}
            </Pressable>
            <Pressable
              style={[styles.requestBtn, styles.rejectBtn]}
              onPress={() => handleReject(req)}
              disabled={isProcessing}
            >
              <Ionicons name="close-circle-outline" size={16} color={Colors.error} />
              <Text style={styles.rejectBtnText}>Rejeter</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Services</Text>
            <Text style={styles.headerSub}>{services.length} services configurés</Text>
          </View>
          {activeTab === "catalog" && (
            <Pressable style={styles.addBtn} onPress={() => setAddModal(true)}>
              <Ionicons name="add" size={22} color="#fff" />
            </Pressable>
          )}
        </View>

        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, activeTab === "catalog" && styles.tabActive]}
            onPress={() => setActiveTab("catalog")}
          >
            <Text style={[styles.tabText, activeTab === "catalog" && styles.tabTextActive]}>
              Catalogue
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === "requests" && styles.tabActive]}
            onPress={() => setActiveTab("requests")}
          >
            <Text style={[styles.tabText, activeTab === "requests" && styles.tabTextActive]}>
              Demandes
            </Text>
            {pendingRequests.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{pendingRequests.length}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {activeTab === "catalog" ? (
        <FlatList
          data={[...services].sort((a, b) => {
            if (a.isCustom && !b.isCustom) return -1;
            if (!a.isCustom && b.isCustom) return 1;
            return 0;
          })}
          keyExtractor={(i) => i.id}
          renderItem={renderService}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40 }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40 }}
        >
          {loadingRequests ? (
            <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
          ) : pendingRequests.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="checkmark-circle-outline" size={48} color={Colors.success} />
              <Text style={styles.emptyTitle}>Aucune demande en attente</Text>
              <Text style={styles.emptyText}>
                Les nouveaux services proposés par les prestataires apparaîtront ici.
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionLabel}>
                {pendingRequests.length} demande{pendingRequests.length > 1 ? "s" : ""} en attente d'approbation
              </Text>
              {pendingRequests.map(renderRequest)}
            </>
          )}
        </ScrollView>
      )}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (
              <>
                <View style={styles.sheetHandle} />
                <View style={styles.sheetHeaderContent}>
                  <View style={[styles.sheetIcon, { backgroundColor: selected.color + "18" }]}>
                    <Ionicons name={selected.icon as any} size={28} color={selected.color} />
                  </View>
                  <View>
                    <Text style={styles.sheetName}>{selected.name}</Text>
                    <Text style={styles.sheetCategory}>{selected.category}</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  {[
                    { label: "Prix de base", value: `${selected.basePrice} FCFA` },
                    { label: "Statut", value: selected.active ? "Actif" : "Inactif" },
                  ].map((s) => (
                    <View key={s.label} style={styles.statItem}>
                      <Text style={styles.statValue}>{s.value}</Text>
                      <Text style={styles.statLabel}>{s.label}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.sheetActions}>
                  <Pressable
                    style={[styles.actionBtn, { backgroundColor: selected.active ? Colors.warning + "18" : Colors.success + "18", flex: 1 }]}
                    onPress={() => { toggleActive(selected.id); setSelected({ ...selected, active: !selected.active }); }}
                  >
                    <Ionicons name={selected.active ? "pause-circle-outline" : "checkmark-circle-outline"} size={18} color={selected.active ? Colors.warning : Colors.success} />
                    <Text style={[styles.actionText, { color: selected.active ? Colors.warning : Colors.success }]}>
                      {selected.active ? "Désactiver" : "Activer"}
                    </Text>
                  </Pressable>
                  <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]} onPress={() => deleteService(selected.id)}>
                    <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={addModal}
        transparent
        animationType="slide"
        onRequestClose={() => { setAddModal(false); resetAddModal(); }}
      >
        <Pressable style={styles.overlay} onPress={() => { setAddModal(false); resetAddModal(); }}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.addTitle}>Nouveau service</Text>

            {/* Step 1 — Category */}
            <Text style={styles.addFieldLabel}>Catégorie</Text>
            <Pressable
              style={styles.inputWrapper}
              onPress={() => {
                setShowCatPicker(!showCatPicker);
              }}
            >
              {newCategoryId ? (
                (() => {
                  const cat = getCategoryById(newCategoryId);
                  return (
                    <View style={{ flexDirection: "row", alignItems: "center", flex: 1, gap: 10 }}>
                      <View style={[styles.addCatDot, { backgroundColor: (cat?.color ?? Colors.primary) + "20" }]}>
                        <Ionicons name={(cat?.icon ?? "apps") as any} size={15} color={cat?.color ?? Colors.primary} />
                      </View>
                      <Text style={[styles.input, { flex: 1 }]}>{cat?.label}</Text>
                    </View>
                  );
                })()
              ) : (
                <Text style={[styles.input, { color: Colors.light.textTertiary, flex: 1 }]}>
                  Choisir une catégorie...
                </Text>
              )}
              <Ionicons name={showCatPicker ? "chevron-up" : "chevron-down"} size={16} color={Colors.light.textTertiary} />
            </Pressable>

            {showCatPicker && (
              <View style={styles.addCatDropdown}>
                <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false} style={{ maxHeight: 200 }}>
                  {SERVICE_CATEGORIES.map((c) => (
                    <Pressable
                      key={c.id}
                      style={[styles.addCatRow, newCategoryId === c.id && styles.addCatRowActive]}
                      onPress={() => {
                        setNewCategoryId(c.id);
                        setShowCatPicker(false);
                        setNewSelectedServiceIds(new Set());
                        setShowCustomForm(false);
                        setNewName("");
                        setNewPrice("");
                      }}
                    >
                      <View style={[styles.addCatDot, { backgroundColor: c.color + "20" }]}>
                        <Ionicons name={c.icon as any} size={14} color={c.color} />
                      </View>
                      <Text style={[styles.addCatLabel, newCategoryId === c.id && { color: Colors.primary }]}>{c.label}</Text>
                      <Text style={styles.addCatDesc}>{c.description}</Text>
                      {newCategoryId === c.id && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Step 2 — Services of selected category */}
            {newCategoryId !== "" && !showCatPicker && (() => {
              const catServices = SERVICE_ITEMS.filter((s) => s.categoryId === newCategoryId);
              const alreadyInList = new Set(services.map((s) => s.id));
              const available = catServices.filter((s) => !alreadyInList.has(s.id));
              return (
                <View style={styles.addServicesBox}>
                  {available.length === 0 && !showCustomForm ? (
                    <View style={styles.addAllPresentRow}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                      <Text style={styles.addAllPresentText}>
                        Tous les services de cette catégorie sont déjà dans le catalogue.
                      </Text>
                    </View>
                  ) : (
                    available.map((svc, idx) => {
                      const isChecked = newSelectedServiceIds.has(svc.id);
                      return (
                        <Pressable
                          key={svc.id}
                          style={[
                            styles.addSvcRow,
                            idx < available.length - 1 && styles.addSvcRowBorder,
                            isChecked && styles.addSvcRowSelected,
                          ]}
                          onPress={() => toggleServiceId(svc.id)}
                        >
                          <View style={[styles.addCheckbox, isChecked && styles.addCheckboxChecked]}>
                            {isChecked && <Ionicons name="checkmark" size={14} color="#fff" />}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.addSvcName, isChecked && { color: Colors.primary }]}>{svc.name}</Text>
                            <Text style={styles.addSvcPrice}>Dès {svc.basePrice} FCFA</Text>
                          </View>
                        </Pressable>
                      );
                    })
                  )}

                  <Pressable
                    style={[styles.addSvcRow, styles.addSvcCustomRow, showCustomForm && styles.addSvcRowSelected]}
                    onPress={() => {
                      setShowCustomForm(true);
                      setNewSelectedServiceIds(new Set());
                    }}
                  >
                    <View style={[styles.addCheckbox, showCustomForm && styles.addCheckboxChecked]}>
                      {showCustomForm && <Ionicons name="checkmark" size={14} color="#fff" />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.addSvcName, showCustomForm && { color: Colors.primary }]}>
                        Ajouter un nouveau service
                      </Text>
                      <Text style={styles.addSvcPrice}>Ce service n'est pas dans la liste</Text>
                    </View>
                    <Ionicons
                      name="add-circle-outline"
                      size={20}
                      color={showCustomForm ? Colors.primary : Colors.light.textTertiary}
                    />
                  </Pressable>
                </View>
              );
            })()}

            {/* Step 3 — Custom service inputs */}
            {showCustomForm && (
              <View style={styles.addCustomBox}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Nom du service (ex: Réparation machine à laver)"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={newName}
                    onChangeText={setNewName}
                  />
                </View>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Prix de base en FCFA (ex: 10000)"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={newPrice}
                    onChangeText={setNewPrice}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            )}

            {/* Confirm button */}
            {newCategoryId !== "" && (showCustomForm || newSelectedServiceIds.size > 0) && (
              <Pressable
                style={[
                  styles.addConfirmBtn,
                  { opacity: (showCustomForm ? newName.trim().length > 0 : newSelectedServiceIds.size > 0) ? 1 : 0.5 },
                ]}
                onPress={addService}
                disabled={showCustomForm ? !newName.trim() : newSelectedServiceIds.size === 0}
              >
                <Ionicons name="add-circle-outline" size={20} color="#fff" />
                <Text style={styles.addConfirmText}>
                  {showCustomForm
                    ? "Ajouter le service"
                    : `Ajouter ${newSelectedServiceIds.size} service${newSelectedServiceIds.size > 1 ? "s" : ""}`}
                </Text>
              </Pressable>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingBottom: 0, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  backBtn: { marginBottom: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  headerSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { width: 44, height: 44, borderRadius: 13, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  tabs: { flexDirection: "row", gap: 4, paddingBottom: 0 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: "transparent", flexDirection: "row", justifyContent: "center", gap: 6 },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  tabTextActive: { color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  tabBadge: { backgroundColor: Colors.error, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  tabBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", gap: 12, alignItems: "center", shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  serviceIcon: { width: 50, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  serviceInfo: { flex: 1, gap: 3 },
  serviceNameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  serviceName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  serviceCategory: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  metaText: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  requestCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", gap: 12, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  requestIconWrap: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  requestInfo: { flex: 1, gap: 4 },
  requestName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  requestCategory: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  requestMeta: { flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "wrap" },
  requestMetaText: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  metaDot: { color: Colors.light.textTertiary, fontSize: 12 },
  requestActions: { flexDirection: "row", gap: 8, marginTop: 8 },
  requestBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 9, borderRadius: 10 },
  approveBtn: { backgroundColor: Colors.success },
  approveBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  rejectBtn: { backgroundColor: Colors.error + "15", borderWidth: 1, borderColor: Colors.error + "30" },
  rejectBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.error },
  sectionLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, marginBottom: 4 },
  emptyBox: { alignItems: "center", gap: 12, paddingTop: 60, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  emptyText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 14 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetHeaderContent: { flexDirection: "row", gap: 14, alignItems: "center" },
  sheetIcon: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  sheetName: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetCategory: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", backgroundColor: Colors.light.background, borderRadius: 14, padding: 16 },
  statItem: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  statLabel: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.light.text },
  addFieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: -6 },
  inputWrapper: { backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, minHeight: 50, justifyContent: "center", flexDirection: "row", alignItems: "center" },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  addConfirmBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  addConfirmText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  addCatDot: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  addCatDropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  addCatRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  addCatRowActive: { backgroundColor: Colors.primary + "08" },
  addCatLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  addCatDesc: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  addServicesBox: { backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  addSvcRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13, gap: 12 },
  addSvcRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  addSvcRowSelected: { backgroundColor: Colors.primary + "08" },
  addSvcCustomRow: { borderTopWidth: 1.5, borderTopColor: Colors.primary + "30", backgroundColor: Colors.primary + "05" },
  addSvcName: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  addSvcPrice: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 1 },
  addRadio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  addRadioSelected: { borderColor: Colors.primary },
  addRadioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  addCheckbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  addCheckboxChecked: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  addCustomBox: { gap: 10 },
  addAllPresentRow: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14 },
  addAllPresentText: { flex: 1, fontSize: 13, color: Colors.success, fontFamily: "Inter_400Regular" },
});
