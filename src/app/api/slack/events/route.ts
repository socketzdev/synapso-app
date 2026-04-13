import { NextRequest, NextResponse } from "next/server";
import { api } from "../../../../../convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: NextRequest) {
  const body = await req.json();

  // 1. Desafio de verificação de URL do Slack
  if (body.type === "url_verification") {
    return NextResponse.json({ challenge: body.challenge });
  }

  // 2. Processa eventos de mensagem
  if (body.event?.type === "message" && !body.event.bot_id) {
    const { team_id, user, text, channel } = body.event;

    try {
      await convex.mutation(api.slack.handleIncomingMessage, {
        slackTeamId: team_id,
        slackUserId: user,
        text: text,
        slackChannelId: channel,
      });
    } catch (error) {
      console.error("Error processing Slack event:", error);
    }
  }

  return NextResponse.json({ ok: true });
}
