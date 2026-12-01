"use server";

import { cookies } from "next/headers";
import { cancelSubscription, createSubscription } from "@/lib/api/subscription";
import { SUBSCRIPTION_COOKIE } from "@/lib/subscription-cookie";

export async function subscribe() {
  const token = await createSubscription();
  const cookieStore = await cookies();
  cookieStore.set(SUBSCRIPTION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function unsubscribe() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SUBSCRIPTION_COOKIE)?.value;
  if (token) await cancelSubscription(token);
  cookieStore.delete(SUBSCRIPTION_COOKIE);
}
