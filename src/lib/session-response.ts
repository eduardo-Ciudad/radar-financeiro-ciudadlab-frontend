import "server-only";

import { NextResponse } from "next/server";
import { ACCESS_COOKIE, EMAIL_COOKIE } from "@/lib/session";

export function clearSession(response: NextResponse) {
  const secure = process.env.NODE_ENV === "production";
  const options = { httpOnly: true, secure, sameSite: "lax" as const, expires: new Date(0), path: "/" };
  response.cookies.set(ACCESS_COOKIE, "", options);
  response.cookies.set(EMAIL_COOKIE, "", options);
}

export function unauthorizedResponse() {
  const response = NextResponse.json(
    { error: "Não autorizado", message: "Sua sessão expirou." },
    { status: 401 },
  );
  clearSession(response);
  return response;
}
