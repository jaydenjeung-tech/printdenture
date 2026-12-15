let cachedToken: { value: string; expiresAt: number } | null = null;

export async function getUPSToken(force = false): Promise<string> {
  const now = Date.now();
  if (!force && cachedToken && now < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }

  const clientId = process.env.UPS_CLIENT_ID?.trim();
  const clientSecret = process.env.UPS_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("UPS is not configured");
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://onlinetools.ups.com/security/v1/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${credentials}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("UPS token failed:", res.status, err);
    throw new Error(`UPS token error ${res.status}`);
  }

  const data = await res.json();
  cachedToken = {
    value: data.access_token,
    expiresAt: now + parseInt(data.expires_in, 10) * 1000,
  };
  return cachedToken.value;
}
