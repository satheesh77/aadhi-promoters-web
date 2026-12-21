import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentAdmin,
  hashPassword,
  isPrimaryAdmin,
  PRIMARY_ADMIN_EMAIL,
  setAdminSessionCookie,
  verifyPassword,
} from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PATCH(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";
    const confirmNewPassword =
      typeof body.confirmNewPassword === "string"
        ? body.confirmNewPassword
        : "";

    const dbUser = await prisma.adminUser.findUnique({
      where: { id: admin.id },
    });
    if (!dbUser) {
      return NextResponse.json({ error: "Admin not found." }, { status: 404 });
    }

    if (!currentPassword || !verifyPassword(currentPassword, dbUser.passwordHash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 403 }
      );
    }

    if (name && name.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (email && !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const canManageOwner = isPrimaryAdmin(admin);
    if (email && email !== dbUser.email) {
      if (!canManageOwner) {
        return NextResponse.json(
          { error: "Only the main administrator can change their email." },
          { status: 403 }
        );
      }
      if (dbUser.email.toLowerCase() === PRIMARY_ADMIN_EMAIL) {
        return NextResponse.json(
          {
            error: `Main owner email (${PRIMARY_ADMIN_EMAIL}) is locked for security.`,
          },
          { status: 403 }
        );
      }
    }

    if (newPassword) {
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      if (confirmNewPassword !== newPassword) {
        return NextResponse.json(
          { error: "New passwords do not match." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(newPassword ? { passwordHash: hashPassword(newPassword) } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    await setAdminSessionCookie(updated);

    return NextResponse.json({
      user: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/account error:", error);
    return NextResponse.json(
      { error: "Failed to update admin account." },
      { status: 500 }
    );
  }
}
