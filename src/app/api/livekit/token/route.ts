import { AccessToken } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get("room"); // Channel ID
  const username = req.nextUrl.searchParams.get("username");

  if (!room || !username) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  // SEGURANÇA: Verificar se o canal existe e é válido no Convex
  // Nota: Em um cenário real de produção, aqui também deveríamos validar o 
  // Session Token do usuário para garantir que ele faz parte da organização.
  try {
    const channel = await convex.query(api.teamChat.getChannel, { id: room as any });
    if (!channel) {
      return NextResponse.json({ error: "Unauthorized: Invalid room" }, { status: 403 });
    }
  } catch (e) {
    return NextResponse.json({ error: "Security check failed" }, { status: 403 });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
...
  const wsUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const at = new AccessToken(apiKey, apiSecret, {
    identity: username,
  });

  at.addGrant({ roomJoin: true, room: room });

  return NextResponse.json({ token: await at.toJwt() });
}
