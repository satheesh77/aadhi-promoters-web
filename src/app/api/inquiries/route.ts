import { NextRequest, NextResponse } from "next/server";
import { InquiryStatus } from "@prisma/client";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { sendInquiryEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set<string>(["New", "Contacted", "Scheduled"]);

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
        { error: "Only the main administrator can view customer inquiries." },
        { status: 403 }
      );
    }

    const rows = await prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
    });

    const data = rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));

    return NextResponse.json({ data, count: data.length });
  } catch (error) {
    console.error("GET /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to load inquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseReady();
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const interest =
      typeof body.interest === "string" && body.interest.trim().length > 0
        ? body.interest.trim()
        : "General Inquiry";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const propertyId =
      typeof body.propertyId === "string" && body.propertyId.trim().length > 0
        ? body.propertyId.trim()
        : null;
    const status =
      typeof body.status === "string" && VALID_STATUSES.has(body.status)
        ? (body.status as InquiryStatus)
        : InquiryStatus.New;

    if (!name || !phone || !message) {
      return NextResponse.json(
        { error: "Name, phone number, and message are required." },
        { status: 400 }
      );
    }

    const created = await prisma.inquiry.create({
      data: {
        name,
        email: email || "not-provided@aadhipromotors.com",
        phone,
        interest,
        message,
        propertyId,
        status,
      },
    });

    const createdAtIso = created.createdAt.toISOString();
    const emailResult = await sendInquiryEmail({
      id: created.id,
      name: created.name,
      email: created.email,
      phone: created.phone,
      interest: created.interest,
      message: created.message,
      createdAt: createdAtIso,
    });

    if (!emailResult.sent && emailResult.error) {
      console.warn("Inquiry saved to DB, email skipped:", emailResult.error);
    }

    return NextResponse.json(
      {
        data: {
          ...created,
          createdAt: createdAtIso,
          updatedAt: created.updatedAt.toISOString(),
        },
        emailSent: emailResult.sent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}
