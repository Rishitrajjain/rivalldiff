import { NextResponse } from "next/server";
import { saveWaitlistLead } from "@/lib/storage";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      role?: string;
      planInterest?: "free" | "starter" | "agency";
      alertChannel?: "email" | "slack" | "discord";
      competitorUrls?: string[];
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid work email address." },
        { status: 400 }
      );
    }

    const competitorUrls = (body.competitorUrls ?? [])
      .map((u) => u.trim())
      .filter((u) => u.length >= 4)
      .slice(0, 5);

    const role = (body.role?.trim() || "SaaS Founder").slice(0, 80);
    const planInterest =
      body.planInterest === "free" ||
      body.planInterest === "starter" ||
      body.planInterest === "agency"
        ? body.planInterest
        : "starter";
    const alertChannel =
      body.alertChannel === "email" ||
      body.alertChannel === "slack" ||
      body.alertChannel === "discord"
        ? body.alertChannel
        : "email";

    const result = await saveWaitlistLead({
      email,
      role,
      planInterest,
      alertChannel,
      competitorUrls,
    });

    return NextResponse.json({
      ok: true,
      id: result.entry.id,
      backend: result.backend,
      message:
        competitorUrls.length > 0
          ? `You're in! We logged your ${competitorUrls.length} competitor URL(s) for your free weekly brief.`
          : "You're on the founding early-access list!",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save request." },
      { status: 500 }
    );
  }
}
