const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });

async function verifyTelegram(initData, botToken) {
  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");

  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
    return null;
  }

  params.delete("hash");

  const entries = [...params.entries()].sort(([a], [b]) =>
    a.localeCompare(b)
  );

  const dataCheckString = entries
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const encoder = new TextEncoder();

  const tokenKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(botToken),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const secret = await crypto.subtle.sign(
    "HMAC",
    tokenKey,
    encoder.encode("WebAppData")
  );

  const signingKey = await crypto.subtle.importKey(
    "raw",
    secret,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    signingKey,
    encoder.encode(dataCheckString)
  );

  const calculatedHash = [...new Uint8Array(signature)]
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

  let difference = 0;

  for (let i = 0; i < 64; i++) {
    difference |= calculatedHash.charCodeAt(i) ^ receivedHash.toLowerCase().charCodeAt(i);
  }

  if (difference !== 0) return null;

  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);

  if (
    !Number.isFinite(authDate) ||
    authDate > now + 30 ||
    now - authDate > 3600
  ) {
    return null;
  }

  try {
    return JSON.parse(params.get("user") || "null");
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/auth") {
      if (request.method !== "POST") {
        return json({ ok: false, error: "Method not allowed" }, 405);
      }

      if (!env.BOT_TOKEN) {
        return json({ ok: false, error: "Server configuration error" }, 500);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "Invalid request" }, 400);
      }

      if (
        typeof body.initData !== "string" ||
        body.initData.length === 0 ||
        body.initData.length > 10000
      ) {
        return json({ ok: false, error: "Invalid Telegram data" }, 400);
      }

      const user = await verifyTelegram(body.initData, env.BOT_TOKEN);

      if (!user || !user.id) {
        return json({ ok: false, error: "Authentication failed" }, 401);
      }

      return json({
        ok: true,
        user: {
          id: user.id,
          first_name: user.first_name || "",
          username: user.username || "",
          language_code: user.language_code || ""
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
