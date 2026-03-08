import { getApiUrl } from "@/lib/query-client";

export type OrderStatus = "pending" | "accepted" | "en_route" | "in_progress" | "completed" | "cancelled";

export interface AddressDetails {
  landmark?: string;
  building?: string;
  floor?: string;
  gate?: string;
  apartment?: string;
  note?: string;
}

export interface AddressCoords {
  lat: number;
  lng: number;
}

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
  addressCommune?: string;
  addressCoords?: AddressCoords;
  addressDetails?: AddressDetails;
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

async function apiFetch(method: string, path: string, body?: unknown): Promise<unknown> {
  try {
    const base = getApiUrl();
    const url = new URL(path, base).toString();
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    return await res.json();
  } catch {
    return null;
  }
}

export async function getAllOrders(): Promise<ServiceOrder[]> {
  const data = await apiFetch("GET", "/api/orders") as { orders?: ServiceOrder[] } | null;
  return data?.orders ?? [];
}

export async function saveOrder(order: ServiceOrder): Promise<void> {
  await apiFetch("POST", "/api/orders", order);
}

export async function updateOrder(orderId: string, updates: Partial<ServiceOrder>): Promise<void> {
  await apiFetch("PATCH", `/api/orders/${orderId}`, updates);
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
