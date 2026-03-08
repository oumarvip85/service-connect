import AsyncStorage from "@react-native-async-storage/async-storage";

const REQUESTS_KEY = "@alloservice_service_requests";
const CUSTOM_SERVICES_KEY = "@alloservice_custom_services";

export interface CustomServiceRequest {
  id: string;
  categoryId: string;
  categoryLabel: string;
  serviceName: string;
  basePrice: string;
  requestedBy: string;
  requestedByName: string;
  requestedByRole: "provider" | "admin";
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface ApprovedCustomService {
  id: string;
  name: string;
  categoryId: string;
  basePrice: string;
  approvedAt: string;
}

export async function getServiceRequests(): Promise<CustomServiceRequest[]> {
  try {
    const data = await AsyncStorage.getItem(REQUESTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addServiceRequest(
  req: Omit<CustomServiceRequest, "id" | "createdAt" | "status">
): Promise<CustomServiceRequest> {
  const requests = await getServiceRequests();
  const newReq: CustomServiceRequest = {
    ...req,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(REQUESTS_KEY, JSON.stringify([...requests, newReq]));
  return newReq;
}

export async function updateRequestStatus(
  id: string,
  status: "approved" | "rejected"
): Promise<void> {
  const requests = await getServiceRequests();
  const updated = requests.map((r) => (r.id === id ? { ...r, status } : r));
  await AsyncStorage.setItem(REQUESTS_KEY, JSON.stringify(updated));
}

export async function getApprovedCustomServices(): Promise<ApprovedCustomService[]> {
  try {
    const data = await AsyncStorage.getItem(CUSTOM_SERVICES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function approveServiceRequest(
  req: CustomServiceRequest
): Promise<void> {
  await updateRequestStatus(req.id, "approved");
  const services = await getApprovedCustomServices();
  const alreadyExists = services.some((s) => s.id === "custom_" + req.id);
  if (!alreadyExists) {
    const newService: ApprovedCustomService = {
      id: "custom_" + req.id,
      name: req.serviceName,
      categoryId: req.categoryId,
      basePrice: req.basePrice,
      approvedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(
      CUSTOM_SERVICES_KEY,
      JSON.stringify([...services, newService])
    );
  }
}

export async function getApprovedCustomServicesByCategory(
  categoryId: string
): Promise<ApprovedCustomService[]> {
  const services = await getApprovedCustomServices();
  return services.filter((s) => s.categoryId === categoryId);
}
