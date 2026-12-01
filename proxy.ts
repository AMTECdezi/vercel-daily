import { NextResponse, type NextRequest } from "next/server";
import { isSubscriptionActive } from "@/lib/api/subscription";
import { SUBSCRIPTION_COOKIE } from "@/lib/subscription-cookie";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SUBSCRIPTION_COOKIE)?.value;
  if (!token) return NextResponse.next();

  const active = await isSubscriptionActive(token).catch(() => true);
  if (active) return NextResponse.next();

  const response = NextResponse.next();
  response.cookies.delete(SUBSCRIPTION_COOKIE);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|opengraph-image).*)"],
};
