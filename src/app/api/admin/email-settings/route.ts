import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { getPublicEmailConfig, sendInquiryEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can access email settings." },
        { status: 403 }
      );
    }

    const config = await getPublicEmailConfig();
    return NextResponse.json({ data: config });
  } catch (error) {
    console.error("GET /api/admin/email-settings error:", error);
    return NextResponse.json(
      { error: "Failed to load email settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can update email settings." },
        { status: 403 }
      );
    }

    await ensureDatabaseReady();
    const body = await request.json();
    const enquiryToEmail =
      typeof body.enquiryToEmail === "string"
        ? body.enquiryToEmail.trim()
        : "";
    const smtpUser =
      typeof body.smtpUser === "string" ? body.smtpUser.trim() : "";
    const smtpPass =
      typeof body.smtpPass === "string"
        ? body.smtpPass.replace(/\s+/g, "")
        : "";
    const smtpHost =
      typeof body.smtpHost === "string" && body.smtpHost.trim()
        ? body.smtpHost.trim()
        : "smtp.gmail.com";
    const smtpPort = Number(body.smtpPort) === 587 ? 587 : 465;

    if (!EMAIL_RE.test(enquiryToEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid recipient email address." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(smtpUser)) {
      return NextResponse.json(
        { error: "Please enter a valid Gmail / SMTP sender email." },
        { status: 400 }
      );
    }

    await prisma.emailConfig.upsert({
      where: { id: "default" },
      update: {
        enquiryToEmail,
        smtpHost,
        smtpPort,
        smtpUser,
        ...(smtpPass ? { smtpPass } : {}),
      },
      create: {
        id: "default",
        enquiryToEmail,
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPass,
      },
    });

    const updated = await getPublicEmailConfig();
    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("PATCH /api/admin/email-settings error:", error);
    return NextResponse.json(
      { error: "Failed to save email settings." },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can send test emails." },
        { status: 403 }
      );
    }

    const result = await sendInquiryEmail({
      id: `test-${Date.now()}`,
      name: "Website Test Lead",
      phone: "+91 85088 88088",
      email: admin.email,
      interest: "Enquiry Email Verification",
      message:
        "This is a test notification from Aadhi Promoters website confirming enquiries arrive in your Gmail inbox.",
      createdAt: new Date().toISOString(),
    });

    if (!result.sent) {
      return NextResponse.json(
        { error: result.error || "Failed to send test email." },
        { status: 400 }
      );
    }

    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error("POST /api/admin/email-settings error:", error);
    return NextResponse.json(
      { error: "Test email failed." },
      { status: 500 }
    );
  }
}
