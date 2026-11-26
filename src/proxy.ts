import { NextRequest, NextResponse } from "next/server";
import { decodeJwt } from "jose";
import { DASHBOARD_ROLES, ROLE_HOME, TRole } from "@/src/components/lib/roles";

/* Tomar asol signin/signup route (case-sensitive), matcher er sathe mil rakho */
const AUTH_PAGES = ["/signIn", "/signUp"];

/* Valid (expire hoy nai) token thakle role return kore, nahole null */
function getRole(req: NextRequest): TRole | null {
  const token = req.cookies.get("accessToken")?.value;
  if (!token) return null;

  try {
    const payload = decodeJwt(token); // sudhu decode, asol verify backend kore
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return (payload.role as TRole) ?? null;
  } catch {
    return null;
  }
}

export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const role = getRole(req);

  /* ---------- Signin / Signup page ---------- */
  if (AUTH_PAGES.includes(pathname)) {
    // logged in na, ba session expired flag ache -> page dekhte dao
    if (!role || searchParams.has("expired")) return NextResponse.next();

    // Role onujayi home e pathao (USER -> "/", ADMIN -> "/dashboard")
    let destination = ROLE_HOME[role] ?? "/";

    // ?redirect shudhu tokhon mane jodi oi role oi path e jete pare
    const target = searchParams.get("redirect");
    const isSafe = target && target.startsWith("/") && !target.startsWith("//");
    const needsDashboard = target?.startsWith("/dashboard");

    if (isSafe && (!needsDashboard || DASHBOARD_ROLES.includes(role))) {
      destination = target;
    }

    return NextResponse.redirect(new URL(destination, req.url));
  }

  /* ---------- Dashboard ---------- */
  if (!role) {
    const url = new URL("/signIn", req.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (!DASHBOARD_ROLES.includes(role)) {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  return NextResponse.next();
}

/* matcher e variable use kora jay na, literal likhte hobe */
export const config = {
  matcher: ["/dashboard/:path*", "/signIn", "/signUp"],
};