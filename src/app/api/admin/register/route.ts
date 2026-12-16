import { NextRequest, NextResponse } from "next/server";
import { hashPassword, setAdminSessionCookie } from "@/lib/admin-auth";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseReady();
    // Enforce Single-Admin policy: once an admin exists, public registration is permanently locked
    const adminCount = await prisma.adminUser.count();
    if (adminCount > 0) {
      return NextResponse.json(
        {
          error:
            "Single-admin mode is active. An administrator is already registered—please sign in.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const confirmPassword =
      typeof body.confirmPassword === "string" ? body.confirmPassword : "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (confirmPassword !== password) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    const created = await prisma.adminUser.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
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

    await setAdminSessionCookie(created);

    return NextResponse.json(
      {
        user: {
          ...created,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/register error:", error);
    return NextResponse.json(
      { error: "Failed to register admin account." },
      { status: 500 }
    );
  }
}
