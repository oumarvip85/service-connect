import AsyncStorage from "@react-native-async-storage/async-storage";

export type OrderStatus = "pending" | "accepted" | "en_route" | "in_progress" | "completed" | "cancelled";

export interface ServiceOrder {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone?: string;
  serviceCategory: string;
  categoryLabel: string;
  serviceName?: string;
  description: string;
  address: string;
  zone: string;
  scheduledDate?: string;
  scheduledTime?: string;
  paymentMode: string;
  status: OrderStatus;
  createdAt: string;
  urgent?: boolean;
  selectedProviderId?: string;
  selectedProviderName?: string;
  providerId?: string;
  providerName?: string;
  providerPhone?: string;
  refusedBy?: string[];
  rating?: number;
  price?: number;
}

const KEY = "@alloservice_orders";

export async function getAllOrders(): Promise<ServiceOrder[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveOrder(order: ServiceOrder): Promise<void> {
  const orders = await getAllOrders();
  const idx = orders.findIndex((o) => o.id === order.id);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.push(order);
  }
  await AsyncStorage.setItem(KEY, JSON.stringify(orders));
}

export async function updateOrder(orderId: string, updates: Partial<ServiceOrder>): Promise<void> {
  const orders = await getAllOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx >= 0) {
    orders[idx] = { ...orders[idx], ...updates };
    await AsyncStorage.setItem(KEY, JSON.stringify(orders));
  }
}

export async function getOrdersByClient(clientId: string): Promise<ServiceOrder[]> {
  const orders = await getAllOrders();
  return orders
    .filter((o) => o.clientId === clientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPendingOrdersForProvider(
  providerId: string,
  categoryIds: string[]
): Promise<ServiceOrder[]> {
  const orders = await getAllOrders();
  return orders
    .filter((o) => {
      if (o.status !== "pending") return false;
      if (!categoryIds.includes(o.serviceCategory)) return false;
      if (o.selectedProviderId && o.selectedProviderId !== providerId) return false;
      if (o.refusedBy?.includes(providerId)) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAcceptedOrdersForProvider(providerId: string): Promise<ServiceOrder[]> {
  const orders = await getAllOrders();
  return orders
    .filter((o) => o.providerId === providerId && o.status === "accepted")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getRefusedOrdersForProvider(providerId: string): Promise<ServiceOrder[]> {
  const orders = await getAllOrders();
  return orders
    .filter((o) => o.refusedBy?.includes(providerId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getMissionsForProvider(providerId: string): Promise<ServiceOrder[]> {
  const orders = await getAllOrders();
  return orders
    .filter((o) => o.providerId === providerId && o.status !== "pending")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days}j`;
}

export function formatPaymentMode(mode: string): string {
  const MAP: Record<string, string> = {
    wave: "Wave CI",
    orange: "Orange Money",
    mtn: "MTN MoMo",
    cash: "Espèces",
  };
  return MAP[mode] ?? mode;
}
