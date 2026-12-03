import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend-fetch";
import { clearSession } from "@/lib/session-response";
import { ACCESS_COOKIE, EMAIL_COOKIE } from "@/lib/session";
import type { ApiErrorBody, TokenResponse } from "@/lib/session";

type Credentials = { email: string; senha: string };

export async function POST(request: NextRequest) {
  let credentials: Credentials;
  try {
    const body = (await request.json()) as Partial<Credentials>;
    if (typeof body.email !== "string" || typeof body.senha !== "string") throw new Error();
    credentials = { email: body.email, senha: body.senha };
  } catch {
    return NextResponse.json({ message: "Requisição inválida." }, { status: 400 });
  }

  try {
    const headers = new Headers({ "Content-Type": "application/json" });
    const forwardedFor = request.headers.get("x-forwarded-for");
    if (forwardedFor) headers.set("x-forwarded-for", forwardedFor);

    const backendResponse = await backendFetch("/auth/login", {
      method: "POST",
      headers,
      body: JSON.stringify(credentials),
      cache: "no-store",
    });

    if (!backendResponse.ok) {
      if (backendResponse.status === 401) {
        return NextResponse.json({ message: "E-mail ou senha incorretos." }, { status: 401 });
      }
      if (backendResponse.status === 429) {
        return NextResponse.json(
          { message: "Muitas tentativas. Aguarde um minuto e tente de novo." },
          { status: 429 },
        );
      }
      const error = (await backendResponse.json().catch(() => ({}))) as ApiErrorBody;
      return NextResponse.json(error, { status: backendResponse.status });
    }

    const session = (await backendResponse.json()) as TokenResponse;
    const expires = new Date(session.expiraEm);
    if (!session.token || Number.isNaN(expires.getTime())) {
      return NextResponse.json({ message: "O Financeiro devolveu uma sessão inválida." }, { status: 502 });
    }

    const response = NextResponse.json({ email: credentials.email });
    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      expires,
      path: "/",
    };
    response.cookies.set(ACCESS_COOKIE, session.token, options);
    response.cookies.set(EMAIL_COOKIE, credentials.email, options);
    return response;
  } catch {
    return NextResponse.json({ message: "Não foi possível acessar o Financeiro agora." }, { status: 503 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  clearSession(response);
  return response;
}

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  clearSession(response);
  return response;
}
