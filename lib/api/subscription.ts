import { z } from "zod";
import { apiFetch, ApiError, parseData } from "./client";

const statusSchema = z.object({ isSubscribed: z.boolean() });

function withToken(token: string): RequestInit["headers"] {
  return { "x-subscription-token": token };
}

export async function createSubscription(): Promise<string> {
  const created = await apiFetch("/subscription/create", { method: "POST" });
  const token = created.headers.get("x-subscription-token");
  if (!created.ok || !token) throw new ApiError("/subscription/create", created.status);

  const activated = await apiFetch("/subscription", { method: "POST", headers: withToken(token) });
  if (!activated.ok) throw new ApiError("/subscription", activated.status);
  return token;
}

export async function isSubscriptionActive(token: string): Promise<boolean> {
  const response = await apiFetch("/subscription", { headers: withToken(token), cache: "no-store" });
  if (response.status === 401 || response.status === 404) return false;
  if (!response.ok) throw new ApiError("/subscription", response.status);
  const { isSubscribed } = await parseData(response, statusSchema);
  return isSubscribed;
}

export async function cancelSubscription(token: string): Promise<void> {
  const response = await apiFetch("/subscription", { method: "DELETE", headers: withToken(token) });
  if (!response.ok && response.status !== 404) throw new ApiError("/subscription", response.status);
}
