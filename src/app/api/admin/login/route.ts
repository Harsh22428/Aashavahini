import { cookies } from "next/headers";
import { adminConfigured, newSessionCookie, passwordMatches, sameOrigin } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "bad_origin" }, { status: 403 });
  if (!adminConfigured()) {
    return Response.json(
      { error: "Admin login is not set up. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET to the environment." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => ({}));
  if (!passwordMatches(body.password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return Response.json({ error: "Incorrect password." }, { status: 401 });
  }

  const c = newSessionCookie();
  (await cookies()).set(c.name, c.value, c.options);
  return Response.json({ ok: true });
}
