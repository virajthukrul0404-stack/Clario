const FALLBACK_ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
];

export const dynamic = "force-dynamic";

function getStaticTurnIceServers(): RTCIceServer[] {
  const urlsRaw =
    process.env.TURN_SERVER_URLS?.trim() ||
    process.env.NEXT_PUBLIC_TURN_SERVER_URLS?.trim();
  const singleUrl =
    process.env.TURN_SERVER_URL?.trim() ||
    process.env.NEXT_PUBLIC_TURN_SERVER_URL?.trim();
  const username =
    process.env.TURN_SERVER_USERNAME?.trim() ||
    process.env.NEXT_PUBLIC_TURN_SERVER_USERNAME?.trim();
  const credential =
    process.env.TURN_SERVER_CREDENTIAL?.trim() ||
    process.env.NEXT_PUBLIC_TURN_SERVER_CREDENTIAL?.trim();

  const turnUrls = urlsRaw
    ? urlsRaw
        .split(",")
        .map((u) => u.trim())
        .filter((u) => u.startsWith("turn:") || u.startsWith("turns:"))
    : singleUrl && (singleUrl.startsWith("turn:") || singleUrl.startsWith("turns:"))
      ? [singleUrl]
      : [];

  if (turnUrls.length === 0 || !username || !credential) {
    return FALLBACK_ICE_SERVERS;
  }

  return [
    ...FALLBACK_ICE_SERVERS,
    {
      urls: turnUrls,
      username,
      credential,
    },
  ];
}

export async function GET() {
  const apiKey =
    process.env.METERED_API_KEY?.trim() ||
    process.env.METERED_SECRET_KEY?.trim();
  const domain =
    process.env.METERED_DOMAIN?.trim() || process.env.TURN_SERVER_URL?.trim();

  if (!apiKey || !domain) {
    return Response.json({
      iceServers: getStaticTurnIceServers(),
    });
  }

  const normalizedHost = domain.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  try {
    const response = await fetch(
      `https://${normalizedHost}/api/v1/turn/credentials?apiKey=${encodeURIComponent(apiKey)}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      return Response.json({
        iceServers: getStaticTurnIceServers(),
      });
    }

    const iceServers = await response.json();

    return Response.json({
      iceServers:
        Array.isArray(iceServers) && iceServers.length > 0
          ? iceServers
          : getStaticTurnIceServers(),
    });
  } catch {
    return Response.json({
      iceServers: getStaticTurnIceServers(),
    });
  }
}
