import { createHash, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  hashPassword,
  PRIMARY_ADMIN_EMAIL,
  setAdminSessionCookie,
} from "@/lib/admin-auth";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function digestKey(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export async function POST(request: NextRequest) {
  try {
    const serverKey = process.env.ADMIN_RECOVERY_KEY?.trim() || "";
    if (serverKey.length < 12) {
      return NextResponse.json(
        {
          error:
            "Password recovery is disabled. Set ADMIN_RECOVERY_KEY (min 12 chars) in your server environment variables first.",
        },
        { status: 403 }
      );
    }

    await ensureDatabaseReady();
    const body = await request.json();
    const recoveryKey =
      typeof body.recoveryKey === "string" ? body.recoveryKey.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const name =
      typeof body.name === "string" && body.name.trim().length >= 2
        ? body.name.trim()
        : "Satheesh";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    if (
      !recoveryKey ||
      !timingSafeEqual(digestKey(recoveryKey), digestKey(serverKey))
    ) {
      return NextResponse.json(
        { error: "Invalid server recovery key." },
        { status: 403 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const isOwner = email === PRIMARY_ADMIN_EMAIL;
    const existing = await prisma.adminUser.findUnique({ where: { email } });

    if (!existing && !isOwner) {
      return NextResponse.json(
        {
          error: `Only existing users or the main owner (${PRIMARY_ADMIN_EMAIL}) can be recovered.`,
        },
        { status: 404 }
      );
    }

    const passwordHash = hashPassword(newPassword);
    const saved = existing
      ? await prisma.adminUser.update({
          where: { id: existing.id },
          data: {
            passwordHash,
            ...(isOwner ? { role: "Primary Admin" } : {}),
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        })
      : await prisma.adminUser.create({
          data: {
            name,
            email,
            passwordHash,
            role: "Primary Admin",
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        });

    await setAdminSessionCookie(saved);

    return NextResponse.json({
      user: {
        ...saved,
        createdAt: saved.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/admin/reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset administrator password." },
      { status: 500 }
    );
  }
}
