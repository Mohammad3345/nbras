import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  SESSION_COOKIE,
  createSessionToken,
  getOrigin,
  googleConfigured,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const origin = getOrigin(req);
  const fail = (code: string) => NextResponse.redirect(`${origin}/login?error=${code}`);

  if (!googleConfigured()) return fail("not_configured");

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const saved = req.cookies.get("nibras_oauth_state")?.value;

  if (url.searchParams.get("error")) return fail("denied");
  if (!code || !state || !saved || state !== saved) return fail("state");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID as string,
        client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return fail("token");
    const token = (await tokenRes.json()) as { access_token?: string };
    if (!token.access_token) return fail("token");

    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    if (!infoRes.ok) return fail("profile");
    const info = (await infoRes.json()) as {
      sub: string;
      email?: string;
      name?: string;
      picture?: string;
    };
    if (!info.sub || !info.email) return fail("profile");

    const existing = await db.select().from(users).where(eq(users.googleId, info.sub)).limit(1);
    let userId: number;
    if (existing[0]) {
      userId = existing[0].id;
      await db
        .update(users)
        .set({ name: info.name ?? existing[0].name, picture: info.picture ?? existing[0].picture, email: info.email })
        .where(eq(users.id, userId));
    } else {
      const inserted = await db
        .insert(users)
        .values({
          googleId: info.sub,
          email: info.email,
          name: info.name ?? info.email.split("@")[0],
          picture: info.picture ?? null,
        })
        .returning({ id: users.id });
      userId = inserted[0].id;
    }

    const res = NextResponse.redirect(`${origin}/account`);
    res.cookies.set(SESSION_COOKIE, createSessionToken(userId), {
      ...sessionCookieOptions,
      secure: origin.startsWith("https"),
    });
    res.cookies.delete("nibras_oauth_state");
    return res;
  } catch {
    return fail("server");
  }
}
