import { NextRequest, NextResponse } from "next/server";
import { api } from "../../../../../convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const teamId = req.nextUrl.searchParams.get("state"); // Passamos o teamId via state

  if (!code || !teamId) {
    return NextResponse.redirect(new URL("/dashboard?error=slack_auth_failed", req.url));
  }

  try {
    // Troca o código pelo access token
    const response = await fetch("https://slack.com/api/oauth.v2.access", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.SLACK_CLIENT_ID!,
        client_secret: process.env.SLACK_CLIENT_SECRET!,
        code,
      }),
    });

    const data = await response.json();

    if (!data.ok) {
      throw new Error(data.error);
    }

    // Salva a integração no Convex
    await convex.mutation(api.slack.saveIntegration, {
      teamId: teamId as any,
      accessToken: data.access_token,
      slackTeamId: data.team.id,
      slackTeamName: data.team.name,
      botUserId: data.bot_user_id,
    });

    return NextResponse.redirect(new URL("/dashboard/chat?success=slack_integrated", req.url));
  } catch (error) {
    console.error("Slack OAuth Error:", error);
    return NextResponse.redirect(new URL("/dashboard?error=slack_auth_error", req.url));
  }
}
