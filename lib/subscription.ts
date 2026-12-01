import "server-only";

import { cookies } from "next/headers";
import { SUBSCRIPTION_COOKIE } from "./subscription-cookie";

export async function isSubscribed(): Promise<boolean> {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(SUBSCRIPTION_COOKIE)?.value);
}
